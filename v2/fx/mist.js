// Soaking Mist (status-moves.js): a low bank of fog with cold water hanging in it. It is breathed
// out, it gets wider and thinner on the way, and there is no wave in it anywhere.
import { TAU, clamp01, rand, softDisc } from "./kit.js";
export function drawMist(c, x, y, r, dir, flown = 6, time = 0) {
  const long = Math.min(6.4, 1 + Math.max(0, flown)), open = clamp01(flown / 7);
  c.save(); c.translate(x, y); c.scale(dir * r, r);
  // Fog: soft balls of it, small at the mouth and big in front, rolling over each other.
  for (const [tint, grow, alpha] of [["#2f8fb8", 1.3, .62], ["#a9e0f2", 1.15, .80], ["#f6feff", .78, .85]]) for (let i = 0; i < 15; i++) {
    const q = i / 14, px = -long * (1 - q) + .25 * Math.sin(time * 3 + i * 1.9), size = (.50 + 1.55 * q * (.45 + .55 * open)) * (.82 + .30 * rand(i, 3)), py = (rand(i, 1) - .5) * 1.5 * q + .18 * Math.sin(time * 4 + i * 2.3) + .25 * q;
    c.save(); c.globalAlpha *= alpha * (1 - .25 * open); softDisc(c, px, py, size * grow, tint, 1); c.restore();
  }
  // Streamers of it that curl back, and the drops that make you wet.
  c.lineCap = "round";
  for (let i = 0; i < 5; i++) { const u = (time * .9 + i / 5) % 1, px = -long * (1 - u), py = (i - 2) * .42 * (.3 + u); c.globalAlpha = .75 * Math.sin(Math.PI * u); c.strokeStyle = i % 2 ? "#ffffff" : "#8fd6ee"; c.lineWidth = .09; c.beginPath(); c.moveTo(px - .9, py + .15); c.quadraticCurveTo(px, py - .35, px + .55, py); c.arc(px + .5, py + .18, .18, -Math.PI / 2, Math.PI * .8); c.stroke(); }
  for (let i = 0; i < 22; i++) { const u = (time * (1.1 + rand(i)) + rand(i, 2)) % 1, px = -long * (1 - u) + .6, py = (rand(i, 4) - .5) * 2.6 * (.25 + u) + u * u * .7, s = .07 + .06 * rand(i, 5); c.globalAlpha = Math.sin(Math.PI * u); for (const [k, color] of [[1.45, "#1e6fa6"], [1, "#6fd0f2"], [.4, "#ffffff"]]) { c.fillStyle = color; c.beginPath(); c.arc(px, py, s * k, 0, TAU); c.fill(); } }
  c.restore();
}
