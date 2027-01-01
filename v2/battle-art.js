import { petalBlast } from "./fx/petals.js";
import { lookOf } from "./fx/looks.js";
import { drawBlackBreath } from "./fx/lava.js";
import { drawMist } from "./fx/mist.js";
import { drawDarkEdge } from "./fx/edges.js";
import { drawPullStar } from "./fx/lunar.js";
import { drawBlessing, drawGround, drawPattern } from "./fx/patterns.js";
import {techniqueIdentity} from './technique-identity.js';
import {surveyMonari} from './survey-species.js';
import { drawRigFX, drawRigImpact } from "./fx/index.js";
import { drawStrikes } from "./fx/strikes.js";
import { drawShot, bigShot, hasShotArt, HOME, GEM } from "./fx/shots.js";
import { ACCENT } from "./fx/elements.js";
import { bodyId, choreographed, opensMoving } from "./choreo.js";
import { muzzleAt } from "./muzzle.js";
import { COMBAT, launchRate } from "./combat-rules.js";
// Effects use one creature-height as a drawing unit. All animation is sampled
// from normalized action time, so pausing, mirroring, and hitstop stay in sync.
export const IMPACT_TIME = Object.freeze({
  strike: 0.56,
  heavy: 0.6,
  cast: 0.62,
  signature: 0.64,
});

const TAU = Math.PI * 2;
const ink = {
  uvee: {deep:"#33205b",dark:"#62408d",mid:"#b18bed",light:"#e6ccff",white:"#ffffff"},
  umbrelette: { deep: "#24133d", dark: "#513073", mid: "#9a56d9", light: "#d09aff", white: "#f5dbff" },
  miko: { deep: "#63758c", dark: "#aabbd2", mid: "#dce7f7", light: "#f3f7ff", white: "#ffffff" },
  voltkit: { deep: "#514577", dark: "#cda739", mid: "#ffe35f", light: "#fff6b2", white: "#ffffff" },
  pangnor: { deep: "#45566e", dark: "#7c93ad", mid: "#d0b35c", light: "#ffdf7b", white: "#fff8ce" },
  pufflet: { deep: "#287d85", dark: "#42b8b7", mid: "#8be5d2", light: "#d1fff2", white: "#f4fffc" },
  flarepaw: {
    deep: "#a12536",
    dark: "#e44729",
    mid: "#ff762b",
    light: "#ffd852",
    white: "#fff5bf",
  },
  droplet: {
    deep: "#18559e",
    dark: "#238cd9",
    mid: "#28c9ff",
    light: "#99f8ff",
    white: "#e1ffff",
  },
  sproutodon: {
    deep: "#244b3d",
    dark: "#34885b",
    mid: "#61cf55",
    light: "#d0ff71",
    white: "#f1ffb7",
  },
};
const surveyPalette={wind:['#14616a','#35b5ab','#a2f2df','#f3fffb'],moon:['#26304f','#6d7fb4','#cfdcff','#ffffff'],prism:['#1c2550','#5f7fe0','#b9d4ff','#ffffff'],rainbow:['#5a2a14','#e2632c','#ffc64d','#fff6d8'],blade:['#334156','#687c9c','#c5dbed','#eff8ff'],petal:['#365b35','#6dad54','#d8ed63','#fff9b2'],flora:['#345f43','#65a75e','#aee387','#ecffd2'],ghost:['#1d0b2c','#7a1c5a','#ff2e84','#ffb3d3'],shadow:['#211b36','#514368','#9780ba','#d7c2fb'],crimson:['#14060b','#7d0f1c','#f0303a','#ff9a8c'],stone:['#514035','#96785f','#d3b18b','#ffe2ad'],solar:['#775c2c','#cf9c44','#ffe27e','#fff6c9'],volt:['#5a4310','#c9921d','#ffd83a','#fff8c9'],frost:['#1d4a7a','#4aa3e0','#bdefff','#f4fdff'],lava:['#8c2d29','#da4b25','#ff9a38','#ffe391'],cosmic:['#433068','#8665bc','#c5a0fa','#f1deff'],current:['#1b647d','#39aac4','#88eaf3','#edffff'],wool:['#235f8a','#59b4dd','#a9e7ff','#f1ffff']};
for(const [id,m]of Object.entries(surveyMonari)){const [deep,dark,mid,light]=surveyPalette[m.fx];ink[id]={deep,dark,mid,light,white:'#ffffff'};}
const clamp = (n) => Math.max(0, Math.min(1, n));
const phase = (t, a, b) => clamp((t - a) / (b - a));
const ease = (n) => n * n * (3 - 2 * n);
const burst = (n) => 1 - (1 - n) ** 3;
const mix = (a, b, k) => a + (b - a) * k;

function ellipse(c, x, y, rx, ry, color) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, TAU);
  c.fill();
}
function ring(c, x, y, rx, ry, color, width, start = 0, end = TAU, tilt = 0) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.ellipse(x, y, Math.max(0.001, rx), Math.max(0.001, ry), tilt, start, end);
  c.stroke();
}
function shard(c, x, y, angle, length, width, color) {
  const dx = Math.cos(angle),
    dy = Math.sin(angle),
    half = width * 0.5;
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x - length * dx * 0.3, y - length * dy * 0.3);
  c.lineTo(x - dy * half, y + dx * half);
  c.lineTo(x + dx * length, y + dy * length);
  c.lineTo(x + dy * half, y - dx * half);
  c.closePath();
  c.fill();
}
function leaf(c, x, y, length, angle, p) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.fillStyle = p.dark;
  c.beginPath();
  c.moveTo(-length * 0.48, 0);
  c.quadraticCurveTo(
    -length * 0.06,
    -length * 0.37,
    length * 0.57,
    -length * 0.06,
  );
  c.quadraticCurveTo(length * 0.07, length * 0.29, -length * 0.48, 0);
  c.fill();
  c.fillStyle = p.light;
  c.beginPath();
  c.moveTo(-length * 0.4, -length * 0.015);
  c.quadraticCurveTo(
    length * 0.02,
    -length * 0.24,
    length * 0.49,
    -length * 0.055,
  );
  c.quadraticCurveTo(
    -length * 0.02,
    -length * 0.08,
    -length * 0.4,
    -length * 0.015,
  );
  c.fill();
  c.restore();
}

// A bending sheet of flame with a ragged trailing edge and a hot interior.
function flame(c, x, y, r, angle, p, flicker = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(r, r);
  function tongue(scale, color) {
    c.save();
    c.scale(scale, scale);
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0.54, 0.01);
    c.bezierCurveTo(0.45, -0.37, -0.04, -0.44, -0.41, -0.29);
    c.lineTo(-0.88, -0.5 + 0.05 * flicker);
    c.quadraticCurveTo(-0.72, -0.24, -0.47, -0.16);
    c.lineTo(-1.13, -0.12 - 0.1 * flicker);
    c.quadraticCurveTo(-0.83, 0.02, -0.56, 0.07);
    c.lineTo(-0.91, 0.27);
    c.quadraticCurveTo(-0.56, 0.24, -0.4, 0.2);
    c.quadraticCurveTo(-0.09, 0.47, 0.29, 0.28);
    c.quadraticCurveTo(0.48, 0.19, 0.54, 0.01);
    c.fill();
    c.restore();
  }
  tongue(1, p.deep);
  tongue(0.87, p.mid);
  tongue(0.56, p.light);
  tongue(0.28, p.white);
  c.restore();
}
function bubble(c, x, y, r, p) {
  ellipse(c, x, y, r, r, p.dark);
  ellipse(c, x - r * 0.07, y - r * 0.12, r * 0.79, r * 0.78, p.mid);
  ring(
    c,
    x,
    y,
    r * 0.79,
    r * 0.78,
    p.white,
    Math.max(0.007, r * 0.14),
    3.67,
    5.2,
  );
  ellipse(c, x + r * 0.31, y + r * 0.32, r * 0.18, r * 0.13, p.light);
}
function waterWheel(c, x, y, r, spin, p) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  ring(c, 0, 0, 0.8, 0.8, p.deep, 0.27);
  for (let i = 0; i < 4; i++) {
    c.save();
    c.rotate(spin + (i * TAU) / 4);
    c.fillStyle = p.dark;
    c.beginPath();
    c.moveTo(0.16, -0.83);
    c.bezierCurveTo(0.56, -1.16, 0.95, -0.72, 0.9, -0.36);
    c.quadraticCurveTo(0.9, -0.54, 0.74, -0.57);
    c.bezierCurveTo(1.04, -0.29, 0.88, 0.17, 0.69, 0.34);
    c.bezierCurveTo(0.76, -0.02, 0.58, -0.38, 0.37, -0.48);
    c.bezierCurveTo(0.67, -0.52, 0.57, -0.9, 0.16, -0.83);
    c.fill();
    ring(c, 0, 0, 0.78, 0.78, p.mid, 0.18, -1.42, -0.36);
    ring(c, 0, 0, 0.96, 0.96, p.light, 0.055, -1.25, -0.9);
    ring(c, 0, 0, 0.65, 0.65, p.white, 0.04, -0.9, -0.49);
    ellipse(c, 0.79, -0.7, 0.062, 0.046, p.white);
    c.restore();
  }
  c.restore();
}
function vine(c, x, y, height, lean, wave, p, width = 0.052) {
  if (height < 0.04) return;
  const points = [];
  for (let i = 0; i <= 12; i++) {
    const u = i / 12;
    points.push([
      x + lean * u + Math.sin(u * 6.5 + wave) * height * 0.17 * u,
      y - height * u,
    ]);
  }
  c.lineJoin = "round";
  c.lineCap = "round";
  const path = (shift, weight, color) => {
    c.beginPath();
    for (let i = 0; i < points.length; i++) {
      const [px, py] = points[i];
      if (i === 0) c.moveTo(px + shift, py);
      else c.lineTo(px + shift, py);
    }
    c.lineWidth = weight;
    c.strokeStyle = color;
    c.stroke();
  };
  path(0, width * 1.48, p.deep);
  path(0, width, p.dark);
  path(-width * 0.16, width * 0.29, p.mid);
  for (let i = 3; i <= 11; i += 3) {
    const [px, py] = points[i],
      side = i % 2 === 0 ? -1 : 1;
    leaf(
      c,
      px + side * 0.022,
      py,
      Math.min(0.21, height * 0.23),
      side > 0 ? -0.7 : -2.52,
      p,
    );
  }
  const tip = points[12];
  shard(c, tip[0], tip[1], -1.37, 0.078, 0.032, p.light);
}

