// Malakuro's staff (third form only). Five Seasons: five balls of weather hang over his head, and
// every swing sends one. Phantom Cage: a beam from the head of the staff, and a cage of ghost fire
// for whoever it hits. Hall of Masks: his own shadows, all pointing at the same place.
// Presentation only; the rules are in duel.js and conditions.js.
import { TAU, clamp01, rand, smooth, easeOut, diamond, ringStroke, softDisc, lick } from "./kit.js";
import { SEASONS } from "../seasons.js";
const INK = { wind: ["#e9fff7", "#7fe3c4", "#1f7f6a"], water: ["#e4fbff", "#45b9ff", "#124f9e"], flora: ["#f2ffd0", "#7ddc3f", "#236b22"], stone: ["#f6ead2", "#c49a5f", "#5d4225"], thunder: ["#fffbd0", "#ffd83a", "#8a5a00"], ghost: ["#fff0f8", "#ff3d92", "#5b0f35"] };
// A ball of weather, one unit wide.
export function drawWeatherOrb(c, kind, x, y, r, time) {
  const [hot, mid, deep] = INK[kind]; softDisc(c, x, y, r * 2.1, mid, .55); c.save(); c.translate(x, y); c.scale(r, r);
  for (const [k, color] of [[1.14, deep], [1, mid]]) { c.fillStyle = color; c.beginPath(); c.arc(0, 0, k, 0, TAU); c.fill(); }
  c.save(); c.beginPath(); c.arc(0, 0, .98, 0, TAU); c.clip(); c.strokeStyle = hot; c.fillStyle = hot; c.lineCap = "round"; c.lineWidth = .17;
  if (kind === "wind") for (let i = 0; i < 3; i++) { c.beginPath(); c.arc((i - 1) * .18, (i - 1) * .42, .52, time * 7 + i, time * 7 + i + 3.6); c.stroke(); }
  if (kind === "water") for (let i = 0; i < 3; i++) { c.beginPath(); for (let k = -6; k <= 6; k++) c.lineTo(k / 6, (i - 1) * .5 + .14 * Math.sin(k * .9 + time * 8 + i)); c.stroke(); }
  if (kind === "flora") for (let i = 0; i < 4; i++) { c.save(); c.rotate(time * 1.6 + i * TAU / 4); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(.36, -.34, .80, 0); c.quadraticCurveTo(.36, .34, 0, 0); c.fill(); c.restore(); }
  if (kind === "stone") { c.fillStyle = deep; for (let i = 0; i < 4; i++) { const a = time * 1.2 + i * 1.7; c.beginPath(); c.moveTo(Math.cos(a) * .2, Math.sin(a) * .2); c.lineTo(Math.cos(a + .25) * .95, Math.sin(a + .25) * .95); c.lineTo(Math.cos(a + .55) * .95, Math.sin(a + .55) * .95); c.closePath(); c.fill(); } c.fillStyle = hot; c.beginPath(); c.ellipse(-.3, -.4, .34, .16, -.6, 0, TAU); c.fill(); }
  if (kind === "thunder") { const s = Math.floor(time * 14); c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo((rand(i, s) - .5) * 1.1, i * .4 - 1); c.stroke(); }
  c.restore(); c.globalAlpha *= .9; c.fillStyle = "#fff"; c.beginPath(); c.ellipse(-.38, -.46, .22, .12, -.6, 0, TAU); c.fill(); c.restore();
}
// The ones that are still waiting, in an arc over his head. The next one swells before it goes.
export function drawSeasonArc(c, act, x, top, size, dir, time) {
  const t = act.t / act.duration, come = smooth(clamp01(act.t / .22)), left = SEASONS.length - act.shotIndex; if (left <= 0) return;
  for (let i = act.shotIndex; i < SEASONS.length; i++) {
    const a = -Math.PI / 2 + dir * (2 - i) * -.50, soon = i === act.shotIndex ? clamp01(1 - (act.shots[i] - t) * act.duration / .45) : 0, r = size * (.40 + .015 * Math.sin(time * 3 + i));
    drawWeatherOrb(c, SEASONS[i], x + Math.cos(a) * r * come, top + size * .30 + Math.sin(a) * r * 1.02 * come, size * (.048 + .030 * soon) * come, time + i);
  }
}
// What each one turns into on its way: big, slow enough to read, and never twice the same shape.
export function drawSeasonShot(c, kind, x, y, ground, r, dir, time, flown) {
  const [hot, mid, deep] = INK[kind], g = smooth(clamp01(.35 + flown * .12)), u = r * g; c.save(); c.lineCap = c.lineJoin = "round";
  if (kind === "wind") { // a whirlwind lying on its side
    c.translate(x, y); c.scale(dir * u, u); softDisc(c, 0, 0, 2.1, mid, .45);
    for (let i = 0; i < 9; i++) { const q = i / 8, px = -2.3 + 2.9 * q, h = .28 + 1.35 * q; for (const [w, color, o] of [[.20, deep, 0], [.13, mid, .2], [.05, "#ffffff", .7]]) ringStroke(c, px + .12 * Math.sin(time * 15 + i), .06 * Math.sin(time * 12 + i), h * .34, h, color, w * (.5 + q * .7), time * (16 - q * 5) + i * .9 + o, time * (16 - q * 5) + i * .9 + o + 4.2); }
    for (let i = 0; i < 8; i++) { const v = (time * 2 + rand(i)) % 1; c.globalAlpha = 1 - v; diamond(c, 1 - 3.6 * v, (rand(i, 2) - .5) * 2.4, 0, .30, .05, i % 2 ? "#fff" : mid); }
  } else if (kind === "water") { // a wave as tall as he is, rolling along the floor
    const h = u * 3.0; c.translate(x, ground); c.scale(dir * h, h);
    for (const [k, color] of [[1.07, deep], [1, mid]]) { c.fillStyle = color; c.beginPath(); c.moveTo(-1.35, .02); c.bezierCurveTo(-.85, -.08, -.55, -.95 * k, .02, -1.0 * k); c.bezierCurveTo(.42, -1.02 * k, .58, -.72, .40, -.55); c.bezierCurveTo(.34, -.72, .10, -.72, .10, -.44); c.bezierCurveTo(.10, -.20, .28, -.04, .50, .02); c.closePath(); c.fill(); }
    c.strokeStyle = "#bff0ff"; for (let i = 0; i < 3; i++) { c.lineWidth = .030; c.beginPath(); c.moveTo(-.95 + i * .22, -.06); c.bezierCurveTo(-.60 + i * .20, -.20, -.42 + i * .16, -.74 + i * .1, -.02 + i * .03, -.84 + i * .14); c.stroke(); }
    c.fillStyle = "#ffffff"; for (let i = 0; i < 11; i++) { const a = -2.5 + i * .30, w = .07 + .025 * Math.sin(time * 14 + i); c.beginPath(); c.arc(.16 + Math.cos(a) * .36, -.72 + Math.sin(a) * .30, w, 0, TAU); c.fill(); }
    for (let i = 0; i < 9; i++) { const v = (time * 1.9 + rand(i)) % 1; c.globalAlpha = 1 - v; c.fillStyle = i % 2 ? "#fff" : "#9fe6ff"; c.beginPath(); c.arc(.30 + .5 * v, -.9 - .35 * Math.sin(Math.PI * v) + .6 * v * rand(i, 4), .032, 0, TAU); c.fill(); }
  } else if (kind === "flora") { // thorny vines that run over each other, flowers on the way
    c.translate(x, y); c.scale(dir * u, u); for (const [n, sway] of [[0, 1], [1, -1]]) for (const [w, color] of [[.50, deep], [.34, mid], [.10, hot]]) { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); for (let i = 0; i <= 18; i++) { const q = i / 18; c.lineTo(-3.4 * (1 - q) + .5, sway * Math.sin(q * 9 - time * 13 + n) * .62 * (.35 + .65 * q)); } c.stroke(); }
    for (let i = 0; i < 9; i++) { const q = i / 9, s = i % 2 ? 1 : -1, px = -3.1 * (1 - q) + .4, py = s * Math.sin(q * 9 - time * 13) * .62 * (.35 + .65 * q); c.fillStyle = deep; c.beginPath(); c.moveTo(px - .14, py); c.lineTo(px + .10, py + s * .52); c.lineTo(px + .18, py); c.fill(); }
    c.translate(.75, 0); c.rotate(time * 6); for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * TAU / 6); for (const [k, color] of [[1.14, "#8a1048"], [1, i % 2 ? "#ff8cc4" : "#ffb6da"]]) { c.fillStyle = color; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(.62 * k, -.55 * k, 1.05 * k, 0); c.quadraticCurveTo(.62 * k, .55 * k, 0, 0); c.fill(); } c.restore(); } c.fillStyle = "#ffe36b"; c.beginPath(); c.arc(0, 0, .28, 0, TAU); c.fill();
  } else if (kind === "stone") { // one boulder, turning, with its own rubble
    c.translate(x, y); for (let i = 0; i < 7; i++) { const v = (time * 2.2 + rand(i)) % 1; c.save(); c.globalAlpha = 1 - v; c.translate(-dir * u * (1.0 + 2.2 * v), u * (rand(i, 3) - .5) * 2.0); c.rotate(time * 9 + i); c.fillStyle = i % 2 ? mid : deep; c.fillRect(-u * .16, -u * .16, u * .32, u * .32); c.restore(); }
    c.scale(u * 1.45, u * 1.45); c.rotate(dir * time * 7); const edge = [1, .86, 1.04, .90, 1.0, .84, 1.02, .92, .98]; for (const [k, color] of [[1.12, "#33220f"], [1, mid]]) { c.fillStyle = color; c.beginPath(); edge.forEach((e, i) => c.lineTo(Math.cos(i / 9 * TAU) * e * k, Math.sin(i / 9 * TAU) * e * k)); c.closePath(); c.fill(); }
    c.fillStyle = hot; c.beginPath(); c.moveTo(-.2, -.85); c.lineTo(.55, -.62); c.lineTo(.30, -.16); c.lineTo(-.42, -.28); c.closePath(); c.fill(); c.fillStyle = "#8d6636"; c.beginPath(); c.moveTo(.30, -.16); c.lineTo(.86, .22); c.lineTo(.28, .80); c.lineTo(-.10, .30); c.closePath(); c.fill(); c.strokeStyle = "#33220f"; c.lineWidth = .07; c.beginPath(); c.moveTo(-.42, -.28); c.lineTo(-.10, .30); c.lineTo(-.55, .68); c.moveTo(-.10, .30); c.lineTo(.30, -.16); c.stroke();
  } else { // thunder: a spear of lightning that never keeps its shape
    c.translate(x, y); c.scale(dir * u, u); softDisc(c, .2, 0, 2.2, mid, .6); const s = Math.floor(time * 18); for (let n = 0; n < 3; n++) { const pts = Array.from({ length: 9 }, (_, i) => [-4.4 * (1 - i / 8) + 1.3, i === 8 ? 0 : (rand(i, s + n * 7) - .5) * (n ? 2.3 : 1.2)]); for (const [w, color] of n ? [[.16, deep], [.07, hot]] : [[.56, deep], [.38, mid], [.17, "#ffffff"]]) { c.strokeStyle = color; c.lineWidth = w; c.lineJoin = "miter"; c.beginPath(); pts.forEach(p => c.lineTo(...p)); c.stroke(); } }
    for (const [k, color] of [[1.2, deep], [1, mid], [.5, "#fff"]]) { c.fillStyle = color; c.beginPath(); c.moveTo(2.2 * k, 0); c.lineTo(.7, -.62 * k); c.lineTo(1.0, 0); c.lineTo(.7, .62 * k); c.closePath(); c.fill(); }
  }
  c.restore();
}
// Phantom Cage, on its way: a beam of pink fire with rings running along it.
export function drawCageBeam(c, x0, y0, x1, y1, size, time, k = 1) {
  const a = Math.atan2(y1 - y0, x1 - x0), long = Math.hypot(x1 - x0, y1 - y0), w = size * .036 * k; if (long < 2 || k <= 0) return; c.save(); c.translate(x0, y0); c.rotate(a); c.lineCap = "round";
  for (const [m, color] of [[3.6, "rgba(255,61,146,.30)"], [2.2, "#5b0f35"], [1.6, "#ff3d92"], [.6, "#fff0f8"]]) { c.strokeStyle = color; c.lineWidth = w * m; c.beginPath(); for (let i = 0; i <= 16; i++) c.lineTo(long * i / 16, Math.sin(i * 1.3 - time * 34) * w * .35); c.stroke(); }
  for (let i = 0; i < 5; i++) { const u = (time * 3 + i / 5) % 1; ringStroke(c, long * u, 0, w * 1.5, w * (2.6 + 1.4 * u), i % 2 ? "#ffc4de" : "#ff3d92", w * .5); }
  softDisc(c, 0, 0, size * .12 * k, "#ff8cc0", .9); softDisc(c, long, 0, size * .10 * k, "#ffc4de", .9); c.restore();
}
// The cage itself, in the prisoner's own space: feet at 0, one unit is the size of its cell.
export function drawCage(c, left, full, time, tall, front) {
  const age = full - left, shut = easeOut(clamp01(age / .16)), gone = 1 - clamp01(left / .22), h = Math.max(.52, tall) * 1.06, w = .35; c.save(); c.globalAlpha *= 1 - gone; c.translate(Math.sin(time * 60) * .008 * gone, 0); c.lineCap = "round";
  const bar = a => { const x = Math.cos(a) * w, y = Math.sin(a) * w * .24; for (const [m, color] of [[.046, "#3a0822"], [.030, "#ff3d92"], [.010, "#ffe3f0"]]) { c.strokeStyle = color; c.lineWidth = m; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x * 1.08, y - h * .62 * shut, x * .10, y * .1 - h * shut); c.stroke(); } };
  const half = front ? 0 : Math.PI; for (let i = 0; i < 5; i++) bar(half + (i + .5) / 5 * Math.PI);
  for (const q of [.02, .42, .78]) { const r = w * (1.03 - .55 * q * q); for (const [m, color] of [[.052, "#3a0822"], [.032, "#ff3d92"], [.010, "#ffe3f0"]]) ringStroke(c, 0, -h * q * shut, r, r * .24, color, m, half, half + Math.PI); }
  if (front) { // little flames on the floor ring, and the lock: a mask that watches
    for (let i = 0; i < 9; i++) { const a = (i + .5) / 9 * Math.PI, x = Math.cos(a) * w * 1.04, y = Math.sin(a) * w * .25, t = .10 + .035 * Math.sin(time * 15 + i * 2); lick(c, x, y, .034, t * shut, .02 * Math.sin(time * 9 + i), i % 2 ? "#ff3d92" : "#ff8cc0"); }
    c.translate(0, -h * shut - .02); softDisc(c, 0, 0, .15, "#ff3d92", .6); for (const [k, color] of [[1.18, "#3a0822"], [1, "#fff3e6"]]) { c.fillStyle = color; c.beginPath(); c.moveTo(-.075 * k, -.05 * k); c.quadraticCurveTo(0, -.10 * k, .075 * k, -.05 * k); c.quadraticCurveTo(.07 * k, .05 * k, 0, .10 * k); c.quadraticCurveTo(-.07 * k, .05 * k, -.075 * k, -.05 * k); c.fill(); }
    c.fillStyle = "#ff1f7a"; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * .012, .002); c.lineTo(s * .056, -.032); c.lineTo(s * .050, .012); c.closePath(); c.fill(); }
  }
  c.restore();
}
// Hall of Masks: shadows of himself in a half circle around the target, and a beam from every staff
// when its turn comes. `stamp(x, y, tall, side, alpha, tint)` paints him; `reach` is where his staff points.
const PLACE = [[-.86, .00, 0], [.86, .00, 0], [-.58, .46, 1], [.58, .46, 1], [0, .86, 2]];
export function drawHall(c, { layer, act, x, ground, size, foe, dir, time, stamp, reach }) {
  const open = smooth(clamp01((act.t - .12) / .24)), gone = smooth(clamp01((act.t - act.contacts.at(-1) * act.duration - .16) / .30)), aim = [x, ground - foe * .36]; if (open <= 0 || gone >= 1) return;
  // The floor of the hall: a ring of ghost fire.
  if (!layer) { c.save(); c.globalAlpha *= (1 - gone) * open; for (const [k, color, w] of [[1.06, "#3a0822", .030], [1, "#ff3d92", .018]]) ringStroke(c, x, ground, size * .98 * k * open, size * .17 * k * open, color, size * w); c.restore(); }
  const wide = size * 1.02; for (const [i, [px, py, turn]] of PLACE.entries()) {
    const sx = x + px * wide, sy = ground - py * size * .78 + Math.sin(time * 3 + i) * size * .012, side = px === 0 ? dir : px < 0 ? 1 : -1, tall = size * (.92 - py * .22), at = act.contacts[turn] * act.duration, s = act.t - at, rise = smooth(clamp01((act.t - .12 - i * .05) / .22)) * (1 - gone);
    if (!layer) { stamp(sx, sy, tall, side, rise); continue; } const from = [sx + side * reach[0] * tall, sy - reach[1] * tall];
    if (s > -.20 && s < .02) softDisc(c, ...from, tall * .16 * clamp01((s + .20) / .16), "#ff8cc0", .9 * rise);
    if (s >= 0 && s < .20) drawCageBeam(c, ...from, ...aim, size * .9, time, 1 - s / .20);
  }
  if (layer) for (const at of act.contacts) { const s = act.t - at * act.duration; if (s < 0 || s > .28) continue; const k = s / .28; c.save(); c.globalAlpha *= 1 - k; for (const [m, color] of [[1.25, "#3a0822"], [1, "#ff3d92"], [.5, "#fff0f8"]]) { c.fillStyle = color; c.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + at, r = foe * .30 * easeOut(clamp01(k * 2)) * m * (i % 2 ? .46 : 1); c.lineTo(aim[0] + Math.cos(a) * r, aim[1] + Math.sin(a) * r); } c.closePath(); c.fill(); } c.restore(); }
}
