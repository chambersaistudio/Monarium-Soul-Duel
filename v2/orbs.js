// Six crystal orbs that only exist while a move uses them (`orbs: 6` on the move).
// They aren't part of the body: they appear, do the move's job and are gone. Drawn over
// the fighter, in units of its battle cel, feet at (0, 0), facing right.
import { TAU, clamp01, phase, easeOut, smooth } from "./fx/kit.js";
const HUE = ["#ff9ad5", "#ffd27a", "#b6f09c", "#8fe6ff", "#a9b4ff", "#e2a8ff"];
// Where orb i is. Every job starts and ends as a slow circle round the chest.
export function orbPlace(job, i, count, t, act, time, next) {
  const a = i / count * TAU + time * 1.5, home = [Math.cos(a) * .33, .42 + Math.sin(a) * .15, Math.sin(a) > 0 ? -1 : 1], contact = act.contacts?.[0] ?? act.shots?.[0] ?? .5;
  if (job === "volley") return (act.shots || []).some((at, n) => n === i && t >= at) ? null : home; // this one has left as a shot
  if (job === "beam") { const k = smooth(phase(t, .10, contact - .06)), out = 1 - smooth(phase(t, .84, .98)), q = k * out, x = .32, y = .44, b = i / count * TAU + time * 5; return [home[0] + (x + Math.cos(b) * .03 - home[0]) * q, home[1] + (y + Math.sin(b) * .15 - home[1]) * q, 1]; }
  // Judgment: an open halo behind him. The next one to fire swings to the front and swells.
  if (job === "judge") { if (i < act.shotIndex && next !== i) return null; const b = i / count * TAU - TAU / 4 + time * .35, k = i === (next ?? act.shotIndex) ? next === undefined ? act.hover?.aim ?? 1 : 1 : 0; return [Math.cos(b) * .50 * (1 - k) + .42 * k, .46 + Math.sin(b) * .46 * (1 - k) + .10 * k, k > .5 ? 1 : -1, 1.15 + .4 * k]; }
  if (job === "smash") { const k = smooth(phase(t, contact - .22, contact)) * (1 - smooth(phase(t, contact + .16, contact + .34))), b = i / count * TAU + time * mixSpeed(t, contact); return [Math.cos(b) * (.33 + .20 * k), .36 + Math.sin(b) * (.15 - .05 * k), Math.sin(b) > 0 ? -1 : 1]; }
  if (job === "shield") { const k = smooth(phase(t, .12, .45)) * (1 - smooth(phase(t, .70, .98))), b = i / count * TAU + Math.PI / 6 + time * .4; return [home[0] + (Math.cos(b) * .34 - home[0]) * k, home[1] + (.38 + Math.sin(b) * .36 - home[1]) * k, 1]; }
  if (job === "home") return home;
  const r = 1 + .25 * Math.sin(time * 4 + i); return [home[0] * r, home[1] + .06, home[2]];
}
const mixSpeed = (t, at) => t > at - .22 && t < at + .30 ? 13 : 4;
const JOB = { "luminox-0": "volley", "luminox-1": "beam", "luminox-2": "smash", "sixfold-shield": "shield", "mirror-orbs": "gather", "judgment-ray": "beam" };
export const orbJob = act => act.hover ? "judge" : JOB[act.technique?.id] || JOB[act.technique?.id?.replace("luminox-", "")] || (act.move === "signature" ? "volley" : "gather");
export function orb(c, x, y, r, hue, spin) {
  c.save(); c.translate(x, -y); c.globalCompositeOperation = "lighter"; const g = c.createRadialGradient(0, 0, 0, 0, 0, r * 2.6); g.addColorStop(0, "rgba(220,235,255,.55)"); g.addColorStop(1, "rgba(160,190,255,0)"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 2.6, 0, TAU); c.fill(); c.globalCompositeOperation = "source-over";
  c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = "#f4f8ff"; c.fill(); c.save(); c.clip(); c.rotate(spin);
  for (const [k, color] of [[0, hue], [1, "#bcd0ff"], [2, "#ffffff"]]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(k * 2.1) * r * 1.4, Math.sin(k * 2.1) * r * 1.4); c.lineTo(Math.cos(k * 2.1 + 1.2) * r * 1.4, Math.sin(k * 2.1 + 1.2) * r * 1.4); c.closePath(); c.fillStyle = color; c.globalAlpha = .85; c.fill(); }
  c.restore(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.lineWidth = r * .16; c.strokeStyle = "#1a1c38"; c.stroke(); c.beginPath(); c.arc(-r * .34, -r * .36, r * .22, 0, TAU); c.fillStyle = "#fff"; c.fill(); c.restore();
}
// `front` picks the half of the circle that passes in front of the body.
export function drawOrbs(c, act, count, x, y, size, dir, time, front) {
  const t = clamp01(act.t / act.duration), job = orbJob(act), show = easeOut(phase(t, .02, .16)) * (job === "shield" ? 1 : 1 - phase(t, .90, 1)); if (show <= 0) return;
  c.save(); c.translate(x, y); c.scale(dir * size, size); c.globalAlpha *= show; const seats = [];
  for (let i = 0; i < count; i++) { const p = orbPlace(job, i, count, t, act, time); if (p) seats.push([p, i]); }
  if (job === "shield" && front && seats.length === count) { const k = smooth(phase(t, .34, .52)) * (1 - smooth(phase(t, .70, .84))); c.save(); c.globalAlpha *= .34 * k; c.beginPath(); seats.forEach(([[ox, oy]], n) => c[n ? "lineTo" : "moveTo"](ox, -oy)); c.closePath(); c.fillStyle = "#cfe2ff"; c.fill(); c.globalAlpha *= 2.4; c.lineWidth = .012; c.strokeStyle = "#ffffff"; c.stroke(); c.restore(); }
  for (const [[ox, oy, side, big = 1], i] of seats) if ((side > 0) === front) orb(c, ox, oy, .052 * show * big, HUE[i % HUE.length], time * 2 + i);
  c.restore();
}
// Sixfold Shield after the cast: the stones keep circling until the shield runs out, and
// jump outward a little when something hits it. The last second they grow thin and go.
export function drawOrbGuard(c, shield, x, y, size, dir, time, front, struck) {
  const show = easeOut(clamp01(shield.left / .7)), wide = struck ? 1.18 : 1;
  c.save(); c.translate(x, y); c.scale(dir * size, size); c.globalAlpha *= show;
  for (let i = 0; i < 6; i++) { const [ox, oy, side] = orbPlace("home", i, 6, .5, {}, time); if ((side > 0) === front) orb(c, ox * wide, .42 + (oy - .42) * wide, .052 * (.6 + .4 * show) * (struck ? 1.3 : 1), HUE[i], time * 2 + i); }
  c.restore();
}
// Where the front of a beam is on the screen. The beam's line runs from the orb (`at`) to the
// aimed spot, always forward, so it can never point back at whoever fired it.
export function rayTip(shot, at, side, cel, { screenX, screenY }) {
  const speed = Math.hypot(shot.vx, shot.vy) || 1, gone = shot.distance / speed, whole = Math.max(.05, shot.reach / Math.abs(shot.vx)), left = whole - gone;
  const x = side * Math.max(side * screenX(shot.x + shot.vx * left), side * at.x + cel * .2), y = screenY(shot.y + shot.vy * left), u = Math.max(.12, gone / whole);
  return { x: at.x + (x - at.x) * u, y: at.y + (y - at.y) * u };
}
// One of the six on its way to the target, with a short tail of light.
export function drawOrbShot(c, x, y, r, dir, n, time) {
  c.save(); c.translate(x, y); for (let i = 5; i > 0; i--) { c.globalAlpha = .16 * (6 - i) / 5; c.fillStyle = HUE[n % HUE.length]; c.beginPath(); c.arc(-dir * i * r * .75, 0, r * (1 - i * .13), 0, TAU); c.fill(); } c.globalAlpha = 1; orb(c, 0, 0, r, HUE[n % HUE.length], time * 9); c.restore();
}
// A bright beam from the place the orbs meet to wherever its front has got to.
// `wound`: Judgment Ray, six beams wrapped round a much wider one.
export function drawOrbRay(c, x0, y0, x, y, r, time, wound = false) {
  if (wound) { r *= 1.55; }
  const a = Math.atan2(y - y0, x - x0), len = Math.hypot(x - x0, y - y0), w = r * 1.05 * (1 + .10 * Math.sin(time * 55));
  c.save(); c.translate(x0, y0); c.rotate(a); HUE.forEach((hue, i) => { const off = (i / 5 - .5) * w * 1.3; c.strokeStyle = hue; c.lineWidth = w * .42; c.lineCap = "round"; c.beginPath(); c.moveTo(0, off * .4); c.lineTo(len, off); c.stroke(); });
  c.strokeStyle = "#ffffff"; c.lineWidth = w * (wound ? .8 : 1.05); c.beginPath(); c.moveTo(0, 0); c.lineTo(len, 0); c.stroke();
  if (wound) HUE.forEach((hue, i) => { for (const [color, k] of [["#1a1c38", .30], [hue, .20]]) { c.beginPath(); for (let n = 0; n <= 28; n++) { const u = n / 28; c.lineTo(len * u, Math.sin(u * 9 - time * 26 + i * TAU / 6) * w * 1.15 * Math.min(1, u * 5)); } c.strokeStyle = color; c.lineWidth = w * k; c.stroke(); } });
  c.globalCompositeOperation = "lighter"; const g = c.createRadialGradient(len, 0, 0, len, 0, r * 3.2); g.addColorStop(0, "rgba(235,242,255,.9)"); g.addColorStop(1, "rgba(170,195,255,0)"); c.fillStyle = g; c.beginPath(); c.arc(len, 0, r * 3.2, 0, TAU); c.fill(); c.restore();
}
// One orb's own beam: a hard crystal ray in that orb's color, with sparks where it lands.
export function drawOrbBeam(c, x0, y0, x, y, r, time, n, alpha = 1) {
  const a = Math.atan2(y - y0, x - x0), len = Math.hypot(x - x0, y - y0), w = r * .78 * (1 + .12 * Math.sin(time * 60)) * (.35 + .65 * alpha), hue = HUE[n % HUE.length];
  c.save(); c.globalAlpha *= Math.min(1, alpha * 1.3); c.translate(x0, y0); c.rotate(a); c.lineCap = "round";
  for (const [color, k] of [["#1a1c38", 1.5], [hue, 1.22], ["#ffffff", .62]]) { c.strokeStyle = color; c.lineWidth = w * k; c.beginPath(); c.moveTo(0, 0); c.lineTo(len, 0); c.stroke(); }
  c.globalCompositeOperation = "lighter"; for (const at of [0, len]) { const g = c.createRadialGradient(at, 0, 0, at, 0, r * 2.4); g.addColorStop(0, "rgba(240,246,255,.95)"); g.addColorStop(1, "rgba(150,180,255,0)"); c.fillStyle = g; c.beginPath(); c.arc(at, 0, r * 2.4, 0, TAU); c.fill(); }
  c.globalCompositeOperation = "source-over"; for (let i = 0; i < 7; i++) { const b = i / 7 * TAU + time * 9, d = r * (1.1 + .8 * Math.sin(time * 31 + i * 2)); c.save(); c.translate(len + Math.cos(b) * d, Math.sin(b) * d); c.rotate(b); c.fillStyle = i % 2 ? "#ffffff" : hue; c.beginPath(); c.moveTo(r * .42, 0); c.lineTo(0, r * .13); c.lineTo(-r * .3, 0); c.lineTo(0, -r * .13); c.fill(); c.restore(); }
  c.restore();
}