function charge(c, id, p, t, move, from = null) {
  const progress = phase(t, 0, move === "strike" ? 0.27 : 0.38);
  if (progress === 0 || progress === 1) return;
  const intensity = Math.sin(progress * Math.PI);
  c.save();
  c.globalAlpha *= intensity;
  const x = from ? from.x : 0.17,
    y = from ? -from.up : -0.47,
    r = move === "signature" ? 0.52 : 0.33;
  for (let i = 0; i < (move === "strike" ? 5 : 10); i++) {
    const theta = i * 2.4 + progress * 0.9,
      dist = r * (1 - 0.7 * progress) * (i % 2 === 0 ? 1 : 0.7);
    const px = x + Math.cos(theta) * dist,
      py = y + Math.sin(theta) * dist * 0.83;
    if (id === "sproutodon") leaf(c, px, py, 0.07, theta + 1.2, p);
    else if (id === "droplet")
      ellipse(c, px, py, 0.023, 0.034, i % 2 ? p.light : p.mid);
    else
      shard(c, px, py, theta + Math.PI, 0.08, 0.018, i % 2 ? p.light : p.mid);
  }
  if (move !== "strike") {
    ring(c, 0, -0.045, r * 1.1, r * 0.23, p.light, 0.014, -2.7, 0.62);
    ring(c, 0, -0.045, r * 0.9, r * 0.19, p.mid, 0.012, 0.87, 2.6);
  }
  c.restore();
}

// Breath begins at the held cast cel's muzzle and stays connected to it.
function fireVortex(c, p, t, d, hit, projectile = false) {
  const u = phase(t, .3, hit), fade = 1 - phase(t, .75, .96);
  if (!u || !fade) return;
  const mouthX = .13, mouthY = -.39;
  const tip = mix(mouthX, d, ease(u));
  c.save(); c.globalAlpha *= fade;
  if (projectile) {
    flame(c, tip, mouthY, .23, 0, p, Math.sin(t * 16));
  } else {
    // A tapered horizontal helix: no ground-origin tornado.
    const length = Math.max(.01, tip - mouthX);
    for (let i = 0; i <= 22; i++) {
      const q = i / 22, x = mouthX + length * q;
      const radius = .035 + .15 * q;
      flame(c, x, mouthY + Math.sin(q * 14 - t * 24) * radius * .38,
        radius * 1.55, 0, p, Math.sin(t * 16 + i));
    }
    for (let band = 0; band < 2; band++) {
      c.beginPath();
      for (let i = 0; i <= 70; i++) {
        const q = i / 70, x = mouthX + length * q;
        const y = mouthY + Math.sin(q * 16 - t * 22 + band * Math.PI) * (.018 + q * .14);
        if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.lineWidth = band ? .014 : .025; c.strokeStyle = band ? p.white : p.light; c.stroke();
    }
    flame(c, mouthX + .025, mouthY, .085, 0, p, Math.sin(t * 12));
  }
  c.restore();
}

export function palmContacts(move, technique) {
  const count = technique?.palms || (move === "signature" ? 5 : 1);
  const hit = IMPACT_TIME[move] ?? .56;
  return Array.from({ length: count }, (_, i) => hit - (count - 1 - i) * (count === 5 ? .08 : .12));
}
export function meleeTravel(t, hit, combo = false) {
  if (!combo) return t < hit ? ease(t / hit) : 1 - ease(phase(t, hit + .07, 1));
  return t < .27 ? ease(t / .27) : 1 - ease(phase(t, .78, 1));
}
export function palmFrame(t, contacts) {
  if (t < contacts[0] - .10) return t < .12 ? 0 : 2;
  for (const hit of contacts) {
    if (t < hit - .025) return 2;
    if (t < hit + .045) return 4;
  }
  return t < .82 ? 5 : t < .91 ? 6 : 7;
}
// `fists`: a grown body without paws leaves no paw print.
function palmCombination(c, p, t, d, move, technique, fists = false) {
  const contacts = palmContacts(move, technique);
  const bodyX = Math.max(0, d - .63) * meleeTravel(t, IMPACT_TIME[move], contacts.length > 1);
  const palmX = bodyX + .43;
  for (let i = 0; i < contacts.length; i++) {
    const hit = contacts[i], u = phase(t, hit - .12, hit + .10);
    if (!u || u === 1) continue;
    const side = i % 2 ? 1 : -1, y = -.29 + side * .035;
    c.save(); c.globalAlpha *= Math.sin(u * Math.PI);
    flame(c, palmX, y, .13 + (move === "heavy" ? .04 : 0), side * .10, p, Math.sin(u * 8));
    // Short contact arc stays by the extended paw, rather than flying alone.
    ring(c, palmX + .06, y, .12 + u * .10, .13, p.light, .022, -1.1, 1.1);
    if (t >= hit && !fists) {
      const fade = 1 - phase(t, hit, hit + .10);
      c.globalAlpha *= fade;
      ellipse(c, d - .12, y, .065, .055, p.white);
      for (let toe = -1; toe <= 1; toe++)
        ellipse(c, d - .12 + toe * .045, y - .07, .018, .026, p.light);
    }
    c.restore();
  }
}


function waterSwipe(c, p, t, d, hit, heavy) {
  const u = phase(t, heavy ? 0.28 : 0.2, hit),
    fade = 1 - phase(t, hit, hit + 0.18);
  if (!u || !fade) return;
  const x = mix(0.14, d, ease(u)),
    y = -0.43,
    r = heavy ? 0.34 : 0.24;
  c.save();
  c.globalAlpha *= fade;
  c.translate(x, y);
  if (heavy) {
    waterWheel(c, 0, -0.02, r, u * 4.5, p);
    for (let i = 0; i < 5; i++)
      bubble(
        c,
        -0.17 - i * 0.07,
        Math.sin(i * 2 + u * 9) * 0.09,
        0.064 - i * 0.009,
        p,
      );
  } else {
    c.rotate(-1.0 + 1.64 * u);
    for (let i = 0; i < 2; i++) {
      const s = 1 - i * 0.24;
      c.fillStyle = i === 0 ? p.dark : p.light;
      c.beginPath();
      c.moveTo(-r * s * 1.1, -r * s * 0.91);
      c.bezierCurveTo(
        r * s * 0.58,
        -r * s * 1.43,
        r * s * 1.3,
        -r * s * 0.12,
        r * s * 0.41,
        r * s * 1.1,
      );
      c.bezierCurveTo(
        r * s * 0.81,
        r * s * 0.04,
        -r * s * 0.23,
        -r * s * 0.93,
        -r * s * 1.1,
        -r * s * 0.91,
      );
      c.fill();
    }
    bubble(c, 0.28, -0.15, 0.04, p);
    bubble(c, -0.21, -0.12, 0.029, p);
  }
  c.restore();
}
function waterDance(c, p, t, d, hit) {
  // Bubbles braid along two arcs, then break into a crown of spray.
  for (let i = 0; i < 7; i++) {
    const start = 0.16 + i * 0.044,
      u = phase(t, start, hit + i * 0.028);
    if (u === 0 || u === 1) continue;
    const h = i % 2 === 0 ? 0.34 : -0.13;
    const px = mix(0.2, d, ease(u)),
      py = -0.42 - Math.sin(u * Math.PI) * h;
    bubble(c, px, py, 0.069 + 0.04 * (i % 3), p);
    bubble(c, px - 0.08, py + 0.05, 0.022, p);
  }
  const u = phase(t, hit, 0.98);
  if (u > 0 && u < 1) {
    c.save();
    c.globalAlpha *= 1 - u;
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (1.08 + i * 0.105);
      const dist = (0.12 + burst(u) * 0.56) * (1 - 0.24 * (i % 2));
      const x = d + Math.cos(a) * dist,
        y = -0.36 + Math.sin(a) * dist + 0.24 * u * u;
      shard(c, x, y, a, 0.13 * (1 - u), 0.029, p.light);
      ellipse(
        c,
        x + Math.cos(a) * 0.08,
        y + Math.sin(a) * 0.08,
        0.022,
        0.029,
        p.white,
      );
    }
    c.restore();
  }
}
function wheelSmash(c, p, t, d, hit) {
  const u = phase(t, 0.17, hit),
    decay = phase(t, hit, hit + 0.12);
  if (u > 0 && decay < 1) {
    const x = mix(0.14, d, ease(u)),
      y = -0.31 - Math.sin(u * Math.PI) * 0.65;
    const r = (0.21 + 0.22 * burst(u)) * (1 - decay * 0.5);
    c.save();
    c.globalAlpha *= 1 - decay;
    waterWheel(c, x, y, r, t * 25, p);
    for (let i = 1; i < 8; i++) {
      const q = Math.max(0, u - i * 0.035);
      ellipse(
        c,
        mix(0.14, d, ease(q)),
        -0.31 - Math.sin(q * Math.PI) * 0.65 + (i % 2) * 0.095,
        0.052 * (1 - i * 0.09),
        0.03,
        p.light,
      );
    }
    c.restore();
  }
  const wave = phase(t, hit, 0.98);
  if (wave > 0 && wave < 1) {
    c.save();
    c.globalAlpha *= 1 - wave;
    for (const side of [-1, 1]) {
      c.save();
      c.translate(d + side * 0.31 * burst(wave), -0.055);
      c.scale(side, 1);
      c.fillStyle = p.mid;
      c.beginPath();
      c.moveTo(-0.27, 0);
      c.bezierCurveTo(-0.05, -0.02, -0.13, -0.38, 0.08, -0.42);
      c.bezierCurveTo(0.25, -0.47, 0.3, -0.3, 0.19, -0.27);
      c.quadraticCurveTo(0.22, -0.43, 0.09, -0.34);
      c.quadraticCurveTo(0.01, -0.17, 0.3, 0);
      c.closePath();
      c.fill();
      c.restore();
    }
    c.restore();
  }
}

