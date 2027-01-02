import { REGIONS, regionWalkable } from "./regions.js";

const at = name => REGIONS.town.landmarks[name];
export const LANDMARKS = Object.freeze({ spawn: REGIONS.town.spawn, camp: at("camp"), crossing: at("crossing"), erix: at("erix"), shrine: at("shrine"), arena: at("arena") });
export const canWalk = (x, y, map = "town") => regionWalkable(map, x, y);

function artwork(name) {
  const img = new Image();
  img.decoding = "async";
  img.src = "/v2/assets/hd/world/" + name;
  return img;
}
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
const ready = (img) => img.complete && img.naturalWidth > 0;
const tau = 2 * Math.PI;
const wrap = (n) => n - Math.floor(n);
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
// The same court under the sky of wherever the duel is happening.
const SKIES = { dusk: ["#ffd9b8", "#b8688a"], night: ["#6f7fd6", "#232a66"], storm: ["#b9c6de", "#52648f"], ridge: ["#ffd0a0", "#c8562c"], crown: ["#ff9c6e", "#6a1a22"], fen: ["#a9b8f4", "#4a4596"], verge: ["#7a6ae0", "#1a1446"] };
function weather(ctx, w, h, t, sky) {
  const tone = SKIES[sky]; if (!tone) return; const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, tone[1]); g.addColorStop(.62, tone[0]); g.addColorStop(1, tone[1]);
  ctx.save(); ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); ctx.globalCompositeOperation = "lighter";
  if (sky === "night" || sky === "verge" || sky === "fen") for (let i = 0; i < 46; i++) { ctx.globalAlpha = .25 + .55 * Math.abs(Math.sin(t * .9 + i * 1.7)); ctx.fillStyle = i % 5 ? "#dfe6ff" : "#ffe9b8"; ctx.beginPath(); ctx.arc((i * .6180339 % 1) * w, (i * .3819 % 1) * h * .42, h * .0011 + (i % 3) * h * .0006, 0, tau); ctx.fill(); }
  if (sky === "ridge" || sky === "crown") for (let i = 0; i < 30; i++) { const k = wrap(t * .09 + i * .137); ctx.globalAlpha = Math.sin(k * Math.PI) * .9; ctx.fillStyle = i % 3 ? "#ffb648" : "#ff7a2a"; ctx.beginPath(); ctx.arc((i * .6180339 % 1) * w + Math.sin(t + i) * 9, h * (.95 - k * .9), h * .002, 0, tau); ctx.fill(); }
  ctx.restore();
  if (sky === "storm") { ctx.save(); ctx.strokeStyle = "rgba(220,236,255,.4)"; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i < 90; i++) { const x = wrap(i * .6180339 - t * .2) * w * 1.1, y = wrap(i * .377 + t * 1.5) * h; ctx.moveTo(x, y); ctx.lineTo(x - h * .008, y + h * .032); } ctx.stroke(); ctx.restore(); }
}
export function drawBackdrop(ctx, width, height, time = 0, mode = "battle", sky = "", view = null) {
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
    // The camera moved back: what is far away shrinks less than what is near, never so far that
    // there is nothing above or below, and past its edges the court simply goes on.
    const back = view?.z < 1 ? Math.max(1 - (1 - view.z) * .7, view.y / Math.max(1, view.y - y), (height - view.y) / Math.max(1, y + dh - view.y)) : 1;
    if (back < 1) { ctx.translate(width / 2, view.y); ctx.scale(back, back); ctx.translate(-width / 2, -view.y); }
    ctx.translate(x, y);
    if (back < 1) for (const at of [0, 2 * dw]) { ctx.save(); ctx.translate(at, 0); ctx.scale(-1, 1); ctx.drawImage(image, 0, 0, dw, dh); ctx.restore(); }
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
  if (sky) weather(ctx, width, height, time, sky);
}
