// What a move can do to its target besides damage: which condition, how likely it is, how
// long it lasts and what it means. The duel and every screen read the same numbers.
import { BLIND, SUNLIT, flashOf } from "./blind.js";
export const CONDITION_RULES = Object.freeze({ burn: { name: "Burn", duration: 4, dps: .008 }, poison: { name: "Poison", duration: 5, dps: .01 }, slow: { name: "Slow", duration: 3, speed: .78 }, stun: { name: "Stun", duration: .25, immunity: 4 }, blind: { name: "Blind", duration: 4 } });
export const LONGEST_PRISON = 1;
const pct = n => Math.round(n * 100) + "%";
const half = level => (BLIND[level].stray === .5 ? "Half" : "About 1 in " + Math.round(1 / BLIND[level].stray));
// The word for it, what it means, its symbol.
export const EFFECTS = {
  dazzle: ["Dazzle", "A bright haze covers the arena. " + half(1) + " of their attacks go wide.", "hidden"],
  blind: ["Blind", "The arena turns almost white. " + half(2) + " of their attacks go wide.", "hidden"],
  burn: ["Burn", "Loses " + (CONDITION_RULES.burn.dps * 100).toFixed(1) + "% of its HP every second.", "aura"],
  poison: ["Poison", "Loses 1% of its HP every second.", "loss"],
  slow: ["Slow", "Moves " + pct(1 - CONDITION_RULES.slow.speed) + " slower.", "time"],
  stun: ["Stun", "Stops whatever it was doing for a moment.", "speed"],
  freeze: ["Freeze", "Stuck in ice. It can’t do anything until it breaks out.", "lock"],
  seal: ["Seal", "Stuck inside a crystal. It can’t do anything until it breaks out.", "lock"],
};
// [{ id, chance 0..1, time, sunny: { chance, time } }]. `t` is a technique or, for a Soul Burst, { burst: true, element }.
export function givesOf(t) {
  if (!t) return [];
  const list = [], e = t.effect, rule = CONDITION_RULES[e?.condition], add = (id, chance, time, sunny) => list.push({ id, chance, time, sunny });
  if (rule) add(e.prison === "ice" ? "freeze" : e.prison ? "seal" : e.condition, 1, Math.min(e.duration ?? rule.duration, e.prison ? LONGEST_PRISON : rule.duration));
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
export const conditionGuide = () => Object.entries(EFFECTS).map(([id, [name, means, sign]]) => ({ id, name, sign, means, time: { dazzle: BLIND[1].time, blind: BLIND[2].time, freeze: LONGEST_PRISON, seal: LONGEST_PRISON }[id] ?? CONDITION_RULES[id].duration }));
