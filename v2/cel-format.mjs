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
export const starters = ["flarepaw", "droplet", "sproutodon"];
export const playableBonders = ["amari", "player"];
export const npcs = ["warren_ellis", "renzo", "erix"];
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
const amariWalks = Object.freeze({
  right: Object.freeze(Array.from({ length: 30 }, (_, i) => i + 1)),
  left: Object.freeze(Array.from({ length: 30 }, (_, i) => i + 1)),
});
export function bonderWalkSequence(id, direction) {
  return (id === "amari" && amariWalks[direction]) || fullBonderWalk;
}
export function bonderWalkDistance(id, direction) {
  return id === "amari" && ["left", "right"].includes(direction) ? 74 : 39.2;
}
export function bonderFrameCount(id, direction) {
  return Math.max(bonderWalkCount, ...bonderWalkSequence(id, direction)) + 1;
}
export const directions = ["down", "left", "right", "up"];
export const celNumber = (n) => String(n).padStart(2, "0");
export function drawCel(ctx, image, frame, x, y, displayHeight, facing = 1) {
  if (!image) return;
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
