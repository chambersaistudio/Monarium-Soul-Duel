// Umbralord's wings. He has none: these are dark Aura in the shape of a demon's wings (sheet t,
// four drawings), and they are only there while he flies or uses them. They grow out of his
// back, beat, burn at the edges and come apart again. Presentation only.
import { TAU, clamp01, rand, diamond, ringStroke, softDisc, smooth, phase } from "./kit.js";
import { FLIGHT, flying } from "../support.js";
// Where his shoulder blades are in every drawing, in 64ths of the cell (the feet are at 32, 56.25).
const BACK = Object.fromEntries("a1 30 33,a2 31 31,a3 33 31,a4 33 32,a5 29 27,a6 31 28,a7 31 27,a8 28 27,b1 31 27,b2 32 26,b3 31 31,b4 30 25,b5 31 27,b6 32 26,b7 31 30,b8 32 24,c1 31 19,c2 32 19,c3 32 26,c4 32 24,c5 33 27,c6 30 23,c7 31 29,c8 31 29,s1 31 25,s2 33 29,s3 35 33,s4 32 34,s5 26 31,s6 35 26,s7 33 31,s8 31 26".split(",").map(row => { const [pose, x, y] = row.split(" "); return [pose, [Number(x), Number(y)]]; }));
export const AURA_WINGS = Object.freeze({ umbralord: BACK });
// One beat: raised, spread, down, folded. `u` runs 0 to 1.
const BEAT = [[0, 1], [.30, 2], [.44, 3], [.72, 4], [.90, 1]];
const drawingAt = u => BEAT.filter(([from]) => u >= from).at(-1)[1];
// How open they are (0 to 1) and which drawing shows, or null when he has none right now.
export function wingsOf(skin, actor, clock) {
  if (!AURA_WINGS[skin]) return null;
  const act = actor.act, move = act?.technique?.wings;
  if (move) {
    // Raised before every gust, and down with it.
    const t = act.t / act.duration, next = act.shots.find(at => at > t), last = act.shots.filter(at => at <= t).at(-1), since = last === undefined ? 1 : (t - last) * act.duration, until = next === undefined ? 1 : (next - t) * act.duration;
    const n = since < .05 ? 2 : since < .24 ? 3 : until < .22 ? 1 : since < .36 ? 4 : drawingAt(clock * 2.2 % 1);
    return { n, open: smooth(clamp01(Math.min(act.t / .16, (act.duration - act.t) / .22))), gust: Math.max(0, 1 - since / .3) };
  }
  if (!flying(actor)) return null;
  const f = actor.aloft, busy = act && act.kind !== "defense" ? 1 : 0;
  return { n: drawingAt(clock * (busy ? 3.1 : 2.1) % 1), open: smooth(clamp01(Math.min(f.time / (FLIGHT.rise * .8), f.left / (FLIGHT.rise * .8)))), gust: 0 };
}
// In the body's own space: feet at 0, one unit is the size of the cell, facing right. `paint`
// stamps drawing n with its root on the given point.
export function drawAuraWings(c, wings, pose, time, paint) {
  const key = pose.clip.slice(-1) + (pose.frame + 1), spot = BACK[key]; if (!wings || !spot || wings.open <= .02) return;
  const x = (spot[0] - 32) / 64, y = (spot[1] - 56.25) / 64, grow = 1.34 * (.35 + .65 * wings.open) * (1 + .05 * wings.gust);
  c.save(); c.translate(x, y);
  softDisc(c, 0, -.06, .62 * wings.open, "#7a2bff", .42);
  // The Aura they are made of never holds still: two loose copies drift off behind them.
  for (const [k, a] of [[1, .20], [2, .11]]) { c.save(); c.globalAlpha *= a * wings.open; c.translate(-.02 * k, -.018 * k + .008 * Math.sin(time * 13 + k)); c.rotate(.03 * Math.sin(time * 7 + k * 2)); paint(wings.n, grow * (1 + .05 * k)); c.restore(); }
  c.save(); c.globalAlpha *= Math.min(1, wings.open * 1.4) * (.93 + .07 * Math.sin(time * 17)); paint(wings.n, grow); c.restore();
  for (let i = 0; i < 12; i++) { const u = (time * (.9 + .5 * rand(i, 5)) + rand(i)) % 1, side = i % 2 ? 1 : -1; c.save(); c.globalAlpha *= (1 - u) * wings.open; diamond(c, side * (.12 + .46 * rand(i, 2)) - .05 * u, -.30 + .34 * rand(i, 3) - .20 * u, TAU / 4 + side * .3, .045 * (1 - u) + .008, .013, i % 3 ? "#a855f7" : "#14061f"); c.restore(); }
  c.restore();
}
// What comes off one beat: a vortex of dark Aura that stands on the ground and runs at somebody.
// (x, floor) is its foot, `h` how tall it is, `age` how long it has been turning.
export function drawDarkTwister(c, x, floor, h, dir, n, time, age = 1) {
  const g = smooth(clamp01(age / .22)), turns = 15, lean = dir * h * .10; c.save(); c.translate(x, floor); c.lineCap = "round";
  c.save(); c.scale(1, .2); softDisc(c, 0, 0, h * .42, "#12061f", .75); c.restore(); softDisc(c, 0, -h * .5, h * .62, "#6d1fe0", .38);
  const at = q => [lean * (q * q - .15) + Math.sin(time * 9 + q * 6 + n) * h * .035 * (.3 + q), -q * h * g, h * (.055 + .27 * q ** 1.3) * g];
  // The body: black, so that the rings on it read.
  c.beginPath(); for (let i = 0; i <= 12; i++) { const [cx, y, r] = at(i / 12); c.lineTo(cx - r, y); } for (let i = 12; i >= 0; i--) { const [cx, y, r] = at(i / 12); c.lineTo(cx + r, y); } c.closePath(); c.globalAlpha *= .86; c.fillStyle = "#160726"; c.fill(); c.globalAlpha /= .86;
  for (let i = 0; i < turns; i++) { const q = (i + .3) / turns, [cx, y, r] = at(q), a = time * dir * (17 - q * 5) + i * 1.1; for (const [w, color, off, long] of [[.036, "#0b0313", 0, 4.8], [.022, i % 3 ? "#6a22e0" : "#a855f7", .25, 3.6], [.007, "#ead6ff", .9, 1.3]]) ringStroke(c, cx, y, r, r * .27, color, h * w * (.45 + .75 * q), a + off, a + off + long); }
  // Three claws of Aura torn loose at the top, lightning inside, and the floor coming along.
  for (let i = 0; i < 5; i++) { const a = time * 8 * dir + i * TAU / 5, [cx, y, r] = at(1); c.save(); c.translate(cx + Math.cos(a) * r, y + Math.sin(a) * r * .27); c.rotate(Math.atan2(Math.cos(a) * .27, -Math.sin(a)) + (dir < 0 ? Math.PI : 0)); for (const [k, color] of [[1.25, "#8b3dff"], [1, "#12061f"]]) { c.beginPath(); c.moveTo(-h * .05, h * .03 * k); c.quadraticCurveTo(h * .05, -h * .02, h * .15 * k, -h * .07 * k); c.quadraticCurveTo(h * .07, h * .05, -h * .05, h * .03 * k); c.fillStyle = color; c.fill(); } c.restore(); }
  if (Math.floor(time * 16 + n) % 3) { const seed = Math.floor(time * 16); c.lineJoin = "miter"; for (const [w, color] of [[.020, "#a855f7"], [.007, "#f6ecff"]]) { c.strokeStyle = color; c.lineWidth = h * w; c.beginPath(); for (let i = 0; i <= 11; i++) { const [cx, y, r] = at(.92 - i * .08); c.lineTo(cx + (rand(i, seed) - .5) * r * 1.3, y + (rand(i, seed + 5) - .5) * h * .05); } c.stroke(); } }
  for (let i = 0; i < 14; i++) { const u = (time * 1.1 + rand(i)) % 1, a = time * dir * 10 + i * 2.1, [cx, y, r] = at(u); c.save(); c.globalAlpha *= 1 - u * .8; diamond(c, cx + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * .3, a, h * .030, h * .011, i % 2 ? "#c184ff" : "#1b0a30"); c.restore(); }
  for (let i = 0; i < 6; i++) { const u = (time * 2.2 + i / 6) % 1, s = i % 2 ? 1 : -1; c.save(); c.globalAlpha *= (1 - u) * .8; c.fillStyle = i % 3 ? "#3a1a63" : "#7a4bb8"; c.beginPath(); c.ellipse(s * h * (.06 + .22 * u), -h * .035 * (1 + u), h * .055 * (1 - u * .5), h * .035 * (1 - u * .5), 0, 0, TAU); c.fill(); c.restore(); }
  c.restore();
}
