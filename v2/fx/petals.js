// Blossoms and leaves, by the hundred: a whirlwind that comes out of the ground (bursts.js), or
// the same storm lying on its side and flying, out of a hand, a wing or a mouth.
import { TAU, clamp01, rand, ringStroke, softDisc } from "./kit.js";
const PETAL = { petals: ["#ff8fc6", "#ffd3e8", "#ffffff", "#ff6aa9", "#c9f58a"], leaves: ["#7fd84a", "#c6f56b", "#3f9e3a", "#eaffb0", "#58c24a"] };
const EDGE = { petals: "#a32466", leaves: "#1d5a25" }, AIR = { petals: ["#ff9ecb", "#fff"], leaves: ["#a7ec6a", "#f4ffd8"] };
export function petal(c, x, y, turn, size, kind, n) {
  const tones = PETAL[kind]; c.save(); c.translate(x, y); c.rotate(turn); c.scale(1, .55 + .45 * Math.sin(turn * 2 + n));
  for (const [k, color] of [[1.22, EDGE[kind]], [1, tones[n % tones.length]]]) { c.beginPath(); c.moveTo(-size * k, 0); c.bezierCurveTo(-size * .4 * k, -size * .75 * k, size * .5 * k, -size * .62 * k, size * k, kind === "petals" ? -size * .12 : 0); c.bezierCurveTo(size * .5 * k, size * .62 * k, -size * .4 * k, size * .75 * k, -size * k, 0); c.fillStyle = color; c.fill(); }
  if (kind === "leaves") { c.strokeStyle = EDGE.leaves; c.lineWidth = size * .12; c.beginPath(); c.moveTo(-size * .8, 0); c.lineTo(size * .7, 0); c.stroke(); } c.restore();
}
// Standing up. Same units as every grand ending: ground at 0, up is negative.
export function petalTornado(c, s, time, kind, tall = 2.15) {
  const g = clamp01(s / .22) ** .6, dim = 1 - clamp01((s - .64) / .32); if (dim <= 0) return; const [mid, white] = AIR[kind];
  c.save(); c.globalAlpha *= dim; c.lineCap = "round"; softDisc(c, 0, -.9, 1.35, mid, .4);
  const at = (q, a) => { const r = (.17 + .72 * q ** 1.2) * g; return [Math.sin(time * 5 + q * 5) * .10 * q + Math.cos(a) * r, -.03 - q * tall * g + Math.sin(a) * r * .24]; };
  const ring = back => { for (let i = 0; i < 11; i++) { const q = i / 10, r = (.17 + .72 * q ** 1.2) * g, y = -.03 - q * tall * g, x = Math.sin(time * 5 + q * 5) * .10 * q, a = time * (14 - q * 4) + i; ringStroke(c, x, y, r, r * .24, i % 3 === 1 ? white : mid, .035 + .05 * q, a, a + 2.6); } };
  ring();
  // Behind the funnel first, then in front of it.
  for (const front of [false, true]) for (let i = 0; i < 84; i++) { const q = (rand(i, 1) + time * (.35 + .3 * rand(i, 2))) % 1, a = (time * (10 - q * 4) + i * 2.4) % TAU; if ((Math.sin(a) > 0) !== front) continue; const [x, y] = at(q, a); petal(c, x, y, a * 1.6 + i, (.045 + .045 * rand(i, 3)) * (.6 + .6 * q), kind, i); }
  for (let i = 0; i < 22; i++) { const u = clamp01(s * 1.5 - rand(i, 8) * .2), a = i / 22 * TAU; if (u <= 0 || u >= 1) continue; petal(c, Math.cos(a) * 1.5 * u, -.1 - Math.sin(Math.PI * u) * (.5 + rand(i, 4)), time * 6 + i, .06, kind, i); }
  c.restore();
}
// Lying down and flying: +x is the way it goes, one unit is the blast's own radius.
export function petalBlast(c, time, kind, flown = 9) {
  const [mid, white] = AIR[kind], long = Math.min(4.6, flown + .5); softDisc(c, 0, 0, 2, mid, .5); c.lineCap = "round";
  for (let i = 8; i >= 0; i--) { const q = i / 8, r = 1.35 - q * .95; c.save(); c.globalAlpha *= 1 - q * .6; ringStroke(c, .5 - q * long, Math.sin(time * 9 - q * 6) * .16 * q, r * .34, r, i % 3 === 1 ? white : mid, .13, time * 17 + i, time * 17 + i + 3.4); c.restore(); }
  for (let i = 0; i < 46; i++) { const q = (rand(i, 1) + time * (.8 + rand(i, 2))) % 1, a = time * 15 + i * 2.4, r = (1.4 - q * .95) * (.7 + .4 * rand(i, 5)); c.save(); c.globalAlpha *= 1 - q * .7; petal(c, .6 - q * long + Math.cos(a) * r * .32, Math.sin(a) * r, a + i, .20 + .14 * rand(i, 3), kind, i); c.restore(); }
}
