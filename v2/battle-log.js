// The battle log: what really happened in a duel, for whoever checks the game later.
// The player never sees it. It holds no names, no story choices and nothing about the
// person: only a random number for the device, the fighters, the buttons and the math.
//
// Three jobs:
//   1  write down every button, attack, hit, guard, item, ability and stage change
//   2  do every damage sum a second time, with its own copy of the rules, and raise a
//      flag when the two disagree (RULES below must be changed together with the game)
//   3  send it to the game's server when the duel is over (server/src/routes/battleLogs.ts)
//
// Nothing here may change a duel: the duel calls it through watch(), which swallows
// every error, and no value it returns is used.
import { ART_API } from "./art-settings.js";
import { monari } from "./data.js";
import { costOf } from "./abilities.js";
import { CONDITION_RULES, conditionOf } from "./gives.js";
import { elementsAt, needsStage, stageOf, statsAt } from "./stages.js";
import { getElementModifier } from "../src/config/elementEffectivenessConfig.ts";

export const LOG_VERSION = 1;
// A second copy, on purpose. docs/gameplay/BATTLE_LOG.md explains each number.
const RULES = {
  power: { strike: 11, heavy: 19, cast: 22, signature: 35 }, pace: .78, crit: 1.4, counter: 1.35, astral: 1.15, guard: .35, perfect: .10,
  level: lv => 1 + (lv - 7) * .022, grown: (lv, from) => 1 - (1 - from) * ((100 - lv) / 99) ** 1.5, gap: (a, d) => Math.sqrt(RULES.grown(a, .4) / RULES.grown(d, .4)), stats: (a, d) => Math.min(1.2, Math.max(.8, Math.sqrt(a / Math.max(1, d)))), bond: (bond, sync) => .88 + bond * .02 + sync * .001,
  stage: { 1: [1, 1], 2: [1.12, .94], 3: [1.25, .88] }, surge: 1.18, tired: .88, critCap: .20, stale: [1, .75, .55, .45], punish: 1.25, leap: .75, chain: n => Math.max(.55, .85 ** n),
  critical: (bond, sync) => Math.min(.20, Math.max(.04, .04 + (bond - 1) * .01 + (sync >= 80 ? .06 : 0))),
  weather: { sun: { fire: 1.15, light: 1.15, flora: 1.1, water: .8 }, rain: { water: 1.25, thunder: 1.15, fire: .7 }, snow: { ice: 1.2, fire: .8 } }, ground: 1.25,
};
const MOST_EVENTS = 1600, near = (a, b, slack = .004) => Math.abs(a - b) <= Math.max(1e-6, Math.abs(b) * slack), r2 = n => Math.round(n * 100) / 100, r3 = n => Math.round(n * 1000) / 1000;
const steps = a => { let n = 0; for (let s = (a.anchor || 1) + 1; s <= (a.stage || 1); s++) if (!stageOf(a.id, s)?.form) n++; return n; };
const ruleOf = a => { const own = stageOf(a.id, a.stage)?.rule; return own ? [own.power, own.guard] : RULES.stage[a.stage] || [1, 1]; };
// What may come out of an action that is still going on: "run" while it is running up, "after"
// once it has done its work. Written again from docs/gameplay, not taken from flow.js.
function goesOn(act, move) {
  if (!act || act.hover || act.move === "signature" || act.finale?.length) return "";
  const jab = m => ["strike", "heavy"].includes(m), jabs = !act.technique && jab(act.move) && jab(move);
  if (act.move === "step") return act.t >= (move === "step" ? .34 : .29) ? "after" : "";
  if (act.kind === "defense") return act.t >= .12 && move !== "guard" ? "after" : "";
  if (jabs) return "";
  if (act.kind === "melee" && act.profile.travel > 0 && ["startup", "approach"].includes(act.phase)) return "run";
  const shot = act.kind === "projectile", times = shot ? act.shots : act.contacts, end = Math.max(times[times.length - 1], act.clean && act.throwAt || 0) * act.duration;
  if ((shot ? act.shotIndex : act.contactIndex) !== times.length || (act.after || 0) < .10 || act.t < end + (act.kind === "melee" ? .07 : 0)) return "";
  return act.opened && (move === "guard" || move === "step") ? "" : "after";
}
const moveId = act => act?.technique?.id || act?.move || "?";
// Does this ability line count right now? Read straight from the ability's own data.
function counts(rule, me, foe, facts, sky) {
  const w = rule.when || {}, f = rule.for || rule.against || {}, hp = me.hp / me.max;
  if (f.element && f.element.toLowerCase() !== facts.element) return false; if (f.category && f.category !== facts.category) return false; if (f.delivery && f.delivery !== facts.delivery) return false; if (f.heavy && !facts.heavy || f.hybrid && !facts.hybrid) return false; if (f.contact && !facts.contact || f.far && facts.contact) return false;
  if ("hpBelow" in w && !(hp < w.hpBelow)) return false; if ("hpAbove" in w && !(hp > w.hpAbove)) return false; if ("auraAbove" in w && me.aura < w.auraAbove) return false; if ("syncAbove" in w && me.rhythm < w.syncAbove) return false;
  if (w.weather && sky !== w.weather) return false; if (w.ascended && !(me.stage > me.anchor)) return false; if (w.doll && me.stage !== 1) return false; if ("foeHpBelow" in w && !(foe.hp / foe.max < w.foeHpBelow)) return false; if ("foeSyncBelow" in w && !(foe.rhythm < w.foeSyncBelow)) return false;
  if (w.foeCondition) { let any = false; for (const c of Array.isArray(w.foeCondition) ? w.foeCondition : [w.foeCondition]) if (foe.conditions?.[c]?.left > 0 || c === "slow" && foe.conditions?.soaked?.left > 0) any = true; if (!any) return false; }
  return true;
}
const product = list => list.reduce((n, x) => n * x, 1);

