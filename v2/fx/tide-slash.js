// The cut of a water blade: a big curl of living water that races across the target, breaks
// into foam at its leading edge and throws spray the way it was going. Each cut of a
// combination goes another way; the last one is both blades at once.
import { TAU, clamp01, mix, phase, smooth, easeOut, rand, crescent, ringStroke, softDisc } from "./kit.js";
const W = { deep: "#06245c", mid: "#1f7fe8", body: "#58c4ff", light: "#c4f1ff", white: "#ffffff" };
export const TIDE_LIFE = .46;
function cut(c, q, { from, to, radius = .56, width = .17, seed = 0 }) {
  if (q <= 0 || q >= 1) return;
  const head = mix(from, to, easeOut(phase(q, 0, .30))), tail = mix(from, to, smooth(phase(q, .16, .92))), way = Math.sign(to - from), fade = 1 - phase(q, .62, 1); if (Math.abs(head - tail) < .03) return;
  c.save(); c.globalAlpha *= fade;
  for (const [grow, w, color] of [[.030, 1.36, W.deep], [0, 1, W.mid], [-.022, .70, W.body], [-.050, .34, W.light]]) { crescent(c, radius + grow, mix(tail, head, grow > 0 ? 0 : .03), head, width * w, 26); c.fillStyle = color; c.fill(); }
  // Lines of water running through the curl.
  c.lineCap = "round"; for (let i = 0; i < 3; i++) { const r = radius - width * (.16 + i * .20), a = mix(tail, head, .20 + .12 * i), b = mix(tail, head, .86 - .07 * i); c.beginPath(); c.arc(0, 0, r, a, b, way < 0); c.strokeStyle = i === 1 ? W.mid : W.white; c.lineWidth = .010; c.stroke(); }
  // The hard white edge, and foam where it breaks.
  c.beginPath(); c.arc(0, 0, radius + .004, mix(tail, head, .18), head, way < 0); c.strokeStyle = W.white; c.lineWidth = .020; c.stroke();
  const foam = Array.from({ length: 13 }, (_, i) => { const u = i / 12, a = mix(head, tail, u * .34 + .012 * rand(i, seed + 4)), r = radius - .012 + .034 * rand(i, seed) - width * .10 * u, s = (.046 - .036 * u) * (.62 + .62 * rand(i, seed + 2)); return [Math.cos(a) * r, Math.sin(a) * r, s]; });
  for (const [k, color] of [[.012, W.deep], [0, W.light], [-.007, W.white]]) { c.fillStyle = color; c.beginPath(); for (const [x, y, s] of foam) { const r = Math.max(.002, s + k); c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill(); }
  c.restore();
  // Spray, thrown on along the cut and then falling.
  const fly = phase(q, .10, 1); if (fly <= 0) return; c.save();
  for (let i = 0; i < 16; i++) { const a = mix(from, to, .35 + .65 * rand(i, seed + 5)), go = a + way * Math.PI / 2, d = (.10 + .42 * rand(i, seed + 6)) * easeOut(fly), x = Math.cos(a) * radius + Math.cos(go) * d, y = Math.sin(a) * radius + Math.sin(go) * d + .34 * fly * fly, s = (.010 + .020 * rand(i, seed + 7)) * (1 - fly); c.beginPath(); c.arc(x, y, s, 0, TAU); c.fillStyle = i % 3 ? W.light : W.white; c.fill(); }
  c.restore();
}
export function tideSlash(c, q, { x, y, n = 0, motion }) {
  const at = (dx, dy, turn, sx, sy, draw) => { c.save(); c.translate(x + dx, y + dy); c.rotate(turn); c.scale(sx, sy); draw(); c.restore(); };
  softDisc(c, x, y, .46, W.body, .30 * Math.sin(Math.PI * clamp01(q * 1.4)));
  if (motion === "twirl") { // all the way around
    at(-.04, .02, -.10, 1.12, .40, () => { cut(c, q, { from: -Math.PI, to: Math.PI * .98, radius: .54, width: .20, seed: n }); }); at(-.04, -.12, .12, .90, .34, () => cut(c, clamp01(q - .06), { from: Math.PI * .9, to: -Math.PI * .9, radius: .50, width: .13, seed: n + 3 })); return;
  }
  if (motion === "slam") { // both blades, crossed, and the floor answers
    const lift = Math.min(0, -.36 - y);
    at(-.10, lift, .62, 1.10, .74, () => cut(c, q, { from: -2.2, to: .95, radius: .62, width: .21, seed: n })); at(-.10, lift, -.62, 1.10, .74, () => cut(c, clamp01(q - .05), { from: 2.2, to: -.95, radius: .62, width: .21, seed: n + 4 }));
    const g = phase(q, .20, 1); if (g > 0 && g < 1) { c.save(); c.globalAlpha *= 1 - g; for (const [r, w, color] of [[.62, .040, W.deep], [.60, .024, W.body], [.40, .016, W.white]]) ringStroke(c, x, -.02, r * easeOut(g), r * .19 * easeOut(g), color, w * (1 - g) + .004); c.restore(); for (let i = 0; i < 12; i++) { const a = -Math.PI * (.12 + .76 * i / 11), d = (.24 + .30 * rand(i, 9)) * easeOut(g), s = (.020 + .018 * rand(i, 4)) * (1 - g); c.beginPath(); c.arc(x + Math.cos(a) * d, -.03 + Math.sin(a) * d + .30 * g * g, s, 0, TAU); c.fillStyle = i % 2 ? W.light : W.white; c.fill(); } } return;
  }
  const up = motion === "jab" || motion === "rise" ? 1 : motion === "sweep" ? .5 : 0;
  if (up === .5) at(-.22, .02, .06, 1.16, .52, () => cut(c, q, { from: 1.9, to: -1.2, width: .18, seed: n })); else if (up) at(-.20, .04, -.55, 1.10, .80, () => cut(c, q, { from: 1.75, to: -1.25, seed: n })); else at(-.20, -.04, .50, 1.10, .80, () => cut(c, q, { from: -1.95, to: 1.10, seed: n }));
}