function leafJab(c, p, t, d, hit) {
  const u = phase(t, 0.2, hit),
    tail = 1 - phase(t, hit, hit + 0.1);
  if (!u || !tail) return;
  const x = mix(0.13, d, ease(u)),
    y = -0.45 + 0.06 * Math.sin(u * TAU);
  c.save();
  c.globalAlpha *= tail;
  // The thorn tip travels with an uncoiling vine connected to the striker.
  const curl = Math.sin(u * Math.PI) * 0.28;
  for (const [color, width, offset] of [
    [p.deep, 0.051, 0],
    [p.mid, 0.022, -0.008],
  ]) {
    c.beginPath();
    c.moveTo(0.14, -0.36 + offset);
    c.bezierCurveTo(
      0.28,
      -0.7 - curl,
      mix(0.14, x, 0.57),
      -0.12 + curl,
      x,
      y + offset,
    );
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  for (let i = 3; i >= 0; i--) {
    leaf(
      c,
      x - i * 0.07,
      y + (i ? Math.sin(i * 2 + u * 8) * 0.07 : 0),
      0.28 - i * 0.047,
      (i ? i * 0.5 : 0) - 0.12,
      p,
    );
  }
  shard(c, x + 0.08, y, -0.1, 0.18, 0.021, p.white);
  c.restore();
}
function stomp(c, p, t, d, hit) {
  for (let i = 0; i < 7; i++) {
    const frac = i / 6,
      start = 0.24 + 0.29 * frac,
      u = phase(t, start, start + 0.33);
    if (!u || u === 1) continue;
    const x = mix(0.15, d, frac),
      h = Math.sin(Math.PI * u) * (0.15 + 0.13 * frac);
    c.fillStyle = p.deep;
    c.beginPath();
    c.moveTo(x - 0.1, -0.012);
    c.lineTo(x - 0.06, -h * 0.7);
    c.lineTo(x + 0.015, -h);
    c.lineTo(x + 0.085, -h * 0.64);
    c.lineTo(x + 0.11, -0.006);
    c.fill();
    c.fillStyle = p.mid;
    c.beginPath();
    c.moveTo(x - 0.06, -h * 0.7);
    c.lineTo(x + 0.015, -h);
    c.lineTo(x + 0.06, -h * 0.7);
    c.lineTo(x, -h * 0.53);
    c.fill();
    if (i % 2 === 0) leaf(c, x + 0.07, -h - 0.025, 0.13, u * 2 - 1, p);
  }
}
function vineSnare(c, p, t, d, hit) {
  const grow = phase(t, 0.24, hit),
    fade = 1 - phase(t, 0.78, 0.99);
  if (!grow || !fade) return;
  c.save();
  c.globalAlpha *= fade;
  for (let i = 0; i < 13; i++) {
    const q = i / 12,
      b = phase(grow, q * 0.81, q * 0.81 + 0.18);
    if (!b) continue;
    const x = mix(0.11, d, q),
      y = -0.042 + Math.sin(i * 1.45) * 0.018;
    shard(c, x, y, -0.12, 0.12 * b, 0.022, p.dark);
    if (i % 3 === 0) leaf(c, x, y - 0.025, 0.072 * b, -0.55 - i * 0.3, p);
  }
  for (let i = 0; i < 3; i++) {
    const u = phase(t, 0.38 + i * 0.055, hit + 0.05 + i * 0.025);
    if (!u) continue;
    vine(
      c,
      d + (i - 1) * 0.23,
      -0.015,
      (0.69 + (i % 2) * 0.18) * burst(u) * fade,
      (1 - i) * 0.31,
      t * 3 + i * 1.4,
      p,
    );
  }
  c.restore();
}
function forestEruption(c, p, t, d, hit) {
  const travel = phase(t, 0.15, 0.53);
  if (!travel) return;
  for (let i = 0; i < 5; i++) {
    const q = i / 4,
      start = 0.19 + q * 0.24,
      u = phase(t, start, start + 0.28);
    if (!u || u === 1) continue;
    vine(
      c,
      mix(0.19, d, q),
      -0.01,
      Math.sin(u * Math.PI) * 0.26,
      0.14,
      q * 3,
      p,
      0.035,
    );
  }
  const grow = phase(t, 0.41, hit + 0.035),
    fade = 1 - phase(t, 0.79, 1);
  if (!grow || !fade) return;
  c.save();
  c.globalAlpha *= fade;
  for (let i = -2; i <= 2; i++) {
    const h = (1.1 - Math.abs(i) * 0.21) * burst(grow) * (0.74 + 0.26 * fade),
      x = d + i * 0.114;
    vine(
      c,
      x,
      -0.01,
      h,
      i * 0.15,
      -1.8 + i * 0.77 + t * 3,
      p,
      0.075 - Math.abs(i) * 0.01,
    );
    if (grow > 0.55) {
      const topx =
        x + i * 0.15 + Math.sin(6.5 - 1.8 + i * 0.77 + t * 3) * h * 0.17;
      const spread = phase(grow, 0.55, 1);
      for (let j = 0; j < 3; j++)
        leaf(c, topx + (j - 1) * 0.08, -h, 0.26 * spread, -2.9 + j * 0.94, p);
    }
  }
  c.restore();
}
function impact(c, p, t, d, hit, move) {
  const u = phase(t, hit, hit + (move === "strike" ? 0.22 : 0.33));
  if (!u || u === 1) return;
  const strength = move === "signature" ? 1.35 : move === "strike" ? 0.71 : 1;
  c.save();
  c.globalAlpha *= 1 - u;
  c.translate(d, -0.43);
  const shock = burst(u);
  for (let i = 0; i < 12; i++) {
    const a = i * 2.399,
      r = (0.06 + 0.2 * shock) * (1 + (i % 3) * 0.28) * strength;
    shard(
      c,
      Math.cos(a) * r,
      Math.sin(a) * r,
      a,
      (0.12 + 0.035 * (i % 4)) * (1 - u) * strength,
      0.023 * strength,
      i % 3 === 0 ? p.white : p.light,
    );
  }
  if (u < 0.27) {
    const s = (1 - u / 0.27) * 0.2 * strength;
    shard(c, 0, 0, -1.17, s * 1.8, s * 0.31, p.white);
    shard(c, 0, 0, 2.0, s * 1.2, s * 0.26, p.white);
    shard(c, 0, 0, 0.09, s * 1.7, s * 0.34, p.white);
  }
  if (move !== "strike") {
    const r = (0.1 + 0.44 * shock) * strength;
    ring(
      c,
      0,
      0.39,
      r,
      r * 0.2,
      p.light,
      0.018 * (1 - u) + 0.005,
      -2.95,
      -0.22,
    );
    ring(
      c,
      0,
      0.39,
      r * 0.87,
      r * 0.19,
      p.mid,
      0.024 * (1 - u) + 0.004,
      0.13,
      2.55,
    );
  }
  c.restore();
}
function guard(c, id, p, t, time) {
  const wave = 0.5 + 0.5 * Math.sin(time * 7);
  c.save();
  const x = 0.17,
    y = -0.43;
  if (id === "droplet") {
    c.globalAlpha *= 0.2 + 0.12 * wave;
    ellipse(c, 0.04, y, 0.35, 0.46, p.mid);
    c.restore();
    c.save();
    ring(c, 0.04, y, 0.35, 0.46, p.light, 0.024, -1.6, 1.38);
    for (let i = 0; i < 4; i++) {
      const a = time * 1.4 + (i * TAU) / 4;
      bubble(c, 0.04 + Math.cos(a) * 0.34, y + Math.sin(a) * 0.44, 0.029, p);
    }
  } else if (id === "sproutodon") {
    vine(c, x + 0.11, -0.05, 0.77, -0.04, 0.5 + wave * 0.6, p, 0.061);
    for (let i = 0; i < 4; i++)
      leaf(c, x + 0.13, -0.15 - i * 0.16, 0.22, -0.65 - wave * 0.1, p);
  } else if (id !== "flarepaw") {
    c.globalAlpha *= .5 + .15 * wave;
    ring(c, x, y, .28, .4, p.light, .024, -1.4, 1.4);
    ring(c, x - .025, y, .25, .36, p.mid, .013, -1.4, 1.4);
  } else {
    for (let i = 0; i < 5; i++) {
      const a = -1.12 + i * 0.54,
        h = 0.14 + 0.038 * Math.sin(time * 7 + i);
      flame(
        c,
        x + 0.2 * Math.cos(a),
        y + 0.37 * Math.sin(a),
        h,
        -1.3 + a * 0.3,
        p,
        wave,
      );
    }
    ring(c, x - 0.05, y, 0.3, 0.43, p.light, 0.018, -1.15, 1.19);
  }
  c.restore();
}

// Expansion effects are separate from character cels and share the same
// normalized contact time as damage. White Miko Aura is Neutral, not lightning.
function expansionFX(c, id, p, t, d, hit, move) {
  if(surveyMonari[id]){surveyStrike(c,id,p,t,d,hit,move);return;}
  const u = phase(t, .25, hit), fade = 1 - phase(t, hit + .08, .97);
  if (u <= 0 || fade <= 0) return;
  const x = mix(.15, d, ease(u)), y = -.38;
  c.save(); c.globalAlpha *= fade;
  if (id === "umbrelette") {
    if (move === "cast") {
      ellipse(c, x, y, .11 + u * .06, .13 + u * .07, p.deep);
      ring(c, x, y, .16, .21, p.light, .024, t * 7, t * 7 + 5.2);
    } else {
      for (let i = 0; i < (move === "signature" ? 4 : 2); i++)
        ring(c, x, y, .16 + i * .04, .29, i % 2 ? p.light : p.mid, .027, -.9, 1.05, i % 2 ? .65 : -.65);
    }
  } else if (id === "miko") {
    if (move === "cast") {
      ellipse(c, x, y, .12, .10, p.mid);
      ellipse(c, x, y, .075, .065, p.white);
      ring(c, x, y, .18, .15, p.white, .018);
    } else if (move === "heavy") {
      ring(c, x, -.25, .29, .24, p.white, .04, -1.5, 1, -.4);
    } else {
      const count = move === "signature" ? 6 : 3;
      for (let i = 0; i < count; i++) {
        const beat = Math.sin(Math.PI * phase(t, .25 + i * .045, .6 + i * .045));
        if (beat > 0) shard(c, x - i * .035, y + (i % 3 - 1) * .08, (i % 2 ? 1 : -1) * .15, .19 * beat, .055 * beat, p.white);
      }
    }
  } else if (id === "voltkit") {
    for (let branch = 0; branch < 3; branch++) {
      c.beginPath(); c.moveTo(x - .2, y + (branch - 1) * .07);
      for (let i = 1; i <= 6; i++) c.lineTo(x - .2 + i * .065, y + (branch - 1) * .07 + (i % 2 ? .055 : -.055));
      c.strokeStyle = branch === 1 ? p.white : p.mid; c.lineWidth = branch === 1 ? .025 : .014; c.stroke();
    }
  } else if (id === "pangnor") {
    const ground = move === "cast" || move === "signature";
    ring(c, x, ground ? -.035 : y, .24 + .15 * u, ground ? .075 : .26, p.light, .03, .1, 5.6);
    for (let i = 0; i < 5; i++) shard(c, x + (i - 2) * .065, ground ? -.02 : y, -Math.PI / 2 + (i - 2) * .22, .12 + .07 * u, .045, i % 2 ? p.mid : p.dark);
  } else if (id === "pufflet") {
    for (let i = 0; i < 3; i++) ring(c, x + i * .06, y, .13 + i * .055, .26 + i * .025, i === 1 ? p.white : p.light, .017, -.8 + t * 3, 3.7 + t * 3, -.3);
  }
  c.restore();
}

// Soft reflected light around the launch and impact keeps a readable silhouette.
function reflectedLight(c, p, t, d, hit, move) {
  const strength = move === "signature" ? 1 : move === "cast" ? 0.78 : 0.46;
  const flight = phase(t, 0.13, hit);
  const wound = Math.sin(Math.PI * phase(t, 0, hit));
  const contact = Math.sin(Math.PI * phase(t, hit - 0.06, hit + 0.19));
  c.save();
  c.globalCompositeOperation = "screen";
  for (const [x, y, power] of [
    [mix(0.12, d, flight), -0.36, wound * 0.34],
    [d, -0.25, contact * 0.68],
  ]) {
    if (power < 0.01) continue;
    const radius = (0.24 + 0.48 * strength) * Math.sqrt(power + 0.25);
    const gradient = c.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, p.light);
    gradient.addColorStop(0.4, p.mid);
    gradient.addColorStop(1, p.mid + "00");
    c.globalAlpha = power * strength;
    c.fillStyle = gradient;
    c.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
  }
  c.restore();
}
export function drawMoveFX(
  ctx,
  { id, move, technique, t, fromX, toX, groundY, size, dir = 1, time = 0 },
) {
  const p = ink[id];
  if (!p || !(size > 0) || !Number.isFinite(t)) return;
  const facing = dir < 0 ? -1 : 1,
    d = (toX - fromX) / (size * facing);
  ctx.save();
  ctx.translate(fromX, groundY);
  ctx.scale(size * facing, size);
  if (move === "guard") guard(ctx, id, p, t, time);
  else if (Object.hasOwn(IMPACT_TIME, move)) {
    const hit = IMPACT_TIME[move];
    t = clamp(t);
    reflectedLight(ctx, p, t, d, hit, move);
    charge(ctx, id, p, t, move);
    if (id === "flarepaw") {
      if (move === "cast") fireVortex(ctx, p, t, d, hit, technique?.name === "Ember Shot");
      else palmCombination(ctx, p, t, d, move, technique);
    } else if (id === "droplet") {
      if (move === "cast") waterDance(ctx, p, t, d, hit);
      else if (move === "signature") wheelSmash(ctx, p, t, d, hit);
      else waterSwipe(ctx, p, t, d, hit, move === "heavy");
    } else if (id === "sproutodon") {
      if (move === "cast") vineSnare(ctx, p, t, d, hit);
      else if (move === "signature") forestEruption(ctx, p, t, d, hit);
      else if (move === "heavy") stomp(ctx, p, t, d, hit);
      else leafJab(ctx, p, t, d, hit);
    } else expansionFX(ctx, id, p, t, d, hit, move);
    impact(ctx, p, t, d, hit, move);
  }
  ctx.restore();
}

