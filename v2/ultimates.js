// The last lesson (the creator's idea, Dec 31): at level 90 every Monari learns the biggest
// move of the element it is made of. It costs most of the Aura it has, it takes its time, and
// everybody can see it coming: a guard, or a step at the right moment, is still an answer.
export const ULTIMATE_LEVEL = 90;
const big = (id, name, element, grand, summary, rest = {}) => ({ id: "ultimate-" + id, name, element, category: "Special", power: 60, cost: 58, cooldown: 22, level: ULTIMATE_LEVEL, late: ULTIMATE_LEVEL, accuracy: 1, available: true, ultimate: true, patient: true, clip: "cast", kind: "area", icon: "burst", motion: "field", grand, grandScale: .95, contacts: [.40], duration: 1.9, profile: { range: "Area", travel: 0 }, summary, ...rest });
export const ULTIMATES = Object.freeze(Object.fromEntries([
  big("fire", "World Furnace", "Fire", "furnace", "Three pillars of fire, one after another, all the way up to the clouds. Burns.", { icon: "fire", effect: { condition: "burn", duration: 4 } }),
  big("water", "The Whole Ocean", "Water", "deluge", "The sea stands up, and then it lies down again on the target. Soaks.", { icon: "water", effect: { condition: "slow", duration: 5 } }),
  big("flora", "World Tree", "Flora", "worldtree", "A tree as old as the world, and it only needs a second to grow.", { icon: "leaf" }),
  big("wind", "Sky Without End", "Wind", "skybreak", "Three tornadoes become one, and nothing stays on the ground.", { icon: "step", push: .08 }),
  big("thunder", "Thunder Court", "Thunder", "court", "Clouds first. Then every bolt in them, in the same place. Stuns.", { icon: "bolt", effect: { condition: "stun", duration: .6 } }),
  big("stone", "Birth of a Mountain", "Stone", "mountain", "There was a floor here a moment ago. Now there’s a mountain.", { category: "Physical", icon: "shield" }),
  big("steel", "Ten Thousand Swords", "Steel", "armory", "Every sword that was ever lost comes back at once. Leaves a Cut.", { category: "Physical", icon: "swords", effect: { condition: "cut", duration: 6 } }),
  big("light", "First Morning", "Light", "firstlight", "The very first sunrise, one more time, on one spot.", { effect: { syncDrain: 10 } }),
  big("dark", "Longest Night", "Dark", "longnight", "The lights go out. Two eyes open, very high up, and then the hands come down.", { effect: { auraDrain: 12 } }),
  big("cosmic", "Cosmic Meteor Shower", "Cosmic", "meteors", "Look up. Nine meteors, straight from space, and every one of them knows where you are.", { contacts: [.34, .44, .54, .60], duration: 2.3 }),
  big("ice", "Age of Ice", "Ice", "iceage", "A whole winter, in one second. Slows.", { icon: "water", effect: { condition: "slow", duration: 5 } }),
  big("neutral", "Soul of the World", "Neutral", "soulquake", "No element at all. Only Aura, and all of it."),
].map(t => [t.element, t])));
// Luminox's stones are its biggest move, so it doesn't get another one.
const WITHOUT = new Set(["luminox"]);
// Lavyke’s line has its own, at any size: it flies up and breathes until the whole floor is lava.
// It takes every bit of Aura there is (`allIn`), and it goes on for almost three seconds: one Aura
// Step gets out of one moment of it, and a guard has to hold for all the rest.
const SEA = Array.from({ length: 11 }, (_, n) => +(.228 + n * .0545).toFixed(3));
const OWN = Object.freeze({
  lavyke: big("sea-of-lava", "Sea of Lava", "Fire", "", "It flies up and breathes out, and it doesn’t stop until there’s no floor anymore, only lava. Takes all of its Aura. Burns.", { icon: "fire", grand: undefined, sea: true, allIn: true, power: 104, cost: 60, cooldown: 30, contacts: SEA, duration: 4.6, soar: .60, profile: { range: "Area", travel: 0, armor: 3, armorStart: 0, armorEnd: .9 }, effect: { condition: "burn", duration: 5 } }),
});
export const OWN_ULTIMATES = OWN;
// A few are known for their second element more than for their first.
const KNOWN_FOR = { glacia: "Ice", noctyst: "Dark", pangnor: "Thunder", sparail: "Thunder" };
export const ultimateFor = (id, elements) => WITHOUT.has(id) ? null : OWN[id] || ULTIMATES[KNOWN_FOR[id] || elements[0]] || ULTIMATES.Neutral;
