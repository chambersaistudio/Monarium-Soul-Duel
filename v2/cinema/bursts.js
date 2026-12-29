// Soul Burst movies. Each Monari has two drawn key frames (eyes and hero) and a
// finisher of its own made in code. drawBurstMovie is a pure function of time.
import { TAU, clamp01, mix, phase, smooth, easeOut, easeIn, easeOutBack, pulse, rand, limbPath, drawLimb } from "../fx/kit.js";
import { WHITE, twos, shake, fill, flat, glow, radial, streaks, embers, pin, solid, frozen, foeShape, eyesShot, callShot, title, hero, shatter, flowing } from "./shots.js";
import { sway } from "./warp.js";
import { quickArt, quickMovie } from "./quick.js";
export const CUES = Object.freeze({ eyes: .12, call: .85, voice: .92, hero: 2.15, finish: 3.28 });
const land = u => easeOut(phase(u, 0, .22));
const unitOf = (w, h) => Math.min(w, h);
// Draw a frozen picture everywhere except inside `path`, with a drawn edge.
function openings(c, w, h, still, path, edges) {
  c.save(); c.beginPath(); c.rect(-w, -h, w * 3, h * 3); path(c); c.clip("evenodd"); c.drawImage(still, 0, 0, w, h); c.restore();
  c.save(); c.lineJoin = "round"; for (const [color, width, alpha = 1] of edges) { c.globalAlpha = alpha; c.beginPath(); path(c); c.strokeStyle = color; c.lineWidth = width; c.stroke(); } c.restore();
}
function tongues(c, x, y, r, t, colors, { count = 26, reach = .7, seed = 1, lean = .16 } = {}) {
  const n = twos(t); c.save(); c.translate(x, y);
  colors.forEach((color, layer) => {
    c.fillStyle = color; const k = 1 - layer * .24; c.beginPath();
    for (let i = 0; i < count; i++) {
      const a = i / count * TAU + layer * .07 + t * .25, half = TAU / count * .62, len = r * (1 + reach * k * mix(.45, 1, rand(i + n * 7, seed + layer))), R = r * mix(.9, 1, k), tip = a + lean;
      c.moveTo(Math.cos(a - half) * R, Math.sin(a - half) * R); c.quadraticCurveTo(Math.cos(a - half * .2) * mix(R, len, .62), Math.sin(a - half * .2) * mix(R, len, .62), Math.cos(tip) * len, Math.sin(tip) * len); c.quadraticCurveTo(Math.cos(a + half * .9) * mix(R, len, .42), Math.sin(a + half * .9) * mix(R, len, .42), Math.cos(a + half) * R, Math.sin(a + half) * R); c.lineTo(0, 0);
    }
    c.fill();
  });
  c.restore();
}

/* ───────── Flarepaw · Flame Paw Barrage ───────── */
const PALMS = [0, .16, .30, .42, .52, .61, .69, .76, .82].map((at, i) => ({ at, x: [.30, .72, .34, .68, .26, .74, .46, .62, .38][i], y: [.36, .52, .66, .27, .50, .72, .22, .60, .42][i], rot: [-.35, .25, -.15, .4, -.5, .1, -.1, .35, -.3][i], flip: i % 2 === 1 }));
const flarepaw = {
  ink: "#1a0503", deep: "#5a0d04", mid: "#c7340a", hot: "#ff7a1a", rgb: "255,140,40", gaze: [.60, .585], eyes: [[.49, .585], [.707, .585]], gazeZoom: 1.06,
  words: ["FLAME PAW", "BARRAGE"], finish: 1.95, open: 1.38, flash: "#ffd9a0",
  hero(c, w, h, u, t, art) {
    const U = unitOf(w, h), wide = w > h, q = phase(u, 0, 1.13), push = mix(1, 1.10, easeOut(q)), k = land(u), [sx, sy] = shake(t, U * .02 * (1 - phase(u, 0, .4)));
    fill(c, w, h, "#ffb13d", "#a31c05", .5, .42); radial(c, w, h, w * .5, h * .42, twos(t), { color: "#fff0c0", alpha: .5, inner: .34, width: .03 });
    tongues(c, w * .52, h * .42, U * .44 * push, t, ["#7d1204", "#ff5a0e", "#ffc23c"], { reach: .85 });
    const span = (wide ? h * 1.32 : w * 1.06) * push, x = w * .47 - (1 - k) * w * .9 + sx, y = h * (wide ? .46 : .44) + (1 - k) * h * .16 + sy;
    hero(c, art.hero, .52, .52, x, y, span, this, { q, rot: mix(-.12, .02, easeOut(q)) });
    glow(c, x + (.80 - .52) * span, y + (.32 - .52) * span * art.hero.height / art.hero.width, span * mix(.14, .30, pulse(phase(u, .3, 1.1))), this.rgb, .85);
    embers(c, w, h, t, 3, ["#ffd36b", "#ff7a1a", "#ff3d0a"], { count: 60, size: 1.4 });
  },
  finisher(c, w, h, f, t, art) {
    const U = unitOf(w, h), hits = PALMS.filter(p => f >= p.at).length, last = PALMS[Math.max(0, hits - 1)], fresh = f - last.at, big = f >= .94;
    const [sx, sy] = shake(t, U * .05 * (1 - phase(fresh, 0, .12))); c.save(); c.translate(sx, sy);
    fill(c, w * 1.1, h * 1.1, "#ff9a2a", "#8d1604", .5, .5); radial(c, w, h, w * .5, h * .5, twos(t), { color: hits % 2 ? "#ffd98a" : "#6d0f03", alpha: .6, inner: .18, width: .035 });
    const palm = art.palm;
    for (const [i, p] of PALMS.entries()) {
      const age = f - p.at; if (age < 0 || age > .62) continue;
      const k = easeOutBack(phase(age, 0, .085)), size = U * (w > h ? .62 : .80) * mix(.35, 1, k) * mix(1, 1.05, phase(age, .08, .5)), x = p.x * w, y = p.y * h, fade = 1 - phase(age, .26, .5);
      if (age > .03) { c.save(); c.globalAlpha = fade; tongues(c, x, y, size * .34, t + i, ["#8f1403", "#ff5d0c", "#ffd04a"], { count: 16, reach: 1.1 * phase(age, .02, .12), seed: i }); c.restore(); }
      pin(c, palm, .55, .55, x, y, size, { rot: p.rot, flip: p.flip, alpha: fade });
      if (age < .07) { c.save(); c.globalCompositeOperation = "lighter"; pin(c, solid(palm, "#fff2c8"), .55, .55, x, y, size * 1.05, { rot: p.rot, flip: p.flip, alpha: .8 }); c.restore(); }
    }
    c.restore();
    if (big) {
      const k = phase(f, .94, 1.16), size = Math.max(w, h) * mix(.25, 1.75, easeIn(k)) * (1 + .05 * phase(f, 1.16, 1.38));
      flat(c, w, h, "#1a0503", .55 * phase(f, .94, 1.0)); tongues(c, w * .5, h * .48, size * .30, t, ["#a01a04", "#ff6a12", "#ffd860"], { reach: 1.0, count: 22 });
      pin(c, palm, .55, .58, w * .5, h * .48, size, { rot: -.12 }); glow(c, w * .5, h * .48, size * .5, "255,220,120", mix(.2, 1, phase(f, 1.1, 1.38)));
    }
  },
  leave(c, w, h, k, still, t) {
    const R = Math.hypot(w, h) * .62 * easeIn(mix(.12, 1, k)), n = twos(t), path = p => flowing(p, Array.from({ length: 30 }, (_, i) => { const a = (i + .7 * rand(i, 6)) / 30 * TAU, r = R * (.72 + .52 * rand(i, 3) + .12 * rand(i, n)); return [w * .5 + Math.cos(a) * r, h * .48 + Math.sin(a) * r]; }), true), U = unitOf(w, h);
    openings(c, w, h, still, path, [["#ff3d0a", U * .075, .55], ["#1a0503", U * .045], ["#ff8a1f", U * .024], ["#ffe9a0", U * .008]]); embers(c, w, h, t, 8, ["#ffd36b", "#ff7a1a"], { count: 50, size: 1.6 });
  },
};

