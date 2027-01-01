// Hell's Mouth and every other black breath: one river of black fire, from the mouth to whoever
// is in front of it. However many hits it has, there is only one of it: it pours out, it holds,
// and when the mouth closes the end of it flies off.
import { TAU, clamp01, rand, softDisc, lick } from "./kit.js";
const LAYERS = [[1.20, "#ff3a1c", 0], [1, "#0b0308", 1], [.66, "#3d0710", 2], [.36, "#a31410", 3], [.15, "#ff7a33", 4]];
// (x, y) the mouth, (tx, ty) the target. `tail` and `head`: the part of that way that burns now.
export function drawHellRiver(c, { x, y, tx, ty, head, tail, size, time, girth = 1 }) {
  const far = Math.hypot(tx - x, ty - y) || 1, long = far * (head - tail); if (long < 2) return;
  c.save(); c.translate(x + (tx - x) * tail, y + (ty - y) * tail); c.rotate(Math.atan2(ty - y, tx - x));
  if (Math.cos(Math.atan2(ty - y, tx - x)) < 0) c.scale(1, -1);
  const wide = q => { const at = tail + (head - tail) * q; return Math.min(size * girth, far * .78) * (.055 + .215 * Math.min(1, at * 1.5) ** .8) * (tail > 0 ? Math.sqrt(Math.min(1, .01 + q * 2.4)) : 1); };
  const n = 26, flow = q => q * 15 - time * 34;
  c.globalAlpha *= .55; for (let i = 0; i < 5; i++) { const q = (i + .5) / 5; softDisc(c, long * q, 0, wide(q) * 2.4, "#c4160c", .30); } c.globalAlpha /= .55;
  const edge = (k, seed, side) => { const out = []; for (let i = 0; i <= n; i++) { const q = i / n, w = wide(q) * k; out.push([long * q, side * w * (1 + .16 * Math.sin(flow(q) + seed * 1.7 + side) + .08 * Math.sin(flow(q) * 2.3 + seed))]); } return out; };
  LAYERS.forEach(([k, color, seed], layer) => {
    c.fillStyle = color;
    // Tongues along both edges, all leaning the way the fire goes.
    if (layer < 2) for (let i = 0; i < 20; i++) { const q = (i / 20 + time * 1.5) % 1, side = i % 2 ? 1 : -1, w = wide(q), tall = w * (.75 + .55 * rand(i, 3)) * (layer ? 1 : 1.12); c.save(); c.translate(long * q, side * w * .62); c.rotate(side * (Math.PI / 2 - .72) + (side < 0 ? 0 : Math.PI)); if (side > 0) c.rotate(Math.PI); lick(c, 0, 0, w * .34 * (layer ? 1 : 1.35), tall, w * .12 * Math.sin(time * 21 + i), color, side); c.restore(); }
    const a = edge(k, seed, -1), b = edge(k, seed, 1).reverse(), tip = wide(1) * k;
    c.beginPath(); for (const p of a) c.lineTo(...p); c.bezierCurveTo(long + tip * 1.05, -tip, long + tip * 1.05, tip, long, tip); for (const p of b) c.lineTo(...p); c.closePath(); c.fill();
  });
  // Streaks inside it, so the eye sees it rushing.
  for (let i = 0; i < 12; i++) { const q = (time * (2.0 + rand(i)) + rand(i, 2)) % 1, w = wide(q); c.fillStyle = i % 3 ? "#ff5a26" : "#ffb070"; c.globalAlpha = .85 * Math.sin(Math.PI * q); c.beginPath(); c.ellipse(long * q, (rand(i, 5) - .5) * w * 1.1, size * .05, size * .007, 0, 0, TAU); c.fill(); }
  // Where it meets somebody it spreads.
  if (head >= .96) for (let i = 0; i < 10; i++) { const u = (time * 2.2 + i / 10) % 1, side = i % 2 ? 1 : -1, w = wide(1); for (const [k, color] of [[1.3, "#ff3a1c"], [1, "#0b0308"]]) { c.globalAlpha = 1 - u; c.fillStyle = color; c.beginPath(); c.arc(long + w * (.2 + .5 * u), side * w * (.5 + 1.5 * u) * (.6 + .6 * rand(i, 9)), w * .30 * (1 - u * .7) * k, 0, TAU); c.fill(); } }
  c.restore();
}
// What a breath looks like right now, kept on the breath itself. Drawing only.
// `shots`: where its hits are on the way, 0 the mouth, 1 the target.
export function hellFlow(state, { shots, more, landed = false, dt }) {
  const s = state || { head: 0, tail: 0, fade: 1 };
  if (shots.length) s.head = Math.max(s.head, Math.min(1, Math.max(...shots)));
  if (s.head > 0 && (landed || !shots.length)) s.head = Math.min(1, s.head + dt * 4);
  if (!more) s.tail = Math.max(s.tail, Math.min(1, shots.length ? Math.max(0, Math.min(...shots)) : s.tail + dt * 5));
  s.over = !more && !shots.length && s.tail >= clamp01(s.head) - .02;
  return s;
}
