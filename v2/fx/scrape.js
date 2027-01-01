// Two blades that were drawn along each other and let go: a flash where they met, and
// sparks that fly apart and fall. `age` counts from the moment they let go.
import { TAU } from "./kit.js";
const spread = n => { const s = Math.sin(n * 91.7 + 4.1) * 43758.5; return s - Math.floor(s); };
export function drawScrape(ctx, x, y, size, age, color = "#fff3b0") {
  if (age < 0 || age > .55) return;
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
  const flash = Math.max(0, 1 - age / .14);
  if (flash) { const r = size * (.10 + .16 * (1 - flash)), g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "#fffdf0"); g.addColorStop(.4, color); g.addColorStop(1, "#ffb84000"); ctx.globalAlpha = flash; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
  for (let n = 0; n < 18; n++) {
    const life = .26 + spread(n) * .28; if (age > life) continue;
    const side = n % 2 ? 1 : -1, a = -.25 - spread(n + 40) * 1.0, v = size * (.9 + spread(n + 80) * 1.3), at = t => [x + side * Math.cos(a) * v * t, y + Math.sin(a) * v * t + size * 2.1 * t * t], [hx, hy] = at(age), [tx, ty] = at(Math.max(0, age - .045));
    ctx.globalAlpha = 1 - age / life; ctx.strokeStyle = n % 3 ? color : "#ffffff"; ctx.lineWidth = Math.max(1.2, size * .011 * (1 - age / life * .6)); ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke();
  }
  ctx.restore();
}
