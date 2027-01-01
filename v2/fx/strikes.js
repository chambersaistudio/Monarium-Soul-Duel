// Contact effects for the choreographed Monari. Each hit is drawn as the thing
// that made it — a fist, a tail, a pair of jaws — on that hit's own timing.
// Units follow kit.js: feet at the origin, +x forward, 1 = on-screen size.
import { TAU, clamp01, mix, phase, smooth, easeOut, pulse, rand, drawSlash, drawBurst, diamond, ringStroke, softDisc } from "./kit.js";
import { bodyId, hitCues } from "../choreo.js";
import { TIDE_LIFE, tideSlash } from "./tide-slash.js";
import { GEM } from "./shots.js";
import { ACCENT } from "./elements.js";
import { blowAt } from "../muzzle.js";

const paint = p => ({ glow: p.mid, rim: p.mid, body: p.light, light: p.light, white: p.white });
// How long each effect stays, in seconds, around its contact.
const LIFE = { jab: .20, sweep: .28, nova: .46, blade: .28, axe: .36, whip: .32, tide: TIDE_LIFE, default: .25 };

function speedLines(c, x, y, q, ink, { count = 4, length = .3, spread = .16, seed = 1 } = {}) {
  c.save(); c.globalAlpha *= pulse(q);
  for (let i = 0; i < count; i++) {
    const lane = y + ((i + .5) / count - .5) * spread * 2, reach = length * mix(.6, 1, rand(i, seed));
    diamond(c, x - reach * (1 - easeOut(q)) , lane, 0, reach * .5, .010 + .008 * rand(i, seed + 3), i % 2 ? ink.white : ink.body);
  }
  c.restore();
}
function starburst(c, x, y, q, ink, size = .17) {
  if (q <= 0 || q >= 1) return;
  const r = size * easeOut(phase(q, 0, .3)), fade = 1 - smooth(phase(q, .35, 1));
  c.save(); c.globalAlpha *= fade; c.translate(x, y);
  c.beginPath();
  for (let i = 0; i < 16; i++) { const long = i % 2 ? .42 : i % 4 ? .8 : 1.12, a = i * TAU / 16 + .2; c.lineTo(Math.cos(a) * r * long, Math.sin(a) * r * long); }
  c.closePath(); c.fillStyle = ink.rim; c.fill();
  c.scale(.62, .62); c.beginPath();
  for (let i = 0; i < 16; i++) { const long = i % 2 ? .42 : i % 4 ? .8 : 1.12, a = i * TAU / 16 + .2; c.lineTo(Math.cos(a) * r * long, Math.sin(a) * r * long); }
  c.closePath(); c.fillStyle = ink.white; c.fill();
  c.restore();
}
function ground(c, x, q, ink, size = .42) {
  if (q <= 0 || q >= 1) return;
  const r = size * easeOut(q);
  c.save(); c.globalAlpha *= 1 - q;
  ringStroke(c, x, -.015, r, r * .17, ink.body, .030 * (1 - q) + .006);
  ringStroke(c, x, -.015, r * .66, r * .11, ink.white, .016 * (1 - q) + .004);
  c.restore();
  drawBurst(c, x, -.03, q, ink, { count: 12, reach: size * .8, seed: 7, spread: 2.6, aim: -Math.PI / 2, gravity: .20, size: .040 });
}
function swing(c, x, y, tilt, q, ink, { radius = .30, from = -2, to = .9, width = .10, squash = 1 } = {}) {
  c.save(); c.translate(x, y); c.rotate(tilt); c.scale(1, squash);
  drawSlash(c, { radius, from, to, width: width * .78, q, ink, alpha: .9 }); c.restore();
}

