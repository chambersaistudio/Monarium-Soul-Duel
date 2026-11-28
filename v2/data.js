import { STORY_MONARI, renzoCounterPick } from "../src/data/storyMonari.ts";

export const ids = Object.keys(STORY_MONARI);
export const rivalPick = renzoCounterPick;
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
    notes:
      "Sproutodon plants its feet to direct roots under the field. Read an incoming attack and let its guard do the work.",
    affinity: "Sturdy guard",
    recovery: 1.04,
  },
};
export const monari = Object.fromEntries(
  ids.map((id) => [id, { ...STORY_MONARI[id], ...kits[id] }]),
);
export const objectives = [
  ["Starter Town", "Meet Dr. Ellis in the plaza", "camp"],
  ["Echo Ridge", "Follow the Soul Sprite to the shrine", "shrine"],
  ["Training field", "Meet Renzo at the eastern arena", "arena"],
  ["Trail cleared", "Return to town or challenge Renzo again", "arena"],
];
export const rootArt = "/v2/assets/";
export const avatar = (id) => rootArt + "hd/bonders/" + id + "/portrait.webp";
export const portrait = (id) => rootArt + "hd/" + id + "/portrait.webp";
