// Charging Aura (the creator's idea, Jan 2): hold Ascend and the Monari stands still and draws its Aura
// back in. It is meant to be a risk. Nobody can guard, dodge or attack meanwhile, a hit stops it and
// hurts more, it never fills the bar all the way, and afterwards it has to rest before the next time.
// Measured in practice duels: at 12% of the bar a second it is worth about as much as it costs; at 20%
// whoever is left alone for three seconds wins more often than not.
// For now only the people who make the game have it (`duel.gathers`, main.js), and never online.
export const GATHER = Object.freeze({
  hold: .22,        // this long on the button is a hold, anything shorter is a tap
  windup: .40,      // nothing comes back yet
  ramp: .80,        // then it speeds up
  rate: .12,        // share of the whole bar in a second
  top: .80,         // it stops here
  hurt: 1.25,       // damage of the hit that catches it
  rest: 3,          // seconds until the next time
  settle: .18,      // letting go: this long until the body is free
});
const speedAt = t => t < GATHER.windup ? 0 : .4 + .6 * Math.min(1, (t - GATHER.windup) / GATHER.ramp);
export const gathering = actor => Boolean(actor?.gather);
export function whyNotGather(actor) {
  if (actor.aloft) return "You can only charge Aura on the ground";
  if (actor.exhausted > 0 || actor.drained > 0) return "Too tired to charge Aura";
  if (actor.gatherRest > 0) return "Charge Aura again in " + Math.ceil(actor.gatherRest) + "s";
  if (actor.aura >= actor.auraMax * GATHER.top) return "Your Aura is high enough";
  return "";
}
export function startGather(actor) { if (actor.gather || whyNotGather(actor)) return false; actor.gather = { t: 0, got: 0 }; return true; }
// Let go, full, or hit. It rests either way, so nobody can pump it in short bursts.
export function stopGather(actor, { hit = false } = {}) {
  if (!actor.gather) return false; const was = actor.gather; actor.gather = null; actor.gatherRest = was.t > GATHER.windup || hit ? GATHER.rest : .5; if (!hit) actor.lock = Math.max(actor.lock, GATHER.settle); return true;
}
// Returns true in the moment it is done.
export function tickGather(actor, dt) {
  actor.gatherRest = Math.max(0, (actor.gatherRest || 0) - dt); const g = actor.gather; if (!g) return false;
  if (actor.hp <= 0 || actor.aloft) { actor.gather = null; return false; }
  const top = actor.auraMax * GATHER.top, n = Math.max(0, Math.min(top - actor.aura, actor.auraMax * GATHER.rate * speedAt(g.t) * dt)); g.t += dt; g.got += n; actor.aura += n;
  return actor.aura >= top - .001 && stopGather(actor);
}
