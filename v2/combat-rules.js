import { backAt } from "./ambush.js";
import {techniqueIdentity} from './technique-identity.js';
import {surveyMonari} from './survey-species.js';
import { CHARGED_SPEC, BURST_SPEC } from "./archetypes.js";
import { getElementModifier } from "../src/config/elementEffectivenessConfig.ts";

// Simulation coordinates are independent of the phone's orientation and size.
// Rendering uses the same pose and projectile state; there are no cosmetic lunges.
export const COMBAT = Object.freeze({
  tick: 1 / 120, bodyX: .072, bodyY: .155, bodyCenter: .19,
  meleeReach: .145, projectileRadius: .025, projectileSpeed: .85,
  recovery: { strike: 0, heavy: 0, cast: 0, signature: .9, guard: 0, step: 0 },
  basicReset: .9, basicRecovery: .8,
  // A planted strike stays live this long, so it can be timed against a run-up.
  // Everything hits a little softer, so a duel has room for reading and timing.
  pace: .78,
  counterWindow: .30, counterDamage: 1.35,
  // Seconds between arriving and the first hit. A tap keeps its short beat, so it
  // can be read; anything the player committed to strikes on arrival.
  arrival: { heavy: .07, technique: .10, signature: .07 },
  // The creator's rule (Dec 30): a move launches the moment its button is pressed. These are
  // the seconds until it leaves the body, whatever its drawings were timed for: a shot, a
  // heal, a strike on the spot, the first step of a run. The ground is the exception: the
  // body hits at once, and the floor needs a moment to break open under the target.
  launch: { projectile: .12, support: .20, stand: .16, run: .06, area: .40, stomp: .10 },
  // Once a run arrives, how much faster than drawn the first hit comes.
  windup: { heavy: 1.7, technique: 1.35, signature: 1.6 },
  // A step is over the moment the feet touch the ground again, and the next one can go right then
  // (creator, Jan 1), so a whole combo can be dodged hit by hit. It slips a hit while in the air.
  // Three in a row, then a breath; standing still for a moment brings all three back.
  stepCost: 0, stepStart: .05, stepEnd: .29, stepLand: .34, stepLimit: 3, stepRest: 1.3, stepReset: .8,
  // Repeating one plain attack: full, then 75%, 55% and 45%. Hitting someone who just
  // missed or was guarded: 25% more, for as long as they are open.
  // Running an attack chain into a raised guard costs Sync: this much for every link, up to three.
  chainedIntoGuard: 4,
  // The cheap little shots come in threes: after the third they need a real rest (creator, Jan 2).
  // `keep`: this long without one and the count starts again. Shared by every quick shot a Monari has.
  // tools/quick-sim.ts is how these were found: tapping nothing else should never beat playing well.
  quick: Object.freeze({ shots: 3, keep: 2, rest: 5 }),
  stale: Object.freeze([1, .75, .55, .45]), punish: 1.25, openAfter: .45, openLock: .28,
  perfectGuard: .16,
});
import { arch } from "./exact.js";
import { hoverHeight } from "./hover.js";
import { flightHeight, leapHeight } from "./support.js";
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

