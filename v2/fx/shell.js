// A tackle inside its own element: the whole body is wrapped up, like a comet with somebody
// in it (`shell` on a technique). Drawn around the body in duel.js: +x is the way it runs,
// one unit is the drawing's size, the ground is 0 and up is negative.
import { TAU, clamp01, rand } from "./kit.js";
const INK = { water: ["#0b4f9e", "#2f9df2", "#8fdcff", "#ffffff"], fire: ["#a3210a", "#ff6a17", "#ffc03d", "#fff2b8"] };
const drop = (c, r, long, wave) => { c.beginPath(); c.moveTo(r, 0); c.bezierCurveTo(r, -r * .62, r * .45, -r * 1.05, -r * .15, -r); c.bezierCurveTo(-r * .9, -r * .92 + wave, -long * .7, -r * .42 - wave, -long, wave * 1.6); c.bezierCurveTo(-long * .7, r * .34 + wave, -r * .9, r * .86 - wave, -r * .15, r * .90); c.bezierCurveTo(r * .45, r * .90, r, r * .55, r, 0); c.closePath(); };
export function shellStrength(act) {
  if (!act?.technique?.shell) return 0;
  if (act.phase === "approach") return clamp01((act.approachTime || 0) / .16);
  const t = act.t / act.duration, hit = act.contacts[0]; return act.phase === "startup" ? clamp01(t / hit * 1.4) * .7 : 1 - clamp01((t - hit) / .16);
}
export function drawShell(c, kind, tall, time, k, front) {
  const [edge, mid, light, white] = INK[kind] || INK.water, r = tall * .62 * (.55 + .45 * k), long = r * (1.2 + 1.7 * k), wave = Math.sin(time * 22) * r * .10;
  c.save(); c.globalAlpha *= Math.min(1, k * 1.5); c.translate(0, -Math.max(tall * .50, r * .92)); c.lineJoin = c.lineCap = "round";
  if (!front) { drop(c, r * 1.05, long * 1.06, wave); c.fillStyle = edge; c.fill(); drop(c, r, long, wave); c.fillStyle = mid; c.fill(); drop(c, r * .84, long * .78, -wave); c.fillStyle = light; c.fill(); c.restore(); return; }
  c.save(); c.globalAlpha *= .30; drop(c, r, long, wave); c.fillStyle = mid; c.fill(); c.restore();
  // Water running back over the body.
  for (let i = 0; i < 7; i++) { const q = (rand(i, 1) + time * 1.9) % 1, y = (rand(i, 2) * 1.5 - .75) * r, x = r * (.75 - q * 2.1), n = Math.sin(Math.PI * q); c.save(); c.globalAlpha *= n * .9; c.strokeStyle = i % 3 ? white : light; c.lineWidth = r * (.05 + .05 * rand(i, 3)); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - r * .3, y + wave, x - r * (.5 + .3 * rand(i, 4)), y * .8); c.stroke(); c.restore(); }
  // The bow wave in front, and what flies off the end.
  c.strokeStyle = white; c.lineWidth = r * .10; c.beginPath(); c.arc(0, 0, r * .98, -1.05, .95); c.stroke();
  for (let i = 0; i < 12; i++) { const q = (rand(i, 5) + time * 1.6) % 1, x = -long * (.35 + .8 * q), y = (rand(i, 6) - .55) * r * (1 + q) + q * q * r * .5; c.globalAlpha = Math.min(1, k * 1.5) * (1 - q); c.fillStyle = i % 2 ? white : light; c.beginPath(); c.arc(x, y, r * (.05 + .06 * rand(i, 7)), 0, TAU); c.fill(); }
  c.restore();
}
