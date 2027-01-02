// A duel between two people on two devices. No screen and no network in here, so all of it
// can be tested (tools/net-duel.test.ts).
//
// Both devices work out the same duel from the same start and the same button presses. Only
// the presses travel. Every device keeps two copies:
//   sure    everything both sides have confirmed. It is never drawn and never wrong.
//   shown   `sure`, plus my own newest taps, carried on to this very moment. My taps show
//           at once; if one of the other side's turns out to belong a few ticks back, `shown`
//           is thrown away and worked out again from `sure` before the next frame is drawn.
import { Duel } from "./duel.js";
import { COMBAT, combatPose } from "./combat-rules.js";
import { monari } from "./data.js";

export const NET = Object.freeze({
  delay: 4, slow: 9, // ticks between a tap and its place in the duel: 33 ms on a quick connection, up to 75 on a slow one (`delay` below)
  glide: .075, leap: .45, // a correction is glided over, not jumped: how quickly (s), and how far at most (a teleport stays one)
  ahead: 54,       // how far `shown` may run ahead of what is sure before everything waits (.45 s)
  pulse: 10,       // a sign of life at least every so many ticks
  check: 240,      // both sides compare notes every two seconds
  room: .16,       // the ground between the two: halfway between an upright phone and a wide screen
  most: 4, level: 100,
});
export const PRESSES = Object.freeze(["strike", "tech0", "tech1", "tech2", "tech3", "guard", "step", "signature", "fire", "charge", "release", "cancel", "guard+", "guard-", "relay", "ascend", "revert"]);

/* ── The two teams ── */
const word = (v, most = 60) => typeof v === "string" && v.length <= most ? v : "", whole = (v, lo, hi, or) => Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.floor(v))) : or;
// What a save brings along: who, how strong, and with which moves.
export function teamOf(save) {
  const order = [save.active, ...save.team.filter(id => id !== save.active)].filter(id => save.collection.includes(id) && monari[id]).slice(0, NET.most);
  return order.map(id => ({ id, level: save.partners[id].level, bond: save.partners[id].bondLevel, loadout: save.loadouts?.[id] || null, known: save.known?.[id] || [], ability: save.abilities?.[id] || "", anchor: save.anchors?.[id] || 0 }));
}
// Anything can come over a wire, so a team is read as carefully as a save.
export function readTeam(raw) {
  const seen = new Set(), team = [];
  for (const m of Array.isArray(raw) ? raw : []) {
    if (!m || !Object.hasOwn(monari, word(m.id)) || seen.has(m.id) || team.length >= NET.most) continue; seen.add(m.id);
    const list = (v, most) => (Array.isArray(v) ? v : []).filter(k => word(k)).slice(0, most);
    team.push({ id: m.id, level: whole(m.level, 1, NET.level, 5), bond: whole(m.bond, 1, 10, 1), loadout: Array.isArray(m.loadout) ? list(m.loadout, 4) : null, known: list(m.known, 200), ability: word(m.ability), anchor: whole(m.anchor, 0, 3, 0) });
  }
  return team;
}
// An even match: the same level for everybody, and nobody brings more partners than the other.
export function evenOut(teams) {
  const top = Math.max(...teams.flat().map(m => m.level)), size = Math.min(...teams.map(t => t.length)), bond = Math.max(...teams.flat().map(m => m.bond));
  return teams.map(t => t.slice(0, size).map(m => ({ ...m, level: top, bond })));
}
// The duel both devices build. teams[0] always stands on the left of it.
export function buildDuel({ teams, seed, even }, view, events = {}) {
  const [a, b] = even ? evenOut(teams) : teams, by = (team, get) => Object.fromEntries(team.map(m => [m.id, get(m)]));
  const record = m => ({ id: m.id, level: m.level, bondLevel: m.bond, ability: m.ability || undefined, anchor: m.anchor || undefined, known: m.known, loadout: m.loadout || [] });
  const duel = new Duel(a[0].id, b[0].id, "online", { finish() {}, ...events }, a.map(m => m.id), {
    versus: true, view, seed, room: NET.room, partners: by(a, m => ({ level: m.level, bondLevel: m.bond })), loadouts: by(a, m => m.loadout), known: by(a, m => m.known), abilities: by(a, m => m.ability || undefined), anchors: by(a, m => m.anchor || undefined),
    enemy: record(b[0]), enemyTeam: b.map(record),
  });
  duel.enemyTeamSize = b.length; duel.teamSize = a.length; return duel;
}

