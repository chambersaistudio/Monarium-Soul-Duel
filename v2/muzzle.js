// Where on the body an attack happens: which fist, which jaw, which end of the tail. Read
// from the drawing of the pose itself (anchors.js), so a breath leaves the mouth and a claw
// mark starts at the claw, at any size. Units: the height of the cel, feet at 0, x forward.
import { HEAD, MOUTH, TIPS } from "./anchors.js";
import { hitCues } from "./choreo.js";
import { STAGE_BASE } from "./stages.js";
const KEY = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_";
const FOOT_X = 256 / 512, FOOT_Y = 450 / 512;
const at = ([x, y]) => ({ x: x / 64 - FOOT_X, up: FOOT_Y - y / 64 });
const AIM = { forward: 0, up: 2, down: 4 };
// The tip of a pose furthest forward, furthest up or furthest down.
export function tipOf(skin, pose, aim = "forward") {
  const row = (TIPS[skin] || TIPS[STAGE_BASE[skin]])?.[pose?.[0]], from = (Number(pose?.[1]) - 1) * 6 + AIM[aim];
  if (!row || !(from >= 0) || row.length < from + 2) return null;
  const x = KEY.indexOf(row[from]), y = KEY.indexOf(row[from + 1]);
  return x || y ? at([x, y]) : null;
}
export const mouthOf = (skin, pose, breath) => { const p = MOUTH[skin]?.[pose] || (breath && HEAD[skin]?.[pose]); return p ? at(p) : null; };
// Something breathed, roared or sung comes from the head even when the arms are out in front.
const BREATHED = /breath|roar|howl|song|chorus|scream|spit|sneeze|beam|ray/i;
export function muzzleAt(skin, action, count = 1, index = 0) {
  const pose = hitCues(skin, action, count)?.hits[index]?.pose; if (!pose) return null;
  const breath = action.motion === "breath" && (!/flarepaw|pyrotorch|inferlore/.test(skin) || BREATHED.test(action.technique?.name || "")) || BREATHED.test(action.technique?.name || "");
  return mouthOf(skin, pose, breath) || tipOf(skin, pose);
}
// Where a blow lands: an uppercut at the top of the fist, a slam at the bottom.
export function blowAt(skin, hit) {
  if (["bite", "beak", "horn"].includes(hit.effect)) { const m = mouthOf(skin, hit.pose, true); if (m) return m; }
  return tipOf(skin, hit.pose, ["rise", "reach"].includes(hit.motion) ? "up" : ["slam", "low", "plant", "dip"].includes(hit.motion) ? "down" : "forward");
}
