// Big elemental effects: one hand for every element, five ways to use it.
//   bolt    one large shot            twins   a quick pair
//   wave    a wall that rolls over    breath  a stream that runs from the mouth
//   accent  what a fist, tail or claw of that element leaves in the air
// Shots point right, their head at the origin, 1 = the radius that really hits.
// `flown` is how far the shot has come in the same unit, so a stream can reach
// all the way back to whoever breathes it. Presentation only.
import { TAU, clamp01, mix, rand, diamond, ringStroke, softDisc, easeOut, pulse } from "./kit.js";

const fillPath = (c, color) => { c.closePath(); c.fillStyle = color; c.fill(); };
const disc = (c, x, y, rx, ry, color) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = color; c.fill(); };
const fade = (c, k, draw) => { if (k <= 0) return; c.save(); c.globalAlpha *= Math.min(1, k); draw(); c.restore(); };
const at = (c, x, y, turn, draw) => { c.save(); c.translate(x, y); c.rotate(turn); draw(); c.restore(); };
const curl = (c, x, y, r, width, color, from, sweep = 4) => { c.beginPath(); c.arc(x, y, r, from, from + sweep); c.strokeStyle = color; c.lineWidth = width; c.lineCap = "round"; c.stroke(); };
function spark(c, x, y, s, color, k = .22) { c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? s * k : s, a = i * TAU / 8; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } fillPath(c, color); }
export function zigzag(c, x0, y0, x1, y1, seed, width, color, sway = .28, steps = 7) {
  const dx = x1 - x0, dy = y1 - y0, long = Math.hypot(dx, dy) || 1; c.beginPath(); c.moveTo(x0, y0);
  for (let i = 1; i < steps; i++) { const off = (rand(i, seed) - .5) * 2 * sway * (i % 2 ? 1 : -1); c.lineTo(mix(x0, x1, i / steps) - dy / long * off, mix(y0, y1, i / steps) + dx / long * off); }
  c.lineTo(x1, y1); c.strokeStyle = color; c.lineWidth = width; c.lineJoin = "miter"; c.lineCap = "round"; c.stroke();
}
// A body of fire flying right: round in front, licking backwards in sharp tongues.
function fireBody(c, front, long, r, time, seed, color, k = 1) {
  const n = 7, half = q => r * k * (q < .16 ? Math.sqrt(q / .16) : 1 - .80 * ((q - .16) / .84) ** .8);
  c.beginPath(); c.moveTo(front * k, 0);
  for (const side of [-1, 1]) {
    const list = Array.from({ length: n }, (_, i) => i); if (side > 0) list.reverse();
    if (side < 0) for (const i of list) {
      const q0 = i / n, q1 = (i + 1) / n, w0 = half(q0 + .02), w1 = half(q1), lick = (.34 + .42 * rand(i, seed)) * r * k * (.7 + .3 * Math.sin(time * 19 + i * 2.1 + seed));
      const x0 = mix(front * k, -long * k, q0), x1 = mix(front * k, -long * k, q1);
      c.quadraticCurveTo(x0 - .02, -w0, mix(x0, x1, .45), -Math.max(w0, w1)); c.lineTo(x1 - lick * 1.1, -w1 - lick * .75); c.lineTo(x1, -w1 * .82);
    } else { c.lineTo((-long - r * (.5 + .3 * Math.sin(time * 23 + seed))) * k, Math.sin(time * 15 + seed) * r * .22); for (const i of list) {
      const q0 = i / n, q1 = (i + 1) / n, w0 = half(q0 + .02), w1 = half(q1), lick = (.34 + .42 * rand(i, seed + 9)) * r * k * (.7 + .3 * Math.sin(time * 17 + i * 2.7 + seed));
      const x0 = mix(front * k, -long * k, q0), x1 = mix(front * k, -long * k, q1);
      c.lineTo(x1, w1 * .82); c.lineTo(x1 - lick * 1.1, w1 + lick * .75); c.lineTo(mix(x0, x1, .45), Math.max(w0, w1)); c.quadraticCurveTo(x0 - .02, w0, i ? x0 : front * k, i ? w0 * .9 : 0);
    } }
  }
  fillPath(c, color);
}
const FIRE = p => [[1.12, p.deep], [1, p.dark === p.deep ? p.mid : p.dark], [.80, p.mid], [.56, p.light], [.32, "#fffbe6"]];
function embers(c, p, time, count, long, tall) { for (let i = 0; i < count; i++) { const u = (time * (1.6 + rand(i) * 1.2) + rand(i, 3)) % 1, x = -u * long + .3, y = (rand(i, 5) - .5) * tall * (1 + u) - u * .5; fade(c, 1 - u, () => diamond(c, x, y, rand(i, 7) * 3, .17 * (1 - u * .5), .08, i % 2 ? p.light : p.mid)); } }
// A stream: `width(q)` from the mouth (q = 0) to the head (q = 1), with a live edge.
function ribbon(c, long, width, time, color, k, wobble, speed = 14) {
  const n = 18; c.beginPath();
  for (let i = 0; i <= n; i++) { const q = i / n, x = -long * (1 - q), w = width(q) * k * (1 + wobble * Math.sin(q * 15 - time * speed)); c.lineTo(x, -w); }
  c.quadraticCurveTo(width(1) * k * 1.1, 0, 0, width(1) * k);
  for (let i = n; i >= 0; i--) { const q = i / n, x = -long * (1 - q), w = width(q) * k * (1 + wobble * Math.sin(q * 13 - time * speed * 1.1 + 2)); c.lineTo(x, w); }
  fillPath(c, color);
}
const reach = flown => Math.max(.4, Math.min(9, flown));

