// The camera of a duel. It stands still until somebody needs more room than the screen has: a
// giant, or anyone who leaves the ground. Then it moves back, and when they come down it comes in
// again. Everybody in the picture gets smaller together, so sizes next to each other stay true.
// Presentation only: reach, speed and timing are measured in the arena, not on the glass.
import { battleVisualScale } from "./battle-scale.js";
import { flying } from "./support.js";
export const CAMERA = Object.freeze({ least: .68, body: .86, sky: .035, lift: .30, out: 5.5, back: 1.9 });
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
// How high this body reaches above the ground, in pixels at zoom 1.
export function needOf(actor, skin, size) {
  if (!(actor?.hp > 0)) return 0; const tall = size * battleVisualScale(skin), act = actor.act, move = act?.technique;
  const up = move?.soar || act?.hover || flying(actor) && !actor.aloft.sky ? CAMERA.lift * size : actor.aloft?.sky ? size * .16 : move?.lift ? move.lift * tall : 0;
  return tall * CAMERA.body + up;
}
// Where the zoom should be for these heights.
export const zoomFor = (needs, ground, h) => clamp((ground - h * CAMERA.sky) / Math.max(1, ...needs), CAMERA.least, 1);
// One camera for each canvas, so a duel that is copied (online) keeps its view.
const views = new WeakMap();
export function follow(key, goal, clock) {
  const v = views.get(key), dt = v ? clock - v.at : -1; if (!v || dt < 0 || dt > 1.5) { const now = { z: goal, at: clock }; views.set(key, now); return now.z; }
  v.z += (goal - v.z) * (1 - Math.exp(-Math.min(dt, .1) * (goal < v.z ? CAMERA.out : CAMERA.back))); if (Math.abs(goal - v.z) < .002) v.z = goal; v.at = clock; return v.z;
}
