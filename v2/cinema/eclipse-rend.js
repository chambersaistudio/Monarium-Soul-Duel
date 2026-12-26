// Soul Burst cinematic · Umbrelet, "Eclipse Rend".
// Three drawn key frames; every camera move, light, line and cut is code. A pure
// function of time, so it fits any screen shape and can be paused or skipped.
import { TAU, clamp01, mix, phase, smooth, easeOut, easeIn, easeOutBack, pulse, rand, limbPath, drawLimb } from "../fx/kit.js";

export const LENGTH = 4.75;
export const CUES = Object.freeze({ eyes: .12, call: .85, voice: .8, leap: 2.15, cuts: [3.28, 3.42, 3.56], hold: 3.72, shatter: 4.2 });
export const ART = ["eyes", "amari", "leap"].map(n => "/v2/assets/cinema/eclipse-rend/" + n + ".webp");
const V = { ink: "#07030d", deep: "#1a0833", mid: "#5b1fae", hot: "#a855f7", light: "#e2bcff", white: "#fdf7ff" };
const INK = { body: "#0c0614", rim: "#a855f7", light: "#e2bcff", glow: "#8b3dff", white: "#fbf1ff" };
const shape = s => s < .45 ? mix(.5, 1, smooth(s / .45)) : (1 - ((s - .45) / .55) ** 1.9) ** .9;
// Held on twos, like hand-drawn frames, for lines and shakes.
const twos = t => Math.floor(t * 12);

function fill(c, w, h, inner, outer, cx = .5, cy = .5) {
  const g = c.createRadialGradient(w * cx, h * cy, 0, w * cx, h * cy, Math.hypot(w, h) * .62);
  g.addColorStop(0, inner); g.addColorStop(1, outer); c.fillStyle = g; c.fillRect(0, 0, w, h);
}
function radial(c, w, h, cx, cy, seed, { count = 90, inner = .30, color = V.white, alpha = .8, width = .020 } = {}) {
  const R = Math.hypot(w, h);
  c.save(); c.translate(cx, cy); c.fillStyle = color; c.globalAlpha *= alpha;
  for (let i = 0; i < count; i++) {
    const a = (i + rand(i, seed)) / count * TAU, r = R * (inner + .22 * rand(i, seed + 3)), half = width * (.25 + rand(i, seed + 7)) * .5;
    c.beginPath(); c.moveTo(Math.cos(a) * r, Math.sin(a) * r); c.lineTo(Math.cos(a - half) * R, Math.sin(a - half) * R); c.lineTo(Math.cos(a + half) * R, Math.sin(a + half) * R); c.fill();
  }
  c.restore();
}
function streaks(c, w, h, t, angle, seed, { count = 46, color = V.light, alpha = .55, speed = 3.4, thick = .010 } = {}) {
  const R = Math.hypot(w, h);
  c.save(); c.translate(w / 2, h / 2); c.rotate(angle); c.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const y = (rand(i, seed) - .5) * R, len = R * mix(.16, .55, rand(i, seed + 1)), k = (rand(i, seed + 2) + t * speed * mix(.6, 1.3, rand(i, seed + 4))) % 1.6 - .3;
    const x = (k - .5) * R * 1.3, half = R * thick * mix(.12, 1, rand(i, seed + 5) ** 3);
    c.globalAlpha = alpha * mix(.35, 1, rand(i, seed + 6));
    c.beginPath(); c.moveTo(x - len, y); c.lineTo(x, y - half); c.lineTo(x + len * .16, y); c.lineTo(x, y + half); c.fill();
  }
  c.restore();
}
function embers(c, w, h, t, seed, count = 40) {
  c.save(); c.globalCompositeOperation = "lighter";
  for (let i = 0; i < count; i++) {
    const life = (rand(i, seed) + t * mix(.35, .9, rand(i, seed + 1))) % 1, s = Math.min(w, h) * mix(.003, .011, rand(i, seed + 2)) * (1 - life);
    const x = w * rand(i, seed + 3) + Math.sin(t * 3 + i) * w * .02, y = h * (1.05 - life * 1.1);
    c.globalAlpha = .9 * (1 - life); c.fillStyle = i % 3 ? V.hot : V.light;
    c.save(); c.translate(x, y); c.rotate(t * 3 + i); c.fillRect(-s, -s, s * 2, s * 2); c.restore();
  }
  c.restore();
}
// Draw art with a point of the picture pinned to a point of the screen.
function pin(c, img, ax, ay, x, y, scale, { rot = 0, alpha = 1, filter = "" } = {}) {
  c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.rotate(rot); c.scale(scale, scale); if (filter) c.filter = filter;
  c.drawImage(img, -ax * img.width, -ay * img.height); c.restore();
}
const shake = (t, amount) => { const n = twos(t * 2); return [(rand(n, 1) - .5) * amount, (rand(n, 2) - .5) * amount]; };