/* ───────── Droplet · Water Wheel Smash ───────── */
function wheel(c, x, y, r, turn, t) {
  c.save(); c.translate(x, y); c.rotate(turn); c.lineCap = "round";
  c.fillStyle = "rgba(20,90,200,.35)"; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
  // Curling crests throw water off the rim.
  for (const [color, scale, off] of [["#0b3f9e", 1.10, 0], ["#2f8dff", 1, .05], ["#c9f2ff", .72, .10]]) {
    c.fillStyle = color; c.beginPath();
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + off, R = r * .90, l = r * (1 + .42 * scale * mix(.7, 1, rand(i, 2 + twos(t) % 3))), p = (b, m) => [Math.cos(b) * m, Math.sin(b) * m]; c.moveTo(...p(a - .30 * scale, R)); c.quadraticCurveTo(...p(a - .02, l * .98), ...p(a - .34, l)); c.quadraticCurveTo(...p(a + .16, l * 1.02), ...p(a + .26 * scale, R)); c.lineTo(0, 0); }
    c.fill();
  }
  c.fillStyle = "#1560d8"; c.beginPath(); c.arc(0, 0, r * .93, 0, TAU); c.fill();
  for (let i = 0; i < 34; i++) { const rr = r * mix(.30, .95, rand(i, 4)), a = rand(i, 5) * TAU + t * mix(1, 4, rand(i, 7)), len = mix(.5, 1.7, rand(i, 6)); c.strokeStyle = ["#0b3f9e", "#46a6ff", "#9fe2ff", "#ffffff"][i % 4]; c.lineWidth = r * mix(.012, .06, rand(i, 8)); c.globalAlpha = .9; c.beginPath(); c.arc(0, 0, rr, a, a + len); c.stroke(); }
  c.restore();
}
function drops(c, x, y, k, U, count, seed, { reach = 1, up = .5 } = {}) {
  if (k <= 0 || k >= 1) return; c.save();
  for (let i = 0; i < count; i++) { const a = rand(i, seed) * TAU, v = U * reach * mix(.3, 1.1, rand(i, seed + 1)), dx = Math.cos(a) * v * easeOut(k), dy = Math.sin(a) * v * easeOut(k) - U * up * k + U * 1.2 * k * k, s = U * mix(.006, .026, rand(i, seed + 2)) * (1 - k * .5); c.fillStyle = ["#e8fbff", "#6fc5ff", "#2f8dff"][i % 3]; c.beginPath(); c.ellipse(x + dx, y + dy, s, s * mix(1.1, 1.9, rand(i, 9)), a + 1.57, 0, TAU); c.fill(); }
  c.restore();
}
const SEA = { body: "#2f8dff", rim: "#e8fbff", light: "#ffffff", glow: "#7fd4ff", white: "#ffffff" };
const droplet = {
  ink: "#020c24", deep: "#06286b", mid: "#1560d8", hot: "#3fa7ff", rgb: "120,215,255", gaze: [.61, .575], eyes: [[.527, .575], [.69, .575]],
  words: ["WATER WHEEL", "SMASH"], finish: 1.95, open: 1.34, flash: "#d6f5ff",
  hero(c, w, h, u, t, art) {
    const U = unitOf(w, h), wide = w > h, q = phase(u, 0, 1.13), push = mix(1, 1.08, easeOut(q)), k = land(u), [sx, sy] = shake(t, U * .02 * (1 - phase(u, 0, .4)));
    fill(c, w, h, "#7fd4ff", "#052a78", .5, .40); streaks(c, w, h, t, -1.2, 21, { alpha: .55, count: 50 });
    wheel(c, w * .5, h * (wide ? .46 : .40), U * .43 * easeOutBack(phase(u, .02, .34)) * push + .01, t * 5, t);
    const span = (wide ? h * 1.02 : w * .98) * push, x = w * .52 - (1 - k) * w * .5 + sx, y = h * (wide ? .50 : .43) + (1 - k) * h * .5 + sy;
    hero(c, art.hero, .55, .5, x, y, span, this, { q, trail: [-.03, .06], rot: mix(-.22, .05, easeOut(q)) });
    drops(c, x, y + span * .2, phase(u, .05, 1.05), U, 46, 13, { reach: .75, up: .6 });
  },
  finisher(c, w, h, f, t, art, foe) {
    const U = unitOf(w, h), hit = .62, ground = h * .74, gone = phase(f, hit, hit + .5);
    fill(c, w, h, f < hit ? "#2f8dff" : "#c9f2ff", "#04215e", .5, .6); streaks(c, w, h, t, 1.25, 33, { alpha: .6, count: 60, speed: 4.5 }); if (f > hit) radial(c, w, h, w * .5, ground, twos(t), { inner: .2, alpha: .8 });
    const [sx, sy] = shake(t, U * .07 * (f > hit ? 1 - gone : .15)); c.save(); c.translate(sx, sy);
    foeShape(c, foe, w * .5, ground - U * .13 + U * .05 * phase(f, hit, hit + .1), U * .42, "#020c24", { wide: w * .7 });
    const fall = easeIn(phase(f, 0, hit)), r = U * mix(.26, .52, fall) * (1 + .25 * gone), x = w * mix(.30, .5, fall), y = mix(h * .07, ground - U * .30, fall);
    c.save(); c.globalAlpha = 1 - phase(f, hit + .12, hit + .4); wheel(c, x, y, r, t * 13, t); if (f < hit + .1) pin(c, art.hero, .52, .52, x, y, r * 1.25, { rot: t * 13 }); c.restore();
    if (f > hit) { const up = f - hit; c.save(); c.translate(w * .5, ground + U * .03); c.scale(h, h); const S = U / h;
      for (const [seed, tall, wide, thick, ink] of [[2, .66, .95, .125, { ...SEA, body: "#0f55cf" }], [6, .50, .70, .105, SEA], [9, .30, .55, .080, { ...SEA, body: "#c9f2ff", rim: "#46a6ff" }]]) for (let i = 0; i < 9; i++) { const s = (i - 4) / 4, g = easeOutBack(phase(up, .01 * i % .05, .34)), top = tall * mix(.62, 1, rand(i, seed)) * (1 - .30 * s * s), x = s * wide * S; drawLimb(c, limbPath([[s * .22 * S, .03], [x * .42, -top * .5], [x * .78, -top], [x * 1.06, -top * .86]], { grow: Math.min(1, g), amp: .006, waves: 1.3, shift: t * 9 + i, samples: 20 }), thick * mix(.7, 1.1, rand(i, seed + 1)) * S * 1.6, ink, { flecks: 0, taper: q => (1 - .72 * q) * Math.min(1, (1 - q) * 9 + .25) }); }
      c.restore(); drops(c, w * .5, ground, phase(up, 0, .85), U, 80, 23, { reach: 1.3, up: 1.1 }); }
    c.restore();
    // The sea comes up over the camera.
    const level = easeIn(phase(f, .86, 1.26)); if (level > 0) { for (const [col, lift, s] of [["#ffffff", .055, 1], ["#7fd4ff", .035, 2], ["#1c74e8", 0, 3]]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, h); for (let i = 0; i <= 24; i++) c.lineTo(w * i / 24, h * (1.06 - level * 1.25 - lift) + Math.sin(i * .9 + t * 9 + s) * U * .03 + Math.sin(i * 2.3 - t * 6) * U * .012); c.lineTo(w, h); c.fill(); } streaks(c, w, h, t, -1.5, 5, { alpha: .35 * level, count: 30, color: "#bff0ff" }); }
    if (f > hit) flat(c, w, h, WHITE, 1 - phase(f, hit, hit + .1));
  },
  leave(c, w, h, k, still, t) {
    const U = unitOf(w, h), y0 = h * mix(-.12, 1.15, smooth(k)), path = p => { p.moveTo(-w, -h); p.lineTo(-w, y0); flowing(p, Array.from({ length: 23 }, (_, i) => [w * (i - 1) / 20, y0 + Math.sin(i * .8 + t * 8) * U * .035 + (i % 3 === 1 ? .10 + rand(i, 2) * .55 : 0) * U * pulse(k)])); p.lineTo(w * 2, y0); p.lineTo(w * 2, -h); p.closePath(); };
    openings(c, w, h, still, path, [["#0b4fc0", U * .05, .7], ["#7fd4ff", U * .03], ["#ffffff", U * .013]]); drops(c, w * .5, y0, mix(.15, .9, k), U, 40, 31, { reach: .9, up: .4 });
  },
};

