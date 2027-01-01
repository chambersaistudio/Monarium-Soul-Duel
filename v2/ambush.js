// The rules of an attack from behind: when it is away, when it comes back in, and when it is
// home again. Both players of an online duel count the same seconds.
export const AMBUSH = Object.freeze({ leave: .20, enter: .34, time: .52, gap: .19 });
// The moment it changes sides again, as a share of the move.
export const backAt = act => { const end = act.contacts.at(-1); return end + (1 - end) * .42; };
// One tick of being away. It is nowhere until it comes in, and then it is at the back of its
// target. True when it has arrived.
export function stalk(act, targetX, dt) {
  act.from ??= act.dir; act.approachTime += dt;
  if (act.approachTime >= AMBUSH.enter) { act.dir = -act.from; act.positionX = targetX + act.from * (AMBUSH.gap + (act.stray || 0)); }
  return act.approachTime >= AMBUSH.time;
}
