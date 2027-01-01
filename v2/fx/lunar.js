// Mu and Mueclis: one finger, and what comes off it. Screen units; presentation only.
import { TAU, clamp01, rand, diamond, ringStroke, softDisc } from "./kit.js";
// Crescent Beam: a needle of light from the fingertip to its own front, there in an instant. It
// gets thinner while it fades (`k` 1 → 0). `n` says which of the three it is.
export function drawZap(c, x0, y0, x1, y1, size, time, k = 1, n = 0) {
  const a = Math.atan2(y1 - y0, x1 - x0), long = Math.hypot(x1 - x0, y1 - y0), w = size * .030 * k; if (long < 1 || k <= 0) return;
  c.save(); c.translate(x0, y0); c.rotate(a); c.lineCap = "round";
  for (const [m, color] of [[3.4, "rgba(150,180,255,.28)"], [2.1, "#7f9dff"], [1.35, "#dfe8ff"], [.62, "#ffffff"]]) { c.strokeStyle = color; c.lineWidth = Math.max(.6, w * m); c.beginPath(); c.moveTo(0, 0); c.lineTo(long, 0); c.stroke(); }
  // The crescent it is named after, at the front, and a small ring where it left the finger.
  c.save(); c.translate(long, 0); c.scale(size * .085 * (.6 + .4 * k), size * .085 * (.6 + .4 * k)); for (const [r, color] of [[1.28, "#5871d6"], [1, "#ffffff"]]) { c.beginPath(); c.arc(0, 0, r, -1.25, 1.25); c.arc(-.55, 0, r * .96, 1.02, -1.02, true); c.closePath(); c.fillStyle = color; c.fill(); } c.restore();
  ringStroke(c, size * .02, 0, size * .018 + size * .03 * (1 - k), size * .045 + size * .07 * (1 - k), "#ffffff", Math.max(.5, size * .010 * k));
  for (let i = 0; i < 5; i++) diamond(c, 0, 0, i * TAU / 5 + n + time * 3, size * .075 * k, size * .010, i % 2 ? "#cdd9ff" : "#ffffff");
  c.restore(); softDisc(c, x0, y0, size * .10 * k, "#dfe8ff", .8);
}
// Come Here: the rope of starlight between the finger and whoever it caught.
export function drawTether(c, x0, y0, x1, y1, size, time, pull = false) {
  const dx = x1 - x0, dy = y1 - y0, n = 22, sag = pull ? .01 : .035, at = q => [x0 + dx * q, y0 + dy * q + Math.sin(q * 11 - time * 26) * size * sag * Math.sin(Math.PI * q)];
  c.save(); c.lineCap = c.lineJoin = "round";
  for (const [w, color] of [[.050, "#3a1f8f"], [.030, "#a884ff"], [.012, "#ffffff"]]) { c.strokeStyle = color; c.lineWidth = size * w; c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(...at(i / n)); c.stroke(); }
  for (let i = 0; i < 9; i++) { const u = 1 - (time * 2.4 + i / 9) % 1, [px, py] = at(u), s = size * (.025 + .02 * rand(i)); diamond(c, px, py, time * 6 + i, s, s * .28, "#ffffff"); diamond(c, px, py, time * 6 + i + 1.57, s, s * .28, "#e6dbff"); }
  if (pull) for (const [r, color] of [[.33, "#3a1f8f"], [.315, "#c9b1ff"]]) ringStroke(c, x1, y1, size * r * .42, size * r, color, size * .018, time * 9, time * 9 + 5);
  c.restore();
}
export function drawPullStar(c, x, y, size, time) {
  softDisc(c, x, y, size * .17, "#9a78ff", .8); c.save(); c.translate(x, y); c.rotate(time * 9);
  for (const [k, color] of [[1.28, "#2b1470"], [1, "#b79bff"], [.55, "#ffffff"]]) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = size * .085 * k * (i % 2 ? .46 : 1); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = color; c.fill(); }
  c.restore();
}
