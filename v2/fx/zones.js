// What a zone, an awakening and a sleeping Monari look like. Presentation only.
import { zoneAt } from "../zones.js";
import { TAU, clamp01, mix, rand, smooth, easeOut, diamond, ringStroke, softDisc } from "./kit.js";
const fade = (c, k, draw) => { if (k <= .01) return; c.save(); c.globalAlpha *= Math.min(1, k); draw(); c.restore(); };
const note = (c, x, y, s, color, two) => { c.fillStyle = c.strokeStyle = color; c.lineWidth = s * .16; c.lineCap = "round"; for (const dx of two ? [0, s * .75] : [0]) { c.beginPath(); c.ellipse(x + dx, y, s * .30, s * .22, -.4, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x + dx + s * .26, y); c.lineTo(x + dx + s * .26, y - s * 1.05); c.stroke(); } c.beginPath(); c.moveTo(x + s * .26, y - s * 1.05); if (two) c.lineTo(x + s * 1.01, y - s * 1.05); else c.quadraticCurveTo(x + s * .7, y - s * .85, x + s * .55, y - s * .5); c.stroke(); };
// Any ring on the ground, seen from the side.
const ground = (c, x, y, r, draw) => { c.save(); c.translate(x, y); c.scale(1, .22); draw(r); c.restore(); };

