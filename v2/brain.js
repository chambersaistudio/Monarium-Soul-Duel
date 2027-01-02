// How an opponent thinks. Three levels, and the same rules for both sides:
//   0  the very first duels          leaves long gaps, so there is time to learn the buttons
//   1  wild Monari                   honest, slow to react, picks moves simply
//   2  bonders                       reacts to about half of what it sees, uses good matchups
//   3  rivals, bosses and Pillars    reads habits, punishes openings, saves Aura
// It only ever reacts to things on screen (a run-up, a shot in the air, a mark on the
// ground), after a human delay. It never reads a button.
import { charged, hurtMate, setterOf, switchIn } from './teamwork.js';
import { opening } from "./flow.js";
import { COMBAT, shotSpeed, combatPose, elementMatchup, landsAs, moveProfile, planted, untilMark, basicLimit } from "./combat-rules.js";
import { ranOff } from "./ambush.js";
import { asStage, whyNotAscend } from "./stages.js";
import { moveType, slotType } from "./move-type.js";
import { monari } from "./data.js";
import { BLIND, blindness } from "./blind.js";
import { costOf, ghostly } from "./abilities.js";
import { nextShadow, swatNow } from "./swat.js";
import { isDoll } from "./curse.js";
import { beamsLeft } from "./hover.js";
import { flying, leapable, outOfReach } from "./support.js";
import { canGuard, guardOf } from "./guard.js";
import { canCatch, caged } from "./conditions.js";
import { conditionOf } from "./gives.js";
import { awakeningOf, whyNotAwaken } from "./awaken.js";
import { whyNotGather } from "./gather.js";

export const SKILL = Object.freeze({
  0: { tell: .95, pause: [.90, 1.5], notice: .06, react: .45, punish: .05, smart: .05, answer: .10 },
  1: { tell: .80, pause: [.45, .85], notice: .18, react: .38, punish: .15, smart: .20, answer: .35 },
  2: { tell: .55, pause: [.35, .60], notice: .42, react: .28, punish: .45, smart: .55, answer: .55 },
  3: { tell: .42, pause: [.24, .44], notice: .66, react: .22, punish: .85, smart: .90, answer: .72 },
});
const hurts = (t, form) => { const element = String(t.element).toLowerCase(); return elementMatchup(landsAs(element, t.twin, form), form); };
// Whoever is blinded sees less coming, and later.
const squint = (rule, level) => level ? { ...rule, notice: rule.notice * BLIND[level].notice, react: rule.react + BLIND[level].late, answer: rule.answer * BLIND[level].notice } : rule;
export const skillFor = (kind, record, level = 99) => record?.skill ?? (kind === "wild" || kind === "renzo" ? level < 8 ? 0 : 1 : level < 8 ? 1 : 2);
const between = (d, [a, b]) => a + (b - a) * d.random();
const gapOf = d => Math.abs(combatPose(d.p).x - combatPose(d.e).x);

