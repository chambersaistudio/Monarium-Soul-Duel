// How a move is delivered: does the fighter run in, hold its ground, or work
// from a distance? One vocabulary for the rules, the AI, the move lists and the
// battle labels. The type is read from the move's real numbers, never declared
// separately, so a label can't promise something the move doesn't do.
import { moveProfile, attackKind, COMBAT } from "./combat-rules.js";

export const MOVE_TYPES = Object.freeze({
  rush: { label: "Run-up", hint: "Runs in and hits up close." },
  stand: { label: "Counter", hint: "Stays put and hits anyone close. Use it as they run in for extra damage." },
  mid: { label: "Mid-range", hint: "Stays put and reaches halfway across the arena." },
  long: { label: "Long range", hint: "Stays put and attacks from across the arena." },
  ground: { label: "Ground strike", hint: "Stays put and hits the ground under the opponent." },
  guard: { label: "Guard", hint: "Blocks to take less damage." },
  heal: { label: "Support", hint: "Heals, powers up or changes the weather." },
});
// The gap between two fighters who are both standing at their marks.
const APART = .54;
export function deliveryOf(kind, profile) {
  if (kind === "defense") return "guard";
  if (kind === "support") return "heal";
  if (kind === "projectile") return "long";
  if (kind === "area") return "ground";
  if (profile.travel > 0) return "rush";
  return profile.reach + COMBAT.bodyX >= APART ? "mid" : "stand";
}
export function moveType(monari, technique) {
  const kind = technique.kind || (technique.clip === "guard" ? "defense" : attackKind({ id: monari.id }, { move: technique.clip, technique }));
  return deliveryOf(kind, moveProfile(monari.id, technique.clip, technique));
}
// slot: strike (tap), heavy (hold) or signature (Soul Burst).
export function slotType(monari, slot) {
  const spec = slot === "strike" ? monari.basic : slot === "heavy" ? monari.charged : monari.burst;
  const kind = spec?.kind || (slot === "strike" ? "melee" : attackKind({ id: monari.id }, { move: slot }));
  return deliveryOf(kind, moveProfile(monari.id, slot));
}
// Everything a fighter can do in a duel, by delivery.
export const kitTypes = monari => [slotType(monari, "strike"), slotType(monari, "heavy"), ...monari.techniques.map(t => moveType(monari, t)), slotType(monari, "signature")];

const ICONS = {
  rush: '<circle cx="6" cy="6" r="2.4"/><path d="M6 9v5l-3 5m3-5 4 4M10 12h9m-3.500-3.500L19 12l-3.500 3.500"/>',
  stand: '<circle cx="8" cy="6" r="2.400"/><path d="M8 9v6l-3 5m3-5 3 5"/><path d="M14 6a9 9 0 0 1 0 12M18 4a13 13 0 0 1 0 16"/>',
  mid: '<circle cx="5" cy="6" r="2.400"/><path d="M5 9v6l-3 5m3-5 3 5M7 11h6m2.500 0h2m2.500 0h1"/>',
  long: '<circle cx="5" cy="6" r="2.400"/><path d="M5 9v6l-3 5m3-5 3 5M7 11h3"/><circle cx="18" cy="11" r="3.200"/>',
  ground: '<circle cx="5" cy="6" r="2.400"/><path d="M5 9v6l-3 5m3-5 3 5M13 20l2-9 2 6 2-8 2 11"/>',
  guard: '<path d="M12 3 5 6v6c0 4.500 3 7.500 7 9 4-1.500 7-4.500 7-9V6Z"/>',
  heal: '<path d="M12 5v14M5 12h14"/>',
};
export const typeIcon = type => '<svg class="type-icon" role="img" aria-label="' + MOVE_TYPES[type].label + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><title>' + MOVE_TYPES[type].label + '</title>' + ICONS[type] + '</svg>';

// A tiny looping demonstration: you on the left, the opponent on the right,
// both as shadows. All motion is CSS (style.css) and stops for reduced motion.
const figure = side => '<g class="demo-' + side + '"><circle cx="0" cy="-17" r="4.200"/><path d="M-4-12h8l2 7-2 5h-8l-2-5Z"/></g>';
export function moveDemo(type) {
  const extra = { rush: '<path class="demo-hit" d="M-7 0 0-3 7 0 0 3Z"/>', stand: '<path class="demo-arc" d="M0-22A20 20 0 0 1 0 2"/>', mid: '<path class="demo-reach" d="M0-8H46"/>', long: '<g class="demo-shot"><circle class="tail" cx="-9" cy="0" r="2.2"/><circle class="tail" cx="-5" cy="0" r="3.2"/><circle r="4.4"/></g>',
    ground: '<path class="demo-spike" d="M-9 0-5-14 0-2 4-18 9 0Z"/>', guard: '<path class="demo-shield" d="M0-23a13 13 0 0 1 0 24"/>', heal: '<path class="demo-plus" d="M0-30v8M-4-26h8"/>' }[type];
  return '<svg class="move-demo demo-' + type + '" role="img" aria-label="' + MOVE_TYPES[type].label + ' demonstration" viewBox="0 0 96 34"><path class="demo-floor" d="M4 30h88"/>' + figure("you") + figure("foe") + extra + '</svg>';
}
export const typeTag = type => '<span class="type-tag type-' + type + '">' + typeIcon(type) + MOVE_TYPES[type].label + '</span>';
