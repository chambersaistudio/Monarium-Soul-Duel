// Soul Bursts drawn in code from a Monari's own battle poses. One small entry in
// LINES gives a line its special: which finisher, which element, which sound.
// Every grown stage plays it with its own drawings (tools/hd-art/cinema/quick.py).
// Placeholders until a line gets a filmed ultimate, and the fallback after that.
import { TAU, clamp01, mix, phase, smooth, easeOut, easeIn, easeOutBack, pulse, rand } from "../fx/kit.js";
import { TEAM_LINES } from "../team-lines.js";
import { WHITE, twos, shake, fill, flat, glow, radial, streaks, embers, pin, solid, foeShape, hero, shatter } from "./shots.js";
const unitOf = (w, h) => Math.min(w, h), far = (w, h) => Math.hypot(w, h);
const PALETTE = {
  thunder: { ink: "#0a0a1c", deep: "#1f1b52", mid: "#5146c9", hot: "#ffd83a", rgb: "255,225,90", flash: "#fff9d2", spark: ["#fff6b0", "#ffd83a", "#8f86ff"] },
  violet: { ink: "#0b0418", deep: "#2a0a5c", mid: "#6a1fd6", hot: "#c07bff", rgb: "190,110,255", flash: "#f3e4ff", spark: ["#ffffff", "#c07bff", "#7a2bff"] },
  steel: { ink: "#080d18", deep: "#1c2740", mid: "#56719e", hot: "#ffe14d", rgb: "215,232,255", flash: "#f2f7ff", spark: ["#ffffff", "#c4d6f2", "#ffe14d"] },
  wind: { ink: "#03171c", deep: "#0a4350", mid: "#26a3a8", hot: "#9ff5e4", rgb: "170,255,240", flash: "#e6fffa", spark: ["#ffffff", "#9ff5e4", "#5cc9ff"] },
  petal: { ink: "#1d0a18", deep: "#4d2340", mid: "#c25e93", hot: "#ffb3d2", rgb: "255,190,220", flash: "#fff0f7", spark: ["#ffffff", "#ffb3d2", "#bdf08a"] },
  storm: { ink: "#0c1606", deep: "#28481a", mid: "#7da92c", hot: "#ffe552", rgb: "240,255,130", flash: "#fdffdc", spark: ["#ffffff", "#ffe552", "#9be25a"] },
  leaf: { ink: "#051807", deep: "#0f431d", mid: "#36973c", hot: "#a2ea55", rgb: "200,255,130", flash: "#f1ffd6", spark: ["#ffffff", "#a2ea55", "#e9ff9a"] },
  dark: { ink: "#07030d", deep: "#1a0833", mid: "#5b1fae", hot: "#b06bff", rgb: "190,120,255", flash: "#e8ccff", spark: ["#e2bcff", "#a855f7", "#5b1fae"] },
  stone: { ink: "#120a05", deep: "#3e2614", mid: "#9a6334", hot: "#ffb45c", rgb: "255,190,120", flash: "#fff0dc", spark: ["#ffe0b8", "#ffb45c", "#9a6334"] },
  ghost: { ink: "#0d0416", deep: "#2a0c3c", mid: "#8a1a68", hot: "#ff2e84", rgb: "255,60,140", flash: "#ffd6e8", spark: ["#ffd6e8", "#ff2e84", "#8a1a68"] },
  crimson: { ink: "#0a0205", deep: "#2c060d", mid: "#8f1320", hot: "#ff3b3b", rgb: "255,60,60", flash: "#ffd9d4", spark: ["#ffd0c8", "#ff3b3b", "#7d0f1c"] },
  light: { ink: "#1a1003", deep: "#5c3b06", mid: "#d49a1c", hot: "#ffe07a", rgb: "255,235,150", flash: "#fffae0", spark: ["#ffffff", "#ffe07a", "#ffc23c"] },
  fire: { ink: "#1a0503", deep: "#5a0d04", mid: "#c7340a", hot: "#ff8a1f", rgb: "255,150,50", flash: "#ffe0ac", spark: ["#ffd36b", "#ff7a1a", "#ff3d0a"] },
  cosmic: { ink: "#07041a", deep: "#1f1255", mid: "#6a49d8", hot: "#c9a6ff", rgb: "200,165,255", flash: "#f3ebff", spark: ["#ffffff", "#c9a6ff", "#8fe6ff"] },
  ice: { ink: "#03101f", deep: "#0b3560", mid: "#4aa3e0", hot: "#bdefff", rgb: "190,240,255", flash: "#f0fcff", spark: ["#ffffff", "#bdefff", "#b9a4ff"] },
  void: { ink: "#000000", deep: "#101118", mid: "#8f95a8", hot: "#ffffff", rgb: "235,240,255", flash: "#ffffff", spark: ["#ffffff", "#d5daea", "#8f95a8"] },
  moon: { ink: "#050817", deep: "#141d4a", mid: "#4f63c4", hot: "#c9d8ff", rgb: "200,215,255", flash: "#f1f5ff", spark: ["#ffffff", "#c9d8ff", "#8ea4ff"] },
  prism: { ink: "#0c0b1e", deep: "#2a2a5e", mid: "#8c9be8", hot: "#e6f0ff", rgb: "225,235,255", flash: "#ffffff", spark: ["#ffffff", "#ffb8e6", "#9fe8ff", "#fff0a8"] },
  rainbow: { ink: "#1a0a26", deep: "#46206e", mid: "#ff6f91", hot: "#ffd65c", rgb: "255,225,140", flash: "#fffbe6", spark: ["#ff6f91", "#ffb44a", "#ffe65c", "#7ee08a", "#63c8ff", "#b48cff"] },
  water: { ink: "#020c24", deep: "#06286b", mid: "#1c74e8", hot: "#7fd4ff", rgb: "130,215,255", flash: "#d9f6ff", spark: ["#ffffff", "#7fd4ff", "#2f8dff"] },
};
// One piece of the element, pointing right, `s` long.
const SHAPES = {
  bolt(c, s, p) { c.beginPath(); for (const [i, [x, y]] of [[-.5, -.06], [-.08, -.20], [-.14, -.02], [.5, .0], [.02, .22], [.08, .04]].entries()) c[i ? "lineTo" : "moveTo"](x * s, y * s); c.closePath(); c.fillStyle = p.hot; c.fill(); c.lineWidth = s * .035; c.strokeStyle = WHITE; c.stroke(); },
  feather(c, s, p) { c.beginPath(); c.moveTo(-s * .5, 0); c.quadraticCurveTo(-s * .05, -s * .16, s * .5, 0); c.quadraticCurveTo(-s * .05, s * .11, -s * .5, 0); c.fillStyle = "#dce8fa"; c.fill(); c.lineWidth = s * .03; c.strokeStyle = p.ink; c.stroke(); c.beginPath(); c.moveTo(-s * .4, 0); c.lineTo(s * .4, 0); c.strokeStyle = p.hot; c.stroke(); },
  petal(c, s, p) { c.beginPath(); c.moveTo(-s * .5, 0); c.bezierCurveTo(-s * .1, -s * .42, s * .5, -s * .28, s * .38, 0); c.bezierCurveTo(s * .5, s * .28, -s * .1, s * .42, -s * .5, 0); c.fillStyle = p.hot; c.fill(); c.lineWidth = s * .03; c.strokeStyle = WHITE; c.stroke(); },
  leaf(c, s, p) { c.beginPath(); c.moveTo(-s * .5, 0); c.quadraticCurveTo(0, -s * .38, s * .5, 0); c.quadraticCurveTo(0, s * .38, -s * .5, 0); c.fillStyle = p.hot; c.fill(); c.lineWidth = s * .035; c.strokeStyle = p.deep; c.stroke(); c.beginPath(); c.moveTo(-s * .5, 0); c.lineTo(s * .36, 0); c.stroke(); },
  rock(c, s, p, i) { c.beginPath(); for (let j = 0; j < 7; j++) { const a = j / 7 * TAU, r = s * mix(.32, .5, rand(j, i + 3)); c[j ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = p.mid; c.fill(); c.lineWidth = s * .05; c.strokeStyle = p.ink; c.stroke(); c.beginPath(); c.moveTo(-s * .2, -s * .1); c.lineTo(s * .1, -s * .25); c.lineTo(s * .26, 0); c.closePath(); c.fillStyle = p.hot; c.globalAlpha *= .55; c.fill(); },
  star(c, s, p) { c.beginPath(); for (let j = 0; j < 8; j++) { const a = j / 8 * TAU, r = j % 2 ? s * .10 : s * .5; c[j ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = WHITE; c.fill(); c.lineWidth = s * .035; c.strokeStyle = p.hot; c.stroke(); },
  flame(c, s, p) { for (const [color, k] of [[p.mid, 1], [p.hot, .72], ["#fff0b0", .40]]) { c.beginPath(); c.moveTo(s * .5 * k, 0); c.bezierCurveTo(s * .3 * k, -s * .36 * k, -s * .1, -s * .26 * k, -s * .5 * k, -s * .05); c.bezierCurveTo(-s * .2 * k, s * .02, -s * .3 * k, s * .22 * k, 0, s * .26 * k); c.quadraticCurveTo(s * .42 * k, s * .22 * k, s * .5 * k, 0); c.fillStyle = color; c.fill(); } },
  drop(c, s, p) { c.beginPath(); c.moveTo(-s * .5, 0); c.quadraticCurveTo(0, -s * .30, s * .22, -s * .22); c.arc(s * .24, 0, s * .23, -Math.PI / 2, Math.PI / 2); c.quadraticCurveTo(0, s * .30, -s * .5, 0); c.fillStyle = p.mid; c.fill(); c.lineWidth = s * .05; c.strokeStyle = WHITE; c.stroke(); c.beginPath(); c.arc(s * .30, -s * .07, s * .06, 0, TAU); c.fillStyle = WHITE; c.fill(); },
  // A talon of night with a burning edge.
  shade(c, s, p) { c.beginPath(); c.moveTo(-s * .5, s * .06); c.quadraticCurveTo(-s * .10, -s * .30, s * .55, -s * .04); c.quadraticCurveTo(s * .05, -s * .02, -s * .5, s * .06); c.closePath(); c.fillStyle = "#0b0306"; c.fill(); c.lineWidth = s * .045; c.strokeStyle = p.hot; c.stroke(); },
  gust(c, s, p) { c.beginPath(); c.arc(-s * .3, 0, s * .75, -.62, .62); c.arc(-s * .52, 0, s * .82, .52, -.52, true); c.closePath(); c.fillStyle = p.hot; c.fill(); c.lineWidth = s * .03; c.strokeStyle = WHITE; c.stroke(); },
  crystal(c, s, p, i) { const h = s * .19; for (const [y0, y1, color] of [[-h, 0, ["#e9f4ff", "#cfe0ff", "#ffd9f6"][i % 3]], [0, h, ["#8fb2ff", "#b48cff", "#7fd9ff"][i % 3]]]) { c.beginPath(); c.moveTo(-s * .5, 0); c.lineTo(-s * .12, y0 || y1); c.lineTo(s * .5, 0); c.closePath(); c.fillStyle = color; c.fill(); } c.beginPath(); c.moveTo(-s * .5, 0); c.lineTo(-s * .12, -h); c.lineTo(s * .5, 0); c.lineTo(-s * .12, h); c.closePath(); c.lineWidth = s * .03; c.strokeStyle = p.ink; c.stroke(); },
};
function piece(c, look, i, x, y, s, rot = 0, alpha = 1) { if (s <= .5 || alpha <= 0) return; c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha *= clamp01(alpha); c.lineJoin = "round"; SHAPES[look.pieces[i % look.pieces.length]](c, s, look, i); c.restore(); }
// Pieces thrown out of one point.
function burstOf(c, look, x, y, k, reach, { count = 26, seed = 1, size = .1, from = 0, to = TAU, drop = 0 } = {}) {
  if (k <= 0 || k >= 1) return;
  for (let i = 0; i < count; i++) { const a = mix(from, to, (i + rand(i, seed)) / count), r = reach * easeOut(k) * mix(.35, 1.1, rand(i, seed + 1)); piece(c, look, i, x + Math.cos(a) * r, y + Math.sin(a) * r + drop * k * k, reach * size * mix(.6, 1.5, rand(i, seed + 2)) * (1 - easeIn(k) * .6), a + k * 2 * (rand(i, seed + 3) - .5), 1 - easeIn(k)); }
}
function ring(c, x, y, r, width, color, alpha = 1, squash = 1) { if (r <= 0 || alpha <= 0) return; c.save(); c.globalAlpha *= clamp01(alpha); c.translate(x, y); c.scale(1, squash); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.lineWidth = width; c.strokeStyle = color; c.stroke(); c.restore(); }
// A tapering cut through (x, y).
function slash(c, w, h, x, y, a, k, width, colors) { const R = far(w, h) * 1.2, tip = mix(-1, 1, easeOut(k)); if (k <= 0 || width <= 0) return; c.save(); c.translate(x, y); c.rotate(a); for (const [color, m] of colors) { c.fillStyle = color; c.beginPath(); c.moveTo(-R, 0); c.quadraticCurveTo(R * (tip - 1) / 2, -width * m, R * tip, 0); c.quadraticCurveTo(R * (tip - 1) / 2, width * m, -R, 0); c.fill(); } c.restore(); }
const spanFor = (img, tall, wide) => Math.min(tall * img.width / img.height, wide);

/* The finishers. Their beats sit on the beats of the sound each one borrows. */
const HITS = [0, .11, .21, .30, .38, .45, .51, .56, .60], PALMS = [0, .16, .30, .42, .52, .61, .69, .76, .82];
const FINISH = {
  // Passes through the target again and again, then stands behind it.
  rush: { sound: "miko", finish: 1.95, open: 1.40, draw(c, w, h, f, t, art, foe, L) {
    const U = unitOf(w, h), cx = w * .5, cy = h * .44, lines = HITS.map((at, i) => ({ at, a: [-.5, .7, -1.2, .15, 2.2, -.85, 1.25, -.2, .95][i], dx: (rand(i, 5) - .5) * .12 * w, dy: (rand(i, 6) - .5) * .12 * h }));
    if (f < .74) {
      const n = lines.filter(s => f >= s.at).length, last = lines[Math.max(0, n - 1)], age = f - last.at, [sx, sy] = shake(t, U * .06); fill(c, w, h, L.mid, L.ink, .5, .44); radial(c, w, h, cx, cy, twos(t), { color: L.hot, alpha: .6, inner: .24 });
      foeShape(c, foe, cx + sx, cy + sy, U * .52, L.flash, { wide: w * .78 });
      for (const s of lines.slice(0, n)) slash(c, w, h, cx + s.dx, cy + s.dy, s.a, phase(f - s.at, 0, .06), U * mix(.07, .008, easeOut(phase(f - s.at, .03, .26))), [[L.hot, 1.9], [WHITE, 1]]);
      const side = n % 2 ? 1 : -1, k = phase(age, 0, .09), x = cx + side * mix(-.9, .62, easeOut(k)) * w, y = cy + side * Math.sin(last.a) * U * .3 * (k - .4); pin(c, k < .5 ? solid(art.strike, L.hot) : art.strike, .5, .5, x, y, U * .95, { flip: side < 0, rot: Math.sin(last.a) * .25, alpha: 1 - phase(age, .07, .11) });
      burstOf(c, L, cx + last.dx, cy + last.dy, phase(age, 0, .3), U * .7, { seed: n, count: 14 }); return;
    }
    const q = phase(f, .74, 1.4), cut = phase(f, 1.18, 1.26), fx = w > h ? w * .70 : cx, fy = h * (w > h ? .42 : .30); fill(c, w, h, "#ffffff", L.hot, .5, .40, .9); foeShape(c, foe, fx, fy, U * .48 * mix(1, 1.05, q), L.ink, { wide: w * .72 });
    for (const s of lines) slash(c, w, h, fx + s.dx, fy + s.dy, s.a, 1, U * .006, [[L.hot, 1.8], [WHITE, .9]]);
    pin(c, solid(art.strike, L.ink), .5, .5, w * (w > h ? .30 : .48) - w * .012, h * (w > h ? .64 : .74) + h * .006, spanFor(art.strike, h * .5, w * 1.02), { flip: true }); pin(c, art.strike, .5, .5, w * (w > h ? .30 : .48) + w * .02 * q, h * (w > h ? .64 : .74), spanFor(art.strike, h * .5, w * 1.02), { flip: true });
    if (cut > 0) { slash(c, w, h, cx, fy, -.42, cut, U * .035 * (1 - phase(f, 1.26, 1.4) * .7), [[L.hot, 1.8], [WHITE, 1]]); burstOf(c, L, fx, fy, phase(f, 1.18, 1.7), U, { seed: 21, count: 30 }); }
  } },
  // Comes down out of the sky.
  drop: { sound: "droplet", finish: 1.95, open: 1.34, draw(c, w, h, f, t, art, foe, L) {
    const U = unitOf(w, h), hit = .62, ground = h * .74, after = f - hit, [sx, sy] = shake(t, U * .08 * (after > 0 ? 1 - phase(after, 0, .5) : .12)); fill(c, w, h, after < 0 ? L.mid : L.hot, L.deep, .5, .6); streaks(c, w, h, t, 1.35, 33, { alpha: .5, count: 60, speed: 4.5 }); if (after > 0) radial(c, w, h, w * .5, ground, twos(t), { inner: .2, alpha: .7 });
    c.save(); c.translate(sx, sy); c.fillStyle = L.ink; c.fillRect(-w * .1, ground, w * 1.2, h); foeShape(c, foe, w * .5, ground - U * .14 + U * .06 * phase(f, hit, hit + .1), U * .40, L.ink, { wide: w * .66 });
    const fall = easeIn(phase(f, .02, hit)), size = spanFor(art.strike, U * mix(.55, 1.05, fall), w * 1.05), x = w * mix(.22, .5, fall), y = mix(-h * .05, ground - U * .36, fall);
    for (let g = 4; g > 0; g--) if (after < 0) pin(c, solid(art.strike, L.hot), .5, .5, x - g * w * .035 * fall, y - g * h * .05 * fall, size, { rot: .35 * (1 - fall) + .12, alpha: .16 });
    if (after > 0) { const k = phase(after, 0, .6); for (const [d, wd, col] of [[0, .10, L.hot], [.08, .05, WHITE]]) ring(c, w * .5, ground, far(w, h) * .6 * easeOut(phase(after, d, .7)), U * wd * (1 - k), col, 1 - k, .34); burstOf(c, L, w * .5, ground, phase(after, 0, .85), U * 1.15, { from: Math.PI, to: TAU, count: 34, seed: 9, size: .13, drop: U * .9 }); }
    pin(c, art.strike, .5, .5, x, y, size, { rot: after < 0 ? .35 * (1 - fall) + .12 : .04 }); c.restore();
    if (after > 0) flat(c, w, h, WHITE, 1 - phase(after, 0, .1)); flat(c, w, h, L.flash, easeIn(phase(f, 1.12, 1.34)) * .9);
  } },
  // The ground opens and it comes up underneath.
  rise: { sound: "sproutodon", finish: 2.0, open: 1.36, draw(c, w, h, f, t, art, foe, L) {
    const U = unitOf(w, h), ground = h * .80, at = .24, up = easeOutBack(phase(f, at, at + .32)), [sx, sy] = shake(t, U * .06 * (f > at ? 1 - phase(f, at, at + .5) : phase(f, 0, at) * .6)); fill(c, w, h, L.hot, L.deep, .5, .62); if (f > at) radial(c, w, h, w * .5, ground, twos(t), { inner: .16, alpha: .5, width: .034 });
    c.save(); c.translate(sx, sy); foeShape(c, foe, w * .5, ground - U * .16 - up * h * .42, U * .40, L.ink, { wide: w * .66, rot: .5 * up });
    if (f > at) { const size = spanFor(art.strike, Math.min(h * .62, U * 1.15), w * 1.02); pin(c, art.strike, .5, .5, w * .5, ground + U * .05 - up * Math.min(h * .30, U * .55), size, { rot: -.10 * up }); }
    c.fillStyle = L.ink; c.beginPath(); c.moveTo(-w, h * 2); c.lineTo(-w, ground); for (let i = 0; i <= 14; i++) { const u = i / 14, mid = Math.abs(u - .5) * 2, lift = f > at ? up * U * .20 * Math.max(0, .55 - mid) * mix(.4, 1.6, rand(i, 4)) : 0; c.lineTo(w * u, ground - lift); } c.lineTo(w * 2, ground); c.lineTo(w * 2, h * 2); c.fill();
    c.strokeStyle = L.hot; c.lineWidth = U * .014; c.lineJoin = "round"; for (let i = 0; i < 9; i++) { const k = phase(f, i * .012, at); if (!k) continue; c.beginPath(); c.moveTo(w * .5, ground + U * .02); for (let j = 1; j <= 5; j++) c.lineTo(w * .5 + (i - 4) / 4 * w * .55 * j / 5 * k + (rand(j, i) - .5) * U * .07, ground + U * .02 + h * .17 * (j / 5) * k * mix(.3, 1, rand(i, 8))); c.stroke(); }
    if (f > at) burstOf(c, L, w * .5, ground, phase(f, at, at + 1), U * 1.25, { from: Math.PI * 1.04, to: TAU - .12, count: 40, seed: 5, size: .14, drop: U * .8 }); c.restore();
    if (f > at) flat(c, w, h, WHITE, 1 - phase(f, at, at + .1)); flat(c, w, h, L.flash, easeIn(phase(f, 1.14, 1.36)) * .85);
  } },
  // Gathers everything, then lets it out in one line.
  beam: { sound: "uvee", finish: 2.05, open: 1.42, draw(c, w, h, f, t, art, foe, L) {
    const U = unitOf(w, h), tall = h > w, fire = .70, on = f >= fire, k = easeOut(phase(f, fire, fire + .16)), from = tall ? [w * .68, h * .60] : [w * .46, h * .50], to = tall ? [w * .72, h * .17] : [w * .86, h * .40], a = Math.atan2(to[1] - from[1], to[0] - from[0]), [sx, sy] = shake(t, U * (on ? .035 : .012)); fill(c, w, h, on ? L.hot : L.deep, on ? L.deep : L.ink, from[0] / w, from[1] / h, .8); streaks(c, w, h, t, a, 17, { alpha: on ? .8 : .25, count: 60, speed: on ? 6 : 2 });
    c.save(); c.translate(sx, sy); foeShape(c, foe, to[0], to[1], U * .44, on ? L.ink : L.mid, { wide: w * .6 });
    const size = spanFor(art.strike, h * (tall ? .42 : .82), w * (tall ? .92 : .50)), back = on ? U * .05 * (1 - k * .5) : 0, px = from[0] - Math.cos(a) * back, py = from[1] - Math.sin(a) * back, [mx, my] = L.mouth;
    if (!on) for (let i = 0; i < 40; i++) { const u = (rand(i, 2) + f * 1.6) % 1, r = U * 1.0 * (1 - easeIn(u)), b = rand(i, 3) * TAU + u * 1.4; piece(c, L, i, from[0] + Math.cos(b) * r, from[1] + Math.sin(b) * r, U * .07 * (1 - u * .6), b + Math.PI, u * 1.6); }
    pin(c, solid(art.strike, L.ink), mx, my, px - U * .012, py + U * .012, size, { alpha: .6 }); pin(c, art.strike, mx, my, px, py, size);
    if (on) { const R = far(w, h) * 1.3 * k, wide = U * mix(.10, .30, k) * (1 + .10 * Math.sin(t * 50)) * mix(1, 2.6, easeIn(phase(f, 1.15, 1.42))); c.save(); c.translate(from[0], from[1]); c.rotate(a); for (const [color, m] of [[L.mid, 1.35], [L.hot, 1], [WHITE, .55]]) { c.fillStyle = color; c.beginPath(); c.moveTo(0, -wide * .16 * m); c.quadraticCurveTo(R * .12, -wide * m, R, -wide * m * 1.15); c.lineTo(R, wide * m * 1.15); c.quadraticCurveTo(R * .12, wide * m, 0, wide * .16 * m); c.arc(0, 0, wide * .5 * m, Math.PI / 2, -Math.PI / 2); c.fill(); }
      for (let i = 0; i < 26; i++) { const u = (rand(i, 4) + t * 3.2) % 1; piece(c, L, i, u * R, (rand(i, 5) - .5) * wide * 2.3, U * .10 * mix(.6, 1.3, rand(i, 6)), 0, .95); } c.restore(); glow(c, ...from, U * .6, L.rgb, .9); burstOf(c, L, ...to, (f - fire) * 2.2 % 1, U * .8, { seed: 3 + Math.floor((f - fire) * 2.2), count: 18 }); }
    else glow(c, ...from, U * mix(.15, .7, phase(f, 0, fire)), L.rgb, .95); c.restore();
    flat(c, w, h, WHITE, Math.max(on ? 1 - phase(f, fire, fire + .09) : 0, easeIn(phase(f, 1.22, 1.42)))); if (f > .60 && !on) flat(c, w, h, L.ink, phase(f, .60, .66) * .75);
  } },
  // Digs in, charges until the ground lifts, and fires every barrel it has.
  cannon: { sound: "uvee", finish: 2.05, open: 1.42, draw(c, w, h, f, t, art, foe, L) {
    const U = unitOf(w, h), tall = h > w, first = .70, second = 1.00, on = f >= first, big = f >= second, ground = h * (tall ? .82 : .92), barrels = L.barrels, to = tall ? [w * .60, h * .18] : [w * .82, h * .24];
    const kick = on ? U * (.07 * (1 - phase(f, first, first + .22)) + .11 * (big ? 1 - phase(f, second, second + .26) : 0)) : 0, [sx, sy] = shake(t, U * (big ? .06 : on ? .035 : .004 + .018 * phase(f, .1, first)));
    fill(c, w, h, on ? L.hot : L.mid, on ? L.deep : L.ink, to[0] / w, to[1] / h, .8); radial(c, w, h, ...to, twos(t), { color: on ? WHITE : L.hot, alpha: on ? .55 : .22 * phase(f, .2, first), inner: .2, width: .03 });
    c.save(); c.translate(sx, sy); foeShape(c, foe, ...to, U * .42, on ? L.ink : L.deep, { wide: w * .6, rot: big ? .14 : 0 });
    c.fillStyle = L.ink; c.fillRect(-w * .1, ground, w * 1.2, h);
    const size = spanFor(art.strike, h * (tall ? .46 : .76), w * (tall ? .94 : .50)), high = size * art.strike.height / art.strike.width, left = (tall ? w * .46 : w * .28) - size / 2 - kick, top = ground + U * .03 - high + kick * .3;
    const mouths = barrels.map(([x, y]) => [left + x * size, top + y * high]);
    // Stones float up while it loads.
    if (!on) for (let i = 0; i < 16; i++) { const u = (rand(i, 4) + f * 1.1) % 1; piece(c, { ...L, pieces: ["rock"] }, i, w * rand(i, 6), ground - U * .5 * u * phase(f, .1, .5), U * .06 * mix(.5, 1.3, rand(i, 7)), u * 3, 1 - u); }
    const shotOf = (m, at, wide) => { const k = easeOut(phase(f, at, at + .10)), out = 1 - phase(f, at + .26, at + .40); if (k <= 0 || out <= 0) return; const a = Math.atan2(to[1] - m[1], to[0] - m[0]), R = far(w, h) * 1.2 * k, W = U * wide * out * (1 + .12 * Math.sin(t * 60));
      c.save(); c.translate(...m); c.rotate(a); for (const [color, n] of [[L.mid, 1.5], [L.hot, 1.05], [WHITE, .58]]) { c.fillStyle = color; c.beginPath(); c.moveTo(0, -W * .32 * n); c.quadraticCurveTo(R * .10, -W * n, R, -W * n * 1.1); c.lineTo(R, W * n * 1.1); c.quadraticCurveTo(R * .10, W * n, 0, W * .32 * n); c.fill(); }
      for (let i = 0; i < 12; i++) { const u = (rand(i, 4) + t * 3.4) % 1; piece(c, L, i, u * R, (rand(i, 5) - .5) * W * 3.2, U * .12 * mix(.6, 1.3, rand(i, 6)), 0, .95); } c.restore(); };
    pin(c, solid(art.strike, L.ink), 0, 0, left - U * .012, top + U * .012, size, { alpha: .6 }); pin(c, art.strike, 0, 0, left, top, size);
    if (!on) mouths.forEach((m, n) => {
      const k = phase(f, .04 + n * .06, first - .04), r = U * mix(.012, .075, k) * (1 + .10 * Math.sin(t * 44 + n)); glow(c, ...m, U * mix(.10, .42, k), L.rgb, .95);
      for (let i = 0; i < 18; i++) { const u = (rand(i, 2 + n) + f * 1.8) % 1, d = U * .46 * (1 - easeIn(u)), b = rand(i, 3 + n) * TAU + u; piece(c, L, i, m[0] + Math.cos(b) * d, m[1] + Math.sin(b) * d, U * .07 * (1 - u * .6), b + Math.PI, u * 1.6); }
      for (const [color, q] of [[L.hot, 1], [WHITE, .62]]) { c.fillStyle = color; c.beginPath(); c.arc(...m, r * q, 0, TAU); c.fill(); }
    });
    mouths.forEach((m, n) => shotOf(m, first + (mouths.length > 1 ? n * .13 : 0), .10)); mouths.forEach(m => shotOf(m, second, mouths.length > 1 ? .17 : .26));
    if (on) { mouths.forEach(m => glow(c, ...m, U * .34, L.rgb, .9)); burstOf(c, L, ...to, phase(f, first + .08, second), U * .7, { seed: 3, count: 20 }); if (big) { burstOf(c, L, ...to, phase(f, second + .04, second + .7), U * 1.2, { seed: 9, count: 34, size: .13 }); for (const [d, wd] of [[.04, .08], [.12, .04]]) ring(c, ...to, U * 1.2 * easeOut(phase(f, second + d, second + .5)), U * wd * (1 - phase(f, second + d, second + .5)), WHITE); } }
    c.restore(); flat(c, w, h, WHITE, Math.max(on && !big ? 1 - phase(f, first, first + .07) : 0, big ? 1 - phase(f, second, second + .10) : 0, easeIn(phase(f, 1.24, 1.42)))); if (f > .62 && !on) flat(c, w, h, L.ink, phase(f, .62, .67) * .7);
  } },
  // A sky full of it, one hit after another.
  storm: { sound: "flarepaw", finish: 1.95, open: 1.38, draw(c, w, h, f, t, art, foe, L) {
    const U = unitOf(w, h), n = PALMS.filter(at => f >= at).length, last = PALMS[Math.max(0, n - 1)], big = f >= .94, fx = w * .5, fy = h * .46, [sx, sy] = shake(t, U * .06 * (1 - phase(f - last, 0, .12)) + (big ? U * .03 : 0)); fill(c, w, h, L.hot, L.deep, .5, .46); radial(c, w, h, fx, fy, twos(t), { color: n % 2 ? WHITE : L.ink, alpha: .45, inner: .2, width: .034 });
    c.save(); c.translate(sx, sy); foeShape(c, foe, fx, fy, U * .52, L.ink, { wide: w * .76, rot: .08 * (n % 2 ? 1 : -1) });
    PALMS.forEach((at, i) => { for (let j = 0; j < 4; j++) { const a = rand(i * 4 + j, 3) * TAU, lead = f - at + .16, k = phase(lead, 0, .16), x = fx + (rand(i * 4 + j, 7) - .5) * U * .34, y = fy + (rand(i * 4 + j, 8) - .5) * U * .34; if (k <= 0 || lead > .62) continue; const R = far(w, h) * .62 * (1 - easeIn(k)); piece(c, L, i + j, x + Math.cos(a) * R, y + Math.sin(a) * R, U * mix(.58, .26, k), a + Math.PI, 1 - phase(lead, .36, .62)); } if (f >= at) burstOf(c, L, fx + (rand(i, 7) - .5) * U * .3, fy + (rand(i, 8) - .5) * U * .3, phase(f - at, 0, .4), U * .62, { seed: i + 11, count: 12 }); });
    if (big) { const k = phase(f, .94, 1.16), size = spanFor(art.strike, h * .8, w * 1.12) * mix(.5, 1.06, easeOutBack(k)); flat(c, w * 1.1, h * 1.1, L.ink, .5 * phase(f, .94, 1)); glow(c, fx, fy, U * .9, L.rgb, .8); for (let i = 0; i < 12; i++) piece(c, L, i, fx + Math.cos(i / 12 * TAU + t) * U * mix(.2, .62, k), fy + Math.sin(i / 12 * TAU + t) * U * mix(.2, .62, k), U * .26, i / 12 * TAU + t); pin(c, solid(art.strike, L.hot), .5, .5, fx - U * .02, fy + U * .02, size * 1.02); pin(c, art.strike, .5, .5, fx, fy, size); }
    c.restore(); if (big) flat(c, w, h, WHITE, Math.max(1 - phase(f, .94, 1.02), easeIn(phase(f, 1.2, 1.38)) * .9));
  } },
  // Everything folds into one point, and opens.
  bloom: { sound: "uvee", finish: 2.05, open: 1.42, draw(c, w, h, f, t, art, foe, L) {
    const U = unitOf(w, h), R = far(w, h), cx = w * .5, cy = h * .46, open = .70; if (f < open) {
      fill(c, w, h, L.mid, L.ink, .5, .46); const fall = phase(f, 0, .56); foeShape(c, foe, cx, cy, U * .50 * (1 - .06 * fall), L.ink, { wide: w * .74 }); for (let i = 0; i < 70; i++) { const go = phase(fall, rand(i, 2) * .45, .55 + rand(i, 2) * .45), r = R * mix(.25, .62, rand(i, 3)) * (1 - easeIn(go)), a = rand(i, 1) * TAU + easeIn(go) * 1.6; piece(c, L, i, cx + Math.cos(a) * r, cy + Math.sin(a) * r, U * .09 * (1 - go * .5), a + Math.PI, go < 1 ? 1 : 0); } glow(c, cx, cy, U * mix(.2, .7, fall), L.rgb, .9);
      const dark = phase(f, .52, .58); if (dark) { flat(c, w, h, L.ink, dark); piece(c, { ...L, pieces: ["star"] }, 0, cx, cy, U * .34, t * 2); } return;
    }
    const b = f - open, k = easeOut(phase(b, 0, .62)), size = spanFor(art.strike, h * .72, w * 1.05) * mix(.7, 1, easeOutBack(phase(b, 0, .3))); fill(c, w, h, "#ffffff", L.mid, .5, .46, mix(.25, 1, k)); radial(c, w, h, cx, cy, twos(t), { alpha: .6, inner: .24 });
    for (let layer = 0; layer < 4; layer++) { const count = 16 - layer * 3, r = U * mix(1.05, .34, layer / 3) * easeOut(phase(b, layer * .05, .55 + layer * .05)); for (let i = 0; i < count; i++) { const a = i / count * TAU + (layer % 2 ? -1 : 1) * (t * .5 + k); piece(c, L, i + layer, cx + Math.cos(a) * r, cy + Math.sin(a) * r, U * mix(.40, .22, layer / 3), a); } } glow(c, cx, cy, U * .6, L.rgb, .7);
    pin(c, solid(art.strike, WHITE), .5, .5, cx, cy, size * 1.03, { alpha: .9 }); pin(c, art.strike, .5, .5, cx, cy, size); burstOf(c, L, cx, cy, phase(b, 0, .9), R * .7, { seed: 8, count: 30, size: .07 }); flat(c, w, h, "#ffffff", Math.max(1 - phase(b, 0, .10), phase(f, 1.24, 1.42) * .8));
  } },
  // Three marks in the dark.
  slash: { sound: "umbrelette", finish: 1.47, open: .92, draw(c, w, h, f, t, art, foe, L) {
    const cuts = [0, .14, .28], n = cuts.filter(at => f >= at).length, hold = f >= .44, light = hold || n % 2 === 0, U = unitOf(w, h), [sx, sy] = hold ? [0, 0] : shake(t, w * .05), cx = w * .5, cy = h * (hold && h > w ? .36 : .47); flat(c, w, h, light ? WHITE : L.ink); if (!hold) radial(c, w, h, cx, cy, twos(t), { color: light ? L.ink : L.hot, alpha: .85, inner: .26 });
    foeShape(c, foe, cx + sx, cy + sy, U * (hold ? .62 : .8), light ? "#000000" : "#ffffff", { wide: w * .74 });
    cuts.slice(0, n).forEach((at, i) => { const age = f - at, thin = hold ? .008 : mix(.05, .012, easeOut(phase(age, .03, .3))); for (const d of [-1, 0, 1]) { const a = [-.62, .62, -.05][i]; slash(c, w, h, cx - Math.sin(a) * d * U * .16, cy + Math.cos(a) * d * U * .16, a, phase(age, 0, .07), U * thin, [[L.hot, 1.8], [WHITE, .8]]); } });
    if (hold) { const q = phase(f, .44, .92), size = spanFor(art.strike, h * .42, w * 1.02); pin(c, art.strike, .5, .5, w * (w > h ? .24 : .46) + w * .03 * q, h * (w > h ? .66 : .78), size, { flip: true }); }
    else if (f - cuts[Math.max(0, n - 1)] < .07) pin(c, solid(art.strike, L.hot), .5, .5, cx + (n % 2 ? .2 : -.2) * w, cy, U * 1.0, { flip: n % 2 === 0, alpha: .9 });
  } },
  // Rides the sea in.
  wave: { sound: "droplet", finish: 1.95, open: 1.34, draw(c, w, h, f, t, art, foe, L) {
    const U = unitOf(w, h), hit = .62, ground = h * .80, go = easeIn(phase(f, 0, hit)), after = f - hit, crest = mix(-.35, .62, go) * w + (after > 0 ? after * w * .9 : 0), high = h * mix(.30, .52, go), [sx, sy] = shake(t, U * .06 * (after > 0 ? 1 - phase(after, 0, .5) : .2)); fill(c, w, h, after < 0 ? L.hot : "#eaf9ff", L.deep, .6, .4); streaks(c, w, h, t, .06, 33, { alpha: .5, count: 50, speed: 4 });
    c.save(); c.translate(sx, sy); c.fillStyle = L.ink; c.fillRect(-w * .1, ground, w * 1.2, h); foeShape(c, foe, w * .72 + (after > 0 ? after * w * .5 : 0), ground - U * .19 - (after > 0 ? U * .3 * after : 0), U * .38, L.ink, { wide: w * .5, rot: after > 0 ? after * 1.4 : 0 });
    for (const [color, back, lift] of [[L.deep, .16, 1.10], [L.mid, .07, 1.0], [L.hot, 0, .86]]) { const X = crest - back * w, H = high * lift; c.fillStyle = color; c.beginPath(); c.moveTo(-w, h * 1.2); c.lineTo(-w, ground - H * .30); c.bezierCurveTo(X - w * .5, ground - H * .45, X - w * .3, ground - H * 1.02, X, ground - H); c.bezierCurveTo(X + U * .34, ground - H * .98, X + U * .36, ground - H * .56, X + U * .16, ground - H * .50); c.bezierCurveTo(X + U * .24, ground - H * .66, X + U * .10, ground - H * .76, X - U * .02, ground - H * .66); c.bezierCurveTo(X - U * .10, ground - H * .40, X + U * .02, ground - H * .1, X + U * .22, h * 1.2); c.closePath(); c.fill(); c.lineWidth = U * .014; c.strokeStyle = WHITE; c.stroke(); }
    pin(c, art.strike, .5, .5, crest - U * .16, ground - high - U * .16, spanFor(art.strike, U * .62, w * .7), { rot: .10 }); for (let i = 0; i < 24; i++) { const u = (rand(i, 2) + t * 1.8) % 1; piece(c, L, i, crest + U * (.16 + u * .5) * mix(.3, 1, rand(i, 3)), ground - high * mix(1.1, .4, rand(i, 4)) + U * .5 * u * u, U * .07, .4 + u, 1 - u); }
    if (after > 0) burstOf(c, L, w * .7, ground - U * .1, phase(after, 0, .8), U * 1.1, { from: Math.PI, to: TAU, count: 34, seed: 9, drop: U * .8 }); c.restore(); if (after > 0) flat(c, w, h, WHITE, 1 - phase(after, 0, .1));
    const level = easeIn(phase(f, .84, 1.28)); if (level > 0) for (const [col, lift] of [[WHITE, .055], [L.hot, .03], [L.mid, 0]]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, h); for (let i = 0; i <= 24; i++) c.lineTo(w * i / 24, h - (h * 1.2 * level + h * lift) - Math.sin(i * .9 + t * 9) * U * .03); c.lineTo(w, h); c.fill(); }
  } },
  // Playful Illusion: he grins, comes apart into a shadow with yellow eyes, and
  // there are six of him. They all rush in laughing. Five burst into pink fire.
  illusion: { sound: "wispiki", finish: 2.72, open: 2.16, draw(c, w, h, f, t, art, foe, L) {
    const U = unitOf(w, h), wide = w > h, n = twos(t), cx = w * .5, cy = h * .47, tall = U * (wide ? .62 : .74), step = Math.floor(t * 11) % 2;
    // Every ghost is drawn to one height, whatever its pose.
    const ghost = (key, x, y, size, { flip = false, rot = 0, alpha = 1 } = {}) => { const img = art[key]; if (!img || alpha <= 0) return; const span = Math.min(size * img.width / img.height, size * 1.5); glow(c, x, y, size * .62, L.rgb, .34 * alpha); pin(c, img, .5, .5, x, y, span, { flip, rot, alpha }); };
    const fire = (x, y, k, size, seed) => { if (k <= 0 || k >= 1) return; for (let i = 0; i < 16; i++) { const a = rand(i, seed) * TAU, r = size * easeOut(k) * mix(.25, .95, rand(i, seed + 1)); piece(c, L, i, x + Math.cos(a) * r, y + Math.sin(a) * r * .8 - size * .35 * k, size * mix(.40, .20, k) * mix(.6, 1.2, rand(i, seed + 2)), -Math.PI / 2 + (rand(i, seed + 3) - .5) * .8, 1 - k); } };
    if (f < 1.52) {
      fill(c, w, h, L.deep, L.ink, .5, .47); for (let i = 0; i < 9; i++) { const u = (rand(i, 3) + t * .12) % 1; glow(c, w * rand(i, 4), h * (1.1 - u * 1.2), U * .28, "138,26,104", .30 * pulse(u)); } embers(c, w, h, t, 6, L.spark, { count: 34, size: 1.2 });
    }
    // 1 · The body comes apart from the feet up; the ghost is what is left.
    if (f < .46) {
      const k = phase(f, .06, .34), size = tall * 1.15, line = cy + size * (.55 - 1.1 * k), breathe = 1 + .03 * Math.sin(t * 30) * k;
      if (k > 0) { c.save(); c.beginPath(); c.rect(0, line, w, h); c.clip(); ghost("g1", cx, cy, size * breathe); c.restore(); }
      if (k < 1) { c.save(); c.beginPath(); c.rect(0, 0, w, line); c.clip(); pin(c, art.hero, .5, .5, cx, cy, spanFor(art.hero, size, w * .96)); c.restore(); for (let i = 0; i < 18; i++) piece(c, L, i, cx + (rand(i, n) - .5) * size * 1.1, line + (rand(i, n + 1) - .5) * size * .10, size * mix(.10, .26, rand(i, 5)), -Math.PI / 2 + (rand(i, 6) - .5), k > 0 ? 1 : 0); }
      flat(c, w, h, WHITE, .5 * (1 - phase(f, 0, .08))); return;
    }
    // 2 · One laugh, then six.
    const seats = wide ? [[0, .02], [-.30, -.10], [.30, -.10], [-.36, .24], [.36, .24], [0, -.32]] : [[0, .0], [-.27, -.17], [.27, -.17], [-.27, .19], [.27, .19], [0, -.34]];
    if (f < .94) {
      const k = easeOutBack(phase(f, .50, .72)), size = mix(tall * 1.15, tall * (wide ? .56 : .50), phase(f, .50, .66));
      seats.map((s, i) => [s, i]).sort((a, b) => a[0][1] - b[0][1]).forEach(([[sx, sy], i]) => { if (i && f < .50) return; const bob = Math.abs(Math.sin(t * 16 + i * 1.3)) * size * .06; ghost(Math.floor(t * 9 + i) % 3 ? "g2" : "g1", cx + sx * w * k, cy + sy * h * k - bob, size * (1 + .02 * Math.sin(t * 40 + i)), { flip: sx > 0, rot: Math.sin(t * 13 + i * 2) * .06 }); });
      flat(c, w, h, L.hot, .55 * pulse(phase(f, .48, .60))); return;
    }
    // 3 · From every side at once: running, leaping, zigzagging. Five are nothing.
    const RUSH = [[-1.0, .30, .94, "run"], [1.0, .26, 1.02, "zig"], [-.75, -.75, 1.09, "leap"], [.85, -.62, 1.16, "leap"], [1.0, .55, 1.22, "run"]], real = 1.52;
    if (f < real) {
      const hit = RUSH.filter(r => f >= r[2] + .22).length, last = hit ? f - RUSH[hit - 1][2] - .22 : 9, [sx, sy] = shake(t, U * .035 * (1 - phase(last, 0, .14)));
      radial(c, w, h, cx, cy, n, { color: L.mid, alpha: .4, inner: .3, width: .03 }); c.save(); c.translate(sx, sy); foeShape(c, foe, cx, cy, U * .46, L.hot, { wide: w * .62 }); foeShape(c, foe, cx, cy, U * .45, L.ink, { wide: w * .61 });
      RUSH.forEach(([dx, dy, at, way], i) => { const k = phase(f, at, at + .24), out = phase(f, at + .22, at + .58), x = cx + dx * w * .72 * (1 - k), y = cy + dy * h * .42 * (1 - k) + (way === "zig" ? Math.sin(k * 15) * U * .16 * (1 - k) : way === "leap" ? -Math.sin(Math.PI * k) * U * .20 : 0);
        if (k > 0 && k < 1) for (const lag of [.10, .05, 0]) { const q = Math.max(0, k - lag); ghost(way === "leap" ? "g5" : step ? "g3" : "g4", cx + dx * w * .72 * (1 - q), y, tall * .72, { flip: dx > 0, alpha: lag ? .30 : 1, rot: way === "leap" ? dx * -.25 * (1 - k) : 0 }); }
        fire(cx + dx * U * .12, cy + dy * U * .10, out, U * .52, i * 7 + 3); });
      c.restore(); const dark = phase(f, 1.44, real); if (dark) flat(c, w, h, L.ink, dark * .85); return;
    }
    // 4 · And one of them has hands. The body is back for exactly one hit.
    const q = f - real, cut = phase(q, .04, .13), [sx, sy] = shake(t, U * .07 * (1 - phase(q, .04, .4))), fx = w * (wide ? .68 : .60), fy = h * (wide ? .42 : .34), size = spanFor(art.strike, h * (wide ? .86 : .52), w * (wide ? .62 : 1.0));
    fill(c, w, h, WHITE, L.hot, .55, .40, .8); radial(c, w, h, fx, fy, n, { color: WHITE, alpha: .7, inner: .2, width: .04 }); c.save(); c.translate(sx, sy); foeShape(c, foe, fx + U * .05 * cut, fy, U * .52, L.ink, { wide: w * .66, rot: .12 * cut });
    const x = w * (wide ? .32 : .40) - (1 - easeOut(phase(q, 0, .07))) * w * .7 + w * .03 * q, y = h * (wide ? .60 : .70); pin(c, solid(art.strike, L.ink), .5, .5, x - U * .02, y + U * .012, size); pin(c, art.strike, .5, .5, x, y, size);
    for (const d of [-1, 0, 1]) slash(c, w, h, fx + d * U * .11, fy + d * U * .05, -.86, cut, U * mix(.05, .016, phase(q, .10, .5)), [[L.hot, 2.1], [L.ink, 1.4], [WHITE, .8]]); burstOf(c, L, fx, fy, phase(q, .06, .6), U * .8, { seed: 13, count: 26, size: .16 }); c.restore();
    // The other five never left.
    const laugh = easeOutBack(phase(q, .22, .40)); if (laugh > 0) seats.slice(1).forEach(([ax, ay], i) => { const px = i < 2 ? w * (i ? .90 : .10) : i < 4 ? w * (i % 2 ? .93 : .07) : w * .5, py = i < 2 ? h * .16 : i < 4 ? h * .88 : h * .07; ghost("g2", px, py + (1 - laugh) * U * .3 - Math.abs(Math.sin(t * 16 + i)) * U * .02, tall * .34, { flip: px > cx, alpha: laugh }); });
    flat(c, w, h, WHITE, 1 - phase(q, .04, .14));
  } },
  // Gravity lets go of everything, then all of it falls into one black point.
  hole: { sound: "uvee", finish: 2.05, open: 1.42, draw(c, w, h, f, t, art, foe, L) {
    const U = unitOf(w, h), R = far(w, h), tall = h > w, cx = w * (tall ? .5 : .62), cy = h * (tall ? .32 : .42), shut = 1.08, grow = easeOut(phase(f, .06, .62)), fall = easeIn(phase(f, .30, 1.02)), r = U * .30 * grow * (1 - easeIn(phase(f, .98, shut))), [sx, sy] = shake(t, U * (.006 + .03 * phase(f, .3, 1)));
    if (f < shut) {
      fill(c, w, h, "#3a3f52", L.ink, cx / w, cy / h, .9); c.save(); c.translate(sx, sy);
      // Light bends round it before it goes in.
      for (let i = 0; i < 90; i++) { const u = (rand(i, 2) + f * mix(.35, .9, rand(i, 6))) % 1, a = rand(i, 1) * TAU + easeIn(u) * 3.4, d = mix(R * .62, r, easeIn(u)), a2 = a - .10 * (1 - u) - .04, d2 = d * 1.10; c.globalAlpha = Math.sin(Math.PI * Math.min(1, u * 1.1)) * .9; c.strokeStyle = i % 4 ? "#dfe5f5" : WHITE; c.lineWidth = U * mix(.003, .010, rand(i, 5)); c.beginPath(); c.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); c.lineTo(cx + Math.cos(a2) * d2, cy + Math.sin(a2) * d2); c.stroke(); } c.globalAlpha = 1;
      for (let i = 0; i < 16; i++) { const go = phase(fall, rand(i, 9) * .5, .5 + rand(i, 9) * .5), a = rand(i, 8) * TAU + go * 2.4, d = mix(R * mix(.24, .48, rand(i, 7)), 0, easeIn(go)); piece(c, { ...L, mid: "#6d7388", hot: "#c8cfdf", pieces: ["rock"] }, i, cx + Math.cos(a) * d, cy + Math.sin(a) * d - U * .05 * Math.sin(t * 2 + i), U * mix(.05, .11, rand(i, 4)) * (1 - go), t * 2 + i); }
      glow(c, cx, cy, r * 2.5 + 1, "255,255,255", .8); ring(c, cx, cy, r * 1.16, r * .16, WHITE); ring(c, cx, cy, r * 1.75, r * .07, "#e8ecf8", .8, .30); c.fillStyle = "#000"; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill();
      const pull = easeIn(phase(f, .22, .96)); foeShape(c, foe, mix(w * (tall ? .5 : .80), cx, pull), mix(h * (tall ? .56 : .66), cy, pull), U * .42 * (1 - pull * .97), WHITE, { wide: w * .6 * (1 - pull * .97), rot: pull * 5 });
      const size = spanFor(art.strike, h * (tall ? .40 : .66), w * (tall ? .74 : .38)), bob = Math.sin(t * 3) * U * .012, x = w * (tall ? .5 : .22), y = h * (tall ? .80 : .62) + bob; glow(c, x, y, size * .7, "255,255,255", .45); pin(c, solid(art.strike, WHITE), .5, .5, x, y, size * 1.03, { alpha: .9 }); pin(c, art.strike, .5, .5, x, y, size); c.restore();
      const dark = phase(f, 1.0, shut); if (dark) { flat(c, w, h, "#000", dark); piece(c, { ...L, pieces: ["star"] }, 0, cx, cy, U * .22 * dark, t * 3); } return;
    }
    const k = easeOut(phase(f, shut, 1.42)); flat(c, w, h, "#000"); for (const [d, wd] of [[0, .16], [.05, .07], [.10, .03]]) ring(c, cx, cy, R * 1.05 * easeOut(phase(f, shut + d, 1.44 + d)), U * wd * (1 - k * .6), WHITE); burstOf(c, L, cx, cy, phase(f, shut, 1.6), R * .7, { seed: 6, count: 30, size: .07 }); flat(c, w, h, WHITE, k * k);
  } },
  // Six orbs, one after another, then all six at once.
  orbs: { sound: "uvee", finish: 2.05, open: 1.42, draw(c, w, h, f, t, art, foe, L) {
    const U = unitOf(w, h), tall = h > w, from = tall ? [w * .40, h * .70] : [w * .27, h * .56], to = tall ? [w * .62, h * .22] : [w * .80, h * .40], a = Math.atan2(to[1] - from[1], to[0] - from[0]), SHOTS = [.22, .32, .42, .52, .62, .72], big = 1.02, last = SHOTS.filter(at => f >= at).pop() ?? -9, on = f >= big, [sx, sy] = shake(t, U * (on ? .045 : .03 * (1 - phase(f - last, 0, .10)))), gather = smooth(phase(f, .80, big));
    fill(c, w, h, on ? WHITE : L.mid, on ? L.mid : L.ink, to[0] / w, to[1] / h, .85); radial(c, w, h, ...to, twos(t), { alpha: on ? .7 : .25, inner: .2, width: .03 }); c.save(); c.translate(sx, sy); foeShape(c, foe, ...to, U * .46, on ? L.ink : L.deep, { wide: w * .6, rot: on ? .14 : 0 });
    const ray = (x0, y0, at, wide, hue) => { const k = easeOut(phase(f, at, at + .07)), out = 1 - phase(f, at + .10, at + .24); if (k <= 0 || out <= 0) return; const b = Math.atan2(to[1] - y0, to[0] - x0), len = far(w, h) * 1.2 * k, W = U * wide * out; c.save(); c.translate(x0, y0); c.rotate(b); for (const [color, m] of [[hue, 1.7], [WHITE, .9]]) { c.fillStyle = color; c.beginPath(); c.moveTo(0, -W * .3 * m); c.lineTo(len, -W * m); c.lineTo(len, W * m); c.lineTo(0, W * .3 * m); c.fill(); } c.restore(); };
    const size = spanFor(art.strike, h * (tall ? .44 : .80), w * (tall ? .84 : .46)), HUES = ["#ff9ad5", "#ffd27a", "#b6f09c", "#8fe6ff", "#a9b4ff", "#e2a8ff"], seats = HUES.map((_, i) => { const b = i / 6 * TAU + t * mix(1.1, 7, gather), r = U * mix(.36, .15, gather), hx = mix(from[0], from[0] + Math.cos(a) * U * .34, gather), hy = mix(from[1] - U * .06, from[1] + Math.sin(a) * U * .34, gather); return [hx + Math.cos(b) * r, hy + Math.sin(b) * r * mix(.62, 1, gather)]; });
    pin(c, solid(art.strike, L.ink), .5, .5, from[0] - U * .012, from[1] + U * .012, size, { alpha: .6 }); pin(c, art.strike, .5, .5, ...from, size);
    if (!on) SHOTS.forEach((at, i) => ray(...seats[i], at, .035, HUES[i])); else { const m = [from[0] + Math.cos(a) * U * .34, from[1] + Math.sin(a) * U * .34], k = easeOut(phase(f, big, big + .10)), len = far(w, h) * 1.3 * k, wide = U * mix(.12, .30, k) * (1 + .08 * Math.sin(t * 50)); c.save(); c.translate(...m); c.rotate(a); HUES.forEach((color, i) => { const y0 = (i / 5 - .5) * 2; c.fillStyle = color; c.beginPath(); c.moveTo(0, y0 * wide * .3 - wide * .12); c.lineTo(len, y0 * wide * 1.1 - wide * .26); c.lineTo(len, y0 * wide * 1.1 + wide * .26); c.lineTo(0, y0 * wide * .3 + wide * .12); c.fill(); }); c.fillStyle = WHITE; c.beginPath(); c.moveTo(0, -wide * .26); c.lineTo(len, -wide * .84); c.lineTo(len, wide * .84); c.lineTo(0, wide * .26); c.fill(); c.restore(); glow(c, ...m, U * .5, L.rgb, .9); }
    seats.forEach(([x, y], i) => { const r = U * .045 * easeOutBack(phase(f, i * .03, .16 + i * .03)); if (r <= 0) return; glow(c, x, y, r * 2.6, L.rgb, .8); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = HUES[i]; c.fill(); c.beginPath(); c.arc(x - r * .2, y - r * .22, r * .55, 0, TAU); c.fillStyle = WHITE; c.fill(); ring(c, x, y, r, r * .16, L.ink); });
    SHOTS.forEach((at, i) => burstOf(c, L, to[0] + (rand(i, 3) - .5) * U * .2, to[1] + (rand(i, 4) - .5) * U * .2, phase(f, at + .05, at + .40), U * .5, { seed: i + 3, count: 10 })); if (on) burstOf(c, L, ...to, phase(f, big + .05, big + .7), U * 1.1, { seed: 19, count: 32, size: .13 }); c.restore();
    flat(c, w, h, WHITE, Math.max(on ? 1 - phase(f, big, big + .08) : 0, easeIn(phase(f, 1.24, 1.42)))); if (!on) flat(c, w, h, L.ink, phase(f, .94, big) * .7);
  } },
};
// The power pose, in front of its own element.
function heroShot(c, w, h, u, t, art, L) {
  const U = unitOf(w, h), wide = w > h, q = phase(u, 0, 1.13), k = easeOut(phase(u, 0, .22)), push = mix(1, 1.08, easeOut(q)), [sx, sy] = shake(t, U * .02 * (1 - phase(u, 0, .4))), cx = w * .5, cy = h * (wide ? .46 : .40); fill(c, w, h, L.hot, L.deep, .5, cy / h); radial(c, w, h, cx, cy, twos(t), { alpha: .45, inner: .32, width: .03 });
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + t * .55, r = U * mix(.36, .58, rand(i, 3)) * easeOutBack(phase(u, .02 + i * .008, .36 + i * .008)) * push; piece(c, L, i, cx + Math.cos(a) * r, cy + Math.sin(a) * r, U * mix(.14, .30, rand(i, 4)), a + (i % 2 ? .4 : 0)); }
  glow(c, cx, cy, U * .62, L.rgb, .75); const span = spanFor(art.hero, h * (wide ? .84 : .56), w * (wide ? .62 : 1.0)) * push; hero(c, art.hero, .5, .5, cx - (1 - k) * w * .9 + sx, cy + (1 - k) * h * .14 + sy, span, L, { q, rot: mix(-.14, .02, easeOut(q)) }); embers(c, w, h, t, 5, L.spark, { count: 46, size: 1.2 });
}
// `mouth` is where a beam leaves the finishing pose, as a share of the drawing.
const line = (kind, tone, pieces, words, mouth = [.92, .30]) => ({ kind, tone, pieces, words, mouth });
const LINES = {
  voltkit: line("drop", "thunder", ["bolt"], ["THUNDER", "POUNCE"]), pangnor: line("cannon", "thunder", ["bolt"], ["IRON", "THUNDER"]), pufflet: line("beam", "wind", ["gust"], ["SPIRAL", "GALE"], [.95, .24]),
  sparail: line("rush", "steel", ["feather", "bolt"], ["THUNDER", "SLICER"]), budzap: line("storm", "storm", ["petal", "bolt"], ["STORM", "BLOOM"]), bloomfawn: line("bloom", "petal", ["petal"], ["BLOOMING", "SANCTUARY"]),
  duskhare: line("slash", "dark", ["gust"], ["ECLIPSE", "PURSUIT"]), chipcub: line("rise", "stone", ["rock"], ["RIFT", "UPHEAVAL"]), glintcub: line("beam", "light", ["star"], ["SOLAR", "FANG"], [.95, .27]), lavyke: line("beam", "fire", ["flame"], ["LAVA", "WING"], [.97, .42]),
  nimbli: line("bloom", "cosmic", ["star"], ["NEBULA", "CASCADE"]), zapolotl: line("drop", "water", ["drop", "bolt"], ["REEF", "STORM"]), lambeau: line("drop", "water", ["drop"], ["TIDAL", "CRASH"]),
  foamlet: line("wave", "water", ["drop"], ["SONG OF", "THE SEA"]), gemora: line("beam", "cosmic", ["crystal"], ["GEODE", "NOVA"], [.94, .10]), fernix: line("rush", "leaf", ["leaf", "gust"], ["EMERALD", "CYCLONE"]), prismaris: line("storm", "cosmic", ["crystal"], ["INFINITE", "FACETS"]),
  wispiki: line("illusion", "ghost", ["flame"], ["PLAYFUL", "ILLUSION"]),
  shadynt: line("slash", "ghost", ["flame"], ["DESTINY", "HEIST"]), "vivix-dark": line("storm", "crimson", ["shade"], ["LAST", "DUSK"]),
  "vivix-light": line("bloom", "light", ["star"], ["FIRST", "DAWN"]), glacia: line("storm", "ice", ["crystal"], ["ABSOLUTE", "ZERO"]),
  // Only for Miko's grown stage; Miko himself has his own movie.
  miko: line("rush", "light", ["star"], ["LIGHT SWORD", "BARRAGE"]),
  // The same for the starters: the young form has a movie of its own, the grown ones play this.
  droplet: line("drop", "ice", ["crystal", "drop"], ["WATER WHEEL", "SMASH"]), flarepaw: line("beam", "fire", ["flame"], ["FLAME PAW", "BARRAGE"], [.96, .30]), sproutodon: line("rise", "leaf", ["leaf"], ["WILDWOOD", "ERUPTION"]), umbrelette: line("slash", "dark", ["shade"], ["ECLIPSE", "REND"]),
  uvee: line("bloom", "cosmic", ["star"], ["ASTRAL", "BLOOM"]),
  ...Object.fromEntries(Object.entries(TEAM_LINES).map(([id, l]) => [id, line(...l.finish)])),
};
const GROWN_ONLY = ["uvee", "miko", "droplet", "flarepaw", "umbrelette"];
// Where each skin looks: its eyes on the close-up, and how much closer to go.
// Where each barrel ends on the firing pose of a line that fights with cannons.
const BARRELS = { pangnor: [[.94, .14]], aegarthund: [[.471, .067], [.871, .110]] };
const EYES = {
  voltkit: [[.555, .73], [.815, .72]], pangnor: [[.56, .69]], aegarthund: [[.50, .53], 1.2], pufflet: [[.52, .70], [.795, .70]], galefang: [[.72, .545], 1.7], tempestik: [[.685, .43], 1.8], sparail: [[.66, .70]], voltrike: [[.685, .68], 1.3], railshrike: [[.69, .70], 1.3],
  budzap: [[.53, .73], [.80, .71]], stormpetal: [[.575, .69], [.79, .69], 1.2], bloomfawn: [[.60, .70], [.83, .69]], bloomhart: [[.59, .52], [.685, .52], 2.2], duskhare: [[.52, .655]], noxvane: [[.406, .741], [.565, .741], 1.4], chipcub: [[.54, .665]], riftusk: [[.41, .595]],
  glintcub: [[.51, .735], [.79, .72]], gleamfang: [[.60, .49], [.78, .48], 1.6], lavyke: [[.595, .49]], volkrax: [[.71, .605], 1.5], volkarax: [[.675, .53], 1.8], nimbli: [[.545, .505], [.77, .495]], veilumi: [[.63, .655], [.79, .655], 1.4],
  zapolotl: [[.405, .605], [.775, .595]], reefflash: [[.715, .48], 1.5], lambeau: [[.575, .59], [.88, .59]], rambuoy: [[.48, .51], [.70, .51], 1.3], tidaltor: [[.48, .495], [.69, .49], 1.3], foamlet: [[.45, .61], [.81, .605]], crestwave: [[.64, .445], [.83, .455], 1.4], aqualume: [[.57, .475], 1.6],
  gemora: [[.44, .665], [.77, .705]], fernix: [[.495, .70], [.77, .69]], prismaris: [[.49, .765], [.785, .775]], "prismaris-prime": [[.49, .665], [.665, .655], 1.4], mirox: [[.46, .445], [.64, .44], 1.7], wispiki: [[.49, .66], [.755, .62]], vexmaki: [[.54, .62], [.74, .61], 1.2], malakuro: [[.44, .59], [.59, .59], 1.5],
  shadynt: [[.585, .48]], shadrift: [[.62, .68], 1.2], shadereave: [[.705, .57], 1.4], voltigra: [[.56, .63], [.82, .64]], "vivix-dark": [[.52, .55], [.775, .55]], "vivix-light": [[.465, .56], [.777, .56]], glacia: [[.515, .545], [.785, .595]],
  // Version 3.7
  mu: [[.478, .5], [.783, .5]], mueclis: [[.483, .592], [.667, .575], 1.4], spinlet: [[.429, .714], [.789, .669]], webburn: [[.419, .752], [.599, .752], 1.4], arachnixor: [[.469, .669], [.646, .669], 1.4], corali: [[.374, .687], [.687, .677]], coravyn: [[.533, .697], [.776, .703]], coralyth: [[.5, .585], 1.3], voltiger: [[.447, .595], [.73, .595]], thundrileon: [[.695, .511], [.884, .511], 1.4], boltling: [[.542, .579], [.816, .558]], stormtalon: [[.488, .6], 1.3], stellison: [[.524, .524], [.783, .524]], amplaris: [[.512, .425], [.738, .425]], luminox: [[.487, .594], [.775, .594]], quartzen: [[.489, .556], [.719, .541]], gravarok: [[.474, .57], 1.3], solynx: [[.468, .566], [.751, .556]], monarum: [[.489, .537], [.781, .522]],  pyrumew: [[.57, .564], [.836, .564]], pyranima: [[.56, .632], [.76, .648], 1.4], kitserah: [[.549, .669], [.823, .657]], seraphox: [[.491, .673], [.718, .664]], lunyx: [[.485, .558], [.812, .539]], lunarok: [[.517, .55], [.775, .542]], lunepi: [[.49, .65], [.805, .64]], lunepir: [[.566, .669], [.8, .655]], lunovir: [[.6, .704], 1.3], aurelle: [[.507, .662], [.791, .653]], aurelis: [[.481, .622], [.714, .622]], aurelion: [[.459, .671], [.653, .671], 1.4], vivix: [[.471, .613], [.729, .613]],  frostrend: [[.55, .71], [.745, .725]], glaciarion: [[.48, .625], [.667, .63], 1.4], gemorax: [[.491, .651], [.749, .663]], "thundrileon-attack": [[.575, .45], [.756, .45], 1.4],
  // Version 3.8: redrawn from the creator's sheets, and the Pillars' other partners
  ragrin: [[.49, .61], [.82, .505]], harlegrin: [[.58, .595], [.775, .60], 1.2], maligrin: [[.53, .365], [.675, .40], 1.3],
  // Version 3.27
  lumikid: [[.492, .568], [.762, .541]], rubilith: [[.51, .552], [.8, .51]], solenoris: [[.6, .573], [.8, .545]], fernling: [[.624, .63], 1.35], verdrake: [[.738, .538], 1.35], gladiaroth: [[.708, .462], 1.35],
  lynxor: [[.562, .769], [.825, .75]], voltlynx: [[.728, .624], 1.35], voltabby: [[.566, .566], [.869, .538]], monarion: [[.676, .518], 1.35], monarium: [[.58, .513], 1.35], breezfur: [[.44, .453], [.773, .453]],
  skystrike: [[.667, .444], 1.35], rhinkit: [[.52, .525], 1.35], ferrohorn: [[.497, .448], 1.35], bastorhin: [[.56, .44], 1.35], arclaw: [[.703, .621], 1.3], splashit: [[.576, .39], [.854, .38]],
  ripperun: [[.641, .517], 1.35], shadowfin: [[.608, .567], 1.35], joltling: [[.573, .465], [.859, .454]], drakolt: [[.622, .607], 1.35], thundrax: [[.504, .67], 1.35], lunaire: [[.648, .448], 1.35],
  ignirith: [[.545, .77], [.805, .775]], cindralis: [[.572, .538], 1.35], nebul: [[.56, .583], [.811, .583]], astriven: [[.56, .536], 1.35], "astriven-divine": [[.544, .52], 1.35], gravlet: [[.595, .5], 1.35], gravenor: [[.684, .516], 1.35],
  umbrevane: [[.608, .662], 1.3], umbralord: [[.6, .56], 1.35], ferrimantis: [[.565, .47], 1.35], velmere: [[.578, .37], 1.35],
  // Version 3.36
  razlit: [[.587, .62], 1.25], voltraze: [[.60, .625], 1.25], smokub: [[.606, .651], [.903, .64]], smolderoar: [[.612, .518], [.806, .541]], ursinferno: [[.664, .464], 1.35], ossiflare: [[.496, .616], 1.35],
  // Version 3.34
  verdantis: [[.355, .68], 1.15],
  // Version 3.26
  aevorite: [[.685, .569], 1.35], ashkin: [[.422, .437], 1.35], astravane: [[.59, .552], 1.35], basalisk: [[.6, .525], 1.35], boltit: [[.64, .42], [.9, .345]], borealune: [[.667, .492], 1.35],
  brambuck: [[.608, .525], 1.35], brushare: [[.607, .643], 1.35], chronibun: [[.538, .623], 1.35], cindermolt: [[.565, .6], 1.35], coalboar: [[.541, .512], [.853, .482]], cosmit: [[.573, .431], [.876, .404]],
  cragmole: [[.524, .421], [.828, .393]], duskle: [[.472, .592], [.816, .576]], frostkit: [[.547, .529], [.806, .476]], furnatusk: [[.542, .484], 1.35], grovehart: [[.695, .486], 1.35],
  kryss: [[.531, .469], 1.35], lunaraft: [[.552, .456], 1.35], mistowl: [[.568, .484], [.821, .479]], monolisk: [[.65, .5], 1.35], mossprig: [[.594, .588], [.894, .547]], nebulisk: [[.60, .615], 1.35],
  noctfel: [[.664, .616], [.912, .6]], noctolin: [[.45, .567], 1.35], noxkra: [[.577, .308], 1.35], nubin: [[.594, .6], [.884, .555]], nubolt: [[.622, .593], 1.35], nubrant: [[.64, .488], 1.35],
  pebblit: [[.55, .461], [.844, .406]], peblune: [[.479, .493], [.865, .465]], pinmant: [[.5, .456], [.906, .45]], praisong: [[.619, .495], 1.35], raveloop: [[.694, .624], 1.35], reedstep: [[.58, .52], 1.35],
  rivenspar: [[.673, .44], 1.35], rubblet: [[.606, .456], 1.35], shadowkit: [[.561, .628], [.856, .55]], shearmantis: [[.643, .591], 1.35], sleetrin: [[.685, .554], 1.35], tallcrest: [[.627, .473], 1.35],
  temporun: [[.727, .682], 1.35], thornfawn: [[.637, .637], [.881, .593]], umbraplate: [[.616, .44], 1.35], veltin: [[.692, .577], 1.35], veltorn: [[.625, .583], 1.35],
  venshad: [[.552, .504], 1.35],
  pyrotorch: [[.64, .555], [.82, .575], 1.4], inferlore: [[.408, .70], [.65, .70], 1.4], flareodon: [[.575, .665], [.845, .665]], scorchodon: [[.73, .455], 1.3], sproutodon: [[.485, .63], [.81, .655]], thornadon: [[.54, .53], [.735, .52], 1.4], sylvatitan: [[.605, .535], [.755, .535], 1.7], inferx: [[.73, .645], 1.3], "inferx-reaper": [[.62, .685], [.84, .70], 1.2], "hell-sovereign": [[.57, .455], [.765, .485], 1.5], voltrix: [[.705, .765], [.90, .79], 1.1], voltrikane: [[.80, .68], 1.2], flarevoltus: [[.775, .73], [.915, .735], 1.4], tidelet: [[.485, .605], [.845, .575]], tidelash: [[.555, .625], 1.2], aquari: [[.485, .43], [.805, .39]], aquarion: [[.515, .505], 1.3], celphin: [[.56, .675], [.85, .59], 1.1], serpentide: [[.657, .63], 1.3], mosslet: [[.56, .62], [.85, .62]], golemoss: [[.62, .69], 1.5], gaialith: [[.575, .72], 1.4], noctyst: [[.59, .555], [.79, .555], 1.4], "vivix-flora": [[.575, .595], [.77, .59]], sylphox: [[.74, .59], 1.3], zephyroo: [[.685, .475], 1.2], zephyrael: [[.67, .50], 1.6], puffri: [[.61, .41], [.90, .37]], airi: [[.68, .505], 1.2], skyri: [[.745, .37], 1.4], halotus: [[.60, .69], [.805, .675]],
};
export const quickSkins = Object.keys(EYES);
const made = new Map();
// The movie of one skin of a line, in the same shape as the hand-made ones.
export function quickMovie(id, skin = id) {
  if (!LINES[id] || !EYES[skin]) return null; const key = id + ":" + skin;
  if (!made.has(key)) {
    const spec = LINES[id], tone = PALETTE[spec.tone], end = FINISH[spec.kind], eyes = EYES[skin].filter(Array.isArray), zoom = EYES[skin].find(Number.isFinite) || 1, L = { ...tone, pieces: spec.pieces, mouth: spec.mouth, barrels: BARRELS[skin] };
    made.set(key, { ...L, words: spec.words, sound: end.sound, finish: end.finish, open: end.open, quick: skin, eyes, gaze: [eyes.reduce((n, e) => n + e[0], 0) / eyes.length, eyes.reduce((n, e) => n + e[1], 0) / eyes.length], gazeZoom: zoom,
      hero: (c, w, h, u, t, art) => heroShot(c, w, h, u, t, art, L), finisher: (c, w, h, f, t, art, foe) => end.draw(c, w, h, f, t, art, foe, L), leave: (c, w, h, k, still) => shatter(c, w, h, k, still, L.hot, L.flash) });
  }
  return made.get(key);
}
// Skins with ghosts of their own: grin, laugh, run, gather, leap, claw.
const GHOSTS = ["wispiki", "vexmaki", "malakuro"];
export const quickArt = skin => { const at = `/v2/assets/cinema/quick/${skin}/`; return { eyes: at + "eyes.webp", hero: at + "hero.webp", strike: at + "strike.webp", ...(GHOSTS.includes(skin) ? Object.fromEntries([1, 2, 3, 4, 5, 6].map(n => ["g" + n, at + "g" + n + ".webp"])) : {}) }; };
export const quickLines = Object.keys(LINES).filter(id => !GROWN_ONLY.includes(id));