export class BattleLog {
  constructor(duel, about = {}) {
    this.duel = duel; this.about = about; this.events = []; this.flags = []; this.tally = {}; this.ledger = new Map(); this.crit = [0, 0]; this.closed = false; this.cut = 0;
    this.sides = [[duel.p, ...duel.bench], [duel.e, ...duel.enemyBench]].map(team => team.map(a => ({ id: a.id, lv: a.level, bond: a.bondLevel, st: a.stage, hp: a.hp, max: a.max, ab: a.trait?.id || "", mv: a.techniques.map(t => t.id) })));
    for (const a of [duel.p, duel.e, ...duel.bench, ...duel.enemyBench]) { this.ledger.set(a, a.hp); this.checkStats(a); }
  }
  side(a) { return a === this.duel.p || this.duel.bench.includes(a) ? 0 : 1; }
  put(kind, a, data) { if (this.events.length >= MOST_EVENTS) { this.cut++; return; } this.events.push([Math.round(this.duel.clock * 1000), kind, a ? this.side(a) : -1, ...data]); }
  flag(code, detail) { const same = this.flags.find(f => f.code === code); if (same) { same.n++; if (same.more.length < 4) same.more.push(detail); return; } this.flags.push({ code, n: 1, at: Math.round(this.duel.clock * 1000), detail, more: [] }); }
  row(a, id) { const key = this.side(a) + ":" + a.id + ":" + a.stage + ":" + id; return this.tally[key] ||= { use: 0, hit: 0, guard: 0, perfect: 0, miss: 0, dodge: 0, crit: 0, counter: 0, dmg: 0, want: 0 }; }
  spent = new WeakMap();
  get free() { return Boolean(this.duel.practice); } // practice may set any number it likes