// Physics owns the position; these motifs only decorate that position.
// `path`: how far it has visibly come from the mouth or hand, in radii, and which way it points.
// One move, one look: the pattern of its technique (fx/looks.js) decides how many fly and how.
export function drawLiveProjectile(ctx, shot, x, y, radius, time, path = null) {
  radius *= shot.action.technique?.girth || 1;
  hue = shot.action.hue || "";
  const technique = shot.action.technique, look = lookOf(technique), motion = technique?.motion || shot.action.motion;
  if (hue === "black" && motion === "breath") return drawBlackBreath(ctx, x, y, radius, Math.sign(shot.vx) || 1, path?.flown, time, shot.n || 0);
  if (!technique && shot.action.move === "heavy" && shot.actor.id === "flarepaw") return blaze(ctx, shot, x, y, radius * [1, 1.35, 1.8][(shot.actor.stage || 1) - 1], time, path);
  if (look === "edges") return drawDarkEdge(ctx, x, y, radius, Math.sign(shot.vx) || 1, shot.n || 0, time, path?.flown);
  if (look === "tether") return drawPullStar(ctx, x, y, (path?.size || radius * 9), time);
  if (technique?.id === "soaking-mist") return drawMist(ctx, x, y, radius, Math.sign(shot.vx) || 1, path?.flown, time);
  if (look === "plain" || !path || technique.web || technique.blast) return drawOneShot(ctx, shot, x, y, radius, time, path);
  const ink = (technique.shared ? elementInk(shot.action.element) : inkFor(shot.actor.id, shot.action.element)) || elementInk(shot.action.element), little = { ...shot, distance: 9, action: { ...shot.action, technique: { ...technique, id: "part", variantOf: null, motion: "twins" } } };
  drawPattern(ctx, look, { x, y, radius, path, side: Math.sign(shot.vx) || 1, time, ink, size: path.size || radius * 9, breath: motion === "breath", big: bigShot(shot.actor.id, shot.action), small: (px, py, r) => drawOneShot(ctx, little, px, py, r, time, { flown: 9 }) },
    (px, py, r, at) => drawOneShot(ctx, shot, px, py, r, time, at));
}
// The held attack of Flarepaw's line: a wall of fire that starts as wide as the mouth and ends as
// tall as the one who breathes it.
function blaze(c, shot, x, y, r, time, path) {
  const p = inkFor(shot.actor.id, "fire"), side = Math.sign(shot.vx) || 1, long = Math.max(.5, (path?.flown ?? 4) / [1, 1.35, 1.8][(shot.actor.stage || 1) - 1]), n = 11;
  c.save(); c.translate(x, y); if (path?.angle) c.rotate(path.angle); c.scale(side * r, r);
  for (let i = 0; i <= n; i++) { const q = i / n, px = -Math.min(long, 5.2) * (1 - q), w = .30 + 1.05 * q, sway = Math.sin(time * 21 - q * 9) * .22 * q; flame(c, px, sway, w * 1.15, Math.sin(time * 13 + i) * .12, p, Math.sin(time * 19 + i * 1.7)); }
  for (let i = 0; i < 9; i++) { const u = (time * 2.1 + i / 9) % 1, px = -Math.min(long, 5.2) * (1 - u), up = (i % 2 ? 1 : -1) * (.35 + .9 * u); c.globalAlpha = .9 * (1 - u * .6); flame(c, px + .5, up, .22 + .22 * u, (i % 2 ? .5 : -.5), p, Math.sin(time * 23 + i)); }
  c.restore();
}
function drawOneShot(ctx, shot, x, y, radius, time, path = null) {
  const p = shot.action.technique?.shared ? elementInk(shot.action.element) : inkFor(shot.actor.id, shot.action.element);
  if (!p) return;
  ctx.save(); ctx.translate(x, y); if (path?.angle) ctx.rotate(path.angle); ctx.scale(radius, radius);
  const breath = (shot.action.technique?.motion || shot.action.motion) === "breath", gone = path?.flown ?? (Number.isFinite(shot.distance) ? shot.distance / (shot.radius || 1) : 9);
  if (shot.action.technique?.blast) { const grow = .30 + .70 * clamp(gone / 5); ctx.scale((Math.sign(shot.vx) || 1) * 1.25 * grow, 1.25 * grow); petalBlast(ctx, time, shot.action.technique.blast, gone); ctx.restore(); return; }
  // A breath is as thin as the mouth it leaves, and opens on the way.
  const wide = breath ? .42 + .58 * clamp(gone / 6) : 1; if (breath) ctx.scale(wide, wide);
  // A trail grows out of the muzzle; it never reaches back through the body.
  if (!breath && shot.actor.id !== "lavyke" && Number.isFinite(shot.distance) && shot.radius > 0 && shot.distance < shot.radius * 6) {
    // The big effects swell out of the hand; the older ones are cut at it.
    if (bigShot(shot.actor.id, shot.action)) { const grow = .42 + .58 * Math.sin(Math.PI / 2 * clamp(shot.distance / (shot.radius * 4.5))); ctx.scale(grow, grow); }
    else { const back = shot.distance / shot.radius + .7, facing = Math.sign(shot.vx) || 1; ctx.beginPath(); ctx.rect(facing > 0 ? -back : -9, -9, back + 9, 18); ctx.clip(); }
  }
  const own = shot.actor.id === "sproutodon" ? shot.action.technique?.motion === "wave" : shot.actor.id === "droplet" ? techniqueIdentity(shot.action.technique) === "aqua-splash" : hasShotArt(shot.actor.id);
  if(shot.action.technique?.shared||own||shot.action.motion==="slash"){ctx.scale(Math.sign(shot.vx)||1,1);drawShot(ctx,shot.actor.id,shot.action,p,time,{leaf,bubble,flame},gone/wide);}
  else if(surveyMonari[shot.actor.id])surveyProjectile(ctx,shot,p,time);
  else if (shot.actor.id === "uvee") {
    const wave = techniqueIdentity(shot.action.technique) === "uvee-orbital-wave";
    ellipse(ctx, 0, 0, wave ? 1.2 : 1, wave ? .6 : 1, p.mid);
    ring(ctx, 0, 0, 1.3, wave ? .7 : 1.1, p.light, .2, time*9, time*9+5.5);
    for (let n=0;n<4;n++) shard(ctx, Math.cos(time*7+n*1.57)*.5, Math.sin(time*7+n*1.57)*.5, n*1.57, .9, .15, p.white);
  } else if (shot.actor.id === "flarepaw") {
    const vortex = techniqueIdentity(shot.action.technique) === "flame-vortex" || !shot.action.technique;
    const facing = Math.sign(shot.vx) || 1;
    ctx.scale(facing,1);
    if (vortex) {
      // A mouth-fired flame helix: a shaped fire body plus two spinning bands.
      for(let n=13;n>=0;n--){
        const q=n/13, px=-q*3.8, width=.85-q*.53;
        flame(ctx,px,Math.sin(q*13-time*22)*width*.32,width*1.4,0,p,Math.sin(time*17+n));
      }
      for(let band=0;band<2;band++){
        ctx.beginPath();
        for(let n=0;n<=40;n++){
          const q=n/40, px=-q*3.8,py=Math.sin(q*15-time*22+band*Math.PI)*(.74-q*.53);
          if(n)ctx.lineTo(px,py);else ctx.moveTo(px,py);
        }
        ctx.strokeStyle=band?p.white:p.light;ctx.lineWidth=band?.10:.18;ctx.stroke();
      }
    }else{
      flame(ctx,0,0,1.45,0,p,Math.sin(time*19));
      for(let i=1;i<=5;i++)shard(ctx,-i*.55,Math.sin(time*17+i)*.45,0,.28,.08,i%2?p.light:p.mid);
    }
  } else if (shot.actor.id === "droplet") {
    const dance=techniqueIdentity(shot.action.technique) === "bubble-dance";
    const facing=Math.sign(shot.vx)||1;ctx.scale(facing,1);
    if(techniqueIdentity(shot.action.technique)==='aqua-splash'){
      // Fist-sized condensed water slug, with a tight speed trail.
      ctx.beginPath();ctx.moveTo(1.25,0);ctx.bezierCurveTo(.7,-.9,-1.1,-.85,-1.1,0);ctx.bezierCurveTo(-1.1,.85,.7,.9,1.25,0);ctx.fillStyle=p.mid;ctx.fill();
      ellipse(ctx,.05,-.04,.68,.35,p.white);
      for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-.8,-.3+i*.3);ctx.lineTo(-3-i*.45,-.2+i*.2);ctx.strokeStyle=p.light;ctx.lineWidth=.09;ctx.stroke();}
    }else if(dance){
      for(let i=0;i<7;i++){
        const a=time*7+i*TAU/7;
        bubble(ctx,Math.cos(a)*.64,Math.sin(a)*.64,.33+(i%2)*.05,p);
      }
      bubble(ctx,0,0,.58,p);
      for(let i=1;i<=5;i++)bubble(ctx,-1-i*.43,Math.sin(time*8+i)*.45,.22-i*.025,p);
    }else{
      waterWheel(ctx,0,0,.95,time*9,p);
      ellipse(ctx,.02,0,.70,.60,p.mid);
      ring(ctx,.06,-.07,.57,.46,p.white,.12,3.6,5.2);
      for(let i=1;i<=7;i++){
        const px=-i*.37,py=Math.sin(time*13+i*1.5)*.64;
        bubble(ctx,px,py,.23-i*.018,p);
      }
    }
  } else if (shot.actor.id === "sproutodon") {
    const facing=Math.sign(shot.vx)||1;ctx.scale(facing,1);ctx.rotate(Math.sin(time*11)*.10);
    // Aura-coated seed with a split shell, leaf crown and visible seed veins.
    ellipse(ctx,0,0,.94,.85,p.deep);
    ellipse(ctx,.04,-.05,.78,.69,p.dark);
    ellipse(ctx,.13,-.15,.59,.49,p.light);
    ring(ctx,-.02,.02,.47,.56,p.mid,.13,-1.3,1.3,.3);
    leaf(ctx,-.45,-.50,.95,-.35,p);leaf(ctx,-.45,.48,.85,.45,p);
    shard(ctx,.67,-.04,0,.40,.12,p.white);
    for(let i=1;i<=5;i++)leaf(ctx,-.8-i*.47,Math.sin(time*12+i)*.38,.47-i*.045,time*4+i,p);
  } else {
    ellipse(ctx, 0, 0, 1.1, .9, p.mid);
    ring(ctx, 0, 0, 1.3, 1.1, p.light, .2, time * 12, time * 12 + 4.9);
    ellipse(ctx, -.2, -.1, .45, .35, p.white);
    for (let n = 1; n <= 3; n++) shard(ctx, -Math.sign(shot.vx) * n * .8, Math.sin(time * 14 + n) * .6, 0, .6, .1, p.light);
  }
  ctx.restore();
}

