// Four of Me (crew-lines.js): Nebul stays where it is, and four shadows do the work. One runs in
// and hits the gut, one comes down from above with both fists, one climbs half out of a hole in
// the floor, and the last one is suddenly behind you, foot first. A shadow that was swatted away
// (swat.js) bursts where it was. They are drawings of their own
// (pose-c: run, gut punch, falling, hammer, peeking, punch from below, flying kick, backfist).
import { TAU, clamp01, phase, smooth, easeOut, rand } from "./kit.js";
// A body made of shadow comes together or lets go: a dark haze, and tongues of it curling up and away. `k` 0 → 1.
function puff(c, x, y, size, k, seed) {
  if (k <= 0 || k >= 1) return; c.save(); c.globalAlpha *= 1 - k * k;
  const r = size * (.34 + .14 * easeOut(k)), g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(16,5,28,${.95 * (1 - k)})`); g.addColorStop(.55, `rgba(52,18,98,${.70 * (1 - k)})`); g.addColorStop(1, "rgba(110,45,210,0)");
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  for (const [fat, color] of [[1.35, "#7a33e0"], [1, "#150822"]]) {
    c.fillStyle = color; c.beginPath();
    for (let i = 0; i < 7; i++) {
      const at = (i + .5) / 7 - .5, px = x + at * size * (.62 + .25 * k), py = y + size * (.22 * rand(i, seed) - .02) - size * .30 * easeOut(k), tall = size * (.20 + .16 * rand(i, seed + 2)) * (1 - .35 * k), w = size * .058 * (1 - k * .8) * (.7 + .6 * rand(i, seed + 4)) * fat, bend = size * .09 * (i % 2 ? 1 : -1);
      c.moveTo(px - w, py); c.bezierCurveTo(px - w * 1.1 + bend, py - tall * .4, px - bend, py - tall * .7, px + bend * .7, py - tall * (fat > 1 ? 1.07 : 1)); c.bezierCurveTo(px - bend * .2 + w, py - tall * .6, px + w + bend, py - tall * .35, px + w, py); c.quadraticCurveTo(px, py + w * 1.6, px - w, py);
    }
    c.fill();
  }
  c.restore();
}
function hole(c, x, y, w, k, time) {
  if (k <= 0) return; c.save(); c.translate(x, y); c.scale(1, .24);
  for (const [m, color] of [[1.16, "#5b21a8"], [1.06, "#b46bff"], [.94, "#0a0312"]]) { c.fillStyle = color; c.beginPath(); for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU; c.lineTo(Math.cos(a) * w * m * k * (1 + .05 * Math.sin(a * 5 + time * 9)), Math.sin(a) * w * m * k * (1 + .05 * Math.sin(a * 5 + time * 9))); } c.closePath(); c.fill(); }
  c.restore();
}
function blow(c, x, y, size, k, angle) {
  if (!(k > 0 && k < 1)) return; c.save(); c.translate(x, y); c.rotate(angle); c.globalAlpha *= 1 - k;
  for (const [m, color] of [[1.25, "#6d22d6"], [1, "#d9a8ff"], [.5, "#ffffff"]]) { c.fillStyle = color; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = size * .19 * easeOut(clamp01(k * 2)) * m * (i % 2 ? .42 : i % 4 ? .8 : 1.1); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); }
  c.restore();
}
// `cel(n)` is drawing n of sheet c, `stamp(image, x, y, size, side, rot, flash)` paints one with its feet on (x, y).
export function drawClones(c, { act, home, x, ground, size, foe, dir, time, cel, stamp, cue = null }) {
  const t = act.t / act.duration, [gut, head, floor, back] = act.contacts, sec = at => (t - at) * act.duration, near = x - dir * (foe * .20 + size * .26);
  const gone = n => act.popped?.[n] !== undefined;
  // Swatted away: it is there for a blink, right where it wanted to hit, and then it bursts.
  const burst = (n, draw, px, py, side, mid) => { const u = act.t - act.popped[n]; if (u < .07) show(draw, px, py, side); blow(c, px, py - size * mid, size * 1.3, (u - .04) / .26, .4 + n); puff(c, px, py - size * mid, size * 1.1, (u - .05) / .36, 7 + n); };
  const show = (n, px, py, side, o = {}) => { const image = cel(n); if (!image) return; c.save(); c.globalAlpha *= o.alpha ?? 1; stamp(image, px, py, size * (o.grow || 1), side, o.rot || 0); c.restore(); };
  // 1 · The runner: out of Nebul itself, flat along the floor, one fist to the gut.
  if (gone(0)) burst(0, 2, near, ground, dir, .32);
  else { const from = gut - .17, s = sec(gut), k = clamp01((t - from) / (gut - .012 - from)), px = home + (near - home) * (k * k * (1.6 - .6 * k));
    if (t > from && s < 0) { for (const q of [.10, .05]) show(1, px - dir * size * q * 3 * k, ground, dir, { alpha: .28 * k }); show(1, px, ground - size * .03 * Math.abs(Math.sin(k * 14)), dir); }
    if (s >= 0 && s < .26) show(2, near + dir * size * .05 * Math.exp(-s * 16), ground, dir); blow(c, x - dir * foe * .10, ground - foe * .30, foe, s / .22, .2); puff(c, near, ground - size * .32, size, (s - .22) / .32, 1); }
  // 2 · The one from above.
  if (gone(1)) burst(1, 4, x - dir * foe * .22, ground - foe * .46, dir, .30);
  else { const s = sec(head), k = clamp01(1 + s / .24), px = x - dir * foe * .22, top = ground - foe * 1.25, land = ground - foe * .46;
    puff(c, px - dir * size * .25, top - size * .35, size * .8, (s + .34) / .22, 2);
    if (s > -.30 && s < 0) { const y = top + (land - top) * k * k; show(3, px - dir * size * .25 * (1 - k), y, dir, { rot: .12 }); }
    if (s >= 0 && s < .24) show(4, px + dir * size * .05, land + size * .04 * Math.exp(-s * 20), dir); blow(c, x - dir * foe * .02, ground - foe * .66, foe, s / .22, 1.2); puff(c, px, land - size * .3, size, (s - .20) / .32, 3); }
  // 3 · Out of the floor, up to the waist.
  if (gone(2)) burst(2, 6, x - dir * (foe * .22 + size * .20), ground + size * .035, dir, .22);
  else { const s = sec(floor), open = smooth(phase(s, -.34, -.18)) * (1 - smooth(phase(s, .26, .42))), px = x - dir * (foe * .22 + size * .20);
    if (open > 0) { hole(c, px, ground + size * .010, size * .34, open, time);
      c.save(); c.beginPath(); c.rect(px - size * 2, ground - size * 2, size * 4, size * 2 + size * .05); c.clip(); const up = s < 0 ? .30 * (1 - smooth(phase(s, -.26, -.10))) : .5 * smooth(phase(s, .22, .36));
      show(s < -.045 ? 5 : 6, px + (s >= 0 ? dir * size * .05 * Math.exp(-s * 16) : 0), ground + size * (up + .035), dir); c.restore(); }
    blow(c, x - dir * foe * .10, ground - foe * .18, foe, s / .22, -.3); }
  // 4 · Behind you.
  if (gone(3)) burst(3, 7, x + dir * (foe * .16 + size * .24), ground - foe * .22, -dir, .32);
  else { const s = sec(back), k = clamp01(1 + s / .20), far = x + dir * (foe * .20 + size * 1.10), at = x + dir * (foe * .16 + size * .24), px = far + (at - far) * easeOut(k), y = ground - foe * .22 - size * .10 * Math.sin(Math.PI * k);
    puff(c, far, ground - size * .45, size * .9, (s + .36) / .24, 4);
    if (s > -.32 && s < 0) { if (s > -.20) for (const q of [.24, .12]) show(7, px + dir * size * q, y, -dir, { alpha: .26 }); show(s > -.20 ? 7 : 8, px, y, -dir); }
    if (s >= 0 && s < .24) show(7, at - dir * size * .05 * Math.exp(-s * 16), y, -dir); blow(c, x + dir * foe * .08, ground - foe * .42, foe * 1.2, s / .24, .5); puff(c, at, y - size * .3, size, (s - .20) / .34, 5); }
  // For whoever they are coming at: a ring that closes. Gold means now.
  if (cue) { const k = clamp01(cue.wait / cue.see), hot = cue.wait <= cue.reach; c.save(); c.globalAlpha *= .9 * (1 - k * k); c.lineWidth = size * (hot ? .030 : .016); c.strokeStyle = hot ? "#ffe08a" : "#ffffff"; c.beginPath(); c.arc(x, ground - foe * .40, foe * (.24 + .62 * k), 0, TAU); c.stroke(); c.restore(); }
}