// Seconds until the thing coming at us arrives, as far as anyone watching could tell.
export function arrival(d) {
  const foe = d.p, me = d.e, mine = combatPose(me).x;
  const holes = (d.zones || []).filter(z => z.type === "hole" && z.owner === foe && !z.done && (mine - z.x) * z.v > 0).map(z => ({ threat: z, key: z, eta: Math.max(0, Math.abs(mine - z.x) - z.radius) / Math.abs(z.v), kind: "projectile" })).filter(z => z.eta < .5);
  if (holes.length) return holes.sort((a, b) => a.eta - b.eta)[0];
  const shots = d.projectiles.filter(s => s.side === "player" && (mine - s.x) * s.vx > 0).map(s => ({ threat: s.action, key: s, eta: Math.max(0, Math.abs(mine - s.x) - .06) / Math.abs(s.vx || 1), kind: "projectile" }));
  if (shots.length) return shots.sort((a, b) => a.eta - b.eta)[0];
  const act = foe.act; if (!act || !["melee", "projectile", "area"].includes(act.kind)) return null;
  const t = act.t / act.duration;
  if (act.hover) return null; // nothing to see until a beam is on its way
  if (act.kind === "projectile") { if (act.shotIndex >= act.shots.length) return null; return { threat: act, kind: "projectile", eta: untilMark(act, act.shots[act.shotIndex]) + Math.max(0, gapOf(d) - .16) / shotSpeed(act.technique) }; }
  if (act.contactIndex >= act.contacts.length) return null;
  const contact = untilMark(act, act.contacts[act.contactIndex]);
  if (act.kind === "area") return { threat: act, kind: "area", eta: contact };
  const run = Math.max(0, gapOf(d) - act.profile.reach - COMBAT.bodyX);
  if (act.profile.travel <= 0) return run > .02 ? null : { threat: act, kind: "stand", eta: contact };
  if (run > act.profile.travel - act.travelled + .03) return null;
  return { threat: act, kind: "melee", eta: act.phase === "attack" ? contact : run / .9 + (act.phase === "startup" ? untilMark(act, .18) : 0) + .10 };
}

const usableMoves = d => d.e.techniques.map((t, i) => ({ t, i, type: moveType(monari[d.e.id], t) })).filter(({ t, i }) => t.level <= d.e.level && d.e.cooldowns[i] <= 0 && d.e.aura >= costOf(d.e, t) && d.worthIt(d.e, t));
const reaches = (d, { t }) => { const p = moveProfile(d.e.id, t.clip, t), kind = t.kind || "melee"; return kind !== "melee" || p.travel > 0 || gapOf(d) <= p.reach + COMBAT.bodyX; };
const standing = (d, usable) => [...usable.filter(({ type }) => type === "stand").map(({ i }) => "tech" + i), ...(slotType(monari[d.e.id], "heavy") === "stand" && d.e.basicLock <= 0 ? ["heavy"] : [])];

// Waiting for, dodging or blocking what is on its way. True while it is busy with that.
function defend(d, rule) {
  const seen = arrival(d), b = d.brain; if (!seen || isDoll(d.e) && ["melee", "stand"].includes(seen.kind)) { b.threat = null; return false; }
  // Every beam of a floating Luminox is a new thing to react to, not the same attack going on.
  const key = seen.key?.action?.hover ? seen.key : seen.threat;
  if (key !== b.threat) {
    const big = seen.threat.move === "signature" || seen.threat.technique || seen.threat.move === "heavy", chance = Math.min(.95, rule.notice * (big ? 1.2 : .8));
    Object.assign(b, { threat: key, noticed: d.random() < chance, at: d.clock + rule.react * (key === seen.threat ? 1 : .45) + d.random() * .10, plan: "" });
  }
  if (!b.noticed || b.plan === "done" || d.clock < b.at) return false;
  const me = d.e, usable = usableMoves(d);
  if (!b.plan) {
    const counters = seen.kind === "melee" && seen.threat.phase !== "attack" ? standing(d, usable) : [], roll = d.random();
    b.plan = caged(me) ? canGuard(me) ? "guard" : "done" : counters.length && roll < rule.smart * .45 ? counters[Math.floor(d.random() * counters.length)]
      : me.stepLock <= 0 && (seen.kind !== "melee" || roll < .45 || guardOf(me) < 35) ? "step" : canGuard(me) ? "guard" : me.stepLock <= 0 ? "step" : "done";
    if (b.plan === "done") return false;
    d.tell = ""; d.tellLeft = 0;
  }
  // A step slips the hit between .05 and .29 s in, so it leaves a little before.
  const lead = b.plan === "step" ? .17 : b.plan === "guard" ? (rule.smart > .8 ? .15 : .30) : 9;
  if (seen.eta > lead) return true;
  const plan = b.plan; b.plan = "done"; d.ai = Math.min(d.ai, plan === "guard" ? .30 : .16);
  return d.startAction(me, plan);
}