// Presentation samples the live action, never a timer-created target position.
// No opponent coordinate is accepted by this API: misses must look like misses.
export function drawLiveActionFX(ctx, args) {
  const {actor, action:a, x, y, aimX, groundY, size, span, across = 0, time} = args; hue = a?.hue || "";
  const p = a && ink[actor.id] ? inkFor(actor.id, a.element) : null;
  if (!p || !a || !(size > 0) || !(span > 0)) return;
  // Species with an authored rig draw their own choreography for the move.
  if (drawRigFX(ctx, args, "front")) return;
  const t = clamp(a.t / a.duration), hit = a.contact;
  const key = techniqueIdentity(a.technique);
  ctx.save();
  // The grand ending of a Soul Burst is drawn by fx/bursts.js.
  if (a.kind === 'area' && (a.plan || a.technique?.grand || a.technique?.clones)) { ctx.restore(); return; }
  if (a.kind === 'area') {
    // Keep the warning and growth inside the actual aimed ground region.
    ctx.translate(aimX, groundY); ctx.scale(size * a.dir, size);
    const radius = .115 * span / size;
    ring(ctx, 0, -.015, radius, radius * .18, p.dark, .025);
    ring(ctx, 0, -.02, radius * .90, radius * .14, p.light, .009, time * 2, time * 2 + 4.8);
    // The attack leaves its owner at once and races along the floor to the target.
    if (t < hit && !a.plan && a.technique?.look !== 'hole' && !opensMoving(bodyId(actor), a)) {
      const s = a.t / launchRate(a), u = phase(s, .07, COMBAT.launch.area - .04), q = HOME[actor.id] === a.element ? p : elementInk(a.element) || p;
      if (u > 0) {
        const from = Math.min(-radius, (x - aimX) * a.dir / size + .16), head = from * (1 - u), tail = from * (1 - Math.max(0, u - .5));
        ellipse(ctx, (head + tail) / 2, -.02, (head - tail) / 2 + .02, .030, q.mid); ellipse(ctx, (head * 1.4 + tail * .6) / 2, -.022, (head - tail) / 2.8 + .01, .014, q.white || q.light);
        for (let i = 0; i < 5; i++) { const at = head - i * .09; if (at > from) shard(ctx, at, -.05 - .05 * Math.abs(Math.sin(i * 2.1 + s * 40)), -1.2 - i * .12, .13 - i * .018, .030, i % 2 ? q.light : q.mid); }
      }
    }
    const forest = actor.id === 'sproutodon' && !a.technique?.shared && !a.technique?.mastery;
    if (!forest || lookOf(a.technique) !== "plain") drawGround(ctx, lookOf(a.technique), a.element, radius, t, hit, time, GEM.has(actor.id) || HOME[actor.id] === a.element ? p : elementInk(a.element), a.technique?.look || (a.technique?.shared && a.element === "fire" ? "tornado" : "") || (GEM.has(actor.id) && ["stone", "cosmic"].includes(a.element) ? "crystal" : ""));
    else if (actor.id === 'sproutodon') {
      const grow = burst(phase(t, hit - .20, hit));
      const fade = 1 - phase(t, Math.max(hit + .1, .78), 1);
      ctx.globalAlpha *= fade;
      const burstMove = a.move === 'signature';
      const roots = key === 'root-pulse';
      const count = burstMove ? 5 : roots ? 4 : 3;
      for (let i=0;i<count;i++) {
        const q = count === 1 ? 0 : i/(count-1)*2-1;
        const h = (burstMove ? .85 : roots ? .40 : .69) * (1 - Math.abs(q)*.18) * grow;
        const base = q * radius * .64;
        vine(ctx, base, -.015, h, -q * .09, time*3+i*1.4, p, roots ? .075 : .055);
        if (roots && grow > .3) shard(ctx, base, -.07, -1.57+q*.25, .15*grow, .07, p.light);
      }
      if (roots) {
        const wave=phase(t, hit-.05, hit+.27);
        if (wave>0&&wave<1) {ctx.globalAlpha *= 1-wave;ring(ctx,0,-.04,radius*burst(wave),radius*.22*burst(wave),p.light,.04);}
      }
      for(let i=0;i<(burstMove?12:6);i++){
        const u=phase(t,hit-.1+i*.008,hit+.32+i*.008);
        if(u>0&&u<1)leaf(ctx, Math.sin(i*2.4)*radius*.8, -.1-u*(burstMove?.9:.45), .10*(1-u),time*4+i,p);
      }
    }
    ctx.restore(); return;
  }
  ctx.translate(x,y); ctx.scale(size*a.dir,size);
  if(a.move==='step') {
    ctx.globalAlpha *= Math.sin(t*Math.PI)*.60;
    for(let i=0;i<3;i++)ring(ctx,-.06-i*.10,-.38,.16,.33,p.light,.018,-1.3,1.3);
    ctx.restore();return;
  }
  if(a.kind==='support'){
    drawBlessing(ctx,lookOf(a.technique),a.element,elementInk(a.element)&&HOME[actor.id]!==a.element?elementInk(a.element):p,t,time);
    ctx.restore();return;
  }
  if(a.move==='guard') {
    guard(ctx,actor.id,p,t,time);
    if(a.technique?.shared){ctx.save();ctx.globalAlpha*=.8;drawBlessing(ctx,lookOf(a.technique),a.element,elementInk(a.element)||p,t,time);ctx.restore();}
    if(key==='uvee-mirror-veil') {
      ring(ctx,.17,-.43,.30,.41,p.white,.03,time*4,time*4+4.8);
      for(let i=0;i<4;i++)shard(ctx,.17+Math.cos(i*1.57)*.27,-.43+Math.sin(i*1.57)*.38,i*1.57,.08,.02,p.white);
    }
    ctx.restore();return;
  }
  if(a.kind==='projectile') {
    // A sword cut or a punch is drawn on the release that throws the blast.
    if(choreographed(actor.id)&&a.released){ctx.save();drawStrikes(ctx,{actor,action:a,reach:.3,time,p,tools:{flame,leaf,bubble,shard}});ctx.restore();ctx.restore();return;}
    // Gather at the body; the flight is rendered only by drawLiveProjectile.
    if(!a.released) {
      const build=phase(t,0,a.shots?.[0]??.30), strength=Math.sin(build*Math.PI*.8);
      ctx.globalAlpha*=strength;
      if(actor.id==='flarepaw')flame(ctx,.20,-.43,.08+.10*build,0,p,Math.sin(time*18));
      else if(actor.id==='droplet') {
        const dance=key==='bubble-dance';
        // Water packs itself around the leading fist, ready to be punched off.
        if(key==='aqua-splash'){for(let i=0;i<4;i++){const u=(time*2.2+i/4)%1,angle=i*1.57+time*5;bubble(ctx,.33+Math.cos(angle)*.17*(1-u),-.37+Math.sin(angle)*.15*(1-u),.012+.026*u,p);}bubble(ctx,.33,-.37,.03+.055*build,p);}
        else for(let i=0;i<(dance?5:3);i++){
          const angle=time*4+i*TAU/(dance?5:3);
          bubble(ctx,.18+Math.cos(angle)*.20,-.43+Math.sin(angle)*.14,.035+.02*build,p);
        }
      } else if(actor.id==='sproutodon') {
        for(let i=0;i<4;i++)leaf(ctx,.15+Math.cos(time*4+i*1.57)*.13,-.60+Math.sin(time*4+i*1.57)*.08,.13,time+i,p);
        ellipse(ctx,.20,-.48,.065*build,.085*build,p.light);
      } else if(a.motion!=='slash'&&!a.cannon) {
        // Gathers where it will leave from.
        charge(ctx,actor.id,p,Math.min(.37,t/(a.shots?.[0]??.3)*.37),a.move,muzzleAt(bodyId(actor),a,actor.basicCount));
      }
    }
    ctx.restore();return;
  }
  if(a.kind==='melee') {
    // Every hit is drawn as the body part that lands it. Whole-body element
    // effects that still suit the move are kept underneath.
    if(choreographed(actor.id)&&!/^move-reviewed/.test(a.animationClip||'')) {
      const reach=((a.profile?.reach??.145)+(a.profile?.reach>.46?across:0))*span/size,active=a.phase==='attack';
      if(actor.id==='lavyke'&&a.technique?.motion==='rush'&&!a.technique.shell&&a.phase!=='startup'&&t<hit+.2)for(let i=0;i<4;i++)flame(ctx,-.14-i*.08,-.16+Math.sin(time*18+i)*.025,.10-i*.012,-.1,p,time+i);
      if(key==='vine-lash'&&active)leafJab(ctx,p,t,reach,hit);
      ctx.save();const drawn=drawStrikes(ctx,{actor,action:a,reach,time,p,tools:{flame,leaf,bubble,shard}});ctx.restore();
      if(drawn){ctx.restore();return;}
    }
    if(actor.id==='lavyke'&&a.technique?.motion==='rush'){
      // Shoulder/leg flames travel with the low charge; no mouth-fired beam.
      const energy=a.phase==='approach'?1:Math.sin(Math.PI*phase(t,.12,.82));
      ctx.globalAlpha*=Math.max(0,energy);
      for(let i=0;i<4;i++)flame(ctx,-.12-i*.07,-.13+Math.sin(time*18+i)*.025,.075-i*.008,-.15,p,time+i);
      flame(ctx,.18,-.17,.09,.1,p,time*2);
      if(a.landed){const impact=Math.sin(Math.PI*phase(t,hit-.03,hit+.20));if(impact>0)ring(ctx,.28,-.14,.18*impact,.10*impact,p.light,.025);}
      ctx.restore();return;
    }
    // Approaching fighters keep effects on their body, with no remote flash.
    const active = a.phase !== 'approach' && a.phase !== 'startup';
    if(actor.id==='droplet' && a.move==='heavy') {
      if(key==='frost-pounce') {
        for(let i=0;i<5;i++)shard(ctx,.18+(i-2)*.07,-.39+Math.sin(time*3+i)*.04,-.8+i*.4,.10,.035,i%2?p.white:p.light);
      } else waterWheel(ctx,.09,-.40,a.move==='signature'?.42:.34,time*10,p);
    }
    if(actor.id==='droplet'&&a.move==='signature')waterWheel(ctx,.06,-.42,.48,time*13,p);
    if(actor.id==='uvee'&&a.move==='heavy')guard(ctx,actor.id,p,t,time);
    if(active) {
      const reach=(a.profile?.reach??.145)*span/size;
      if(actor.id==='duskhare') {
        // Each earned claw contact has its own sweep, rather than a remote orb.
        for(const [i,contact] of (a.contacts||[a.contact]).entries()){const pulse=Math.sin(Math.PI*phase(t,contact-.10,contact+.13));if(pulse>0){ctx.save();ctx.globalAlpha*=pulse;const rise=(a.technique?.motion==='palm'||i%2===1);for(let n=0;n<3;n++)ring(ctx,.12+reach*.28,-.39+(n-1)*.06,.22+reach*.22,.11+n*.02,n%2?p.light:p.mid,.018,rise?-2.2:2.9,rise?.7:5.7,rise?-.65:.3);ctx.restore();}}
      } else if(actor.id==='miko'&&(a.contacts?.length||0)>1){
        for(const [i,contact]of (a.contacts||[a.contact]).entries()){const pulse=Math.sin(Math.PI*phase(t,contact-.08,contact+.10));if(pulse>0){ctx.save();ctx.globalAlpha*=pulse;ring(ctx,.22,-.42+(i===2?.13:0),.20,.11,p.white,.025,-1.3,1.4,i===2?-.6:.1);for(let n=0;n<3;n++)shard(ctx,.15-n*.07,-.42+(i===2?.13:0),0,.12,.024,p.light);ctx.restore();}}
      } else if(actor.id==='flarepaw') {
        // Palm motifs use local reach; old presentation-only lunges are disabled.
        palmCombination(ctx,p,t,Math.min(.62,reach),a.move,a.technique);
        if(key==='blazing-palm-chain') {
          const finish=Math.sin(Math.PI*phase(t,hit-.06,hit+.13));
          if(finish>0)flame(ctx,.41,-.32,.24*finish,0,p,time*10);
        }
      } else if(actor.id==='sproutodon') {
        if(key==='vine-lash')leafJab(ctx,p,t,reach,hit);
        else if(a.move==='heavy')stomp(ctx,p,t,Math.min(reach,.42),hit);
        else {
          const pulse=Math.sin(Math.PI*phase(t,hit-.12,hit+.12));
          if(pulse>0){ctx.globalAlpha*=pulse;leaf(ctx,.30,-.44,.25,-.2,p);ring(ctx,.32,-.35,.17,.14,p.light,.025,-1.2,1.2);}
        }
      } else if(actor.id==='droplet'&&a.move==='strike')waterSwipe(ctx,p,t,reach,hit,false);
      else if(actor.id==='uvee'&&a.move==='strike') {
        const sweep=Math.sin(Math.PI*phase(t,hit-.15,hit+.15));
        if(sweep>0){ctx.globalAlpha*=sweep;for(let i=0;i<2;i++)ring(ctx,.14,-.35,.28+i*.04,.15+i*.03,i?p.white:p.mid,.022,-1.5+t*3,1.1+t*3,-.3);}
      }
      else if(actor.id!=='droplet'&&actor.id!=='uvee')expansionFX(ctx,actor.id,p,t,Math.min(reach,.45),hit,a.move);
    }
  }
  ctx.restore();
}

