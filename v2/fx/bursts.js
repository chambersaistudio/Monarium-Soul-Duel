// The grand endings of Soul Bursts, and the way the arena goes dark for one. Nothing here is
// used by a normal move, so a Soul Burst can never be mistaken for one.
// Units: the arena's body size, ground at 0, up is negative. `s` is seconds since it hit
// (negative while the ground is still warning). Presentation only.
import { TAU, clamp01, mix, phase, smooth, easeOut as ease, rand, diamond, ringStroke, softDisc } from "./kit.js";

const easeOut = u => ease(clamp01(u));
const poly = (c, points, color) => { c.beginPath(); for (const [x, y] of points) c.lineTo(x, y); c.closePath(); c.fillStyle = color; c.fill(); };
const disc = (c, x, y, rx, ry, color) => { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, TAU); c.fillStyle = color; c.fill(); };
const fade = (c, k, draw) => { if (k <= 0) return; c.save(); c.globalAlpha *= Math.min(1, k); draw(); c.restore(); };
const at = (c, x, y, turn, draw) => { c.save(); c.translate(x, y); c.rotate(turn); draw(); c.restore(); };
const pop = u => { u = clamp01(u); const b = 1.7; return 1 + (b + 1) * (u - 1) ** 3 + b * (u - 1) ** 2; };
const bolt = (c, x0, y0, x1, y1, seed, width, color, sway = .12, n = 9) => { c.beginPath(); c.moveTo(x0, y0); for (let i = 1; i < n; i++) c.lineTo(mix(x0, x1, i / n) + (rand(i, seed) - .5) * 2 * sway, mix(y0, y1, i / n) + (rand(i, seed + 3) - .5) * sway * .5); c.lineTo(x1, y1); c.strokeStyle = color; c.lineWidth = width; c.lineJoin = "miter"; c.stroke(); };
// Broken pieces thrown up and falling back.
function debris(c, s, ink, { count = 16, reach = .9, high = 1.1, size = .06, spin = 9 } = {}) {
  for (let i = 0; i < count; i++) { const u = s / (.55 + .35 * rand(i, 3)); if (u <= 0 || u >= 1) continue; const x = (rand(i, 1) - .5) * 2 * reach * easeOut(u), y = -high * (.45 + .55 * rand(i, 2)) * 4 * u * (1 - u) * .9; at(c, x, y, spin * u * (i % 2 ? 1 : -1) + i, () => { const r = size * (.6 + .8 * rand(i, 5)); poly(c, [[-r * 1.1, 0], [-r * .2, -r], [r, -r * .3], [r * .5, r * .9]], ink.deep); poly(c, [[-r * .8, 0], [-r * .15, -r * .72], [r * .72, -r * .22], [r * .34, r * .6]], i % 2 ? ink.mid : ink.light); }); }
}
function shockRing(c, s, ink, wide = 1.15, time = .45) { const u = s / time; if (u <= 0 || u >= 1) return; const r = wide * easeOut(u); fade(c, 1 - u, () => { ringStroke(c, 0, -.01, r, r * .17, ink.white, .05 * (1 - u) + .008); ringStroke(c, 0, -.01, r * .78, r * .13, ink.mid, .07 * (1 - u) + .008); }); }
// One tall spike of rock or crystal, dark edge, two faces.
function spike(c, x, h, w, lean, ink, gem = false) {
  if (h <= .01) return; const tip = [x + lean, -h], a = [x - w, .02], b = [x + w, .02], mid = [x + w * .15 + lean * .3, .02];
  poly(c, [[a[0] - .018, .02], [x - w * .55 + lean * .45, -h * .55], [tip[0], tip[1] - .03], [x + w * .75 + lean * .5, -h * .50], [b[0] + .018, .02]], ink.deep);
  poly(c, [a, [x - w * .48 + lean * .45, -h * .55], tip, mid], gem ? "#eef9ff" : ink.light); poly(c, [mid, tip, [x + w * .66 + lean * .5, -h * .50], b], gem ? ink.mid : ink.dark === ink.deep ? ink.mid : ink.dark);
  poly(c, [[x - w * .30, -h * .12], [x - w * .18 + lean * .5, -h * .60], [tip[0], tip[1] + h * .06], [x - w * .02 + lean * .3, -h * .30]], gem ? "#ffffff" : ink.white + "88");
}
const flameTongue = (c, x, y, w, h, bend, color) => { c.beginPath(); c.moveTo(x - w, y); c.bezierCurveTo(x - w * 1.1, y - h * .4, x + bend * .4 - w * .4, y - h * .7, x + bend, y - h); c.bezierCurveTo(x + bend * .5 + w * .7, y - h * .62, x + w * 1.1, y - h * .35, x + w, y); c.closePath(); c.fillStyle = color; c.fill(); };

