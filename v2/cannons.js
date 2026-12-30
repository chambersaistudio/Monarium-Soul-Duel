// Monari that fire from a part of the body other than the mouth. One row per
// drawing: where each barrel ends, as a share of the battle cel (ahead of the
// middle, above the feet). A blast leaves the barrel it belongs to, one after
// the other, and the barrels gather power until the first one fires.
import { TAU, clamp01, phase, easeOut, rand } from "./fx/kit.js";
export const CANNONS = Object.freeze({
  // The whole charge sits on the tip of his horn.
  pangnor: { feet: .882, at: [[.250, .496]] },
  // Two siege cannons.
  aegarthund: { feet: .882, at: [[-.016, .197], [.332, .228]] },
});
// A barrel's place in cel units: x ahead of the body, y above the ground.
export const barrel = (skin, n = 0) => { const row = CANNONS[skin]; if (!row) return null; const [x, y] = row.at[n % row.at.length]; return { x, up: row.feet - y }; };
const jag = (c, x0, y0, x1, y1, seed, wide) => { c.beginPath(); c.moveTo(x0, y0); for (let i = 1; i < 5; i++) { const u = i / 5; c.lineTo(x0 + (x1 - x0) * u + (rand(i, seed) - .5) * wide, y0 + (y1 - y0) * u + (rand(i, seed + 3) - .5) * wide); } c.lineTo(x1, y1); c.stroke(); };
// Drawn over the fighter. `size` is the side of its battle cel, (x, y) its feet.
export function drawCannons(c, skin, action, x, y, size, dir, time) {
  const row = CANNONS[skin]; if (!row) return;
  const first = action.shots?.[0] ?? .4, t = action.t / action.duration;
  c.save(); c.translate(x, y); c.scale(dir * size, size); c.lineCap = "round"; c.lineJoin = "round";
  row.at.forEach((_, n) => {
    const { x: bx, up } = barrel(skin, n), mine = (action.shots || []).filter((at, i) => i % row.at.length === n), next = mine.find(at => at > t) ?? 0, last = [...mine].reverse().find(at => at <= t);
    c.save(); c.translate(bx, -up);
    if (next) {
      // Lightning crawls in and the light in the barrel swells.
      const k = phase(t, Math.max(0, next - first), next), r = .028 + .062 * k * (1 + .12 * Math.sin(time * 46)), beat = Math.floor(time * 20);
      c.globalCompositeOperation = "lighter"; const g = c.createRadialGradient(0, 0, 0, 0, 0, r * 3.1); g.addColorStop(0, "rgba(255,246,190," + .9 * k + ")"); g.addColorStop(.35, "rgba(255,208,60," + .55 * k + ")"); g.addColorStop(1, "rgba(255,190,40,0)"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 3.1, 0, TAU); c.fill(); c.globalCompositeOperation = "source-over";
      c.strokeStyle = "#ffd83a"; c.lineWidth = .009; for (let i = 0; i < 4; i++) { const a = rand(i, beat + n) * TAU, far = r + .16 * (1 - k * .4); c.globalAlpha = clamp01(k * 1.4); jag(c, Math.cos(a) * far, Math.sin(a) * far, Math.cos(a) * r * .6, Math.sin(a) * r * .6, beat + i * 7, .05); }
      c.globalAlpha = clamp01(k * 1.6); c.fillStyle = "#ffd83a"; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.fillStyle = "#fffbe0"; c.beginPath(); c.arc(0, 0, r * .62, 0, TAU); c.fill();
      const ring = (time * 2.2 + n * .4) % 1; c.globalAlpha = k * ring; c.lineWidth = .011; c.strokeStyle = "#fff3b0"; c.beginPath(); c.arc(0, 0, r + .15 * (1 - ring), 0, TAU); c.stroke();
    }
    if (last !== undefined) {
      const q = phase(t, last, last + .13); if (q < 1) { const s = .22 * easeOut(q); c.save(); c.globalAlpha = 1 - q; for (const [color, m] of [["#ffd83a", 1], ["#ffffff", .6]]) { c.fillStyle = color; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, d = s * m * (i % 2 ? .36 : 1); c[i ? "lineTo" : "moveTo"](Math.cos(a) * d, Math.sin(a) * d); } c.closePath(); c.fill(); } c.restore(); }
      const smoke = phase(t, last + .03, last + .34); if (smoke > 0 && smoke < 1) { c.fillStyle = "#e9edf5"; for (let i = 0; i < 3; i++) { c.globalAlpha = .5 * (1 - smoke); c.beginPath(); c.arc((i - 1) * .025 + .03 * smoke, -.05 * i * smoke - .10 * smoke, .022 + .030 * smoke, 0, TAU); c.fill(); } }
    }
    c.restore();
  });
  c.restore();
}