// Large element shapes that belong behind the body, so they never hide it.
export function drawLiveBackFX(ctx, args) {
  const {actor, action:a, x, y, size, time} = args;
  const p = ink[actor.id];
  if (!p || !a || a.kind !== 'melee' || a.phase === 'startup' || !(size > 0)) return;
  const t = clamp(a.t / a.duration), burst = a.move === 'signature' && !a.plan;
  if (actor.id === 'droplet' && (burst || techniqueIdentity(a.technique) === 'breaker-ram')) {
    const fade = 1 - phase(t, a.contact + .02, a.contact + .14);
    if (!fade) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(size * a.dir, size); ctx.globalAlpha *= fade;
    waterWheel(ctx, .02, -.36, burst ? .50 : .38, time * (burst ? 13 : 10), p); ctx.restore();
  }
}

const time0=hit=>hit.x*7+1-hit.life;
// Only collision-earned impacts get a flash; no effect can invent a hit.
export function drawLiveImpact(ctx, hit, x, y, span) {
  hue=hit.hue||"";const p=ink[hit.id]&&inkFor(hit.id,hit.element);if(!p)return;
  if(drawRigImpact(ctx,hit,x,y,span))return;
  const u=clamp(1-hit.life/(hit.duration||.2)),r=span*(hit.move==='signature'?.02+.06*burst(u):.012+.040*burst(u));
  ctx.save();ctx.translate(x,y);ctx.globalAlpha=1-u;
  const plain=hit.element==='neutral'||hit.element==='ice';
  const accent=ACCENT[GEM.has(hit.id)&&hit.element==='stone'?'ice':hit.element==='wind'?'':hit.element];
  if(hit.kind!=='melee'&&accent){ctx.globalAlpha=1;accent(ctx,0,0,span*(hit.move==='signature'?.085:.055),time0(hit),u,{white:'#fff'},p,{leaf});}
  else if(hit.id==='droplet'&&!plain){
    for(let i=0;i<8;i++){const angle=i*TAU/8; bubble(ctx,Math.cos(angle)*r,Math.sin(angle)*r,r*(i%2?.17:.25),p);}
  }else if(hit.id==='sproutodon'&&!plain){
    for(let i=0;i<7;i++){const angle=i*2.4;leaf(ctx,Math.cos(angle)*r,Math.sin(angle)*r,r*.65,angle+u*2,p);}
  }else{
    ring(ctx,0,0,r,r,p.light,Math.max(1,span*.003));
    for(let i=0;i<5;i++)shard(ctx,Math.cos(i*2.4)*r,Math.sin(i*2.4)*r,i*2.4,r*.6,r*.17,p.white);
  }
  ctx.restore();
}

