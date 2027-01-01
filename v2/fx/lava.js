// Sea of Lava (ultimates.js): Lavyke up in the sky, one river of lava out of its mouth, and
// under it the floor fills up from wall to wall. Screen units; presentation only.
import { SOAR } from "../choreo.js";
import { TAU, clamp01, phase, smooth, easeOut, rand, softDisc, lick, diamond, ringStroke } from "./kit.js";
const INK = ["#5a0f05", "#c92c08", "#ff7a12", "#ffc93a", "#fff6c4"];
// How far up it is, 0 to 1: it climbs before the first breath and lands after the last.
export const soarOf = act => { const t = act.t / act.duration; return easeOut(clamp01((act.t - SOAR.crouch) / SOAR.rise)) * (1 - smooth(phase(t, .84, .955))); };
export const lavaOf = act => { const t = act.t / act.duration, from = act.contacts[0] - .02, to = act.contacts.at(-1) + .02; return { pour: clamp01((t - from) / .035) * (1 - clamp01((t - to) / .04)), rise: smooth(phase(t, from + .01, from + .16)) * (1 - smooth(phase(t, .88, 1))), fall: clamp01((t - from) / .045) }; };
// The river: from the mouth down to where it lands, wider and wider.
export function drawLavaRiver(c, { act, x, y, landX, ground, size, time }) {
  const { pour, fall } = lavaOf(act); if (pour <= 0) return;
  const ex = x + (landX - x) * fall, ey = y + (ground - y) * fall, n = 18;
  c.save(); c.globalAlpha *= Math.min(1, pour * 1.5); c.lineJoin = "round";
  softDisc(c, x, y, size * .34, INK[3], .75);
  [[1.28, INK[0], 0], [1.10, INK[1], 1], [.84, INK[2], 2], [.54, INK[3], 3], [.24, INK[4], 4]].forEach(([k, color, seed]) => {
    const edge = side => { const pts = []; for (let i = 0; i <= n; i++) { const q = i / n, bow = Math.sin(Math.PI * q) * size * .05, w = size * (.055 + .25 * q ** 1.25) * k * pour * (1 + .13 * Math.sin(q * 17 - time * 30 + seed + side)); pts.push([x + (ex - x) * q + side * w + bow, y + (ey - y) * q]); } return pts; };
    c.beginPath(); for (const p of edge(-1)) c.lineTo(...p); for (const p of edge(1).reverse()) c.lineTo(...p); c.closePath(); c.fillStyle = color; c.fill();
  });
  for (let i = 0; i < 12; i++) { const q = (time * 2.3 + rand(i)) % 1; if (q > fall) continue; const w = size * (.03 + .16 * q); c.fillStyle = i % 2 ? INK[4] : INK[3]; c.beginPath(); c.ellipse(x + (ex - x) * q + (rand(i, 2) - .5) * w * 2, y + (ey - y) * q, size * .016, size * .055, Math.atan2(x - ex, ey - y), 0, TAU); c.fill(); }
  if (fall >= 1) for (let i = 0; i < 14; i++) { const q = (time * 1.9 + rand(i, 5)) % 1, side = i % 2 ? 1 : -1, px = ex + side * size * (.18 + .72 * q * (.5 + rand(i, 6))), py = ground - size * 1.9 * q * (1 - q) * (.35 + .5 * rand(i, 7)), r = size * (.045 + .04 * rand(i, 8)) * (1 - q * .6); for (const [k, color] of [[1.35, INK[0]], [1, INK[2]], [.5, INK[4]]]) { c.fillStyle = color; c.beginPath(); c.arc(px, py, r * k, 0, TAU); c.fill(); } }
  c.restore();
}
// Black flames out of a mouth, close together: a red edge, black inside, dark red in the folds.
export function drawBlackBreath(c, x, y, r, dir, flown, time, n) {
  c.save(); c.translate(x, y); c.scale(dir, 1); const long = Math.min(5.2, 1.2 + Math.max(0, flown || 0));
  softDisc(c, -r * long * .4, 0, r * 2.6, "#c4160c", .5);
  for (const [k, color] of [[1.16, "#ff3a1c"], [1, "#0b0308"], [.50, "#4a0814"]]) for (let i = 0; i < 9; i++) { const q = i / 8, px = r * (.5 - long * q), side = i % 2 ? 1 : -1, w = r * (.62 - .34 * q) * k; c.save(); c.translate(px, side * r * .22 * (1 - q)); c.rotate(-Math.PI / 2 - side * (.35 + .25 * Math.sin(time * 17 + i * 2 + n))); lick(c, 0, r * .25, w, r * (1.9 - .7 * q) * (k > 1 ? 1.07 : k) * (1 + .12 * Math.sin(time * 23 + i)), r * .16 * Math.sin(time * 13 + i), color, side); c.restore(); }
  for (const [k, color] of [[1.13, "#ff3a1c"], [1, "#0b0308"]]) { c.beginPath(); for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, d = r * .90 * k * (1 + .07 * Math.sin(a * 5 + time * 20 + n) + .04 * Math.sin(a * 9 - time * 14)); c.lineTo(Math.cos(a) * d, Math.sin(a) * d); } c.closePath(); c.fillStyle = color; c.fill(); }
  for (const [k, color] of [[1, "#4a0814"], [.62, "#a31410"], [.30, "#ff6a2a"]]) { c.save(); c.translate(r * .30, 0); c.rotate(-Math.PI / 2 - .1 * Math.sin(time * 19)); lick(c, 0, r * .30 * k, r * .40 * k, r * 1.25 * k, r * .12 * Math.sin(time * 15 + n), color, n % 2 ? 1 : -1); c.restore(); }
  for (let i = 0; i < 12; i++) { const u = (time * (1.6 + rand(i)) + rand(i, 2)) % 1; c.globalAlpha = 1 - u; c.fillStyle = i % 3 ? "#ff4a22" : "#0b0308"; c.beginPath(); c.arc(r * (.4 - long * u), (rand(i, 4) - .5) * r * (1.6 + 2 * u), r * .08, 0, TAU); c.fill(); }
  c.restore();
}
// The sea: everywhere, in front of whoever is standing in it.
export function drawLavaSea(c, { act, w, h, ground, size, time }) {
  const { rise, pour } = lavaOf(act); if (rise <= 0) return;
  const glow = c.createLinearGradient(0, ground - size * 2.1, 0, ground); glow.addColorStop(0, "rgba(255,70,10,0)"); glow.addColorStop(1, `rgba(255,90,20,${.46 * rise})`); c.fillStyle = glow; c.fillRect(-30, ground - size * 2.1, w + 60, size * 2.1);
  const deep = size * .30 * rise, top = (px, k, speed, n) => { const a = px / size; return ground + (1 - Math.min(1, rise * 1.8)) * (h - ground + 20) - deep * k - size * .05 * rise * (Math.sin(a * 3.4 + time * 4 * speed + n * 2) + .5 * Math.sin(a * 8 - time * 6 * speed + n)); };
  // Flames off the surface, behind the first wave.
  for (let i = 0; i < 15; i++) { const px = (i + .5 + .5 * Math.sin(i * 2.4)) / 15 * w, tall = size * (.20 + .34 * Math.abs(Math.sin(time * 3.1 + i * 1.9))) * rise * (.5 + .5 * pour), wide = size * (.060 + .035 * rand(i, 30)), bend = size * .05 * Math.sin(time * 5 + i); for (const [k, color] of [[1.14, INK[0]], [1, INK[1]], [.74, INK[2]], [.44, INK[3]]]) lick(c, px, ground - deep * .6, wide * k, tall * k, bend, color, i % 2 ? 1 : -1); }
  [[1, INK[0], .9], [.90, INK[1], .9], [.60, "#ee5410", 1.3]].forEach(([k, color, speed], n) => { c.beginPath(); c.moveTo(-30, h + 30); for (let px = -30; px <= w + 30; px += 10) c.lineTo(px, top(px, k, speed, n === 1 ? 0 : n)); c.lineTo(w + 30, h + 30); c.closePath(); c.fillStyle = color; c.fill(); });
  // Bright rivers in it, and black crust drifting on top.
  c.lineCap = "round"; const low = h + 20 - ground + deep * .3;
  for (let i = 0; i < 26; i++) { const q = rand(i, 3), px = (rand(i, 1) * (w + 160) + time * size * (.22 + .4 * rand(i, 2))) % (w + 160) - 80, py = ground - deep * .28 + low * q, long = size * (.16 + .26 * rand(i, 4)), wave = size * .03 * Math.sin(time * 4 + i); for (const [lw, color] of [[.05, INK[2]], [.026, INK[3]], [.010, INK[4]]]) { c.strokeStyle = color; c.lineWidth = size * lw * (.6 + q); c.beginPath(); c.moveTo(px, py); c.bezierCurveTo(px + long * .3, py - wave, px + long * .6, py + wave, px + long, py); c.stroke(); } }
  for (let i = 0; i < 12; i++) { const q = rand(i, 41), px = (rand(i, 42) * (w + 160) + time * size * (.16 + .2 * rand(i, 43))) % (w + 160) - 80, py = ground + low * (.08 + .85 * q), r = size * (.05 + .07 * rand(i, 44)); for (const [k, color] of [[1.22, INK[3]], [1, "#2b0d0a"], [.6, "#4a1a12"]]) { c.beginPath(); for (let n = 0; n < 7; n++) { const a = n / 7 * TAU, d = r * k * (.75 + .4 * rand(n, i)); c.lineTo(px + Math.cos(a) * d * 1.7, py + Math.sin(a) * d * .55); } c.closePath(); c.fillStyle = color; c.fill(); } }
  for (let i = 0; i < 8; i++) { const q = (time * (.9 + .5 * rand(i, 11)) + rand(i, 12)) % 1, px = rand(i, 13) * w, r = size * .08 * q; if (q < .8) for (const [k, color] of [[1.25, INK[0]], [1, INK[3]], [.5, INK[4]]]) { c.fillStyle = color; c.beginPath(); c.arc(px, ground - deep * .55, r * k, 0, TAU); c.fill(); } else ringStroke(c, px, ground - deep * .55, size * .14 * (q - .5) * 2, size * .03, INK[4], size * .012); }
  for (let i = 0; i < 26; i++) { const q = (time * (.5 + .5 * rand(i, 21)) + rand(i, 22)) % 1; c.globalAlpha = rise * (1 - q); diamond(c, rand(i, 23) * w + Math.sin(time * 3 + i) * size * .05, ground - size * 2 * q, Math.PI / 2, size * .035, size * .011, i % 2 ? INK[3] : INK[2]); } c.globalAlpha = 1;
}
