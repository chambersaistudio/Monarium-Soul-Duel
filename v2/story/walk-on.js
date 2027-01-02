// People arrive before they speak and leave when they are done, on their own feet.
// Whoever already stands there doesn't arrive (creator, Jan 1): they stay where they are, and the
// camera turns to them when they speak. Only somebody the scene keeps out of sight (['enter', who]),
// or somebody far away, walks in, and always from the side they really are on.
// Drawing stays in field.js; this decides where they walk and where they are now.
import { nearestOpen, route, walkable } from '../maps/build.js';
import { playableBonders } from '../cel-format.mjs';
// Everyone with a side walk of their own. The rest bob along in their standing picture.
// Whoever has every direction, a run and poses (tools/hd-art/bonders/whole.py), and the moods a line can
// ask for.
export const WHOLE = Object.freeze(['erix', 'lucian', 'renzo', 'warren_ellis']);
// They only stand around, but they have poses and can be seen from every side (bonders/poses.py).
export const POSED = Object.freeze(['vaelor']);
export const STROLLERS = Object.freeze(['amir', 'cade', 'dwayne', 'erix', 'lucian', 'marcel', 'marina', 'renzo', 'sera', 'taren', 'vaela', 'warren_ellis', 'zyren']);
const RUNS = new Set(['cade']), GHOSTS = new Set(['moon']);
export const WALK = 60, RUN = 124, LONGEST = 2.8;
// How long the camera takes to turn to somebody before they speak.
export const TURN = .45;
const NEARBY = 420;
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const along = path => path.slice(1).reduce((sum, p, i) => sum + far(path[i], p), 0);
export const canStroll = id => STROLLERS.includes(id) || playableBonders.includes(id);

