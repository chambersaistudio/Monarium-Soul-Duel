import { COLLISION } from "./assets/world/collision.js";
import { CROWNS } from "./assets/world/crowns.js";

export const WORLD = Object.freeze({ width: 768, height: 512 });
export const LANDMARKS = Object.freeze({
  spawn: { x: 146, y: 352 },
  camp: { x: 135, y: 322 },
  crossing: { x: 363, y: 316 },
  shrine: { x: 534, y: 172 },
  arena: { x: 641, y: 338 },
});

const collision = Uint8Array.from(atob(COLLISION), (c) => c.charCodeAt(0));
export function canWalk(x, y) {
  if (
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    x < 0 ||
    y < 0 ||
    x >= WORLD.width ||
    y >= WORLD.height
  )
    return false;
  const cell = (y >> 2) * (WORLD.width >> 2) + (x >> 2);
  return Boolean(collision[cell >> 3] & (0x80 >> (cell & 7)));
}

function artwork(filename) {
  const img = new Image();
  img.src = "/v2/assets/world/" + filename;
  return img;
}
const trail = artwork("trail.png"),
  leaves = artwork("crowns.webp");
let vista, arena;
const ready = (img) => img.complete && img.naturalWidth > 0;

// A fixed ambient seed keeps the same fireflies and eddies in place when the camera follows the player.
function randomSequence(seed) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
const random = randomSequence(0x52494654);
const motes = Array.from({ length: 180 }, () => ({
  x: random() * WORLD.width,
  y: random() * WORLD.height,
  phase: random() * 6.283,
  rate: 0.3 + random() * 0.5,
}));
const waterSpine = [
  [0, 303],
  [45, 315],
  [82, 301],
  [122, 294],
  [158, 316],
  [194, 338],
  [240, 351],
  [280, 368],
  [317, 363],
  [345, 368],
  [376, 355],
  [403, 330],
  [422, 314],
  [456, 308],
  [483, 285],
  [512, 282],
];
function streamX(y) {
  const i = waterSpine.findIndex((p) => p[0] >= y);
  if (i < 1) return waterSpine[0][1];
  const [ya, xa] = waterSpine[i - 1],
    [yb, xb] = waterSpine[i];
  return xa + (xb - xa) * ((y - ya) / (yb - ya));
}
const eddies = Array.from({ length: 170 }, () => {
  const y = random() * 510;
  return {
    x: streamX(y) + (random() - 0.5) * 28,
    y,
    phase: random() * 6.28,
    width: 2 + random() * 7,
  };
});
function flame(ctx, x, y, time) {
  const beat = Math.floor(time * 9);
  ctx.fillStyle = "#a8543c";
  ctx.fillRect(x - 3, y - 3, 6, 4);
  for (let i = 0; i < 3; i++) {
    const h = 2 + ((beat * 7 + i * 3) % (3 + i));
    ctx.fillStyle = ["#f4974d", "#ffd282", "#fbb064"][i];
    ctx.fillRect(x - 2 + i * 2, y - h - 1, 2, h + 1);
  }
  const ember = Math.floor(time * 5) % 8;
  ctx.fillStyle = "#ffc87e";
  ctx.fillRect(x + ((beat >> 2) % 3) - 1, y - 5 - ember, 1, 1);
}
function crystalGlow(ctx, time) {
  const x = 534,
    y = 147,
    pulse = Math.sin(time * 2.1);
  const height = Math.round(29 + pulse * 1.4),
    width = 6 + Math.sin(time * 1.8) * 1.2;
  const gradient = ctx.createRadialGradient(x, y - 12, 0, x, y - 12, 25);
  gradient.addColorStop(0, "rgba(185,132,255,.37)");
  gradient.addColorStop(1, "rgba(110,89,235,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(x - 26, y - 38, 52, 52);
  function face(points, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    points.forEach(([a, b], i) =>
      i
        ? ctx.lineTo(Math.round(x + a), Math.round(y + b))
        : ctx.moveTo(Math.round(x + a), Math.round(y + b)),
    );
    ctx.closePath();
    ctx.fill();
  }
  face(
    [
      [0, -height],
      [-width, -11],
      [0, -2],
      [width, -13],
    ],
    "#493c79",
  );
  face(
    [
      [0, -height],
      [-width, -11],
      [0, -3],
      [2, -13],
    ],
    "#c2a5ff",
  );
  face(
    [
      [0, -height],
      [2, -13],
      [width, -13],
    ],
    "#9473e8",
  );
  face(
    [
      [2, -13],
      [0, -3],
      [width, -13],
    ],
    "#7762cf",
  );
  ctx.fillStyle = "#ede8ff";
  ctx.fillRect(x - 2, y - height + 6, 1, 5);
  for (let j = 0; j < 7; j++) {
    const p = (time * 0.38 + j / 7) % 1;
    const xx = x + Math.sin(p * 6.283 + j * 0.65) * (5 + p * 7);
    ctx.globalAlpha = Math.sin(p * Math.PI) * 0.8;
    ctx.fillStyle = j % 2 ? "#ccc1ff" : "#b9f6e6";
    ctx.fillRect(
      Math.round(xx),
      Math.round(y - p * 35),
      j % 3 === 0 ? 2 : 1,
      1,
    );
  }
  ctx.globalAlpha = 1;
}
export function drawWorld(ctx, cameraX, cameraY, width, height, time = 0) {
  const cx = Math.round(cameraX),
    cy = Math.round(cameraY);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = "#254c48";
  ctx.fillRect(0, 0, width, height);
  ctx.translate(-cx, -cy);
  if (ready(trail)) ctx.drawImage(trail, 0, 0);
  for (const e of eddies) {
    if (
      (e.y >= 290 && e.y <= 334) ||
      e.x < cx - 10 ||
      e.x > cx + width + 10 ||
      e.y < cy - 5 ||
      e.y > cy + height + 5
    )
      continue;
    const pulse = Math.sin(time * 1.7 + e.phase);
    if (pulse < 0.12) continue;
    ctx.globalAlpha = 0.12 + pulse * 0.39;
    ctx.fillStyle = "#b4e3cd";
    ctx.fillRect(
      Math.round(e.x + Math.sin(time + e.phase) * 1.3),
      Math.round(e.y + Math.sin(time * 0.65 + e.phase) * 1.1),
      Math.ceil(e.width * pulse),
      1,
    );
  }
  ctx.globalAlpha = 1;
  if (cx < 130 && cx + width > 105 && cy < 351 && cy + height > 320)
    flame(ctx, 119, 342, time);
  if (cx < 564 && cx + width > 503 && cy < 170 && cy + height > 101)
    crystalGlow(ctx, time);
  ctx.restore();
}
export function drawWorldFront(
  ctx,
  cameraX,
  cameraY,
  width,
  height,
  time = 0,
  playerY = Infinity,
) {
  const cx = Math.round(cameraX),
    cy = Math.round(cameraY);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(-cx, -cy);
  if (ready(leaves))
    for (const [footY, x, y, sx, sy, w, h] of CROWNS) {
      if (
        footY <= playerY ||
        y > playerY + 2 ||
        footY > playerY + 72 ||
        x + w < cx ||
        y + h < cy ||
        x > cx + width ||
        y > cy + height
      )
        continue;
      ctx.drawImage(leaves, sx, sy, w, h, x, y, w, h);
    }
  for (const p of motes) {
    if (
      p.x < cx - 5 ||
      p.y < cy - 5 ||
      p.x > cx + width + 5 ||
      p.y > cy + height + 5
    )
      continue;
    const blink = Math.sin(time * p.rate * 2 + p.phase);
    if (blink < 0.36) continue;
    const xx = Math.round(p.x + Math.sin(time * p.rate + p.phase) * 3.4);
    const yy = Math.round(p.y + Math.cos(time * 0.68 + p.phase) * 2.1);
    ctx.globalAlpha = (blink - 0.36) * 0.87;
    ctx.fillStyle = "#ffecb4";
    ctx.fillRect(xx, yy, 1, 1);
    if (blink > 0.93) {
      ctx.globalAlpha = 0.1;
      ctx.fillRect(xx - 1, yy - 1, 3, 3);
    }
  }
  ctx.restore();
}

export function drawBackdrop(ctx, width, height, time = 0, mode = "battle") {
  const title = mode === "title";
  const image = title
    ? (vista ??= artwork("rift-vista.webp"))
    : (arena ??= artwork("duel.webp"));
  ctx.save();
  ctx.fillStyle = title ? "#253e54" : "#334f51";
  ctx.fillRect(0, 0, width, height);
  if (ready(image)) {
    const z = Math.max(
      width / image.naturalWidth,
      height / image.naturalHeight,
    );
    const iw = image.naturalWidth * z,
      ih = image.naturalHeight * z;
    // The river of light and the shrine stay visible in a portrait crop.
    ctx.imageSmoothingEnabled = title;
    ctx.drawImage(
      image,
      Math.round((width - iw) * (title ? 0.66 : 0.54)),
      Math.round((height - ih) * 0.57),
      iw,
      ih,
    );
  }
  const count = title ? 31 : 19;
  for (let i = 0; i < count; i++) {
    const p = motes[i],
      x = (p.x / 768) * width + Math.sin(time * p.rate + p.phase) * 4,
      y =
        ((p.y / 512) * height +
          Math.cos(time * 0.59 + p.phase) * 2 -
          time * (title ? 0.55 : 0.8)) %
        height;
    const glow = Math.max(0, Math.sin(time * p.rate * 1.5 + p.phase));
    ctx.globalAlpha = glow * 0.65;
    ctx.fillStyle = title ? "#b8fff1" : "#ffe6a5";
    const size = i % 5 === 0 ? 2 : 1;
    ctx.fillRect(Math.round(x), Math.round((height + y) % height), size, size);
  }
  ctx.restore();
}
