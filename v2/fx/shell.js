// A tackle inside its own element: the whole body is wrapped up, like a comet with somebody
// in it (`shell` on a technique). Drawn around the body in duel.js: +x is the way it runs,
// one unit is the drawing's size, the ground is 0 and up is negative.
import { TAU, clamp01, rand, softDisc } from "./kit.js";
const INK = { water: ["#0b4f9e", "#2f9df2", "#8fdcff", "#ffffff"], fire: ["#a3210a", "#ff6a17", "#ffc03d", "#fff2b8"], wind: ["#2b9c84", "#7fe0c4", "#d3fff0", "#ffffff"] };
const drop = (c, r, long, wave) => { c.beginPath(); c.moveTo(r, 0); c.bezierCurveTo(r, -r * .62, r * .45, -r * 1.05, -r * .15, -r); c.bezierCurveTo(-r * .9, -r * .92 + wave, -long * .7, -r * .42 - wave, -long, wave * 1.6); c.bezierCurveTo(-long * .7, r * .34 + wave, -r * .9, r * .86 - wave, -r * .15, r * .90); c.bezierCurveTo(r * .45, r * .90, r, r * .55, r, 0); c.closePath(); };
export function shellStrength(act) {
  if (!act?.technique?.shell) return 0;
  if (act.phase === "approach") return clamp01((act.approachTime || 0) / .16);
  const t = act.t / act.duration, hit = act.contacts[0]; return act.phase === "startup" ? clamp01(t / hit * 1.4) * .7 : 1 - clamp01((t - hit) / .16);
}
// Air that has no way to get out of the way: one shock cone in front, and long clean lines.
function pressure(c, tall, time, k, front) {
  const [edge, mid, light, white] = INK.wind, r = tall * .66, y = -tall * .52; c.save(); c.globalAlpha *= Math.min(1, k * 1.4); c.translate(0, y); c.lineCap = "round";
  if (!front) {
    for (let i = 0; i < 9; i++) { const q = (rand(i, 1) + time * 2.6) % 1, ly = (i / 8 - .5) * r * 2.1, x = r * (.5 - q * 3.6), long = r * (.9 + rand(i, 2)); c.save(); c.globalAlpha *= Math.sin(Math.PI * q); for (const [w, color] of [[.085, edge], [.055, light], [.02, white]]) { c.strokeStyle = color; c.lineWidth = r * w; c.beginPath(); c.moveTo(x, ly); c.lineTo(x - long, ly * 1.1); c.stroke(); } c.restore(); }
  } else {
    for (const [q, w, color, a] of [[1, .15, edge, .55], [1, .085, mid, .9], [1.02, .035, white, 1], [1.28, .05, light, .5]]) { c.save(); c.globalAlpha *= a; c.strokeStyle = color; c.lineWidth = r * w; c.beginPath(); c.moveTo(-r * .75 * q, -r * 1.02 * q); c.quadraticCurveTo(r * 1.55 * q, -r * .30, r * 1.30 * q, 0); c.quadraticCurveTo(r * 1.55 * q, r * .30, -r * .75 * q, r * .86 * q); c.stroke(); c.restore(); }
    for (let i = 0; i < 3; i++) { const q = (time * 3 + i / 3) % 1; c.save(); c.globalAlpha *= 1 - q; c.strokeStyle = white; c.lineWidth = r * .035; c.beginPath(); c.ellipse(r * (.9 - q * 2.6), 0, r * (.12 + .15 * q), r * (.55 + .5 * q), 0, 0, TAU); c.stroke(); c.restore(); }
  }
  c.restore();
}
// Phoenix Rush: the whole dragon is inside the fire, and the fire is one shape: from over its back
// and from under its belly two clean lines run forward and meet in a single point, a little way
// in front of its nose (the creator's rule, Jan 1: no beak). [nose forward, nose up, back, belly]
// in the flying pose b7, in the drawing's own units.
const NOSE = { lavyke: [.355, .235, .60, .02], volkrax: [.352, .158, .56, .01], volkarax: [.415, .152, .56, .01] };
function spear(c, [x, up, top, low], k, time, s = 0) {
  const tx = x + .25 + .012 * Math.sin(time * 31) - s * 3.2, ty = -up + .015, f = i => .045 * Math.sin(time * 16 + i * 2.1);
  c.beginPath(); c.moveTo(tx, ty);
  // Over the head and the back in one line, out into the tail.
  c.bezierCurveTo(x - .02, -up - .15 + s * .9, .12, -top * .97 + s, -.16, -top - .03 + s); c.bezierCurveTo(-.36, -top - .02 + s, -.52, -top * .90 + s, -1.02 + s * 3 + f(0), -top * .92);
  // The end of it is loose fire: four tongues, never the same twice.
  c.quadraticCurveTo(-.72, -top * .80 + s * .5, -.66 + s, -top * .70); c.quadraticCurveTo(-.95 + s, -top * .70, -1.28 + s * 3 + f(1), -top * .54); c.quadraticCurveTo(-.90, -top * .52, -.72 + s, -top * .44);
  c.quadraticCurveTo(-1.0 + s, -top * .36, -1.20 + s * 3 + f(2), -top * .18); c.quadraticCurveTo(-.84, -top * .22, -.64 + s, -top * .16); c.quadraticCurveTo(-.78 + s, -top * .06, -.92 + s * 3 + f(3), low + .07);
  c.bezierCurveTo(-.52, low + .05 - s * .6, -.24, low + .045 - s, -.02, low + .03 - s); c.bezierCurveTo(.16, low + .01 - s, x - .02, -up + .15 - s * .9, tx, ty); c.closePath();
}
const BIRD = ["#8f1604", "#ff5a12", "#ffb52e", "#fff3b4"];
function feathered(c, side, r, beat, k) {
  // One wing: five long feathers of fire out of the shoulder, sweeping back.
  for (let i = 5; i >= 0; i--) { const a = side * ((side < 0 ? 1.45 : 1.12) - i * .19) + side * beat * (1 - i * .07), long = r * ((side < 0 ? 2.9 : 2.2) - i * .30), bx = r * (side < 0 ? .25 : -.05) - i * r * .12; c.save(); c.translate(bx, side * r * .28); c.rotate(Math.PI - a); BIRD.forEach((color, n) => { const l = long * (1 - n * .15) * k, w = r * (.27 - n * .06); c.beginPath(); c.moveTo(0, -w * .5); c.bezierCurveTo(l * .35, -w * 1.25, l * .75, -w * .8, l, side * w * .9); c.bezierCurveTo(l * .7, w * .5, l * .3, w * 1.05, 0, w * .5); c.closePath(); c.fillStyle = color; c.fill(); }); c.restore(); }
}
function phoenix(c, tall, time, k, front, nose = null) {
  const r = tall * .60 * (.5 + .5 * k), flap = Math.sin(time * 15), y = -Math.max(tall * .55, r * .95); c.save(); c.globalAlpha *= Math.min(1, k * 1.6); c.translate(0, y); c.lineJoin = c.lineCap = "round";
  if (!front) {
    softDisc(c, 0, 0, r * 3, "#ff7a1a", .5);
    // Three long tail feathers.
    for (const q of [-1, 1, 0]) BIRD.forEach((color, n) => { const l = r * (4.1 - Math.abs(q) * .7) * (1 - n * .12), w = r * (.36 - n * .08), sway = Math.sin(time * 9 + q * 2) * r * .18; c.beginPath(); c.moveTo(-r * .4, q * r * .30 - w); c.bezierCurveTo(-l * .4, q * r * .5 - w + sway, -l * .7, q * r * 1.0 - w * .7 - sway, -l, q * r * 1.25 + sway); c.bezierCurveTo(-l * .7, q * r * .9 + w * .8 - sway, -l * .4, q * r * .4 + w + sway, -r * .4, q * r * .30 + w); c.closePath(); c.fillStyle = color; c.fill(); });
    feathered(c, -1, r, .30 * flap, k);
    c.save(); c.translate(0, -y); if (nose) {
      const hot = c.createLinearGradient(nose[0] + .25, 0, -1.1, 0); hot.addColorStop(0, "#fff6c8"); hot.addColorStop(.16, "#ffc63f"); hot.addColorStop(.45, "#ff8a1f"); hot.addColorStop(.8, "#ee4a10"); hot.addColorStop(1, "#b82407");
      for (const [n, color] of [[-.020, BIRD[0]], [0, BIRD[1]], [.022, hot]]) { spear(c, nose, k, time, n); c.fillStyle = color; c.fill(); }
      // Long darker and lighter flames lying back along it, so it reads as fire and not as paint.
      spear(c, nose, k, time, .022); c.save(); c.clip(); for (let i = 0; i < 12; i++) { const u = (time * 1.7 + i / 12) % 1, px = nose[0] + .2 - 1.25 * u, py = -nose[2] * (.06 + .88 * rand(i, 3)), w = .035 + .05 * rand(i, 5), long = .30 + .3 * rand(i, 6); c.globalAlpha = .75 * Math.sin(Math.PI * u); c.fillStyle = ["#ffd75a", "#ff5a12", "#fff0ae", "#e0380c"][i % 4]; c.beginPath(); c.moveTo(px + .08, py); c.quadraticCurveTo(px - long * .3, py - w, px - long, py + .03 * Math.sin(time * 9 + i)); c.quadraticCurveTo(px - long * .3, py + w, px + .08, py); c.fill(); } c.restore();
    }
    c.restore(); if (!nose) BIRD.slice(0, 3).forEach((color, n) => { drop(c, r * (1.16 - n * .10), r * (2.1 - n * .25), flap * r * .05); c.fillStyle = color; c.fill(); });
  } else {
    if (!nose) { c.save(); c.globalAlpha *= .20; drop(c, r, r * 1.9, 0); c.fillStyle = BIRD[1]; c.fill(); c.restore(); }
    feathered(c, 1, r * .74, -.30 * flap, k);
    if (nose) {
      // It is burning in there: fire over the face, thin enough to see it, and the two hot edges.
      c.save(); c.translate(0, -y); spear(c, nose, k, time, 0); c.save(); c.clip(); c.globalAlpha *= .20; c.fillStyle = BIRD[1]; c.fillRect(-2, -2, 4, 3); c.globalAlpha *= 2.6;
      for (let i = 0; i < 9; i++) { const u = (time * 2.6 + i / 9) % 1, px = nose[0] + .24 - u * 1.1, py = -nose[1] + (i % 2 ? -1 : 1) * (.02 + .24 * u) * (.5 + rand(i)); c.strokeStyle = i % 3 ? BIRD[2] : BIRD[3]; c.lineWidth = .016; c.lineCap = "round"; c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px - .09, py - .02, px - .20, py + (i % 2 ? -.05 : .05)); c.stroke(); }
      c.restore(); c.lineJoin = "round"; for (const [n, w, color] of [[0, .026, BIRD[1]], [.008, .012, "#ffe79a"]]) { spear(c, nose, k, time, n); c.strokeStyle = color; c.lineWidth = w; c.stroke(); } c.restore();
    }
    for (let i = 0; i < 16; i++) { const q = (rand(i, 5) + time * 1.5) % 1, x = -r * (.6 + 4 * q), py = (rand(i, 6) - .5) * r * (2 + 2 * q); c.globalAlpha = Math.min(1, k * 1.5) * (1 - q); c.fillStyle = i % 2 ? BIRD[3] : BIRD[2]; c.beginPath(); c.arc(x, py, r * (.05 + .06 * rand(i, 7)), 0, TAU); c.fill(); }
  }
  c.restore();
}
export function drawShell(c, kind, tall, time, k, front, skin = "", pose = "") {
  if (kind === "phoenix") return phoenix(c, tall, time, k, front, pose === "b7" ? NOSE[skin] : null);
  if (kind === "wind") { pressure(c, tall, time, k, front); return; }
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