// Crackle that tells you a blow carries Thunder, whatever made contact.
function arcs(c, x, y, r, time, q, ink, count = 5) {
  const beat = Math.floor(time * 26);
  c.save(); c.globalAlpha *= pulse(clamp01(q)); c.lineJoin = "round"; c.lineCap = "round";
  for (let i = 0; i < count; i++) {
    const a = i * TAU / count + rand(i, beat) * 1.2, inner = r * .30, px = Math.cos(a), py = Math.sin(a);
    c.beginPath(); c.moveTo(x + px * inner, y + py * inner);
    for (let n = 1; n < 4; n++) { const d = mix(inner, r, n / 4), off = (rand(n + i * 5, beat) - .5) * r * .55; c.lineTo(x + px * d - py * off, y + py * d + px * off); }
    c.lineTo(x + px * r, y + py * r);
    c.strokeStyle = ink.rim; c.lineWidth = .026; c.stroke(); c.strokeStyle = ink.white; c.lineWidth = .010; c.stroke();
  }
  c.restore();
}
// A blow that carries Wind drags the air round with it: three loose turns of
// gust that open as they go, and a few torn streaks.
function gusts(c, x, y, r, time, q, ink) {
  const open = easeOut(clamp01(q)); c.save(); c.globalAlpha *= pulse(clamp01(q)); c.lineCap = "round";
  for (let i = 0; i < 4; i++) { const k = (.45 + .28 * i) * (.55 + .65 * open), a = time * 17 + i * 1.7; ringStroke(c, x - i * r * .22, y + (i - 1.5) * r * .10, r * k * .52, r * k, i % 2 ? ink.white : ink.rim, .030 - i * .004, a, a + 4.1); }
  for (let i = 0; i < 6; i++) { const u = clamp01(open * 1.1 - rand(i, 4) * .2); diamond(c, x - r * (1.5 - u * 1.9) , y + (rand(i, 8) - .5) * r * 1.7, 0, r * .42, .010, i % 2 ? ink.white : ink.body); }
  c.restore();
}
// Everything lets go at once, all around the body.
function nova(c, q, ink, { element, time, gem }) {
  const grow = easeOut(phase(q, 0, .55)), fade = 1 - smooth(phase(q, .55, 1)), cy = -.30;
  c.save(); c.globalAlpha *= fade;
  softDisc(c, 0, cy, .20 + .34 * grow, ink.rim, .20);
  for (let i = 0; i < 2; i++) { const r = (.16 + .40 * grow) * (1 - i * .24); ringStroke(c, 0, cy, r, r * .92, i ? ink.white : ink.rim, (.045 - i * .022) * (1 - q * .5)); }
  if (gem) for (let i = 0; i < 9; i++) {
    // Its own crystals, thrown into a wide orbit: near ones pass in front, larger.
    const a = i * TAU / 9 + time * 9, near = (Math.sin(a) + 1) / 2, r = .16 + .40 * grow, x = Math.cos(a) * r, y = cy + Math.sin(a) * r * .42, s = mix(.10, .17, near);
    c.save(); c.translate(x, y); c.rotate(-Math.PI / 2 + Math.cos(a) * .5); c.globalAlpha *= mix(.65, 1, near);
    diamond(c, 0, 0, 0, s + .018, s * .40 + .014, "#2a1f4d"); diamond(c, 0, 0, 0, s, s * .40, ["#8fb0ff", "#b78cff", "#74d6ff"][i % 3]); diamond(c, .01, -s * .10, 0, s * .82, s * .17, "#f4f9ff"); c.restore();
  }
  else if (element === "thunder") { arcs(c, 0, cy, .22 + .42 * grow, time, .5, ink, 9); }
  else if (element === "wind") for (let i = 0; i < 6; i++) { const y = -.04 - i * .115, r = (.16 + i * .055) * (.5 + .75 * grow); ringStroke(c, Math.sin(time * 15 + i) * .03, y, r, r * .24, i % 2 ? ink.white : ink.rim, .034, time * 16 + i, time * 16 + i + 4.4); }
  else if (element === "light") for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + time * .6; diamond(c, Math.cos(a) * (.14 + .30 * grow), cy + Math.sin(a) * (.14 + .30 * grow), a, (i % 2 ? .13 : .24) * grow, i % 2 ? .014 : .026, i % 2 ? ink.body : ink.white); }
  else if (element === "cosmic") for (let i = 0; i < 2; i++) { const a = time * 9 + i * Math.PI, x = Math.cos(a) * (.18 + .34 * grow), y = cy + Math.sin(a) * (.10 + .15 * grow); ringStroke(c, 0, cy, .18 + .34 * grow, .10 + .15 * grow, ink.body, .012); softDisc(c, x, y, .11, ink.rim, .7); c.beginPath(); c.arc(x, y, .058, 0, TAU); c.fillStyle = ink.body; c.fill(); c.beginPath(); c.arc(x + .016, y - .016, .030, 0, TAU); c.fillStyle = ink.white; c.fill(); }
  else drawBurst(c, 0, cy, q, ink, { count: 14, reach: .52, seed: 5, size: .05 });
  c.restore();
}

