import { ABILITY_BY_ID } from "../src/data/codex/sharedBattleCatalog.ts";

// First Rift encounter balance. These chapter stats do not replace franchise
// canon or the intake proposals. Register only after the cels pass review.
const definitions = [
  { id: "umbrelette", name: "Umbrelette", elements: ["Dark"], color: "#c08aff", code: "Eclipse", className: "Shadow skirmisher", ability: "aura-thrift",
    capabilities: ["Hands", "Claws", "Agile", "Aura"], stats: [96, 54, 39, 58, 42, 53], recovery: .9,
    moves: ["Shade Claw", "Rising Crescent", "Gloom Pulse", "Eclipse Rend"],
    techniques: [["Shade Claw", "strike", "swords", "Physical"], ["Gloom Pulse", "cast", "burst", "Special"], ["Rising Crescent", "heavy", "swords", "Physical"], ["Midnight Pulse", "cast", "burst", "Special"]],
    notes: "Amari's partner. Quick claw pressure opens space for a shadow pulse; Eclipse Rend finishes with crossing claws.", affinity: "Efficient Aura" },
  { id: "miko", name: "Miko", elements: ["Neutral", "Light"], color: "#f3f7ff", code: "Pulse", className: "Aura martial artist", ability: "lumen-focus",
    capabilities: ["Paws", "Hands", "Mouth", "Agile", "Precision", "Aura"], stats: [90, 56, 38, 49, 44, 60], recovery: .87,
    moves: ["Aura Jab", "Aura Roundhouse", "Neutral Pulse", "Neutral Rush"],
    techniques: [["Aura Combination", "strike", "paw", "Physical"], ["Neutral Pulse", "cast", "burst", "Special"], ["Aura Roundhouse", "heavy", "step", "Physical"], ["Focused Pulse", "cast", "bolt", "Special"]],
    notes: "Rapid punches and kicks carry white Neutral Aura. Later, Miko shapes Light Aura into a sword made entirely of energy, with no metal, hilt, or physical handle.", affinity: "Precise criticals" },
  { id: "voltkit", name: "Voltkit", elements: ["Thunder"], color: "#ffe276", code: "Spark", className: "Lightning pouncer", ability: "flow-state",
    capabilities: ["Paws", "Claws", "Mouth", "Agile", "Aura"], stats: [90, 56, 36, 53, 37, 65], recovery: .86,
    moves: ["Spark Swipe", "Static Pounce", "Thunder Pulse", "Thunder Pounce"],
    techniques: [["Spark Swipe", "strike", "paw", "Physical"], ["Thunder Pulse", "cast", "bolt", "Special"], ["Static Pounce", "heavy", "paw", "Physical"], ["Arc Discharge", "cast", "bolt", "Special"]],
    notes: "A nimble lightning lynx. Forepaw strikes and compact pounces keep pressure on the target while its thunder pulse reaches across the field.", affinity: "Fast recovery" },
  { id: "pangnor", name: "Pangnor", elements: ["Steel", "Thunder"], color: "#f6cf70", code: "Alloy", className: "Armored defender", ability: "shell-stance",
    capabilities: ["Armor", "Shell", "Horn", "Sturdy", "Aura"], stats: [112, 48, 64, 41, 49, 28], recovery: 1.07,
    moves: ["Horn Jab", "Alloy Bash", "Shock Stomp", "Iron Thunder"],
    techniques: [["Horn Jab", "strike", "swords", "Physical"], ["Shock Stomp", "cast", "bolt", "Special"], ["Alloy Bash", "heavy", "shield", "Physical"], ["Ground Discharge", "cast", "burst", "Special"]],
    notes: "Natural armor rewards a patient guard. Pangnor answers with a heavy shoulder bash or a stomp that sends thunder along the ground.", affinity: "Armored guard" },
  { id: "pufflet", name: "Pufflet", elements: ["Wind"], color: "#9ff2df", code: "Gale", className: "Wind scout", ability: "second-wind",
    capabilities: ["Paws", "Mouth", "Agile", "Aura"], stats: [88, 45, 36, 56, 44, 67], recovery: .85,
    moves: ["Breeze Swipe", "Gust Tackle", "Wind Puff", "Spiral Gale"],
    techniques: [["Breeze Swipe", "strike", "paw", "Physical"], ["Wind Puff", "cast", "step", "Special"], ["Gust Tackle", "heavy", "paw", "Physical"], ["Gale Pulse", "cast", "step", "Special"]],
    notes: "A springy wind scout that regains its rhythm quickly. Small swipes and tackles build toward a curling aerial finisher.", affinity: "Sync recovery" },
];

export const expansionIds = definitions.map(m => m.id);
export const expansionMonari = Object.fromEntries(definitions.map(m => {
  const [hp, attack, defense, specialAttack, specialDefense, speed] = m.stats;
  const ability = ABILITY_BY_ID[m.ability];
  return [m.id, { ...m, element: m.elements[0].toLowerCase(), elementLabel: m.elements.join(" / "),
    role: m.className, description: m.notes, ability,
    profile: { slug: m.id, elements: m.elements, taxonomies: m.id === "pangnor" ? ["Golem", "Brute"] : ["Feral"], capabilities: m.capabilities },
    stats: { hp, attack, defense, specialAttack, specialDefense, speed, aura: 55, soulSync: 70, level: 7 },
    techniques: m.techniques.map(([name, clip, icon, category], slot) => ({
      id: m.id + "-" + slot, name, clip, icon, category, element: m.id === "pangnor" && clip === "cast" ? "Thunder" : m.elements[0], level: 1 + slot * 2,
      cost: Math.ceil([18, 22, 28, 32][slot] * (ability.modifiers.auraCost ?? 1)),
      ...(m.id === "miko" && slot === 0 ? { duration: 1.25 } : {}),
      power: [18, 22, 26, 30][slot], accuracy: slot === 0 ? .96 : .92, cooldown: slot + 3,
    })),
  }];
}));
