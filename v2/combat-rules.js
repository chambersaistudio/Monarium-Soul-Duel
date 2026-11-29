import { getElementModifier } from "../src/config/elementEffectivenessConfig.ts";

// Simulation coordinates are independent of the phone's orientation and size.
// Rendering uses the same pose and projectile state; there are no cosmetic lunges.
export const COMBAT = Object.freeze({
  tick: 1 / 120, bodyX: .072, bodyY: .155, bodyCenter: .19,
  meleeReach: .145, projectileRadius: .025, projectileSpeed: .85,
  recovery: { strike: 0, heavy: 0, cast: 0, signature: .9, guard: .18, step: .22 },
  basicReset: .9, basicRecovery: .8,
  stepCost: 0, stepCooldown: 1.65, stepStart: .10, stepEnd: .33,
  guardCost: 8, guardDrain: 14, guardLimit: 2, perfectGuard: .16,
});
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

export function attackElement(monari, action) {
  // Miko's starting martial arts carry Neutral Aura; Light Sword is a later move.
  if (monari.profile?.slug === "pangnor" && ["cast", "signature"].includes(action?.move)) return "thunder";
  return (action?.technique?.element ?? monari.profile?.elements?.[0] ?? monari.element ?? "neutral").toLowerCase();
}
export function elementMatchup(element, defender) {
  const types = [...new Set(defender.profile.elements.map(t => t.toLowerCase()))];
  // Average dual types: weakness + resistance = 1.25; no multiplicative 3× spikes.
  return types.reduce((sum, t) => sum + getElementModifier(element, t), 0) / types.length;
}
export function attackKind(actor, action) {
  const id = action.technique?.id;
  if (id === "seed-shot") return "projectile";
  if (["vine-snare", "root-pulse"].includes(id) ||
      (actor.id === "sproutodon" && ["cast", "signature"].includes(action.move)) ||
      (actor.id === "pangnor" && ["cast", "signature"].includes(action.move))) return "area";
  return action.move === "cast" ? "projectile" : "melee";
}
export function evading(actor) {
  return actor.act?.move === "step" && actor.act.t >= COMBAT.stepStart && actor.act.t <= COMBAT.stepEnd;
}
export function combatPose(actor) {
  const a = actor.act;
  let x = actor.x, y = 0;
  if (actor.returning) x = actor.returning.from + (actor.homeX - actor.returning.from) * ease(actor.returning.t / .3);
  if (a) {
    const t = clamp(a.t / a.duration, 0, 1);
    if (a.kind === "melee") {
      const reach = a.aimX - a.dir * .19;
      const end = a.contacts?.at(-1) ?? a.contact;
      const travel = t <= a.contact ? ease(t / a.contact) : 1 - ease((t - end - .08) / (1 - end - .08));
      x = a.originX + (reach - a.originX) * travel;
      y = Math.sin(Math.PI * t) * (a.move === "heavy" ? .052 : .014);
    } else if (a.move === "step") {
      x = a.originX - a.dir * .15 * Math.sin(Math.PI * t);
      y = .055 * Math.sin(Math.PI * t);
    }
  }
  return { x: clamp(x, .04, .96), y };
}
export function meleeTouches(actor, target, action) {
  const p = combatPose(actor), q = combatPose(target);
  const forward = (q.x - p.x) * action.dir;
  return forward >= -.025 && forward <= COMBAT.meleeReach + COMBAT.bodyX && Math.abs(p.y - q.y) < .17;
}
export function areaTouches(target, action) {
  const p = combatPose(target);
  return Math.abs(p.x - action.aimX) <= .115 + COMBAT.bodyX && p.y < .035;
}
// Swept relative segment avoids tunnelling when either projectile OR target moves.
export function projectileTouches(previous, next, oldTarget, target, radius = COMBAT.projectileRadius) {
  const rx = COMBAT.bodyX + radius, ry = COMBAT.bodyY + radius;
  const ax = (previous.x - oldTarget.x) / rx;
  const ay = (previous.y - oldTarget.y - COMBAT.bodyCenter) / ry;
  const bx = (next.x - target.x) / rx;
  const by = (next.y - target.y - COMBAT.bodyCenter) / ry;
  const dx = bx - ax, dy = by - ay;
  const u = clamp(-(ax * dx + ay * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return (ax + dx * u) ** 2 + (ay + dy * u) ** 2 <= 1;
}

// Fast martial fighters sustain four basics; heavier fighters sustain three.
// This limits continuous pressure, independently of technique/defense readiness.
export function basicLimit(id) {
  return ["flarepaw", "miko", "voltkit", "pufflet"].includes(id) ? 4 : 3;
}
export function projectileRadiusFor(id, technique) {
  if (technique?.id === "seed-shot") return .045;
  if (technique?.name === "Ember Shot") return .06;
  return id === "droplet" || id === "flarepaw" ? .075 : .065;
}