const DRAW = {
  nova,
  tide: (c, q, ink, spot) => tideSlash(c, q, spot),
  // A slim sword draws one long clean crescent with a hot edge.
  blade(c, q, ink, { x, y, motion }) {
    const cut = { rise: [.05, 1.35, -1.50, 1], slam: [-.10, -2.15, .85, 1] }[motion] || [-.06, -1.75, .55, .42];
    c.save(); c.translate(x - .24, y + (motion === "slam" ? -.02 : -.04)); c.rotate(cut[0]); c.scale(1.12, cut[3]);
    drawSlash(c, { radius: .54, from: cut[1], to: cut[2], width: .088, q, ink });
    c.restore();
    starburst(c, x + .12, y + (motion === "slam" ? .06 : 0), phase(q, .28, .85), ink, .11);
  },
  // A battle axe: one very wide, very heavy crescent, and what the edge leaves in the air.
  axe(c, q, ink, { x, y, motion, time }) {
    const cut = { rise: [.10, 1.75, -1.55, 1], slam: [-.05, -2.35, 1.05, 1] }[motion] || [-.05, -2.3, .75, .44], cx = x - .30, cy = motion === "slam" ? -.42 : motion === "rise" ? y - .02 : Math.min(-.22, y + .16);
    c.save(); c.translate(cx, cy); c.rotate(cut[0]); c.scale(1.2, cut[3] * 1.12);
    drawSlash(c, { radius: .56, from: cut[1], to: cut[2], width: .165, q, ink }); drawSlash(c, { radius: .70, from: cut[1] * .9, to: cut[2] * .9, width: .030, q: clamp01(q * .94), ink });
    c.restore();
    const beat = Math.floor(time * 26), k = pulse(q); c.save(); c.globalAlpha *= k; c.lineJoin = "round"; c.lineCap = "round";
    for (let i = 0; i < 6; i++) { const a = mix(cut[1], cut[2], (i + .5) / 6), px = cx + Math.cos(a) * .66, py = cy + Math.sin(a) * .62 * cut[3]; c.beginPath(); c.moveTo(px, py); for (let n = 1; n < 5; n++) c.lineTo(px + Math.cos(a) * .055 * n + (rand(n + i * 5, beat) - .5) * .09, py + Math.sin(a) * .055 * n + (rand(n + i * 5, beat + 1) - .5) * .09); c.strokeStyle = ink.rim; c.lineWidth = .028; c.stroke(); c.strokeStyle = ink.white; c.lineWidth = .011; c.stroke(); } c.restore();
    starburst(c, x + .14, motion === "slam" ? -.10 : y, phase(q, .28, .9), ink, .19); if (motion === "slam") ground(c, x + .10, phase(q, .28, 1), ink, .52);
  },
  // Two whips of water crossing on the target.
  whip(c, q, ink, { x, y, n, motion }) {
    for (const side of [1, -1]) {
      const u = clamp01(q - (side < 0 ? .07 : 0)); c.save(); c.translate(x - .22, y + side * .03); c.rotate(side * (motion === "slam" ? .45 : .18) + (n % 2 ? .12 : -.08)); c.scale(1.18, motion === "sweep" ? .5 : .72);
      drawSlash(c, { radius: .48, from: -1.9 * side, to: 1.0 * side, width: .070, q: u, ink }); drawSlash(c, { radius: .38, from: -1.6 * side, to: .8 * side, width: .024, q: u, ink }); c.restore();
    }
    starburst(c, x + .10, y, phase(q, .28, .85), ink, .13);
  },
  punch(c, q, ink, { x, y, n }) { speedLines(c, x, y, q, ink, { length: .26, spread: .06, seed: n }); starburst(c, x + .05, y, phase(q, .28, 1), ink, .13); },
  // An open hand: a flat clap of air, wider than a fist.
  palm(c, q, ink, { x, y, n }) { speedLines(c, x, y, q, ink, { length: .22, spread: .09, seed: n + 2 }); const u = easeOut(phase(q, .2, 1)); c.save(); c.globalAlpha *= 1 - phase(q, .4, 1); ringStroke(c, x + .05, y, .03 + .05 * u, .07 + .10 * u, ink.white, .020 * (1 - u) + .005); ringStroke(c, x + .02, y, .02 + .04 * u, .05 + .07 * u, ink.rim, .024 * (1 - u) + .005); c.restore(); starburst(c, x + .05, y, phase(q, .28, 1), ink, .10); },
  // Only a fist that comes down leaves something on the floor. An uppercut and a straight end at the hand.
  fist(c, q, ink, { x, y, motion }) {
    if (motion === "rise") { swing(c, x - .24, y + .20, -.35, q, ink, { radius: .34, from: 1.2, to: -.8, width: .10 }); return; }
    if (!["slam", "plant"].includes(motion)) { speedLines(c, x, y, q, ink, { length: .26, spread: .07, seed: 3 }); starburst(c, x + .05, y, phase(q, .28, 1), ink, .14); return; }
    swing(c, x - .20, -.40, .5, q, ink, { radius: .32, from: -2, to: .7, width: .13 }); starburst(c, x, -.16, phase(q, .28, 1), ink, .20); ground(c, x, phase(q, .30, 1), ink, .34);
  },
  kick(c, q, ink, { x, y, n, low }) {
    if (low) { swing(c, x - .30, -.06, 0, q, ink, { radius: .44, from: -2.7, to: .5, width: .13, squash: .30 }); starburst(c, x + .02, -.10, phase(q, .25, 1), ink, .12); return; }
    swing(c, x - .22, y + .04, n % 2 ? .35 : -.10, q, ink, { radius: .30, from: -1.5, to: .9, width: .10 }); starburst(c, x + .04, y, phase(q, .3, 1), ink, .12); },
  claw(c, q, ink, { x, y, n }) {
    const side = n % 2 ? -1 : 1;
    for (let i = -1; i <= 1; i++) swing(c, x - .20 + i * .012, y + i * .075, side * .35, q, ink, { radius: .30, from: -1.25 * side, to: 1.15 * side, width: .050, squash: .92 });
  },
  paw(c, q, ink, { x, y }) { swing(c, x - .18, y, 0, q, ink, { radius: .26, from: -1.2, to: 1, width: .075 }); starburst(c, x + .03, y + .03, phase(q, .3, 1), ink, .10); },
  tail(c, q, ink, { x, y }) { swing(c, x - .30, y + .12, -.16, q, ink, { radius: .46, from: -2.5, to: .7, width: .14, squash: .52 }); starburst(c, x + .08, y + .08, phase(q, .3, 1), ink, .13); },
  wing(c, q, ink, { x, y, n }) { for (let i = 0; i < 2; i++) swing(c, x - .26, y + i * .10 - .05, n % 2 ? .5 : -.35, clamp01(q - i * .05), ink, { radius: .42 - i * .05, from: -1.7, to: 1, width: .10 - i * .03, squash: .8 }); },
  horn(c, q, ink, { x, y }) { swing(c, x - .16, y - .02, -.5, q, ink, { radius: .32, from: 1.5, to: -.9, width: .09 }); starburst(c, x + .05, y - .10, phase(q, .28, 1), ink, .15); },
  beak(c, q, ink, { x, y }) { for (let i = -1; i <= 1; i++) { c.save(); c.globalAlpha *= pulse(q); diamond(c, x - .16 * (1 - easeOut(q)), y + i * .05 * (1 - q), i * -.16, .20, .020, i ? ink.body : ink.white); c.restore(); } starburst(c, x + .08, y, phase(q, .3, 1), ink, .11); },
  bite(c, q, ink, { x, y }) {
    const shut = easeOut(phase(q, 0, .32)), fade = 1 - smooth(phase(q, .5, 1));
    c.save(); c.globalAlpha *= fade;
    for (const jaw of [-1, 1]) {
      const gap = jaw * mix(.24, .045, shut);
      for (let i = 0; i < 4; i++) diamond(c, x - .10 + i * .065, y + gap, jaw * -Math.PI / 2, .075 - Math.abs(i - 1.5) * .010, .020, i % 2 ? ink.body : ink.white);
      c.beginPath(); c.moveTo(x - .15, y + gap * 1.05); c.quadraticCurveTo(x, y + gap + jaw * .075, x + .15, y + gap * 1.05); c.strokeStyle = ink.rim; c.lineWidth = .020; c.stroke();
    }
    c.restore(); starburst(c, x, y, phase(q, .32, 1), ink, .12);
  },
  leaf(c, q, ink, { x, y, tools, p }) { swing(c, x - .22, y, .2, q, ink, { radius: .32, from: -1.8, to: .9, width: .09 }); c.save(); c.globalAlpha *= pulse(q); for (let i = 0; i < 4; i++) tools.leaf(c, x + (i - 1.5) * .07, y + .08 * Math.sin(i * 2 + q * 5), .15, q * 4 + i, p); c.restore(); },
  stomp(c, q, ink, { x }) { ground(c, x - .10, phase(q, .16, 1), ink, .50); starburst(c, x, -.10, phase(q, .2, .8), ink, .12); },
  body(c, q, ink, { x, y }) {
    speedLines(c, x - .10, y, q, ink, { count: 5, length: .34, spread: .20, seed: 4 });
    const u = phase(q, .22, 1); if (u > 0 && u < 1) { c.save(); c.globalAlpha *= 1 - u; ringStroke(c, x + .06, y, .07 + .10 * easeOut(u), .13 + .20 * easeOut(u), ink.body, .035 * (1 - u) + .006); c.restore(); }
    starburst(c, x + .05, y, u, ink, .17);
  },
};
// Little pieces of the fighter's own element, thrown off by a real hit.
function garnish(c, x, y, u, p, theme, tools, seed) {
  if (u <= 0 || u >= 1) return;
  c.save(); c.globalAlpha *= 1 - u * u;
  const out = easeOut(u);
  for (let i = 0; i < 6; i++) {
    const a = mix(-2.3, .7, rand(i, seed)), r = mix(.08, .22, rand(i, seed + 2)) * out;
    const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r + .16 * u * u, size = .052 * (1 - u * .6);
    if (theme === "fire") tools.flame(c, px, py, size * 1.1, a, p, Math.sin(u * 20 + i));
    else if (theme === "leaf") tools.leaf(c, px, py, size * 1.6, a + u * 5, p);
    else if (theme === "water") tools.bubble(c, px, py, size * .55, p);
    else if (theme === "spark") { c.beginPath(); c.moveTo(x + (px - x) * .4, y + (py - y) * .4); c.lineTo(mix(x, px, .7) + .02, mix(y, py, .7) - .025); c.lineTo(mix(x, px, .8) - .015, mix(y, py, .8) + .02); c.lineTo(px, py); c.strokeStyle = i % 2 ? p.white : p.light; c.lineWidth = .014 * (1 - u) + .003; c.stroke(); }
    else tools.shard(c, px, py, a, size * 1.3, size * .5, i % 2 ? p.light : p.mid);
  }
  c.restore();
}
// The pieces match the move's element, not the fighter's: a Steel move from a
// Thunder bird throws no sparks, and a Neutral bite throws nothing elemental.
export const THEME = { fire: "fire", water: "water", flora: "leaf", thunder: "spark" };
const SHADOW = { glow: "#8b3dff", rim: "#a855f7", body: "#160a24", light: "#e2bcff", white: "#fbf1ff" };
const DUST = { glow: "#8a7a64", rim: "#a4937a", body: "#cdbfa6", light: "#e6dcc8", white: "#f5efe2" };