const DRAW = {
  song(c, x, y, r, z, time, k, size) {
    ground(c, x, y, r, r => { const g = c.createRadialGradient(0, 0, r * .2, 0, 0, r); g.addColorStop(0, "#fff0b800"); g.addColorStop(.75, "#ffd98a40"); g.addColorStop(1, "#ffb7d86a"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.strokeStyle = "#7d5a86"; c.lineWidth = r * .05; c.stroke(); c.strokeStyle = "#fff4d2"; c.lineWidth = r * .028; c.stroke(); for (let i = 0; i < 3; i++) { const u = (time * .7 + i / 3) % 1; fade(c, Math.sin(Math.PI * u), () => { c.lineWidth = r * .02; c.beginPath(); c.arc(0, 0, r * u, 0, TAU); c.stroke(); }); } });
    for (let i = 0; i < 11; i++) { const u = (time * .38 + rand(i)) % 1, a = i * 2.3 + time * .8, px = x + Math.cos(a) * r * .86, py = y + Math.sin(a) * r * .19 - size * (.08 + .42 * u); fade(c, Math.sin(Math.PI * u), () => { note(c, px + size * .006, py + size * .006, size * .055, "#5b3a63", i % 3 === 0); note(c, px, py, size * .055, ["#fff6cf", "#ffc6e2", "#c9e6ff"][i % 3], i % 3 === 0); }); }
  },
  flash(c, x, y, r, z, time, k, size) {
    const u = clamp01(z.age / z.full), d = r * easeOut(clamp01(u * 1.7)), cy = y - size * .30; fade(c, 1 - u, () => {
      softDisc(c, x, cy, r * 1.3, "#fffbe0", .95); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + .1, long = d * (i % 2 ? .8 : 1.15); c.fillStyle = i % 2 ? "#ffffff" : "#ffe98a"; c.beginPath(); c.moveTo(x + Math.cos(a - .07) * size * .05, cy + Math.sin(a - .07) * size * .05); c.lineTo(x + Math.cos(a) * long, cy + Math.sin(a) * long * .8); c.lineTo(x + Math.cos(a + .07) * size * .05, cy + Math.sin(a + .07) * size * .05); c.closePath(); c.fill(); }
      ringStroke(c, x, cy, d, d * .8, "#ffffff", size * .05 * (1 - u) + 1); ringStroke(c, x, y, d, d * .2, "#ffe07a", size * .02); });
  },
  gravity(c, x, y, r, z, time, k, size) {
    ground(c, x, y, r, r => { const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, "#1a0f3acc"); g.addColorStop(.7, "#4a2f9a88"); g.addColorStop(1, "#c9b4ff55"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); for (let i = 0; i < 4; i++) { const u = 1 - (time * .55 + i / 4) % 1; fade(c, Math.sin(Math.PI * u), () => { c.strokeStyle = i % 2 ? "#e9ddff" : "#8f6cff"; c.lineWidth = r * .03; c.beginPath(); c.arc(0, 0, r * u, 0, TAU); c.stroke(); }); } });
    // The dome, and dust that can't decide where down is.
    c.save(); c.beginPath(); c.rect(x - r * 1.2, y - size * 1.6, r * 2.4, size * 1.62); c.clip(); const h = Math.min(size * 1.15, r * 1.05), g = c.createRadialGradient(x, y, h * .3, x, y, r); g.addColorStop(0, "#3a227a00"); g.addColorStop(.82, "#6a48d02e"); g.addColorStop(1, "#d9c8ff66"); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, r, h, 0, 0, TAU); c.fill(); ringStroke(c, x, y, r, h, "#efe6ff", size * .012); ringStroke(c, x, y, r * .97, h * .97, "#7a55e6", size * .008); c.restore();
    for (let i = 0; i < 16; i++) { const u = (time * .16 + rand(i)) % 1, px = x + (rand(i, 2) - .5) * 1.8 * r, py = y - size * (.05 + .8 * (i % 2 ? u : 1 - u)) * (1 - ((px - x) / r) ** 2 * .7); fade(c, Math.sin(Math.PI * u), () => { c.save(); c.translate(px, py); c.rotate(time * (i % 2 ? 1 : -1) + i); c.fillStyle = "#2a1c52"; c.fillRect(-size * .018, -size * .015, size * .036, size * .030); c.fillStyle = i % 3 ? "#a893e8" : "#e6dcff"; c.fillRect(-size * .013, -size * .010, size * .026, size * .020); c.restore(); }); }
  },
  hole(c, x, y, r, z, time, k, size) {
    const cy = y - size * (z.high * 1.5) + Math.sin(time * 2.2 + z.n) * size * .02, big = size * .105 * (z.done ? k : 1) * (1 + .05 * Math.sin(time * 7 + z.n)); softDisc(c, x, cy, big * 3.4, "#7a49e8", .5);
    c.lineCap = "round"; for (let i = 0; i < 12; i++) { const u = 1 - (time * 1.1 + rand(i, z.n)) % 1, a = i * 2.4 + (1 - u) * 6 + z.n, d = big * (1 + 2.6 * u); fade(c, 1 - u, () => diamond(c, x + Math.cos(a) * d, cy + Math.sin(a) * d * .6, a + 1.7, big * .5, big * .10, i % 3 ? "#cbb0ff" : "#ffffff")); }
    for (const [w, color] of [[1.32, "#2a1460"], [1.18, "#b98cff"], [1.06, "#fff3ff"], [.96, "#07030f"]]) { c.fillStyle = color; c.beginPath(); c.arc(x, cy, big * w, 0, TAU); c.fill(); }
    ringStroke(c, x, cy, big * 2.1, big * .5, "#e9d8ff", big * .14, time * 5, time * 5 + 4.4); ringStroke(c, x, cy, big * 2.1, big * .5, "#ffb35c", big * .06, time * 5 + 2, time * 5 + 4);
    ground(c, x, y, big * 1.6, r => { c.fillStyle = "#1b0e3655"; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); });
  },
};
export function drawZones(c, zones, { screenX, horizon, span, sizeOf, inward, rise, time }) {
  for (const z of zones || []) {
    const size = sizeOf(z.owner), at = zoneAt(z), x = screenX(at) + (z.x !== undefined ? 0 : inward(z.owner)), r = Math.max(size * .1, Math.abs(screenX(at + z.radius) - screenX(at))), k = smooth(clamp01(Math.min(z.age / .22, z.left / .3)));
    c.save(); c.globalAlpha *= z.type === "flash" ? 1 : k; DRAW[z.type]?.(c, x, horizon, r, z, time, k, z.type === "hole" ? span * .44 : size); c.restore();
  }
}
// The belt of stones, half of it behind the body and half in front.
export function drawBelt(c, awake, x, y, size, time, front) {
  const n = awake.full && 6, k = clamp01((awake.full - awake.left) / .4) * clamp01(awake.left / .4);
  c.save(); c.globalAlpha *= k; if (!front) softDisc(c, x, y - size * .33, size * .55, "#5fd8ff", .28);
  ringStroke(c, x, y - size * .33, size * .47, size * .13, front ? "#aef0ff" : "#4aa9d8", size * .010, front ? 0 : Math.PI, front ? Math.PI : TAU);
  for (let i = 0; i < awake.rocks; i++) { const a = time * 2.1 + i / n * TAU, s = Math.sin(a); if (s > 0 !== front) continue; const px = x + Math.cos(a) * size * .47, py = y - size * .33 + s * size * .13, r = size * (.058 + .012 * s) * (1 + .15 * rand(i)); c.save(); c.translate(px, py); c.rotate(time * 1.6 + i * 2); for (const [q, color] of [[1.18, "#241d3e"], [1, "#8f7fc4"], [.62, "#c9bdf0"]]) { c.fillStyle = color; c.beginPath(); for (let p = 0; p < 7; p++) { const b = p / 7 * TAU, d = r * q * (.82 + .3 * rand(p, i)); c.lineTo(Math.cos(b) * d - (q < 1 ? r * .12 : 0), Math.sin(b) * d - (q < 1 ? r * .12 : 0)); } c.closePath(); c.fill(); } c.restore(); }
  c.restore();
}
export function drawAsleep(c, x, y, size, time, box) {
  const top = (box?.top ?? y - size * .8) + size * .06; c.save(); c.textAlign = "center"; c.lineJoin = "round";
  for (let i = 0; i < 3; i++) { const u = (time * .45 + i / 3) % 1, s = size * (.07 + .07 * u); fade(c, Math.sin(Math.PI * u) * 1.2, () => { c.font = "900 " + s + "px system-ui"; c.lineWidth = s * .22; c.strokeStyle = "#2b2f63"; const px = x + size * (.08 + .16 * u + .02 * Math.sin(time * 3 + i)), py = top - size * .16 * u; c.strokeText("Z", px, py); c.fillStyle = "#dfe8ff"; c.fillText("Z", px, py); }); }
  c.restore();
}
