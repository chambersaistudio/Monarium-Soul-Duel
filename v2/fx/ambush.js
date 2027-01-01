// Behind You (crew-lines.js): the user jumps off its own side of the screen, through a gate of
// shadow, and is thrown out of a second gate at the back of its opponent, fist first. Then it goes
// back the way it came. The gates fall apart into black fog. Presentation only.
import { TAU, clamp01, easeOut, rand, smooth, ringStroke, softDisc } from "./kit.js";
export { AMBUSH, backAt } from "../ambush.js";
import { AMBUSH, backAt } from "../ambush.js";
import { COMBAT } from "../combat-rules.js";
const HOME = .15; // how long it takes to land on its own mark again
// Where the body is: `at` names the gate it belongs to, `k` is 0 on its mark and 1 in the middle of
// that gate, `side` is the way it looks, `lift` how high it is in body heights.
export function ambushView(act) {
  if (!act?.technique?.behind) return null;
  const own = act.from ?? act.dir, s = act.approachTime;
  if (act.phase === "startup") return { at: "home", k: 0, side: -own, alpha: 1, pose: "a1", lift: 0 };
  if (act.phase === "approach") {
    if (s < AMBUSH.leave) { const u = s / AMBUSH.leave; return { at: "home", k: 1.35 * u ** 1.25, side: -own, alpha: 1, pose: u < .22 ? "a4" : "a3", lift: .24 * Math.sin(Math.PI * Math.min(1, u * .9 + .06)), ghosts: u }; }
    if (s < AMBUSH.enter) return { alpha: 0, side: -own };
    const u = clamp01((s - AMBUSH.enter) / (AMBUSH.time - AMBUSH.enter)); return { at: "back", k: 1.35 - .80 * u, side: -own, alpha: 1, pose: "t4", lift: .25, ghosts: 1 };
  }
  const t = act.t / act.duration, back = backAt(act), end = act.contacts.at(-1), after = (t - end) * act.duration;
  // The last stretch is flown at full speed, right into the hit.
  if (after < 0) { const u = clamp01(-after / Math.max(.02, COMBAT.arrival.technique)); return { at: "back", k: .55 * u, side: -own, alpha: 1, pose: "t4", lift: .23 + .02 * u, ghosts: 1 }; }
  if (after < .11) return { at: "back", k: -.10 * clamp01(after / .05), side: -own, alpha: 1, pose: "t4", lift: .23 - .04 * clamp01(after / .11) };
  if (t < back) { const u = clamp01((after - .11) / ((back - end) * act.duration - .11)); return { at: "back", k: 1.35 * u * u, side: -own, alpha: 1, pose: "a4", lift: .19 + .10 * Math.sin(Math.PI * u) }; }
  const u = clamp01((t - back) * act.duration / HOME); return { at: "home", k: 1.35 * (1 - easeOut(u)), side: own, alpha: 1, pose: u < .8 ? "a3" : "a1", lift: .20 * Math.sin(Math.PI * (1 - u) * .9), ghosts: 1 - u };
}
// How far each gate is open (0 to 1), and how much fog it leaves (1 down to 0) once it has shut.
export function gatesOf(act) {
  if (!act?.technique?.behind) return null; const s = act.approachTime, t = act.t, back = backAt(act) * act.duration, hit = act.contacts.at(-1) * act.duration, away = act.phase === "approach", gone = act.phase === "attack";
  const gate = (from, until, now) => now < from ? { open: 0, fog: 0 } : { open: smooth(clamp01((now - from) / .10)) * (1 - smooth(clamp01((now - until) / .12))), fog: now > until ? 1 - clamp01((now - until) / .42) : 0 };
  const first = away || act.phase === "startup" ? gate(-.05, AMBUSH.leave + .02, away ? s : t - .06) : t > back - .10 ? gate(back - .10, back + HOME, t) : gate(-1, AMBUSH.leave + .02, s + Math.max(0, t - (hit - .05)));
  return { home: first, back: gone ? gate(-1, back - .02, t) : away ? gate(AMBUSH.enter - .10, 99, s) : { open: 0, fog: 0 } };
}
// A standing gate of shadow. (x, floor) is its foot and `h` how tall the user is.
export function drawGate(c, x, floor, h, { open, fog }, time, seed = 0) {
  if (open > .02) {
    const w = h * .205 * open, tall = h * .43 * (.5 + .5 * open), cy = floor - h * .42; c.save(); softDisc(c, x, cy, h * .62 * open, "#7a2bff", .55);
    const edge = (grow, color, wild) => { c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, r = grow * (1 + wild * (Math.sin(a * 5 + time * 9 + seed) * .5 + Math.sin(a * 9 - time * 13) * .5)); c.lineTo(x + Math.cos(a) * w * r, cy + Math.sin(a) * tall * r); } c.closePath(); c.fillStyle = color; c.fill(); };
    edge(1.30, "#2a0d52", .12); edge(1.16, "#8b3dff", .09); edge(1.03, "#e0c2ff", .05); edge(.96, "#07020d", .05);
    for (let i = 0; i < 4; i++) { const q = 1 - (time * .9 + i / 4) % 1; c.globalAlpha = (1 - q) * .9; c.save(); c.translate(x, cy); c.scale(w * q * .95, tall * q * .95); c.rotate(time * 2 + i); ringStroke(c, 0, 0, 1, 1, "#6d22d6", .07, i, i + 3.6); c.restore(); }
    c.globalAlpha = 1; for (let i = 0; i < 9; i++) { const a = rand(i, seed) * TAU + time * 1.4, u = (time * 1.3 + rand(i, seed + 3)) % 1, r = 1.1 + .55 * u; c.globalAlpha = (1 - u) * open; c.fillStyle = i % 3 ? "#1b0a30" : "#8b3dff"; c.beginPath(); c.ellipse(x + Math.cos(a) * w * r, cy + Math.sin(a) * tall * r - h * .10 * u, h * .050 * (1 - u * .6), h * .034 * (1 - u * .6), a, 0, TAU); c.fill(); }
    c.restore();
  }
  if (fog > 0) { c.save(); for (let i = 0; i < 12; i++) { const a = rand(i, seed + 5) * TAU, out = 1 - fog, px = x + Math.cos(a) * h * (.10 + .34 * out) * (.5 + .7 * rand(i, 8)), py = floor - h * (.14 + .62 * rand(i, 6)) - h * .16 * out, r = h * (.15 + .09 * rand(i, 7)) * (.6 + .6 * out), g = c.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(${i % 3 ? "20,7,36" : "92,38,178"},${.72 * fog})`); g.addColorStop(1, "rgba(30,10,54,0)"); c.fillStyle = g; c.beginPath(); c.arc(px, py, r, 0, TAU); c.fill(); } c.restore(); }
}
// The blow itself: a black star with a white heart, a ring that bursts open, and the air torn
// along the way it went. `age` runs in seconds from the hit.
export function drawSlam(c, x, y, size, dir, age) {
  const k = clamp01(age / .30); if (age < 0 || k >= 1) return; c.save(); c.translate(x, y); c.globalAlpha *= 1 - k * k; const r = size * (.20 + .26 * easeOut(clamp01(k * 1.8)));
  softDisc(c, 0, 0, r * 1.7, "#8b3dff", .7 * (1 - k));
  for (const [m, color, turn] of [[1.28, "#8b3dff", 0], [1.06, "#12061f", .1], [.60, "#e7ccff", .25], [.36, "#ffffff", .1]]) { c.fillStyle = color; c.beginPath(); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU + turn, q = r * m * (i % 2 ? .42 : i % 4 ? .78 : 1.12); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fill(); }
  for (const [m, color, w] of [[1, "#12061f", .050], [1, "#c9a0ff", .022]]) ringStroke(c, 0, 0, r * (1.0 + 1.1 * easeOut(k)) * m, r * (1.0 + 1.1 * easeOut(k)) * m, color, size * w * (1 - k));
  for (let i = 0; i < 9; i++) { const yy = (i / 8 - .5) * size * .60, from = size * (.10 + .55 * easeOut(k)), long = size * (.34 + .22 * rand(i)) * (1 - k); c.fillStyle = i % 2 ? "#12061f" : "#b678ff"; c.beginPath(); c.moveTo(dir * (from - long * .35), yy * .9); c.lineTo(dir * (from + long * .2), yy - size * .016); c.lineTo(dir * (from + long), yy * 1.25); c.lineTo(dir * (from + long * .2), yy + size * .016); c.fill(); }
  c.restore();
}