export function attackElement(monari, action) {
  // A basic attack is only claws, fists and teeth, so it is Neutral, unless it is a blast
  // (data.js). The element comes with the moves.
  const spec = action?.move === "signature" ? BURST_SPEC[monari.profile?.slug] : null;
  return (action?.technique?.element ?? action?.basic?.element ?? spec?.element ?? monari.profile?.elements?.[0] ?? monari.element ?? "neutral").toLowerCase();
}
export function elementMatchup(element, defender) {
  const types = [...new Set(defender.profile.elements.map(t => t.toLowerCase()))];
  // Average dual types: weakness + resistance = 1.25; no multiplicative 3× spikes.
  return types.reduce((sum, t) => sum + getElementModifier(element, t), 0) / types.length;
}
// A hybrid attack (twin) is two elements at once. It lands as the one that hurts this opponent more.
export function landsAs(element, twin, defender) { const other = twin && String(twin).toLowerCase(); return other && elementMatchup(other, defender) > elementMatchup(element, defender) ? other : element; }
export const twinOf = (id, action) => action?.technique ? action.technique.twin : action?.move === "signature" ? BURST_SPEC[id]?.twin : undefined;
export function attackKind(actor, action) {
  if(action.technique?.kind)return action.technique.kind;
  const id = techniqueIdentity(action.technique);
  if (!action.technique && action.move === "heavy" && CHARGED_SPEC[actor.id]?.kind) return CHARGED_SPEC[actor.id].kind;
  if (!action.technique && action.move === "signature" && BURST_SPEC[actor.id]?.kind) return BURST_SPEC[actor.id].kind;
  if (actor.id === "uvee" && action.move === "signature") return "projectile";
  if (surveyMonari[actor.id]&&["budzap","bloomfawn","glintcub","lavyke","nimbli","zapolotl"].includes(actor.id)&&action.move==="signature")return "projectile";
  if (id === "seed-shot") return "projectile";
  if (["vine-snare", "root-pulse"].includes(id) ||
      (actor.id === "sproutodon" && ["cast", "signature"].includes(action.move))) return "area";
  return action.move === "cast" ? "projectile" : "melee";
}
export function evading(actor) {
  // A Monari that runs as a shadow (`blink`) isn't there until it comes back up.
  return actor.act?.move === "step" && actor.act.t >= COMBAT.stepStart && actor.act.t <= COMBAT.stepEnd || Boolean(actor.act?.technique?.blink && (actor.act.phase === "approach" || actor.act.technique.behind && Math.abs(actor.act.t / actor.act.duration - backAt(actor.act)) < .06));
}
export function combatPose(actor) {
  const a = actor.act;
  let x = actor.x, y = 0;
  if (actor.drag) x = actor.drag.from + (actor.drag.to - actor.drag.from) * ease(actor.drag.t / actor.drag.time);
  else if (actor.returning) x = actor.returning.from + (actor.homeX - actor.returning.from) * ease(actor.returning.t / .3);
  if (a) {
    const t = clamp(a.t / a.duration, 0, 1);
    if (a.kind === "melee") {
      if (a.technique?.behind) x = a.phase === "attack" && t >= backAt(a) ? actor.homeX : a.positionX;
      else if (Number.isFinite(a.positionX)) {
        const end = a.contacts?.at(-1) ?? a.contact;
        // After the rush of a Soul Burst it springs back to its own side for what comes next.
        const back = a.finale?.length ? ease((t - end - .04) / Math.max(.06, a.finale[0].at - end - .07)) : ease((t - end - .08) / Math.max(.08, 1 - end - .08));
        x = a.positionX + (actor.homeX - a.positionX) * back;
      } else x = a.originX;
      y = a.phase === "approach" ? 0 : arch(t) * (a.move === "heavy" ? .052 : .014);
    } else if (a.move === "step") {
      x -= a.dir * .15 * arch(t);
      y = .055 * arch(t);
    } else if (a.hover) y = hoverHeight(a);
  }
  // Heights of the other side are only read from its own flight, never back and forth.
  const up = foe => foe?.act?.hover ? hoverHeight(foe.act) : foe?.aloft ? flightHeight({ aloft: foe.aloft }) : 0;
  if (actor.aloft) y = Math.max(y, flightHeight(actor, a?.foe ? up(a.foe) : 0));
  else if (a?.leap) y = Math.max(y, leapHeight(a, up(a.foe)));
  // `slip`: an online duel that is being put right, while it is drawn (net-duel.js). Never there when it is worked out.
  const slip = actor.slip; return slip ? { x: clamp(x + slip.x, .04, .96), y: Math.max(0, y + slip.y) } : { x: clamp(x, .04, .96), y };
}
// A grown stage is a bigger target.
export const bodyOf = actor => COMBAT.bodyX * (actor?.body ?? 1);
export function meleeTouches(actor, target, action) {
  const p = combatPose(actor), q = combatPose(target);
  const forward = (q.x - p.x) * action.dir;
  return forward >= -.025 && forward <= (action.profile?.reach ?? COMBAT.meleeReach) + bodyOf(target) + .003 && Math.abs(p.y - q.y) < .17;
}
export function areaTouches(target, action) {
  const p = combatPose(target);
  // `sea`: the whole floor at once. `above`: it comes from the sky, so somebody in the air is in the way.
  if (action.technique?.sea) return true;
  if (action.technique?.above) return Math.abs(p.x - action.aimX) <= .115 + bodyOf(target);
  return Math.abs(p.x - action.aimX) <= .115 + bodyOf(target) && p.y < .035;
}
// Swept relative segment avoids tunnelling when either projectile OR target moves.
export function projectileTouches(previous, next, oldTarget, target, radius = COMBAT.projectileRadius, body = COMBAT.bodyX) {
  const rx = body + radius, ry = COMBAT.bodyY + radius;
  const ax = (previous.x - oldTarget.x) / rx;
  const ay = (previous.y - oldTarget.y - COMBAT.bodyCenter) / ry;
  const bx = (next.x - target.x) / rx;
  const by = (next.y - target.y - COMBAT.bodyCenter) / ry;
  const dx = bx - ax, dy = by - ay;
  const u = clamp(-(ax * dx + ay * dy) / (dx * dx + dy * dy || 1), 0, 1);
  const nx = ax + dx * u, ny = ay + dy * u; return nx * nx + ny * ny <= 1;
}