// 1 · Two eyes open in the dark.
function eyes(c, w, h, t, art) {
  c.fillStyle = V.ink; c.fillRect(0, 0, w, h);
  const open = easeOutBack(phase(t, .12, .36)), q = phase(t, .12, .85), img = art.eyes;
  const band = h * (w > h ? .30 : .125) * open;
  if (band <= 1) return;
  const scale = w * mix(1.18, 1.34, smooth(q)) / img.width * (w > h ? .92 : 1), cx = w * .5, cy = h * .5, tilt = -.055;
  c.save(); c.translate(cx, cy); c.rotate(tilt); c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(0, -band * 1.7, w, 0); c.quadraticCurveTo(0, band * 1.7, -w, 0); c.rotate(-tilt); c.translate(-cx, -cy); c.save(); c.clip();
  fill(c, w, h, V.mid, V.deep);
  pin(c, img, .644, .612, cx + mix(-.015, .015, q) * w, cy, scale);
  // The eyes flare.
  c.globalCompositeOperation = "lighter";
  for (const [ex, ey] of [[.484, .618], [.806, .607]]) {
    const x = cx + (ex - .644) * img.width * scale, y = cy + (ey - .612) * img.height * scale, r = w * mix(.05, .20, pulse(phase(t, .30, .80)));
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(214,140,255,.75)"); g.addColorStop(1, "rgba(140,50,255,0)"); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  c.restore(); c.restore();
}
// 2 · Amari gives the call.
function call(c, w, h, t, art) {
  const u = t - CUES.call, q = phase(u, 0, 1.3), wide = w > h, img = art.amari;
  fill(c, w, h, V.hot, V.deep, .55, .42);
  streaks(c, w, h, t, -.42, 11, { alpha: .50, color: V.white, count: 60 });
  streaks(c, w, h, t, -.42, 29, { alpha: .75, color: V.ink, count: 34, thick: .016 });
  const enter = easeOut(phase(u, 0, .16)), [sx, sy] = shake(t, w * .010 * (1 - q));
  const scale = (wide ? h * 1.22 / img.height : w * 1.12 / img.width) * mix(1, 1.08, easeOut(q)), x = w * (wide ? .44 : .50) - (1 - enter) * w * .9 + sx, y = h * (wide ? .52 : .47) + sy;
  // On a tall screen Umbrelet answers in the panel below.
  if (!wide) {
    c.save(); c.beginPath(); c.moveTo(0, h * .765); c.lineTo(w, h * .665); c.lineTo(w, h); c.lineTo(0, h); c.clip(); c.fillStyle = V.ink; c.fillRect(0, 0, w, h);
    const e = art.eyes, k = easeOut(phase(u, .06, .24)); streaks(c, w, h, -t, .42, 17, { alpha: .5, color: V.mid, count: 40 });
    pin(c, e, .60, .60, w * (.50 + (1 - k) * .9 - .02 * q), h * .865, w * mix(1.16, 1.24, q) / e.width); c.restore();
  }
  c.save(); if (!wide) { c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w, h * .665); c.lineTo(0, h * .765); c.clip(); }
  pin(c, img, .55, .50, x - w * .012, y + h * .008, scale, { alpha: .9, filter: "brightness(0)" });
  pin(c, img, .55, .50, x, y, scale);
  // His marks and eyes answer the bond.
  c.globalCompositeOperation = "lighter"; const beat = pulse(phase(u, .10, .75)), fx = x + (.785 - .55) * img.width * scale, fy = y + (.36 - .50) * img.height * scale, r = w * .34 * beat + 1;
  const g = c.createRadialGradient(fx, fy, 0, fx, fy, r); g.addColorStop(0, "rgba(190,100,255,.16)"); g.addColorStop(1, "rgba(120,40,255,0)"); c.fillStyle = g; c.fillRect(fx - r, fy - r, r * 2, r * 2);
  c.restore();
  if (!wide) { c.strokeStyle = V.white; c.lineWidth = w * .010; c.beginPath(); c.moveTo(0, h * .765); c.lineTo(w, h * .665); c.stroke(); c.strokeStyle = V.hot; c.lineWidth = w * .02; c.beginPath(); c.moveTo(0, h * .785); c.lineTo(w, h * .685); c.stroke(); }
}
// 3 · Umbrelet in front of the eclipse.
function eclipse(c, w, h, t, x, y, r) {
  c.save(); c.translate(x, y);
  c.globalCompositeOperation = "lighter";
  const g = c.createRadialGradient(0, 0, r * .9, 0, 0, r * 2.3); g.addColorStop(0, "rgba(200,120,255,.95)"); g.addColorStop(.25, "rgba(140,60,240,.55)"); g.addColorStop(1, "rgba(60,10,140,0)"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 2.3, 0, TAU); c.fill();
  c.fillStyle = "rgba(226,188,255,.28)";
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + t * .18, l = r * mix(1.25, 2.1, rand(i, 5) * (.8 + .2 * Math.sin(t * 7 + i))), b = .035 + .03 * rand(i, 8); c.beginPath(); c.moveTo(Math.cos(a - b) * r, Math.sin(a - b) * r); c.lineTo(Math.cos(a) * l, Math.sin(a) * l); c.lineTo(Math.cos(a + b) * r, Math.sin(a + b) * r); c.fill(); }
  c.globalCompositeOperation = "source-over"; c.fillStyle = V.ink; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.lineWidth = r * .035; c.strokeStyle = V.white; c.stroke(); c.restore();
}
function title(c, w, h, u, text) {
  const wide = w > h, size = Math.min(w * (wide ? .115 : .185), h * .2), lines = wide ? [text] : text.split(" "), x = w * (wide ? .97 : .95), y0 = h * (wide ? .86 : .80);
  c.save(); c.font = "italic 400 " + size + "px Anton, Impact, sans-serif"; c.textAlign = "right"; c.textBaseline = "alphabetic"; c.lineJoin = "round";
  lines.forEach((line, i) => {
    const k = phase(u, i * .53, i * .53 + .13); if (!k) return;
    const s = mix(2.6, 1, easeOut(k)); c.save(); c.translate(x, y0 + i * size * 1.08); c.rotate(-.075); c.scale(s, s); c.globalAlpha = k;
    c.lineWidth = size * .20; c.strokeStyle = V.ink; c.strokeText(line, 0, 0); c.lineWidth = size * .075; c.strokeStyle = V.hot; c.strokeText(line, 0, 0); c.fillStyle = V.white; c.fillText(line, 0, 0); c.restore();
  });
  c.restore();
}
function leap(c, w, h, t, art) {
  const u = t - CUES.leap, q = phase(u, 0, 1.15), wide = w > h, img = art.leap;
  fill(c, w, h, "#3b1178", V.ink, .5, .36);
  const push = mix(1, 1.07, easeOut(q)), ex = w * .56, ey = h * (wide ? .42 : .36), R = Math.min(w, h) * .40 * push;
  eclipse(c, w, h, t, ex, ey, R);
  streaks(c, w, h, t, -.52, 41, { alpha: .35, count: 38 });
  const land = easeOut(phase(u, 0, .22)), [sx, sy] = shake(t, w * .014 * (1 - phase(u, 0, .4)));
  const scale = (wide ? h * .98 / img.height : w * .88 / img.width) * push, x = w * (wide ? .46 : .55) + (1 - land) * -w * .8 + sx, y = h * (wide ? .52 : .47) + (1 - land) * h * .22 + sy, unit = img.width * scale;
  // The Umbra Tails unfold behind him.
  const grow = easeOutBack(phase(u, .10, .52)), root = [.04 * 1, .02];
  c.save(); c.translate(x, y); c.scale(unit, unit);
  const FAN = [2.95, 2.45, 2.02, 1.62, 1.22, .72];
  if (grow > .02) FAN.forEach((a, i) => {
    const len = .78 + .08 * Math.sin(i * 2.1), sway = .10 * Math.sin(t * 5 + i * 1.3), side = a > 1.57 ? 1 : -1, at = (b, r) => [root[0] + Math.cos(b) * r, root[1] - Math.sin(b) * r];
    drawLimb(c, limbPath([root, at(a + .55 * side, len * .40), at(a - .28 * side + sway, len * .82), at(a + sway, len)], { grow: Math.min(1, grow), amp: .012, waves: 1.6, shift: t * 7 + i }), .135, INK, { seed: i, flecks: 8, taper: shape });
  });
  c.restore();
  for (let g = 3; g > 0; g--) pin(c, img, .55, .52, x - g * w * .055 * (1 - q * .6), y + g * h * .016, scale, { alpha: .13 * (4 - g), filter: "brightness(.5) saturate(2)" });
  pin(c, img, .55, .52, x, y, scale, { rot: mix(-.10, .03, easeOut(q)) });
  // A glint runs down the blade.
  const glint = phase(u, .55, .85); if (glint > 0 && glint < 1) { c.save(); c.globalCompositeOperation = "lighter"; const gx = x + mix(-.10, -.52, glint) * unit, gy = y + mix(-.34, .01, glint) * unit * .8, s = w * .16 * pulse(glint); c.fillStyle = V.white; for (const a of [0, Math.PI / 2]) { c.save(); c.translate(gx, gy); c.rotate(a + .4); c.beginPath(); c.moveTo(-s, 0); c.lineTo(0, -s * .06); c.lineTo(s, 0); c.lineTo(0, s * .06); c.fill(); c.restore(); } c.restore(); }
  embers(c, w, h, t, 3);
  title(c, w, h, u - .04, "ECLIPSE REND");
}
// 4 · Three cuts, then a held breath.
const LINES = [[-.15, .74, 1.15, .20], [1.12, .80, -.12, .30], [-.10, .42, 1.12, .58]];
function blade(c, w, h, line, k, color, width) {
  const [x0, y0, x1, y1] = line, ax = x0 * w, ay = y0 * h, bx = x1 * w, by = y1 * h, tip = easeOut(k), n = Math.atan2(by - ay, bx - ax) + Math.PI / 2, mx = mix(ax, bx, .5 * tip), my = mix(ay, by, .5 * tip), o = width / 2;
  c.fillStyle = color; c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(mx + Math.cos(n) * o, my + Math.sin(n) * o, mix(ax, bx, tip), mix(ay, by, tip)); c.quadraticCurveTo(mx - Math.cos(n) * o, my - Math.sin(n) * o, ax, ay); c.fill();
}
function cuts(c, w, h, t, foe) {
  const n = CUES.cuts.filter(at => t >= at).length, holding = t >= CUES.hold, light = holding || n % 2 === 0;
  c.fillStyle = light ? V.white : V.ink; c.fillRect(0, 0, w, h);
  const last = CUES.cuts[Math.max(0, n - 1)], [sx, sy] = holding ? [0, 0] : shake(t, w * .05);
  if (!holding) radial(c, w, h, w * .5, h * .46, twos(t), { color: light ? V.ink : V.hot, alpha: .85, inner: .26 });
  if (foe) { const s = Math.min(w * .78 / foe.width, h * .5 / foe.height) * (holding ? mix(1, 1.05, phase(t, CUES.hold, CUES.shatter)) : 1.08); c.save(); c.translate(w * .5 + sx, h * .47 + sy); c.scale(-s, s); c.filter = light ? "brightness(0)" : "brightness(0) invert(1)"; c.drawImage(foe, -foe.width / 2, -foe.height / 2); c.restore(); }
  LINES.slice(0, n).forEach((line, i) => {
    const age = t - CUES.cuts[i], k = phase(age, 0, .07), thin = holding ? .010 : mix(.085, .016, easeOut(phase(age, .03, .3)));
    blade(c, w, h, line, k, V.hot, Math.min(w, h) * thin * 1.7); blade(c, w, h, line, k, light ? V.white : V.white, Math.min(w, h) * thin * .8);
  });
}
// 5 · The picture breaks along the cuts and the arena is behind it.
let still = null;
function shatter(c, w, h, t, foe, battle) {
  if (!still || still.width !== w || still.height !== h) { still = document.createElement("canvas"); still.width = w; still.height = h; const s = still.getContext("2d"); cuts(s, w, h, CUES.shatter - .001, foe); }
  battle?.(); const k = phase(t, CUES.shatter, LENGTH), cx = w * .5, cy = h * .47, pieces = 16, R = Math.hypot(w, h);
  for (let i = 0; i < pieces; i++) for (const ring of [0, 1]) {
    const a0 = (i + .35 * rand(i, 1)) / pieces * TAU, a1 = (i + 1 + .35 * rand((i + 1) % pieces, 1)) / pieces * TAU, mid = (a0 + a1) / 2, split = R * (.20 + .12 * rand(i, 2)), split2 = R * (.20 + .12 * rand((i + 1) % pieces, 2)), speed = mix(.5, 1.1, rand(i, ring + 4));
    c.save(); c.translate(Math.cos(mid) * easeIn(k) * R * speed * .8, Math.sin(mid) * easeIn(k) * R * speed * .5 + h * .55 * k * k); const px = cx + Math.cos(mid) * split, py = cy + Math.sin(mid) * split; c.translate(px, py); c.rotate((rand(i, 9) - .5) * 2.4 * k); c.scale(1 - .4 * k, 1 - .4 * k); c.translate(-px, -py);
    c.beginPath(); if (ring) { c.moveTo(cx + Math.cos(a0) * split, cy + Math.sin(a0) * split); c.lineTo(cx + Math.cos(a0) * R, cy + Math.sin(a0) * R); c.lineTo(cx + Math.cos(a1) * R, cy + Math.sin(a1) * R); c.lineTo(cx + Math.cos(a1) * split2, cy + Math.sin(a1) * split2); } else { c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a0) * split, cy + Math.sin(a0) * split); c.lineTo(cx + Math.cos(a1) * split2, cy + Math.sin(a1) * split2); }
    c.closePath(); c.strokeStyle = V.hot; c.lineWidth = w * .006; c.globalAlpha = 1 - easeIn(k); c.save(); c.clip(); c.drawImage(still, 0, 0); c.restore(); c.stroke(); c.restore();
  }
  c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = 1 - phase(t, CUES.shatter, CUES.shatter + .18); c.fillStyle = V.light; c.fillRect(0, 0, w, h); c.restore();
}

export function drawEclipseRend(c, w, h, t, art, { foe, battle } = {}) {
  c.save();
  if (t < CUES.call) eyes(c, w, h, t, art); else if (t < CUES.leap) call(c, w, h, t, art); else if (t < CUES.cuts[0]) leap(c, w, h, t, art); else if (t < CUES.shatter) cuts(c, w, h, t, foe); else shatter(c, w, h, t, foe, battle);
  // A single bright frame joins the shots.
  for (const at of [CUES.call, CUES.leap]) { const k = 1 - phase(t, at, at + .10); if (t >= at && k > 0) { c.globalAlpha = k; c.fillStyle = V.white; c.fillRect(0, 0, w, h); } }
  c.restore();
}