/* ───────── Sproutodon · Wildwood Eruption ───────── */
const VINE = { body: "#1d5a22", rim: "#0b2c12", light: "#b8f06a", glow: "#7be04a", white: "#f3ffe0" };
function leaf(c, x, y, s, a, color = "#6fce3c", vein = "#1d5a22") { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = color; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * .45, -s * .48, s, 0); c.quadraticCurveTo(s * .45, s * .48, 0, 0); c.fill(); c.strokeStyle = vein; c.lineWidth = s * .055; c.stroke(); c.beginPath(); c.moveTo(0, 0); c.lineTo(s * .82, 0); c.stroke(); c.restore(); }
function cracks(c, x, y, len, k, colors, { count = 7, spread = Math.PI, aim = Math.PI / 2, seed = 3, flat: squash = .4, thick = .05 } = {}) {
  if (k <= 0) return; c.save(); c.translate(x, y); c.scale(1, squash); c.lineJoin = "round"; c.lineCap = "round";
  for (const [color, m] of colors) for (let i = 0; i < count; i++) { const a = aim + (i / Math.max(1, count - 1) - .5) * spread, L = len * mix(.55, 1, rand(i, seed)), n = 7; let px = 0, py = 0; for (let j = 1; j <= n; j++) { if (j / n > k + .14) break; const r = L * j / n, b = a + (rand(i * 9 + j, seed + 1) - .5) * .42, x1 = Math.cos(b) * r, y1 = Math.sin(b) * r; c.strokeStyle = color; c.lineWidth = len * thick * m * (1 - (j - 1) / n) + .5; c.beginPath(); c.moveTo(px, py); c.lineTo(x1, y1); c.stroke(); px = x1; py = y1; } }
  c.restore();
}
function leafStorm(c, w, h, k, U, { count = 90, seed = 3, band = .5 } = {}) { for (let i = 0; i < count; i++) { const along = rand(i, seed), lag = (rand(i, seed + 1) - .5) * band, d = mix(-.55, 1.55, k) + lag, x = w * (d + (along - .5) * .5), y = h * (1.12 - along * 1.24) + Math.sin(i + k * 9) * U * .05; leaf(c, x, y, U * mix(.08, .26, rand(i, seed + 2)), rand(i, 5) * TAU + k * 7 * (i % 2 ? 1 : -1), ["#8fe04c", "#4fae35", "#2f8a34", "#d8f77a"][i % 4]); } }
const VINES = [[.52, -.02, .52, .20], [.20, .16, .50, .15], [.80, -.18, .46, .16], [.32, .10, .92, .10], [.68, -.12, .95, .10], [.04, .26, .60, .09], [.96, -.28, .56, .09], [.42, -.16, .74, .08], [.58, .18, .70, .08]];
const sproutodon = {
  ink: "#06180a", deep: "#0f3d1a", mid: "#2f8a34", hot: "#8fe04c", rgb: "200,255,120", gaze: [.58, .54], eyes: [[.477, .544], [.68, .53]],
  words: ["WILDWOOD", "ERUPTION"], finish: 2.0, open: 1.36, flash: "#efffcf",
  hero(c, w, h, u, t, art) {
    const U = unitOf(w, h), wide = w > h, q = phase(u, 0, 1.13), push = mix(1, 1.07, easeOut(q)), drop = easeIn(phase(u, 0, .16)), hit = phase(u, .16, .5), [sx, sy] = shake(t, U * .045 * (u > .16 ? 1 - hit : 0)), ground = h * (wide ? .80 : .60);
    fill(c, w, h, "#e6ff9d", "#1d6b2b", .5, .34); radial(c, w, h, w * .5, h * .36, 5, { color: "#fbffe0", alpha: .55, inner: .30, width: .05, count: 36 });
    c.save(); c.translate(sx, sy); c.fillStyle = "#17401d"; c.fillRect(-w * .1, ground - U * .05, w * 1.2, h); c.fillStyle = "#235a28"; c.fillRect(-w * .1, ground - U * .05, w * 1.2, U * .02);
    const span = (wide ? h * 1.10 : w * 1.05) * push, x = w * .5, y = ground + U * .05 - (1 - drop) * h * .7;
    cracks(c, w * .46, ground + U * .02, U * .80, easeOut(phase(u, .16, .5)), [["#06180a", 1.5], ["#8fe04c", 1], ["#fbffd8", .45]], { count: 9, flat: .62 });
    glow(c, w * .5, ground, U * .7 * phase(u, .16, .4), "170,255,90", .55 * (1 - phase(u, .3, 1.1) * .5));
    hero(c, art.hero, .5, .96, x, y, span, this, { q: u > .16 ? 1 : .2, trail: [0, -.06], echoes: u > .16 ? 0 : 3 });
    if (u > .16) for (let i = 0; i < 26; i++) { const k = phase(u, .16, .16 + mix(.5, 1, rand(i, 2))), a = -Math.PI * rand(i, 3), v = U * mix(.3, .95, rand(i, 4)), s = U * mix(.012, .045, rand(i, 5)); if (k >= 1) continue; c.save(); c.translate(w * mix(.2, .8, rand(i, 6)) + Math.cos(a) * v * k, ground + Math.sin(a) * v * easeOut(k) + U * 1.1 * k * k); c.rotate(i + k * 6); c.fillStyle = i % 2 ? "#2a3b22" : "#4c6b39"; c.beginPath(); c.moveTo(-s, -s * .6); c.lineTo(s * .7, -s); c.lineTo(s, s * .5); c.lineTo(-s * .4, s); c.fill(); c.restore(); }
    c.restore(); embers(c, w, h, t, 5, ["#e9ff9a", "#8fe04c"], { count: 34, size: 1.1 }); if (u > .16) flat(c, w, h, "#fbffe0", .8 * (1 - phase(u, .16, .26)));
  },
  finisher(c, w, h, f, t, art, foe) {
    const U = unitOf(w, h), H = Math.min(h, U * 1.7), ground = h * .80, burst = .24, hold = f > 1.02, [sx, sy] = shake(t, U * .05 * (f > burst ? 1 - phase(f, burst, burst + .5) : phase(f, 0, burst) * .5));
    fill(c, w, h, hold ? "#ffffff" : "#d9ff8a", hold ? "#c6f08a" : "#1a6a2c", .5, .55); if (f > burst && !hold) radial(c, w, h, w * .5, ground, twos(t), { inner: .16, alpha: .55, width: .035 });
    c.save(); c.translate(sx, sy); const lift = easeOutBack(phase(f, burst + .02, burst + .34)) * H * .30;
    c.fillStyle = hold ? "#0b2c12" : "#123a19"; c.fillRect(-w * .1, ground, w * 1.2, h * .4);
    cracks(c, w * .5, ground, U * .9, phase(f, 0, burst), [["#06180a", 1.4], ["#8fe04c", .8], ["#fbffd8", .35]], { count: 9, spread: TAU, flat: .28, seed: 6 });
    const vine = (v, i) => { const [x, bend, tall, thick] = v, at = burst + (i ? .03 + i * .035 : 0), g = easeOutBack(phase(f, at, at + .30)); if (g <= .02) return; c.save(); c.translate(w * x, ground + U * .06); c.scale(H, H); const S = w / H, sw = .02 * Math.sin(t * 4 + i), side = i % 2 ? 1 : -1, pts = limbPath([[0, .04], [bend * S * .4 + .13 * side, -tall * .36], [bend * S - .15 * side, -tall * .78], [bend * S * .7 + .06 * side + sw, -tall]], { grow: Math.min(1, g), amp: .012, waves: 2.2, shift: t * 2 + i, samples: 30 }), taper = q => (1 - q) ** .6 * .92 + .05 * (1 - q); drawLimb(c, pts, thick * .40, hold ? { ...VINE, body: "#0b2c12", light: "#0b2c12", glow: "#8fe04c" } : i > 4 ? { ...VINE, body: "#2b7a30" } : { ...VINE, body: "#3a9a37" }, { seed: i, flecks: 0, taper }); if (!hold) { c.save(); c.translate(-thick * .07, 0); c.strokeStyle = "rgba(200,255,130,.75)"; c.lineWidth = .007; c.lineCap = "round"; c.beginPath(); pts.slice(0, Math.floor(pts.length * .8)).forEach((p, j) => c[j ? "lineTo" : "moveTo"](...p)); c.stroke(); c.restore(); }
      for (let j = 3; j < pts.length - 1; j += 4) { const on = easeOutBack(phase(f, at + .10 + j * .006, at + .28 + j * .006)); if (on > 0) leaf(c, pts[j][0], pts[j][1], .085 * on * (1 - j / 60), (j % 8 < 4 ? -.5 : Math.PI + .5) + .2 * Math.sin(t * 5 + j), hold ? "#0b2c12" : ["#8fe04c", "#5cbf3a"][j % 2], "#0b2c12"); } c.restore(); };
    VINES.slice(5).forEach((v, i) => vine(v, i + 5)); vine(VINES[0], 0); vine(VINES[3], 3); vine(VINES[4], 4);
    foeShape(c, foe, w * .5, ground - U * .20 - lift, U * .44, "#06180a", { wide: w * .7, rot: .35 * phase(f, burst, burst + .4) }); vine(VINES[1], 1); vine(VINES[2], 2);
    c.restore(); if (f > burst) { flat(c, w, h, WHITE, 1 - phase(f, burst, burst + .09)); for (let i = 0; i < 40; i++) { const k = phase(f, burst, burst + mix(.5, 1.1, rand(i, 2))), a = -Math.PI * rand(i, 1), v = U * mix(.4, 1.3, rand(i, 3)); if (k > 0 && k < 1) leaf(c, w * .5 + Math.cos(a) * v * easeOut(k), ground + Math.sin(a) * v * easeOut(k) + U * .3 * k * k, U * mix(.03, .09, rand(i, 4)), i + k * 8, hold ? "#0b2c12" : ["#d8f77a", "#8fe04c", "#4fae35"][i % 3]); } }
    if (f > 1.18) leafStorm(c, w, h, mix(0, .30, phase(f, 1.18, 1.36)), U);
  },
  leave(c, w, h, k, still, t) {
    const U = unitOf(w, h), edge = w * mix(-.55, 1.55, mix(.30, 1, k)); openings(c, w, h, still, p => { p.moveTo(-w * 2, -h); p.lineTo(edge + w * .25, -h * .12); p.lineTo(edge - w * .25, h * 1.12); p.lineTo(-w * 2, h * 2); p.closePath(); }, []); leafStorm(c, w, h, mix(.30, 1, k), U, { count: 120 });
  },
};

