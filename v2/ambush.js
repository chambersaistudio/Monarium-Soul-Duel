// The rules of an attack from behind: when it is away, when it comes back in, and when it is
// home again. Both players of an online duel count the same seconds.
export const AMBUSH = Object.freeze({ leave: .22, enter: .36, time: .47, gap: .17 });
// The second gate opens behind the opponent's own place, and it doesn't follow anybody (creator,
// Jan 1). Somebody who ran forward is not there any more, so the attack hits nothing.
export const LEFT = .05;
export const ranOff = (target, x, from) => (target.homeX - x) * from > LEFT;
// The moment it changes sides again, as a share of the move.
export const backAt = act => { const end = act.contacts.at(-1); return end + (1 - end) * .42; };
// One tick of being away. It is nowhere until it comes in, and then it is behind the place
// where its target belongs. True when it has arrived.
export function stalk(act, post, dt) {
  act.from ??= act.dir; act.approachTime += dt;
  if (act.approachTime >= AMBUSH.enter) { act.dir = -act.from; act.positionX = post + act.from * (AMBUSH.gap + (act.stray || 0)); }
  return act.approachTime >= AMBUSH.time;
}