/* ── Copying and comparing a duel ── */
// Cards of moves and abilities never change during a duel, so both copies share them.
const CARDS = new Set(["technique", "basic", "plan", "trait", "events", "hear", "artFrames", "practice"]);
export function copyDuel(duel) {
  const seen = new Map();
  const copy = value => {
    if (!value || typeof value !== "object") return value;
    if (seen.has(value)) return seen.get(value);
    const list = Array.isArray(value), out = list ? [] : Object.create(Object.getPrototypeOf(value)); seen.set(value, out);
    if (value instanceof Map) { const map = new Map(); seen.set(value, map); for (const [k, v] of value) map.set(copy(k), copy(v)); return map; }
    if (value instanceof Set) { const set = new Set([...value].map(copy)); seen.set(value, set); return set; }
    if (list) { for (const v of value) out.push(copy(v)); return out; }
    for (const key of Object.keys(value)) out[key] = key === "log" || key === "coach" ? null : CARDS.has(key) ? value[key] : key === "techniques" ? value[key].slice() : copy(value[key]);
    // Who a run is aimed at is kept out of sight (duel.js, `foe`).
    const foe = Object.getOwnPropertyDescriptor(value, "foe"); if (foe && !foe.enumerable) Object.defineProperty(out, "foe", { ...foe, value: copy(foe.value) });
    return out;
  };
  return copy(duel);
}
// A short number for everything that decides a duel. The same on both devices, or something is wrong.
export function duelMark(duel) {
  let h = 0x811c9dc5; const add = n => { const t = typeof n === "number" ? n.toFixed(6) : String(n); for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); };
  const each = a => { for (const v of [a.id, a.hp, a.aura, a.burst, a.rhythm, a.stage, a.guard ?? -1, a.lock, a.act?.move ?? "", a.act?.t ?? 0, a.act?.positionX ?? 0, ...a.cooldowns]) add(v); };
  [duel.p, duel.e, ...duel.bench, ...duel.enemyBench].forEach(each); for (const s of duel.projectiles) { add(s.x); add(s.y); } add(duel.seed); add(duel.clock); add(duel.over); return h >>> 0;
}
export function press(duel, side, what) {
  if (what === "charge") duel.beginCharge(side);
  else if (what === "release") duel.release(side);
  else if (what === "cancel") duel.cancelCharge(side);
  else if (what === "guard+") { const up = duel[side].act?.move === "guard" || duel.move("guard", side) || duel.hands[side].queued?.input === "guard"; duel.holdGuard(true, side); if (up) duel.hands[side].guardHeld = true; }
  else if (what === "guard-") duel.holdGuard(false, side);
  else if (what === "relay") duel.relay(side);
  else if (what === "ascend") duel.ascend(duel[side]);
  else if (what === "revert") duel.revert(duel[side]);
  else duel.move(what, side);
}

