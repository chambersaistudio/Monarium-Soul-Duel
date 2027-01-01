// Five Seasons: one move, five attacks, and every one has an element of its own. What each of them
// leaves behind. Read-only data for duel.js and fx/staff.js.
export const SEASONS = Object.freeze(["wind", "water", "flora", "stone", "thunder"]);
const EFFECT = { wind: { syncDrain: 4 }, water: { condition: "slow", duration: 3 }, flora: { condition: "poison", duration: 4 }, stone: null, thunder: { condition: "stun", duration: .35 } };
const name = kind => kind[0].toUpperCase() + kind.slice(1);
// The attack number n of an action, as an attack of its own: its own matchup, its own effect, its own miss.
export function seasonOf(act, n) {
  const kind = SEASONS[n % SEASONS.length], { effect: _, ...technique } = act.technique;
  return { ...act, element: kind, season: kind, landed: false, technique: { ...technique, element: name(kind), ...(EFFECT[kind] ? { effect: EFFECT[kind] } : {}), ...(kind === "stone" ? { push: .08 } : {}) } };
}