export const ELEMENTS = {
  fire: {
    bolt(c, p, time) {
      softDisc(c, -.2, 0, 3, p.mid, .55);
      for (const [i, [k, color]] of FIRE(p).entries()) fireBody(c, 1.42, 3.6 - i * .42, 1.36, time, 3, color, k);
      at(c, .18, 0, -time * 9, () => { for (let i = 0; i < 3; i++) curl(c, 0, 0, .78 - i * .20, .13, i % 2 ? p.mid : "#fff6c8", i * 2.1, 2.2); });
      disc(c, .30, 0, .40, .36, "#fff"); embers(c, p, time, 14, 5.2, 2.6);
    },
    twins(c, p, time) {
      softDisc(c, 0, 0, 2.2, p.mid, .5);
      for (const [i, [k, color]] of FIRE(p).entries()) fireBody(c, 1.05, 2.2 - i * .28, .98, time, 8, color, k);
      for (const s of [0, Math.PI]) { const a = time * 15 + s; disc(c, -.1 + Math.cos(a) * .35, Math.sin(a) * 1.32, .24, .24, p.mid); disc(c, -.1 + Math.cos(a) * .35, Math.sin(a) * 1.32, .13, .13, "#fff6c8"); curl(c, -.1, 0, 1.30, .09, p.light, a - 1.3, 1.2); }
      embers(c, p, time, 8, 3.4, 2);
    },
    wave(c, p, time) {
      // A rolling wall: tall tongues bent forward, each layer shorter and hotter.
      softDisc(c, -.4, .3, 3.4, p.mid, .5);
      for (const [layer, [k, color]] of FIRE(p).entries()) {
        const base = 1.95, tall = 4.5 * k; c.beginPath(); c.moveTo(1.15 * k, base);
        for (let i = 0; i < 6; i++) { const u = i / 5, x = mix(.95, -2.5, u) * k, h = tall * (1 - u * .50) * (.80 + .20 * Math.sin(time * 15 + i * 1.9)), w = .52 * k, tip = x + 1.05 * k * (1 - u * .4) + .16 * Math.sin(time * 11 + i); c.bezierCurveTo(x + w * 1.6, base - h * .35, x + w * .9, base - h * .62, tip, base - h); c.bezierCurveTo(x - w * .1, base - h * .70, x - w * .6, base - h * .45, x - w * .75, base - h * (i === 5 ? 0 : .34)); }
        c.lineTo(-2.9 * k, base); fillPath(c, color); if (layer === 2) for (let i = 0; i < 3; i++) curl(c, .55 - i * .95, .2 + i * .25, .52 - i * .08, .13, p.dark === p.deep ? p.mid : p.dark, time * 12 + i, 3.6);
      }
      embers(c, p, time, 16, 4.6, 4.2);
    },
    breath(c, p, time, flown) {
      const long = reach(flown), w = q => .20 + 1.42 * q ** .75;
      softDisc(c, 0, 0, 2.6, p.mid, .5);
      for (const [i, [k, color]] of FIRE(p).entries()) ribbon(c, long * (1 - i * .03), w, time + i * .1, color, k, .16 - i * .02, 24);
      for (let i = 0; i < 9; i++) { const u = (time * 2.6 + i / 9) % 1, s = i % 2 ? 1 : -1, x = -long * (1 - u), y = s * w(u) * .95; fade(c, 1.2 - u * .5, () => { for (const [k, color] of [[1, p.dark], [.7, p.mid], [.4, p.light]]) { c.beginPath(); c.moveTo(x + .3 * k, y * .8); c.quadraticCurveTo(x, y + s * .55 * k, x - 1.0 * k, y + s * (.75 + .2 * Math.sin(time * 20 + i)) * k); c.quadraticCurveTo(x - .55 * k, y + s * .1, x - .6 * k, y * .8); fillPath(c, color); } }); }
      // the front boils: balls of fire rolling over each other, hottest in the middle
      for (const [k, color] of [[1.16, p.dark], [1, p.mid], [.68, p.light], [.38, "#fffbe6"]]) for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + time * 2.4, d = .92 * k, r = (.62 + .16 * Math.sin(time * 17 + i * 2.3)) * k; disc(c, .15 + Math.cos(a) * d * .85, Math.sin(a) * d, r, r, color); }
      disc(c, .15, 0, .62, .62, "#fff");
      embers(c, p, time, 14, long + 1, 3);
    },
  },
  water: {
    bolt(c, p, time) {
      // A drill of water: a hard point, and bands winding back round it.
      softDisc(c, 0, 0, 2.4, p.light, .4);
      const body = (k, color) => { c.beginPath(); c.moveTo(1.75 * k, 0); c.bezierCurveTo(1.1 * k, -1.05 * k, -.5 * k, -1.15 * k, -1.7 * k, -.70 * k); c.quadraticCurveTo(-2.5 * k, -.55 * k, -3.2 * k, (-.25 + .1 * Math.sin(time * 17)) * k); c.quadraticCurveTo(-2.4 * k, 0, -3.0 * k, .42 * k); c.quadraticCurveTo(-2.2 * k, .50 * k, -1.7 * k, .72 * k); c.bezierCurveTo(-.5 * k, 1.15 * k, 1.1 * k, 1.05 * k, 1.75 * k, 0); fillPath(c, color); };
      body(1.09, p.deep); body(1, p.dark); body(.82, p.mid);
      c.lineCap = "round"; for (let i = 0; i < 5; i++) { const u = (time * 2.4 + i / 5) % 1, x = mix(1.35, -2.3, u), r = .95 * Math.sin(Math.PI * clamp01(u * .8 + .16)); c.beginPath(); c.ellipse(x, 0, r * .34, r, .25, -1.35, 1.35); c.strokeStyle = i % 2 ? "#fff" : p.light; c.lineWidth = .15; c.stroke(); }
      c.beginPath(); c.ellipse(.45, -.42, .62, .16, -.28, 0, TAU); c.fillStyle = "#fff"; c.fill();
      drops(c, p, time, 10, 4, 2.4);
    },
    twins(c, p, time) {
      softDisc(c, 0, 0, 1.9, p.light, .4);
      const wob = Math.sin(time * 14) * .07; for (const [k, color] of [[1.08, p.deep], [.98, p.dark], [.80, p.mid]]) { c.beginPath(); c.moveTo(1.12 * k, 0); c.bezierCurveTo(1.1 * k, -.75 * k, .3 * k, (-1.1 + wob) * k, -.35 * k, -.92 * k); c.quadraticCurveTo(-1.2 * k, -.85 * k, -2.1 * k, -.25 * k); c.quadraticCurveTo(-1.3 * k, -.05 * k, -1.75 * k, .42 * k); c.quadraticCurveTo(-1.1 * k, .85 * k, -.35 * k, .94 * k); c.bezierCurveTo(.3 * k, (1.1 - wob) * k, 1.1 * k, .75 * k, 1.12 * k, 0); fillPath(c, color); }
      disc(c, .30, -.38, .40, .20, "#fff"); curl(c, 0, 0, .66, .12, p.light, .3, 1.7);
      c.beginPath(); c.ellipse(-.1, 0, .42, 1.42, .2, time * 12, time * 12 + 3.6); c.strokeStyle = p.light; c.lineWidth = .11; c.stroke(); drops(c, p, time, 7, 3, 2);
    },
    wave(c, p, time) {
      // A breaker: the back rises, the lip throws itself forward, foam follows.
      const lift = Math.sin(time * 6) * .10;
      for (const [k, color] of [[1.05, p.deep], [1, p.dark], [.86, p.mid]]) { at(c, 0, 2.05, 0, () => { c.scale(k, k); c.beginPath(); c.moveTo(-4.4, 0); c.bezierCurveTo(-3.0, -.5, -2.2, -2.6, -1.0, -3.7 - lift); c.bezierCurveTo(.1, -4.6 - lift, 1.7, -4.3 - lift, 2.0, -3.0); c.quadraticCurveTo(2.0, -2.5, 1.55, -2.35); c.bezierCurveTo(1.35, -3.1, .55, -3.0, .35, -2.2); c.bezierCurveTo(.15, -1.3, .7, -.5, 1.6, 0); fillPath(c, color); }); }
      c.lineCap = "round"; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-3.3 + i * .75, 1.9); c.bezierCurveTo(-2.2 + i * .62, 1.2, -1.7 + i * .48, -.2, -.6 + i * .28, -1.2 - lift + i * .16); c.strokeStyle = i % 2 ? "#ffffffcc" : p.light; c.lineWidth = .12; c.stroke(); }
      for (let i = 0; i < 9; i++) { const u = i / 8, x = mix(-1.05, 2.0, u), y = 2.05 - (3.7 + Math.sin(Math.PI * u) * .75 - u * .95) - lift, r = .30 + .10 * Math.sin(time * 12 + i * 2); disc(c, x, y, r, r, "#fff"); }
      for (let i = 0; i < 7; i++) disc(c, 1.5 - i * .55, 1.95 - .12 * Math.abs(Math.sin(time * 9 + i)), .34, .24, i % 2 ? "#fff" : p.light);
      drops(c, p, time, 14, 4.5, 4.4);
    },
    breath(c, p, time, flown) {
      const long = reach(flown), w = q => .26 + .62 * q;
      softDisc(c, 0, 0, 2.4, p.light, .4);
      for (const [k, color] of [[1.14, p.deep], [1, p.dark], [.80, p.mid], [.46, p.light], [.20, "#fff"]]) ribbon(c, long, w, time, color, k, .07, 26);
      c.lineCap = "round"; for (const s of [0, Math.PI]) { c.beginPath(); for (let i = 0; i <= 40; i++) { const q = i / 40, y = Math.sin(q * long * 2.1 - time * 24 + s) * w(q) * 1.22; c[i ? "lineTo" : "moveTo"](-long * (1 - q), y); } c.strokeStyle = s ? "#fff" : p.light; c.lineWidth = .15; c.stroke(); }
      // where it breaks: a crown thrown back from the head
      for (let i = 0; i < 11; i++) { const a = mix(-2.5, 2.5, i / 10), r = 1.35 + .35 * Math.sin(time * 20 + i * 1.7); at(c, .1, 0, a, () => { c.beginPath(); c.moveTo(.2, -.24); c.quadraticCurveTo(r * .7, -.16, r, 0); c.quadraticCurveTo(r * .7, .16, .2, .24); fillPath(c, i % 2 ? p.mid : p.light); }); }
      disc(c, .1, 0, .72, .72, "#fff"); drops(c, p, time, 14, 3.4, 3.4);
    },
  },
  thunder: {
    bolt(c, p, time, flown) {
      // Lightning does not fly: it is already joined to the hand that threw it.
      const beat = Math.floor(time * 24), long = Math.min(7, Math.max(1.5, flown));
      softDisc(c, .2, 0, 2.7, p.mid, .6);
      for (const [w, color, sway] of [[.46, p.dark, .55], [.28, p.mid, .55], [.11, "#fff", .55]]) zigzag(c, -long, 0, .1, 0, beat, w, color, sway, 9);
      for (let i = 0; i < 4; i++) { const x = -long * rand(i, beat + 2), s = i % 2 ? 1 : -1; zigzag(c, x, 0, x + .9, s * (1.2 + rand(i, beat)), beat + i * 7, .12, i % 2 ? "#fff" : p.light, .28, 5); }
      // the point of it: a spitting white-hot tip, never the same twice
      for (const [k, color] of [[1.25, p.dark], [1, p.mid], [.52, "#fff"]]) { c.beginPath(); for (let i = 0; i < 14; i++) { const a = i * TAU / 14, r = (i % 2 ? .52 : 1.05 + .75 * rand(i, beat)) * k; c.lineTo(.1 + Math.cos(a) * r * (Math.cos(a) > 0 ? 1.35 : 1), Math.sin(a) * r); } fillPath(c, color); }
      for (let i = 0; i < 7; i++) { const a = rand(i, beat) * TAU, r = .9 + rand(i, beat + 5) * 1.1; spark(c, Math.cos(a) * r, Math.sin(a) * r, .20, i % 2 ? "#fff" : p.light); }
    },
    twins(c, p, time) {
      const beat = Math.floor(time * 24); softDisc(c, 0, 0, 2.4, p.mid, .6);
      for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + time * 4, r = 1.35 + .55 * rand(i, beat); zigzag(c, Math.cos(a) * .5, Math.sin(a) * .5, Math.cos(a) * r, Math.sin(a) * r, beat + i, .15, i % 2 ? p.light : "#fff", .22, 5); }
      disc(c, 0, 0, .92, .92, p.dark); disc(c, 0, 0, .80, .80, p.mid); disc(c, .06, -.06, .52, .52, "#fff");
      for (let i = 0; i < 2; i++) { c.beginPath(); c.ellipse(0, 0, 1.25, .34, time * 6 + i * 1.5, 0, TAU); c.strokeStyle = i ? "#fff" : p.light; c.lineWidth = .08; c.stroke(); }
      zigzag(c, -2.8, 0, -.8, 0, beat + 9, .13, p.light, .34, 6);
    },
    wave(c, p, time) {
      // A fence of lightning walking forward.
      const beat = Math.floor(time * 20); softDisc(c, 0, 0, 3.2, p.mid, .5);
      for (let i = 3; i >= 0; i--) { const x = .75 - i * .95, tall = 2.6 - i * .28; fade(c, 1 - i * .20, () => { for (const [w, color] of [[.52, p.dark], [.32, p.mid], [.12, "#fff"]]) zigzag(c, x + .25, -tall, x, 2.05, beat + i * 5, w, color, .48, 8); }); if (i < 3) zigzag(c, x, (rand(i, beat) - .5) * 3, x - .95, (rand(i, beat + 3) - .5) * 3, beat + i, .10, p.light, .2, 5); }
      for (let i = 0; i < 9; i++) { const a = Math.PI + rand(i, beat) * Math.PI; spark(c, .6 + Math.cos(a) * 1.6, 2.0 + Math.sin(a) * 1.0, .20, i % 2 ? "#fff" : p.light); }
    },
    breath(c, p, time, flown) {
      const long = reach(flown), beat = Math.floor(time * 24); softDisc(c, 0, 0, 2.6, p.mid, .55);
      for (const [k, color] of [[1.1, p.dark], [.86, p.mid], [.50, p.light], [.24, "#fff"]]) ribbon(c, long, q => .24 + .50 * q, time, color, k, .16, 40);
      for (let i = 0; i < 3; i++) zigzag(c, -long, 0, .2, (i - 1) * .3, beat + i * 11, .14, i % 2 ? "#fff" : p.light, .95, 11);
      for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + time * 5, r = 1.5 + .6 * rand(i, beat); zigzag(c, .1, 0, .1 + Math.cos(a) * r, Math.sin(a) * r, beat + i, .15, i % 2 ? p.light : "#fff", .24, 5); }
      disc(c, .1, 0, .82, .82, p.light); disc(c, .1, 0, .56, .56, "#fff");
    },
  },
  ice: {
    breath(c, p, time, flown) {
      const long = reach(flown), w = q => .20 + 1.25 * q; softDisc(c, 0, 0, 2.6, "#fff", .5);
      fade(c, .55, () => ribbon(c, long, w, time, p.mid, 1.1, .10, 16)); fade(c, .75, () => ribbon(c, long, w, time, p.light, .78, .12, 18)); ribbon(c, long, w, time, "#fff", .30, .10, 20);
      for (let i = 0; i < 16; i++) { const u = (time * 1.9 + i / 16) % 1, x = -long * (1 - u), y = (rand(i, 3) - .5) * 2 * w(u), s = .22 + .42 * u; at(c, x, y, rand(i, 4) * .5 - .25 + (i % 3 ? 0 : time * 6), () => { if (i % 3) { diamond(c, 0, 0, 0, s * 1.5, s * .34, p.dark); diamond(c, 0, 0, 0, s * 1.35, s * .24, i % 2 ? "#fff" : p.mid); } else for (let n = 0; n < 3; n++) diamond(c, 0, 0, n * Math.PI / 3, s, .06, "#fff"); }); }
    },
    wave(c, p, time) {
      // The cold runs along the floor and stands up as it goes.
      softDisc(c, -.3, .4, 3, p.light, .5);
      for (const [i, [x, h, lean]] of [[-2.9, 1.5, -.2], [-2.1, 2.3, -.1], [-1.3, 3.1, .1], [-.5, 3.9, .35], [.35, 4.4, .75], [1.05, 2.6, .9]].entries()) { const g = h * (.94 + .06 * Math.sin(time * 14 + i)), w = .46; c.beginPath(); c.moveTo(x - w - .08, 2.1); c.lineTo(x + lean, 2.1 - g - .16); c.lineTo(x + w + .08, 2.1); fillPath(c, p.dark); c.beginPath(); c.moveTo(x - w, 2.05); c.lineTo(x + lean, 2.1 - g); c.lineTo(x + .05, 2.05); fillPath(c, "#fff"); c.beginPath(); c.moveTo(x + .05, 2.05); c.lineTo(x + lean, 2.1 - g); c.lineTo(x + w, 2.05); fillPath(c, i % 2 ? p.mid : p.light); }
      for (let i = 0; i < 10; i++) { const u = (time * 1.4 + rand(i)) % 1; fade(c, 1 - u, () => diamond(c, 1 - u * 4, 1.6 - rand(i, 2) * 3.4, i, .2, .08, "#fff")); }
    },
  },
  wind: {
    breath(c, p, time, flown) {
      const long = reach(flown); softDisc(c, 0, 0, 2.6, p.light, .45); c.lineCap = "round";
      const n = 11; for (let i = 0; i < n; i++) { const u = (i / n + time * 1.5 / n * 6) % 1, x = -long * (1 - u), r = .28 + 1.35 * u; fade(c, .35 + u, () => { for (const [w, color, lag] of [[.22, p.mid, 0], [.09, "#fff", .5]]) { c.beginPath(); c.ellipse(x, 0, r * .36, r, 0, time * 16 + i + lag, time * 16 + i + lag + 4.2); c.strokeStyle = color; c.lineWidth = w; c.stroke(); } }); }
      for (let i = 0; i < 8; i++) { const u = (time * 2.8 + rand(i)) % 1; fade(c, Math.sin(Math.PI * u), () => diamond(c, -long * (1 - u), (rand(i, 6) - .5) * 2.4 * (u + .2), 0, 1.0, .05, i % 2 ? "#fff" : p.light)); }
    },
  },
  light: {
    breath(c, p, time, flown) {
      const long = reach(flown), hum = 1 + .08 * Math.sin(time * 40); softDisc(c, 0, 0, 3, p.light, .6);
      for (const [k, color, a] of [[1.5, p.mid, .35], [1, p.mid, .9], [.66, p.light, 1], [.32, "#fff", 1]]) fade(c, a, () => { c.beginPath(); c.moveTo(-long, -.22 * k); c.lineTo(0, -.74 * k * hum); c.quadraticCurveTo(.8 * k, 0, 0, .74 * k * hum); c.lineTo(-long, .22 * k); fillPath(c, color); });
      for (let i = 0; i < 5; i++) { const u = (time * 1.9 + i / 5) % 1; fade(c, 1 - u * .6, () => ringStroke(c, -long * (1 - u), 0, .20 + .18 * u, .55 + .75 * u, i % 2 ? "#fff" : p.light, .10)); }
      at(c, .1, 0, time * 2, () => { for (let i = 0; i < 12; i++) diamond(c, Math.cos(i * TAU / 12) * .9, Math.sin(i * TAU / 12) * .9, i * TAU / 12, i % 2 ? .75 : 1.35, .10, i % 2 ? p.light : "#fff"); }); disc(c, .1, 0, .78, .78, "#fff");
    },
    wave(c, p, time) {
      softDisc(c, -.2, 0, 3, p.light, .55);
      for (let i = 3; i >= 0; i--) { const r = 2.35 - i * .34, x = -1.3 - i * .52; fade(c, 1 - i * .20, () => { for (const [w, color] of [[.56, p.dark], [.42, p.mid], [.17, "#fff"]]) { c.beginPath(); c.arc(x, 0, r, -1.12, 1.12); c.strokeStyle = color; c.lineWidth = w; c.lineCap = "round"; c.stroke(); } }); }
      for (let i = 0; i < 9; i++) { const a = -1.1 + i * .275; diamond(c, -1.3 + Math.cos(a) * 2.75, Math.sin(a) * 2.75, a, .42 + .22 * Math.sin(time * 16 + i * 2), .09, i % 2 ? "#fff" : p.light); }
    },
  },
  dark: {
    breath(c, p, time, flown) {
      const long = reach(flown), w = q => .24 + .85 * q; softDisc(c, 0, 0, 2.8, p.dark, .7);
      ribbon(c, long, w, time, p.mid, 1.14, .20, 18); ribbon(c, long, w, time, p.deep, .96, .20, 18); ribbon(c, long, w, time, "#06030c", .62, .18, 21);
      c.lineCap = "round"; for (let s = 0; s < 3; s++) { c.beginPath(); for (let i = 0; i <= 36; i++) { const q = i / 36; c[i ? "lineTo" : "moveTo"](-long * (1 - q), Math.sin(q * long * 1.5 - time * 17 + s * 2.1) * w(q) * 1.25); } c.strokeStyle = s === 1 ? p.light : p.mid; c.lineWidth = .10; c.stroke(); }
      // the front is a hole in the air with claws of shadow turning round it
      for (let i = 0; i < 7; i++) at(c, .1, 0, i * TAU / 7 + time * 7, () => { for (const [k, color] of [[1.12, p.mid], [.90, "#0b0612"]]) { c.beginPath(); c.moveTo(.55, -.42 * k); c.quadraticCurveTo(1.75 * k, -.40, 1.85 * k, .55 * k); c.quadraticCurveTo(1.25 * k, .15, .55, .42 * k); fillPath(c, color); } });
      disc(c, .1, 0, 1.12, 1.12, p.mid); disc(c, .1, 0, 1.0, 1.0, "#06030c"); for (let i = 0; i < 3; i++) curl(c, .1, 0, .78 - i * .22, .09, i % 2 ? p.mid : p.light, -time * 13 + i * 2, 2.4);
    },
    wave(c, p, time) {
      softDisc(c, -.3, 0, 3, p.dark, .65);
      for (let i = 2; i >= 0; i--) fade(c, 1 - i * .28, () => { for (const [k, color] of [[1.06, p.mid], [.94, "#0b0612"]]) { c.beginPath(); c.arc(-1.45 - i * .8, 0, 2.55 * k, -1.2, 1.2); c.arc(-2.3 - i * .8, 0, 2.55 * k, 1.05, -1.05, true); fillPath(c, color); } });
      for (let i = 0; i < 7; i++) { const a = -1 + i / 3, u = (time * 1.6 + rand(i)) % 1; fade(c, 1 - u, () => diamond(c, -1.4 + Math.cos(a) * 2.5 - u * 2, Math.sin(a) * 2.4, 0, .55 * (1 - u * .4), .10, i % 2 ? p.light : p.mid)); }
    },
  },
  aether: {
    wave(c, p, time) {
      // The sky folds: a band of night with stars in it, and a bright edge.
      softDisc(c, -.4, 0, 3.2, p.mid, .55);
      for (const [r, x, color] of [[2.75, -1.7, p.mid], [2.62, -1.75, "#160c34"]]) { c.beginPath(); c.arc(x, 0, r, -1.12, 1.12); c.arc(x - 1.35, 0, r * 1.02, .92, -.92, true); fillPath(c, color); }
      c.beginPath(); c.arc(-1.66, 0, 2.72, -1.1, 1.1); c.strokeStyle = "#fff"; c.lineWidth = .13; c.lineCap = "round"; c.stroke();
      for (let i = 0; i < 14; i++) { const a = (rand(i) - .5) * 2, r = 1.75 + rand(i, 2) * .75; spark(c, -1.75 + Math.cos(a) * r, Math.sin(a) * r, .10 + .13 * Math.abs(Math.sin(time * 9 + i)), i % 3 ? "#fff" : p.light); }
      at(c, .1, -.2, -.35, () => { disc(c, 0, 0, .46, .46, p.light); c.beginPath(); c.ellipse(0, 0, .92, .24, 0, 0, TAU); c.strokeStyle = "#fff"; c.lineWidth = .08; c.stroke(); });
      for (let i = 0; i < 6; i++) { const u = (time * 1.4 + rand(i, 6)) % 1; fade(c, 1 - u, () => spark(c, -1 - u * 2.8, (rand(i, 7) - .5) * 3.4, .24, "#fff")); }
    },
    breath(c, p, time, flown) {
      const long = reach(flown); softDisc(c, 0, 0, 2.8, p.mid, .6);
      for (const [k, color] of [[1.1, p.dark], [.84, p.mid], [.50, p.light], [.22, "#fff"]]) ribbon(c, long, q => .24 + .42 * q, time, color, k, .06, 20);
      for (const s of [0, TAU / 3, 2 * TAU / 3]) for (let i = 0; i < 9; i++) { const q = (i + (time * 5) % 1) / 9, a = q * long * 1.3 - time * 9 + s, y = Math.sin(a) * (.5 + .8 * q), near = Math.cos(a) > 0; fade(c, near ? 1 : .45, () => disc(c, -long * (1 - q), y, near ? .17 : .11, near ? .17 : .11, near ? "#fff" : p.light)); }
      c.lineCap = "round"; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(.1, 0, 1.25 + i * .28, .42 + i * .1, i * 1.05 + time * 1.5, 0, TAU); c.strokeStyle = i % 2 ? "#fff" : p.light; c.lineWidth = .08; c.stroke(); } disc(c, .1, 0, .80, .80, "#1a0f3a"); disc(c, .1, 0, .60, .60, p.mid); spark(c, .1, 0, .95, "#fff", .16);
    },
  },
  flora: {
    breath(c, p, time, flown, tools) {
      const long = reach(flown), w = q => .25 + 1.15 * q; softDisc(c, 0, 0, 2.4, p.light, .4); fade(c, .35, () => ribbon(c, long, w, time, p.light, 1, .10, 14));
      c.lineCap = "round"; for (const s of [0, Math.PI]) for (const [lw, color] of [[.26, p.deep], [.14, p.mid]]) { c.beginPath(); for (let i = 0; i <= 36; i++) { const q = i / 36; c[i ? "lineTo" : "moveTo"](-long * (1 - q), Math.sin(q * long * 1.2 - time * 13 + s) * w(q) * .8); } c.strokeStyle = color; c.lineWidth = lw; c.stroke(); }
      for (let i = 0; i < 20; i++) { const u = (time * 1.9 + i / 20) % 1, a = i * 2.4 + time * 8; tools.leaf(c, -long * (1 - u), Math.sin(a) * w(u) * 1.05, .42 + .55 * u, a, p); }
    },
    wave(c, p, time, flown, tools) {
      softDisc(c, -.3, 0, 3, p.light, .45);
      for (let row = 2; row >= 0; row--) for (let i = 0; i < 9 - row; i++) { const a = (i / (8 - row) - .5) * 2.1, r = 2.3; tools.leaf(c, -1.35 - row * .75 + Math.cos(a) * r, Math.sin(a) * r * 1.12, .92 - row * .14, a + .4 * Math.sin(time * 13 + i + row), p); }
      c.lineCap = "round"; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-1.55 - i * .6, 0, 2.6 - i * .2, -.95, .95); c.strokeStyle = i % 2 ? "#ffffffb0" : p.light; c.lineWidth = .10; c.stroke(); }
    },
  },
  stone: {
    wave(c, p, time) {
      // A landslide, tumbling over itself.
      const rock = (x, y, r, turn, i) => at(c, x, y, turn, () => { for (const [k, color] of [[1.12, p.deep], [.94, i % 2 ? p.mid : p.dark === p.deep ? p.mid : p.dark]]) { c.beginPath(); for (let n = 0; n < 7; n++) { const a = n * TAU / 7, d = r * k * (.82 + .28 * rand(n, i)); c.lineTo(Math.cos(a) * d, Math.sin(a) * d); } fillPath(c, color); } c.beginPath(); c.moveTo(-r * .5, -r * .25); c.lineTo(-r * .05, -r * .62); c.lineTo(r * .42, -r * .35); c.lineTo(0, -r * .05); fillPath(c, p.light); });
      for (let i = 0; i < 7; i++) { const u = (time * 1.6 + rand(i)) % 1; fade(c, .7 * (1 - u), () => disc(c, .6 - u * 4, 1.8 - u * .9 - rand(i, 2) * .6, .55 + u * .7, .40 + u * .5, p.light)); }
      for (const [i, [x, y, r]] of [[-2.7, 1.5, .55], [-2.0, .7, .62], [-1.9, 1.6, .60], [-1.1, -.2, .72], [-.9, 1.3, .80], [-.1, -1.2, .74], [.0, .4, .92], [.6, 1.4, .72], [.85, -.5, .60]].entries()) rock(x, y + .10 * Math.abs(Math.sin(time * 13 + i)), r, time * (6 + rand(i) * 3) + i, i);
      for (let i = 0; i < 8; i++) { const u = (time * 1.8 + rand(i, 4)) % 1; fade(c, 1 - u, () => diamond(c, .9 - u * 2.6, -1.6 + rand(i) * 2.6 - Math.sin(Math.PI * u) * .9, time * 8 + i, .20, .14, i % 2 ? p.mid : p.light)); }
    },
    breath(c, p, time, flown) {
      const long = reach(flown); for (let i = 0; i < 7; i++) { const u = (time * 1.5 + i / 7) % 1; fade(c, .55 * (1 - u * .5), () => disc(c, -long * (1 - u), (rand(i) - .5) * .9, .35 + .75 * u, .30 + .55 * u, p.light)); }
      for (let i = 0; i < 15; i++) { const u = (time * 2 + i / 15) % 1, r = .20 + .48 * u; at(c, -long * (1 - u), (rand(i, 3) - .5) * 2.1 * u, time * 11 + i, () => { for (const [k, color] of [[1.14, p.deep], [.92, i % 2 ? p.mid : p.light]]) { c.beginPath(); for (let n = 0; n < 6; n++) { const a = n * TAU / 6, d = r * k * (.80 + .32 * rand(n, i)); c.lineTo(Math.cos(a) * d, Math.sin(a) * d); } fillPath(c, color); } }); }
    },
  },
  steel: {
    wave(c, p, time) {
      // A wall of blades, edge first.
      for (let i = 0; i < 9; i++) { const u = i - 4, x = .75 - Math.abs(u) * .34 + .12 * Math.sin(time * 18 + i * 2), y = u * .56, long = 1.55 - Math.abs(u) * .10; at(c, x, y, u * .055, () => { diamond(c, -long * 1.9, 0, 0, .9, .035, "#fff"); c.beginPath(); c.moveTo(long, 0); c.lineTo(long * .25, -.27); c.lineTo(-long, -.13); c.lineTo(-long * .8, 0); c.lineTo(-long, .13); c.lineTo(long * .25, .27); fillPath(c, p.dark); c.beginPath(); c.moveTo(long * .94, -.01); c.lineTo(long * .25, -.20); c.lineTo(-long * .9, -.08); c.lineTo(-long * .74, -.01); fillPath(c, "#fff"); c.beginPath(); c.moveTo(long * .94, .01); c.lineTo(long * .25, .20); c.lineTo(-long * .9, .08); c.lineTo(-long * .74, .01); fillPath(c, p.mid); }); }
    },
    breath(c, p, time, flown) {
      const long = reach(flown); for (let i = 0; i < 20; i++) { const u = (time * 2.6 + i / 20) % 1, y = (rand(i, 3) - .5) * 2.3 * (.15 + u), s = .55 + .55 * u; at(c, -long * (1 - u), y, y * .10, () => { diamond(c, -s * 1.4, 0, 0, s * .8, .03, "#fff"); diamond(c, 0, 0, 0, s, .17, p.dark); diamond(c, 0, -.02, 0, s * .88, .10, i % 2 ? "#fff" : p.mid); }); }
    },
  },
  neutral: {
    breath(c, p, time, flown) {
      const long = reach(flown); softDisc(c, 0, 0, 2.8, p.light, .55);
      for (const [k, color] of [[1.12, p.dark], [.92, p.mid], [.52, "#fff"]]) ribbon(c, long, q => .24 + .62 * q, time, color, k, .05, 30);
      for (let i = 0; i < 5; i++) { const u = (time * 2.2 + i / 5) % 1; ringStroke(c, -long * (1 - u), 0, .16 + .16 * u, .5 + .7 * u, i % 2 ? "#fff" : p.mid, .11); } disc(c, .1, 0, 1.02, 1.02, p.mid); disc(c, .1, 0, .74, .74, "#fff");
    },
  },
};
function drops(c, p, time, count, long, tall) { for (let i = 0; i < count; i++) { const u = (time * (1.5 + rand(i)) + rand(i, 3)) % 1, x = .4 - u * long, y = (rand(i, 5) - .5) * tall * (1 + u * .4) + u * u * .8, r = .17 * (1 - u * .4); fade(c, 1.1 - u, () => at(c, x, y, -Math.PI / 2 - .4 + u * .6, () => { c.beginPath(); c.moveTo(0, -r * 2); c.quadraticCurveTo(r * 1.1, 0, 0, r); c.quadraticCurveTo(-r * 1.1, 0, 0, -r * 2); fillPath(c, i % 3 ? p.light : "#fff"); })); } }

