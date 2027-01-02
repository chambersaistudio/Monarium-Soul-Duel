// Aura drawn back in (gather.js): flames of Aura stand round the body, light runs in from all sides and
// the ground answers with rings. Painted once behind the body and once, thinly, in front of it.
import { TAU, clamp01, lick, mix, rand, ringStroke, smooth, softDisc } from "./kit.js";
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), to = k < 0 ? 0 : 255, a = Math.abs(k); return "#" + [16, 8, 0].map(s => Math.round(mix(n >> s & 255, to, a)).toString(16).padStart(2, "0")).join(""); };
const inks = new Map(), inkOf = color => { const hex = /^#[0-9a-f]{6}$/i.test(color) ? color : "#8fb8ff"; if (!inks.has(hex)) inks.set(hex, [shade(hex, -.30), shade(hex, .12), shade(hex, .62)]); return inks.get(hex); };
export function drawGather(c, x, ground, size, color, t, time, front) {
  const k = smooth(clamp01(t / .45)); if (k <= .01) return; const [deep, mid, pale] = inkOf(color), beat = 1 + .05 * Math.sin(time * 21); c.save();
  if (!front) {
    softDisc(c, x, ground - size * .32, size * .62 * beat, mid, .42 * k); softDisc(c, x, ground - size * .02, size * .46, pale, .30 * k);
    for (let i = 0; i < 2; i++) { const u = (time * 1.1 + i / 2) % 1; ringStroke(c, x, ground, size * .52 * (1 - u) + size * .06, size * (.11 * (1 - u) + .012), pale, size * .010 * u * k + .4); }
    // The flames: wide and dark behind, bright inside, each with a life of its own.
    for (const [grow, ink, alpha] of [[1.24, deep, .60], [1, mid, .88], [.66, pale, .90], [.34, "#ffffff", .85]]) { c.globalAlpha = alpha * k; for (let i = 0; i < 9; i++) { const off = (i - 4) / 4, lean = off * .34 + .12 * Math.sin(time * 8 + i * 1.7), tall = size * (1.16 - .60 * off * off) * (.86 + .20 * Math.sin(time * 13 + i * 2.3)) * k * (grow > .5 ? .55 + .45 * grow : .62); c.save(); c.translate(x + off * size * .30 * (.8 + .2 * grow), ground + size * .01); c.rotate(off * .24); lick(c, 0, 0, size * .082 * grow, tall, lean * size * .12, ink, i % 2 ? 1 : -1); c.restore(); } }
  } else {
    c.globalAlpha = .62 * k; for (const i of [0, 1, 2, 3]) { const off = [-.9, -.45, .5, .95][i], tall = size * (.24 + .10 * Math.sin(time * 11 + i * 2)) * k; lick(c, x + off * size * .22, ground + size * .015, size * .030, tall, off * size * .04, i % 2 ? pale : mid, i % 2 ? 1 : -1); }
  }
  // Light that is called in from outside.
  for (let i = front ? 1 : 0; i < 16; i += 2) { const u = (time * (1.0 + .5 * rand(i, 2)) + rand(i, 5)) % 1, a = rand(i, 8) * TAU, far = size * .80 * (1 - u * u), px = x + Math.cos(a + u * 1.3) * far * .85, py = ground - size * .32 + Math.sin(a + u * 1.3) * far * .62; if (py > ground + size * .04) continue; c.globalAlpha = Math.sin(Math.PI * u) * k; c.fillStyle = i % 3 ? pale : "#ffffff"; const r = size * (.010 + .010 * rand(i, 3)); c.beginPath(); c.ellipse(px, py, r * 1.9, r * .8, Math.atan2(ground - size * .32 - py, x - px), 0, TAU); c.fill(); }
  c.restore();
}