// Fast martial fighters sustain four basics; heavier fighters sustain three.
// This limits continuous pressure, independently of technique/defense readiness.
export function basicLimit(id) {
  return ["flarepaw", "miko", "voltkit", "pufflet", "sparail", "budzap", "duskhare", "glintcub", "zapolotl", "foamlet", "fernix"].includes(id) ? 4 : 3;
}
export function basicRecoveryFor(id,speedFactor=1){
 // Ranged Cosmic basics leave a real opening after the third attack.
 return ['uvee','nimbli','prismaris'].includes(id)?Math.max(5,5*speedFactor):COMBAT.basicRecovery*speedFactor;
}
export function projectileRadiusFor(id, technique) {
  if (id === 'droplet' && techniqueIdentity(technique) === 'aqua-splash') return .042;
  if (techniqueIdentity(technique) === "uvee-orbital-wave") return .09;
  if (techniqueIdentity(technique) === "seed-shot") return .045;
  if (technique?.name === "Ember Shot") return .06;
  if (technique?.girth) return .095;
  if (technique?.spheres) return .105;
  if (technique?.motion === "slash" || (id === "miko" && !technique)) return .075;
  return id === "droplet" || id === "flarepaw" ? .075 : .065;
}

// Move properties are explicit. Body size/Defense never grants automatic armor.
export function moveProfile(id, move, technique) {
  const key = techniqueIdentity(technique);
  const heavy = move === "heavy" || move === "signature" || key === "flame-vortex";
  const profile = { weight: heavy ? "Heavy" : "Light", impact: heavy ? 2 : 1,
    range: "Close", reach: .145, travel: .55, armor: 0, armorStart: .14, armorEnd: .68 };
  if (id === "uvee" && move === "strike") profile.reach = .20;
  if (id === "uvee" && move === "heavy") profile.armor = 2;
  if ((id === "uvee"||["budzap","bloomfawn","glintcub","lavyke","nimbli","zapolotl"].includes(id)) && move === "signature") profile.range = "Long";
  if (move === "cast") Object.assign(profile, { range: "Long", travel: 0 });
  if (["vine-snare", "root-pulse"].includes(key) ||
      (id === "sproutodon" && !technique && ["cast", "signature"].includes(move))) profile.range = "Area";
  if ((id === "pangnor" && move === "heavy") || key === "breaker-ram" ||
      (id === "droplet" && move === "signature")) profile.armor = 2;
  if (!technique && move === "heavy") Object.assign(profile, CHARGED_SPEC[id]?.profile);
  if (!technique && move === "signature") Object.assign(profile, BURST_SPEC[id]?.profile);
  Object.assign(profile, technique?.profile);
  // Wind and Thunder moves are fast on everybody, however slow the Monari itself is.
  const quick = QUICK[technique?.element]; if (quick) profile.pace = Math.max(quick.run * (["rush", "dive", "ram"].includes(technique.motion) ? 1.2 : 1), 0);
  return profile;
}
const QUICK = { Wind: { run: 1.5, shot: 1.25 }, Thunder: { run: 1.65, shot: 1.4 } };
export const shotSpeed = technique => Math.max(technique?.projectileSpeed ?? COMBAT.projectileSpeed, technique?.patient || technique?.motion === "breath" && !QUICK[technique.element] ? 0 : QUICK[technique?.element]?.shot ?? 0);
// A melee move with no travel is planted: it waits for the opponent to come.
export const planted = action => action?.kind === "melee" && action.profile?.travel === 0;
const RUN_FROM = .18; // the part of a run-up before the first step
// How fast an action's own clock runs until it launches (COMBAT.launch), and how many
// seconds are left until then.
export function launchRate(act) {
  // `patient`: the few that are meant to be seen coming (last lessons, Celestial Judgment).
  if (!act || act.hover || act.technique?.patient || act.kind === "defense" || !COMBAT.launch[act.kind] && act.kind !== "melee") return 1;
  if (act.kind === "melee" && !planted(act)) {
    if (act.phase === "startup") return Math.max(1, RUN_FROM * act.duration / COMBAT.launch.run);
    return act.t / act.duration < act.contact ? COMBAT.windup[act.move === "signature" ? "signature" : act.technique ? "technique" : act.move] ?? 1 : 1;
  }
  const marks = act.kind === "projectile" ? act.shots : act.contacts, t = act.t / act.duration, wait = COMBAT.launch[act.kind === "melee" ? "stand" : act.kind];
  if (t < marks[0]) return Math.max(1, marks[0] * act.duration / wait);
  // The time a move used to spend winding up goes into its follow-through, so nobody attacks
  // more often than before: only the wait in front of the attack is gone.
  if (!act.technique || act.kind === "melee" || t < marks.at(-1)) return 1;
  const rest = (1 - marks.at(-1)) * act.duration, saved = Math.max(0, marks[0] * act.duration - wait);
  return rest / (rest + saved);
}
export const untilMark = (act, at) => Math.max(0, (at - act.t / act.duration) * act.duration) / launchRate(act);
// Still on the way in, with nothing landed yet: the moment to counter.
export const runningIn = action => action?.kind === "melee" && action.profile?.travel > 0 && action.contactIndex === 0;
export function approachSpeed(speed) { return clamp(.90 + (speed - 44) * .01, .65, 1.15); }
export function armorActive(action) {
  if (!action?.profile?.armor) return false;
  const t = action.t / action.duration;
  return t >= action.profile.armorStart && t <= action.profile.armorEnd;
}
// How hard an attack has to be hit before it stops: 1 any clean hit, 2 only a
// charged attack, a heavy move or a timed counter, 3 nothing at all.
//   Basic 1 · Charged and the four moves 2 · Soul Burst 3
// Healing and other support moves stay at 1, so they need a safe moment.
export function poiseOf(action) {
  if (!action || !["melee", "projectile", "area"].includes(action.kind)) return 1;
  return action.move === "signature" ? 3 : action.technique || action.move === "heavy" ? 2 : 1;
}
// Committed: there is still a hit or a shot to come, and this blow can't stop it.
export function holdsFirm(target, incoming, counter = false) {
  const a = target.act, poise = poiseOf(a);
  // Under Weight of the Moon nobody has the strength to push through a hit.
  if (target.heavy && poise < 3) return false;
  if (poise === 3 && a.finale && a.finaleIndex < a.finale.length) return true;
  if (poise < 2 || (a.kind === "projectile" ? a.shotIndex >= a.shots.length : a.contactIndex >= a.contacts.length)) return false;
  return poise > (counter ? 2 : incoming?.profile?.impact ?? 1);
}
export function canInterrupt(target, incoming) {
  const a = target.act;
  if (holdsFirm(target, incoming)) return false;
  if (a && target.heavy && a.kind !== "defense" && poiseOf(a) < 3) return true;
  if (!a || a.kind === "defense" || a.released || a.contactIndex > 0 || target.staggerImmune > 0) return false;
  return !armorActive(a) || (incoming.profile?.impact ?? 1) >= a.profile.armor;
}