/* ───────── Miko · Light Sword Barrage ───────── */
const GOLD = { ink: "#0b0805", rim: "#ffb52e", light: "#fff3c2" };
function ray(c, w, h, x, y, a, k, width, colors, reach = 1.2) { const R = Math.hypot(w, h) * reach, tip = mix(-1, 1, easeOut(k)); c.save(); c.translate(x, y); c.rotate(a); for (const [color, m] of colors) { c.fillStyle = color; c.beginPath(); c.moveTo(-R, 0); c.quadraticCurveTo(mix(-R, tip * R, .55), -width * m, tip * R, 0); c.quadraticCurveTo(mix(-R, tip * R, .55), width * m, -R, 0); c.fill(); } c.restore(); }
const SWINGS = [0, .11, .21, .30, .38, .45, .51, .56, .60].map((at, i) => ({ at, a: [-.5, .7, -1.2, .15, 2.2, -.85, 1.25, -.2, .95][i], dx: [0, .05, -.06, .03, .05, -.04, 0, .06, -.03][i], dy: [0, -.05, .03, .06, -.02, .02, .04, -.03, 0][i] }));
const miko = {
  ink: "#0b0805", deep: "#3a2405", mid: "#c98612", hot: "#ffc23c", rgb: "255,225,130", gaze: [.61, .675], eyes: [[.54, .675], [.68, .675]], gazeZoom: 1.1,
  words: ["LIGHT SWORD", "BARRAGE"], finish: 1.95, open: 1.40, flash: "#fff6d6",
  hero(c, w, h, u, t, art) {
    const U = unitOf(w, h), wide = w > h, q = phase(u, 0, 1.13), push = mix(1, 1.08, easeOut(q)), k = land(u), [sx, sy] = shake(t, U * .02 * (1 - phase(u, 0, .4))), cx = w * .46, cy = h * (wide ? .42 : .38);
    fill(c, w, h, "#fff1b0", "#b56a05", .5, .40); c.save(); c.translate(cx, cy); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + t * .12, b = .085 * mix(.5, 1.3, rand(i, 3)), R = Math.hypot(w, h); c.fillStyle = i % 2 ? "rgba(255,255,255,.55)" : "rgba(255,190,50,.55)"; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a - b) * R, Math.sin(a - b) * R); c.lineTo(Math.cos(a + b) * R, Math.sin(a + b) * R); c.fill(); } c.restore();
    c.save(); c.translate(cx, cy); c.strokeStyle = "#fffdf0"; for (const [r, l] of [[.40, .016], [.44, .005]]) { c.lineWidth = U * l; c.beginPath(); c.arc(0, 0, U * r * easeOutBack(phase(u, .04, .36)) * push + .01, 0, TAU); c.stroke(); } c.restore();
    const span = (wide ? h * 1.46 : w * 1.20) * push, x = w * (wide ? .44 : .45) + (1 - k) * w * .9 + sx, y = h * (wide ? .46 : .43) - (1 - k) * h * .2 + sy;
    hero(c, art.hero, .40, .5, x, y, span, this, { q, trail: [.055, -.012], rot: mix(.16, -.03, easeOut(q)) });
    const g = phase(u, .45, .85); if (g > 0 && g < 1) { const gx = x + mix(-.05, .56, g) * span, gy = y + mix(.10, .40, g) * span * art.hero.height / art.hero.width, s = U * .26 * pulse(g); c.save(); c.globalCompositeOperation = "lighter"; for (const a of [.2, .2 + Math.PI / 2]) ray(c, 1, 1, gx, gy, a, 1, s * .06, [["#fffdf0", 1]], s / 1.414); c.restore(); }
    embers(c, w, h, t, 7, ["#ffffff", "#ffe08a", "#ffc23c"], { count: 46 });
  },
  finisher(c, w, h, f, t, art, foe) {
    const U = unitOf(w, h), hold = f >= .74, n = SWINGS.filter(s => f >= s.at).length, last = SWINGS[Math.max(0, n - 1)], fresh = f - last.at, cx = w * .5, cy = h * .44;
    if (!hold) {
      const light = false; flat(c, w, h, light ? "#fff4cc" : GOLD.ink); radial(c, w, h, cx, cy, twos(t), { color: light ? "#c98612" : GOLD.rim, alpha: .55, inner: .26 });
      const [sx, sy] = shake(t, U * .06); foeShape(c, foe, cx + sx, cy + sy, U * .52, light ? GOLD.ink : "#fff3c2", { wide: w * .78 });
      SWINGS.slice(0, n).forEach((s, i) => { const age = f - s.at, k = phase(age, 0, .06), thick = U * mix(.062, .008, easeOut(phase(age, .03, .26))); ray(c, w, h, cx + s.dx * w, cy + s.dy * h, s.a, k, thick, [[GOLD.rim, 1.9], ["#fffdf0", 1]]); });
      // Miko is only ever seen at the end of a cut.
      if (fresh < .09) { const R = U * .56, side = n % 2 ? 1 : -1, x = cx + Math.cos(last.a) * R * side * (w > h ? 1.3 : .62), y = cy + Math.sin(last.a) * R * side * .8; pin(c, solid(art.hero, light ? GOLD.ink : GOLD.rim), .4, .5, x, y, U * .62, { flip: side < 0, rot: last.a * .3 }); }
      return;
    }
    const q = phase(f, .74, 1.4), cut = phase(f, 1.18, 1.26); fill(c, w, h, "#ffffff", "#ffe9a6", .5, .44); const fx = w > h ? w * .68 : cx, fy = h * (w > h ? .44 : .34); foeShape(c, foe, fx, fy, U * .50 * mix(1, 1.04, q), GOLD.ink, { wide: w * .74 });
    SWINGS.forEach(s => ray(c, w, h, fx + s.dx * w, fy + s.dy * h, s.a, 1, U * .006, [[GOLD.rim, 1.8], ["#fffdf0", .9]]));
    pin(c, solid(art.hero, GOLD.ink), .40, .5, w * (w > h ? .30 : .42) + w * .02 * q, h * (w > h ? .60 : .74), (w > h ? h * 1.05 : w * 1.12), { flip: true });
    if (cut > 0) ray(c, w, h, cx, h * .48, -.42, cut, U * .03 * (1 - phase(f, 1.26, 1.4) * .7), [[GOLD.rim, 1.8], ["#fff", 1]]);
  },
  leave(c, w, h, k, still) {
    const a = -.42, R = Math.hypot(w, h), slide = easeIn(k) * R * .75, U = unitOf(w, h);
    for (const s of [-1, 1]) { const nx = Math.sin(-a) * s, ny = Math.cos(a) * s; c.save(); c.translate(nx * slide + Math.cos(a) * s * slide * .25, ny * slide + Math.sin(a) * s * slide * .25); c.beginPath(); c.save(); c.translate(w * .5, h * .48); c.rotate(a); c.rect(-R, s < 0 ? -R : 0, R * 2, R); c.restore(); c.save(); c.clip(); c.fillStyle = "#ffe9a6"; c.fillRect(-w, -h, w * 3, h * 3); c.drawImage(still, 0, 0, w, h); c.restore(); c.translate(w * .5, h * .48); c.rotate(a); c.fillStyle = GOLD.rim; c.fillRect(-R, -U * .010, R * 2, U * .020); c.fillStyle = "#fff"; c.fillRect(-R, -U * .004, R * 2, U * .008); c.restore(); }
    flat(c, w, h, "#fff6d6", .9 * (1 - phase(k, 0, .25)));
  },
};