// What a blow leaves in the air where it lands. Units of the fighter's own size.
export const ACCENT = {
  fire(c, x, y, r, time, q, ink, p) {
    const open = easeOut(q), layers = [[1, p.deep], [.86, p.dark], [.66, p.mid], [.42, p.light], [.22, "#fffbe6"]];
    fade(c, pulse(q) * 1.3, () => { for (const [k, color] of layers) { c.beginPath(); for (let i = 0; i < 20; i++) { const a = i * TAU / 20 - .3, long = i % 2 ? .52 : 1.05 + .30 * Math.sin(time * 22 + i * 1.7), s = r * k * (.45 + .75 * open) * long; c.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s - (i % 2 ? 0 : r * .16 * open)); } fillPath(c, color); }
      for (let i = 0; i < 3; i++) curl(c, x, y, r * (.95 + i * .20) * (.5 + .7 * open), r * .10 * (1 - q * .6), i % 2 ? p.light : p.mid, time * 15 + i * 2.1, 1.7); });
    for (let i = 0; i < 10; i++) { const a = mix(-2.9, .4, rand(i, 2)), d = r * (.6 + 1.5 * open * rand(i, 4)); fade(c, 1 - q, () => diamond(c, x + Math.cos(a) * d, y + Math.sin(a) * d - r * .3 * q, a, r * .13, r * .05, i % 2 ? p.light : p.mid)); }
  },
  water(c, x, y, r, time, q, ink, p) {
    const open = easeOut(q); fade(c, pulse(q) * 1.3, () => { for (let i = 0; i < 9; i++) { const a = mix(-3.0, .15, i / 8), long = r * (1.15 + .35 * Math.sin(i * 2.6)) * (.4 + .9 * open); at(c, x, y + r * .25, a, () => { for (const [k, color] of [[1, p.dark], [.78, p.mid], [.42, "#fff"]]) { c.beginPath(); c.moveTo(0, -r * .10 * k); c.quadraticCurveTo(long * .55, -r * .07 * k, long * .82, -r * .19 * k); c.arc(long * .82, 0, r * .19 * k, -Math.PI / 2, Math.PI / 2); c.quadraticCurveTo(long * .55, r * .07 * k, 0, r * .10 * k); fillPath(c, color); } }); } c.beginPath(); c.ellipse(x, y, r * .42 * (.6 + open), r * (.6 + open * .55), .15, -1.5, 1.7); c.strokeStyle = p.light; c.lineWidth = r * .13 * (1 - q * .5); c.lineCap = "round"; c.stroke(); });
    for (let i = 0; i < 9; i++) { const a = mix(-2.9, 0, rand(i, 2)), d = r * (.5 + 1.6 * open), s = r * .075; fade(c, 1 - q, () => disc(c, x + Math.cos(a) * d * (.6 + .6 * rand(i, 3)), y + Math.sin(a) * d * .9 + r * 1.1 * q * q, s, s * 1.3, i % 2 ? p.light : "#fff")); }
  },
  ice(c, x, y, r, time, q, ink, p) {
    const open = easeOut(clamp01(q * 1.6)); fade(c, (1 - q) * 1.8, () => { for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .25, long = r * (i % 2 ? .85 : 1.35) * open; at(c, x + Math.cos(a) * long * .5, y + Math.sin(a) * long * .5, a, () => { diamond(c, 0, 0, 0, long * .62, r * .17, p.dark); diamond(c, 0, 0, 0, long * .56, r * .13, i % 2 ? p.light : p.mid); diamond(c, 0, -r * .03, 0, long * .46, r * .05, "#fff"); }); } });
    for (let i = 0; i < 7; i++) { const a = rand(i, 3) * TAU, d = r * (.5 + 1.4 * easeOut(q)); fade(c, 1 - q, () => { for (let n = 0; n < 3; n++) diamond(c, x + Math.cos(a) * d, y + Math.sin(a) * d + r * .4 * q, n * Math.PI / 3 + time, r * .10, r * .018, "#fff"); }); }
  },
  light(c, x, y, r, time, q, ink, p) {
    const open = easeOut(q); fade(c, pulse(q) * 1.3, () => { for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + .1, d = r * .75 * open; diamond(c, x + Math.cos(a) * d, y + Math.sin(a) * d, a, r * (i % 2 ? .38 : .78), r * .055, i % 2 ? p.light : "#fff"); } ringStroke(c, x, y, r * (.4 + .8 * open), r * (.4 + .8 * open), p.mid, r * .09 * (1 - q)); });
  },
  dark(c, x, y, r, time, q, ink, p) {
    const open = easeOut(q); fade(c, pulse(q) * 1.3, () => { for (let i = 0; i < 3; i++) { const a = -.9 + i * .55; at(c, x, y, a, () => { for (const [k, color] of [[1, p.mid], [.62, "#0b0612"]]) { c.beginPath(); c.moveTo(-r * 1.1 * open, 0); c.quadraticCurveTo(0, -r * .26 * k, r * 1.25 * open, 0); c.quadraticCurveTo(0, r * .10 * k, -r * 1.1 * open, 0); fillPath(c, color); } }); } });
    for (let i = 0; i < 8; i++) { const a = rand(i, 2) * TAU, d = r * (.4 + 1.1 * open), s = r * .20 * (1 - q); fade(c, .9 - q * .8, () => { disc(c, x + Math.cos(a) * d, y + Math.sin(a) * d - r * .4 * q, s * 1.15, s * 1.15, p.mid); disc(c, x + Math.cos(a) * d, y + Math.sin(a) * d - r * .4 * q, s, s, "#0b0612"); }); }
  },
  aether(c, x, y, r, time, q, ink, p) {
    const open = easeOut(q); fade(c, pulse(q) * 1.3, () => { for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(x, y, r * (.55 + .75 * open), r * .26 * (.6 + open), i * 1.05 + time * 2, 0, TAU); c.strokeStyle = i % 2 ? "#fff" : p.light; c.lineWidth = r * .055; c.stroke(); } for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + time * 6; spark(c, x + Math.cos(a) * r * (.4 + .9 * open), y + Math.sin(a) * r * (.4 + .9 * open), r * .20, i % 2 ? "#fff" : p.mid); } });
  },
  stone(c, x, y, r, time, q, ink, p) {
    const open = easeOut(q); for (let i = 0; i < 9; i++) { const a = mix(-2.9, .2, rand(i, 2)), d = r * (.4 + 1.5 * open * (.5 + rand(i, 3))), s = r * (.10 + .15 * rand(i, 6)); fade(c, 1.4 - q * 1.4, () => at(c, x + Math.cos(a) * d, y + Math.sin(a) * d + r * 1.2 * q * q, time * 7 + i, () => { c.beginPath(); for (let n = 0; n < 5; n++) c.lineTo(Math.cos(n * TAU / 5) * s * 1.15, Math.sin(n * TAU / 5) * s); fillPath(c, p.deep); c.beginPath(); for (let n = 0; n < 5; n++) c.lineTo(Math.cos(n * TAU / 5) * s * .85, Math.sin(n * TAU / 5) * s * .72); fillPath(c, i % 2 ? p.mid : p.light); })); }
  },
  flora(c, x, y, r, time, q, ink, p, tools) {
    const open = easeOut(q); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + time * 2.5, d = r * (.35 + 1.0 * open); fade(c, 1.3 - q * 1.3, () => tools.leaf(c, x + Math.cos(a) * d, y + Math.sin(a) * d * .9, r * .40, a + 1.2, p)); }
  },
};