  checkStats(a) { if (this.free) return; const want = statsAt(a.id, a.stage, monari[a.id].stats); want.speed = Math.round(want.speed * RULES.grown(a.level, .55)); for (const k of Object.keys(want)) if (a.stats[k] !== want[k]) this.flag("stats-off", { id: a.id, st: a.stage, stat: k, is: a.stats[k], want: want[k] }); }
  // A button. `ok` is what the game answered; `why` is why it should have said no.
  input(move, ok) {
    const d = this.duel, a = d.p, slot = /^tech[0-3]$/.test(move) ? Number(move[4]) : -1, t = slot >= 0 ? a.techniques[slot] : null, was = this.before; this.before = null;
    const why = !was ? "" : was.over ? "over" : was.busy || was.act && !was.goes[move] ? "busy" : was.stun ? "stunned" : t && was.cool[slot] > 0 ? "cooldown" : t && a.level < t.level ? "level" : t && was.young[slot] ? "stage" : t?.revive && !was.revive ? "nobody" : ["strike", "heavy"].includes(move) && was.basic > 0 ? "resting" : move === "signature" && was.soul < 100 ? "soul" : move === "step" && was.step > 0 ? "cooldown" : move === "guard" && was.wall <= 20 ? "broken" : was.aura + (was.goes[move] === "run" ? was.half : 0) < ((t ? was.price[slot] : undefined) ?? (move === "cast" ? 28 : 0)) ? "aura" : "";
    this.put("in", a, [t?.id || move, ok ? 1 : 0, ok ? "" : why]);
    if (was && ok === Boolean(why)) this.flag(ok ? "button-should-fail" : "button-ignored", { move: t?.id || move, why, was });
  }
  remember() { const d = this.duel, a = d.p; this.before = { over: Boolean(d.over || d.loading), busy: a.lock > 0 || a.hp <= 0, act: Boolean(a.act), half: a.act?.technique ? Math.round(this.spent.get(a.act) * .5) || 0 : 0, goes: Object.fromEntries(["strike", "heavy", "guard", "step", "signature", "tech0", "tech1", "tech2", "tech3"].map(m => [m, goesOn(a.act, m)])), stun: a.conditions?.stun?.left > 0 || a.conditions?.sleep?.left > 0, cool: [...a.cooldowns], basic: a.basicLock, soul: a.burst, step: a.stepLock, aura: a.aura, wall: a.guard ?? 100, revive: d.canRevive(a), young: a.techniques.map(t => needsStage(a, t)), price: a.techniques.map(t => costOf(a, t)) }; }
  start(a, act, aura) {
    const cost = (act.technique ? costOf(a, act.technique) : undefined) ?? { cast: 28 }[act.move] ?? 0; this.spent.set(act, cost); this.row(a, moveId(act)).use++; this.put("act", a, [moveId(act), r2(aura), r2(a.aura)]);
    if (!a.practice?.infiniteAura && !near(aura - a.aura, cost, .01) && Math.abs(aura - a.aura - cost) > .02) this.flag("aura-cost", { id: a.id, move: moveId(act), paid: r2(aura - a.aura), cost });
  }
  // Right before an attack spends its bonuses: which ones count?
  bonus(a, foe, act, facts, sky, bonus) {
    const mine = product([...(a.trait?.while || []).filter(x => x.power && !x.against && counts(x, a, foe, facts, sky)).map(x => x.power), ...(a.boosts || []).filter(b => b.power && (!b.element || b.element.toLowerCase() === facts.element)).map(b => b.power)]);
    if (!near(mine, bonus)) this.flag("bonus-off", { id: a.id, ab: a.trait?.id, move: moveId(act), is: r3(bonus), want: r3(mine) });
  }
  hit(a, foe, act, h) {
    const id = moveId(act), row = this.row(a, id), base = act.technique ? act.technique.power : RULES.power[act.move] * (act.basic?.worth ?? 1) + (a.id === "droplet" && ["heavy", "strike"].includes(act.move) ? 3 : 0), types = [...new Set(elementsAt(monari, foe.id, foe.stage).map(t => t.toLowerCase()))];
    const [power] = ruleOf(a), [, tough] = ruleOf(foe), stage = power * RULES.surge ** steps(a) * (a.exhausted > 0 ? RULES.tired : 1) * tough, match = types.reduce((n, t) => n + getElementModifier(h.element, t), 0) / types.length, weather = (RULES.weather[h.sky]?.[h.element] ?? 1) * (h.ground === h.element ? RULES.ground : 1);
    const special = h.category === "Special", atk = a.stats[special ? "specialAttack" : "attack"], def = foe.stats[special ? "specialDefense" : "defense"];
    const want = base * h.bonus * stage * weather * h.taken * RULES.level(a.level) * RULES.gap(a.level, foe.level) * RULES.stats(atk, def) * RULES.bond(a.bondLevel, h.sync) * RULES.pace * match * (h.critical ? RULES.crit : 1) * (h.counter ? RULES.counter : 1) * (act.leap ? RULES.leap : 1) * RULES.stale[h.habit || 0] * RULES.chain(act.chain || 0) * (h.punish ? RULES.punish : 1) * (special && act.astral ? RULES.astral : 1) * h.weight;
    if (!near(want, h.raw, .003)) this.flag("damage-off", { id: a.id, st: a.stage, foe: foe.id, move: id, is: r3(h.raw), want: r3(want), base, bonus: r3(h.bonus), stage: r3(stage), weather, taken: r3(h.taken), atk, def, match, crit: h.critical, counter: h.counter, habit: h.habit, punish: h.punish, weight: r3(h.weight) });
    // Part damage is carried from hit to hit, so one hit may round by one.
    const open = h.blocked ? Math.max(1, h.carried * (h.perfect ? RULES.perfect : RULES.guard) * h.guardBonus) : h.carried;
    if (Math.abs(open - h.shown) > 1) this.flag(h.blocked ? "guard-off" : "rounding-off", { id: a.id, move: id, is: h.shown, want: r2(open) });
    if (!h.blocked && h.shown < 1 && want >= 1.01) this.flag("no-damage", { id: a.id, move: id, want: r2(want) });
    if (!h.blocked && !this.free && h.shown > foe.max * .75 && a.level <= foe.level + 6) this.flag("huge-hit", { id: a.id, lv: a.level, st: a.stage, foe: foe.id, flv: foe.level, move: id, dmg: h.shown, max: foe.max });
    if (foe.hp < 0 || foe.hp > foe.max || !Number.isFinite(foe.hp)) this.flag("health-broken", { id: foe.id, hp: foe.hp, max: foe.max });
    if (!h.blocked) { this.crit[0] += Number(h.critical); this.crit[1] += Math.min(RULES.critCap, RULES.critical(a.bondLevel, h.sync) + (a.ability?.critical ?? 0)); }
    row[h.blocked ? h.perfect ? "perfect" : "guard" : "hit"]++; if (h.critical) row.crit++; if (h.counter) row.counter++; row.dmg += h.shown; row.want = r2(row.want + want);
    this.put("hit", a, [id, h.element, special ? "S" : "P", base, r3(h.weight), atk, def, r3(h.bonus), r3(stage), weather, r3(h.taken), match, Math.round(h.sync), h.critical ? 1 : 0, h.counter ? 1 : 0, h.blocked ? h.perfect ? 2 : 1 : 0, r2(want), h.shown, foe.hp, foe.max, h.habit || 0, h.punish ? 1 : 0]);
  }
  // After a clean hit with an effect: the target has it, or there is a reason.
  effect(a, foe, act, words, firm) {
    const e = act.technique?.effect; if (!e || act.logged) return; act.logged = true; this.put("fx", a, [moveId(act), words.join(" ")]);
    const id = e.condition; if (!id || foe.hp <= 0 || firm || this.duel.practice?.noConditions) return;
    const lives = conditionOf(act.technique), on = Object.keys(foe.conditions || {}).filter(k => foe.conditions[k].left > 0), same = on.some(k => CONDITION_RULES[k]?.group === CONDITION_RULES[lives]?.group), reason = words.length > 0 || same || foe.conditionImmunity?.[lives] > 0 || CONDITION_RULES[lives]?.group === "mind" && foe.act?.profile?.armor;
    if (!reason) this.flag("effect-missing", { id: a.id, move: moveId(act), effect: lives, foe: foe.id });
  }
  support(a, act, was, sky) {
    const t = act.technique, share = (sky === "sun" && t.sunHeal) || t.heal || 0, want = Math.min(a.max - was.hp, Math.round(a.max * share * (a.ability?.healing ?? 1) * (was.share ?? 1))), boost = t.boost && a.boosts.find(b => b.name === (t.boost.name || t.name)); this.put("help", a, [moveId(act), a.hp - was.hp, r2(a.aura - was.aura), boost ? 1 : 0]);
    if (a.hp - was.hp !== want && !t.revive) this.flag("heal-off", { id: a.id, move: moveId(act), is: a.hp - was.hp, want });
    if (t.boost && !boost) this.flag("boost-missing", { id: a.id, move: moveId(act) }); if (t.aura && !a.practice?.infiniteAura && !near(a.aura, Math.min(a.auraMax, was.aura + t.aura), .01)) this.flag("aura-gain", { id: a.id, move: moveId(act), is: r2(a.aura - was.aura), want: t.aura });
    if (t.item && this.duel.itemUsed !== t.item) this.flag("item-not-used-up", { item: t.item });
  }
  // Every change in health has a reason; tick() finds the ones that don't.
  hp(a, delta, why) { if (!delta) return; this.ledger.set(a, (this.ledger.get(a) ?? a.hp - delta) + delta); if (!["hit"].includes(why)) { const k = a.id + why; this.slow ||= {}; this.slow[k] = (this.slow[k] || 0) + delta; if (!["burn", "mend"].includes(why)) this.put("hp", a, [why, delta, a.hp]); } }
  tick() {
    const d = this.duel; if (this.closed) return;
    for (const a of [d.p, d.e]) {
      if (!a.practice?.infiniteHP && this.ledger.has(a) && this.ledger.get(a) !== a.hp) { this.flag("health-moved", { id: a.id, is: a.hp, want: this.ledger.get(a) }); }
      this.ledger.set(a, a.hp);
      for (const [k, v, top] of [["aura", a.aura, a.auraMax], ["soul", a.burst, 100], ["sync", a.rhythm, 100], ["guard", a.guard ?? 100, 100]]) if (!Number.isFinite(v) || v < -.001 || v > top + .001) this.flag("bar-broken", { id: a.id, bar: k, is: v, top });
    }
  }
  word(kind, a, ...data) { this.put(kind, a, data); if (kind === "miss") this.row(a, data[0]).miss++; if (kind === "dodge") this.row(a, data[0]).dodge++; if (kind === "stage") this.checkStats(a); }
  // The whole duel as one plain object.
  close(result, extra = {}) {
    if (this.closed) return null; this.closed = true; const d = this.duel, seconds = Math.round(d.clock * 10) / 10;
    if (seconds > 300) this.flag("very-long", { seconds });
    return { v: LOG_VERSION, id: newId(), at: new Date().toISOString(), result, kind: d.kind, seconds, ...(d.practice ? { rival: d.practice.behavior, helped: ["infiniteHP", "infiniteAura", "infiniteBurst", "noCooldowns"].some(k => d.practice.player[k] || d.practice.enemy[k]) } : {}), ...this.about, ...extra, sides: this.sides, left: [d.p.hp, d.e.hp], item: d.itemUsed || "", crit: [this.crit[0], r2(this.crit[1])], slow: this.slow || {}, tally: this.tally, flags: this.flags, events: this.events, cut: this.cut };
  }
}
const newId = () => globalThis.crypto?.randomUUID?.() || "00000000-0000-4000-8000-" + String(Date.now()).slice(-12).padStart(12, "0");

