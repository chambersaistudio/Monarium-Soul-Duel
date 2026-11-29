import {region as regionSpec,regionId,regionWalkable} from "./regions.js";
import { territory, solids } from "./assets/hd/world/terrain.js";
import { motionPieces } from "./assets/hd/world/motion.js";

export const WORLD = Object.freeze({ width: 768, height: 512 });
export const LANDMARKS = Object.freeze({
  spawn: { x: 151, y: 299 },
  camp: { x: 178, y: 274 },
  crossing: { x: 369, y: 288 },
  erix: { x: 414, y: 288 },
  shrine: { x: 596, y: 140 },
  arena: { x: 650, y: 337 },
});
function inside(x, y, points) {
  let result = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [ax, ay] = points[i],
      [bx, by] = points[j];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax)
      result = !result;
  }
  return result;
}
// The touch pathfinder traverses this same four-unit grid. Build it once, then
// both free walking and pathfinding have a constant-cost terrain query.
const cellWidth = WORLD.width / 4;
const navigable = new Uint8Array(cellWidth * (WORLD.height / 4));
for (let index = 0; index < navigable.length; index++) {
  const x = (index % cellWidth) * 4 + 2,
    y = Math.floor(index / cellWidth) * 4 + 2;
  navigable[index] =
    territory.some((area) => inside(x, y, area)) &&
    !solids.some((area) => inside(x, y, area));
}
export function canWalk(x, y, map = "town") {
  if(regionId(map)!=="town") return regionWalkable(map,x,y);
  return (
    Number.isFinite(x) &&
    Number.isFinite(y) &&
    x >= 0 &&
    y >= 0 &&
    x < WORLD.width &&
    y < WORLD.height &&
    Boolean(navigable[(y >> 2) * cellWidth + (x >> 2)])
  );
}

function artwork(name) {
  const img = new Image();
  img.decoding = "async";
  img.src = "/v2/assets/hd/world/" + name;
  return img;
}
const region = artwork("starter-region.webp");
const movingArtwork = artwork("field-motion.webp");
let wideArena, tallArena, wideTitle, tallTitle;
function arenaImage(portrait) {
  return portrait
    ? (tallArena ??= artwork("cascade-court-portrait.webp"))
    : (wideArena ??= artwork("cascade-court.webp"));
}
const decoded = new WeakMap();
function prepare(image) {
  if (decoded.has(image)) return decoded.get(image);
  const loader =
    typeof image.decode === "function"
      ? image.decode()
      : image.complete || typeof image.addEventListener !== "function"
        ? Promise.resolve()
        : new Promise((resolve) => {
            image.addEventListener("load", resolve, { once: true });
            image.addEventListener("error", resolve, { once: true });
          });
  const promise = Promise.resolve(loader).catch(() => {});
  decoded.set(image, promise);
  return promise;
}
export async function prepareArena(portrait) {
  await prepare(arenaImage(portrait));
}
const regionImages = new Map();
function regionImage(map) {if(!regionImages.has(map))regionImages.set(map,artwork(regionSpec(map).art));return regionImages.get(map);}
export async function prepareWorld(map="town") {
  await prepare(map==="town" ? region : regionImage(map));
}
const ready = (img) => img.complete && img.naturalWidth > 0;
const tau = 2 * Math.PI;
const wrap = (n) => n - Math.floor(n);
function visible(x, y, w, h, view) {
  return (
    x + w > view.x &&
    x < view.x + view.w &&
    y + h > view.y &&
    y < view.y + view.h
  );
}
function path(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++)
    ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
}
function drawArea(ctx, image, bounds, w, h) {
  const [x, y, bw, bh] = bounds;
  ctx.drawImage(
    image,
    (x * image.naturalWidth) / w,
    (y * image.naturalHeight) / h,
    (bw * image.naturalWidth) / w,
    (bh * image.naturalHeight) / h,
    x,
    y,
    bw,
    bh,
  );
}

