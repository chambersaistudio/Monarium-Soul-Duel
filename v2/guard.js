// Guard has a strength of its own (the creator's plan, Dec 30): it costs no Aura, so it can go
// up between any two attacks, but holding it and taking hits on it wears it down. An empty
// guard breaks and leaves its owner wide open. Let go, and it comes back.
export const GUARD = Object.freeze({
  full: 100, least: 20,  // it takes this much to raise it
  hold: 18,              // lost every second it is up
  touch: 8, share: .72,  // lost for each hit on it: a little, and more for a hard one
  trained: .6,           // the guard moves on a Monari's list wear down this much of that
  rest: .6, refill: 22,  // seconds after letting go until it returns, and how fast
  broken: 1,             // seconds without a defence after it breaks
  hint: 45,              // below this the screen warns
});
export const guardOf = actor => actor.guard ?? GUARD.full;
export const canGuard = actor => guardOf(actor) > GUARD.least;
// What one hit takes out of it. A perfect guard loses nothing.
export const guardWear = (damage, technique, perfect) => perfect ? 0 : (GUARD.touch + damage * GUARD.share) * (technique ? GUARD.trained : 1);
export function tickGuard(actor, dt) {
  if (actor.act?.move === "guard") { actor.guard = Math.max(0, guardOf(actor) - GUARD.hold * dt); actor.guardRest = GUARD.rest; return; }
  actor.guardRest = Math.max(0, (actor.guardRest || 0) - dt);
  if (!actor.guardRest) actor.guard = Math.min(GUARD.full, guardOf(actor) + GUARD.refill * dt);
}