// Dust, skid and speed marks while a fighter closes in.
function travel(c, action, gait, ink, time) {
  const s = action.approachTime || 0, seedless = Math.floor(s * 12);
  if (gait === "burrow") {
    for (let i = 0; i < 9; i++) { const u = (s * 3 + i / 9) % 1; diamond(c, -.22 + .44 * rand(i, 2) + .02, -.02 - .16 * Math.sin(Math.PI * u), -1.5 + rand(i, 5), .05 * (1 - u) + .02, .022, i % 2 ? DUST.rim : DUST.glow); }
    return;
  }
  const flying = ["glide", "leap", "swim", "corkscrew"].includes(gait);
  if (!flying) for (let i = 0; i < 4; i++) {
    const u = (s * 4.2 + i / 4) % 1;
    softDisc(c, -.16 - u * .34, -.03 - u * .05, .05 + .06 * u, DUST.body, .55 * (1 - u) * Math.min(1, s * 8));
  }
  c.save(); c.globalAlpha *= .75 * Math.min(1, s * 8);
  for (let i = 0; i < 4; i++) {
    const u = (s * 5 + rand(i, 9)) % 1, y = -.12 - .42 * rand(i, 4 + seedless % 3);
    diamond(c, .02 - u * .62, y, 0, .15, .006, i % 2 ? ink.white : ink.body);
  }
  c.restore();
  if (gait === "roll" || gait === "wheel" || gait === "corkscrew") { c.save(); c.globalAlpha *= .8; for (let i = 0; i < 3; i++) ringStroke(c, 0, -.26, .30 + i * .03, .30 + i * .03, i % 2 ? ink.white : ink.rim, .016, time * 18 + i * 2, time * 18 + i * 2 + 1.5); c.restore(); }
}

