// The change itself: the body turns to light, grows or folds, and comes back as
// the new stage. Drawn from the fighter's own current pose, so it works for any
// Monari with stage art. Presentation only.
export const MORPH_TIME = .85;
export const MORPH_SWAP = .40;
const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
const phase = (t, a, b) => clamp((t - a) / (b - a));
const ease = n => 1 - (1 - n) ** 3;
let sheet = null;
// paint(context, grow) draws the fighter; it is painted once more as pure light.
function silhouette(ctx, paint, grow, color, alpha, box) {
  if (alpha <= .01 || typeof document === "undefined") return;
  const scale = ctx.getTransform().a || 1, w = Math.ceil(box.w * scale), h = Math.ceil(box.h * scale);
  sheet ||= document.createElement("canvas");
  if (sheet.width < w || sheet.height < h) { sheet.width = Math.max(sheet.width, w); sheet.height = Math.max(sheet.height, h); }
  const c = sheet.getContext("2d");
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, w, h);
  c.setTransform(scale, 0, 0, scale, -box.x * scale, -box.y * scale);
  paint(c, grow);
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-in"; c.fillStyle = color; c.fillRect(0, 0, w, h);
  ctx.save(); ctx.globalAlpha *= alpha; ctx.drawImage(sheet, 0, 0, w, h, box.x, box.y, box.w, box.h); ctx.restore();
}
export function drawMorph(ctx, { morph, color, x, ground, size, height, paint }) {
  const { t, up } = morph, before = phase(t, 0, MORPH_SWAP), after = phase(t, MORPH_SWAP, MORPH_TIME), swapped = t >= MORPH_SWAP;
  const box = { x: x - size * .75, y: ground - size * 1.25, w: size * 1.5, h: size * 1.45 };
  ctx.save();
  // A column of Aura, rising for an ascension and sinking for a reversion.
  const column = Math.sin(Math.PI * clamp(t / MORPH_TIME)), wide = size * (.16 + .20 * column);
  const beam = ctx.createLinearGradient(x - wide, 0, x + wide, 0);
  beam.addColorStop(0, "rgba(255,255,255,0)"); beam.addColorStop(.5, "rgba(255,255,255," + .75 * column + ")"); beam.addColorStop(1, "rgba(255,255,255,0)");
  const halo = ctx.createLinearGradient(x - wide * 1.9, 0, x + wide * 1.9, 0);
  halo.addColorStop(0, color + "00"); halo.addColorStop(.35, color + "88"); halo.addColorStop(.65, color + "88"); halo.addColorStop(1, color + "00");
  ctx.save(); ctx.globalCompositeOperation = "screen"; ctx.globalAlpha = column; ctx.fillStyle = halo; ctx.fillRect(x - wide * 1.9, 0, wide * 3.8, ground); ctx.globalAlpha = 1; ctx.fillStyle = beam; ctx.fillRect(x - wide, 0, wide * 2, ground); ctx.restore();
  // Rings on the ground: pulled in before the change, thrown out after it.
  const ring = (k, alpha, line) => { ctx.beginPath(); ctx.ellipse(x, ground, size * k, size * k * .2, 0, 0, Math.PI * 2); ctx.strokeStyle = color; ctx.globalAlpha = alpha; ctx.lineWidth = line; ctx.stroke(); ctx.strokeStyle = "#fff"; ctx.lineWidth = line * .35; ctx.stroke(); };
  if (!swapped) for (let i = 0; i < 3; i++) { const k = (before + i / 3) % 1; ring(.75 * (1 - k) + .08, .8 * k, size * .016); }
  else { const k = ease(after); ring(.15 + .85 * k, 1 - after, size * .035 * (1 - after) + 1); ring(.10 + .6 * k, .8 * (1 - after), size * .02 * (1 - after) + 1); }
  ctx.globalAlpha = 1;
  // Old body brightens and swells; new body lands a little big and settles.
  const grow = swapped ? 1 + (up ? .16 : -.10) * (1 - ease(after)) * Math.cos(after * 7) : 1 + (up ? .07 : -.05) * before * before;
  const light = swapped ? 1 - phase(after, .12, .72) : ease(before);
  if (light < 1) paint(ctx, grow);
  silhouette(ctx, paint, grow, "#fff", light, box);
  // Motes of Soul light carried by the column.
  for (let i = 0; i < 16; i++) {
    const seed = i * 2.399, k = (t * (1.1 + i % 3 * .3) + i * .137) % 1, rise = up ? k : 1 - k;
    ctx.globalAlpha = column * Math.sin(Math.PI * k); ctx.fillStyle = i % 3 ? color : "#fff";
    const px = x + Math.sin(seed) * size * (.18 + .24 * (1 - k)), py = ground - rise * size * 1.15, r = size * (.010 + .010 * (i % 3));
    ctx.beginPath(); ctx.moveTo(px, py - r * 2.4); ctx.lineTo(px + r, py); ctx.lineTo(px, py + r * 2.4); ctx.lineTo(px - r, py); ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (swapped && after < .22 && up) { ctx.fillStyle = "rgba(255,255,255," + .5 * (1 - after / .22) + ")"; ctx.fillRect(0, 0, x * 10, height); }
  ctx.restore();
}
