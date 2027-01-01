// Things a move leaves in the arena for a while (Dec 31). A zone belongs to whoever made it,
// and it does something to the other one:
//   song     a ring on the ground where it was sung, for one second. Whoever runs into it falls
//            asleep. It never follows the singer, and it ends as soon as the singer does anything else.
//   flash    one burst of light round the user. Whoever stands close can't see for a moment.
//   gravity  a heavy field that follows its owner. Whoever is inside moves in slow motion.
//   hole     a small black hole, drifting across. It pulls in whoever it reaches.
// A guard keeps a flash out, but nobody can hold their ears shut: a song goes through it. An Aura
// Step slips through all of them. Positions and
// radii are arena units (combat-rules.js), so both players of an online duel see the same.
import { combatPose, evading } from "./combat-rules.js";
export const GRAVITY = Object.freeze({ speed: .42, pace: .58 });
// One after another: the second and third wait a moment before they set off.
const DRIFT = [.17, .14, .115], WAIT = [0, .9, 1.9];
export function makeZones(owner, technique, dir) {
  const z = technique.zone, one = { owner, technique, type: z.type, radius: z.radius, left: z.time, full: z.time, age: 0 };
  if (z.type === "song") return [{ ...one, x: combatPose(owner).x }];
  if (z.type !== "hole") return [one];
  const x = combatPose(owner).x;
  return DRIFT.slice(0, z.count || 3).map((v, n) => ({ ...one, n, dir, x: x + dir * (.10 - .05 * n), wait: WAIT[n], v: v * dir, high: .20 + .07 * ((n * 2) % 3) }));
}
export const zoneAt = zone => zone.x ?? combatPose(zone.owner).x;
export const inside = (zone, actor) => Math.abs(combatPose(actor).x - zoneAt(zone)) <= zone.radius;
export const pressed = (zones, actor) => (zones || []).some(z => z.type === "gravity" && z.owner !== actor && z.left > 0 && inside(z, actor));
// One tick. `reach(zone, foe)` is what the duel does when somebody is caught.
export function tickZones(zones, dt, foeOf, reach) {
  for (const z of zones) {
    z.age += dt; z.left -= dt; if (z.v && z.age > z.wait) z.x += z.v * dt; if (z.owner.hp <= 0) { z.left = 0; continue; }
    if (z.type === "song" && !z.hushed && z.owner.act && z.owner.act.technique !== z.technique) { z.hushed = true; z.left = Math.min(z.left, .12); }
    const foe = foeOf(z.owner); if (!foe || foe.hp <= 0 || z.done || z.left <= 0) continue;
    if (z.type === "gravity" || z.age < .12 || !inside(z, foe) || evading(foe)) continue;
    if (reach(z, foe)) z.done = true;
    if (z.done && z.type !== "flash") z.left = Math.min(z.left, .3);
  }
  return zones.filter(z => z.left > 0 && !(z.x < -.08 || z.x > 1.08));
}
