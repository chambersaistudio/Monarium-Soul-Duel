// What a pattern (looks.js) does with an element's own drawing.
import { TAU, clamp01, mix, phase, smooth, easeOut, rand, diamond, ringStroke, softDisc } from "./kit.js";
import { drawQuake } from "./quake.js";
const pi = Math.PI;
// Where a shot is above its straight line, in body heights, `k` = how far along (1 = the target).
// Every path comes back to the line at the target, where the hit is.
const PATHS = {
  lob: k => .46 * Math.sin(pi * clamp01(k)),
  skip: k => .24 * Math.abs(Math.sin(2.5 * pi * clamp01(k))) * (1 - .5 * k) - .10 * Math.sin(pi * clamp01(k)),
  rain: k => 1.05 * (1 - clamp01(k)),
};
const near = (gone, back) => clamp01((gone - back) / 1.2); // a follower appears once there is room behind the first
// Copies of one shot: [forward, up, size, clear]. In the shot's own radius.
const COPIES = {
  chase: (t, g, long) => [[0, 0, 1.10, 1], [-long, .42 * Math.sin(t * 11), .60, near(g, long)], [-long * 1.62, -.34 * Math.sin(t * 11 + 1), .36, near(g, long * 1.62)]],
  helix: (t, g) => [0, pi].map(s => [-.25 * Math.cos(t * 13 + s), 1.05 * Math.sin(t * 13 + s) * clamp01(g / 3), .74, 1]),
  orbit: (t, g) => [[0, 0, .98, 1], ...[0, 1, 2].map(i => { const a = t * 9 + i * TAU / 3; return [Math.cos(a) * 1.0, Math.sin(a) * 1.75, .34, near(g, 1)]; })],
  rings: () => [[0, 0, .92, 1]],
  lob: (t, g, long) => [[0, 0, 1.12, 1], [-long * .8, .1, .46, near(g, long * .8)]],
  skip: (t, g, long) => [[0, 0, .92, 1], [-long * .7, .5, .42, near(g, long * .7)]],
  string: (t, g, long) => [0, 1, 2, 3].map(i => [-i * long * .62, .16 * Math.sin(t * 16 - i * 1.3), .82 - i * .13, i ? near(g, i * long * .62) : 1]),
  cloud: (t, g) => [[.5, 0], [-.7, 1.05], [-.5, -1.1], [-1.9, .35], [-2.3, -.7], [-3.2, .5]].map(([x, y], i) => [x + .2 * Math.sin(t * 9 + i * 2), (y + .25 * Math.sin(t * 12 + i * 1.7)) * clamp01(g / 4), .50 + .14 * rand(i, 4), i ? near(g, -x) : 1]),
  scissor: (t, g, long, k) => [1, -1].map(s => [0, s * 2.7 * Math.sin(pi * clamp01(.12 + k * .88)) * (k < 1 ? 1 : 0), .84, 1]),
  grow: (t, g, long, k) => [[0, 0, .45 + 1.10 * smooth(clamp01(k)), 1]],
  wheel: t => [0, 1, 2, 3].map(i => { const a = t * 8 + i * pi / 2; return [Math.cos(a) * 1.25, Math.sin(a) * 1.25, .56, 1]; }),
  comet: () => [[0, 0, 1.05, 1]],
  vee: (t, g, long) => [[.4, 0, .84, 1], [-long * .42, 1.35 * clamp01(g / 3), .58, near(g, .8)], [-long * .42, -1.35 * clamp01(g / 3), .58, near(g, .8)]],
  rain: (t, g, long) => [[0, 0, .84, 1], [-long * .75, 1.0, .52, near(g, long * .75)], [-long * .95, -.9, .46, near(g, long * .95)]],
  // waves
  double: (t, g) => [[0, 0, 1, 1], [-3.1, -.45, .66, near(g, 3.1)]],
  low: (t, g) => [0, 1, 2].map(i => [-i * 2.1, -.95 + .12 * Math.sin(t * 9 + i), .54 - i * .06, i ? near(g, i * 2.1) : 1]),
  split: (t, g) => [1, -1].map(s => [s * .35, s * 1.35, .56, 1]),
  riders: () => [[0, 0, .92, 1]], tower: () => [[0, .35, 1, 1]], reel: () => [[0, 0, .86, 1]],
};
// Draws a shot in its pattern. `draw(x, y, radius, path)` paints one plain shot.
export function drawPattern(c, name, { x, y, radius, path, side, time, ink, size = 0, wave, breath, big, small }, draw) {
  if (breath) return stream(c, name, { x, y, radius, path, side, time, ink, small }, draw);
  const list = COPIES[name], k = path?.k ?? 1, gone = path?.flown ?? 9; if (!list || !path) return draw(x, y, radius, path);
  const lift = PATHS[name] ? q => PATHS[name](q) * size : () => 0, step = .03, slope = PATHS[name] ? Math.atan2(-(lift(k + step) - lift(k)), step * Math.max(1, path.span || size)) : 0;
  const cx = x, cy = y - lift(k), angle = (path.angle || 0) + slope * side, cos = Math.cos(angle), sin = Math.sin(angle), long = big ? 3.5 : 2.3;
  const place = (dx, dy) => { const px = dx * radius * side, py = -dy * radius; return [cx + px * cos - py * sin, cy + px * sin + py * cos]; };
  if (name === "rings" || name === "comet") for (let i = 4; i >= 1; i--) { const back = i * 1.15 - (time * 5 % 1.15) * (name === "rings" ? 0 : 1), a = near(gone, back); if (!a) continue; c.save(); c.globalAlpha *= a * (1 - i / 5.5); const [rx, ry] = place(-back, 0); c.translate(rx, ry); c.rotate(angle); c.scale(radius, radius);
    if (name === "rings") { ringStroke(c, 0, 0, .34 + i * .10, .85 + i * .38, ink.deep || ink.dark, .24); ringStroke(c, 0, 0, .34 + i * .10, .85 + i * .38, i % 2 ? ink.light : ink.mid, .14); } else for (const s of [0, 2.1, 4.2]) diamond(c, 0, Math.sin(time * 12 + i * .9 + s) * (.7 + i * .16), 0, .42, .13, i % 2 ? ink.white || "#fff" : ink.light); c.restore(); }
  for (const [dx, dy, s, a] of list(time, gone, long, k).reverse()) { if (a <= 0) continue; const [px, py] = place(dx, dy); c.save(); c.globalAlpha *= a; if (name === "tower") { c.translate(px, py); c.scale(.80, 1.42); c.translate(-px, -py); } draw(px, py, radius * s, { ...path, angle }); c.restore(); }
  if (name === "riders") for (let i = 0; i < 3; i++) { const u = (time * 1.4 + i / 3) % 1, [px, py] = place(.9 - u * 2.6, 1.6 + .9 * Math.sin(pi * u)); c.save(); c.globalAlpha *= Math.sin(pi * u) * near(gone, 1); small(px, py, radius * .42); c.restore(); }
  if (name === "reel") for (let i = 0; i < 5; i++) { const a = time * 7 + i * TAU / 5, [px, py] = place(Math.cos(a) * 1.5 - .2, Math.sin(a) * 2.3 + .3); c.save(); c.globalAlpha *= near(gone, 1); small(px, py, radius * .36); c.restore(); }
}
// A breath always runs from the mouth to its head.
function stream(c, name, { x, y, radius, path, side, time, ink, small }, draw) {
  const angle = path?.angle || 0, gone = path?.flown ?? 6, about = (sx, sy, turn = 0, off = 0) => { c.save(); const long = gone * radius, mx = x - Math.cos(angle) * long * side, my = y - Math.sin(angle) * long * side; c.translate(mx, my); c.rotate(angle + turn); c.scale(sx, sy); c.rotate(-angle); c.translate(-mx, -my + off); draw(x, y, radius, path); c.restore(); };
  const along = (u, up) => { const long = gone * radius * (1 - u), px = -long * side, py = -up * radius; return [x + px * Math.cos(angle) - py * Math.sin(angle), y + px * Math.sin(angle) + py * Math.cos(angle)]; };
  if (name === "needle") { about(1.06, .42); const [px, py] = along(1, 0); softDisc(c, px, py, radius * 1.6, ink.light, .8); c.save(); c.translate(px, py); c.scale(radius, radius); for (let i = 0; i < 4; i++) diamond(c, 0, 0, time * 5 + i * pi / 4, 1.5 - (i % 2) * .6, .10, i % 2 ? ink.light : "#fff"); c.restore(); return; }
  if (name === "fan") { for (const s of [1, -1, 0]) about(1 - .10 * Math.abs(s), .46, s * .17 * side); return; }
  if (name === "swell") return about(1.05, 1.30 + .10 * Math.sin(time * 15));
  if (name === "pulse") return about(1, .62 + .50 * Math.abs(Math.sin(time * 13)));
  if (name === "gate") { about(1, 1.85); for (const s of [1, -1]) for (let i = 0; i < 5; i++) { const [px, py] = along(i / 4, s * (1.9 + .1 * Math.sin(time * 9 + i))); small(px, py, radius * .30 * clamp01(gone / 2)); } return; }
  if (name === "braid") { for (const s of [1, -1]) about(1, .56, 0, s * radius * .62 * Math.sin(time * 15) * clamp01(gone / 2)); }
  else about(1, name === "hoops" ? .60 : .74);
  if (name === "hoops" || name === "braid") for (let i = 0; i < 5; i++) { const u = (time * 1.5 + i / 5) % 1, [px, py] = along(u, 0), r = (.55 + 1.25 * u) * radius; c.save(); c.globalAlpha *= Math.sin(pi * clamp01(u * .9 + .08)); c.translate(px, py); c.rotate(angle + (name === "braid" ? .5 * side : 0)); ringStroke(c, 0, 0, r * .36, r, ink.deep || ink.dark, radius * .22); ringStroke(c, 0, 0, r * .36, r, i % 2 ? ink.light : "#fff", radius * .12); c.restore(); }
  if (name === "sparks") for (let i = 0; i < 7; i++) { const u = (time * 1.3 + i / 7) % 1, [px, py] = along(u, Math.sin(u * 11 - time * 6 + (i % 2) * pi) * (.6 + 1.1 * u)); c.save(); c.globalAlpha *= Math.sin(pi * u); small(px, py, radius * (.22 + .20 * u)); c.restore(); }
}
// ── The ground ──────────────────────────────────────────────────────────────
// `one(radius, t)` opens the ground once at x = 0. Units: the fighter's height, ground at 0.
export function drawGround(c, name, element, radius, t, hit, time, ink, look) {
  const one = (x, r, late = 0, sx = 1, sy = 1, y = 0) => { c.save(); c.translate(x, y); c.scale(sx, sy); drawQuake(c, element, r, t - late, hit, time + x * 7, ink, look); c.restore(); };
  if (name === "march") { one(-radius * 3.0, radius * .50, -.12, .9, .55); one(-radius * 1.7, radius * .66, -.06, .95, .75); return one(0, radius); }
  if (name === "wide") { one(-radius * .9, radius * .8, .03, 1, .62); one(radius * .9, radius * .8, .03, 1, .62); return one(0, radius * 1.15, 0, 1.15, .74); }
  if (name === "duet") { one(-radius * .62, radius * .74, 0, 1, 1.05); return one(radius * .62, radius * .74, .07, 1, .85); }
  if (name === "triple") { one(-radius * .85, radius * .52, 0, .9, .85); one(radius * .85, radius * .52, .05, .9, .85); return one(0, radius * .62, .10, .9, 1.25); }
  if (name === "pillar") { one(0, radius * 1.1, .02, 1.1, .35); return one(0, radius * .72, 0, .74, 1.62); }
  if (name === "echo") { one(0, radius * .55, -.10, .8, .55); return one(0, radius * 1.12, .03, 1.05, 1.12); }
  if (name === "crown") { for (const [x, late, s] of [[-1.25, 0, .5], [1.25, .02, .5], [-.65, .05, .72], [.65, .07, .72], [0, .10, 1]]) one(x * radius, radius * .50, late, .85, s); return; }
  if (name === "close") { const k = smooth(phase(t, hit - .20, hit + .02)); for (const s of [-1, 1]) { c.save(); c.translate(s * radius * mix(1.9, .52, k), 0); c.transform(1, 0, s * .34, 1, 0, 0); drawQuake(c, element, radius * .66, t + .03, hit, time + s, ink, look); c.restore(); } return; }
  if (name === "swirl") { const k = phase(t, hit - .22, hit + .30); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + time * 7, r = radius * (1.25 - .75 * k); one(Math.cos(a) * r, radius * .48, .02 * i, .85, .70 + .30 * (Math.sin(a) + 1) / 2, Math.sin(a) * radius * .14); } return swirl(c, radius, t, hit, time, ink); }
  if (GROUND[name]) return GROUND[name](c, { element, radius, t, hit, time, ink, look, one, up: easeOut(phase(t, hit - .04, hit + .08)), gone: 1 - phase(t, hit + .22, hit + .40), near: phase(t, hit - .28, hit), s: t - hit });
  if (name === "fall") { fall(c, element, radius, t, hit, time, ink); return one(0, radius, 0, 1.05, .58); }
  return one(0, radius);
}
const shape = (c, points, color) => { c.beginPath(); points.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fillStyle = color; c.fill(); };
const zig = (c, x0, y0, x1, y1, seed, width, color, sway = .06) => { c.beginPath(); c.moveTo(x0, y0); for (let i = 1; i < 6; i++) c.lineTo(mix(x0, x1, i / 6) + (rand(i, seed) - .5) * sway * 2, mix(y0, y1, i / 6) + (rand(i, seed + 3) - .5) * sway * 2); c.lineTo(x1, y1); c.strokeStyle = color; c.lineWidth = width; c.lineJoin = "miter"; c.lineCap = "round"; c.stroke(); };
// Ground attacks with a drawing of their own, for moves whose name promises something else than
// "it comes up out of the floor". `s` = clock after the hit, `up` 0→1 at the hit, `gone` 1→0 at the end.
const GROUND = {
  // Heavy Moon: a dark moon hangs over somebody's head, and everything under it is pushed flat.
  press(c, { radius: r, time, near, up, gone, s, one }) {
    c.save(); c.globalAlpha *= gone; const big = r * .74 * easeOut(near), cy = -1.16 + .16 * up - .05 * Math.sin(time * 5) * (1 - up);
    for (let i = 0; i < 9; i++) { const u = (time * 1.9 + i / 9) % 1, x = (i / 8 - .5) * r * 1.7, y = mix(cy + big, -.02, u); c.globalAlpha = gone * near * Math.sin(pi * u) * .85; diamond(c, x, y, pi / 2, .17, .014, i % 2 ? "#ffffff" : "#b79bff"); }
    c.globalAlpha = gone; softDisc(c, 0, cy, big * 2, "#7a55e6", .55); for (const [k, color] of [[1.14, "#2a1460"], [1.06, "#e8ddff"], [.97, "#170a35"]]) { c.fillStyle = color; c.beginPath(); c.arc(0, cy, big * k, 0, TAU); c.fill(); }
    for (const [x, y, k] of [[-.35, -.25, .24], [.30, .20, .30], [.10, -.48, .15], [-.25, .42, .14]]) { c.fillStyle = "#35206e"; c.beginPath(); c.arc(x * big, cy + y * big, k * big, 0, TAU); c.fill(); }
    for (let i = 0; i < 3; i++) { const u = clamp01(s * 2.6 - i * .22); if (s > 0 && u < 1) { c.globalAlpha = gone * (1 - u); ringStroke(c, 0, -.02, r * (.5 + 1.3 * u), r * (.5 + 1.3 * u) * .20, i % 2 ? "#ffffff" : "#a884ff", .035 * (1 - u) + .006); } }
    c.globalAlpha = gone * up; for (let i = 0; i < 7; i++) { const a = -pi + pi * (i + .5) / 7; c.strokeStyle = "#2a1f3f"; c.lineWidth = .016; c.beginPath(); c.moveTo(Math.cos(a) * r * .25, -.01); c.lineTo(Math.cos(a) * r * (.7 + .4 * rand(i)), -.01 + .035 * Math.sin(i * 3)); c.stroke(); } c.restore();
  },
  // Blackout: smoke off the floor that closes over somebody's head.
  lightsout(c, { radius: r, time, near, up, gone }) {
    c.save(); c.globalAlpha *= gone; const puffs = Array.from({ length: 26 }, (_, i) => { const k = clamp01(near * 1.4 - rand(i, 2) * .4), a = i * 2.4 + time * 2.4, d = r * mix(1.9, .55 + .3 * rand(i, 4), easeOut(k)); return [Math.cos(a) * d, -(.04 + 1.02 * rand(i, 7)) * easeOut(k) + Math.sin(a) * .05, (.11 + .10 * rand(i, 5)) * (.5 + .5 * k) * (1 + .15 * up)]; });
    for (const [grow, color, dx, dy] of [[.022, "#6a2bc9", 0, 0], [0, "#0d0518", 0, 0], [-.055, "#241040", -.02, -.03]]) { c.fillStyle = color; c.beginPath(); for (const [x, y, size] of puffs) { c.moveTo(x + dx + size + grow, y + dy); c.arc(x + dx, y + dy, Math.max(.01, size + grow), 0, TAU); } c.fill(); } c.restore();
  },
  // Scrap metal flies in from both sides and is crushed into a ball between two poles.
  magnet(c, { radius: r, time, ink, near, up, gone, s }) {
    c.save(); c.globalAlpha *= gone; const line = ink.deep || ink.dark, cy = -.40;
    for (const side of [-1, 1]) { c.save(); c.translate(side * r * mix(3.0, 1.35, easeOut(near)), cy); c.scale(side, 1); for (const [k, color] of [[.030, line], [0, side < 0 ? "#e5483f" : "#3f7be5"]]) { c.beginPath(); c.arc(.12, 0, .20 + k, -pi / 2, pi / 2); c.lineTo(-.10 - k, .20 + k); c.lineTo(-.10 - k, .09 - k); c.lineTo(.12, .09 - k); c.arc(.12, 0, .09 - k, pi / 2, -pi / 2, true); c.lineTo(-.10 - k, -.09 + k); c.lineTo(-.10 - k, -.20 - k); c.closePath(); c.fillStyle = color; c.fill(); } for (const y of [-.145, .145]) { c.fillStyle = "#eef3fa"; c.fillRect(-.10, y - .055, .075, .11); } c.restore(); }
    for (let i = 0; i < 5; i++) { const y = (i - 2) * .11 * (1 + .3 * Math.sin(time * 20 + i)); c.beginPath(); c.moveTo(-r * 1.2, cy); c.quadraticCurveTo(0, cy + y * 3.2, r * 1.2, cy); c.strokeStyle = i % 2 ? ink.light : "#ffffff"; c.lineWidth = .010; c.globalAlpha = gone * near * .8; c.stroke(); } c.globalAlpha = gone;
    for (let i = 0; i < 16; i++) { const side = i % 2 ? 1 : -1, k = easeOut(clamp01(near * 1.5 - rand(i, 2) * .5)), fly = clamp01(s / .22), a = i * 2.4, d = mix(r * 3.2, .09 + .05 * rand(i, 5), k) + .55 * easeOut(fly) * (s > 0 ? 1 : 0), x = k < 1 ? side * d : Math.cos(a) * d, y = k < 1 ? cy + (rand(i, 7) - .3) * .5 * (1 - k) : cy + Math.sin(a) * d; c.save(); c.translate(x, y); c.rotate(time * 7 + i); const q = .045 + .03 * rand(i, 9); shape(c, [[-q - .012, -q * .6 - .012], [q + .012, -q * .8 - .012], [q * .8 + .012, q * .7 + .012], [-q * .7 - .012, q + .012]], line); shape(c, [[-q, -q * .6], [q, -q * .8], [q * .8, q * .7], [-q * .7, q]], i % 3 ? ink.light : ink.mid); c.restore(); }
    if (s > 0) { softDisc(c, 0, cy, .5 * up, "#ffffff", 1 - clamp01(s / .16)); ringStroke(c, 0, cy, .75 * easeOut(clamp01(s / .22)), .75 * easeOut(clamp01(s / .22)), ink.light, .03 * (1 - clamp01(s / .22)) + .002); } c.restore();
  },
  // The floor itself: slabs lift one after another, outward from the blow, like a wave.
  heave(c, { radius: r, time, ink, near, gone, s }) {
    const line = ink.deep || ink.dark; c.save(); c.globalAlpha *= gone * (s < -.03 ? .55 * near : 1);
    for (let i = 0; i < 11; i++) { const n = i - 5, d = Math.abs(n), w = r * .56, k = clamp01((s + .03 - d * .028) / .30), lift = s > -.03 ? Math.sin(pi * k) * (.62 - d * .075) : -.02 * near, tilt = -Math.sign(n) * .34 * Math.sin(pi * k) + (n ? 0 : .06), x = n * w * .92; c.save(); c.translate(x, -Math.max(0, lift)); c.rotate(tilt); shape(c, [[-w / 2 - .014, -.055], [w / 2 + .014, -.055], [w / 2 - .01, .20 + lift * .3], [-w / 2 + .02, .16 + lift * .3]], line); shape(c, [[-w / 2, -.042], [w / 2, -.042], [w / 2 - .02, .17 + lift * .25], [-w / 2 + .03, .13 + lift * .25]], ink.dark); shape(c, [[-w / 2, -.042], [w / 2, -.042], [w / 2 - .02, .02], [-w / 2 + .02, .02]], ink.light); c.restore(); }
    if (s > 0) for (let i = 0; i < 18; i++) { const u = clamp01(s / .36), side = i % 2 ? 1 : -1, x = side * (.1 + r * 3 * u * rand(i, 2)), y = -.1 - 3.2 * u * (1 - u) * (.3 + .4 * rand(i, 4)); c.save(); c.globalAlpha *= 1 - u; diamond(c, x, y, time * 9 + i, .05, .028, i % 3 ? ink.mid : "#fff"); c.restore(); }
    c.fillStyle = line; c.fillRect(-r * 3.2, .0, r * 6.4, .012); c.restore();
  },
  // A hole in the water: rings run down into it, foam runs round it.
  whirl(c, { radius: r, time, ink, near, up, gone }) {
    const k = Math.max(near * .6, up); c.save(); c.globalAlpha *= gone; const w = r * 1.9 * k, h = .30 * k;
    for (let i = 0; i < 7; i++) { const u = i / 6; c.beginPath(); c.ellipse(0, -.06 - h * (1 - u), w * (1 - u * .86), w * .26 * (1 - u * .80), 0, 0, TAU); c.fillStyle = [ink.deep || ink.dark, ink.dark, ink.mid, ink.dark, ink.mid, ink.dark, "#04142e"][i]; c.fill(); }
    c.lineCap = "round"; for (let i = 0; i < 9; i++) { const u = (i / 9 + time * .5) % 1, a = time * (6 + 6 * u) + i * 1.7; c.beginPath(); c.ellipse(0, -.06 - h * (1 - u), w * (1 - u * .86), w * .26 * (1 - u * .80), 0, a, a + 1.9); c.strokeStyle = i % 2 ? "#ffffff" : ink.light; c.lineWidth = .030 * (1 - u * .5); c.stroke(); }
    for (let i = 0; i < 14; i++) { const a = time * 7 + i * TAU / 14, q = .032 + .018 * rand(i, 3); c.beginPath(); c.arc(Math.cos(a) * w, -.06 - h + Math.sin(a) * w * .26 - .05 * Math.abs(Math.sin(time * 9 + i * 2)), q, 0, TAU); c.fillStyle = i % 3 ? "#ffffff" : ink.light; c.fill(); } c.restore();
  },
  // A rope of water winds up round the target and pulls tight.
  coil(c, { radius: r, time, ink, near, up, gone }) {
    const k = clamp01(near * .5 + up * .5), tight = mix(1.7, .95, up); c.save(); c.globalAlpha *= gone; c.lineCap = "round";
    for (const front of [false, true]) for (const [w, color] of [[.150, ink.deep || ink.dark], [.115, ink.mid], [.045, ink.light]]) for (let i = 0; i < 44; i++) { const u = i / 44; if (u > k) break; const a = u * TAU * 3.2 - time * 3, b = a + TAU * 3.2 / 44 + .02; if (Math.sin(a) > 0 !== front) continue; const q = r * tight * (1 - .28 * u), taper = Math.min(1, u * 8, (k - u) * 9 + .2); c.beginPath(); c.moveTo(Math.cos(a) * q, -.05 - u * 1.05 + Math.sin(a) * q * .25); c.lineTo(Math.cos(b) * q, -.05 - (u + 1 / 44) * 1.05 + Math.sin(b) * q * .25); c.strokeStyle = color; c.lineWidth = w * taper; c.stroke(); }
    for (let i = 0; i < 10; i++) { const u = (time * 1.7 + rand(i)) % 1, a = i * 2.4; c.save(); c.globalAlpha *= (1 - u) * k; c.beginPath(); c.arc(Math.cos(a) * r * (tight + u * .8), -.1 - .9 * rand(i, 2) + u * u * .3, .022, 0, TAU); c.fillStyle = "#fff"; c.fill(); c.restore(); } c.restore();
  },
  // A point of light over the ground that swells into a small sun, and bursts.
  globe(c, { element, radius: r, time, ink, near, up, gone, s }) {
    const k = s < 0 ? .16 + .30 * near : .46 + .75 * easeOut(clamp01(s / .16)), q = r * k * 1.25, cy = -.46; c.save(); c.globalAlpha *= s < .10 ? 1 : 1 - clamp01((s - .10) / .22); softDisc(c, 0, cy, q * 2.2, ink.light, .8);
    for (let i = 0; i < 14; i++) { const a = i * TAU / 14 + time * 1.2, l = q * (i % 2 ? 1.55 : 1.95) * (.9 + .1 * Math.sin(time * 17 + i)); c.save(); c.translate(0, cy); c.rotate(a); shape(c, [[q * .8, -.045], [l, 0], [q * .8, .045]], i % 2 ? ink.light : ink.mid); c.restore(); }
    for (const [m, color] of [[1.08, ink.deep || ink.dark], [1, ink.mid], [.78, ink.light], [.50, "#ffffff"]]) { c.beginPath(); c.arc(0, cy, q * m, 0, TAU); c.fillStyle = color; c.fill(); }
    for (let i = 0; i < 8; i++) { const u = clamp01(s / .34), a = i * TAU / 8 + .3; if (s <= 0) { const v = (time * 1.4 + i / 8) % 1, d = r * 2.4 * (1 - v); c.save(); c.globalAlpha *= v; c.translate(Math.cos(a) * d, cy + Math.sin(a) * d * .7); symbol(c, element, .04, ink.mid, "#fff", i); c.restore(); } else { c.save(); c.globalAlpha *= 1 - u; c.translate(Math.cos(a) * (q + .5 * u), cy + Math.sin(a) * (q + .4 * u)); symbol(c, element, .06, ink.mid, "#fff", i + time * 5); c.restore(); } } c.restore();
  },
  // Crystals hang in the air and ring; every ring is a wave of sound.
  hum(c, { radius: r, time, ink, near, up, gone, s }) {
    const line = ink.deep || ink.dark; c.save(); c.globalAlpha *= gone * clamp01(near * 2); for (let i = 0; i < 4; i++) { const u = (time * 2.2 + i / 4) % 1; c.save(); c.globalAlpha *= (1 - u) * up; ringStroke(c, 0, -.45, r * 2.3 * u, r * 1.9 * u, line, .034); ringStroke(c, 0, -.45, r * 2.3 * u, r * 1.9 * u, i % 2 ? "#ffd6f4" : "#cfeaff", .020); c.restore(); }
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + time * .8, z = Math.sin(a), x = Math.cos(a) * r * 1.1 + .012 * Math.sin(time * 70 + i) * up, y = -.45 + z * .10 - .10 * near, h = (.20 + .05 * (i % 3)) * (1 + .08 * z), w = h * .34; shape(c, [[x, y - h - .02], [x + w + .016, y - h * .3], [x, y + h + .02], [x - w - .016, y - h * .3]], line); shape(c, [[x, y - h], [x, y + h], [x - w, y - h * .3]], ["#f4f9ff", "#ffe0f7", "#d8f3ff"][i % 3]); shape(c, [[x, y - h], [x + w, y - h * .3], [x, y + h]], ["#8fb0ff", "#b78cff", "#74d6ff"][i % 3]); } c.restore();
  },
  // A crackling net laid over the ground: no bolt from the sky, everything stays low and alive.
  net(c, { radius: r, time, ink, near, up, gone }) {
    const beat = Math.floor(time * 20), k = Math.max(near * .4, up), line = ink.deep || ink.dark; c.save(); c.globalAlpha *= gone; const at = (u, v) => [Math.cos(pi + u * pi) * r * 1.6 * k * Math.cos(v * .9), -.03 - Math.sin(u * pi) * .74 * k * (1 - v * .25)];
    c.save(); c.globalAlpha *= .22; c.beginPath(); c.ellipse(0, -.03, r * 1.6 * k, .74 * k, 0, pi, TAU); c.closePath(); c.fillStyle = ink.mid; c.fill(); c.restore();
    for (const [w, color] of [[.034, line], [.018, ink.light]]) { for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const [a, b] = at(i / 6, j * .55), [d, e] = at((i + 1) / 6, j * .55); zig(c, a, b, d, e, beat + i + j * 7, w, color, .035); } for (let i = 1; i < 6; i++) { const [a, b] = at(i / 6, 0); zig(c, a, b, (i / 6 - .5) * r * .7, -.02, beat + i * 3, w * .8, color, .05); } }
    for (let i = 0; i < 6; i++) { const [a, b] = at(i / 5.0, 0); softDisc(c, a, b, .09, "#ffffff", .95); } c.restore();
  },
  // Bad air: fat purple puffs with green edges that swell out of the floor and hang there.
  fumes(c, { radius: r, t, hit, time }) {
    const swell = easeOut(phase(t, hit - .16, hit + .12)), gone = 1 - phase(t, hit + .30, hit + .60); if (swell <= 0) return; c.save(); c.globalAlpha *= gone;
    softDisc(c, 0, -.30, r * 1.9 * swell, "#a9e05a", .55);
    for (const [q, color, a] of [[1.10, "#5d2a8c", .38], [1, "#9a5fcc", .42], [.62, "#d3a8f0", .45]]) for (let i = 0; i < 13; i++) { const u = i / 12 * 2 - 1, x = u * r * 1.45 * swell, y = -.10 - (.12 + .46 * (1 - u * u)) * (i % 2 ? 1 : .42) * swell - .03 * Math.sin(time * 3 + i * 2), d = r * (.36 + .12 * rand(i, 3)) * (1 - .30 * u * u) * swell * q; c.save(); c.globalAlpha *= a; c.beginPath(); c.arc(x - (1 - q) * .05, y - (1 - q) * .08, d, 0, TAU); c.fillStyle = color; c.fill(); c.restore(); }
    for (let i = 0; i < 12; i++) { const u = (time * .9 + rand(i)) % 1, d = .012 + .022 * rand(i, 5); c.save(); c.globalAlpha *= Math.sin(pi * u); c.beginPath(); c.arc((rand(i, 6) - .5) * r * 2.6, -.05 - u * .95, d, 0, TAU); c.fillStyle = "#d3f58a"; c.fill(); c.restore(); }
    c.restore();
  },
  // Drops, waits for half a breath, and goes off in a great soft cloud.
  bomb(c, { element, radius: r, t, hit, time, ink, near, s }) {
    if (s < 0) { const y = -.22 - 1.3 * (1 - clamp01(near * 1.5)) ** 2; for (const [k, color] of [[1.15, ink.deep || ink.dark], [1, ink.mid], [.55, ink.light]]) { c.beginPath(); c.arc(-.02 * (k < 1 ? 2 : 0), y - (k < 1 ? .03 : 0), .15 * k * (1 + .12 * Math.sin(time * 40) * near), 0, TAU); c.fillStyle = color; c.fill(); } for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + time * 3; diamond(c, Math.cos(a) * .19, y + Math.sin(a) * .19, a, .05, .018, ink.light); } }
    c.save(); c.scale(1.35, 1.25); drawQuake(c, element, r, t, hit, time, ink, "cloud"); c.restore();
  },
  // Two enormous plates tip up out of the floor and bite shut.
  jaws(c, { radius: r, ink, near, up, gone, s }) {
    const line = ink.deep || ink.dark, shut = s < 0 ? near * .25 : .25 + .75 * easeOut(clamp01(s / .07)); c.save(); c.globalAlpha *= gone; const jolt = s > 0 ? Math.sin(s * 160) * .012 * gone : 0; c.translate(jolt, 0);
    for (const side of [-1, 1]) { c.save(); c.translate(side * r * 1.55, .02); c.scale(side, 1); c.rotate(mix(.02, 1.00, shut)); const long = r * 1.9, w = .20; c.translate(0, 0); shape(c, [[-.02, .03], [.02, -w - .02], [-long * .5, -w - .05], [-long - .03, -w * .4], [-long + .05, .05]].map(([x, y]) => [x, y]), line); shape(c, [[0, 0], [.0, -w], [-long * .5, -w - .02], [-long, -w * .4], [-long + .06, .02]], ink.mid); shape(c, [[0, -w * .62], [0, -w], [-long * .5, -w - .02], [-long, -w * .4], [-long * .5, -w * .7]], ink.light); for (let i = 0; i < 4; i++) { const x = -long * (.22 + i * .20); shape(c, [[x - .06, .0], [x + .06, .0], [x, .13]], line); shape(c, [[x - .045, -.01], [x + .045, -.01], [x, .10]], "#fff"); } c.restore(); }
    if (s > 0) for (let i = 0; i < 12; i++) { const u = clamp01(s / .30), a = -pi * (.1 + .8 * rand(i, 2)), d = .15 + .75 * easeOut(u); c.save(); c.globalAlpha *= 1 - u; diamond(c, Math.cos(a) * d, -.45 + Math.sin(a) * d * .7 + .5 * u * u, i + s * 20, .07, .035, i % 2 ? ink.light : ink.dark); c.restore(); } c.restore();
  },
  // The ground tears open in one long crack, light in the depth, edges standing up.
  split(c, { radius: r, time, ink, near, up, gone }) {
    const line = ink.deep || ink.dark, k = Math.max(near * .35, up), xs = Array.from({ length: 13 }, (_, i) => (i / 12 - .5) * 2), wide = x => (1 - Math.abs(x) ** 1.6) * .15 * k; c.save(); c.globalAlpha *= gone;
    const edge = (sgn, m) => xs.map((x, i) => [x * r * 2.7 * (.35 + .65 * k), -.05 + (rand(i, 4) - .5) * .05 + sgn * wide(x) * m]); shape(c, [...edge(-1, 1.25), ...edge(1, 1.25).reverse()], line); shape(c, [...edge(-1, .95), ...edge(1, .95).reverse()], "#ff8a3d"); shape(c, [...edge(-1, .5), ...edge(1, .5).reverse()], "#ffe08a");
    for (let i = 1; i < 12; i++) { const x = xs[i] * r * 2.7 * (.35 + .65 * k), h = (.18 + .30 * rand(i, 6)) * up * (1 - Math.abs(xs[i]) * .45), w = r * .26, lean = (rand(i, 8) - .5) * .18, y = -.05 - wide(xs[i]); shape(c, [[x - w - .012, y + .02], [x - w * .5 + lean, y - h - .02], [x + w * .6 + lean, y - h * .8 - .015], [x + w + .012, y + .02]], line); shape(c, [[x - w, y + .01], [x - w * .5 + lean, y - h], [x + w * .1 + lean, y - h * .9], [x, y + .01]], ink.light); shape(c, [[x, y + .01], [x + w * .1 + lean, y - h * .9], [x + w * .6 + lean, y - h * .8], [x + w, y + .01]], ink.mid); }
    for (let i = 0; i < 9; i++) { const u = (time * 1.5 + rand(i)) % 1; c.save(); c.globalAlpha *= (1 - u) * up; diamond(c, (rand(i, 3) - .5) * r * 3.4, -.1 - u * .7, time * 4 + i, .035, .016, i % 2 ? "#ffd08a" : ink.light); c.restore(); } c.restore();
  },
  // A sheet of ice runs out over the floor; frost flowers open on it.
  glaze(c, { element, radius: r, time, ink, near, up, gone }) {
    const k = Math.max(near * .5, up), line = ink.deep || ink.dark; c.save(); c.globalAlpha *= gone; for (const [m, color] of [[1.06, line], [1, ink.mid], [.86, ink.light], [.5, "#ffffff"]]) { c.beginPath(); for (let i = 0; i < 22; i++) { const a = i * TAU / 22, d = r * 2.1 * k * m * (.86 + .22 * rand(i, 2)); c.lineTo(Math.cos(a) * d, -.03 + Math.sin(a) * d * .19); } c.closePath(); c.fillStyle = color; c.fill(); }
    for (let i = 0; i < 7; i++) { const x = (i - 3) * r * .52 * k, y = -.06 + (i % 2) * .03, q = (.15 + .09 * rand(i, 5)) * up * (i === 3 ? 1.5 : 1); if (q < .01) continue; c.save(); c.translate(x, y - q * .9); symbol(c, element, q * 1.14, line, line, i); symbol(c, element, q, ink.mid, "#fff", i); c.restore(); } for (let i = 0; i < 12; i++) { const u = (time * .7 + rand(i)) % 1; c.save(); c.globalAlpha *= Math.sin(pi * u) * up; diamond(c, (rand(i, 4) - .5) * r * 3.6, -u * .85, time * 3 + i, .026, .014, "#fff"); c.restore(); } c.restore();
  },
};
function swirl(c, radius, t, hit, time, ink) { const show = Math.sin(pi * phase(t, hit - .20, hit + .34)); if (show <= 0) return; c.save(); c.globalAlpha *= show; c.lineCap = "round"; for (let i = 0; i < 7; i++) { const u = i / 6, r = radius * (1.25 - .75 * u); for (const [color, w] of [[ink.dark, .030], [i % 2 ? ink.light : ink.mid, .017]]) ringStroke(c, 0, -.04 - u * .72, r, r * .24, color, w, time * 13 + i, time * 13 + i + 4.4); } c.restore(); }
function fall(c, element, radius, t, hit, time, ink) {
  for (let i = 0; i < 5; i++) { const land = hit - .06 + (i % 3) * .05, k = phase(t, land - .20, land); if (k <= 0 || k >= 1) continue; const x = (i - 2) * radius * .55, y = -1.5 * (1 - k * k), s = i === 2 ? .15 : .085; c.save(); c.globalAlpha *= clamp01(k * 5); c.translate(x - .22 * (1 - k), y); c.rotate(-1.35); softDisc(c, 0, 0, s * 1.6, ink.light, .5); symbol(c, element, s * 1.18, ink.deep || ink.dark, ink.deep || ink.dark, time * 6 + i); symbol(c, element, s, ink.mid, ink.white || "#fff", time * 6 + i); for (let n = 1; n < 4; n++) diamond(c, s * (1.1 + n * .7), 0, 0, s * .8, s * .12, n % 2 ? ink.light : "#fff"); c.restore(); }
}
// ── Blessings and wards ─────────────────────────────────────────────────────
// One small sign per element, 1 = its half height.
export function symbol(c, element, s, color, shine, turn = 0) {
  const fill = (draw, tint = color) => { c.beginPath(); draw(); c.closePath(); c.fillStyle = tint; c.fill(); }, poly = (n, r0, r1, spin = 0) => fill(() => { for (let i = 0; i < n * 2; i++) { const r = (i % 2 ? r1 : r0) * s, a = spin - pi / 2 + i * pi / n; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } });
  const dot = (x, y, r, tint = shine) => fill(() => c.arc(x * s, y * s, r * s, 0, TAU), tint);
  switch (String(element).toLowerCase()) {
    case "fire": fill(() => { c.moveTo(0, -s * 1.1); c.bezierCurveTo(s * .2, -s * .5, s * .85, -s * .1, s * .62, s * .5); c.quadraticCurveTo(s * .4, s, 0, s); c.quadraticCurveTo(-s * .7, s * .9, -s * .62, s * .2); c.quadraticCurveTo(-s * .5, -s * .1, -s * .25, -s * .2); c.quadraticCurveTo(-s * .1, -s * .7, 0, -s * 1.1); }); return dot(0, .45, .30);
    case "water": fill(() => { c.moveTo(0, -s * 1.1); c.bezierCurveTo(s * .3, -s * .4, s * .75, 0, s * .7, s * .42); c.arc(0, s * .35, s * .70, .1, pi - .1); c.bezierCurveTo(-s * .75, 0, -s * .3, -s * .4, 0, -s * 1.1); }); return dot(-.25, .30, .20);
    case "flora": c.save(); c.rotate(Math.sin(turn) * .6); fill(() => { c.moveTo(0, -s * 1.1); c.quadraticCurveTo(s * .95, -s * .1, 0, s); c.quadraticCurveTo(-s * .95, -s * .1, 0, -s * 1.1); }); c.beginPath(); c.moveTo(0, -s * .8); c.lineTo(0, s * 1.1); c.strokeStyle = shine; c.lineWidth = s * .13; c.stroke(); c.restore(); return;
    case "wind": c.lineCap = "round"; for (const [r, w] of [[.9, .30], [.45, .24]]) { c.beginPath(); c.arc(0, 0, s * r, turn, turn + 4.3); c.strokeStyle = r > .5 ? color : shine; c.lineWidth = s * w; c.stroke(); } return;
    case "thunder": return fill(() => { for (const [x, y] of [[.25, -1.1], [-.6, .15], [-.05, .15], [-.3, 1.1], [.62, -.25], [.08, -.25]]) c.lineTo(x * s, y * s); });
    case "stone": fill(() => { for (const [x, y] of [[0, -1], [.72, -.35], [.5, .85], [-.5, .85], [-.72, -.35]]) c.lineTo(x * s, y * s); }); return fill(() => { for (const [x, y] of [[0, -.8], [.1, .1], [-.55, -.25]]) c.lineTo(x * s, y * s); }, shine);
    case "steel": poly(3, .95, .92, turn * .3); return dot(0, 0, .36);
    case "light": poly(4, 1.15, .32, turn * .4); return dot(0, 0, .28);
    case "dark": return fill(() => { c.arc(0, 0, s * .95, .75, TAU - .75); c.quadraticCurveTo(-s * .25, 0, Math.cos(.75) * s * .95, Math.sin(.75) * s * .95); });
    case "cosmic": poly(5, 1, .46, turn * .5); c.beginPath(); c.ellipse(0, 0, s * 1.35, s * .42, -.4, 0, TAU); c.strokeStyle = shine; c.lineWidth = s * .13; c.stroke(); return;
    case "ice": for (let i = 0; i < 3; i++) diamond(c, 0, 0, turn * .3 + i * pi / 3, s * 1.1, s * .17, i ? color : shine); return;
    default: fill(() => c.arc(0, 0, s * .72, 0, TAU)); return dot(-.2, -.2, .30);
  }
}
function note(c, s, color) { c.fillStyle = c.strokeStyle = color; c.lineWidth = s * .22; c.lineCap = "round"; c.beginPath(); c.ellipse(-s * .3, s * .7, s * .40, s * .28, -.4, 0, TAU); c.fill(); c.beginPath(); c.moveTo(s * .05, s * .6); c.lineTo(s * .05, -s * .8); c.quadraticCurveTo(s * .7, -s * .6, s * .6, 0); c.stroke(); }
// Heals, wards and songs. Units: the caster's height, feet at 0, +x is where he looks.
export function drawBlessing(c, name, element, p, t, time) {
  const show = Math.sin(pi * clamp01(t)), line = p.deep || p.dark, white = "#fff", grow = easeOut(phase(t, .04, .45)); if (show <= 0) return;
  c.save(); c.globalAlpha *= Math.min(1, show * 1.6);
  const put = (x, y, s, i = 0, a = 1) => { if (a <= 0 || s <= 0) return; c.save(); c.globalAlpha *= clamp01(a); c.translate(x, y); symbol(c, element, s * 1.26, line, line, time * 2 + i); symbol(c, element, s, i % 2 ? p.light : p.mid, white, time * 2 + i); c.restore(); };
  const hoop = (x, y, rx, ry, w = .016, from = 0, to = TAU, color = p.light) => { ringStroke(c, x, y, rx, ry, line, w * 2, from, to); ringStroke(c, x, y, rx, ry, color, w, from, to); };
  const wide = (points, color) => { c.beginPath(); points.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fillStyle = color; c.fill(); };
  const each = (n, draw) => { for (let i = 0; i < n; i++) draw(i, (t * 1.5 + i / n) % 1); };
  switch (name) {
    case "rain": hoop(0, -1.04, .30, .07, .014); each(11, (i, u) => put((rand(i, 2) - .5) * .74 - .06 * u, -1.05 + u * 1.02, .042, i, Math.sin(pi * u) * 1.5)); each(4, (i, u) => hoop((rand(i, 6) - .5) * .6, -.02, .10 * u, .03 * u, .008)); break;
    case "rays": softDisc(c, 0, -.48, .75, p.light, .6); for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + time * .6, r = (i % 2 ? .62 : .84) * grow; c.save(); c.translate(0, -.48); c.rotate(a); c.globalAlpha *= .72; wide([[.24, -.030], [r, 0], [.24, .030]], i % 2 ? p.light : p.mid); c.restore(); } put(0, -1.12, .10, 0); break;
    case "beam": c.save(); c.globalAlpha *= .55; wide([[-.30 * grow, 0], [-.20 * grow, -1.7], [.20 * grow, -1.7], [.30 * grow, 0]], p.mid); wide([[-.18 * grow, 0], [-.12 * grow, -1.7], [.12 * grow, -1.7], [.18 * grow, 0]], white); c.restore(); hoop(0, -.02, .36 * grow, .10 * grow); each(7, (i, u) => put(.27 * Math.sin(i * 2.4), -.05 - u * 1.25, .045, i, Math.sin(pi * u))); break;
    case "gather": each(14, (i, u) => { const a = i * 2.4, r = .80 * (1 - u); put(Math.cos(a) * r, -.45 + Math.sin(a) * r * .8, .05 * (1 - u * .5), i, Math.sin(pi * u) * 1.4); }); hoop(0, -.45, .55 * (1 - (time * 1.6 % 1)), .50 * (1 - (time * 1.6 % 1)), .014); softDisc(c, 0, -.45, .30 * grow, p.light, .8); break;
    case "ripple": each(4, (i, u) => { c.save(); c.globalAlpha *= 1 - u; hoop(0, -.02, .95 * u, .21 * u, .022, 0, TAU, i % 2 ? p.mid : p.light); c.restore(); }); for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + time * .5; put(Math.cos(a) * .58 * grow, -.06 + Math.sin(a) * .13 * grow - .05 * Math.abs(Math.sin(time * 5 + i)), .055, i); } break;
    case "halo": hoop(0, -1.05, .24 * grow, .065 * grow, .026); for (let i = 0; i < 7; i++) { const a = pi + (i + .5) * pi / 7; put(Math.cos(a) * .36 * grow, -1.05 + Math.sin(a) * .20 * grow, .038 + (i === 3) * .02, i); } c.save(); c.globalAlpha *= .35; wide([[-.22, -1.04], [.22, -1.04], [.36, 0], [-.36, 0]], p.light); c.restore(); break;
    case "wings": for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const a = -.25 - i * .27, r = (.86 - i * .07) * grow; c.save(); c.translate(s * .07, -.52); c.scale(s, 1); c.rotate(a + .10 * Math.sin(time * 6)); for (const [k, color] of [[1.06, line], [1, i % 2 ? p.light : p.mid]]) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r * .6, -.12 * k, r * k, 0); c.quadraticCurveTo(r * .6, .06 * k, 0, 0); c.fillStyle = color; c.globalAlpha *= .9; c.fill(); } c.restore(); } each(6, (i, u) => put((i - 2.5) * .16, -.2 - u * .9, .03, i, 1 - u)); break;
    case "flutter": each(8, (i, u) => { const x = Math.sin(i * 2.1 + time * 1.7) * .52, y = -.12 - u * 1.0, flap = .35 + .65 * Math.abs(Math.sin(time * 14 + i)); c.save(); c.globalAlpha *= Math.sin(pi * u) * 1.4; c.translate(x, y); c.rotate(.3 * Math.sin(time * 3 + i)); for (const s of [-1, 1]) for (const [k, color] of [[1.25, line], [1, i % 2 ? p.light : p.mid]]) { c.beginPath(); c.ellipse(s * .045 * flap, -.018, .046 * flap * k, .055 * k, s * .5, 0, TAU); c.ellipse(s * .034 * flap, .045, .032 * flap * k, .038 * k, 0, 0, TAU); c.fillStyle = color; c.fill(); } c.restore(); }); break;
    // Five masks turning around whoever sits in the middle, eyes lit.
    case "masks": for (let i = 0; i < 5; i++) { const a = time * 1.5 + i * TAU / 5, near = Math.sin(a), k = easeOut(phase(t, .04 + i * .04, .24 + i * .04)); if (k <= 0) continue; c.save(); c.globalAlpha *= near < 0 ? .5 : 1; c.translate(Math.cos(a) * .62, -.46 + near * .13 + .02 * Math.sin(time * 4 + i)); c.scale(k * (.56 + .12 * near), k * (.56 + .12 * near)); for (const [g, color] of [[1.2, line], [1, "#fff3e6"]]) { c.beginPath(); c.moveTo(-.085 * g, -.06 * g); c.quadraticCurveTo(0, -.11 * g, .085 * g, -.06 * g); c.quadraticCurveTo(.08 * g, .06 * g, 0, .12 * g); c.quadraticCurveTo(-.08 * g, .06 * g, -.085 * g, -.06 * g); c.fillStyle = color; c.fill(); } c.fillStyle = "#ff1f7a"; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * .014, .004); c.lineTo(s * .064, -.036); c.lineTo(s * .057, .016); c.closePath(); c.fill(); } c.restore(); } each(8, (i, u) => put(Math.cos(i * 2.4) * .5, -.05 - u * .9, .04 * Math.sin(pi * u), i)); break;
    case "cocoon": for (let i = 0; i < 8; i++) { const u = i / 7, k = easeOut(phase(t, .05 + u * .35, .25 + u * .35)); if (k > 0) hoop(0, -.06 - u * .92, mix(.75, .33 - .08 * Math.abs(u - .45), k), .085 * k, .020, time * 5 + i, time * 5 + i + 5.2 * k, i % 2 ? p.mid : p.light); } each(5, (i, u) => put(Math.cos(i * 2.4) * .34, -.1 - .8 * rand(i, 8), .04 * Math.sin(pi * u), i)); break;
    case "spiral": for (const s of [0, pi]) for (let i = 0; i < 15; i++) { const u = i / 14, a = u * 8 - time * 7 + s, r = .42 - .16 * u; if (u < grow) put(Math.cos(a) * r, -.04 - u * 1.08 + Math.sin(a) * .05, .030 + .018 * Math.max(0, Math.sin(a)), i, .5 + .5 * Math.sin(a)); } hoop(0, -.02, .42 * grow, .11 * grow, .016, time * 6, time * 6 + 4.6); break;
    case "circle": for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + time * 2.4; put(Math.cos(a) * .50 * grow, -.44 + Math.sin(a) * .15, .085 + .02 * Math.sin(a), i, .55 + .45 * Math.sin(a) + .3); } hoop(0, -.44, .50 * grow, .15 * grow, .008); break;
    case "song": each(7, (i, u) => { c.save(); c.globalAlpha *= Math.sin(pi * u) * 1.4; c.translate(.16 + u * .52 * (i % 2 ? 1 : -.9) + .05 * Math.sin(time * 5 + i), -.62 - u * .55); c.rotate(.25 * Math.sin(time * 4 + i)); note(c, .070, line); c.translate(-.004, -.004); note(c, .056, i % 2 ? p.light : p.mid); c.restore(); }); each(3, (i, u) => { c.save(); c.globalAlpha *= 1 - u; hoop(.10, -.62, .75 * u, .62 * u, .016, -1.1, 1.1); c.restore(); }); each(4, (i, u) => put(Math.cos(i * 1.9) * .4, -.1 - u * .4, .036, i, Math.sin(pi * u))); break;
    case "dome": c.save(); c.globalAlpha *= .30; c.beginPath(); c.ellipse(0, -.02, .56 * grow, 1.12 * grow, 0, pi, TAU); c.closePath(); c.fillStyle = p.mid; c.fill(); c.restore(); hoop(0, -.02, .56 * grow, 1.12 * grow, .020, pi, TAU); for (const k of [.33, .72]) hoop(0, -.02, .56 * k * grow, 1.12 * grow, .007, pi, TAU); hoop(0, -.02, .56 * grow, .10 * grow, .014); each(6, (i, u) => { const a = pi + u * pi; put(Math.cos(a) * .56 * grow, -.02 + Math.sin(a) * 1.12 * grow, .036, i, Math.sin(pi * u) * 1.6); }); break;
    case "bloom": for (const [n, r, color] of [[9, .74, p.dark], [8, .60, p.mid], [6, .40, p.light]]) for (let i = 0; i < n; i++) { const a = pi + (i + .5) * pi / n, k = r * grow; c.save(); c.translate(0, -.02); c.rotate(a); c.beginPath(); c.moveTo(.05, 0); c.quadraticCurveTo(k * .55, -.12 * grow, k, 0); c.quadraticCurveTo(k * .55, .12 * grow, .05, 0); c.fillStyle = color; c.globalAlpha *= .80; c.fill(); c.restore(); } each(7, (i, u) => put(Math.sin(i * 2.4) * .30, -.2 - u * .85, .040, i, Math.sin(pi * u))); break;
    case "fountain": each(12, (i, u) => { const s = i % 2 ? 1 : -1, r = .28 + .40 * rand(i, 3); put(s * r * u, -.10 - 3.6 * u * (1 - u) * (.72 + .4 * rand(i, 5)), .046, i, 1.6 * Math.sin(pi * u)); }); hoop(0, -.02, .30, .08, .016); break;
    case "sign": { const s = (.20 + .02 * Math.sin(time * 9)) * grow; softDisc(c, 0, -1.10, .42, p.light, .7); put(0, -1.10, s, 0); each(3, (i, u) => { c.save(); c.globalAlpha *= 1 - u; hoop(0, -1.10, .2 + .42 * u, .2 + .42 * u, .012); c.restore(); }); each(6, (i, u) => put(Math.sin(i * 1.7) * .28, -.92 + u * .8, .032, i, Math.sin(pi * u))); break; }
    case "panes": for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + time * 1.3, z = Math.sin(a), x = Math.cos(a) * .52 * grow, w = .105 * (.35 + .65 * Math.abs(z)), h = .34 * grow, y = -.46 + z * .06; c.save(); c.globalAlpha *= .50 + .30 * z; wide([[x - w - .012, y - h - .012], [x + w + .012, y - h - .012], [x + w + .012, y + h + .012], [x - w - .012, y + h + .012]], line); wide([[x - w, y - h], [x + w, y - h], [x + w, y + h], [x - w, y + h]], i % 2 ? p.mid : p.light); wide([[x - w, y - h * .2], [x + w, y - h * .8], [x + w, y - h * .5], [x - w, y + h * .1]], "#ffffffaa"); c.restore(); put(x, y, .055, i, .6 + .4 * z); } break;
    default: hoop(0, -.04, .36, .10, .018, time * 2, time * 2 + 5.4); each(9, (i, u) => put(Math.cos(i * 2.4) * .30, -.06 - u * .98, .055 * (1 - u * .35), i, Math.sin(pi * u) * 1.5));
  }
  c.restore();
}