// How good a move looks right now. Matchup and strength, for what it costs.
function worth(d, { t, type }, rule) {
  const me = d.e, foe = d.p;
  if (t.gift && d.teamwork && hurtMate(d.enemyBench)) return 70;
  if (t.terrain && setterOf(d) === me) return d.teamwork && !charged(d, me) ? 70 : 4;
  if (t.kind === "support") return t.heal >= .1 ? 34 * (1.6 - me.hp / me.max) : 24;
  if (t.kind === "defense") return 9;
  // Leaves something behind and does no damage: only worth it on somebody who can still catch it.
  if (t.hex) return foe.act?.move === "guard" || outOfReach(foe) && t.kind === "area" ? -20 : (t.curse ? 17 : canCatch(foe, conditionOf(t)) ? 21 : -20) + d.random() * 6 - t.cost * .1;
  // Its fists would go right through.
  if (ghostly(foe) && t.category === "Physical") return -40;
  const special = t.category === "Special", hits = me.stats[special ? "specialAttack" : "attack"] / Math.max(20, foe.stats[special ? "specialDefense" : "defense"]);
  // Nothing on the ground can touch somebody in the air; only a jump can.
  if (outOfReach(foe) && (t.kind === "area" || t.kind === "melee" && !flying(me) && (!leapable(foe) || !(moveProfile(me.id, t.clip, t).travel > 0)))) return -50;
  // Nobody clever jumps behind somebody who is already on the way over.
  if (t.behind && (foe.act?.kind === "melee" && foe.act.profile?.travel > 0 || ranOff(foe, combatPose(foe).x, Math.sign(foe.homeX - me.homeX)))) return -30;
  let score = t.power * (t.kind === "melee" && !flying(me) && leapable(foe) ? .75 : 1) * Math.sqrt(hits) * hurts(t, asStage(monari, foe.id, foe.stage)) - t.cost * .18;
  if (t.effect?.condition && canCatch(foe, conditionOf(t))) score += 4;
  // Nobody clever runs into a field or a song. And whoever is asleep gets the biggest one.
  if (t.kind === "melee" && d.zones?.some(z => z.owner === foe && z.type !== "hole")) score *= 1 - rule.smart * .6;
  if (foe.conditions?.sleep?.left > .5) score += t.power * .4;
  if (foe.open > .2 && type === "ground") score -= 8;
  // Better to hurt a cursed doll from over here. And a doll likes to hand out curses.
  if (isDoll(foe) && t.kind === "melee") score *= 1 - rule.smart * .55;
  if (isDoll(me) && t.curse) score += 5;
  return score * (1 + (d.random() - .5) * (1.7 - rule.smart * 1.5));
}
function choose(d, rule) {
  const me = d.e, usable = usableMoves(d).filter(m => reaches(d, m) && m.type !== "stand" || reaches(d, m) && gapOf(d) < .4);
  if (me.burst >= 100) return "signature";
  // The careful ones never empty their Aura.
  const spare = rule.smart > .5 && me.hp > me.max * .3 && !(d.p.open > 0) ? 8 : 0, ready = usable.filter(({ t }) => me.aura - t.cost >= spare);
  const heavyStands = slotType(monari[me.id], "heavy") === "stand", stale = me.habit?.key === "strike" && me.habit.n >= basicLimit(me.id);
  const best = ready.map(m => ({ key: "tech" + m.i, score: worth(d, m, rule) })).sort((a, b) => b.score - a.score)[0];
  // Nothing but fists left, and they go through: it waits behind its guard instead.
  if (ghostly(d.p)) return best && best.score > 0 ? best.key : canGuard(me) ? "guard" : "step";
  // One turn in three is a plain attack, which costs nothing and lets Aura come back.
  if (best && (d.beat % 3 !== 1 || stale || me.basicLock > 0)) return best.key;
  return (d.beat % 2 && !stale) || heavyStands ? "strike" : "heavy";
}

