import { crisp, pixelsPerUnit } from "./crisp.js";
import {surveyIds} from './survey-species.js';
// All numbers describe source pixels. Foot anchors are shared by every pose.
export const MONARI_FRAME = Object.freeze({
  width: 512,
  height: 512,
  footX: 256,
  footY: 450,
});
export const BONDER_FRAME = Object.freeze({
  width: 320,
  height: 480,
  footX: 160,
  footY: 456,
});
// The side walks of everyone else are cut wider: coats and long strides need the room.
export const STROLL_FRAME = Object.freeze({ width: 420, height: 480, footX: 210, footY: 456 });
export const starters = ["flarepaw", "droplet", "sproutodon"];
export const combatMonari = [...starters, "umbrelette", "miko", "voltkit", "pangnor", "pufflet", "uvee", ...surveyIds];
export const combatSkins = ["uvee-astral"];
export const walkingMonari = [...starters, "umbrelette"];
export const playableBonders = ["amari", "player"];
export const npcs = ["warren_ellis", "renzo", "erix", "sera", "obelisk_grunt"];
export const combatClips = [
  "idle",
  "strike",
  "heavy",
  "cast",
  "hurt",
  "guard",
  "signature",
];
export const followerClips = ["walk", "walk-up", "walk-down"];
export const bonderWalkCount = 6;
const fullBonderWalk = Object.freeze([1, 2, 3, 4, 5, 6]);
export const directions = ["down", "left", "right", "up"];
const amariCounts = Object.freeze({
  down: 24, up: 24, right: 26, left: 26,
  "run-down": 18, "run-up": 18, "run-right": 18, "run-left": 18,
});
// The player's walk and run follow Amari's cycles, twelve frames each way.
const playerClips = Object.freeze([...directions, ...directions.map(dir => "run-" + dir)]);
const playerCycle = Object.freeze(Array.from({ length: 12 }, (_, i) => i + 1));
const amariSequences = Object.fromEntries(Object.entries(amariCounts).map(
  ([clip, count]) => [clip, Object.freeze(Array.from({ length: count }, (_, i) => i + 1))],
));
export function bonderClips(id) {
  return id === "amari" ? Object.keys(amariCounts) : id === "player" ? playerClips : directions;
}
export function bonderClip(id, direction, gait = "walk") {
  return playableBonders.includes(id) && gait === "run" ? "run-" + direction : direction;
}
export function bonderWalkSequence(id, direction, gait = "walk") {
  return id === "amari" ? amariSequences[bonderClip(id, direction, gait)] : id === "player" ? playerCycle : fullBonderWalk;
}
export function bonderWalkDistance(id, direction, gait = "walk") {
  if (playableBonders.includes(id)) return gait === "run" ? 128 * .75 : 74 * (direction === "left" || direction === "right" ? 26 / 24 : 1);
  return gait === "run" ? 48 : 39.2;
}
export function bonderFrameCount(id, clip) {
  return (id === "amari" ? amariCounts[clip] : id === "player" ? playerCycle.length : bonderWalkCount) + 1;
}
export const celNumber = (n) => String(n).padStart(2, "0");
export function drawCel(ctx, image, frame, x, y, displayHeight, facing = 1) {
  if (!image) return;
  image = crisp(image, displayHeight * pixelsPerUnit(ctx));
  const scale = displayHeight / frame.height;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(
    image,
    -frame.footX * scale,
    -frame.footY * scale,
    frame.width * scale,
    displayHeight,
  );
  ctx.restore();
}
// Who was also drawn running towards us and away from us. Everyone else walks there, only quicker.
export const RUNS_EVERY_WAY = Object.freeze(["lucian"]);