const GRAND = {
  // A mountain comes up where the floor was, and what it broke rains back down.
  peak(c, s, ink, time, gem = false) {
    const g = pop(s / .17), gone = phase(s, .66, .92), drop = gone * .5;
    c.save(); c.translate(0, drop); c.beginPath(); c.rect(-3, -4, 6, 4 - drop + .03); c.clip();
    for (const [x, h, w, lean] of [[-.70, .62, .13, -.20], [.72, .58, .13, .22], [-.44, 1.02, .17, -.14], [.46, .96, .17, .15], [-.17, 1.38, .20, -.05], [.19, 1.24, .19, .07], [0, 1.78, .23, .02]]) spike(c, x, h * clamp01(g * 1.05 - Math.abs(x) * .06) * (.2 + .8 * g), w, lean, ink, gem);
    for (const [x, h, w, lean] of [[-.56, .42, .12, -.10], [.02, .56, .15, .03], [.58, .40, .12, .12], [-.27, .34, .10, -.04], [.31, .36, .10, .05]]) spike(c, x, h * g, w, lean, ink, gem);
    c.restore(); debris(c, s, ink, { count: 22, reach: 1.25, high: 1.9, size: .07 }); if (gem) for (let i = 0; i < 12; i++) { const u = (time * 1.1 + rand(i)) % 1; fade(c, Math.sin(Math.PI * u) * (1 - gone), () => diamond(c, (rand(i, 2) - .5) * 1.6, -rand(i, 4) * 1.7, time + i, .07, .02, "#fff")); }
  },
  // One seed of crystal under the floor, opening like a fan as wide as the arena.
  crystal(c, s, ink, time) {
    const g = pop(s / .16), gone = phase(s, .64, .92), LOW = [ink.mid, "#b78cff", "#74d6ff"]; c.save(); c.translate(0, gone * .7); c.beginPath(); c.rect(-3, -4, 6, 4 - gone * .7 + .03); c.clip();
    for (const [n, count, long, wide] of [[0, 9, 1.75, .115], [1, 8, 1.15, .13], [2, 5, .68, .12]]) for (let i = 0; i < count; i++) { const q = count === 1 ? 0 : i / (count - 1) * 2 - 1, a = q * 1.22, l = long * (1 - .18 * Math.abs(q) + .10 * Math.sin(i * 2.7 + n)) * g; at(c, q * .14, .04, a, () => { poly(c, [[-wide - .02, 0], [-wide * 1.25 - .02, -l * .72], [0, -l - .05], [wide * 1.25 + .02, -l * .72], [wide + .02, 0]], ink.deep); poly(c, [[-wide, 0], [-wide * 1.2, -l * .72], [0, -l], [-wide * .1, 0]], ["#f4f9ff", "#ffe6f8", "#dff5ff"][(i + n) % 3]); poly(c, [[-wide * .1, 0], [0, -l], [wide * 1.2, -l * .72], [wide, 0]], LOW[(i + n) % 3]); poly(c, [[-wide * .55, -l * .1], [-wide * .62, -l * .66], [-wide * .25, -l * .74], [-wide * .2, -l * .1]], "#ffffffb8"); }); }
    c.restore(); debris(c, s, ink, { count: 18, reach: 1.5, high: 1.7, size: .055 }); for (let i = 0; i < 14; i++) { const u = (time * 1.3 + rand(i)) % 1; fade(c, Math.sin(Math.PI * u) * (1 - gone), () => at(c, (rand(i, 2) - .5) * 2.4, -rand(i, 4) * 1.6, 0, () => { diamond(c, 0, 0, 0, .10, .02, "#fff"); diamond(c, 0, 0, Math.PI / 2, .10, .02, "#fff"); })); }
  },
  ice: (c, s, ink, time) => GRAND.peak(c, s, ink, time, true),
  // A pillar of fire to the top of the sky.
  pillar(c, s, ink, time) {
    const g = easeOut(s / .16), thin = 1 - .75 * phase(s, .55, .9), tall = 2.6 * g; softDisc(c, 0, -.8, 1.3, ink.mid, .55 * thin);
    for (const [k, color] of [[1.14, ink.deep], [1, ink.mid], [.70, ink.light], [.40, "#fffbe6"]]) { const w = .44 * k * thin; c.beginPath(); c.moveTo(-w * 1.5, .02); for (let i = 0; i <= 14; i++) { const q = i / 14; c.lineTo(-w * (1 + .5 * (1 - q) ** 3 + .16 * Math.sin(q * 16 - time * 26)), -tall * q); } for (let i = 14; i >= 0; i--) { const q = i / 14; c.lineTo(w * (1 + .5 * (1 - q) ** 3 + .16 * Math.sin(q * 15 - time * 24 + 2)), -tall * q); } c.lineTo(w * 1.5, .02); c.closePath(); c.fillStyle = color; c.fill(); }
    for (const side of [-1, 1]) for (let i = 0; i < 4; i++) { const h = (.75 - i * .13) * g * thin * (1 + .18 * Math.sin(time * 21 + i * 2)), x = side * (.42 + i * .20); for (const [k, color] of [[1.12, ink.deep], [.96, ink.mid], [.62, ink.light], [.34, "#fff6c8"]]) flameTongue(c, x, .02, .13 * k, h * k, side * .14, color); }
    c.lineCap = "round"; for (let i = 0; i < 5; i++) { const u = (time * 1.7 + i / 5) % 1; fade(c, Math.sin(Math.PI * u) * thin, () => ringStroke(c, 0, -tall * u, .55 + .1 * Math.sin(i * 3), .13, i % 2 ? "#fff6c8" : ink.light, .035, time * 12 + i, time * 12 + i + 4)); }
    for (let i = 0; i < 18; i++) { const u = (time * (1 + rand(i)) + rand(i, 2)) % 1; fade(c, (1 - u) * thin, () => diamond(c, (rand(i, 4) - .5) * 1.9 * (.5 + u), -u * 2.1, i, .05, .03, i % 2 ? ink.light : ink.mid)); }
  },
  // The sea comes up through the floor and folds over.
  geyser(c, s, ink, time) {
    const g = pop(s / .20), fall = phase(s, .52, .9), tall = 1.75 * g * (1 - fall * .75); c.save(); c.beginPath(); c.rect(-3, -5, 6, 5.03); c.clip();
    for (const [k, color] of [[1.10, ink.deep], [1, ink.dark], [.80, ink.mid], [.46, ink.light], [.20, "#fff"]]) { const w = .36 * k * (1 + fall * .5); c.beginPath(); c.moveTo(-w * 1.9, .04); c.bezierCurveTo(-w * .9, -tall * .3, -w * 1.0, -tall * .7, -w * (1.15 + .15 * Math.sin(time * 17)), -tall * (.92 + .08 * k)); c.quadraticCurveTo(0, -tall * (1.10 + .06 * Math.sin(time * 14)), w * (1.15 + .15 * Math.sin(time * 15 + 1)), -tall * (.92 + .08 * k)); c.bezierCurveTo(w, -tall * .7, w * .9, -tall * .3, w * 1.9, .04); c.closePath(); c.fillStyle = color; c.fill(); }
    // two breakers curling away to both sides
    for (const side of [-1, 1]) { c.save(); c.scale(side, 1); for (const [k, color] of [[1.08, ink.deep], [1, ink.dark], [.80, ink.mid]]) { const x = .25 + .55 * easeOut(s / .35), h = .85 * k * g * (1 - fall); c.beginPath(); c.moveTo(0, .03); c.quadraticCurveTo(x * .5, -h * .5, x * .55, -h); c.quadraticCurveTo(x * .9, -h * 1.35, x * 1.35 * k, -h * .72); c.quadraticCurveTo(x * 1.0, -h * .80, x * .95, -h * .40); c.quadraticCurveTo(x * 1.0, -h * .1, x * 1.5 * k, .03); c.closePath(); c.fillStyle = color; c.fill(); } for (let i = 0; i < 5; i++) { const x = .25 + .55 * easeOut(s / .35); disc(c, x * (.62 + i * .16), -.85 * g * (1 - fall) * (1.12 - .10 * i), .05, .05, "#fff"); } c.restore(); }
    c.restore(); for (let i = 0; i < 26; i++) { const u = (s * 1.25 + rand(i) * .25) / 1.05; if (u <= 0 || u >= 1) continue; const x = (rand(i, 1) - .5) * 3 * u, y = -tall * .8 - 1.1 * u * (1 - u) * 2 * rand(i, 3) + 1.5 * u * u, r = .032 + .03 * rand(i, 5); disc(c, x, Math.min(-.02, y), r, r * 1.3, i % 2 ? ink.light : "#fff"); }
  },
  // The whole sky answers: one huge strike, then its echoes.
  bolt(c, s, ink, time) {
    const beat = Math.floor(time * 26), on = s < .13 || s > .19 && s < .30 || s > .38 && s < .47, dim = 1 - phase(s, .5, .8);
    fade(c, on ? .55 : .18 * dim, () => softDisc(c, 0, -1.2, 2.2, ink.light, .8));
    if (on) { const seed = s < .13 ? 1 : s < .30 ? 5 : 9; for (const [w, color] of [[.30, ink.dark], [.19, ink.mid], [.08, "#fff"]]) bolt(c, seed === 1 ? .15 : seed === 5 ? -.5 : .55, -4, 0, 0, seed, w, color, .22, 10); for (let i = 0; i < 4; i++) { const y = -.7 - i * .6, side = i % 2 ? 1 : -1; bolt(c, 0, y, side * (.7 + .4 * rand(i, seed)), y + .45, seed + i, .05, i % 2 ? "#fff" : ink.light, .10, 6); } }
    fade(c, dim, () => { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = .35 + .85 * easeOut(s / .35); bolt(c, Math.cos(a) * r * .35, Math.sin(a) * r * .06, Math.cos(a) * r, Math.sin(a) * r * .17 - .10 * rand(i, beat), beat + i, .035, i % 2 ? "#fff" : ink.mid, .07, 6); } const r = .42 * (1 - phase(s, 0, .6)); if (r > 0) { disc(c, 0, -.06, r * 1.4, r, ink.mid); disc(c, 0, -.06, r, r * .7, "#fff"); } }); debris(c, s, ink, { count: 14, reach: 1.1, high: 1.3, size: .045 });
  },
  // A tornado that keeps turning until the sky is empty.
  tornado(c, s, ink, time) {
    const g = easeOut(s / .22), dim = 1 - phase(s, .62, .95), n = 13; c.lineCap = "round"; softDisc(c, 0, -.9, 1.3, ink.light, .35 * dim);
    fade(c, dim, () => { for (let i = 0; i < n; i++) { const q = i / (n - 1), y = -.03 - q * 2.05 * g, r = (.16 + .74 * q ** 1.25) * g, x = Math.sin(time * 5 + q * 5) * .10 * q; for (const [w, color, off] of [[.15, ink.dark, 0], [.11, ink.mid, .1], [.045, "#fff", .5]]) ringStroke(c, x, y, r, r * .24, color, w * (.6 + .6 * q), time * (15 - q * 4) + i * .9 + off, time * (15 - q * 4) + i * .9 + off + 4.3); }
      for (let i = 0; i < 16; i++) { const a = time * 9 + i * 1.9, q = (rand(i) + time * .5) % 1, r = (.3 + .85 * q) * g; at(c, Math.cos(a) * r, -.05 - q * 2 * g + Math.sin(a) * r * .22, a, () => diamond(c, 0, 0, 0, .10, .03, i % 2 ? "#fff" : ink.light)); } });
  },
  // Light straight down from above, wide enough to stand in.
  beam(c, s, ink, time) {
    const g = easeOut(s / .10), thin = 1 - phase(s, .52, .85), w = .50 * g * thin; softDisc(c, 0, -.7, 1.7, ink.light, .6 * thin);
    for (const [k, color, a] of [[1.7, ink.light, .35], [1.12, ink.mid, .85], [.80, ink.light, 1], [.46, "#fff", 1]]) fade(c, a, () => poly(c, [[-w * k * .72, -5], [w * k * .72, -5], [w * k, 0], [w * k * .6, .06], [-w * k * .6, .06], [-w * k, 0]], color));
    fade(c, thin, () => { for (let i = 0; i < 12; i++) { const a = -Math.PI * (i + .5) / 12, long = (i % 2 ? .75 : 1.25) * g; at(c, Math.cos(a) * long * .55, Math.sin(a) * long * .55, a, () => diamond(c, 0, 0, 0, long * .5, .028, i % 2 ? "#fff" : ink.mid)); } for (let i = 0; i < 4; i++) { const u = (time * 1.4 + i / 4) % 1; fade(c, 1 - u, () => ringStroke(c, 0, -2.4 * (1 - u), .55, .13, "#fff", .03)); } for (let i = 0; i < 14; i++) { const u = (time * .9 + rand(i)) % 1; diamond(c, (rand(i, 3) - .5) * 1.7, -u * 1.9, 0, .055 * Math.sin(Math.PI * u), .055 * Math.sin(Math.PI * u) * .4, "#fff"); diamond(c, (rand(i, 3) - .5) * 1.7, -u * 1.9, Math.PI / 2, .055 * Math.sin(Math.PI * u), .055 * Math.sin(Math.PI * u) * .4, "#fff"); } });
  },
  // Hands of shadow, five on each side, closing.
  claws(c, s, ink, time) {
    const g = pop(s / .16), shut = smooth(phase(s, .12, .34)), dim = 1 - phase(s, .60, .88); softDisc(c, 0, -.4, 1.4, "#0b0612", .75 * dim);
    fade(c, dim, () => { for (const side of [-1, 1]) for (let i = 0; i < 4; i++) { const x = side * (.98 - i * .22) * (1 - shut * .28), h = (1.5 - Math.abs(i - 1.3) * .22) * g, over = side * -(.38 + .42 * shut); for (const [k, color] of [[1.16, ink.mid], [.90, "#0b0612"]]) { const w = .12 * k; c.beginPath(); c.moveTo(x - w, .03); c.quadraticCurveTo(x - w * 1.1 + side * .18, -h * .62, x + over, -h * k * .98); c.quadraticCurveTo(x + w * 1.1 + side * .22, -h * .50, x + w, .03); c.closePath(); c.fillStyle = color; c.fill(); } }
      if (shut > .6) for (let i = 0; i < 3; i++) { const u = phase(s, .30 + i * .05, .56 + i * .05), a = -.7 + i * .7; if (u > 0 && u < 1) at(c, 0, -.62, a, () => { diamond(c, 0, 0, 0, 1.05 * Math.sin(Math.PI * u), .055 * (1 - u) + .012, ink.mid); diamond(c, 0, 0, 0, .95 * Math.sin(Math.PI * u), .025 * (1 - u) + .006, "#fff"); }); }
      for (let i = 0; i < 12; i++) { const u = (time * 1.2 + rand(i)) % 1; fade(c, 1 - u, () => disc(c, (rand(i, 2) - .5) * 1.8, -u * 1.5, .05 * (1 - u), .08 * (1 - u), i % 2 ? ink.mid : "#160a24")); } });
  },
  // Everything falls in, then it all comes back out.
  hole(c, s, ink, time) {
    const open = pop(s / .20) * (1 - phase(s, .46, .58)), out = phase(s, .54, .95), y = -.78, r = .50 * open; softDisc(c, 0, y, 1.5, ink.mid, .5 * (1 - out));
    if (r > .01) { c.lineCap = "round"; for (let i = 0; i < 16; i++) { const u = 1 - (time * 1.5 + rand(i)) % 1, a = i * 2.4 + (1 - u) * 5, d = r + 1.1 * u; fade(c, 1 - u, () => at(c, Math.cos(a) * d, y + Math.sin(a) * d * .62, a + 1.7, () => diamond(c, 0, 0, 0, .13, .02, i % 2 ? "#fff" : ink.light))); } for (const [k, color, w] of [[1.75, ink.mid, .09], [1.5, ink.light, .06], [1.28, "#fff", .03]]) ringStroke(c, 0, y, r * k, r * k * .36, color, w, time * 7 * k, time * 7 * k + 5); disc(c, 0, y, r * 1.10, r * 1.10, ink.light); disc(c, 0, y, r, r, "#07040f"); ringStroke(c, 0, y + r * .1, r * 1.6, r * .32, "#fff", .035, .1, Math.PI - .1); }
    if (out > 0 && out < 1) { const d = 1.7 * easeOut(out); fade(c, 1 - out, () => { ringStroke(c, 0, y, d, d * .9, "#fff", .10 * (1 - out)); ringStroke(c, 0, y, d * .78, d * .70, ink.mid, .14 * (1 - out)); for (let i = 0; i < 18; i++) { const a = i * TAU / 18; at(c, Math.cos(a) * d, y + Math.sin(a) * d * .9, a, () => diamond(c, 0, 0, 0, .16, .035, i % 2 ? "#fff" : ink.light)); } }); }
  },
  // Roots, then a flower as big as a house.
  bloom(c, s, ink, time) {
    const g = pop(s / .18), open = pop(phase(s, .14, .40)), dim = 1 - phase(s, .66, .95), top = -1.05 * g; fade(c, dim, () => {
      c.lineCap = "round"; for (const [w, color] of [[.15, ink.deep], [.10, ink.dark === ink.deep ? ink.mid : ink.dark], [.04, ink.light]]) for (let i = 0; i < 7; i++) { const x = (i - 3) * .27, bend = Math.sin(time * 4 + i) * .04; c.beginPath(); c.moveTo(x, .03); c.bezierCurveTo(x * 1.5 + bend, -.45 * g, x * .9 - bend, -.8 * g, i === 3 ? 0 : x * 1.25, (i === 3 ? 1 : .72 - Math.abs(i - 3) * .10) * top); c.strokeStyle = color; c.lineWidth = w * (i === 3 ? 1.3 : .8); c.stroke(); }
      for (const [ring, count, long, tone] of [[0, 9, .78, ink.mid], [1, 8, .56, ink.light], [2, 6, .34, "#fff"]]) for (let i = 0; i < count; i++) { const a = i * TAU / count + ring * .35 + Math.sin(time * 2) * .05; at(c, 0, top, a, () => { const l = long * open, w = l * .27; for (const [k, color] of [[1.10, ink.deep], [1, tone]]) { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(l * .3, -w * 1.3 * k, l * .85, -w * k, l * k, 0); c.bezierCurveTo(l * .85, w * k, l * .3, w * 1.3 * k, 0, 0); c.fillStyle = color; c.fill(); } }); }
      disc(c, 0, top, .17 * open, .17 * open, ink.deep); disc(c, 0, top, .14 * open, .14 * open, "#ffe46b"); for (let i = 0; i < 20; i++) { const u = (time * .8 + rand(i)) % 1, x = (rand(i, 1) - .5) * 2.4 + Math.sin(time * 3 + i) * .1; at(c, x, -2 + u * 2, time * 3 + i, () => diamond(c, 0, 0, 0, .06, .03, i % 2 ? ink.light : ink.mid)); } });
  },
  // Swords out of the sky, a ring of them.
  blades(c, s, ink, time) {
    const dim = 1 - phase(s, .66, .92); fade(c, dim, () => { for (let i = 0; i < 9; i++) { const n = [4, 3, 5, 2, 6, 1, 7, 0, 8][i], x = (n - 4) * .25, fall = easeOut(phase(s, i * .035 - .05, i * .035 + .07)), y = mix(-3.4, 0, fall), lean = (n - 4) * .05; at(c, x, y + .06, lean, () => { diamond(c, 0, -1.6, Math.PI / 2, .9 * (1 - phase(s, .1 + i * .035, .25 + i * .035)), .02, "#fff"); poly(c, [[-.105, -.95], [.105, -.95], [.075, -.12], [0, .05], [-.075, -.12]], ink.deep); poly(c, [[-.08, -.93], [0, -.93], [0, 0], [-.055, -.13]], "#fff"); poly(c, [[0, -.93], [.08, -.93], [.055, -.13], [0, 0]], ink.mid); poly(c, [[-.19, -1.0], [.19, -1.0], [.15, -.92], [-.15, -.92]], ink.deep); poly(c, [[-.035, -1.24], [.035, -1.24], [.035, -1.0], [-.035, -1.0]], ink.dark); }); } }); debris(c, s, ink, { count: 16, reach: 1.2, high: 1.1, size: .045 });
  },
  // Pure Aura: one clean dome that knocks the air out of the arena.
  shock(c, s, ink, time) {
    const u = s / .62, d = 1.55 * easeOut(u); if (u >= 1) return; fade(c, 1 - u * u, () => { c.save(); c.beginPath(); c.rect(-4, -5, 8, 5.02); c.clip(); disc(c, 0, 0, d, d, ink.light + "44"); ringStroke(c, 0, 0, d, d, "#fff", .13 * (1 - u) + .02); ringStroke(c, 0, 0, d * .84, d * .84, ink.mid, .10 * (1 - u) + .01); c.restore(); const beam = 1 - phase(s, .05, .4); if (beam > 0) { poly(c, [[-.3 * beam, -4], [.3 * beam, -4], [.42 * beam, 0], [-.42 * beam, 0]], ink.light); poly(c, [[-.14 * beam, -4], [.14 * beam, -4], [.2 * beam, 0], [-.2 * beam, 0]], "#fff"); } for (let i = 0; i < 14; i++) { const a = -Math.PI * (i + .5) / 14; at(c, Math.cos(a) * d * .95, Math.sin(a) * d * .95, a, () => diamond(c, 0, 0, 0, .20, .025, i % 2 ? "#fff" : ink.light)); } }); debris(c, s, ink, { count: 20, reach: 1.4, high: 1.4 });
  },
  // Two cuts across everything, and then the air catches up.
  slash(c, s, ink) {
    for (const [n, a] of [[0, -.52], [1, .46], [2, -.05]]) { const u = phase(s, n * .10, n * .10 + .42); if (u <= 0 || u >= 1) continue; at(c, 0, -.72, a, () => { const long = 2.3 * easeOut(u * 1.6), w = .20 * (1 - u); c.beginPath(); c.moveTo(-long, .16); c.quadraticCurveTo(0, -.42 - w, long, .16); c.quadraticCurveTo(0, -.42 + w * 1.6, -long, .16); c.closePath(); c.fillStyle = ink.mid; c.fill(); c.beginPath(); c.moveTo(-long, .16); c.quadraticCurveTo(0, -.42 - w * .4, long, .16); c.quadraticCurveTo(0, -.42 + w * .7, -long, .16); c.closePath(); c.fillStyle = "#fff"; c.fill(); }); }
    for (let i = 0; i < 16; i++) { const u = phase(s, .1, .75); fade(c, 1 - u, () => diamond(c, (rand(i, 1) - .5) * 3 * u, -.72 + (rand(i, 2) - .5) * 1.8 * u, i, .13, .022, i % 2 ? "#fff" : ink.light)); }
  },
};
const LASTS = 1;
const SHARP = { peak: "rock", crystal: "gem", ice: "gem" };
// The grand ending, from its first warning to the last falling piece.
export function drawGrand(ctx, { look, ink, x, from, ground, unit, s, time, warn = .62 }) {
  if (s < -warn || s > LASTS || !GRAND[look]) return;
  ctx.save(); ctx.translate(x, ground); ctx.scale(unit, unit);
  const near = phase(s, -warn, 0);
  if (s < 0) {
    // The mark: this is where not to be.
    fade(ctx, .85, () => { const r = .95 * easeOut(near); disc(ctx, 0, 0, r, r * .16, ink.mid + "55"); ringStroke(ctx, 0, 0, r, r * .16, ink.light, .03, time * 3, time * 3 + 5.2); ringStroke(ctx, 0, 0, .95 * (1.6 - .6 * near), .152 * (1.6 - .6 * near), "#fff", .02); for (let i = 0; i < 9; i++) { const u = (time * 1.9 + rand(i)) % 1; fade(ctx, near * (1 - u), () => diamond(ctx, (rand(i, 1) - .5) * 1.6, -u * .8, Math.PI / 2, .10, .018, i % 2 ? "#fff" : ink.light)); } });
    // It travels: the ground breaks open on the way there, one piece after another.
    const far = (from - x) / unit; if (SHARP[look] || look === "pillar" || look === "claws") for (let i = 0; i < 6; i++) { const q = (i + 1) / 7, up = phase(near, q * .78, q * .78 + .16), down = phase(near, q * .78 + .22, q * .78 + .5), h = (.22 + .34 * q) * pop(up) * (1 - down); if (h > .01 && up > 0) { const px = far * (1 - q); if (look === "pillar") { for (const [k, color] of [[1.1, ink.deep], [.95, ink.mid], [.55, ink.light]]) flameTongue(ctx, px, .02, .10 * k, h * 1.5 * k, .05, color); } else if (look === "claws") poly(ctx, [[px - .08, .02], [px + .16, -h * 1.2], [px + .08, .02]], ink.mid); else { spike(ctx, px, h, .09, -.05 * Math.sign(far), ink, SHARP[look] === "gem"); spike(ctx, px + .11, h * .6, .06, .04, ink, SHARP[look] === "gem"); } } }
  } else {
    shockRing(ctx, s, ink, 1.6, .5); GRAND[look](ctx, s, ink, time); shockRing(ctx, s - .10, ink, 1.2, .45);
    if (s < .10) fade(ctx, 1 - s / .10, () => softDisc(ctx, 0, -.6, 2.6, "#ffffff", .9));
  }
  ctx.restore();
}
// The arena while a Soul Burst is going on: the light drops, and the one who called it glows.
export function drawSoulStage(ctx, { w, h, x, ground, size, ink, k, time }) {
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = .56 * k; const night = ctx.createLinearGradient(0, 0, 0, h); night.addColorStop(0, "#0a0818"); night.addColorStop(.62, "#140f2a"); night.addColorStop(1, "#1c1636"); ctx.fillStyle = night; ctx.fillRect(-20, -20, w + 40, h + 40); ctx.globalAlpha = 1;
  ctx.translate(x, ground); ctx.scale(size, size); fade(ctx, k, () => {
    softDisc(ctx, 0, -.38, 1.0, ink.mid, .55);
    for (let i = 0; i < 10; i++) { const a = -Math.PI * (i + .5) / 10 + Math.sin(time * .9 + i) * .06, long = 1.7 + .4 * Math.sin(time * 6 + i * 2); fade(ctx, .30, () => at(ctx, 0, -.36, a, () => poly(ctx, [[.2, -.012], [long, -.09], [long, .09], [.2, .012]], i % 2 ? ink.light : ink.mid))); }
    ctx.lineCap = "round"; for (let i = 0; i < 3; i++) { const u = (time * 1.3 + i / 3) % 1; fade(ctx, 1 - u, () => ringStroke(ctx, 0, .0, .25 + .55 * u, .05 + .09 * u, i % 2 ? "#fff" : ink.light, .022)); }
    for (let i = 0; i < 16; i++) { const u = (time * (.8 + rand(i) * .8) + rand(i, 2)) % 1; fade(ctx, Math.sin(Math.PI * u), () => diamond(ctx, (rand(i, 3) - .5) * .95, -u * 1.15, Math.PI / 2, .07 + .05 * rand(i, 4), .012, i % 2 ? "#fff" : ink.light)); }
  });
  ctx.restore();
}
export const GRAND_LOOKS = Object.keys(GRAND);
