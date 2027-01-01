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