const nearRail = [
  [307, 311],
  [308, 296],
  [310, 289],
  [312, 284],
  [315, 293],
  [317, 294],
  [317, 302],
  [355, 299],
  [389, 299],
  [417, 301],
  [417, 293],
  [420, 287],
  [422, 282],
  [424, 291],
  [427, 294],
  [430, 294],
  [430, 319],
  [426, 319],
  [425, 309],
  [417, 308],
  [393, 305],
  [359, 305],
  [321, 308],
  [320, 320],
  [310, 320],
];
const fountain = [
  [66, 398],
  [69, 387],
  [78, 379],
  [83, 379],
  [95, 377],
  [98, 370],
  [101, 363],
  [104, 371],
  [104, 375],
  [113, 370],
  [121, 368],
  [127, 363],
  [130, 350],
  [136, 332],
  [143, 312],
  [150, 337],
  [154, 347],
  [157, 364],
  [165, 367],
  [176, 370],
  [180, 362],
  [183, 373],
  [196, 376],
  [201, 380],
  [210, 380],
  [215, 386],
  [223, 390],
  [219, 418],
  [211, 432],
  [191, 441],
  [166, 449],
  [138, 452],
  [109, 448],
  [87, 441],
  [74, 433],
  [67, 419],
];
const foreground = [
  { z: 450, b: [63, 309, 163, 147], p: fountain },
  { z: 309, b: [306, 281, 126, 41], p: nearRail },
  {
    z: 379,
    b: [573, 341, 16, 41],
    p: [
      [573, 374],
      [574, 359],
      [579, 354],
      [580, 341],
      [583, 352],
      [587, 355],
      [588, 377],
      [582, 381],
    ],
  },
  {
    z: 378,
    b: [684, 351, 20, 33],
    p: [
      [685, 375],
      [686, 362],
      [692, 351],
      [695, 362],
      [700, 366],
      [701, 377],
      [693, 382],
    ],
  },
];
const falls = [
  { x: 348, y: 3, w: 16, h: 19 },
  { x: 333, y: 55, w: 17, h: 35 },
  { x: 348, y: 137, w: 10, h: 12 },
  { x: 409, y: 455, w: 23, h: 40 },
  { x: 738, y: 32, w: 24, h: 57 },
  { x: 748, y: 108, w: 14, h: 47 },
];
const waters = [
  [
    [347, 20],
    [374, 14],
    [373, 35],
    [359, 45],
    [335, 48],
    [331, 47],
    [337, 38],
  ],
  [
    [311, 94],
    [341, 91],
    [344, 96],
    [325, 106],
    [309, 118],
    [301, 115],
    [301, 110],
  ],
  [
    [359, 159],
    [385, 167],
    [398, 179],
    [394, 182],
    [378, 179],
    [351, 171],
    [333, 167],
    [332, 163],
  ],
  [
    [369, 206],
    [398, 202],
    [418, 207],
    [418, 226],
    [410, 233],
    [392, 250],
    [377, 254],
    [360, 243],
    [342, 233],
    [339, 223],
  ],
  [
    [351, 350],
    [382, 347],
    [403, 356],
    [426, 374],
    [438, 395],
    [427, 404],
    [418, 420],
    [397, 422],
    [379, 414],
    [364, 398],
    [360, 383],
    [347, 372],
  ],
];
const ripples = [];
for (let k = 0; k < waters.length; k++) {
  const poly = waters[k],
    left = Math.min(...poly.map((p) => p[0])),
    right = Math.max(...poly.map((p) => p[0])),
    top = Math.min(...poly.map((p) => p[1])),
    bottom = Math.max(...poly.map((p) => p[1]));
  let seed = 1059 + k * 31;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let j = 0; j < 100; j++) {
    const x = left + rand() * (right - left),
      y = top + rand() * (bottom - top);
    if (inside(x, y, poly))
      ripples.push({ x, y, phase: rand(), w: 1 + rand() * 3.6, k });
  }
}
function flowingWater(ctx, view, t) {
  ctx.save();
  ctx.lineCap = "round";
  for (const r of ripples) {
    if (!visible(r.x - 2, r.y - 2, 8, 4, view)) continue;
    const p = wrap(t * 0.39 + r.phase),
      alpha = Math.sin(Math.PI * p) ** 3;
    if (alpha < 0.055) continue;
    const x = r.x + Math.sin(t * 0.54 + r.phase * 9) * 0.8,
      y = r.y + (p - 0.5) * 1.8;
    ctx.strokeStyle = "rgba(186,251,255," + alpha * 0.64 + ")";
    ctx.lineWidth = 0.32;
    ctx.beginPath();
    ctx.moveTo(x - r.w * 0.5, y);
    ctx.quadraticCurveTo(x, y - 0.51, x + r.w * 0.45, y + 0.05);
    ctx.stroke();
  }
  for (const f of falls) {
    if (!visible(f.x - f.w / 2 - 5, f.y - 2, f.w + 10, f.h + 8, view)) continue;
    for (let i = 0; i < 12; i++) {
      const phase = wrap(t * (0.43 + (i % 4) * 0.085) + i * 0.321);
      const x =
        f.x + Math.sin(i * 6.73) * f.w * 0.46 - Math.sin(phase * Math.PI) * 1.1;
      const y = f.y + f.h * phase * phase,
        tail = (0.04 + 0.13 * phase) * f.h;
      ctx.strokeStyle =
        "rgba(228,253,255," + Math.sin(phase * Math.PI) * 0.72 + ")";
      ctx.lineWidth = 0.32 + 0.19 * (i % 3);
      ctx.beginPath();
      ctx.moveTo(x, Math.max(f.y, y - tail));
      ctx.quadraticCurveTo(x - 0.45, y - tail * 0.44, x, y);
      ctx.stroke();
    }
    for (let i = 0; i < 4; i++) {
      const p = wrap(t * 0.8 + i * 0.25),
        xx = f.x + Math.sin(i * 3.1) * f.w * 0.4;
      ctx.strokeStyle = "rgba(190,247,255," + (1 - p) * 0.39 + ")";
      ctx.lineWidth = 0.38;
      ctx.beginPath();
      ctx.ellipse(xx, f.y + f.h + 1, 1 + p * 3, 0.32 + p * 0.91, 0, 0, tau);
      ctx.stroke();
    }
  }
  ctx.restore();
}
const gems = [
  [143, 347, 12],
  [102, 381, 3],
  [183, 380, 3],
  [605, 68, 11],
  [442, 101, 5],
  [690, 66, 6],
  [676, 126, 4],
  [495, 163, 4],
  [597, 182, 4],
  [313, 251, 3],
  [422, 251, 3],
];
function gemsAndRift(ctx, view, t, frontOnly = false) {
  for (const [x, y, r] of gems) {
    if (frontOnly && x !== 143) continue;
    if (!visible(x - r * 2, y - r * 3, r * 4, r * 6, view)) continue;
    const a = 0.2 + 0.08 * Math.sin(t * 1.9 + x),
      halo = ctx.createRadialGradient(x, y, 0, x, y, r * 2);
    halo.addColorStop(0, "rgba(250,205,255," + a + ")");
    halo.addColorStop(0.42, "rgba(196,98,255," + a * 0.63 + ")");
    halo.addColorStop(1, "rgba(163,90,255,0)");
    ctx.fillStyle = halo;
    ctx.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
    if (r < 7) continue;
    for (let i = 0; i < 8; i++) {
      const p = wrap(t * 0.24 + i / 8),
        angle = i * 2.334 + p * 3;
      const xx = x + Math.cos(angle) * r * (0.3 + p * 0.8),
        yy = y + r * 0.8 - p * r * 3;
      ctx.globalAlpha = Math.sin(p * Math.PI) * 0.79;
      ctx.fillStyle = i % 2 ? "#fff0ff" : "#d2a7ff";
      ctx.beginPath();
      ctx.moveTo(xx, yy - 0.65);
      ctx.lineTo(xx + 0.31, yy);
      ctx.lineTo(xx, yy + 0.65);
      ctx.lineTo(xx - 0.31, yy);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
// The clean-plate layer erases the painted pose. The isolated crystal floats,
// while individual cloth strips progressively bend below their fixed crossbar.
function landmarkMotion(ctx, view, t) {
  if (!ready(movingArtwork)) return;
  for (const [kind, x, y, w, h, sx, sy, sw, sh] of motionPieces) {
    if (!visible(x - 3, y - 3, w + 6, h + 6, view)) continue;
    ctx.drawImage(movingArtwork, sx, sy, sw, sh, x, y, w, h);
    if (kind === "crystal") {
      const scale = 1 + 0.018 * Math.sin(t * 1.5);
      ctx.drawImage(
        movingArtwork,
        sx,
        sy + 280,
        sw,
        sh,
        x + w * (1 - scale) * 0.5,
        y + Math.sin(t * 1.45) * 1.38,
        w * scale,
        h,
      );
      continue;
    }
    const strips = 8;
    for (let row = 0; row < strips; row++) {
      const start = Math.round((sh * row) / strips),
        end = Math.round((sh * (row + 1)) / strips);
      const u = (row + 0.5) / strips,
        bend = Math.sin(t * 1.58 + x * 0.11 - u * 1.95) * u * u;
      const wind = (0.48 + 0.44 * Math.sin(t * 0.53 + x * 0.02)) * bend;
      ctx.drawImage(
        movingArtwork,
        sx,
        sy + 280 + start,
        sw,
        end - start,
        x + wind * 1.45,
        y + (h * start) / sh,
        w,
        (h * (end - start)) / sh + 0.07,
      );
    }
  }
}
export function drawWorld(ctx, cameraX, cameraY, width, height, time = 0, map="town") {
  if(map!=="town") {
    const image=regionImage(map);ctx.save();ctx.fillStyle="#224b41";ctx.fillRect(0,0,width,height);ctx.translate(-cameraX,-cameraY);
    if(ready(image))ctx.drawImage(image,0,0,WORLD.width,WORLD.height);
    petals(ctx,{x:cameraX,y:cameraY,w:width,h:height},time);ctx.restore();return;
  }
  const view = { x: cameraX, y: cameraY, w: width, h: height };
  ctx.save();
  ctx.fillStyle = "#273f4a";
  ctx.fillRect(0, 0, width, height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.translate(-cameraX, -cameraY);
  if (ready(region)) {
    ctx.drawImage(region, 0, 0, WORLD.width, WORLD.height);
    landmarkMotion(ctx, view, time);
    flowingWater(ctx, view, time);
    gemsAndRift(ctx, view, time);
  }
  ctx.restore();
}
function petals(ctx, view, t) {
  for (let i = 0; i < 30; i++) {
    const phase = wrap(t * (0.039 + (i % 4) * 0.004) + i * 0.17323);
    const x =
      ((i * 62.73) % WORLD.width) + phase * 20 + Math.sin(t * 0.75 + i) * 2.8;
    const y =
      ((i * 49.27) % WORLD.height) + phase * 14 + Math.sin(i + t * 0.55);
    if (!visible(x - 2, y - 1, 4, 3, view)) continue;
    ctx.fillStyle = i % 4 === 0 ? "#fff3b4" : x > 440 ? "#e5b2ff" : "#fceaba";
    ctx.globalAlpha = Math.sin(phase * Math.PI) * 0.68;
    ctx.beginPath();
    ctx.ellipse(
      x,
      y,
      0.42 + 0.75 * Math.abs(Math.sin(t * 1.35 + i)),
      0.27 + 0.12 * (i % 3),
      Math.sin(t + i) * 0.91,
      0,
      tau,
    );
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
export function drawWorldFront(
  ctx,
  cameraX,
  cameraY,
  width,
  height,
  time = 0,
  playerY = Infinity,
  map = "town",
) {
  if(map!=="town")return;
  const view = { x: cameraX, y: cameraY, w: width, h: height };
  ctx.save();
  ctx.translate(-cameraX, -cameraY);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  if (ready(region))
    for (const piece of foreground) {
      const [x, y, w, h] = piece.b;
      if (
        playerY > piece.z + 1 ||
        playerY < y - 8 ||
        !visible(x, y, w, h, view)
      )
        continue;
      ctx.save();
      path(ctx, piece.p);
      ctx.clip();
      drawArea(ctx, region, piece.b, WORLD.width, WORLD.height);
      if (piece.p === fountain) gemsAndRift(ctx, view, time, true);
      ctx.restore();
    }
  petals(ctx, view, time);
  ctx.restore();
}

function arenaFalls(ctx, width, height, tall, t) {
  const emitters = tall
    ? [
        [0.489, 0.341, 0.071, 0.101],
        [0.573, 0.344, 0.031, 0.083],
        [0.256, 0.309, 0.019, 0.052],
        [0.81, 0.257, 0.016, 0.044],
      ]
    : [
        [0.492, 0.386, 0.071, 0.143],
        [0.351, 0.307, 0.026, 0.106],
        [0.593, 0.324, 0.025, 0.069],
        [0.678, 0.22, 0.015, 0.103],
      ];
  ctx.lineCap = "round";
  for (const [x, y, w, h] of emitters) {
    for (let j = 0; j < 15; j++) {
      const phase = wrap(t * 0.35 + (j % 4) * t * 0.024 + j * 0.135);
      const dx = (x + Math.sin(j * 4.5) * w * 0.44) * width;
      const dy = (y + h * phase * phase) * height;
      ctx.lineWidth = Math.max(0.5, height * 0.0007);
      ctx.strokeStyle =
        "rgba(239,255,255," + Math.sin(phase * Math.PI) * 0.34 + ")";
      ctx.beginPath();
      ctx.moveTo(dx, dy);
      ctx.lineTo(dx - 0.0004 * width, dy + h * height * 0.095);
      ctx.stroke();
    }
  }
}
export function drawBackdrop(ctx, width, height, time = 0, mode = "battle") {
  const title = mode === "title",
    tall = width < height;
  let image;
  if (title) {
    image = tall ? tallTitle : wideTitle;
    if (!image) {
      image = new Image();
      image.src = "/v2/assets/title/" + (tall ? "tall.webp" : "wide.webp");
      if (tall) tallTitle = image;
      else wideTitle = image;
    }
  } else image = arenaImage(tall);
  ctx.save();
  ctx.fillStyle = "#6dafcc";
  ctx.fillRect(0, 0, width, height);
  if (ready(image)) {
    const zoom = Math.max(
      width / image.naturalWidth,
      height / image.naturalHeight,
    );
    const dw = image.naturalWidth * zoom,
      dh = image.naturalHeight * zoom;
    const x = (width - dw) * 0.5,
      y = (height - dh) * (title ? 0.5 : tall ? 0.55 : 0.68);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.translate(x, y);
    ctx.drawImage(image, 0, 0, dw, dh);
    if (!title) arenaFalls(ctx, dw, dh, tall, time);
    for (let i = 0; i < 20; i++) {
      const phase = wrap(time * (0.035 + (i % 4) * 0.009) + i * 0.173);
      const px = dw * ((i * 0.387) % 1) + dw * 0.045 * phase,
        py =
          dh * ((i * 0.151) % 1) -
          dh * phase * 0.08 +
          Math.sin(time * 0.7 + i) * 2;
      ctx.globalAlpha = Math.sin(phase * Math.PI) * 0.54;
      ctx.fillStyle = i % 4 ? "#ffefbe" : "#d8b0ff";
      ctx.beginPath();
      ctx.ellipse(
        px,
        py,
        Math.max(0.6, dh * 0.0017),
        Math.max(0.4, dh * 0.0008),
        Math.sin(i + time * 0.8),
        0,
        tau,
      );
      ctx.fill();
    }
  }
  ctx.restore();
}
