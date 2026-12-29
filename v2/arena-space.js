// The room between two fighters. On an upright phone the screen is exactly as
// wide as the duel. On a wide screen there is more, so both step back to a medium
// range and the ground between them is real: a run-up takes longer to cross it
// and a blast flies longer over it. Rules, reach and timing up close don't change,
// because all of the extra ground lies in the middle, never next to a body.
import { clamp, combatPose } from "./combat-rules.js";
const APART = .54, NEAR = .42, BODY = .10; // marks apart; a planted strike reaches this far; what belongs to a body
// How much further back each side stands, in duel widths (0 on an upright phone).
export function sideRoom(width, height, span) {
  if (width <= height || !(span > 0)) return 0;
  return clamp(((width - span) / 2 + .23 * span - width * .275) / span, 0, .30);
}
// One step of running or flying over the added ground is this much slower.
export const runSlow = (room, gap) => gap > NEAR && gap <= APART + .001 ? 1 + 2 * room / (APART - NEAR) : 1;
export const flySlow = room => 1 + 2 * room / (APART - 2 * BODY);
// Where things are on screen: x in the duel to x in duel widths. Two bodies that
// touch in the duel touch on screen, whoever ran.
export function placeOnScreen(p, e, room) {
  if (!room) return x => x;
  const a = combatPose(p).x, b = combatPose(e).x, gap = b - a, near = clamp((APART - gap) / (APART - NEAR), 0, 1);
  const ran = Math.max(0, a - p.homeX), came = Math.max(0, e.homeX - b), share = ran + came > 0 ? ran / (ran + came) : .5;
  const left = -room + 2 * room * near * share, right = room - 2 * room * near * (1 - share);
  return x => { const t = gap > 2 * BODY ? clamp((x - a - BODY) / (gap - 2 * BODY), 0, 1) : clamp((x - a) / Math.max(.001, gap), 0, 1); return x + left + (right - left) * t; };
}
