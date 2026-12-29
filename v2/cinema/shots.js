// The shared shots of a Soul Burst movie: eyes in the dark, the bonder's call,
// the title, and the ways a picture can break open onto the battle behind it.
// Everything is a pure function of time and fits tall and wide screens.
import { TAU, clamp01, mix, phase, smooth, easeOut, easeIn, easeOutBack, pulse, rand } from "../fx/kit.js";
import { sway } from "./warp.js";
export const WHITE = "#fffdf8";
// Held on twos, like hand-drawn frames, for lines and shakes.
export const twos = t => Math.floor(t * 12);
export const shake = (t, amount) => { const n = twos(t * 2); return [(rand(n, 1) - .5) * amount, (rand(n, 2) - .5) * amount]; };
export const TITLE_FONT = "MonariumTitle, Anton, Impact, sans-serif";

export function fill(c, w, h, inner, outer, cx = .5, cy = .5, reach = .62) {
  const g = c.createRadialGradient(w * cx, h * cy, 0, w * cx, h * cy, Math.hypot(w, h) * reach);
  g.addColorStop(0, inner); g.addColorStop(1, outer); c.fillStyle = g; c.fillRect(0, 0, w, h);
}
export function flat(c, w, h, color, alpha = 1) { if (alpha <= 0) return; c.save(); c.globalAlpha *= clamp01(alpha); c.fillStyle = color; c.fillRect(0, 0, w, h); c.restore(); }
export function glow(c, x, y, r, rgb, alpha = 1) {
  if (r <= 0 || alpha <= 0) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${alpha})`); g.addColorStop(.4, `rgba(${rgb},${alpha * .42})`); g.addColorStop(1, `rgba(${rgb},0)`);
  c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}
export function radial(c, w, h, cx, cy, seed, { count = 90, inner = .30, color = WHITE, alpha = .8, width = .020 } = {}) {
  const R = Math.hypot(w, h);
  c.save(); c.translate(cx, cy); c.fillStyle = color; c.globalAlpha *= alpha;
  for (let i = 0; i < count; i++) {
    const a = (i + rand(i, seed)) / count * TAU, r = R * (inner + .22 * rand(i, seed + 3)), half = width * (.25 + rand(i, seed + 7)) * .5;
    c.beginPath(); c.moveTo(Math.cos(a) * r, Math.sin(a) * r); c.lineTo(Math.cos(a - half) * R, Math.sin(a - half) * R); c.lineTo(Math.cos(a + half) * R, Math.sin(a + half) * R); c.fill();
  }
  c.restore();
}
export function streaks(c, w, h, t, angle, seed, { count = 46, color = WHITE, alpha = .55, speed = 3.4, thick = .010 } = {}) {
  const R = Math.hypot(w, h);
  c.save(); c.translate(w / 2, h / 2); c.rotate(angle); c.fillStyle = color; const base = c.globalAlpha;
  for (let i = 0; i < count; i++) {
    const y = (rand(i, seed) - .5) * R, len = R * mix(.16, .55, rand(i, seed + 1)), k = (rand(i, seed + 2) + Math.abs(t) * speed * mix(.6, 1.3, rand(i, seed + 4))) % 1.6 - .3;
    const x = (k - .5) * R * 1.3 * (t < 0 ? -1 : 1), half = R * thick * mix(.12, 1, rand(i, seed + 5) ** 3);
    c.globalAlpha = base * alpha * mix(.35, 1, rand(i, seed + 6));
    c.beginPath(); c.moveTo(x - len, y); c.lineTo(x, y - half); c.lineTo(x + len * .16, y); c.lineTo(x, y + half); c.fill();
  }
  c.restore();
}
export function embers(c, w, h, t, seed, colors, { count = 40, size = 1, rise = 1 } = {}) {
  c.save(); c.globalCompositeOperation = "lighter";
  for (let i = 0; i < count; i++) {
    const life = (rand(i, seed) + t * mix(.35, .9, rand(i, seed + 1))) % 1, s = Math.min(w, h) * size * mix(.003, .011, rand(i, seed + 2)) * (1 - life);
    const x = w * rand(i, seed + 3) + Math.sin(t * 3 + i) * w * .02, y = rise > 0 ? h * (1.05 - life * 1.1) : h * (-.05 + life * 1.1);
    c.globalAlpha = .9 * (1 - life); c.fillStyle = colors[i % colors.length];
    c.save(); c.translate(x, y); c.rotate(t * 3 + i); c.fillRect(-s, -s, s * 2, s * 2); c.restore();
  }
  c.restore();
}
// Draw art with a point of the picture pinned to a point of the screen.
// `span` is the width the picture takes on the screen.
export function pin(c, img, ax, ay, x, y, span, { rot = 0, alpha = 1, flip = false, squash = 1 } = {}) {
  const height = span * img.height / img.width;
  c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.rotate(rot); if (flip) c.scale(-1, 1);
  c.drawImage(img, -ax * span, -ay * height * squash, span, height * squash); c.restore();
}
// The same drawing as one flat colour (canvas filters are missing on older iPhones).
const flats = new WeakMap();
export function solid(img, color) {
  let byColor = flats.get(img); if (!byColor) flats.set(img, byColor = new Map());
  if (!byColor.has(color)) {
    const k = Math.min(1, 900 / Math.max(img.width, img.height)), layer = document.createElement("canvas"); layer.width = Math.max(1, Math.round(img.width * k)); layer.height = Math.max(1, Math.round(img.height * k));
    const p = layer.getContext("2d"); p.drawImage(img, 0, 0, layer.width, layer.height); p.globalCompositeOperation = "source-in"; p.fillStyle = color; p.fillRect(0, 0, layer.width, layer.height); byColor.set(color, layer);
  }
  return byColor.get(color);
}
// A copy of one finished picture, at the screen's own sharpness.
export function frozen(c, w, h, draw) {
  const scale = c.getTransform().a || 1, layer = document.createElement("canvas"); layer.width = Math.round(w * scale); layer.height = Math.round(h * scale);
  const p = layer.getContext("2d"); p.scale(scale, scale); draw(p); return layer;
}
export function foeShape(c, foe, x, y, tall, color, { rot = 0, wide = 1 } = {}) {
  if (!foe) return; const span = tall * foe.width / foe.height, max = wide; pin(c, color ? solid(foe, color) : foe, .5, .5, x, y, Math.min(span, max), { rot, flip: true });
}

// 1 · Two eyes open in the dark.
export function eyesShot(c, w, h, t, { art, look }) {
  flat(c, w, h, look.ink);
  const open = easeOutBack(phase(t, .12, .36)), q = phase(t, .12, .85), img = art.eyes, wide = w > h;
  const band = h * (wide ? .30 : .125) * open; if (band <= 1) return;
  const [mx, my] = look.gaze, span = w * mix(1.18, 1.34, smooth(q)) * (wide ? .92 : 1) * (look.gazeZoom || 1), cx = w * .5, cy = h * .5, tilt = -.055;
  c.save(); c.translate(cx, cy); c.rotate(tilt); c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(0, -band * 1.7, w, 0); c.quadraticCurveTo(0, band * 1.7, -w, 0); c.rotate(-tilt); c.translate(-cx, -cy); c.clip();
  fill(c, w, h, look.mid, look.deep);
  const x0 = cx + mix(-.015, .015, q) * w; pin(c, img, mx, my, x0, cy, span);
  for (const [ex, ey] of look.eyes) glow(c, x0 + (ex - mx) * span, cy + (ey - my) * span * img.height / img.width, w * mix(.04, .20, pulse(phase(t, .30, .80))), look.rgb, .8);
  c.restore();
}
// 2 · The bonder gives the call; on a tall screen their Monari answers below.
const BONDER = {
  amari: { tall: 1.40, wide: 1.32, at: [.56, .995], y: .665, from: -1, rigid: [.70, .40, .16, .22], amount: .007 },
  player: { tall: 1.70, wide: 1.78, at: [.49, .995], y: .665, from: -1, rigid: [.64, .52, .20, .36], amount: .0035 },
  erix: { tall: 2.0, wide: 1.95, at: [.44, .995], y: .665, from: 1, rigid: [.38, .46, .10, .22], amount: .0055 },
};
export function callShot(c, w, h, t, { art, look, bonder }, from) {
  const u = t - from, q = phase(u, 0, 1.3), wide = w > h, img = art.bonder, b = BONDER[bonder] || BONDER.player, dir = b.from;
  fill(c, w, h, look.hot, look.deep, .55, .42);
  streaks(c, w, h, t * -dir, -.42, 11, { alpha: .50, count: 60 }); streaks(c, w, h, t * -dir, -.42, 29, { alpha: .75, color: look.ink, count: 34, thick: .016 });
  const enter = easeOut(phase(u, 0, .16)), [sx, sy] = shake(t, w * .010 * (1 - q)), left = .645, right = .545;
  const span = (wide ? h * b.wide : w * b.tall) * mix(1, 1.08, easeOut(q)), x = w * (wide ? .46 : .50) + dir * (1 - enter) * w * .95 + sx, y = h * (wide ? (b.at[1] > .9 ? 1.04 : .52) : b.y) + sy;
  c.save(); if (!wide) { c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w, h * right); c.lineTo(0, h * left); c.clip(); }
  pin(c, solid(img, look.ink), ...b.at, x - w * .014, y + h * .008, span, { alpha: .85 });
  pin(c, sway(img, t, { rigid: b.rigid, amount: b.amount, speed: 9 }), ...b.at, x, y, span);
  c.restore();
  if (wide) return;
  c.save(); c.beginPath(); c.moveTo(0, h * left); c.lineTo(w, h * right); c.lineTo(w, h); c.lineTo(0, h); c.clip(); flat(c, w, h, look.ink);
  const k = easeOut(phase(u, .06, .24)); streaks(c, w, h, -t, .42, 17, { alpha: .5, color: look.mid, count: 40 });
  const [mx, my] = look.gaze, aspect = art.eyes.width / art.eyes.height, wideEyes = Math.max(w * 1.34, h * .47 * aspect) * mix(1, 1.07, q), high = wideEyes / aspect;
  pin(c, art.eyes, mx - .02, my, w * (.50 + (1 - k) * .9 - .02 * q), Math.min(h * right + my * high, Math.max(h * .795, h - (1 - my) * high)), wideEyes); c.restore();
  c.strokeStyle = WHITE; c.lineWidth = w * .010; c.beginPath(); c.moveTo(0, h * left); c.lineTo(w, h * right); c.stroke(); c.strokeStyle = look.hot; c.lineWidth = w * .02; c.beginPath(); c.moveTo(0, h * (left + .02)); c.lineTo(w, h * (right + .02)); c.stroke();
}
// Title words slam in one line at a time.
export function title(c, w, h, u, lines, look, { step = .36, side = "right" } = {}) {
  const wide = w > h; if (wide) lines = [lines.join(" ")];
  c.save(); let size = Math.min(w * (wide ? .115 : .185), h * .2); c.textBaseline = "alphabetic"; c.lineJoin = "round"; c.textAlign = side;
  c.font = `italic 400 ${size}px ${TITLE_FONT}`; const widest = Math.max(...lines.map(l => c.measureText(l).width)); if (widest > w * .90) size *= w * .90 / widest; c.font = `italic 400 ${size}px ${TITLE_FONT}`;
  const x = w * (side === "right" ? .955 : .045), y0 = h * (wide ? .88 : .90) - (lines.length - 1) * size * 1.08;
  lines.forEach((line, i) => {
    const k = phase(u, i * step, i * step + .13); if (!k) return;
    const s = mix(2.6, 1, easeOut(k)); c.save(); c.translate(x, y0 + i * size * 1.08); c.rotate(-.075); c.scale(s, s); c.globalAlpha *= k;
    c.lineWidth = size * .20; c.strokeStyle = look.ink; c.strokeText(line, 0, 0); c.lineWidth = size * .075; c.strokeStyle = look.hot; c.strokeText(line, 0, 0); c.fillStyle = WHITE; c.fillText(line, 0, 0); c.restore();
  });
  c.restore();
}
// The hero drawing with coloured echoes trailing behind the direction of travel.
export function hero(c, img, ax, ay, x, y, span, look, { q = 1, trail = [-.055, .016], rot = 0, echoes = 3, flip = false } = {}) {
  for (let g = echoes; g > 0; g--) pin(c, solid(img, look.hot), ax, ay, x + g * trail[0] * span * (1 - q * .6), y + g * trail[1] * span, span, { alpha: .11 * (echoes + 1 - g), rot, flip });
  pin(c, img, ax, ay, x, y, span, { rot, flip });
}
// The finished picture breaks into shards that fall away from the battle.
export function shatter(c, w, h, k, still, color, tint) {
  const cx = w * .5, cy = h * .47, pieces = 16, R = Math.hypot(w, h);
  for (let i = 0; i < pieces; i++) for (const ring of [0, 1]) {
    const a0 = (i + .35 * rand(i, 1)) / pieces * TAU, a1 = (i + 1 + .35 * rand((i + 1) % pieces, 1)) / pieces * TAU, mid = (a0 + a1) / 2, split = R * (.20 + .12 * rand(i, 2)), split2 = R * (.20 + .12 * rand((i + 1) % pieces, 2)), speed = mix(.5, 1.1, rand(i, ring + 4));
    c.save(); c.translate(Math.cos(mid) * easeIn(k) * R * speed * .8, Math.sin(mid) * easeIn(k) * R * speed * .5 + h * .55 * k * k); const px = cx + Math.cos(mid) * split, py = cy + Math.sin(mid) * split; c.translate(px, py); c.rotate((rand(i, 9) - .5) * 2.4 * k); c.scale(1 - .4 * k, 1 - .4 * k); c.translate(-px, -py);
    c.beginPath(); if (ring) { c.moveTo(cx + Math.cos(a0) * split, cy + Math.sin(a0) * split); c.lineTo(cx + Math.cos(a0) * R, cy + Math.sin(a0) * R); c.lineTo(cx + Math.cos(a1) * R, cy + Math.sin(a1) * R); c.lineTo(cx + Math.cos(a1) * split2, cy + Math.sin(a1) * split2); } else { c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a0) * split, cy + Math.sin(a0) * split); c.lineTo(cx + Math.cos(a1) * split2, cy + Math.sin(a1) * split2); }
    c.closePath(); c.strokeStyle = color; c.lineWidth = Math.min(w, h) * .006; c.globalAlpha = 1 - easeIn(k); c.save(); c.clip(); c.drawImage(still, 0, 0, w, h); c.restore(); c.stroke(); c.restore();
  }
  flat(c, w, h, tint, 1 - phase(k, 0, .33));
}
// A closed or open line through points with every corner rounded off.
export function flowing(p, points, closed = false) {
  const n = points.length, half = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (closed) { p.moveTo(...half(points[n - 1], points[0])); for (let i = 0; i < n; i++) p.quadraticCurveTo(...points[i], ...half(points[i], points[(i + 1) % n])); p.closePath(); return; }
  p.lineTo(...points[0]); for (let i = 1; i < n - 1; i++) p.quadraticCurveTo(...points[i], ...half(points[i], points[i + 1])); p.lineTo(...points[n - 1]);
}
