import { NEW_LINES } from "./new-lines.js";
// Aura reserve: how much a Monari can hold, and with it how fast it refills.
// Channelers who live off sunlight, tides or the sky carry a deep tank and can
// keep using their moves; pure strikers hit harder but run dry sooner.
export const RESERVE = Object.freeze({
  bloomfawn: 145, nimbli: 140, uvee: 135, prismaris: 135, glacia: 130, gemora: 120, "vivix-light": 120,
  lambeau: 115, zapolotl: 115, foamlet: 115, wispiki: 115, pufflet: 110, budzap: 110, umbrelette: 105, droplet: 100, lavyke: 100,
  glintcub: 95, voltkit: 95, "vivix-dark": 95, flarepaw: 90, pangnor: 90, sparail: 90, fernix: 90, shadynt: 90, sproutodon: 80, chipcub: 85, duskhare: 85, miko: 85, voltigra: 80,
  ...Object.fromEntries(Object.entries(NEW_LINES).filter(([, line]) => line.reserve).map(([id, line]) => [id, line.reserve])),
});
export const AURA = Object.freeze({
  regen: 4.4, start: .85, usual: 100,
  // Sync decides how well it flows: at 77, where most duels start, just as fast as written.
  steady: 77, least: .35, most: 1.3,
  // Attacking and gathering Aura don't go together: this much of it while attacking and for a moment after.
  attacking: .4, breath: .45,
});
export const auraFlow = sync => Math.max(AURA.least, Math.min(AURA.most, AURA.least + sync / AURA.steady * (1 - AURA.least)));
const attacks = act => ["melee", "projectile", "area"].includes(act?.kind);
// Aura comes back like this right now, next to its own usual pace.
export function auraPace(actor, dt = 0) {
  actor.exerted = attacks(actor.act) ? AURA.breath : Math.max(0, (actor.exerted || 0) - dt);
  return auraFlow(actor.rhythm) * (actor.exerted > 0 ? AURA.attacking : 1);
}
export const reserveOf = id => RESERVE[id] ?? AURA.usual;
// A tank half again as deep refills a little over a fifth faster.
export const auraRegen = reserve => AURA.regen * Math.sqrt(reserve / AURA.usual);
export const startingAura = reserve => Math.round(reserve * AURA.start);
