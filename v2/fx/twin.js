// Hybrid attacks: two elements in one blow (`twin` on a move). Whatever the attack itself looks
// like, both halves are seen: one side of the body burns, the other one crackles, and the hit
// throws both of them out. Presentation only; combat-rules.js (landsAs) picks the one that counts.
import { TAU, clamp01, easeOut, lick, rand, ringStroke, smooth, softDisc } from "./kit.js";
const INK = { fire: ["#8a1408", "#ff5a1c", "#ffe27a"], thunder: ["#6b3c00", "#ffd21e", "#fffbe0"], dark: ["#12051f", "#6a1fd0", "#d9b2ff"], water: ["#0b2f6b", "#2f9bff", "#dff4ff"], ice: ["#1b4a78", "#8fe0ff", "#ffffff"], wind: ["#1b5a48", "#86f0c8", "#f2fffa"], light: ["#8a6412", "#ffe58a", "#ffffff"], flora: ["#1d4a14", "#7ddc3f", "#eaffc0"] };
const inkOf = element => INK[String(element).toLowerCase()] || ["#3a3a55", "#c9c9ec", "#ffffff"];
// One jagged spark from (x, y), `long` in direction `a`.
export function zap(c, x, y, a, long, width, ink, seed) {
  const n = 5, pts = [[x, y]]; for (let i = 1; i <= n; i++) { const d = long * i / n, off = i === n ? 0 : (rand(i, seed) - .5) * long * .34; pts.push([x + Math.cos(a) * d - Math.sin(a) * off, y + Math.sin(a) * d + Math.cos(a) * off]); }
  c.lineJoin = "miter"; c.lineCap = "round"; for (const [w, color] of [[2.3, ink[0]], [1.35, ink[1]], [.5, ink[2]]]) { c.strokeStyle = color; c.lineWidth = width * w; c.beginPath(); pts.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.stroke(); }
}
function tongue(c, element, x, y, a, size, time, i) {
  const ink = inkOf(element); if (element === "thunder") { const tick = Math.floor(time * 17 + i * 3); if (rand(tick, i) < .72) zap(c, x, y, a, size * (.16 + .15 * rand(tick, 4)), size * .0075, ink, tick + i * 9); return; }
  const k = (time * 2.2 + rand(i, 3)) % 1, h = size * (.16 + .13 * rand(i, 5)) * Math.sin(Math.PI * (k * .8 + .15)); c.save(); c.translate(x, y); c.rotate(a + Math.PI / 2); for (const [m, color] of [[1.28, ink[0]], [1, ink[1]], [.52, ink[2]]]) lick(c, 0, 0, h * .26 * m, h * m, Math.sin(time * 9 + i) * h * .16, color); c.restore();
}
// Round the body while it attacks. `k` 0 to 1 is how strong it is.
export function drawTwinAura(c, x, ground, size, dir, time, k, pair, front) {
  if (k <= .02) return; c.save(); c.globalAlpha *= smooth(clamp01(k)); const cy = ground - size * .30;
  if (!front) { softDisc(c, x - dir * size * .10, cy, size * .36, inkOf(pair[0])[1], .34); softDisc(c, x + dir * size * .12, cy, size * .36, inkOf(pair[1])[1], .34); }
  for (let i = front ? 1 : 0; i < 14; i += 2) { const half = Math.floor(i / 2) % 2, element = String(pair[half]).toLowerCase(); if (front && element !== "thunder") continue; const a = (half ? 0 : Math.PI) + (rand(i, 7) - .5) * 2.5 + Math.sin(time * 3 + i) * .2, r = size * (.17 + .07 * rand(i, 8)); tongue(c, element, x + Math.cos(a) * r * dir * (element === "thunder" ? 1 : 1.25), cy + Math.sin(a) * r * 1.35, element === "thunder" ? (dir > 0 ? a : Math.PI - a) : -Math.PI / 2 + Math.cos(a) * .5 * dir, size, time, i); }
  c.restore();
}
// Where it lands: a burst that is one element on the left and the other on the right, and a
// ring of each. `age` in seconds.
export function drawTwinHit(c, x, y, size, age, pair, seed = 1) {
  const k = clamp01(age / .34); if (k >= 1) return; const open = easeOut(clamp01(k * 1.7)), r = size * (.16 + .26 * open); c.save(); c.globalAlpha *= 1 - k * k;
  pair.forEach((element, half) => {
    const ink = inkOf(element), from = half ? -Math.PI / 2 : Math.PI / 2; softDisc(c, x + (half ? 1 : -1) * r * .4, y, r * 1.1, ink[1], .6 * (1 - k));
    c.save(); c.beginPath(); c.rect(half ? x : x - size * 2, y - size * 2, size * 2, size * 4); c.clip();
    for (const [m, color] of [[1.16, ink[0]], [1, ink[1]], [.56, ink[2]]]) { c.fillStyle = color; c.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + seed, q = r * m * (i % 2 ? .46 : .82 + .36 * rand(i, seed)); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); }
    ringStroke(c, x, y, r * (1.1 + .9 * open), r * (1.1 + .9 * open), ink[1], size * .022 * (1 - k), from, from + Math.PI); c.restore();
    for (let i = 0; i < 4; i++) { const a = from + Math.PI * (i + .5) / 4; if (String(element).toLowerCase() === "thunder") zap(c, x + Math.cos(a) * r * .6, y + Math.sin(a) * r * .6, a, r * 1.2, size * .010, ink, seed + i + Math.floor(age * 30)); else { const d = r * (.9 + 1.1 * open), s = size * .07 * (1 - k); c.save(); c.translate(x + Math.cos(a) * d, y + Math.sin(a) * d); c.rotate(a + Math.PI / 2); for (const [m, color] of [[1.3, ink[0]], [1, ink[1]], [.5, ink[2]]]) lick(c, 0, 0, s * .6 * m, s * 1.6 * m, 0, color); c.restore(); } }
  });
  c.restore();
}
// A shot that carries the second element: it winds round the first one.
export function drawTwinShot(c, x, y, size, time, dir, element) {
  const key = String(element).toLowerCase(), ink = inkOf(key); c.save();
  for (let i = 0; i < 5; i++) { const a = time * 11 * dir + i * TAU / 5, px = x + Math.cos(a) * size * .62, py = y + Math.sin(a) * size * .44; if (key === "thunder") zap(c, px, py, a + 1.9, size * .62, size * .030, ink, i + Math.floor(time * 20)); else { c.save(); c.translate(px, py); c.rotate(-dir * Math.PI / 2 + Math.sin(a) * .3); for (const [m, color] of [[1.3, ink[0]], [1, ink[1]], [.5, ink[2]]]) lick(c, 0, 0, size * .17 * m, size * .50 * m, 0, color); c.restore(); } }
  c.restore();
}
// What the black fire carries with it: bones out of the skull, or the glowing wood of a campfire.
export function drawRiders(c, from, tx, ty, size, time, kind, { head = 1, tail = 0 } = {}) {
  const dx = tx - from.x, dy = ty - from.y, side = Math.sign(dx) || 1; c.save();
  for (let i = 0; i < 9; i++) {
    const k = (time * 1.7 + i / 9) % 1; if (k > head || k < tail) continue; const x = from.x + dx * k, y = from.y + dy * k + Math.sin(k * 9 + i * 2.1) * size * (.05 + .09 * k), s = size * (.045 + .05 * k) * (.8 + .5 * rand(i, 2)); c.save(); c.translate(x, y); c.rotate(time * (6 + i) * side + i); c.globalAlpha = Math.min(1, k * 6) * Math.min(1, (1 - k) * 5);
    if (kind === "bones") { for (const [grow, color] of [[1.28, "#140a10"], [1, "#efe9dc"]]) { c.fillStyle = color; c.beginPath(); for (const e of [-1, 1]) for (const d of [-1, 1]) { c.moveTo(e * s + s * .42 * grow, d * s * .28); c.arc(e * s, d * s * .28, s * .42 * grow, 0, TAU); } c.rect(-s, -s * .24 * grow, s * 2, s * .48 * grow); c.fill(); } }
    else { for (const [grow, color] of [[1.3, "#2a0a04"], [1, "#ff7a1f"], [.55, "#ffe27a"]]) { c.fillStyle = color; c.beginPath(); c.moveTo(-s * grow, 0); c.lineTo(-s * .2, -s * .62 * grow); c.lineTo(s * grow, -s * .1); c.lineTo(s * .1, s * .58 * grow); c.closePath(); c.fill(); } }
    c.restore();
  }
  c.restore();
}
