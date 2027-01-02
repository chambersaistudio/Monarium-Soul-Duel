// The riddles in front of the hidden places (secrets.js), while somebody walks the field.
import { note } from "./story/view.js";
import { mapOf } from "./maps/build.js";
import { isOpen, secretOf } from "./secrets.js";
import { BEATS } from "./story/chapters.js";
import { DOING, beatOf, storyOf } from "./story/engine.js";

// Ways with an order that the words give away: one wrong step and it starts over.
const TOLD = ["sun", "shells"];
// A riddle sleeps while the story needs the same place: on the coast the arch waits until the
// lighthouse is lit again (`after`, secrets.js). Its shells keep quiet until somebody touches them, so
// nobody takes them for the crystals of the lighthouse, which are done (creator, Jan 2).
export function asleep(save, map) {
  const def = secretOf(map); if (!def || !save.story || isOpen(save, map)) return false; const beat = beatOf(save), story = storyOf(save); if (!beat) return Boolean(def.after) && !story.done;
  return beat.map === map && story.step === DOING || Boolean(def.after) && story.at <= BEATS.findIndex(b => b.id === def.after);
}
const near = (a, x, y, r) => Math.hypot(a.x - x, a.y - y) < r;
// One of these belongs to the field while somebody walks there.
export class Riddle {
  constructor(field) {
    this.field = field; this.map = field.map; this.def = secretOf(field.map); this.save = field.save; this.inside = -1;
    const kept = this.save.riddle; this.got = this.def && kept?.map === this.map && this.def.way !== "fire" && Array.isArray(kept.got) ? kept.got.slice() : []; this.left = 0;
  }
  // Before the first duel with Renzo nobody leaves town, so that is when they start to matter.
  get live() { return Boolean(this.def) && Boolean(this.save.renzoDone) && Boolean(this.save.campaignRevision) && !isOpen(this.save, this.map) && !asleep(this.save, this.map); }
  keep() { if (this.got.length) this.save.riddle = { map: this.map, got: this.got.slice() }; else delete this.save.riddle; }
  say(text) { this.field.events.riddle?.(text); }
  lose() { this.got = []; this.left = 0; this.keep(); note(150, .4, .06, "sawtooth"); this.say(this.def.wrong); }
  right(i) {
    const { def } = this; this.got.push(i); this.flash = i; this.flashEnd = this.field.time + .7; note(523 + this.got.length * 90, .5, .06, "sine");
    const all = def.order ? def.order.length : def.spots.length;
    if (this.got.length >= all) { this.got = []; delete this.save.riddle; (this.save.opened ||= []).push(this.map); this.woke = this.field.time; [523, 659, 784, 1047, 1319].forEach((p, n) => setTimeout(() => note(p, .6, .05, "sine"), 220 + n * 130)); this.field.events.opened?.(this.map); return; }
    this.keep(); if (def.way !== "wisp") this.say(def.each[Math.min(this.got.length - 1, def.each.length - 1)]); else if (def.way === "wisp" && this.got.length === 1) this.say(def.each[0]);
  }
  update(dt) {
    if (!this.live) return; const { def, field } = this, me = field.pos;
    if (def.way === "fire" && this.got.length) { this.left -= dt; if (this.left <= 0) { this.lose(); return; } }
    if (def.way === "wisp") { const [x, y] = def.spots[this.got.length]; this.wisp ||= { x, y }; const gap = Math.hypot(x - this.wisp.x, y - this.wisp.y); if (gap > 1) { const step = Math.min(gap, dt * 150); this.wisp.x += (x - this.wisp.x) / gap * step; this.wisp.y += (y - this.wisp.y) / gap * step; } else if (near(me, x, y, 42)) this.right(this.got.length); return; }
    const at = def.spots.findIndex(([x, y]) => near(me, x, y, 17)); if (at === this.inside) return; this.inside = at; if (at < 0) return;
    if (def.order) { if (TOLD.includes(def.way) && this.got.includes(at)) return; if (def.order[this.got.length] === at) this.right(at); else if (at === def.order[this.got.length - 1]) return; else { this.flash = at; this.flashEnd = field.time + .4; this.lose(); } }
    else if (!this.got.includes(at)) { if (!this.got.length) this.left = def.time || 0; this.right(at); }
  }
  // The things that stand in the field for it, each with its own place so a tree can be in front.
  props() {
    if (!this.def || !this.save.campaignRevision || !this.save.renzoDone) return []; const { def, field } = this, t = field.time, open = isOpen(this.save, this.map), out = [], door = mapOf(this.map).marks.secret;
    out.push({ x: door.x, y: door.y - 13, paint: (c, a, b) => drawWay(c, a, b, t, open, open ? 1 : def.order || def.spots ? this.got.length / (def.order || def.spots).length : 0) });
    if (asleep(this.save, this.map)) return out;
    if (def.way === "wisp") { if (!open) out.push({ ...(this.wisp || { x: def.spots[this.got.length][0], y: def.spots[this.got.length][1] }), paint: (c, a, b) => drawWisp(c, a, b, t) }); return out; }
    def.spots.forEach(([x, y], i) => { const lit = open || this.got.includes(i), now = this.flash === i && t < this.flashEnd; out.push({ x, y, paint: (c, a, b) => def.look === "shell" ? drawShell(c, a, b, t, i, def.sizes[i], lit || now) : drawBowl(c, a, b, t, i, def.look, def.way === "find" ? lit : lit || now, def.way === "fire" && this.got.length && lit ? this.left / def.time : 1) }); });
    return out;
  }
}
const TAU = Math.PI * 2, dot = (c, x, y, rx, ry, fill) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = fill; c.fill(); };
const shine = (c, x, y, r, rgb, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
// The light inside the arch: a few cold marks while it sleeps, a way through once it is open.
function drawWay(c, x, y, t, open, k) {
  c.save(); const cy = y - 31; if (open) { shine(c, x, cy, 52, "255,232,160", .55); c.save(); c.beginPath(); c.ellipse(x, cy, 15, 29, 0, 0, TAU); c.clip(); c.fillStyle = "#3a1f86"; c.fillRect(x - 20, cy - 32, 40, 64);
    for (let i = 0; i < 18; i++) { const u = (t * .35 + i / 18) % 1, a = i * 2.4 + t * 1.4, r = 1 - u; dot(c, x + Math.cos(a) * r * 15, cy + Math.sin(a) * r * 29, 2.6 * u + .6, 4 * u + .8, i % 3 ? "rgba(255,226,150,.75)" : "rgba(160,220,255,.8)"); } dot(c, x, cy, 5 + Math.sin(t * 3), 11 + Math.sin(t * 3) * 2, "rgba(255,255,255,.9)"); c.restore(); c.strokeStyle = "#ffe7a0"; c.lineWidth = 1.6; c.beginPath(); c.ellipse(x, cy, 15, 29, 0, 0, TAU); c.stroke(); }
  else { const a = .35 + .2 * Math.sin(t * 1.6); shine(c, x, cy, 30, "150,190,255", .25 + .3 * k); c.strokeStyle = `rgba(190,215,255,${a})`; c.lineWidth = 1.3; c.beginPath(); c.ellipse(x, cy, 12, 23, 0, 0, TAU); c.stroke(); c.strokeStyle = "#ffe7a0"; c.lineWidth = 2; c.beginPath(); c.ellipse(x, cy, 12, 23, 0, -Math.PI / 2, -Math.PI / 2 + TAU * k); if (k) c.stroke(); for (const [dx, dy] of [[0, -11], [-4, 0], [4, 0], [0, 11]]) { c.save(); c.translate(x + dx, cy + dy); c.rotate(Math.PI / 4); c.fillStyle = `rgba(214,230,255,${a})`; c.fillRect(-1.5, -1.5, 3, 3); c.restore(); } }
  c.restore();
}
function drawWisp(c, x, y, t) { const b = y - 22 + Math.sin(t * 2.6) * 4, a = x + Math.sin(t * 1.7) * 4; c.save(); shine(c, a, b, 34, "200,225,255", .7); for (let i = 1; i < 5; i++) dot(c, a - Math.sin(t * 2 + i) * i * 2.4, b + i * 3.4, 3.4 - i * .6, 3.4 - i * .6, `rgba(190,215,255,${.5 - i * .09})`); dot(c, a, b, 5.2, 5.2, "#dcebff"); dot(c, a - .6, b - .8, 3, 3, "#ffffff"); dot(c, x, y, 7, 2.4, "rgba(20,24,70,.25)"); c.restore(); }
// A big shell in the sand. Closed it is only a shell; awake it stands open with its pearl.
function drawShell(c, x, y, t, i, size, lit) {
  c.save(); c.translate(x, y); c.scale(size, size); c.lineJoin = c.lineCap = "round"; c.strokeStyle = "#5b2f4e"; c.lineWidth = 1.3 / size; dot(c, 0, 1, 17, 5.4, "rgba(60,40,60,.28)");
  const half = (lift, fill, rib) => { c.beginPath(); c.moveTo(-14, -3); c.bezierCurveTo(-18, -3 - lift * .7, -8, -3 - lift, 0, -3 - lift); c.bezierCurveTo(8, -3 - lift, 18, -3 - lift * .7, 14, -3); c.quadraticCurveTo(0, 4, -14, -3); c.closePath(); c.fillStyle = fill; c.fill(); c.stroke(); c.save(); c.clip(); c.strokeStyle = rib; c.lineWidth = 1; for (const a of [-.9, -.5, -.17, .17, .5, .9]) { c.beginPath(); c.moveTo(a * 5, 0); c.quadraticCurveTo(a * 13, -3 - lift * .5, a * 15, -4 - lift * Math.cos(a)); c.stroke(); } c.restore(); };
  if (lit) { half(25, "#ffc3d6", "#e58bab"); c.beginPath(); c.ellipse(0, -5, 12, 5.4, 0, 0, TAU); c.fillStyle = "#a34f78"; c.fill(); const b = -10 + Math.sin(t * 2 + i) * .8; shine(c, 0, b, 30, "255,240,250", .75); dot(c, 0, b, 6, 6, "#fbeef8"); dot(c, -1.8, b - 2, 2.2, 2, "#ffffff"); c.beginPath(); c.moveTo(-15, -4); c.quadraticCurveTo(0, 12, 15, -4); c.quadraticCurveTo(0, 2, -15, -4); c.fillStyle = "#ffa9c4"; c.fill(); c.stroke(); }
  else { half(15, "#f6a8bf", "#d77c9c"); dot(c, -5, -12, 2.6, 1.5, "rgba(255,255,255,.55)"); }
  c.restore();
}
// A stone bowl on a foot. Asleep it is only stone; awake it holds a light, the sun or a fire.
function drawBowl(c, x, y, t, i, look, lit, left) {
  c.save(); c.lineJoin = c.lineCap = "round"; dot(c, x, y, 13, 4.6, "rgba(20,18,50,.32)"); c.strokeStyle = "#1f1a33"; c.lineWidth = 1.3;
  const stone = (pts, fill) => { c.beginPath(); pts.forEach(([a, b], n) => c[n ? "lineTo" : "moveTo"](x + a, y + b)); c.closePath(); c.fillStyle = fill; c.fill(); c.stroke(); };
  stone([[-8, 1], [-5, -4], [-3.6, -14], [3.6, -14], [5, -4], [8, 1]], "#8d8aa4"); stone([[1, -14], [3.6, -14], [5, -4], [8, 1], [2, 1]], "#6b6885"); stone([[-12, -21], [12, -21], [7, -13], [-7, -13]], "#b3b0c6"); dot(c, x, y - 21, 12, 3.6, "#1f1a33"); dot(c, x, y - 21, 10.4, 2.7, lit ? "#ffd76a" : "#4b4864");
  if (!lit) { const a = .25 + .2 * Math.sin(t * 2 + i * 1.7); shine(c, x, y - 26, 16, look === "fire" ? "255,150,80" : look === "sun" ? "255,220,130" : "160,210,255", a); dot(c, x, y - 24, 1.6, 1.6, `rgba(255,255,255,${a + .2})`); c.restore(); return; }
  if (look === "fire") { shine(c, x, y - 32, 44, "255,150,60", .6 * Math.max(.3, left)); const k = .35 + .65 * left; for (const [w, h, f] of [[8, 26, "#e8461a"], [5.6, 19, "#ff9a2e"], [3, 11, "#fff0a8"]]) { const s = Math.sin(t * 13 + i) * 2; c.beginPath(); c.moveTo(x - w, y - 21); c.quadraticCurveTo(x - w * 1.1, y - 21 - h * .5 * k, x + s, y - 21 - h * k); c.quadraticCurveTo(x + w * 1.2, y - 21 - h * .45 * k, x + w, y - 21); c.closePath(); c.fillStyle = f; c.fill(); } }
  else if (look === "sun") { const b = y - 36; shine(c, x, b, 42, "255,222,120", .65); c.strokeStyle = "#ffcf52"; c.lineWidth = 2; for (let n = 0; n < 8; n++) { const a = n / 8 * TAU + t * .6; c.beginPath(); c.moveTo(x + Math.cos(a) * 9, b + Math.sin(a) * 9); c.lineTo(x + Math.cos(a) * 13, b + Math.sin(a) * 13); c.stroke(); } dot(c, x, b, 7, 7, "#ffdd6e"); dot(c, x - 1.4, b - 1.6, 3.6, 3.6, "#fffbe0"); }
  else { const b = y - 32 + Math.sin(t * 2 + i) * 2; shine(c, x, b, 44, "150,255,230", .6); dot(c, x, b, 6, 6, "#9dfff0"); dot(c, x - 1, b - 1.2, 3.4, 3.4, "#ffffff"); }
  c.restore();
}
// Something glimmers over the grass where the rarest ones live.
export const glimmers = (map, t) => mapOf(map).grass.flatMap((g, n) => g.deep ? [0, 1, 2, 3, 4].map(i => { const u = (t * .22 + i / 5 + n * .3) % 1, a = i * 2.4 + n; return { x: g.x + Math.cos(a) * g.rx * .6, y: g.y + Math.sin(a) * g.ry * .55, paint: (c, x, y) => { c.save(); c.globalAlpha = Math.sin(Math.PI * u); shine(c, x, y - 8 - u * 30, 15, "255,232,150", 1); dot(c, x, y - 8 - u * 30, 2.1, 2.1, "#fffbe0"); c.restore(); } }; }) : []);