/* ───────── Uvee · Astral Bloom ───────── */
function space(c, w, h, t, { stars = 110, drift = .01 } = {}) {
  fill(c, w, h, "#2b1a6e", "#04030f", .5, .42, .72); glow(c, w * .24, h * .24, Math.max(w, h) * .42, "210,70,220", .30); glow(c, w * .82, h * .62, Math.max(w, h) * .46, "40,140,255", .30); glow(c, w * .5, h * .9, Math.max(w, h) * .36, "130,60,255", .30);
  for (let i = 0; i < stars; i++) { const x = (rand(i, 1) + t * drift * rand(i, 4)) % 1 * w, y = rand(i, 2) * h, s = Math.min(w, h) * mix(.0012, .0050, rand(i, 3) ** 3), tw = .45 + .55 * Math.abs(Math.sin(t * mix(1, 4, rand(i, 5)) + i)); c.globalAlpha = tw; c.fillStyle = i % 5 ? "#ffffff" : "#9fe6ff"; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); } c.globalAlpha = 1;
}
function star(c, x, y, s, color = "#fff", rot = 0) { if (s <= 0) return; c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = color; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = i % 2 ? s * .16 : s; c[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.restore(); }
function petals(c, x, y, r, turn, count, color, { rim = "#fff", fat = .46 } = {}) { if (r <= 0) return; c.save(); c.translate(x, y); c.rotate(turn); c.lineJoin = "round"; for (let i = 0; i < count; i++) { c.save(); c.rotate(i / count * TAU); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(r * .35, -r * fat, r * .85, -r * fat * .72, r, 0); c.bezierCurveTo(r * .85, r * fat * .72, r * .35, r * fat, 0, 0); c.fillStyle = color; c.fill(); c.strokeStyle = rim; c.lineWidth = r * .012; c.stroke(); c.restore(); } c.restore(); }
// Star points on the hero drawing, joined in order as a constellation.
const JOINED = [[.02, .30], [.36, .14], [.50, .05], [.62, .13], [.98, .02], [.70, .24], [.53, .32], [.75, .46], [.53, .32], [.26, .44], [.53, .32], [.44, .55], [.40, .82], [.56, .56], [.52, .80], [.40, .62], [.05, .70], [.25, .95], [.70, .80], [.98, .74]];
const uvee = {
  ink: "#04030f", deep: "#150a3d", mid: "#5a35c8", hot: "#a884ff", rgb: "190,150,255", gaze: [.60, .465], eyes: [[.4875, .467], [.72, .46]],
  words: ["ASTRAL", "BLOOM"], finish: 2.05, open: 1.42, flash: "#efe6ff",
  hero(c, w, h, u, t, art) {
    const U = unitOf(w, h), wide = w > h, q = phase(u, 0, 1.13), push = mix(.96, 1.07, easeOut(q)), here = phase(u, .30, .42), span = (wide ? h * .92 : w * .98) * push, tall = span * art.hero.height / art.hero.width, x = w * .5, y = h * (wide ? .45 : .42) + Math.sin(t * 3) * U * .01, at = ([px, py]) => [x + (px - .5) * span, y + (py - .5) * tall];
    space(c, w, h, t); if (here) glow(c, x, y, U * .85, "150,110,255", .7 * here);
    c.save(); c.translate(x, y); c.rotate(t * .25); c.strokeStyle = "rgba(210,190,255,.55)"; c.lineWidth = U * .003; for (const r of [.47, .53]) { c.beginPath(); c.arc(0, 0, U * r * easeOut(phase(u, .05, .5)) + .01, 0, TAU); c.stroke(); } for (let i = 0; i < 12; i++) star(c, Math.cos(i / 12 * TAU) * U * .5, Math.sin(i / 12 * TAU) * U * .5, U * .02 * phase(u, .1 + i * .02, .3 + i * .02), "#e8dcff"); c.restore();
    if (here > 0) { const live = sway(art.hero, t, { rigid: [.49, .34, .13, .24], amount: .010, speed: 5 }); pin(c, live, .5, .5, x, y, span, { alpha: here }); }
    const draw = phase(u, .02, .34) * JOINED.length, fade = 1 - .75 * phase(u, .5, .9); c.save(); c.globalAlpha = fade; c.globalCompositeOperation = "lighter"; c.strokeStyle = "#cfe6ff"; c.lineWidth = U * .0045; c.beginPath(); JOINED.forEach((p, i) => { if (i > draw) return; c[i ? "lineTo" : "moveTo"](...at(p)); }); c.stroke(); JOINED.forEach((p, i) => { if (i < draw) star(c, ...at(p), U * .035 * (1 + .3 * Math.sin(t * 9 + i)), "#ffffff", i); }); c.restore();
    flat(c, w, h, "#efe6ff", .85 * pulse(phase(u, .28, .46)));
  },
  finisher(c, w, h, f, t, art, foe) {
    const U = unitOf(w, h), R = Math.hypot(w, h), cx = w * .5, cy = h * .46, fall = phase(f, 0, .56), bloom = .70;
    if (f < bloom) {
      space(c, w, h, t, { stars: 60 }); glow(c, cx, cy, U * mix(.35, .75, fall), "170,120,255", .8); foeShape(c, foe, cx, cy, U * .50 * (1 - .06 * fall), "#04030f", { wide: w * .74 });
      // Every star in the sky is pulled to one point.
      c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round"; for (let i = 0; i < 120; i++) { const go = phase(fall, rand(i, 2) * .45, .55 + rand(i, 2) * .45), r = R * mix(.25, .62, rand(i, 3)) * (1 - easeIn(go)), a = rand(i, 1) * TAU + easeIn(go) * 2.4, tail = U * .22 * go * (1 - go) * 2 + U * .01; if (go >= 1) continue; const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; c.strokeStyle = ["#ffffff", "#9fe6ff", "#ff9df0", "#c4a8ff"][i % 4]; c.lineWidth = U * mix(.003, .009, rand(i, 5)); c.beginPath(); c.moveTo(x, y); c.lineTo(cx + Math.cos(a - .12) * (r + tail), cy + Math.sin(a - .12) * (r + tail)); c.stroke(); } c.restore();
      const dark = phase(f, .52, .58); if (dark) { flat(c, w, h, "#04030f", dark); star(c, cx, cy, U * .16 * (1 - .4 * phase(f, .58, .7)), "#ffffff", t * 2); } return;
    }
    const b = f - bloom, k = easeOut(phase(b, 0, .62)); fill(c, w, h, "#ffffff", "#7a4df0", .5, .46, mix(.2, .9, k)); radial(c, w, h, cx, cy, twos(t), { alpha: .7, inner: .22, color: "#ffffff" });
    for (const [i, col] of ["#4a22b8", "#7a4df0", "#ff8fe6", "#8fe6ff", "#d9c8ff", "#ffffff"].entries()) petals(c, cx, cy, U * mix(1.55, .22, i / 5) * easeOut(phase(b, i * .035, .5 + i * .05)) * (h > w ? 1.05 : 1.2), (i % 2 ? 1 : -1) * (.5 * k + b * .4) + i * .4, 8, col, { rim: i < 2 ? "#cdb8ff" : "#ffffff" });
    if (b < .4) foeShape(c, foe, cx, cy, U * .44 * (1 - phase(b, 0, .4)), "#ffffff", { wide: w * .7, rot: b * 4 }); for (let i = 0; i < 30; i++) { const a = rand(i, 1) * TAU, r = R * .6 * easeOut(phase(b, 0, .7)) * mix(.3, 1, rand(i, 2)); star(c, cx + Math.cos(a) * r, cy + Math.sin(a) * r, U * mix(.02, .06, rand(i, 3)), i % 2 ? "#fff" : "#bff0ff", i + t * 3); }
    flat(c, w, h, "#ffffff", Math.max(1 - phase(b, 0, .10), phase(f, 1.24, 1.42) * .8));
  },
  leave(c, w, h, k, still, t) {
    const U = unitOf(w, h), R = Math.hypot(w, h) * 1.25 * easeIn(mix(.15, 1, k)), path = p => { for (let i = 0; i <= 96; i++) { const a = i / 96 * TAU, r = R * (.52 + .48 * Math.abs(Math.cos(a * 4 + k * 1.2)) ** .7); p[i ? "lineTo" : "moveTo"](w * .5 + Math.cos(a) * r, h * .46 + Math.sin(a) * r); } p.closePath(); };
    openings(c, w, h, still, path, [["#7a4df0", U * .05, .6], ["#ff8fe6", U * .026], ["#ffffff", U * .012]]); embers(c, w, h, t, 9, ["#ffffff", "#c4a8ff", "#8fe6ff"], { count: 40, size: 1.2 });
  },
};

/* ───────── Umbrelet · Eclipse Rend ───────── */
const SHADOW = { body: "#0c0614", rim: "#a855f7", light: "#e2bcff", glow: "#8b3dff", white: "#fbf1ff" };
const tailShape = s => s < .45 ? mix(.5, 1, smooth(s / .45)) : (1 - ((s - .45) / .55) ** 1.9) ** .9;
const FAN = [2.95, 2.45, 2.02, 1.62, 1.22, .72], CUTS = [0, .14, .28], LINES = [[-.15, .74, 1.15, .20], [1.12, .80, -.12, .30], [-.10, .42, 1.12, .58]];
function eclipse(c, t, x, y, r, ink) {
  glow(c, x, y, r * 2.5, "150,70,250", .95); c.save(); c.translate(x, y); c.globalCompositeOperation = "lighter"; c.fillStyle = "rgba(226,188,255,.28)";
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + t * .18, l = r * mix(1.25, 2.1, rand(i, 5) * (.8 + .2 * Math.sin(t * 7 + i))), b = .035 + .03 * rand(i, 8); c.beginPath(); c.moveTo(Math.cos(a - b) * r, Math.sin(a - b) * r); c.lineTo(Math.cos(a) * l, Math.sin(a) * l); c.lineTo(Math.cos(a + b) * r, Math.sin(a + b) * r); c.fill(); }
  c.globalCompositeOperation = "source-over"; c.fillStyle = ink; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.lineWidth = r * .035; c.strokeStyle = WHITE; c.stroke(); c.restore();
}
function blade(c, w, h, line, k, color, width) {
  const [x0, y0, x1, y1] = line, ax = x0 * w, ay = y0 * h, bx = x1 * w, by = y1 * h, tip = easeOut(k), n = Math.atan2(by - ay, bx - ax) + Math.PI / 2, mx = mix(ax, bx, .5 * tip), my = mix(ay, by, .5 * tip), o = width / 2;
  c.fillStyle = color; c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(mx + Math.cos(n) * o, my + Math.sin(n) * o, mix(ax, bx, tip), mix(ay, by, tip)); c.quadraticCurveTo(mx - Math.cos(n) * o, my - Math.sin(n) * o, ax, ay); c.fill();
}
const umbrelette = {
  ink: "#07030d", deep: "#1a0833", mid: "#5b1fae", hot: "#a855f7", rgb: "190,110,255", gaze: [.644, .612], eyes: [[.484, .618], [.806, .607]],
  words: ["ECLIPSE", "REND"], finish: 1.47, open: .92, flash: "#e2bcff",
  hero(c, w, h, u, t, art) {
    const q = phase(u, 0, 1.15), wide = w > h, img = art.hero, push = mix(1, 1.07, easeOut(q)); fill(c, w, h, "#3b1178", this.ink, .5, .36);
    eclipse(c, t, w * .56, h * (wide ? .42 : .36), unitOf(w, h) * .40 * push, this.ink); streaks(c, w, h, t, -.52, 41, { alpha: .35, count: 38, color: "#e2bcff" });
    const k = land(u), [sx, sy] = shake(t, w * .014 * (1 - phase(u, 0, .4))), span = (wide ? h * 1.18 : w * .88) * push, x = w * (wide ? .46 : .55) + (1 - k) * -w * .8 + sx, y = h * (wide ? .50 : .45) + (1 - k) * h * .22 + sy;
    const grow = easeOutBack(phase(u, .10, .52)), root = [.04, .02]; c.save(); c.translate(x, y); c.scale(span, span);
    if (grow > .02) FAN.forEach((a, i) => { const len = .78 + .08 * Math.sin(i * 2.1), swing = .10 * Math.sin(t * 5 + i * 1.3), side = a > 1.57 ? 1 : -1, at = (b, r) => [root[0] + Math.cos(b) * r, root[1] - Math.sin(b) * r]; drawLimb(c, limbPath([root, at(a + .55 * side, len * .40), at(a - .28 * side + swing, len * .82), at(a + swing, len)], { grow: Math.min(1, grow), amp: .012, waves: 1.6, shift: t * 7 + i }), .135, SHADOW, { seed: i, flecks: 8, taper: tailShape }); }); c.restore();
    hero(c, img, .55, .52, x, y, span, this, { q, rot: mix(-.10, .03, easeOut(q)) });
    const g = phase(u, .55, .85); if (g > 0 && g < 1) { const s = w * .16 * pulse(g); c.save(); c.globalCompositeOperation = "lighter"; star(c, x + mix(-.10, -.52, g) * span, y + mix(-.34, .01, g) * span * .8, s, WHITE, .4); c.restore(); }
    embers(c, w, h, t, 3, ["#a855f7", "#e2bcff"]);
  },
  finisher(c, w, h, f, t, art, foe) {
    const n = CUTS.filter(at => f >= at).length, holding = f >= .44, light = holding || n % 2 === 0, U = unitOf(w, h); flat(c, w, h, light ? WHITE : this.ink); const [sx, sy] = holding ? [0, 0] : shake(t, w * .05);
    if (!holding) radial(c, w, h, w * .5, h * .46, twos(t), { color: light ? this.ink : this.hot, alpha: .85, inner: .26 });
    foeShape(c, foe, w * .5 + sx, h * .47 + sy, h * (w > h ? .72 : .5) * (holding ? mix(1, 1.05, phase(f, .44, .92)) : 1.08), light ? "#000000" : "#ffffff", { wide: w * .78 });
    LINES.slice(0, n).forEach((line, i) => { const age = f - CUTS[i], k = phase(age, 0, .07), thin = holding ? .010 : mix(.085, .016, easeOut(phase(age, .03, .3))); blade(c, w, h, line, k, this.hot, U * thin * 1.7); blade(c, w, h, line, k, WHITE, U * thin * .8); });
  },
  leave(c, w, h, k, still) { shatter(c, w, h, k, still, this.hot, this.flash); },
};

