// What a few signature moves put around the body that does them: two small stars over two open
// hands, fire on ten claws, the wind of a spinning top, the arcs of two blades. Drawn over the
// fighter in duel.js; `size` is how tall it is drawn, `dir` the way it faces. Presentation only.
import { TAU, clamp01, diamond, easeOut, phase, rand, ringStroke, smooth, softDisc } from "./kit.js";
const fade = (c, k, draw) => { if (k <= 0) return; c.save(); c.globalAlpha *= Math.min(1, k); draw(); c.restore(); };
const star = (c, x, y, r, time, n) => { softDisc(c, x, y, r * 3, "#c79bff", .7); for (const [q, color] of [[1.2, "#3a1f78"], [1, "#a66bff"], [.74, "#e9d4ff"], [.46, "#ffffff"]]) { c.fillStyle = color; c.beginPath(); c.arc(x, y, r * q, 0, TAU); c.fill(); } c.lineCap = "round"; for (let i = 0; i < 2; i++) ringStroke(c, x, y, r * 1.7, r * .5, i ? "#ffffff" : "#ffd98a", r * .14, time * 6 + n + i * 3, time * 6 + n + i * 3 + 2.3); };
const tongue = (c, x, y, w, h, bend, color) => { c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * .9, y - h * .5, x + bend, y - h); c.quadraticCurveTo(x + w * 1.1, y - h * .45, x + w, y); c.closePath(); c.fillStyle = color; c.fill(); };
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
