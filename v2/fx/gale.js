// A body that spins with its blades out (Verdantis): arcs of cut air around it, wide at the
// shoulders and narrow at the feet, with cut grass and leaves thrown out of it. Two layers, one
// behind the body and one in front. The body's own space: feet at 0, one unit is the size of the
// cell. Presentation only.
import { TAU, clamp01, rand, smooth } from "./kit.js";
const LEAF = ["#2f8f2b", "#7ddc3f", "#d9ff8a"];
export function drawBladeGale(c, time, age, left, front) {
  const open = smooth(clamp01(Math.min(age / .10, left / .14))); if (open <= .02) return;
  const a0 = front ? 0 : Math.PI; c.save(); c.lineCap = "round"; c.globalAlpha *= open;
  // Every ring is a long thin crescent: only the half on this side of the body is drawn.
  for (let i = 0; i < 9; i++) {
    const q = (i + .5) / 9, y = -.03 - .74 * q + .012 * Math.sin(time * 19 + i * 2), r = (.15 + .31 * smooth(clamp01(q * 1.25))) * (1 + .05 * Math.sin(time * 23 + i)), turn = (time * 3.1 + i * .37) % 1, from = a0 + Math.PI * turn - 1.15, steps = 14;
    for (const [w, color] of [[.030, "#14471c"], [.021, LEAF[i % 2]], [.008, "#f6ffe6"]]) {
      c.fillStyle = color; c.beginPath(); const edge = [];
      for (let k = 0; k <= steps; k++) { const u = k / steps, a = Math.max(a0, Math.min(a0 + Math.PI, from + 2.3 * u)), t = Math.sin(Math.PI * u) ** .8 * w * (.55 + .7 * q); const x = Math.cos(a) * r, py = y + Math.sin(a) * r * .24; c.lineTo(x, py - t); edge.push([x, py + t]); }
      for (const [x, py] of edge.reverse()) c.lineTo(x, py); c.closePath(); c.fill();
    }
  }
  // Grass and leaves, cut and flying.
  for (let i = front ? 0 : 1; i < 26; i += 2) {
    const u = (time * (1.2 + .6 * rand(i, 2)) + rand(i)) % 1, a = time * 15 + i * 2.4, r = .22 + .42 * u, x = Math.cos(a) * r, y = -.06 - .72 * rand(i, 5) - .12 * u + Math.sin(a) * r * .22, s = .036 * (1 - u * .5);
    c.save(); c.globalAlpha *= 1 - u * .85; c.translate(x, y); c.rotate(a * 1.7); for (const [k, color] of [[1.3, "#14471c"], [1, LEAF[i % 3]]]) { c.beginPath(); c.moveTo(-s * k, 0); c.quadraticCurveTo(0, -s * .62 * k, s * k, 0); c.quadraticCurveTo(0, s * .62 * k, -s * k, 0); c.fillStyle = color; c.fill(); } c.restore();
  }
  if (front) for (let i = 0; i < 5; i++) { const u = (time * 2.6 + i / 5) % 1, side = i % 2 ? 1 : -1; c.save(); c.globalAlpha *= (1 - u) * .7; c.fillStyle = "#cfe8a8"; c.beginPath(); c.ellipse(side * (.10 + .34 * u), -.01, .07 * (1 - u * .4), .022, 0, 0, TAU); c.fill(); c.restore(); }
  c.restore();
}