/* ── One player's end of it ── */
// Looks like an ordinary duel to the screen (main.js), with me always as `p` and the other as `e`.
// `send` hands a small message to the other side; `take` is called with what comes from there.
//   { t: "i", k, w }        a press `w` that belongs at tick `k`
//   { t: "h", k, at, lag }  nothing more is coming before tick `k`; I am at `at`, my way to the server takes `lag` ms
//   { t: "m", k, h }        my number for tick `k` (duelMark)
export class NetDuel {
  constructor({ match, seat, send, events = {}, sound = null, onEnd = () => {}, onApart = () => {} }) {
    this.match = match; this.seat = seat; this.side = seat ? "e" : "p"; this.other = seat ? "p" : "e"; this.send = send; this.onEnd = onEnd; this.onApart = onApart;
    this.sure = buildDuel(match, this.side); this.sure.quiet = true;
    this.shown = buildDuel(match, this.side, { hint: text => { if (!this.again) events.hint?.(text); } });
    this.sound = sound; this.heard = []; this.shown.hear = (this.hear = what => this.play(what));
    this.at = 0; this.sureAt = 0; this.mine = []; this.theirs = []; this.sent = 0; this.theirThrough = 0; this.spare = 0; this.stale = false; this.again = false;
    this.lag = 0; this.theirLag = 0; this.theirAt = 0; this.theirSeen = 0; this.time = 0; this.count = 3; this.waiting = 0; this.ended = false; this.marks = new Map(); this.apart = false; this.promised = 0; this.slip = { p: { x: 0, y: 0 }, e: { x: 0, y: 0 } };
    this.kind = "online"; this.loading = true; this.rate = 1;
  }
  /* What the screen reads */
  get p() { return this.shown[this.side]; } get e() { return this.shown[this.other]; }
  get bench() { return this.seat ? this.shown.enemyBench : this.shown.bench; }
  get hands() { return this.shown.hands[this.side]; }
  get gifts() { const g = this.shown.gifts; return g && { p: g[this.side], e: g[this.other] }; }
  get stepLock() { return this.p.stepLock; } get aura() { return this.p.aura; } get sync() { return this.p.burst; }
  get faintedFoes() { return this.shown[this.seat ? "bench" : "enemyBench"].filter(a => a.hp <= 0).length + (this.seat ? 0 : this.shown.defeatedEnemies.length) + (this.e.hp <= 0 ? 1 : 0); }
  get foeSize() { return this.seat ? this.shown.teamSize : this.shown.enemyTeamSize; }
  get counting() { return !this.loading && this.count > 0; }
  canRevive(a) { return this.shown.canRevive(a); }
  free(a, input) { return this.shown.free(a, input); }
  shadowNear() { return this.shown.shadowNear(this.side); }
  // What is left of a correction is only in the picture. The duel never sees it.
  draw(...where) { const d = this.shown; for (const s of ["p", "e"]) d[s].slip = this.slip[s]; try { d.draw(...where); } finally { for (const s of ["p", "e"]) delete d[s].slip; } }
  // The further apart the two are, the later a tap takes its place, so that it is on the other screen
  // in time more often. What was promised ("nothing more before tick k") always holds.
  get delay() { return Math.min(NET.slow, Math.max(NET.delay, Math.round((this.lag + this.theirLag) / 1000 / COMBAT.tick * .9))); }
  get next() { return Math.max(this.at + this.delay, this.promised, this.mine.at(-1)?.k ?? 0); }
  /* What a player can press */
  tap(what) {
    if (this.loading || this.count > 0 || this.sure.over || this.ended) return false;
    const k = this.promised = this.next; this.mine.push({ k, w: what }); this.send({ t: "i", k, w: what }); return true;
  }
  move(what) { const d = this.shown, me = this.p, ok = Boolean(me.act?.hover) || d.free(me, what) || d.waits(me, what); this.tap(what); return ok; }
  beginCharge() { if (this.p.act?.hover) { this.tap("fire"); return false; } this.holding = true; return this.tap("charge"); }
  release() { if (!this.holding) return false; this.holding = false; return this.tap("release"); }
  cancelCharge() { if (this.holding) { this.holding = false; this.tap("cancel"); } }
  holdGuard(on) { if (on === Boolean(this.guarding)) return; this.guarding = on; this.tap(on ? "guard+" : "guard-"); }
  set guardHeld(_) {} get guardHeld() { return this.hands.guardHeld; }
  relay() { const ok = this.shown.ready(this.p) && this.bench.some(f => f.hp > 0) && this.hands.swapLock <= 0; if (ok) this.tap("relay"); return ok; }
  ascend() { return this.shown.ready(this.p) && this.tap("ascend"); }
  revert() { return this.shown.ready(this.p) && this.p.stage > 1 && this.p.stageLock <= 0 && this.tap("revert"); }
  useItem() { return false; }
  /* What the other side says */
  take(m) {
    if (m.t === "i") {
      const k = m.k, late = this.theirs.at(-1)?.k ?? 0; if (!Number.isInteger(k) || k < late || k < this.theirThrough || k > this.at + 6000 || !PRESSES.includes(m.w)) return;
      this.theirs.push({ k, w: m.w }); this.theirThrough = Math.max(this.theirThrough, k); if (k < this.at) this.stale = true;
    } else if (m.t === "h") {
      if (!Number.isInteger(m.k) || !Number.isFinite(m.at)) return;
      this.theirThrough = Math.max(this.theirThrough, m.k); this.theirAt = m.at; this.theirSeen = this.time; this.theirLag = Math.min(1000, Math.max(0, Number(m.lag) || 0));
    } else if (m.t === "m") { this.compare(m.k, m.h, 1); }
  }
  // Where the other one is right now, as far as I can tell.
  get theirNow() { return this.theirAt + (this.time - this.theirSeen + (this.lag + this.theirLag) / 1000) / COMBAT.tick; }
  compare(k, h, who) {
    const pair = this.marks.get(k) || []; pair[who] = h; this.marks.set(k, pair);
    if (pair[0] !== undefined && pair[1] !== undefined) { this.marks.delete(k); if (pair[0] !== pair[1] && !this.apart) { this.apart = true; this.onApart(k); } }
  }
  /* Time */
  update(dt) {
    if (this.loading || this.ended || !(dt > 0)) return;
    this.time += dt; const fade = Math.exp(-dt / NET.glide); for (const s of ["p", "e"]) { this.slip[s].x *= fade; this.slip[s].y *= fade; }
    if (this.count > 0) { this.count -= dt; if (this.count > 0) { this.pulse(); return; } this.count = 0; }
    // Whoever is ahead of the other goes a touch slower until both are level again.
    const lead = this.theirSeen ? this.at - this.theirNow : 0; this.rate = lead > 3 ? Math.max(.85, 1 - (lead - 3) * .006) : 1;
    this.spare = Math.min(.25, this.spare + dt * this.rate);
    this.settle();
    let moved = false;
    while (this.spare + 1e-10 >= COMBAT.tick) {
      if (this.at - Math.min(this.sureAt, this.theirThrough) >= NET.ahead && !this.sure.over) { this.spare = 0; break; }
      this.spare -= COMBAT.tick; this.step(this.shown, this.at++); moved = true;
    }
    this.waiting = moved || this.sure.over ? 0 : this.waiting + dt;
    this.pulse();
  }
  step(duel, k) {
    // The same order on both devices: the left side first.
    const [left, right] = this.seat ? [this.theirs, this.mine] : [this.mine, this.theirs];
    for (const m of this.on(left, k)) press(duel, "p", m.w); for (const m of this.on(right, k)) press(duel, "e", m.w);
    duel.stepSimulation(COMBAT.tick);
  }
  on(list, k) { let i = list.length; while (i > 0 && list[i - 1].k >= k) i--; const out = []; while (i < list.length && list[i].k === k) out.push(list[i++]); return out; }
  // Everything that is certain by now, and `shown` put right if it guessed wrong.
  settle() {
    // My own presses can still land on any tick from at + delay on.
    const until = Math.min(this.theirThrough, this.at);
    while (this.sureAt < until) {
      this.step(this.sure, this.sureAt++);
      if (this.sureAt % NET.check === 0) { const h = duelMark(this.sure); this.send({ t: "m", k: this.sureAt, h }); this.compare(this.sureAt, h, 0); }
      if (this.sure.reported || this.sure.over && this.sure.endDelay <= 0) { this.finish(); return; }
    }
    if (this.stale) { this.stale = false; this.redo(); }
  }
  redo() {
    const old = this.shown, next = copyDuel(this.sure); next.quiet = false; next.events = old.events; next.hear = this.hear;
    this.again = true; for (let k = this.sureAt; k < this.at; k++) this.step(next, k); this.again = false;
    // Only for the eye: nobody is moved by a correction from one picture to the next. They glide there.
    for (const s of ["p", "e"]) { const was = old[s], is = next[s]; if (was.id !== is.id) { this.slip[s] = { x: 0, y: 0 }; continue; } const a = combatPose(was), b = combatPose(is), x = this.slip[s].x + a.x - b.x, y = this.slip[s].y + a.y - b.y; this.slip[s] = Math.abs(x) > NET.leap ? { x: 0, y: 0 } : { x, y }; }
    // A jolt that was already felt is not felt twice.
    next.shake = Math.min(next.shake, Math.max(old.shake, 2.5)); this.shown = next;
  }
  // A sound that already played is not played a second time when a moment is worked out again.
  play(what) {
    const key = what.join(), now = this.time; this.heard = this.heard.filter(h => now - h.at < .7);
    if (this.again) { const was = this.heard.find(h => h.key === key && !h.used); if (was) { was.used = true; return; } if (this.heard.length > 6) return; }
    this.heard.push({ key, at: now, used: false }); this.sound?.(what);
  }
  pulse() {
    const now = Math.floor(this.time / COMBAT.tick); if (now - this.sent < NET.pulse) return; this.sent = now;
    this.heard.forEach(h => { h.used = false; }); this.send({ t: "h", k: this.count > 0 ? 0 : this.promised = this.next, at: this.count > 0 ? -this.count / COMBAT.tick : this.at, lag: Math.round(this.lag) });
  }
  // Won, lost or both fell, seen from here.
  get result() { const over = this.sure.over; return !over || over === "draw" ? over : (over === "win") === !this.seat ? "win" : "lose"; }
  get over() { return this.shown.over; }
  finish(result = this.result) { if (this.ended) return; this.ended = true;
    // Nothing more is coming from me, so the other side can see its way to the end as well.
    this.send({ t: "h", k: this.at + 1200, at: this.at, lag: Math.round(this.lag) }); this.onEnd(result, duelMark(this.sure)); }
  // Back after the connection, or the whole page, was gone: the server kept every press.
  catchUp({ mine, theirs, mineThrough = 0, theirThrough = 0 }) {
    this.promised = mineThrough; this.mine = mine.filter(m => PRESSES.includes(m.w)); this.theirs = theirs.filter(m => PRESSES.includes(m.w)); this.theirThrough = theirThrough; this.count = 0; this.loading = false;
    this.at = Math.max(0, mineThrough - NET.delay); while (this.sureAt < Math.min(this.at, theirThrough)) this.step(this.sure, this.sureAt++);
    this.redo(); this.theirAt = theirThrough - NET.delay; this.theirSeen = this.time;
  }
}
// What the screen reads straight from the duel it shows.
for (const key of ["label", "labelLeft", "sky", "ground", "clock", "rosterRevision", "projectiles", "scenery", "bonder", "enemyBonder"]) Object.defineProperty(NetDuel.prototype, key, { get() { return this.shown[key]; }, set(value) { this.shown[key] = value; this.sure[key] = value; } });
for (const key of ["charging", "charge", "queued", "swapLock", "itemUsed"]) Object.defineProperty(NetDuel.prototype, key, { get() { return this.shown.hands[this.side][key]; } });
Object.defineProperty(NetDuel.prototype, "tell", { value: "" }); Object.defineProperty(NetDuel.prototype, "started", { value: true });
