// Monari on the map: sixteen small drawings each (walk-sheets.js). Row 1 walks to the right, row 2
// comes towards us, row 3 goes away, row 4 is what it does when nobody needs it.
import { WALK_CELL, WALK_SHEETS } from "./walk-sheets.js";
import { drawCel } from "./cel-format.mjs";
import { BATTLE_SIZE_GUIDE, FIELD_UNITS_PER_FOOT } from "./battle-scale.js";
const FRAME = Object.freeze({ width: WALK_CELL, height: WALK_CELL, footX: WALK_CELL / 2, footY: WALK_CELL - 4 });
const sheets = new Map();
export const hasWalk = skin => Object.hasOwn(WALK_SHEETS, skin);
function sheetOf(skin) {
  let s = sheets.get(skin); if (s) return s; s = { cells: [], img: null }; sheets.set(skin, s);
  s.ready = new Promise(done => { const img = new Image(); img.onload = () => { s.img = img; done(true); }; img.onerror = () => done(false); img.src = "/v2/assets/hd/walks/" + skin + ".webp"; }); return s;
}
export const warmWalk = skin => hasWalk(skin) ? sheetOf(skin).ready : Promise.resolve(false);
function cell(skin, n) {
  const s = sheetOf(skin); if (!s.img) return null; if (s.cells[n]) return s.cells[n];
  const c = document.createElement("canvas"); c.width = c.height = WALK_CELL; c.getContext("2d").drawImage(s.img, n % 4 * WALK_CELL, Math.floor(n / 4) * WALK_CELL, WALK_CELL, WALK_CELL, 0, 0, WALK_CELL, WALK_CELL); return s.cells[n] = c;
}
// How tall it stands on the map, in map units. A person is about 44.
export const walkHeight = skin => BATTLE_SIZE_GUIDE[skin].feet * FIELD_UNITS_PER_FOOT;
// One step cycle covers this much ground.
export const strideOf = skin => Math.max(9, walkHeight(skin) * .95);
const REST = { sit: 12, sleep: 13, third: 14, fourth: 15 };
// The drawing for a pose. Coming and going, the second foot is the first one mirrored.
export function cellFor(skin, pose, dir, stride, time) {
  const floats = WALK_SHEETS[skin].float, step = Math.floor(stride * 4) & 3;
  if (pose in REST) return [REST[pose], dir === "left" ? -1 : 1];
  if (dir === "left" || dir === "right") { const flip = dir === "left" ? -1 : 1; if (pose === "walk") return [step, flip]; return [floats ? Math.floor(time * 3) & 3 : 1, flip]; }
  const row = dir === "up" ? 8 : 4;
  if (pose === "walk") return floats ? [row + [0, 1, 2, 1][step], 1] : [[row + 1, row, row + 1, row][step], step === 3 ? -1 : 1];
  if (pose === "blink" && row === 4) return [7, 1];
  return [row + (floats ? [0, 1, 2, 1][Math.floor(time * 2.6) & 3] : 1), 1];
}
// Draws one at its feet. false: no drawing yet, so the caller uses the battle picture.
export function drawWalker(ctx, skin, x, y, { pose = "stand", dir = "down", stride = 0, time = 0, lift = 0, scale = 1, tint = null } = {}) {
  if (!hasWalk(skin)) return false; const [n, flip] = cellFor(skin, pose, dir, stride, time), img = cell(skin, n); if (!img) return false;
  const { tall, float } = WALK_SHEETS[skin], high = walkHeight(skin) * WALK_CELL / tall * scale;
  const hover = float ? 2.2 + Math.sin(time * 2.4) * 1.3 : pose === "walk" ? Math.abs(Math.sin(stride * Math.PI * 2)) * high * .012 : 0, breath = pose === "stand" || pose === "sit" ? 1 + Math.sin(time * 2.3 + x) * .010 : pose === "sleep" ? 1 + Math.sin(time * 1.5) * .022 : 1;
  ctx.save(); ctx.translate(x, y - hover - lift); ctx.scale(1, breath); drawCel(ctx, tint ? tint(img) : img, FRAME, 0, 0, high, flip); ctx.restore(); return true;
}