export const MOVIES = Object.freeze({ flarepaw, droplet, sproutodon, miko, uvee, umbrelette });
// Hand-made where there is one. Everyone else, and every grown stage, plays the
// movie drawn from its own battle poses (quick.js).
export const lookOf = (id, skin = id) => (skin === id && MOVIES[id]) || quickMovie(id, skin) || MOVIES[id];
export const hasMovie = id => Boolean(lookOf(id));
export const movieSound = (id, skin) => lookOf(id, skin).sound || id;
export const movieLength = (id, skin) => CUES.finish + lookOf(id, skin).finish;
// When the battle takes over again: the picture starts to open.
export const movieOpens = (id, skin) => CUES.finish + lookOf(id, skin).open;
export const movieArt = (id, bonder, skin) => ({ ...(lookOf(id, skin).quick ? quickArt(lookOf(id, skin).quick) : { eyes: `/v2/assets/cinema/${id}/eyes.webp`, hero: `/v2/assets/cinema/${id}/hero.webp` }), bonder: `/v2/assets/cinema/bonders/${bonder}.webp`, ...(id === "flarepaw" ? { palm: "/v2/assets/cinema/flarepaw/palm.webp" } : {}) });

let kept = { key: "", still: null };
export function drawBurstMovie(c, w, h, t, { id, skin = id, bonder = "player", art, foe = null, battle = null, film = null }) {
  const look = lookOf(id, skin), f = t - CUES.finish, shot = { art, look, bonder }; c.save();
  if (t < CUES.call) eyesShot(c, w, h, t, shot);
  else if (t < CUES.hero) callShot(c, w, h, t, shot, CUES.call);
  else if (film && t < film.opens) { film.draw(c, w, h); const u = t - CUES.hero; if (u < 1.25) { c.save(); c.globalAlpha *= 1 - phase(u, 1, 1.25); title(c, w, h, u - .06, look.words, look, { step: .22 }); c.restore(); } }
  else if (film) {
    const key = ["film", id, w, h, c.getTransform().a].join(); if (kept.key !== key) kept = { key, still: frozen(c, w, h, p => film.draw(p, w, h)) };
    battle?.(); look.leave(c, w, h, phase(t, film.opens, film.opens + film.leave), kept.still, t);
  }
  else if (f < 0) { look.hero(c, w, h, t - CUES.hero, t, art); title(c, w, h, t - CUES.hero - (id === "uvee" ? .40 : .06), look.words, look, { step: id === "umbrelette" ? .50 : .30 }); }
  else if (f < look.open) look.finisher(c, w, h, f, t, art, foe);
  else {
    const key = [id, skin, w, h, c.getTransform().a].join(); if (kept.key !== key) kept = { key, still: frozen(c, w, h, p => look.finisher(p, w, h, look.open - .001, CUES.finish + look.open - .001, art, foe)) };
    battle?.(); look.leave(c, w, h, phase(f, look.open, look.finish), kept.still, t);
  }
  // A single bright frame joins the shots.
  for (const at of film ? [CUES.call, CUES.hero] : [CUES.call, CUES.hero, CUES.finish]) if (t >= at) flat(c, w, h, look.flash, 1 - phase(t, at, at + .10));
  c.restore();
}
export const forgetStill = () => { kept = { key: "", still: null }; };