// Somebody is up there. It never just stands under them: it shoots, runs in and jumps, slips
// from side to side, or waits behind a guard.
function answerFlier(d, rule) {
  const me = d.e, foe = d.p, ready = usableMoves(d).filter(({ t }) => me.aura - t.cost >= 10).sort((a, b) => worth(d, b, rule) - worth(d, a, rule)), jump = leapable(foe) || flying(me);
  const far = ready.find(({ t }) => t.kind === "projectile"), rush = jump && ready.find(({ t, type }) => t.kind === "melee" && type === "rush"), help = ready.find(({ t }) => t.kind === "support");
  const plans = [[far && 3.2, () => "tech" + far.i], [rush && 1.8, () => "tech" + rush.i], [jump && me.basicLock <= 0 && 2, () => "strike"], [help && .8, () => "tech" + help.i], [me.stepLock <= 0 && 1.7, () => "step"], [guardOf(me) > 40 && 1.5, () => "guard"]].filter(p => p[0]);
  if (me.burst >= 100 && jump && d.random() < .5) { d.startAction(me, "signature"); d.ai = .4; return; }
  let pick = d.random() * plans.reduce((n, p) => n + p[0], 0); const plan = plans.find(p => (pick -= p[0]) <= 0) || plans[0];
  if (plan) d.startAction(me, plan[1]()); d.ai = .16 + d.random() * (.55 - rule.smart * .25);
}

// Its attacks flow into each other too (flow.js): most of all when a dodge has just been
// spent. A beginner almost never does it, a master often, and nobody empties its Aura for it.
function flow(d, rule) {
  const me = d.e, foe = d.p, act = me.act, b = d.brain, way = opening(act);
  if (b.next) {
    if (b.next.act !== act) b.next = null;
    else if (d.clock >= b.next.at) { const { key } = b.next; b.next = null; d.startAction(me, key); }
    return;
  }
  if (!way || b.linked === act || !["melee", "projectile", "area"].includes(act.kind)) return;
  // On the way in, only a fighter waiting with a counter makes it change its mind.
  if (way === "run" && !(foe.act?.kind === "melee" && foe.act.profile?.travel === 0)) return;
  b.linked = act; const dodged = foe.act?.move === "step", length = act.chain || 0;
  if (length >= (rule.smart > .8 ? 2 : 1) || d.random() > rule.smart * (way === "run" ? .7 : dodged ? .85 : .45)) return;
  const options = usableMoves(d).filter(m => m.type !== "stand" && (way !== "run" || m.t.kind === "projectile") && ["melee", "projectile", "area"].includes(m.t.kind || "melee") && me.aura - m.t.cost >= 12 && reaches(d, m)).sort((x, y) => worth(d, y, rule) - worth(d, x, rule));
  if (options[0]) b.next = { act, key: "tech" + options[0].i, at: d.clock + rule.react * .45 * (.8 + .4 * d.random()) };
}

// Its guard stays up for as long as somebody keeps coming, and comes down before it breaks.
// A beginner lets go early; a master holds on and hits back when the chain is over.
export function keepsGuard(d) {
  const me = d.e, foe = d.p, rule = SKILL[d.skill] || SKILL[2], act = foe.act; if (d.practice?.behavior === "guard") return true;
  return ["melee", "projectile", "area"].includes(act?.kind) && me.act.heldTime < .5 + rule.smart * 2 && guardOf(me) > 45 - rule.smart * 20;
}

