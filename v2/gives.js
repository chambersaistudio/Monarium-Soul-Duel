// What a move can do to its target besides damage: which condition, how likely it is, how
// long it lasts and what it means. The duel and every screen read the same numbers.
import { BLIND, SUNLIT, flashOf } from "./blind.js";
// The conditions, in three groups. A Monari can have one from each group at the same time, and
// a second one of the same group has to wait until the first is over:
//   wound  Burned, Poisoned, Cut          (what it is losing)
//   legs   Slowed, Soaked                 (how it moves)
//   mind   Stunned, Asleep, Frozen, Sealed, Caged (whether it can act at all)
//   eyes   Dazzled, Blinded               (what it sees, blind.js)
// Curses (curse.js) go on top of anything. Water puts out a fire and fire dries water, so
// Burned and Soaked never meet.
//   taken: damage taken from everything · weak: damage taken from one element · healing: how
//   much of a heal arrives · critical: extra chance to be hit critically · rest: seconds before
//   the same thing can happen again
export const CONDITION_RULES = Object.freeze({
  burn: { name: "Burn", group: "wound", duration: 4, dps: .006, taken: 1.12, rest: 2 },
  poison: { name: "Poison", group: "wound", duration: 5, dps: .011, healing: .5, rest: 2 },
  cut: { name: "Cut", group: "wound", duration: 6, critical: .15, rest: 3 },
  slow: { name: "Slow", group: "legs", duration: 5, speed: .78, rest: 2 },
  soaked: { name: "Soaked", group: "legs", duration: 5, speed: .86, weak: { thunder: 1.25 }, rest: 2 },
  stun: { name: "Stun", group: "mind", duration: .6, immunity: 4 },
  sleep: { name: "Sleep", group: "mind", duration: 2.6, immunity: 11, taken: 1.3 },
  cage: { name: "Cage", group: "mind", duration: 2.4, immunity: 11 },
  blind: { name: "Blind", group: "eyes", duration: 4 },
});
// Water that slows somebody leaves them Soaked.
export const conditionOf = t => t?.effect?.condition === "slow" && String(t.element).toLowerCase() === "water" ? "soaked" : t?.effect?.condition;
export const LONGEST_PRISON = 1;
const pct = n => Math.round(n * 100) + "%";
const half = level => (BLIND[level].stray === .5 ? "Half" : "About 1 in " + Math.round(1 / BLIND[level].stray));
// The word for it, what it means, its symbol.
export const EFFECTS = {
  dazzle: ["Dazzle", "A bright haze covers the arena. " + half(1) + " of their attacks go wide.", "hidden"],
  blind: ["Blind", "The arena turns almost white. " + half(2) + " of their attacks go wide.", "hidden"],
  burn: ["Burn", "Loses " + (CONDITION_RULES.burn.dps * 100).toFixed(1) + "% of its HP every second, and its defenses melt: everything hurts it " + pct(CONDITION_RULES.burn.taken - 1) + " more. Water puts it out.", "aura"],
  poison: ["Poison", "Loses " + (CONDITION_RULES.poison.dps * 100).toFixed(1) + "% of its HP every second, and healing only does half.", "loss"],
  cut: ["Cut", "An open cut is easy to hit again: critical hits against it are " + Math.round(CONDITION_RULES.cut.critical * 100) + " points likelier.", "swords"],
  slow: ["Slow", "Moves " + pct(1 - CONDITION_RULES.slow.speed) + " slower.", "time"],
  soaked: ["Soaked", "Moves " + pct(1 - CONDITION_RULES.soaked.speed) + " slower, and Thunder attacks hurt it " + pct(CONDITION_RULES.soaked.weak.thunder - 1) + " more. Fire dries it.", "water"],
  stun: ["Stun", "Stops whatever it was doing for a moment.", "speed"],
  sleep: ["Sleep", "Can’t do anything. The next hit wakes it up and does " + pct(CONDITION_RULES.sleep.taken - 1) + " more damage.", "hidden"],
  cage: ["Cage", "Locked in a cage of ghost fire. It can’t attack, step or switch. All it can do is guard.", "lock"],
  freeze: ["Freeze", "Stuck in ice. It can’t do anything until it breaks out.", "lock"],
  seal: ["Seal", "Stuck inside a crystal. It can’t do anything until it breaks out.", "lock"],
};
// [{ id, chance 0..1, time, sunny: { chance, time } }]. `t` is a technique or, for a Soul Burst, { burst: true, element }.
export function givesOf(t) {
  if (!t) return [];
  const list = [], e = t.effect, kind = conditionOf(t), rule = CONDITION_RULES[kind], add = (id, chance, time, sunny) => list.push({ id, chance, time, sunny });
  if (rule) add(e.prison === "ice" ? "freeze" : e.prison ? "seal" : kind, 1, Math.min(e.duration ?? rule.duration, e.prison ? LONGEST_PRISON : rule.duration));
  if (e?.then && CONDITION_RULES[e.then.condition]) add(e.then.condition, 1, Math.min(e.then.duration ?? 9, CONDITION_RULES[e.then.condition].duration));
  const on = t.burst ? { move: "signature", element: t.element } : { technique: t }, odds = flashOf(on), sun = flashOf(on, true);
  if (odds) for (const [i, id, level] of [[0, "blind", 2], [1, "dazzle", 1]]) if (odds[i]) add(id, odds[i], BLIND[level].time, { chance: sun[i], time: BLIND[level].time + SUNLIT.time });
  return list;
}
// "30% chance to Blind for 2.5s, 45% to Dazzle for 5s. In sunlight 40% and 55%, 1s longer"
export const giveSays = g => pct(g.chance) + " chance to " + EFFECTS[g.id][0] + " for " + +g.time.toFixed(2) + "s";
export function givesText(t) {
  const list = givesOf(t), sunny = list.filter(g => g.sunny); if (!list.length) return "";
  return list.map((g, i) => (i ? giveSays(g).replace(" chance", "") : giveSays(g))).join(", ") + (sunny.length ? ". In sunlight " + sunny.map(g => pct(g.sunny.chance)).join(" and ") + ", " + SUNLIT.time + "s longer" : "");
}
export const giveChip = g => { const [name, , sign] = EFFECTS[g.id]; return { sign, text: pct(g.chance) + " " + name, label: giveSays(g) }; };
// The list behind "What conditions do".
export const conditionGuide = () => Object.entries(EFFECTS).map(([id, [name, means, sign]]) => ({ id, name, sign, means, group: { dazzle: "eyes", freeze: "mind", seal: "mind" }[id] || CONDITION_RULES[id].group, time: { dazzle: BLIND[1].time, blind: BLIND[2].time, freeze: LONGEST_PRISON, seal: LONGEST_PRISON }[id] ?? CONDITION_RULES[id].duration }));