// Survey species keep their own motifs. All flight and hit positions still
// come from collision-owned projectiles and attacks above.
function surveyProjectile(c,shot,p,time){
 const fx=surveyMonari[shot.actor.id].fx,variant=Number(techniqueIdentity(shot.action.technique)?.split('-').at(-1))||0;
 c.scale(Math.sign(shot.vx)||1,1);
 if(fx==='blade'){for(let n=0;n<3;n++)shard(c,-n*.5,Math.sin(time*9+n)*.3,-.15,.95,.26,n%2?p.light:p.mid);ring(c,0,0,1.2,.75,p.white,.12,time*10,time*10+3.5);}
 else if(fx==='petal'||fx==='flora'){for(let n=0;n<5;n++){const a=time*5+n*TAU/5;leaf(c,Math.cos(a)*.6,Math.sin(a)*.6,1,a,p);}if(fx==='petal')for(let n=0;n<3;n++)shard(c,-1-n*.4,Math.sin(time*15+n)*.4,0,.7,.15,p.white);}
 else if(fx==='stone'){for(let n=0;n<3;n++){c.save();c.translate(-n*.6,(n%2-.5)*.45);c.rotate(time*5+n);shard(c,0,0,0,1.3,.9,n%2?p.mid:p.dark);shard(c,.1,-.15,-1.8,.7,.4,p.light);c.restore();}}
 else if(fx==='lava'){for(let n=5;n>=0;n--)flame(c,-n*.48,Math.sin(time*18+n)*.18,1.3-n*.12,0,p,time+n);}
 else if(fx==='current'||fx==='wool'){for(let n=0;n<(fx==='wool'?7:4);n++){const a=time*5+n*1.7;bubble(c,Math.cos(a)*.45-n*.25,Math.sin(a)*.6,.45,p);}if(fx==='current')for(let n=0;n<3;n++)shard(c,-n*.55,Math.sin(time*20+n)*.3,0,.8,.1,'#fff7ad');}
 else if(fx==='shadow'){ellipse(c,0,0,.95,.72,p.deep);for(let n=0;n<3;n++)ring(c,-n*.15,0,1+n*.15,.8+n*.05,n%2?p.mid:p.light,.13,time*7+n,time*7+n+3.5);}
 else {ellipse(c,0,0,.65,.65,p.mid);for(let n=0;n<4;n++){const a=time*4+n*1.57;shard(c,Math.cos(a)*.6,Math.sin(a)*.6,a,fx==='solar'?1.4:.55,.25,p.light);}ring(c,0,0,1.2,1.1,p.white,.11,time*5,time*5+4.5);}
 if(variant===3)ring(c,0,0,1.55,.85,p.white,.12,time*9,time*9+4);
}
function surveyStrike(c,id,p,t,d,hit,move){
 const pulse=Math.sin(Math.PI*phase(t,hit-.16,hit+.18));if(pulse<=0)return;
 const fx=surveyMonari[id].fx;c.save();c.globalAlpha*=pulse;const x=Math.min(.5,d),y=-.35;
 if(fx==='stone'){ring(c,x,-.02,.30,.08,p.light,.035);for(let i=0;i<5;i++)shard(c,x+(i-2)*.07,-.03,-1.57+(i-2)*.2,.12+pulse*.08,.07,i%2?p.mid:p.dark);}
 else if(fx==='lava'){for(let i=0;i<3;i++)flame(c,x,y+(i-1)*.08,.16+i*.02,-.2,p,timeSeed(t,i));}
 else if(fx==='current'||fx==='wool'){waterWheel(c,x,y,.22,t*12,p);for(let i=0;i<4;i++)bubble(c,x-.15+i*.06,y+Math.sin(i+t*8)*.10,.055,p);}
 else if(fx==='flora'||fx==='petal'){for(let i=0;i<4;i++)leaf(c,x+(i-1.5)*.06,y+Math.sin(t*9+i)*.10,.19,t*5+i,p);}
 else if(fx==='blade'||fx==='solar'){for(let i=0;i<3;i++)shard(c,x,y+(i-1)*.08,-.15,.24,.07,i%2?p.white:p.mid);ring(c,x-.06,y,.22,.27,p.light,.025,-1,1,t*2);}
 else for(let i=0;i<3;i++)ring(c,x+i*.025,y,.20,.28,i%2?p.light:p.mid,.025,-1.2,1.2,i*.3);
 c.restore();
}
const timeSeed=(t,i)=>Math.sin(t*20+i);

