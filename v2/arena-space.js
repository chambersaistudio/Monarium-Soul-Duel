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
// `closed` is how much of it both have already left behind them. What somebody gains by stepping
// back lies behind them: it is ordinary ground, and it never opens the middle again.
export const runSlow = (room, closed) => closed < APART - NEAR ? 1 + 2 * room / (APART - NEAR) : 1;
export const flySlow = room => 1 + 2 * room / (APART - 2 * BODY);
// Who crossed the added ground: 1 if all of it was the left one, 0 if the right one.
function spread(p, e) {
  const a = combatPose(p).x, b = combatPose(e).x, ran = Math.max(0, a - p.homeX), came = Math.max(0, e.homeX - b);
  return { a, b, ran, came, gap: b - a, near: clamp((ran + came) / (APART - NEAR), 0, 1), share: ran + came > 0 ? ran / (ran + came) : .5 };
}
// Where things are on screen: x in the duel to x in duel widths. Two bodies that
// touch in the duel touch on screen, whoever ran.
export function placeOnScreen(p, e, room, share) {
  if (!room) return x => x;
  const at = spread(p, e), { a, b, gap, near } = at, part = share ?? at.share;
  const left = -room + 2 * room * near * part, right = room - 2 * room * near * (1 - part);
  return x => { const t = gap > 2 * BODY ? clamp((x - a - BODY) / (gap - 2 * BODY), 0, 1) : clamp((x - a) / Math.max(.001, gap), 0, 1); return x + left + (right - left) * t; };
}
// The same, for a picture that moves. Once somebody has crossed the added ground, the other one
// setting off as well must not push them back over it (on a wide screen that looked like running up,
// starting back and running up again). So the place where they meet stays until one of them goes home.
const grounds = new WeakMap(), HOLD = .7, HOME = .05, MEND = .09;
export function steadyPlace(key, p, e, room, clock) {
  if (!room) { grounds.delete(key); return x => x; }
  const at = spread(p, e), was = grounds.get(key), dt = was ? clock - was.clock : -1; let off = 0;
  if (was && dt >= 0 && dt < .5 && was.p === p.id && was.e === e.id && at.near > .02) {
    // What the last picture showed, compared with what the duel alone would say now.
    off = at.near >= 1 ? was.share - at.share : was.off;
    const homeward = off > 0 ? at.ran < was.ran - 1e-6 : at.came < was.came - 1e-6;
    off *= Math.exp(-dt / (at.near < 1 ? MEND : homeward ? HOME : HOLD));
  }
  const share = clamp(at.share + off, 0, 1); grounds.set(key, { clock, share, off: share - at.share, ran: at.ran, came: at.came, p: p.id, e: e.id });
  return placeOnScreen(p, e, room, share);
}
