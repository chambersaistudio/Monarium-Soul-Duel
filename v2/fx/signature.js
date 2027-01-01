// What a few signature moves put around the body that does them: two small stars over two open
// hands, fire on ten claws, the wind of a spinning top, the arcs of two blades. Drawn over the
// fighter in duel.js; `size` is how tall it is drawn, `dir` the way it faces. Presentation only.
import { TAU, clamp01, diamond, easeOut, phase, rand, ringStroke, smooth, softDisc, lick } from "./kit.js";
const fade = (c, k, draw) => { if (k <= 0) return; c.save(); c.globalAlpha *= Math.min(1, k); draw(); c.restore(); };
const star = (c, x, y, r, time, n) => { softDisc(c, x, y, r * 3, "#c79bff", .7); for (const [q, color] of [[1.2, "#3a1f78"], [1, "#a66bff"], [.74, "#e9d4ff"], [.46, "#ffffff"]]) { c.fillStyle = color; c.beginPath(); c.arc(x, y, r * q, 0, TAU); c.fill(); } c.lineCap = "round"; for (let i = 0; i < 2; i++) ringStroke(c, x, y, r * 1.7, r * .5, i ? "#ffffff" : "#ffd98a", r * .14, time * 6 + n + i * 3, time * 6 + n + i * 3 + 2.3); };
const tongue = (c, x, y, w, h, bend, color) => { c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * .9, y - h * .5, x + bend, y - h); c.quadraticCurveTo(x + w * 1.1, y - h * .45, x + w, y); c.closePath(); c.fillStyle = color; c.fill(); };
// Flames that stand on the body itself, as long as the move behind them lasts.
// `rim`: the body’s own shape in two colours, burning at the edge (drawRim in duel.js).
export const RIM = { ember: [["#0a0306", .060, .085], ["#ff3510", .030, .040]], magma: [["#ff5a0c", .056, .085], ["#ffe98a", .026, .036]] };
const BLAZE = { ember: { glow: "#ff2a10", far: ["#050204", "#14060a", "#7c0d12"], near: ["#050204", "#120509", "#ff4a1e"], spark: ["#ff5a2a", "#0a0406"] }, magma: { glow: "#ff8a1a", far: ["#a52304", "#ff7a14", "#ffe27a"], near: ["#c8360a", "#ffa62e", "#fffbe0"], spark: ["#ffe27a", "#ffffff"] } };
export function drawBlaze(c, boost, x, y, size, time, front) {
  const b = BLAZE[boost.hue]; if (!b) return; const k = Math.min(1, boost.left / .8), hot = boost.hue === "magma"; fade(c, k, () => {
    if (!front) { softDisc(c, x, y - size * .40, size * (.66 + .04 * Math.sin(time * 5)), b.glow, hot ? .42 : .30);
      if (hot) for (let i = 0; i < 3; i++) { const u = (time * .8 + i / 3) % 1; fade(c, .7 * (1 - u), () => ringStroke(c, x, y - size * .40, size * (.28 + .45 * u), size * (.34 + .45 * u), i % 2 ? "#fff3b8" : "#ffb04a", size * .012)); }
      return; }
    for (let i = 0; i < 4; i++) { const q = [-1, 1, -.36, .42][i], h = size * (.15 + .05 * Math.sin(time * 12 + i * 2.1)), px = x + q * size * .25; b.near.forEach((color, n) => lick(c, px, y + size * .012, size * (.040 - n * .011), h * (1 - n * .26), size * .025 * Math.sin(time * 9 + i), color, i % 2 ? 1 : -1)); }
    for (let i = 0; i < 14; i++) { const q = (time * (.8 + .5 * rand(i)) + rand(i, 3)) % 1; fade(c, 1 - q, () => diamond(c, x + (rand(i, 2) - .5) * size * .8 + Math.sin(time * 4 + i) * size * .02, y - size * (.05 + .95 * q), Math.PI / 2, size * .035, size * .010, b.spark[i % 2])); }
  });
}
// Destroyer Thunder: purple lightning runs over the whole body until it has burnt out.
export function drawOvercharge(c, boost, x, y, size, time) {
  if (boost.hue !== "violet") { drawBlaze(c, boost, x, y, size, time, true); return; }
  const k = Math.min(1, boost.left / .8), beat = Math.floor(time * 20); fade(c, k, () => {
    softDisc(c, x, y - size * .42, size * .62, "#8a2bff", .20); c.lineCap = "round"; c.lineJoin = "round";
    for (let i = 0; i < 2; i++) { const u = (time * 1.1 + i / 2) % 1; fade(c, 1 - u, () => ringStroke(c, x, y, size * (.18 + .42 * u), size * (.035 + .07 * u), i ? "#e6c4ff" : "#a044ff", size * .018)); }
    for (let i = 0; i < 6; i++) { if (rand(i, beat) < .35) continue; const a = rand(i, beat + 1) * TAU, px = x + Math.cos(a) * size * .24, py = y - size * (.42 + .30 * Math.sin(a)), turn = a + (rand(i, beat + 2) - .5) * 2.4;
      const path = []; for (let n = 0; n < 5; n++) path.push([px + Math.cos(turn) * size * .075 * n + (rand(n + i * 7, beat) - .5) * size * .09, py + Math.sin(turn) * size * .075 * n + (rand(n + i * 7, beat + 3) - .5) * size * .09]);
      for (const [w, color] of [[.030, "#3d0a96"], [.017, "#b060ff"], [.007, "#ffffff"]]) { c.beginPath(); for (const p of path) c.lineTo(...p); c.strokeStyle = color; c.lineWidth = size * w; c.stroke(); } }
    for (let i = 0; i < 8; i++) { const q = (time * 1.3 + rand(i)) % 1; fade(c, 1 - q, () => diamond(c, x + (rand(i, 2) - .5) * size * .7, y - size * (.05 + .85 * q), Math.PI / 2, size * .05, size * .010, i % 2 ? "#ffffff" : "#c07bff")); }
  });
}
// Predator Current: two golden brackets that close on the target and stay there.
export function drawLock(c, boost, x, y, size, time) {
  const in_ = easeOut(phase(8 - boost.left, 0, .35)), k = Math.min(in_, boost.left / .5), r = size * (.30 + .55 * (1 - in_)) * (1 + .03 * Math.sin(time * 6)); fade(c, k * .75, () => { c.lineCap = "butt";
    for (const [w, color] of [[.036, "#2a1a04"], [.018, "#ffc93a"]]) { for (let i = 0; i < 4; i++) { const a = time * .8 + i * TAU / 4; ringStroke(c, x, y, r, r, color, size * w, a + .22, a + TAU / 4 - .22); } for (let i = 0; i < 4; i++) { const a = -time * .5 + i * TAU / 4 + .78; c.beginPath(); c.moveTo(x + Math.cos(a) * r * .80, y + Math.sin(a) * r * .80); c.lineTo(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55); c.strokeStyle = color; c.lineWidth = size * w; c.stroke(); } }
  });
}
export function drawSignature(c, act, x, y, size, dir, time, hand) {
  const t = act?.technique; if (!t || act.phase === "approach" && !t.revs && !t.claws) return; const u = act.t / act.duration;
  if (t.spheres) {
    // One above the hands and one below, then together, then one: that is where the beam comes from.
    const at = act.shots?.[0] || .62, grow = easeOut(phase(u, .04, .24)), join = smooth(phase(u, at - .22, at - .04)), gone = phase(u, at, at + .05); if (gone >= 1) return;
    const cx = x + dir * size * (.30 + .04 * join), cy = y - size * .47, gap = size * .25 * grow * (1 - join), r = size * .062 * grow;
    fade(c, 1 - gone, () => {
      if (join > 0) { c.lineCap = "round"; for (let i = 0; i < 8; i++) { const q = 1 - (time * 2 + i / 8) % 1, a = i * 2.4 + time; fade(c, join * (1 - q), () => diamond(c, cx + Math.cos(a) * size * .5 * q, cy + Math.sin(a) * size * .4 * q, a, size * .07, size * .012, i % 2 ? "#fff" : "#caa2ff")); } }
      for (const side of [-1, 1]) star(c, cx + Math.sin(time * 3 + side) * size * .015, cy + side * gap, r * (1 + .5 * join), time, side);
      if (join > .8) star(c, cx, cy, r * (1.5 + 1.5 * (join - .8) * 5), time * 1.6, 0);
    });
  }
  if (t.claws === "shadow") {
    const k = act.phase === "approach" ? 1 : 1 - phase(u, .88, 1), hx = hand?.x ?? x + dir * size * .26, hy = hand?.y ?? y - size * .34; fade(c, k, () => {
      softDisc(c, hx, hy, size * .24, "#7a2bff", .55);
      for (let i = 0; i < 5; i++) { const a = (i - 2) * .045 * size, h = size * (.13 + .05 * Math.sin(time * 23 + i * 2) - .02 * Math.abs(i - 2)), bend = -dir * size * (.06 + .03 * Math.sin(time * 11 + i)); for (const [q, color] of [[1, "#4a12a8"], [.74, "#8a3cff"], [.48, "#c79bff"], [.24, "#f7ecff"]]) fade(c, .82, () => tongue(c, hx + a, hy + size * .05, size * .026 * q, h * q, bend * q, color)); }
      for (let i = 0; i < 9; i++) { const q = (time * 1.6 + rand(i)) % 1; fade(c, 1 - q, () => diamond(c, x + (rand(i, 2) - .5) * size * .7, y - size * (.1 + .7 * q), Math.PI / 2, size * .05, size * .012, i % 2 ? "#a86bff" : "#3b1172")); }
    });
  }
  if (t.revs) {
    const k = act.phase === "approach" ? clamp01((act.approachTime || 0) / .12) : 1 - phase(u, .6, .9), fast = 1 + .4 * ((act.rev || 1) - 1); fade(c, k, () => { c.lineCap = "round";
      for (let i = 0; i < 6; i++) { const q = i / 5, r = size * (.26 + .26 * q), a = time * (17 - q * 5) * fast + i; ringStroke(c, x - dir * size * .03 * Math.sin(time * 9 + q * 4), y - size * (.03 + .62 * q), r, r * .22, i % 2 ? "#ffffff" : "#8fdcff", size * .016, a, a + 3.6); }
      for (let i = 0; i < 8; i++) { const q = (time * 2.2 * fast + rand(i)) % 1; fade(c, 1 - q, () => diamond(c, x - dir * size * (.3 + .6 * q), y - size * (.05 + .5 * rand(i, 2)), 0, size * .10, size * .010, "#dff6ff")); } });
  }
  if (t.whirl && t.motion === "slash" && act.phase !== "approach") {
    const k = 1 - phase(u, .56, .72), n = Math.floor(time * t.whirl.rate); fade(c, k, () => { for (let i = 0; i < 2; i++) { const old = i / 2, up = (n - i) % 2 === 0, r = size * .50, from = up ? -.72 : .72, cx = x - dir * size * .02, cy = y - size * .30; fade(c, 1 - old, () => { c.save(); c.translate(cx, cy); c.scale(dir, 1); for (const [w, color] of [[.030, "#39521a"], [.018, "#d8f56a"], [.007, "#ffffff"]]) { c.beginPath(); c.arc(0, 0, r * (1 - .05 * i), Math.min(from, 0), Math.max(from, 0)); c.lineWidth = size * w * (1 - old * .6); c.strokeStyle = color; c.lineCap = "round"; c.stroke(); } c.restore(); }); } });
  }
}
