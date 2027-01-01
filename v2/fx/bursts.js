// The grand endings of Soul Bursts, and the way the arena goes dark for one. Nothing here is
// used by a normal move, so a Soul Burst can never be mistaken for one.
// Units: the arena's body size, ground at 0, up is negative. `s` is seconds since it hit
// (negative while the ground is still warning). Presentation only.
import { petalTornado } from "./petals.js";
import { TAU, clamp01, mix, phase, smooth, easeOut as ease, rand, diamond, ringStroke, softDisc, lick } from "./kit.js";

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

// Flames that are black inside and red at the edge.
const blackTongue = (c, x, w, h, bend) => { for (const [k, color] of [[1.18, "#ff3a1c"], [1, "#0b0308"], [.52, "#3c0612"]]) lick(c, x, .02, w * k, h * (k > 1 ? 1.05 : k), bend, color, Math.sin(x * 40)); };
const GRAND = {
  // Hell opens: a wall of black fire from one side to the other, and a face in it.
  hellfire(c, s, ink, time) {
    const g = pop(s / .18), low = 1 - smooth(phase(s, .60, .95)); softDisc(c, 0, -.8, 2.0, "#a30d10", .55 * low); softDisc(c, 0, -.7, 1.2, "#050105", .8 * low); fade(c, low * 1.4, () => {
      for (let i = 0; i < 9; i++) { const n = [0, 8, 1, 7, 2, 6, 3, 5, 4][i], q = n / 4 - 1; blackTongue(c, q * 1.15, .30, (2.0 - 1.05 * Math.abs(q) - .5 * (n % 2)) * g * low * (1 + .12 * Math.sin(time * 15 + n * 2.2)), .05 + .12 * Math.sin(time * 9 + n)); }
      const face = 1.35 * pop(phase(s, .10, .28)) * low; if (face > 0) at(c, 0, -.80, 0, () => { c.scale(face, face); for (const side of [-1, 1]) { poly(c, [[side * .08, -.02], [side * .36, -.22], [side * .30, .03]], "#ff3a1c"); poly(c, [[side * .15, -.03], [side * .30, -.14], [side * .26, .0]], "#fff0a8"); poly(c, [[side * .22, -.36], [side * .52, -.86], [side * .40, -.28]], "#ff3a1c"); poly(c, [[side * .26, -.38], [side * .48, -.74], [side * .37, -.32]], "#0b0308"); } });
      for (let i = 0; i < 7; i++) { const q = i / 3 - 1; blackTongue(c, q * 1.35 + .1, .17, (.60 - .16 * Math.abs(q) - .16 * (i % 2)) * g * low * (1 + .2 * Math.sin(time * 19 + i * 3)), .08 * Math.sin(time * 11 + i)); }
      for (let i = 0; i < 24; i++) { const u = (time * (.8 + rand(i)) + rand(i, 2)) % 1; fade(c, 1 - u, () => diamond(c, (rand(i, 4) - .5) * 2.8, -u * 2.3, Math.PI / 2, .07, .022, i % 3 ? "#ff4a22" : "#0b0308")); } });
  },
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
    fade(c, dim, () => { for (let i = 0; i < n; i++) { const q = i / (n - 1), y = -.03 - q * 2.05 * g, r = (.16 + .74 * q ** 1.25) * g, x = Math.sin(time * 5 + q * 5) * .10 * q; for (const [w, color, off] of [[.15, ink.dark, 0], [.11, ink.mid, .1], [.045, ink.core || "#fff", .5]]) ringStroke(c, x, y, r, r * .24, color, w * (.6 + .6 * q), time * (15 - q * 4) + i * .9 + off, time * (15 - q * 4) + i * .9 + off + 4.3); }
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
  // ---- the creator's Dec 30 list: storms, seas, vines and blossoms ----
  petals: (c, s, ink, time) => petalTornado(c, s, time, "petals"),
  leafstorm: (c, s, ink, time) => petalTornado(c, s, time, "leaves"),
  // Vines as thick as a leg, all thorns, whipping at everything in reach.
  vines(c, s, ink, time) {
    const down = smooth(phase(s, .66, .95)); c.save(); c.beginPath(); c.rect(-3, -4, 6, 4.03); c.clip(); c.lineCap = c.lineJoin = "round";
    for (let i = 0; i < 11; i++) {
      const n = [5, 0, 10, 2, 8, 4, 6, 1, 9, 3, 7][i], q = n / 5 - 1, g = pop(phase(s, .02 * i, .02 * i + .20)) * (1 - down), tall = (1.75 - .75 * Math.abs(q) + .25 * rand(n, 2)) * g; if (tall <= .02) continue;
      const wild = n % 2, whip = Math.sin(time * 7 + n * 1.7) * (wild ? .30 : .14), curl = (wild ? 1 : -1) * Math.sign(q || 1) * (.30 + .28 * Math.abs(q)), pts = [];
      for (let k = 0; k <= 18; k++) { const u = k / 18, bow = Math.sin(u * 5.2 + n + time * 3) * .10 * u; pts.push([q * .95 * (1 + u * (wild ? .55 : -.55)) + bow + whip * u * u + curl * Math.max(0, u - .55) ** 1.4 * 2.6, .04 - tall * (u < .82 ? u : .82 + .10 * Math.sin((u - .82) * 9))]); }
      const thick = .085 + .05 * rand(n, 4);
      for (const [w, color] of [[1.38, ink.deep], [1, ink.dark], [.62, ink.mid], [.20, ink.light]]) for (let k = 1; k < pts.length; k++) { c.beginPath(); c.moveTo(...pts[k - 1]); c.lineTo(...pts[k]); c.lineWidth = thick * w * (1.12 - k / 20) * 1.6; c.strokeStyle = color; c.stroke(); }
      for (let k = 2; k < 17; k += 2) { const [x, y] = pts[k], [a, b] = pts[k + 1], turn = Math.atan2(b - y, a - x), side = k % 4 ? 1 : -1, r = thick * 1.25 * (1.1 - k / 24); at(c, x, y, turn, () => { poly(c, [[-r * .5, side * r * .5], [r * .25, side * r * 1.75], [r * .5, side * r * .5]], ink.deep); poly(c, [[-r * .28, side * r * .5], [r * .2, side * r * 1.45], [r * .32, side * r * .5]], "#f3ffd0"); }); }
      const [x, y] = pts[18]; if (n % 2 === 0) for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + time; disc(c, x + Math.cos(a) * .07 * g, y + Math.sin(a) * .07 * g, .06, .06, "#a32466"); disc(c, x + Math.cos(a) * .07 * g, y + Math.sin(a) * .07 * g, .046, .046, "#ff9ecb"); } if (n % 2 === 0) disc(c, x, y, .04, .04, "#ffe46b");
      else for (const side of [-1, 1]) at(c, x, y, side * .8 + whip, () => { diamond(c, .08, 0, 0, .15, .06, ink.deep); diamond(c, .08, 0, 0, .12, .042, ink.light); });
    }
    c.restore(); debris(c, s, ink, { count: 18, reach: 1.2, high: 1.2, size: .05 });
  },
  // A very small moon, and the hole it leaves.
  moon(c, s, ink, time) { GRAND.crater(c, s, ink, time); const u = clamp01(s / .55), side = Math.sin(1.1); fade(c, 1 - u, () => { for (const k of [-1, 1]) { c.save(); c.translate(k * .55 * easeOut(u), -.42 - .5 * Math.sin(Math.PI * u) * side); c.rotate(k * u * 1.6); c.beginPath(); c.arc(0, 0, .50, k > 0 ? -Math.PI / 2 : Math.PI / 2, k > 0 ? Math.PI / 2 : Math.PI * 1.5); c.closePath(); c.fillStyle = "#e9ecf8"; c.fill(); c.lineWidth = .05; c.strokeStyle = "#2a2d4e"; c.stroke(); disc(c, k * .22, .12, .10, .09, "#b9bfdc"); c.restore(); } }); },
  // Old trees, all their years at once: trunks shoot up, crowns open, leaves come down.
  grove(c, s, ink, time) {
    const down = phase(s, .62, .95); fade(c, 1 - down, () => { for (const [x, h, w, lean, late] of [[-.72, 1.05, .13, -.16, .05], [.74, 1.15, .13, .18, .08], [0, 1.65, .22, .04, 0]]) {
      const g = pop(phase(s, late, late + .16)), top = -h * g, tx = x + lean * g; if (g <= 0) continue;
      for (const [k, color] of [[1.25, "#24140c"], [1, "#6b4023"], [.45, "#a26a3b"]]) { c.beginPath(); c.moveTo(x - w * 1.7 * k, .03); c.quadraticCurveTo(x - w * .7 * k, -.10, x - w * .62 * k, -h * .35 * g); c.lineTo(tx - w * .42 * k, top); c.lineTo(tx + w * .42 * k, top); c.lineTo(x + w * .62 * k, -h * .35 * g); c.quadraticCurveTo(x + w * .7 * k, -.10, x + w * 1.7 * k, .03); c.closePath(); c.fillStyle = color; c.fill(); }
      const open = pop(phase(s, late + .08, late + .26)); for (const [k, color] of [[1.12, ink.deep], [1, ink.dark], [.74, ink.mid], [.42, ink.light]]) for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + x, r = w * 2.0 * open; disc(c, tx + Math.cos(a) * r * .95 - (1 - k) * .06, top + Math.sin(a) * r * .62 - (1 - k) * .10, r * .80 * k, r * .70 * k, color); } } });
    for (let i = 0; i < 22; i++) { const u = (s * 1.1 + rand(i, 4)) % 1, x = (rand(i, 2) - .5) * 2.4 + .2 * Math.sin(time * 5 + i); fade(c, Math.sin(Math.PI * u) * (1 - down), () => diamond(c, x, -1.7 + u * 1.7, time * 4 + i, .09, .035, i % 2 ? ink.light : ink.mid)); } debris(c, s, ink, { count: 16, reach: 1.3, high: 1.3, size: .06 });
  },
  // Slabs of floor thrown up round one enormous blow.
  crater(c, s, ink) {
    const g = pop(s / .13), down = phase(s, .60, .92); fade(c, 1 - down, () => { disc(c, 0, .02, 1.15 * g, .19 * g, ink.deep); disc(c, 0, .03, .85 * g, .13 * g, "#120c08"); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + .3, r = .5 + .65 * rand(i, 2); c.beginPath(); c.moveTo(Math.cos(a) * .3, Math.sin(a) * .05); c.lineTo(Math.cos(a + .1) * r * g, Math.sin(a + .1) * r * .17 * g); c.lineTo(Math.cos(a - .05) * (r + .5) * g, Math.sin(a - .05) * (r + .5) * .17 * g); c.strokeStyle = ink.deep; c.lineWidth = .035; c.stroke(); } });
    c.save(); c.translate(0, down * .5); c.beginPath(); c.rect(-3, -4, 6, 4 - down * .5 + .05); c.clip(); for (const [x, h, w, lean] of [[-.95, .55, .15, -.34], [.98, .58, .15, .36], [-.62, .86, .17, -.36], [.64, .90, .17, .38], [-.34, .62, .13, -.20], [.35, .60, .13, .22]]) spike(c, x, h * g, w, lean, ink); c.restore();
    for (let i = 0; i < 14; i++) { const u = clamp01(s / .62), side = i % 2 ? 1 : -1, r = (.13 + .14 * rand(i, 3)) * (.5 + u); fade(c, .55 * (1 - u), () => disc(c, side * (.35 + 1.25 * easeOut(u) * (.5 + .5 * rand(i, 1))), -.05 - .35 * u * rand(i, 6), r, r * .8, ink.light)); } debris(c, s, ink, { count: 30, reach: 1.5, high: 2.1, size: .08 });
  },
  // Rock spikes that ran all the way over here, and what they do when they arrive.
  spikes(c, s, ink) {
    const g = pop(s / .12), down = phase(s, .55, .85) * .8; c.save(); c.translate(0, down); c.beginPath(); c.rect(-3, -4, 6, 4 - down + .03); c.clip(); for (const [x, h, w, lean] of [[-.52, .62, .12, .10], [.52, .80, .13, .42], [-.28, .92, .14, .20], [.28, 1.18, .16, .40], [0, 1.40, .17, .34]]) spike(c, x, h * g, w, lean, ink); c.restore(); debris(c, s, ink, { count: 22, reach: 1.2, high: 1.5, size: .065 });
  },
  // Clouds over the whole arena.
  clouds(c, k, ink, time) { for (const [tone, low, big, a] of [["#0f1430", .10, 1.12, .92], ["#1d2654", -.12, 1, .95], ["#34428a", -.34, .86, .9], ["#6b7ccb", -.56, .60, .55]]) for (let i = 0; i < 19; i++) { const q = i / 9 - 1, x = q * 3.1 + Math.sin(time * .9 + i * 1.7) * .08, r = (.40 + .22 * rand(i, 3)) * big; fade(c, k * a * (1 - Math.abs(q) ** 3), () => { disc(c, x, -2.55 + low + .20 * rand(i, 5) - .12 * Math.abs(q), r, r * .60, tone); }); } },
  rainfall(c, k, ink, time, wide = 1.1) { fade(c, k, () => { c.lineCap = "round"; for (let i = 0; i < 46; i++) { const u = (time * (2.3 + rand(i)) + rand(i, 2)) % 1, x = (rand(i, 4) - .5) * 2 * wide; c.beginPath(); c.moveTo(x - u * .16, -2.1 + 2.1 * u); c.lineTo(x - u * .16 - .03, -1.8 + 2.1 * u > 0 ? 0 : -1.8 + 2.1 * u); c.strokeStyle = i % 3 ? ink.light : "#fff"; c.lineWidth = .018; c.stroke(); } }); },
  // The storm it called, and the lightning in it.
  storm(c, s, ink, time) { const k = 1 - phase(s, .62, .95); GRAND.clouds(c, k, ink, time); GRAND.rainfall(c, k * .7, ink, time); GRAND.bolt(c, s, ink, time); },
  // Not rain anymore: the sky empties itself in one place.
  downpour(c, s, ink, time) {
    const k = 1 - phase(s, .60, .92), w = .52 * easeOut(s / .10) * k; GRAND.clouds(c, k, ink, time); for (const [q, color] of [[1.2, ink.deep], [1.05, ink.dark], [.82, ink.mid], [.48, ink.light], [.20, "#fff"]]) { c.beginPath(); c.moveTo(-w * q * .8, -2.3); for (let i = 0; i <= 10; i++) c.lineTo(-w * q * (.8 + .2 * i / 10 + .06 * Math.sin(i * 2 + time * 30)), -2.3 + 2.32 * i / 10); for (let i = 10; i >= 0; i--) c.lineTo(w * q * (.8 + .2 * i / 10 + .06 * Math.sin(i * 2.3 + time * 28)), -2.3 + 2.32 * i / 10); c.closePath(); c.fillStyle = color; c.fill(); }
    for (let i = 0; i < 16; i++) { const u = (time * 2.4 + rand(i)) % 1, side = i % 2 ? 1 : -1; fade(c, k * (1 - u), () => disc(c, side * (w * .8 + u * .9 * (.4 + rand(i, 2))), -.35 * 4 * u * (1 - u) * (.6 + rand(i, 3)), .10 * (1 - u) + .03, .09 * (1 - u) + .03, i % 3 ? ink.light : "#fff")); } GRAND.rainfall(c, k, ink, time, 1.3);
  },
  // A tornado made of sea, with the storm still inside it.
  typhoon(c, s, ink, time) {
    const g = easeOut(s / .20), k = 1 - phase(s, .64, .95), n = 15; GRAND.clouds(c, k, ink, time); c.lineCap = "round"; softDisc(c, 0, -1, 1.5, ink.mid, .5 * k);
    fade(c, k, () => { for (let i = 0; i < n; i++) { const q = i / (n - 1), y = -.03 - q * 2.3 * g, r = (.24 + .82 * q ** 1.15) * g, x = Math.sin(time * 4.4 + q * 5) * .12 * q, a = time * (13 - q * 4) + i * .8; for (const [w, color, off, long] of [[.24, ink.deep, 0, 6.28], [.19, ink.dark, 0, 6.28], [.13, ink.mid, .3, 4.6], [.05, "#fff", .8, 2.6]]) ringStroke(c, x, y, r, r * .22, color, w * (.7 + .5 * q), a + off, a + off + long); }
      for (let i = 0; i < 26; i++) { const a = time * 9 + i * 1.7, q = (rand(i) + time * .6) % 1, r = (.34 + .95 * q) * g; disc(c, Math.cos(a) * r, -.05 - q * 2.2 * g + Math.sin(a) * r * .2, .045, .05, i % 3 ? ink.light : "#fff"); }
      for (const side of [-1, 1]) for (const [q, color] of [[1.1, ink.deep], [.94, ink.dark], [.66, ink.mid]]) { c.beginPath(); c.moveTo(0, .03); c.quadraticCurveTo(side * .5 * q, -.55 * q * g, side * 1.05 * q, -.40 * g * q); c.quadraticCurveTo(side * .95 * q, -.1, side * 1.4 * q, .03); c.closePath(); c.fillStyle = color; c.fill(); }
      const beat = Math.floor(time * 18); if (rand(beat, 3) > .45) for (const [w, color] of [[.09, "#ffd93b"], [.035, "#fff"]]) bolt(c, (rand(beat, 5) - .5) * 1.2, -2.3, (rand(beat, 7) - .5) * .8, -.2, beat, w, color, .20, 8); });
  },
  // One wave, higher than anybody. It comes from the side of whoever called it.
  tsunami(c, s, ink, time) {
    const near = clamp01((s + .62) / .62), x = s < 0 ? mix(-2.7, -.55, smooth(near)) : mix(-.55, 1.5, easeOut(s / .75)), g = s < 0 ? .35 + .65 * easeOut(near) : 1 - .85 * phase(s, .30, .82), tall = 1.95 * g, k = 1 - phase(s, .70, .98); if (k <= 0) return;
    fade(c, k, () => { c.save(); c.translate(x, 0); c.beginPath(); c.rect(-6, -5, 12, 5.05); c.clip();
      const wall = (q, color, lip) => { const h = tall * q; c.beginPath(); c.moveTo(-3.4, .06); c.quadraticCurveTo(-1.5, -h * .28, -.62, -h * .90); c.bezierCurveTo(-.30, -h * 1.16, .42 * lip, -h * 1.10, .74 * lip, -h * .66); c.bezierCurveTo(.52 * lip, -h * .82, .16, -h * .74, .06, -h * .42); c.quadraticCurveTo(.04, -h * .12, .46 * q, .06); c.closePath(); c.fillStyle = color; c.fill(); };
      wall(1.07, ink.deep, 1.05); wall(1, ink.dark, 1); wall(.86, ink.mid, .82); wall(.62, ink.light + "cc", .6);
      c.lineCap = "round"; for (let i = 0; i < 7; i++) { const q = .30 + i * .10; c.beginPath(); c.moveTo(-1.9 + i * .22, -.02); c.quadraticCurveTo(-.75 + i * .06, -tall * q * .5, -.35 + i * .05, -tall * q * (.95 + .03 * Math.sin(time * 9 + i))); c.strokeStyle = i % 2 ? "#ffffffaa" : ink.light; c.lineWidth = .03; c.stroke(); }
      for (let i = 0; i < 16; i++) { const q = i / 15, a = -2.5 + q * 2.9, cx = .05 + Math.cos(a) * .72, cy = -tall * (.80 + .0) + Math.sin(a) * tall * .30, r = (.10 + .05 * rand(i, 2)) * (.5 + .5 * g) * (1 + .15 * Math.sin(time * 16 + i)); disc(c, cx, cy, r * 1.2, r * 1.2, ink.dark); } for (let i = 0; i < 16; i++) { const q = i / 15, a = -2.5 + q * 2.9, r = (.10 + .05 * rand(i, 2)) * (.5 + .5 * g) * (1 + .15 * Math.sin(time * 16 + i)); disc(c, .05 + Math.cos(a) * .72, -tall * .80 + Math.sin(a) * tall * .30, r, r, "#fff"); }
      for (let i = 0; i < 9; i++) disc(c, .1 + i * .06 + .05 * Math.sin(time * 12 + i), -.05 - .05 * rand(i, 3), .13, .10, i % 2 ? "#fff" : ink.light); for (let i = 0; i < 26; i++) { const u = (time * 1.9 + rand(i)) % 1; disc(c, .5 + u * 1.1 * rand(i, 2), -tall * (.9 - .1 * rand(i, 4)) - .3 * u + 1.7 * u * u, .035 * (1 - u) + .015, .045 * (1 - u) + .015, i % 2 ? "#fff" : ink.light); }
      c.restore(); });
  },
  // ---- the last lesson: one for every element (ultimates.js). Bigger than any Soul Burst
  // ending, and each one is a picture nothing else in the game shows. ----
  // Three pillars, one after another, and the ground between them alight.
  furnace(c, s, ink, time) {
    for (const [x, late, k] of [[-.95, 0, .72], [.95, .13, .72], [0, .27, 1.12]]) if (s > late) { c.save(); c.translate(x, 0); c.scale(k, k); GRAND.pillar(c, s - late, ink, time + x); c.restore(); }
    const g = easeOut(s / .3) * (1 - phase(s, .72, .98)); fade(c, g, () => { for (let i = 0; i < 9; i++) { const x = (i - 4) * .36, h = (.34 + .16 * Math.sin(time * 19 + i * 2)) * g; for (const [k, color] of [[1.12, ink.deep], [.95, ink.mid], [.6, ink.light]]) flameTongue(c, x, .03, .13 * k, h * k, .05 * Math.sin(time * 9 + i), color); } });
  },
  // The wave, and the rain that was still in the air behind it.
  deluge(c, s, ink, time) { GRAND.clouds(c, 1 - phase(s, .7, .98), ink, time); c.save(); c.scale(1.12, 1.18); GRAND.tsunami(c, s * .86, ink, time); c.restore(); if (s > .24) { c.save(); c.scale(-.8, .8); c.translate(.2, 0); GRAND.tsunami(c, (s - .24) * 1.1, ink, time + 2); c.restore(); } GRAND.rainfall(c, .8 * (1 - phase(s, .7, .98)), ink, time, 1.7); },
  // One tree. Everything else in the arena is suddenly very small.
  worldtree(c, s, ink, time) {
    const g = pop(s / .24), down = phase(s, .74, .98), sway = Math.sin(time * 2.4) * .03; fade(c, 1 - down, () => {
      softDisc(c, 0, -1.6, 2.1, ink.light, .5); c.lineCap = "round";
      for (const [k, color] of [[1.22, "#24140c"], [1, "#6b4023"], [.42, "#a26a3b"]]) { c.beginPath(); c.moveTo(-.95 * k * g, .04); c.bezierCurveTo(-.40 * k, -.10, -.30 * k, -.5 * g, -.20 * k + sway, -1.25 * g); c.lineTo(.20 * k + sway, -1.25 * g); c.bezierCurveTo(.30 * k, -.5 * g, .40 * k, -.10, .95 * k * g, .04); c.closePath(); c.fillStyle = color; c.fill(); }
      for (const side of [-1, 1]) for (const [w, color] of [[.17, "#24140c"], [.11, "#6b4023"]]) { c.beginPath(); c.moveTo(side * .08, -.85 * g); c.quadraticCurveTo(side * .5 * g, -1.0 * g, side * .95 * g, -1.45 * g); c.strokeStyle = color; c.lineWidth = w; c.stroke(); }
      const open = pop(phase(s, .10, .34)); for (const [k, color] of [[1.09, ink.deep], [1, ink.dark], [.80, ink.mid], [.50, ink.light]]) for (let i = 0; i < 13; i++) { const a = i / 13 * TAU, big = .40 + .10 * rand(i, 3); disc(c, sway * 2 + Math.cos(a) * 1.05 * open - (1 - k) * .14, -1.72 * g + Math.sin(a) * .46 * open - (1 - k) * .20, big * open * k, big * .86 * open * k, color); }
      disc(c, sway * 2, -1.72 * g, .95 * open, .42 * open, ink.mid); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = .25 + .75 * rand(i, 5), x = sway * 2 + Math.cos(a) * r * open, y = -1.72 * g + Math.sin(a) * .46 * r * open; disc(c, x, y, .062, .062, ink.deep); disc(c, x, y, .046, .046, i % 2 ? "#ffd34f" : "#ff8fb5"); } });
    for (let i = 0; i < 30; i++) { const u = (s * .9 + rand(i, 4)) % 1; fade(c, Math.sin(Math.PI * u) * (1 - down), () => diamond(c, (rand(i, 2) - .5) * 3 + .2 * Math.sin(time * 5 + i), -1.9 + u * 1.9, time * 4 + i, .10, .04, i % 3 ? ink.light : "#ffb3cd")); } debris(c, s, ink, { count: 20, reach: 1.6, high: 1.3, size: .06 });
  },
  // Three tornadoes that find each other.
  skybreak(c, s, ink, time) { const meet = smooth(phase(s, .10, .42)); for (const side of [-1, 1]) if (meet < 1) { c.save(); c.translate(side * 1.35 * (1 - meet), 0); c.scale(.66, .72); GRAND.tornado(c, Math.min(s, .55), ink, time + side); c.restore(); } c.save(); c.scale(.7 + .62 * meet, .8 + .40 * meet); GRAND.tornado(c, s * .92, ink, time * 1.15); c.restore(); debris(c, s, ink, { count: 26, reach: 1.7, high: 2.4, size: .05, spin: 16 }); },
  // A ring of bolts that closes, and then the judge.
  court(c, s, ink, time) {
    const k = 1 - phase(s, .72, .98); GRAND.clouds(c, k, ink, time); const beat = Math.floor(time * 24);
    for (let i = 0; i < 6; i++) { const late = i * .045, u = phase(s, late, late + .15); if (u > 0 && u < 1) { const x = [-1.35, 1.35, -.9, .9, -.45, .45][i]; for (const [w, color] of [[.16, ink.dark], [.10, ink.mid], [.04, "#fff"]]) bolt(c, x * .8, -3.2, x, 0, i + 2, w, color, .20, 9); disc(c, x, -.02, .26 * u, .05, "#fff"); } }
    if (s > .28) { c.save(); c.scale(1.25, 1.15); GRAND.bolt(c, s - .28, ink, time); c.restore(); }
    fade(c, k * phase(s, .28, .34), () => { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, b = a + TAU / 9; bolt(c, Math.cos(a) * 1.35, Math.sin(a) * .22, Math.cos(b) * 1.35, Math.sin(b) * .22, beat + i, .045, i % 2 ? "#fff" : ink.mid, .10, 5); } });
  },
  // Not spikes. A mountain, with snow on it.
  mountain(c, s, ink, time) {
    const g = pop(s / .26), down = phase(s, .76, .98); c.save(); c.translate(0, down * 1.2); c.beginPath(); c.rect(-3.5, -6, 7, 6 - down * 1.2 + .04); c.clip();
    for (const [x, h, w] of [[-.98, 1.15, .72], [1.02, 1.30, .76], [0, 2.35, 1.18]]) { const H = h * g, L = [[x - w, .04], [x - w * .70, -H * .30], [x - w * .46, -H * .42], [x - w * .24, -H * .74], [x, -H]], R = [[x + w * .20, -H * .78], [x + w * .44, -H * .50], [x + w * .66, -H * .32], [x + w, .04]]; poly(c, [...L.map(([a, b]) => [a - .035, b - .03]), ...R.map(([a, b]) => [a + .035, b - .03])], ink.deep); poly(c, [...L, ...R], ink.mid); poly(c, [[x, -H], ...R, [x + w * .10, .04], [x + w * .20, -H * .34], [x - w * .02, -H * .56]], ink.dark === ink.deep ? "#5c4a3a" : ink.dark); poly(c, [[x - w * .24, -H * .74], [x, -H], [x + w * .20, -H * .78], [x + w * .10, -H * .70], [x + w * .03, -H * .77], [x - w * .06, -H * .66], [x - w * .14, -H * .74]], "#ffffff"); poly(c, [[x - w * .46, -H * .42], [x - w * .24, -H * .60], [x - w * .20, -H * .20], [x - w * .40, 0]], ink.light); }
    c.restore(); debris(c, s, ink, { count: 34, reach: 1.9, high: 2.6, size: .09 }); for (let i = 0; i < 12; i++) { const u = clamp01(s / .7), side = i % 2 ? 1 : -1; fade(c, .5 * (1 - u), () => disc(c, side * (.6 + 1.5 * easeOut(u) * (.4 + .6 * rand(i, 1))), -.08 - .3 * u * rand(i, 6), .24 * (.5 + u), .18 * (.5 + u), ink.light)); }
  },
  // A storm of swords from both sides, and the biggest one last.
  armory(c, s, ink, time) {
    const sword = (x, y, turn, k) => at(c, x, y, turn, () => { c.scale(k, k); poly(c, [[-.105, -.95], [.105, -.95], [.075, -.12], [0, .05], [-.075, -.12]], ink.deep); poly(c, [[-.08, -.93], [0, -.93], [0, 0], [-.055, -.13]], "#fff"); poly(c, [[0, -.93], [.08, -.93], [.055, -.13], [0, 0]], ink.mid); poly(c, [[-.20, -1.02], [.20, -1.02], [.20, -.93], [-.20, -.93]], ink.deep); poly(c, [[-.05, -1.28], [.05, -1.28], [.05, -1.02], [-.05, -1.02]], ink.deep); });
    const dim = 1 - phase(s, .76, .98); fade(c, dim, () => { for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, late = (i / 26) * .34, u = phase(s, late - .08, late + .05), x = side * (.12 + 1.35 * rand(i, 2)), lean = side * (.25 + .5 * rand(i, 4)); if (u > 0) sword(mix(x + side * 1.7, x, easeOut(u)), mix(-3.1, .05, easeOut(u)), -lean, .55 + .25 * rand(i, 6)); }
      const u = phase(s, .36, .46); if (u > 0) { diamond(c, 0, -1.6, Math.PI / 2, 2.2 * (1 - phase(s, .44, .7)), .06, "#fff"); sword(0, mix(-5, .10, easeOut(u)), 0, 2.15); } }); if (s > .44) { shockRing(c, s - .44, ink, 2.2, .4); debris(c, s - .44, ink, { count: 18, reach: 1.5, high: 1.5, size: .06 }); }
  },
  // A sun comes up out of the floor.
  firstlight(c, s, ink, time) {
    const g = easeOut(s / .34), k = 1 - phase(s, .72, .98), y = .55 - 1.75 * g, r = .62 * pop(s / .3); fade(c, k, () => { softDisc(c, 0, y, 2.9, ink.light, .85); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + time * .5, long = (i % 2 ? 1.05 : 1.75) * g; at(c, 0, y, a, () => poly(c, [[r * .9, -.05], [r + long, -.004], [r + long, .004], [r * .9, .05]], i % 2 ? "#fff" : ink.mid)); }
      for (const [q, color] of [[1.12, ink.dark], [1, ink.mid], [.84, ink.light], [.60, "#fffdf0"]]) disc(c, 0, y, r * q, r * q, color); c.lineCap = "round"; for (let i = 0; i < 3; i++) ringStroke(c, 0, y, r * (1.4 + i * .32) * g, r * (1.4 + i * .32) * g, i % 2 ? "#fff" : ink.light, .03, time * (i % 2 ? 2 : -2) + i, time * (i % 2 ? 2 : -2) + i + 4.6);
      c.save(); c.beginPath(); c.rect(-4, -.02, 8, .3); c.clip(); disc(c, 0, .02, 1.9 * g, .16 * g, "#fff"); c.restore(); for (let i = 0; i < 20; i++) { const u = (time * .8 + rand(i)) % 1; diamond(c, (rand(i, 3) - .5) * 2.8, -u * 2.4, 0, .07 * Math.sin(Math.PI * u), .025 * Math.sin(Math.PI * u), "#fff"); } });
  },
  // The lights go out. Two eyes open, very high up, and then the hands come down.
  longnight(c, s, ink, time) {
    const k = 1 - phase(s, .74, .98), g = easeOut(s / .16), wide = pop(phase(s, .04, .22)) * (1 - .55 * smooth(phase(s, .40, .55))); fade(c, k, () => { softDisc(c, 0, -.9, 3.1 * g, "#06030c", 1); softDisc(c, 0, -1.1, 2.4 * g, "#06030c", .95);
      for (const side of [-1, 1]) at(c, side * .46, -1.62, side * .26, () => { for (const [q, color] of [[1.25, ink.dark], [1, ink.mid], [.72, ink.light], [.40, "#fff"]]) { c.beginPath(); c.moveTo(-.42 * q, 0); c.quadraticCurveTo(0, -.24 * q * wide, .42 * q, 0); c.quadraticCurveTo(0, .20 * q * wide, -.42 * q, 0); c.fillStyle = color; c.fill(); } disc(c, 0, 0, .035, .15 * wide, "#0b0612"); });
      for (let i = 0; i < 14; i++) { const u = (time * .5 + rand(i)) % 1; fade(c, Math.sin(Math.PI * u), () => diamond(c, (rand(i, 1) - .5) * 3.2, -2.4 + u * 2.2, Math.PI / 2, .12, .014, ink.mid)); } });
    c.save(); c.scale(1.34, 1.22); GRAND.claws(c, Math.max(0, s - .10), ink, time); c.restore(); if (s > .42) shockRing(c, s - .42, ink, 2.2, .4);
  },
  // Nine rocks out of space, and the big one in the middle at the end.
  meteors(c, s, ink, time) {
    const k = 1 - phase(s, .80, .99); fade(c, k * .9, () => { for (let i = 0; i < 26; i++) { const tw = .5 + .5 * Math.sin(time * 6 + i * 2); diamond(c, (rand(i, 1) - .5) * 4.4, -1.4 - 1.7 * rand(i, 2), 0, .05 * tw, .016, "#fff"); diamond(c, (rand(i, 1) - .5) * 4.4, -1.4 - 1.7 * rand(i, 2), Math.PI / 2, .05 * tw, .016, ink.light); } });
    for (let i = 0; i < 9; i++) { const last = i === 8, land = last ? .54 : i * .058, x = last ? 0 : [-.8, .55, -.25, 1.05, -1.2, .25, .85, -.5][i], r = last ? .46 : .15 + .08 * rand(i, 4), u = clamp01((s - land + .26) / .26); if (u <= 0) continue;
      if (u < 1) { const px = x + 1.5 * (1 - u), py = -3.6 * (1 - u) - r * .6; at(c, px, py, Math.atan2(3.6, -1.5), () => { for (const [q, color] of [[1.5, ink.dark], [1.15, ink.mid], [.75, ink.light], [.35, "#fff"]]) poly(c, [[r * .4, -r * q * .72], [-r * 6.5 * (.4 + .6 * q), 0], [r * .4, r * q * .72]], color); }); at(c, px, py, time * 7 + i, () => { const rock = q => Array.from({ length: 9 }, (_, n) => { const a = n / 9 * TAU; const d = r * q * (.85 + .28 * rand(n, i)); return [Math.cos(a) * d, Math.sin(a) * d]; }); poly(c, rock(1.16), ink.deep); poly(c, rock(1), "#6b5a86"); poly(c, rock(.62), "#9b87bd"); for (const [cx, cy, cr] of [[.34, -.22, .20], [-.20, .10, .11], [-.38, -.30, .08], [.10, .42, .13]]) { disc(c, r * cx, r * cy, r * cr, r * cr * .8, ink.deep); disc(c, r * cx, r * (cy + .03), r * cr * .74, r * cr * .52, "#54466c"); } }); }
      else { const v = clamp01((s - land) / (last ? .42 : .30)); fade(c, 1 - v, () => { const d = r * (last ? 4.2 : 3.4) * easeOut(v); softDisc(c, x, -r, d * 1.2, ink.light, .8); for (const [q, color] of [[1, ink.mid], [.72, ink.light], [.42, "#fff"]]) { c.save(); c.beginPath(); c.rect(-4, -5, 8, 5.02); c.clip(); disc(c, x, 0, d * q * (1 - .5 * v), d * q * (1 - .4 * v), color); c.restore(); } ringStroke(c, x, 0, d * 1.5, d * .24, "#fff", .04 * (1 - v) + .006); for (let n = 0; n < 7; n++) { const a = -Math.PI * (n + .5) / 7; at(c, x + Math.cos(a) * d * 1.3, Math.sin(a) * d * 1.3, a, () => diamond(c, 0, 0, 0, r * .8 * (1 - v), r * .16, n % 2 ? "#fff" : ink.light)); } }); } }
  },
  // A glacier with everything still inside it, and then it breaks.
  iceage(c, s, ink, time) {
    const g = pop(s / .16), crack = phase(s, .52, .60), out = phase(s, .60, .98); if (out <= 0) { c.save(); c.beginPath(); c.rect(-3, -5, 6, 5.03); c.clip(); const L = [[-1.45, .03], [-1.55, -.75], [-1.05, -1.35], [-.45, -1.95], [.25, -2.10], [.95, -1.60], [1.50, -.90], [1.42, .03]].map(([x, y]) => [x * (.4 + .6 * g), y * g]); poly(c, L.map(([x, y]) => [x * 1.03, y * 1.02]), ink.deep); fade(c, .86, () => poly(c, L, ink.light)); fade(c, .75, () => { poly(c, [L[1], L[2], [-.55 * g, -.55 * g], [-.95 * g, .03]], "#fff"); poly(c, [L[3], L[4], [.35 * g, -.75 * g], [-.12 * g, -.95 * g]], "#fff"); poly(c, [L[5], L[6], L[7], [.80 * g, -.30 * g]], ink.mid); }); if (crack > 0) for (let i = 0; i < 7; i++) { const a = -Math.PI * (i + .5) / 7; bolt(c, 0, -.8, Math.cos(a) * 1.6 * crack, -.8 + Math.sin(a) * 1.3 * crack, i, .035, "#fff", .22, 6); } c.restore(); }
    else { for (let i = 0; i < 34; i++) { const a = -Math.PI * rand(i, 1), d = (.5 + 1.7 * rand(i, 2)) * easeOut(out), r = .10 + .16 * rand(i, 3); fade(c, 1 - out, () => at(c, Math.cos(a) * d, -.7 + Math.sin(a) * d * .9 + 1.0 * out * out, i + out * 6, () => { poly(c, [[-r * 1.1, r * .3], [-r * .1, -r * 1.2], [r * 1.1, r * .5]], ink.deep); poly(c, [[-r * .9, r * .2], [-r * .1, -r], [r * .9, r * .4]], i % 2 ? "#fff" : ink.light); })); } shockRing(c, s - .60, ink, 2.2, .35); }
    for (let i = 0; i < 30; i++) { const u = (time * .7 + rand(i)) % 1; fade(c, (1 - phase(s, .8, 1)) * Math.sin(Math.PI * u), () => diamond(c, (rand(i, 2) - .5) * 3.4 - u * .5, -2.6 + u * 2.6, time * 3 + i, .045, .045, "#fff")); }
  },
  // Only Aura: three domes, one inside the other, and a star that belongs to everybody.
  soulquake(c, s, ink, time) {
    for (let i = 0; i < 3; i++) if (s > i * .15) { c.save(); c.scale(.75 + i * .28, .75 + i * .28); GRAND.shock(c, s - i * .15, ink, time); c.restore(); }
    const k = 1 - phase(s, .66, .96), g = pop(phase(s, .10, .34)), y = -1.05, HUES = ["#ff9a8a", "#ffd76a", "#a8f08c", "#7fe4ff", "#a9a4ff", "#ff9fe0"]; fade(c, k, () => { softDisc(c, 0, y, 1.5 * g, "#ffffff", .8); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + time * .8, d = (.95 + .12 * Math.sin(time * 6 + i)) * g; at(c, Math.cos(a) * d, y + Math.sin(a) * d * .8, a, () => { diamond(c, 0, 0, 0, .19, .085, ink.dark); diamond(c, 0, 0, 0, .15, .058, HUES[i % 6]); diamond(c, 0, 0, 0, .07, .024, "#fff"); }); }
      for (const [q, color] of [[1.14, ink.dark], [1, ink.mid], [.78, "#fff"]]) for (const turn of [0, 1, 2, 3]) diamond(c, 0, y, turn * Math.PI / 2, .62 * g * q, .17 * g * q, color); disc(c, 0, y, .17 * g, .17 * g, "#fff"); });
  },
  // Thundrax's axe, as big as the sky can hold it, and the floor in two halves.
  thunderaxe(c, s, ink, time) {
    const k = 1 - phase(s, .70, .97), beat = Math.floor(time * 24), run = easeOut(s / .26); GRAND.clouds(c, k, ink, time);
    fade(c, k, () => { softDisc(c, 0, -.8, 2.3, ink.light, .55);
      // The crack it leaves: light coming out of the ground, both ways.
      for (const side of [-1, 1]) for (const [w, color] of [[.20, ink.deep], [.13, ink.mid], [.05, "#fff"]]) { c.beginPath(); c.moveTo(0, -w * .25); for (let i = 1; i <= 7; i++) c.lineTo(side * i * .30 * run, (rand(i, side + 5) - .5) * .10 - w * .25 * (1 - i / 7)); for (let i = 7; i >= 0; i--) c.lineTo(side * i * .30 * run, (rand(i, side + 5) - .5) * .10 + w * .35 * (1 - i / 7)); c.closePath(); c.fillStyle = color; c.fill(); }
      for (let i = 0; i < 8; i++) { const x = (i - 3.5) * .52 * run, h = (.5 + .9 * rand(i, beat)) * (1 - Math.abs(i - 3.5) * .10); bolt(c, x, 0, x + (rand(i, beat + 2) - .5) * .5, -h, beat + i, .055, i % 2 ? "#fff" : ink.mid, .10, 5); }
      thunderAxe(c, .06, .06 + .05 * phase(s, 0, .1), 1.12, ink, beat); });
    if (s < .22) for (const [w, color] of [[.44, ink.dark], [.28, ink.mid], [.12, "#fff"]]) fade(c, 1 - s / .22, () => bolt(c, .1, -4.2, 0, -.1, beat, w, color, .20, 10));
    debris(c, s, ink, { count: 28, reach: 1.7, high: 2.0, size: .075 });
  },
  // Two black tornadoes with gold in them, tearing away from each other.
  blackwind(c, s, ink, time) {
    const dark = { ...ink, deep: "#07060c", dark: "#0c0a12", mid: "#3a3350", light: "#ffc93a", core: "#ffc93a" }, apart = easeOut(s / .7), k = 1 - phase(s, .70, .97); softDisc(c, 0, -.8, 2.1 * k, "#07060c", .55);
    for (const side of [-1, 1]) { c.save(); c.translate(side * (.18 + .85 * apart), 0); c.scale(side * .86, .96); GRAND.tornado(c, s * .95, dark, time * 1.2 + side); c.restore(); }
    fade(c, k, () => { c.lineCap = "round"; for (let i = 0; i < 7; i++) { const u = (time * 1.7 + rand(i)) % 1, r = .4 + 1.6 * u; fade(c, 1 - u, () => ringStroke(c, 0, -.15 - i * .27, r, r * .20, i % 2 ? "#ffc93a" : "#14111d", .05, time * 11 + i, time * 11 + i + 2.6)); }
      for (let i = 0; i < 22; i++) { const u = (time * 1.1 + rand(i, 2)) % 1, a = time * 7 + i * 1.7, r = .3 + 1.5 * u; at(c, Math.cos(a) * r, -.2 - 1.9 * rand(i, 4) + Math.sin(a) * r * .2, a, () => { diamond(c, 0, 0, 0, .16, .050, "#0c0a12"); diamond(c, 0, 0, 0, .10, .016, i % 2 ? "#ffc93a" : "#6b6280"); }); } });
    debris(c, s, { ...ink, deep: "#1a1622" }, { count: 22, reach: 1.8, high: 2.2, size: .06 });
  },
  // The bird in front of the sun: black wind, gold light, and the cut it leaves in the floor.
  eclipse(c, s, ink, time) {
    const k = 1 - phase(s, .72, .98), out = easeOut(s / .34); darkSun(c, k, 1, time);
    fade(c, k, () => { softDisc(c, 0, -.6, 2.0, "#ffd36a", .55 * (1 - phase(s, .2, .6))); c.lineCap = "round";
      for (let i = 0; i < 6; i++) { const q = i / 5, r = (.25 + 1.25 * out) * (1 - q * .6), y = -.05 - q * 1.9 * out; for (const [w, color, off] of [[.10 * (1 - out * .6), "#0c0a12", 0], [.035, i % 2 ? "#ffc93a" : "#4a4458", .5]]) ringStroke(c, Math.sin(time * 6 + q * 5) * .06, y, r, r * .22, color, w, time * 14 + i * .9 + off, time * 14 + i * .9 + off + 4); }
      // Three talons, straight through the floor.
      for (let i = -1; i <= 1; i++) { const u = phase(s, .02 + (i + 1) * .03, .20 + (i + 1) * .03); if (u <= 0) continue; const long = 1.5 * easeOut(u); at(c, i * .34, -.02, .10 + i * .05, () => { for (const [q, color] of [[1.25, "#0c0a12"], [.85, "#ffc93a"], [.35, "#fff"]]) diamond(c, 0, 0, 0, long * (.8 + .2 * q), .075 * q, color); }); }
      for (let i = 0; i < 26; i++) { const u = clamp01(s / (.6 + .35 * rand(i, 3))), a = -Math.PI * rand(i, 1), d = 1.9 * easeOut(u); fade(c, 1 - u * .8, () => at(c, Math.cos(a) * d, -.2 + Math.sin(a) * d * .9 + .9 * u * u, a + time * 4 + i, () => { diamond(c, 0, 0, 0, .17, .055, "#0c0a12"); diamond(c, .02, 0, 0, .11, .020, i % 2 ? "#ffc93a" : "#5a5468"); })); } });
    if (s < .16) fade(c, 1 - s / .16, () => { poly(c, [[-.34, -5], [.34, -5], [.10, 0], [-.10, 0]], "#ffc93a"); poly(c, [[-.16, -5], [.16, -5], [.05, 0], [-.05, 0]], "#fff"); });
    debris(c, s, { ...ink, deep: "#1a1622" }, { count: 24, reach: 1.6, high: 1.7, size: .07 });
  },
};
// Thundrax's own axe, giant: a black crescent with a burning edge, tipped over as if it was thrown.
function thunderAxe(c, x, y, size, ink, beat) {
  c.save(); c.translate(x, y); c.rotate(.30); c.scale(size, size); c.lineJoin = "round"; c.lineCap = "round";
  for (const [w, color] of [[.17, ink.deep], [.11, "#17141f"], [.035, ink.mid]]) { c.beginPath(); c.moveTo(0, -.40); c.quadraticCurveTo(.10, -1.5, -.06, -3.4); c.strokeStyle = color; c.lineWidth = w; c.stroke(); }
  const blade = (k, color) => { c.save(); c.translate(0, -.20); c.scale(k, k); c.translate(0, .20); c.beginPath(); c.moveTo(-1.02, -1.02); c.bezierCurveTo(-.98, -.34, -.50, .06, 0, .06); c.bezierCurveTo(.50, .06, .98, -.34, 1.02, -1.02); c.bezierCurveTo(.80, -.62, .52, -.46, .30, -.50); c.lineTo(.20, -.70); c.lineTo(.10, -.44); c.lineTo(-.10, -.44); c.lineTo(-.20, -.70); c.lineTo(-.30, -.50); c.bezierCurveTo(-.52, -.46, -.80, -.62, -1.02, -1.02); c.closePath(); c.fillStyle = color; c.fill(); c.restore(); };
  blade(1.10, ink.deep); blade(1.03, ink.mid);
  // The black inside sits up from the edge, so the edge is what shines.
  c.save(); c.translate(0, -.09); blade(.84, "#17141f"); c.restore();
  poly(c, [[-.34, -.50], [.06, -.40], [-.04, -.30], [.34, -.26], [-.10, -.02], [-.02, -.18], [-.30, -.24], [-.18, -.36]], ink.mid);
  for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * Math.PI, px = Math.cos(a) * 1.0, py = -.62 + Math.sin(a) * .70; bolt(c, px, py, px + (rand(i, beat) - .5) * .5, py + .10 + .25 * rand(i, beat + 1), beat + i, .035, i % 2 ? "#fff" : ink.light, .08, 5); }
  c.beginPath(); c.moveTo(-.92, -.72); c.bezierCurveTo(-.78, -.26, -.42, -.02, 0, -.01); c.strokeStyle = "#fff"; c.lineWidth = .035; c.stroke();
  c.restore();
}
// Something very big between you and the sun.
function darkSun(c, k, size, time) {
  fade(c, k, () => { softDisc(c, 0, -1.4, 3.4, "#07060c", .88); softDisc(c, 0, -2.15, 1.25 * size, "#ffc93a", .75);
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + time * .4; at(c, 0, -2.15, a, () => diamond(c, .62 * size, 0, 0, (i % 2 ? .22 : .38) * size, .030, i % 2 ? "#fff" : "#ffc93a")); }
    disc(c, 0, -2.15, .56 * size, .56 * size, "#ffdf80"); disc(c, 0, -2.15, .50 * size, .50 * size, "#07060c"); });
}
const LASTS = 1;
// Lunaire's wind is black, with the gold of its feathers in it.
const GOLDEN = Object.freeze({ deep: "#07060c", dark: "#0c0a12", mid: "#ffc93a", light: "#ffe69a", white: "#ffffff" });
// Looks that are already on their way before they hit.
const COMING = {
  hellfire(c, s, ink, time) { const k = phase(s, -.5, 0); disc(c, 0, .01, 1.2 * k, .20 * k, "#0b0308"); ringStroke(c, 0, .01, 1.2 * k, .20 * k, "#ff3a1c", .035); for (let i = 0; i < 9; i++) blackTongue(c, (i - 4) * .28 * k, .09, (.10 + .24 * k) * (1 + .4 * Math.sin(time * 20 + i)), .04); },
  moon(c, s, ink, time) { const k = clamp01(1 + s / .42); if (k <= 0) return; c.save(); c.translate(-.9 * (1 - k), -3.6 * (1 - k * k) - .45); softDisc(c, 0, 0, 1.15, "#dfe6ff", .7); for (const [r, color] of [[.56, "#2a2d4e"], [.50, "#e9ecf8"]]) disc(c, 0, 0, r, r, color); c.rotate(time * 2); for (const [x, y, r] of [[-.18, -.12, .13], [.20, .06, .10], [-.04, .24, .08]]) disc(c, x, y, r, r * .9, "#b9bfdc"); c.restore(); },
  tsunami: (c, s, ink, time) => GRAND.tsunami(c, s, ink, time),
  thunderaxe: (c, s, ink, time) => { COMING.storm(c, s, ink, time); const up = pop(phase(s, -.50, -.26)), fall = phase(s, -.12, 0) ** 2; if (up > 0) thunderAxe(c, mix(.5, .06, fall), mix(-1.55, .06, fall), 1.12 * up, ink, Math.floor(time * 24)); },
  eclipse: (c, s, ink, time) => { const k = phase(s, -.58, -.28); darkSun(c, k, k, time); const u = phase(s, -.20, 0) ** 2; if (u > 0) at(c, 0, mix(-2.2, -.1, u), Math.PI / 2, () => { for (const [q, color] of [[1.5, "#07060c"], [1, "#ffc93a"], [.4, "#fff"]]) diamond(c, -.5, 0, 0, .95, .16 * q, color); }); },
  storm: (c, s, ink, time) => { GRAND.clouds(c, phase(s, -.55, -.15), ink, time); GRAND.rainfall(c, phase(s, -.4, 0) * .6, ink, time); },
  // The last lessons can be seen coming from a long way off.
  meteors(c, s, ink, time) { const k = phase(s, -.55, 0); softDisc(c, 0, -2.6, 2.4 * k, ink.dark, .7); GRAND.meteors(c, s, ink, time); for (let i = 0; i < 9; i++) { const u = phase(s, -.55 + i * .03, .1); diamond(c, 1.3 + (rand(i, 3) - .5) * 2.6 - u * .6, -3.1 + u * .5, 0, .10 * Math.sin(Math.PI * u), .03, "#fff"); } },
  deluge: (c, s, ink, time) => { COMING.storm(c, s, ink, time); GRAND.tsunami(c, s, ink, time); }, court: (c, s, ink, time) => COMING.storm(c, s, ink, time),
  longnight: (c, s, ink) => softDisc(c, 0, -.9, 2.9 * phase(s, -.5, 0), "#06030c", .9), firstlight: (c, s, ink) => softDisc(c, 0, .1, 2.2 * phase(s, -.5, 0), ink.light, .9),
  furnace(c, s, ink, time) { const k = phase(s, -.5, 0); for (let i = 0; i < 9; i++) for (const [q, color] of [[1.1, ink.mid], [.6, ink.light]]) flameTongue(c, (i - 4) * .3, .02, .08 * q, (.10 + .20 * k * (1 + .4 * Math.sin(time * 20 + i))) * q, .03, color); },
  skybreak: (c, s, ink, time) => { const k = phase(s, -.5, 0); for (const side of [-1, 1]) for (let i = 0; i < 4; i++) ringStroke(c, side * 1.35, -.05 - i * .14 * k, (.12 + i * .06) * k, (.03 + i * .015) * k, i % 2 ? "#fff" : ink.mid, .04, time * 14 + i, time * 14 + i + 4); },
  downpour: (c, s, ink, time) => COMING.storm(c, s, ink, time), typhoon: (c, s, ink, time) => { GRAND.clouds(c, phase(s, -.5, -.1), ink, time); const k = phase(s, -.45, 0); for (let i = 0; i < 4; i++) ringStroke(c, 0, -.04 - i * .10 * k, (.7 - i * .1) * k, (.7 - i * .1) * k * .2, i % 2 ? "#fff" : ink.mid, .05, time * 12 + i, time * 12 + i + 4); },
};
// The ones that come from somebody's side: drawn facing the way they travel.
const FACING = new Set(["tsunami", "spikes", "deluge"]);
const SHARP = { peak: "rock", crystal: "gem", ice: "gem" };
// The grand ending, from its first warning to the last falling piece.
export function drawGrand(ctx, { look, ink, x, from, ground, unit, s, time, warn = .62 }) {
  if (s < -warn || s > LASTS || !GRAND[look]) return;
  if (look === "eclipse" || look === "blackwind") ink = GOLDEN;
  const ahead = Math.sign(x - from) || 1, paint = (table, time) => { ctx.save(); if (FACING.has(look)) ctx.scale(ahead, 1); table[look](ctx, s, ink, time); ctx.restore(); };
  ctx.save(); ctx.translate(x, ground); ctx.scale(unit, unit);
  const near = phase(s, -warn, 0);
  if (s < 0) {
    // The mark: this is where not to be.
    fade(ctx, .85, () => { const r = .95 * easeOut(near); disc(ctx, 0, 0, r, r * .16, ink.mid + "55"); ringStroke(ctx, 0, 0, r, r * .16, ink.light, .03, time * 3, time * 3 + 5.2); ringStroke(ctx, 0, 0, .95 * (1.6 - .6 * near), .152 * (1.6 - .6 * near), "#fff", .02); for (let i = 0; i < 9; i++) { const u = (time * 1.9 + rand(i)) % 1; fade(ctx, near * (1 - u), () => diamond(ctx, (rand(i, 1) - .5) * 1.6, -u * .8, Math.PI / 2, .10, .018, i % 2 ? "#fff" : ink.light)); } });
    if (COMING[look]) paint(COMING, time);
    // Spikes that stay up behind the ones in front, faster and higher as they go.
    if (look === "spikes") { const far = (from - x) / unit; for (let i = 0; i < 13; i++) { const q = (i + .6) / 13.4, up = pop(phase(near, q * .86, q * .86 + .12)), h = (.20 + .62 * q + .12 * rand(i, 3)) * up; if (h > .01) spike(ctx, far * (1 - q), h, .085 + .05 * q, .20 * ahead * (.6 + q), ink); } debris(ctx, near * .9, ink, { count: 10, reach: 1.5, high: .8, size: .05 }); }
    // It travels: the ground breaks open on the way there, one piece after another.
    const far = (from - x) / unit; if (SHARP[look] || look === "pillar" || look === "claws") for (let i = 0; i < 6; i++) { const q = (i + 1) / 7, up = phase(near, q * .78, q * .78 + .16), down = phase(near, q * .78 + .22, q * .78 + .5), h = (.22 + .34 * q) * pop(up) * (1 - down); if (h > .01 && up > 0) { const px = far * (1 - q); if (look === "pillar") { for (const [k, color] of [[1.1, ink.deep], [.95, ink.mid], [.55, ink.light]]) flameTongue(ctx, px, .02, .10 * k, h * 1.5 * k, .05, color); } else if (look === "claws") poly(ctx, [[px - .08, .02], [px + .16, -h * 1.2], [px + .08, .02]], ink.mid); else { spike(ctx, px, h, .09, -.05 * Math.sign(far), ink, SHARP[look] === "gem"); spike(ctx, px + .11, h * .6, .06, .04, ink, SHARP[look] === "gem"); } } }
  } else {
    shockRing(ctx, s, ink, 1.6, .5); paint(GRAND, time); shockRing(ctx, s - .10, ink, 1.2, .45);
    if (s < .10) fade(ctx, 1 - s / .10, () => softDisc(ctx, 0, -.6, 2.6, look === "longnight" ? "#06030c" : "#ffffff", .9));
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
export const GRAND_LOOKS = Object.keys(GRAND).filter(k => !["clouds", "rainfall"].includes(k));