// ── Sending ── kept on the device until the server has it; the last six at most.
const QUEUE = "monarium:battle-log:queue", WHO = "monarium:battle-log:device", OFF = "monarium:battle-log:off";
const read = key => { try { return localStorage.getItem(key); } catch { return null; } }, write = (key, value) => { try { value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value); return true; } catch { return false; } };
export const logsEnabled = () => read(OFF) !== "1";
export function setLogs(on) { write(OFF, on ? null : "1"); if (!on) write(QUEUE, null); }
export const deviceId = () => { let id = read(WHO); if (!id) { id = newId(); write(WHO, id); } return id; };
const queued = () => { try { const list = JSON.parse(read(QUEUE) || "[]"); return Array.isArray(list) ? list : []; } catch { return []; } };
export function keep(log) { if (!log || !logsEnabled()) return; let list = [...queued(), log].slice(-6); while (list.length && !write(QUEUE, JSON.stringify(list))) list = list.slice(1); }
let sending = false;
export async function sendLogs(api = ART_API, post = globalThis.fetch) {
  if (sending || !api || !logsEnabled() || !post) return 0; sending = true; let sent = 0;
  try {
    for (const log of queued()) {
      const answer = await post(api + "/api/battle-logs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...log, device: deviceId() }), credentials: "omit" });
      // Refused for good (too big, wrong shape) is dropped; anything else is tried again later.
      if (!answer.ok && (answer.status >= 500 || answer.status === 429 || answer.status === 404)) break;
      write(QUEUE, JSON.stringify(queued().filter(x => x.id !== log.id))); if (answer.ok) sent++;
    }
  } catch { /* offline: the next duel tries again */ } finally { sending = false; }
  return sent;
}