const elementColors={fire:['#7c1e19','#ff602d','#ffd96a'],water:['#153c80','#39b9f4','#c9f8ff'],flora:['#1c562e','#70c952','#e1ff9c'],wind:['#24726d','#68ddbe','#dcfff8'],thunder:['#794a16','#f4c342','#fff7c2'],stone:['#5a3f31','#b38b61','#ead1a4'],steel:['#34455e','#91abc5','#eff9ff'],light:['#9b6e2d','#f4de80','#fff9da'],dark:['#201435','#6f438e','#c4a6ee'],cosmic:['#30235f','#aa79e0','#e9ceff'],ice:['#266083','#8de3ef','#edfcff'],neutral:['#586477','#d1dcea','#ffffff']};
// A fighter's own palette is for its own element. Any other element, and every
// Neutral body blow, wears that element's colours, so a Thunder move from a
// steel bird is yellow and a plain bite never looks like fire.
const elementInks=new Map();
// The same element in another colour (status-moves.js, HUES). Set by each drawing from its own attack.
//   violet  Destroyer Thunder · black  black flames with a red edge · ember  red fire inside a black one · magma  white-hot
let hue='';
const HUE_INK=Object.freeze({
  violet:{element:'thunder',deep:'#1b0540',dark:'#4c12b8',mid:'#a044ff',light:'#dcb0ff',white:'#ffffff'},
  black:{element:'fire',deep:'#ff2a1a',dark:'#14060a',mid:'#0c0408',light:'#4a0712',white:'#ff6a3a',core:'#ff3a20'},
  ember:{element:'fire',deep:'#060206',dark:'#14040a',mid:'#ff3a14',light:'#ffa62e',white:'#fff0b0'},
  magma:{element:'fire',deep:'#8a1200',dark:'#d8300a',mid:'#ff8a14',light:'#ffe36a',white:'#ffffff'},
});
const hued=(key,name)=>HUE_INK[name]?.element===key?HUE_INK[name]:null;
export function inkFor(id,element,name=hue){const key=String(element||HOME[id]||'neutral').toLowerCase();if(hued(key,name))return HUE_INK[name];if(!HOME[id]||key===HOME[id]||(key==='stone'&&GEM.has(id)))return ink[id];if(!elementInks.has(key))elementInks.set(key,elementInk(key));return elementInks.get(key);}
function elementInk(element){if(hued(element,hue))return HUE_INK[hue];const a=elementColors[element]||elementColors.neutral;return {deep:a[0],dark:a[0],mid:a[1],light:a[2],white:'#ffffff'};}
