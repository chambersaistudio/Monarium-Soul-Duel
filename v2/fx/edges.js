// Dark Blade Barrage: what flies off a black sword. A black crescent with a burning violet edge,
// thrown three ways: flat, rising, and the big one straight down.
import { TAU, rand, diamond, softDisc } from "./kit.js";
const LEAN = [-.08, -.72, .52], BIG = [1, 1.08, 1.42];
export function drawDarkEdge(c, x, y, r, dir, n, time, flown = 6) {
  const i = n % 3, grow = Math.min(1, .45 + flown * .14) * BIG[i];
  c.save(); c.translate(x, y); c.scale(dir * r * grow, r * grow); c.rotate(LEAN[i]);
  const edge = (out, inn, back, color, lag = 0) => { c.beginPath(); c.ellipse(-.9 - lag, 0, out, out * 1.28, 0, -1.22, 1.22); c.ellipse(-.9 - lag - back, 0, out * .93, out * 1.14, 0, 1.10, -1.10, true); c.closePath(); c.fillStyle = color; c.fill(); };
  softDisc(c, 0, 0, 2.3, "#7a2bff", .55);
  for (let k = 3; k >= 1; k--) { c.save(); c.globalAlpha *= .30 / k * Math.min(1, flown / 3); edge(1.72, 0, .42, k % 2 ? "#8b3dff" : "#2a0d52", k * .62); c.restore(); }
  edge(2.02, 0, .84, "#a855f7"); edge(1.90, 0, .66, "#12061f"); edge(1.98, 0, .16, "#f1ddff");
  // Jagged teeth on the inside, like the blade itself, and sparks of shadow coming off it.
  for (let k = -2; k <= 2; k++) { const a = k * .42; c.save(); c.translate(-.9 + Math.cos(a) * 1.28, Math.sin(a) * 1.72); c.rotate(a + Math.PI); c.beginPath(); c.moveTo(-.18, -.20); c.lineTo(.52, .02); c.lineTo(-.18, .20); c.closePath(); c.fillStyle = "#12061f"; c.fill(); c.restore(); }
  for (let k = 0; k < 9; k++) { const u = (time * 2.2 + rand(k)) % 1; c.globalAlpha = 1 - u; diamond(c, -.3 - 2.8 * u, (rand(k, 3) - .5) * 3.8, 0, .26 * (1 - u) + .05, .07, k % 2 ? "#c184ff" : "#1b0a30"); }
  c.restore();
}
// The held attack of Umbrelet's line: three claw marks side by side, flying at whoever is in front.
// Black inside, violet fire at the edge, thin at both ends. `stage` makes them bigger.
export function drawTalonWave(c, x, y, r, dir, stage, time, flown = 6) {
  const open = Math.min(1, .40 + flown * .16), big = [1.25, 1.75, 2.15][stage - 1] || 1.25;
  c.save(); c.translate(x, y); c.scale(dir * r * big, r * big); softDisc(c, -.2, 0, 2.1, "#7a2bff", .45); c.rotate(-.30);
  const mark = (px, py, h, w, color) => { c.beginPath(); c.moveTo(px - h * .34, py - h); c.quadraticCurveTo(px + h * .46 + w, py - h * .05, px - h * .34, py + h); c.quadraticCurveTo(px + h * .46 - w, py + h * .02, px - h * .34, py - h); c.closePath(); c.fillStyle = color; c.fill(); };
  for (const [i, h] of [[0, 1.30], [1, 1.62], [2, 1.30]]) {
    const px = (i - 1) * .86 * open + .05 * Math.sin(time * 23 + i * 2), py = (i - 1) * .14, tall = h * open;
    for (let k = 3; k >= 1; k--) { c.save(); c.globalAlpha *= .26 / k * Math.min(1, flown / 3); mark(px - .46 * k, py, tall * (1 - .07 * k), .20, k % 2 ? "#8b3dff" : "#2a0d52"); c.restore(); }
    mark(px, py, tall * 1.10, .46, "#a855f7"); mark(px, py, tall, .32, "#12061f"); mark(px + .15, py, tall * .80, .07, "#f1ddff");
  }
  for (let k = 0; k < 10; k++) { const u = (time * 2.4 + rand(k)) % 1; c.globalAlpha = 1 - u; diamond(c, .4 - 2.6 * u, (rand(k, 3) - .5) * 2.8, 0, .22 * (1 - u) + .04, .06, k % 2 ? "#c184ff" : "#1b0a30"); }
  c.restore();
}
