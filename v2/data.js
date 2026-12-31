import { MONARI_WORDS, abilityWords, basicWords, moveWords } from './words.js';
import {refineRoster} from './move-library.js';
import { reserveOf } from './aura.js';
import { balanceRoster } from './rarity.js';
import {surveyIds,surveyMonari} from './survey-species.js';
import {newLineIds} from './new-lines.js';
import { uvee } from "./uvee-data.js";
import { STARTER_PROFILES, MOVE_BY_ID, ABILITY_BY_ID } from "../src/data/codex/sharedBattleCatalog.ts";
import { STORY_MONARI, renzoCounterPick } from "../src/data/storyMonari.ts";
import { expansionIds, expansionMonari } from "./expansion-data.js";

export const starterIds = Object.keys(STORY_MONARI);
export const ids = [...starterIds, ...expansionIds, "uvee", ...surveyIds, ...newLineIds];
export const rivalPick = id => ({ umbrelette: "miko", miko: "pangnor", voltkit: "sproutodon", pangnor: "droplet", pufflet: "voltkit", uvee: "umbrelette" })[id] ?? (starterIds.includes(id)?renzoCounterPick(id):"droplet");
const kits = {
  flarepaw: {
    color: "#ff9760",
    code: "Ember",
    className: "Palm striker",
    moves: [
      "Flare Palm",
      "Charged Ember Palm",
      "Flame Vortex",
      "Flame Paw Barrage",
    ],
    techniques: [
      { name: "Flaming Paw Combo", clip: "strike", icon: "paw", cost: 18, power: 18, cooldown: 3, palms: 4, duration: 1.55 },
      { name: "Ember Shot", clip: "cast", icon: "bolt", cost: 22, power: 22, cooldown: 4 },
      { name: "Flame Vortex", clip: "cast", icon: "fire", cost: 28, power: 26, cooldown: 5 },
      { name: "Blazing Palm Chain", clip: "heavy", icon: "swords", cost: 32, power: 30, cooldown: 6, palms: 3, duration: 1.5 },
    ],
    notes:
      "Flarepaw closes the gap with burning palms. Its spiral of flame can reach across the arena.",
    affinity: "Fast recovery",
    recovery: 0.86,
  },
  droplet: {
    color: "#71dcff",
    code: "Tide",
    className: "Tidal bruiser",
    moves: ["Aqua Swipe", "Breaker Ram", "Bubble Dance", "Water Wheel Smash"],
    techniques: [
      { name: "Aqua Bullet", clip: "cast", icon: "water", cost: 18, power: 18, cooldown: 3 },
      { name: "Breaker Ram", clip: "heavy", icon: "bolt", cost: 22, power: 22, cooldown: 4 },
      { name: "Bubble Dance", clip: "cast", icon: "water", cost: 28, power: 26, cooldown: 5 },
      { name: "Frost Pounce", clip: "heavy", icon: "paw", cost: 32, power: 30, cooldown: 6 },
    ],
    notes:
      "Droplet plants its feet and drives its weight through each punch. Its water wheel builds from a tight spin into a crushing wave.",
    affinity: "Heavy impact",
    recovery: 0.99,
  },
  sproutodon: {
    color: "#9ee68e",
    code: "Grove",
    className: "Flora guardian",
    moves: [
      "Vine Snap",
      "Rootbreaker Stomp",
      "Vine Snare",
      "Wildwood Eruption",
    ],
    techniques: [
      { name: "Vine Lash", clip: "strike", icon: "leaf", cost: 18, power: 18, cooldown: 3 },
      { name: "Seed Shot", clip: "cast", icon: "bolt", cost: 22, power: 22, cooldown: 4 },
      { name: "Vine Snare", clip: "cast", icon: "leaf", cost: 28, power: 26, cooldown: 5 },
      { name: "Root Pulse", clip: "heavy", icon: "swords", cost: 32, power: 30, cooldown: 6 },
    ],
    notes:
      "Sproutodon is the slowest Monari around and one of the toughest. Let him guard, then answer with one heavy hit.",
    affinity: "Sturdy guard",
    recovery: 1.12,
  },
};
export const monari = Object.fromEntries(
  starterIds.map((id) => [id, {
    ...STORY_MONARI[id], ...kits[id],
    profile: STARTER_PROFILES[id], ability: ABILITY_BY_ID[STARTER_PROFILES[id].ability],
    techniques: kits[id].techniques.map((visual, slot) => {
      const move = MOVE_BY_ID[STARTER_PROFILES[id].techniques[slot]];
      return { ...visual, id: move.id, name: move.name, category: move.category, element: move.element, accuracy: move.accuracy, power: move.power, level: move.level,
        cost: Math.ceil(move.auraCost * (ABILITY_BY_ID[STARTER_PROFILES[id].ability].modifiers.auraCost ?? 1)) };
    }),
  }]),
);
Object.assign(monari, expansionMonari, {uvee}, surveyMonari);
refineRoster(monari);
for (const [id, m] of Object.entries(monari)) { m.stats.aura = reserveOf(id); m.notes = MONARI_WORDS[id] || m.notes; m.ability = abilityWords(m.ability); m.basic = basicWords(m.basic); m.basic.element = m.basic.kind === 'projectile' ? m.basic.element || m.profile.elements[0] : 'Neutral'; for (const t of [...m.techniques, ...(m.reserve || [])]) t.summary = moveWords(t.name, t.summary); }
balanceRoster(monari);
export const objectives = [
  ["Starter Town", "Meet Dr. Ellis in the plaza", "camp"],
  ["Echo Ridge", "Follow the Soul Sprite to the shrine", "shrine"],
  ["Training field", "Meet Renzo at the eastern arena", "arena"],
  ["A new challenger", "Meet Erix at the river crossing", "erix"],
];
export const rootArt = "/v2/assets/";
export const avatar = (id) => rootArt + "hd/bonders/" + id + "/portrait.webp";
export const portrait = (id) => rootArt + "hd/" + id + "/portrait.webp";