export class WalkOns {
  // stage: { map, view(), rest?(), frame?(p), player(), buddy(), people() } as the field sees them.
  // rest: the picture once the camera has settled. frame: turns the camera to somebody, true if it can.
  constructor(stage) { this.stage = stage; this.at = new Map(); this.hidden = new Set(); this.off = new Set(); this.gone = []; }
  // Inside the part of the picture that the words do not cover, all of them showing.
  seen(p, inset = 10, v = this.stage.view()) { return p.x > v.x + inset && p.x < v.x + v.w - inset && p.y - 53 > v.y && p.y < v.y + v.h * (v.h > v.w ? .74 : .70); }
  // Not a pixel of them in the picture.
  away(p) { return [this.stage.view(), this.rest()].every(v => this.outside(p, v)); }
  rest() { return this.stage.rest?.() || this.stage.view(); }
  outside(p, v) { return p.x < v.x - 14 || p.x > v.x + v.w + 14 || p.y < v.y - 4 || p.y - 54 > v.y + v.h; }
  // A scene already showed them leaving: they don't come back to walk off a second time.
  vanish(ids) { for (const id of ids) { this.off.add(id); this.hidden.add(id); } }
  hold(ids) { for (const id of ids) this.hidden.add(id); }
  where(p) { return this.at.get(p.key || p.id) || p; }
  // Everyone else in sight, where they stand now or are about to stand.
  standing(id) { return this.stage.people().filter(o => o.id !== id && !this.hidden.has(o.id)).map(o => { const w = this.where(o); return w.path?.at(-1) || w; }); }
  spotFor(p) {
    const me = this.stage.player(), others = this.standing(p.id), side = p.x < me.x ? -1 : 1, buddy = this.stage.buddy();
    const free = q => walkable(this.stage.map, q.x, q.y) && this.seen(q, 14, this.rest()) && far(q, me) > 22 && others.every(o => far(q, o) > 19) && (!buddy || far(q, buddy) > 15);
    if (free(p)) return { x: p.x, y: p.y };
    for (const [dx, dy] of [[36, -4], [46, 8], [34, -20], [54, -10], [52, 20], [30, 22], [18, -30], [58, 4]]) for (const s of [side, -side]) { const q = { x: me.x + dx * s, y: me.y + dy }; if (free(q)) return q; }
    return null;
  }
  // The last stretch of a way, from the first step that is out of the picture.
  trimmed(path) { const out = [path.at(-1)]; for (let i = path.length - 2; i >= 0; i--) { const a = path[i + 1], b = path[i], n = Math.max(1, Math.ceil(far(a, b) / 4)); for (let k = 1; k <= n; k++) { const q = { x: a.x + (b.x - a.x) * k / n, y: a.y + (b.y - a.y) * k / n }; if (this.away(q)) { out.push(q); return out.reverse(); } } out.push(b); } return null; }
  wayIn(from, to, id = '', toward = null) {
    const me = this.stage.player(), avoid = [me, ...this.standing(id).filter(o => far(o, to) > 16 && far(o, from) > 16 && this.seen(o, 0))], v = this.stage.view(), tries = [];
    const add = start => { const path = route(this.stage.map, start, to, avoid); if (far(path.at(-1), to) > 8) return; const cut = this.trimmed([...path, to]); if (cut) tries.push(cut); };
    if (this.away(from)) add(from);
    if (!tries.length || along(tries[0]) > 190) for (const [x, y] of [[v.x - 26, to.y], [v.x + v.w + 26, to.y], [to.x, v.y + v.h + 66], [to.x, v.y - 14], [v.x - 26, to.y + 50], [v.x + v.w + 26, to.y + 50]]) { const open = nearestOpen(this.stage.map, x, y); if (far(open, { x, y }) < 60 && this.away(open)) add(open); }
    const cost = path => along(path) + (toward ? far(path[0], toward) * 3 : 0);
    return tries.sort((a, b) => cost(a) - cost(b))[0] || null;
  }
  // Someone is about to speak or be seen. Returns how long to wait for them, in seconds.
  enter(id) {
    const p = this.stage.people().find(o => o.id === id); if (!p || this.off.has(id)) { if (!p) this.hidden.delete(id); return 0; }
    const now = this.where(p), shy = this.hidden.has(id); if (!shy && this.at.get(p.key || id)?.path) {
      const w = this.at.get(p.key || id), end = w.path.at(-1); if (this.seen(end, 4, this.rest())) return this.left(w);
      // On the way to somewhere outside the picture when it is their turn to speak: stop beside us instead.
      if (this.seen(w, 0)) { const spot = this.spotFor({ ...p, x: w.x, y: w.y }); if (spot) { w.path = far(spot, w) < 1 ? null : [...route(this.stage.map, w, spot, [this.stage.player()]).slice(1), spot]; if (!w.path) w.dir = 'down'; else this.turn(w); return this.left(w); } }
    }
    // Somebody who is still standing where we left them for an errand: both walk, and then they talk.
    const met = !shy && !now.path ? this.stage.meet?.(p, now) : null;
    if (met) { const w = { x: now.x, y: now.y, path: met.path, speed: met.speed, run: false, dir: 'down', stride: 0, face: met.face }; if (w.path.length) { this.at.set(p.key || id, w); this.turn(w); } return met.time + .15; }
    if (!shy && this.seen(now, 4, this.rest())) return 0;
    if (!shy && this.stage.frame?.(now)) return TURN;
    const to = this.spotFor(now) || { x: now.x, y: now.y }, path = this.wayIn(now, to, id, shy ? null : now); this.hidden.delete(id);
    if (!path) { this.at.set(p.key || id, { x: to.x, y: to.y, dir: 'down', stride: 0, since: 0 }); return .4; }
    const length = along(path), speed = Math.max(RUNS.has(id) ? RUN : WALK, length / LONGEST), w = { ...path[0], path: path.slice(1), speed, run: speed > 95, dir: 'down', stride: 0 };
    this.at.set(p.key || id, w); this.turn(w); return this.left(w) + .15;
  }
  // Speaking again, from a place the camera has turned away from.
  look(id) { const p = this.stage.people().find(o => o.id === id); if (!p || this.hidden.has(id)) return; const now = this.where(p); if (!now.path && !this.seen(now, 4, this.rest())) this.stage.frame?.(now); }
  left(w) { return w.path ? along([w, ...w.path]) / w.speed : 0; }
  // `way` is where the feet go: up and down too, for those who were drawn that way (WHOLE).
  turn(w) { const next = w.path?.[0]; if (!next) return; const dx = next.x - w.x, dy = next.y - w.y; if (Math.abs(dx) > .5) w.dir = dx < 0 ? 'left' : 'right'; w.way = Math.abs(dy) > Math.abs(dx) * 1.3 ? dy < 0 ? 'up' : 'down' : w.dir; }
  // The scene moved on: whoever is no longer needed walks out of the picture.
  leave(old, now) {
    for (const p of old) {
      const key = p.key || p.id, from = this.where(p), same = now.find(n => (n.key || n.id) === key); if (this.hidden.has(p.id) || !this.seen(from, -8)) { if (!same) this.at.delete(key); continue; }
      if (same && far(same, from) < 16) continue; const alone = { id: p.id, x: from.x, y: from.y, dir: 'down', stride: 0 }; this.at.delete(key);
      // Still in the story, just somewhere else: walk there, even when that spot is outside the
      // picture. Never off one side and back in from the other.
      const path = same && route(this.stage.map, from, same, [this.stage.player()]), near = path && far(path.at(-1), same) < 14 && along([from, ...path]) < NEARBY;
      // A spot beside us that this screen is too narrow to show: no need to step out of sight for it.
      if (near && !this.seen(same, 0) && this.seen(from, 4) && far(same, this.stage.player()) < 150) { this.at.set(key, { x: from.x, y: from.y, dir: 'down', stride: 0 }); continue; }
      if (same && (near || this.seen(same, 0))) { this.at.set(key, { ...alone, path: [...path.slice(1), { x: same.x, y: same.y }], speed: WALK, run: false }); this.turn(this.at.get(key)); continue; }
      // Someone with far to go leaves by the side their next place is on.
      const out = canStroll(p.id) && !GHOSTS.has(p.id) && this.wayIn({ x: -9999, y: -9999 }, alone, p.id, same || null); 
      if (out) { const path = out.reverse(), w = { ...alone, path: path.slice(1), speed: p.run || RUNS.has(p.id) ? RUN : WALK + 8, run: p.run || RUNS.has(p.id) }; this.turn(w); this.gone.push(w); } else this.gone.push({ ...alone, fade: .6 });
    }
    this.hidden.clear(); this.off.clear();
  }
  step(w, dt) {
    let go = w.speed * dt; while (go > 0 && w.path?.length) { const next = w.path[0], gap = far(w, next), move = Math.min(gap, go); if (gap > .01) { w.x += (next.x - w.x) / gap * move; w.y += (next.y - w.y) / gap * move; w.stride += move; } go -= move; if (move >= gap - .001) { w.path.shift(); this.turn(w); } if (!move) break; }
    if (w.path && !w.path.length) { w.path = null; w.dir = 'down'; w.stride = 0; w.way = undefined; }
  }
  update(dt) { for (const w of this.at.values()) { if (w.path) this.step(w, dt); if (w.since !== undefined) w.since += dt; } for (const w of this.gone) if (w.path) this.step(w, dt); else w.fade = (w.fade ?? 0) - dt; if (this.gone.length) this.gone = this.gone.filter(w => w.path ? !this.away(w) : w.fade > 0); }
  // Skip: everyone is simply where they were going.
  settle() { this.hidden = new Set(this.off); for (const w of this.at.values()) if (w.path) { const end = w.path.at(-1); Object.assign(w, { x: end.x, y: end.y, path: null, dir: 'down', stride: 0 }); } }
}
