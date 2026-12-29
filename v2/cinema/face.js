// Erix up close. One drawing, with his mouth and eyes swapped in as small patches,
// his hair and collar moving in the wind, and his lips following the voice.
import { mix, clamp01 } from "../fx/kit.js";
import { sway } from "./warp.js";
const at = "/v2/assets/cinema/summit/face/";
export const FACE_ART = { base: at + "base.webp", half: at + "half-m.webp", open: at + "open-m.webp", smirk: at + "smirk-m.webp", keen: at + "smirk-e.webp", blink: at + "blink-e.webp" };
// Where each patch sits on the 2720 × 1530 drawing.
const MOUTH = [1010, 810, 520, 300], EYES = [990, 450, 620, 340], LIPS = [1295, 930];
// face = { mouth: 0 closed · 1 half · 2 open, look: "calm" | "keen" | "smirk", blink }
export function drawFace(c, art, x, y, span, t, { mouth = 0, look = "calm", blink = false, wind = 1 } = {}) {
  const k = span / 2720, left = x - .475 * span, top = y - .47 * span * 1530 / 2720;
  c.drawImage(wind ? sway(art.base, t, { rigid: [.475, .515, .155, .28], amount: .010 * wind, speed: 3.2, size: 1500 }) : art.base, left, top, span, 1530 * k);
  const patch = (img, [px, py, pw, ph], scale = 1) => { const [mx, my] = LIPS; c.drawImage(img, left + (mx + (px - mx) * scale) * k, top + (my + (py - my) * scale) * k, pw * scale * k, ph * scale * k); };
  if (blink) patch(art.blink, EYES); else if (look !== "calm") patch(art.keen, EYES);
  if (mouth === 1) patch(art.half, MOUTH); else if (mouth === 2) { patch(art.half, MOUTH); patch(art.open, MOUTH, .80); } else if (look === "smirk") patch(art.smirk, MOUTH);
}
// Blinks come at uneven gaps, and sometimes twice in a row.
export const blinking = (t, seed = 0) => { const u = (t + seed) % 7.3; return [1.9, 4.6, 4.82, 6.7].some(at => u >= at && u < at + .11); };
// A voice line's mouth track holds one digit for every twenty-fourth of a second.
export const mouthAt = (track, u) => u < 0 || !track ? 0 : Number(track[Math.floor(clamp01(u * 24 / track.length) * (track.length - .001))]) * (u * 24 < track.length ? 1 : 0);
export { mix };