export function think(d, dt) {
  const me = d.e, foe = d.p, rule = squint(SKILL[d.skill] || SKILL[2], blindness(me)), b = d.brain;
  // Nebul's shadows: it sees some of them coming and swats them, one decision for each.
  const shadow = d.ai < 10 && nextShadow(foe.act);
  if (shadow) {
    if (b.flock !== foe.act || b.shadow !== shadow.n) Object.assign(b, { flock: foe.act, shadow: shadow.n, swats: d.random() < Math.min(.8, rule.notice * 1.15) });
    if (b.swats) { if (shadow.wait <= .17 && swatNow(foe.act)) d.startAction(me, "strike"); return; }
  }
  // Drawing Aura in: it lets go when something comes at it and it notices, or when it has enough for two moves.
  if (me.gather) { const danger = foe.act && !["step", "guard"].includes(foe.act.move); if (danger && b.saw !== foe.act) { b.saw = foe.act; if (d.random() < rule.notice) d.gather(false, "e"); } else if (me.aura >= me.auraMax * .62) d.gather(false, "e"); return; }
  // Somebody else is doing it: that is the moment to go.
  if (foe.gather && foe.gather.t > rule.react && d.ai < 10 && b.rush !== foe.gather) { b.rush = foe.gather; if (d.random() < rule.punish + .15) d.ai = Math.min(d.ai, .05); }
  // A test or a lesson parks the opponent by giving it a very long wait.
  if (d.ai < 10 && d.ready(me) && defend(d, rule)) return;
  if (d.tellLeft > 0) {
    d.tellLeft = Math.max(0, d.tellLeft - dt);
    if (d.tellLeft === 0) { d.startAction(me, d.tell); d.tell = ""; d.ai = between(d, rule.pause) * (isDoll(me) ? 3.6 : 1); }
    return;
  }
  // In a cage there is nothing to decide: it can only guard what comes.
  if (caged(me)) return;
  if (me.act && d.ai < 10) flow(d, rule);
  if (!d.ready(me)) return;
  // Someone who just swung at nothing is open for a moment.
  if (foe.open > .15) { if (b.open === undefined) b.open = d.random() < rule.punish; } else b.open = undefined;
  if (b.open) { b.open = false; d.beat += d.beat % 3 === 1 ? 1 : 0; d.tell = choose(d, rule); d.tellLeft = .14; return; }
  d.ai -= dt; if (d.ai > 0) return;
  if (switchIn(d)) return;
  if (foe.act?.hover && beamsLeft(foe.act) || outOfReach(foe) && !flying(me) && d.random() < .6) { answerFlier(d, rule); return; }
  d.beat++;
  // It steps up a stage when the fight turns serious, the same way a player can.
  if (!whyNotAscend(me) && d.beat > 2 && me.aura >= me.auraMax * .5 && (me.hp < me.max * (d.skill === 3 ? .85 : .7) || foe.stage > me.stage) && (d.skill === 3 || d.random() < .5)) { d.ascend(me); d.ai = .5; return; }
  if (awakeningOf(me) && !whyNotAwaken(me) && d.random() < .55) { d.ascend(me); d.ai = .4; return; }
  // No point hitting a raised guard. Wait it out, then hit hard enough to crack it.
  if (foe.act?.move === "guard" && (b.waits = (b.waits || 0) + 1) <= 2 && d.random() < rule.smart) { d.ai = .22; return; }
  b.waits = 0;
  // Someone who keeps throwing the same attack gets an answer to it.
  if (foe.basicCount >= 2 && canGuard(me) && d.random() < rule.answer) {
    const counters = standing(d, usableMoves(d));
    if (counters.length && d.random() < .5) d.startAction(me, counters[d.beat % counters.length]); else d.startAction(me, "guard");
    d.ai = .35; return;
  }
  if (d.gathers && d.skill > 0 && !foe.act && me.aura < me.auraMax * .40 && me.burst < 100 && !whyNotGather(me) && d.random() < .30 + .14 * d.skill) { if (d.gather(true, "e")) { d.ai = .3; return; } }
  d.tell = choose(d, rule); d.tellLeft = rule.tell * (.85 + .3 * d.random());
}