// Draws one melee action. Returns false when the move keeps its older effect.
export function drawStrikes(c, { actor, action, reach, time, p, tools }) {
  const cues = hitCues(bodyId(actor), action, actor.basicCount);
  if (!cues) return false;
  // Umbrelet's edge is black with a violet rim, like the blade itself.
  const ink = actor.id === "umbrelette" && action.element === "dark" ? SHADOW : paint(p), d = action.duration, t = clamp01(action.t / d);
  const element = action.element || "neutral", thunder = element === "thunder", wind = element === "wind";
  if (action.kind === "melee" && action.phase === "startup") return true;
  if (action.phase === "approach") { travel(c, action, cues.track.run?.gait, ink, time); if (thunder) arcs(c, 0, -.28, .40, time, .5, ink, 6); if (wind) gusts(c, -.06, -.28, .40, time, .5, ink); return true; }
  const far = Math.min(.52, Math.max(.30, reach * .62 + .12));
  const skin = bodyId(actor), grand = action.move === "signature";
  cues.hits.forEach((hit, n) => {
    const draw = DRAW[hit.effect]; if (!draw) return;
    const life = (LIFE[hit.effect] || LIFE[hit.motion] || LIFE.default) * (action.move === "signature" ? 1.35 : 1), since = (t - hit.at) * d;
    const q = (since + life * .15) / life;
    if (q > 0 && q < 1) {
      // At the fist, the claw or the end of the tail, wherever this drawing has it.
      const tip = blowAt(skin, hit), ground = ["slam", "plant"].includes(hit.motion);
      const x = tip ? Math.min(.56, Math.max(.24, tip.x * .72 + far * .28)) : far, y = tip ? -Math.max(ground ? .10 : .06, tip.up) : hit.motion === "rise" ? -.42 : hit.motion === "low" ? -.10 : ground ? -.24 : -.31;
      // Small and quick, so the drawing of the attack stays the thing you see.
      const size = hit.effect === "tide" ? grand ? 1.06 : .88 : grand ? .92 : hit.effect === "nova" ? 1 : .74 * (action.technique?.bold || 1);
      c.save(); c.translate(x, y); c.scale(size, size); c.translate(-x, -y); draw(c, q, ink, { x, y, n, tools, p, element, time, gem: GEM.has(actor.id), motion: hit.motion, low: hit.motion === "low" }); c.restore();
      if (thunder && hit.effect !== "nova") arcs(c, x, y, grand ? .28 : .20, time, q, ink, grand ? 6 : 5);
      const accent = ACCENT[GEM.has(actor.id) && element === "stone" ? "ice" : element];
      if (accent && hit.effect !== "nova") accent(c, x + .03, y, (hit.effect === "punch" || hit.effect === "claw" ? .13 : .16) * (grand ? .92 : .60), time, q, ink, p, tools);
      if (wind && hit.effect !== "nova") gusts(c, x + .02, y, grand ? .30 : .22, time, q, ink);
    }
    if (action.landed) garnish(c, far + .04, -.30, since / .34, p, THEME[element], tools, n + 1);
  });
  return true;
}
