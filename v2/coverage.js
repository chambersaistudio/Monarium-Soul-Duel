// What a Monari can pick up outside its own element. The rule: its body must be able to
// do it, and its nature must make sense of it. Claws can dig and rake with anything
// hard or sharp, fists can carry a charge, wings can carry frost or light, wool holds
// static. Nothing here goes against what a Monari is: Sparkit never breathes fire.
// Each row is [element, shape], in the order they are learned.
import { fromLines } from './new-lines.js';
import { UNIVERSAL_MOVES, MOVE_ELEMENTS } from './move-library.js';
import { TEAM_MOVES, terrainMove } from './support.js';
import { STATUS_FOR, STATUS_MOVES } from './status-moves.js';
const SHAPES = ['bolt', 'twins', 'wave', 'claws', 'palm', 'ram', 'feather', 'breath', 'field', 'ward'];
// The big shows of Flora (Dec 30): vines out of the floor, and whirlwinds of blossoms and leaves.
const SHOW = { sproutodon: [['Flora', 'vines'], ['Flora', 'leafgale']], budzap: [['Flora', 'petalgale'], ['Flora', 'blossoms']], bloomfawn: [['Flora', 'blossoms']], 'vivix-flora': [['Flora', 'blossoms'], ['Flora', 'vines']],
  fernix: [['Flora', 'leafgale'], ['Flora', 'vines']], mosslet: [['Flora', 'vines'], ['Flora', 'leafgale']], halotus: [['Wind', 'petalwind']], corali: [], pufflet: [] };
const MOVES = {
  ...fromLines(line => line.coverage || []),
  flarepaw: [['Light', 'bolt'], ['Thunder', 'palm'], ['Wind', 'palm'], ['Stone', 'field']],
  droplet: [['Stone', 'palm'], ['Wind', 'palm'], ['Steel', 'palm'], ['Light', 'bolt']],
  sproutodon: [['Water', 'twins'], ['Stone', 'field'], ['Light', 'bolt'], ['Stone', 'ram']],
  umbrelette: [['Wind', 'claws'], ['Steel', 'claws']],
  miko: [['Thunder', 'palm'], ['Steel', 'palm'], ['Fire', 'palm']],
  voltkit: [['Light', 'claws'], ['Stone', 'dig'], ['Wind', 'ram'], ['Steel', 'claws']],
  pangnor: [['Stone', 'dig'], ['Stone', 'ram'], ['Wind', 'ram']],
  pufflet: [['Flora', 'wave'], ['Light', 'bolt'], ['Water', 'twins'], ['Ice', 'breath']],
  uvee: [],
  sparail: [['Wind', 'ram'], ['Wind', 'feather'], ['Light', 'ram']],
  budzap: [['Water', 'bolt'], ['Wind', 'twins'], ['Light', 'wave']],
  bloomfawn: [['Light', 'wave'], ['Water', 'twins'], ['Wind', 'wave'], ['Light', 'field']],
  duskhare: [['Stone', 'dig'], ['Wind', 'ram'], ['Cosmic', 'claws'], ['Steel', 'claws']],
  chipcub: [['Stone', 'dig'], ['Flora', 'ram'], ['Steel', 'ram']],
  glintcub: [['Fire', 'claws'], ['Stone', 'dig'], ['Thunder', 'claws'], ['Wind', 'ram']],
  lavyke: [['Stone', 'twins'], ['Dark', 'breath'], ['Wind', 'wave'], ['Stone', 'field']],
  nimbli: [['Light', 'twins'], ['Dark', 'bolt'], ['Ice', 'wave'], ['Wind', 'field']],
  zapolotl: [['Ice', 'bolt'], ['Light', 'wave'], ['Stone', 'field']],
  lambeau: [['Thunder', 'ram'], ['Wind', 'ram'], ['Ice', 'ram'], ['Stone', 'ram']],
  foamlet: [['Ice', 'feather'], ['Light', 'feather'], ['Thunder', 'twins']],
  gemora: [['Light', 'bolt'], ['Stone', 'dig'], ['Steel', 'twins'], ['Ice', 'twins']],
  fernix: [['Stone', 'palm'], ['Light', 'ram'], ['Steel', 'palm']],
  prismaris: [['Light', 'wave'], ['Ice', 'twins'], ['Steel', 'twins'], ['Light', 'field']],
  wispiki: [['Fire', 'claws'], ['Cosmic', 'twins'], ['Fire', 'wave']],
  shadynt: [['Fire', 'bolt'], ['Wind', 'twins'], ['Cosmic', 'wave']],
  'vivix-dark': [['Cosmic', 'ram'], ['Thunder', 'palm'], ['Cosmic', 'twins'], ['Steel', 'palm']],
  'vivix-light': [['Wind', 'ram'], ['Thunder', 'palm'], ['Cosmic', 'twins'], ['Flora', 'wave']],
  glacia: [['Water', 'wave'], ['Light', 'twins'], ['Wind', 'wave'], ['Water', 'field']],
};
// Support for the team (support.js). Healers and singers get more of it than fighters.
const TEAM = {
  stellison: [['Thunder', 'terrain'], ['Light', 'gift'], ['Neutral', 'rally']],
  bloomfawn: [['Flora', 'terrain'], ['Light', 'gift'], ['Light', 'dawn'], ['Neutral', 'rally']],
  halotus: [['Light', 'gift'], ['Light', 'dawn']], aquari: [['Water', 'terrain'], ['Light', 'gift']], celphin: [['Neutral', 'rally'], ['Light', 'gift']],
  'vivix-light': [['Light', 'terrain'], ['Neutral', 'rally']], 'vivix-flora': [['Flora', 'terrain'], ['Light', 'gift'], ['Neutral', 'rally']],
  budzap: [['Thunder', 'terrain']], noctyst: [['Dark', 'terrain']], quartzen: [['Stone', 'terrain']], nimbli: [['Cosmic', 'terrain'], ['Light', 'gift']], lunepi: [['Cosmic', 'terrain']], corali: [['Water', 'terrain']],
};
// Everyone with real wings can take to the air.
export const FLIERS = ['sparail', 'lavyke', 'foamlet', 'fernix', 'corali', 'boltling', 'gravlet', 'solynx', 'lunepi', 'aurelle', 'celphin', 'puffri', 'zephyroo', 'cindralis', 'lunaire', 'joltling', 'spinlet', 'duskle', 'boltit', 'mistowl', 'lunaraft', 'umbrelette', 'verdantis'];
// Whoever only grows wings later can only fly later.
const WINGS_AT = { spinlet: 3, mistowl: 2, umbrelette: 3 };
// The most a Monari picks up from outside: the team's moves come early, then flight, then the rest.
const MOST = 5;
export const COVERAGE = Object.freeze(Object.fromEntries(Object.entries(MOVES).map(([id, more]) => { const rows = [...(SHOW[id] || []), ...more]; const extra = [...(STATUS_FOR[id] || []).map(key => [STATUS_MOVES[key].element, key]), ...(TEAM[id] || []), ...(FLIERS.includes(id) ? [['Wind', 'fly']] : [])]; return [id, [...extra, ...rows.slice(0, Math.max(0, MOST - extra.length))]]; })));
// Whoever fights with closed fists throws a fist, not an open palm.
export const FISTS = Object.freeze(['miko', 'droplet', 'vivix-dark', 'vivix-light', 'vivix', 'quartzen']);
// Two moves that belong to a body rather than an element.
const BODY = {
  dig: { id: 'burrow-break', name: 'Burrow Break', element: 'Stone', category: 'Physical', power: 27, cost: 25, cooldown: 5.5, clip: 'strike', kind: 'melee', icon: 'paw', motion: 'claws', dig: true, contacts: [.60], duration: 1.25, profile: { range: 'Close', reach: .16, travel: .62, approachSpeed: 1.1 }, push: .05, summary: 'Dives underground, tunnels over, and bursts up right under the opponent.' },
  vines: { id: 'bramble-riot', name: 'Bramble Riot', element: 'Flora', category: 'Special', power: 31, cost: 27, cooldown: 7.5, clip: 'cast', kind: 'area', icon: 'leaf', motion: 'field', grand: 'vines', contacts: [.58], duration: 1.5, profile: { range: 'Area', travel: 0 }, effect: { condition: 'slow', duration: 3 }, summary: 'Thorny vines as thick as a leg burst out of the floor and whip in every direction. Slows.' },
  blossoms: { id: 'blossom-tornado', name: 'Blossom Tornado', element: 'Flora', category: 'Special', power: 34, cost: 29, cooldown: 8.5, clip: 'cast', kind: 'area', icon: 'leaf', motion: 'field', grand: 'petals', contacts: [.58], duration: 1.55, profile: { range: 'Area', travel: 0 }, summary: 'A tornado of petals comes up under the opponent. It’s beautiful, and every petal is sharp.' },
  petalgale: { id: 'petal-gale', name: 'Petal Gale', element: 'Flora', category: 'Special', power: 27, cost: 24, cooldown: 5.5, clip: 'cast', kind: 'projectile', icon: 'leaf', motion: 'bolt', blast: 'petals', shots: [.46], duration: 1.2, push: .06, profile: { range: 'Long', travel: 0 }, summary: 'Blasts a whirlwind of blossoms straight across the arena. Pushes back.' },
  leafgale: { id: 'leaf-cyclone', name: 'Leaf Cyclone', element: 'Flora', category: 'Special', power: 28, cost: 25, cooldown: 5.8, clip: 'cast', kind: 'projectile', icon: 'leaf', motion: 'bolt', blast: 'leaves', shots: [.46], duration: 1.2, push: .06, profile: { range: 'Long', travel: 0 }, summary: 'Lets go of a spinning storm of leaves with razor edges. Pushes back.' },
  petalwind: { id: 'lotus-gale', name: 'Lotus Gale', element: 'Wind', category: 'Special', power: 27, cost: 24, cooldown: 5.5, clip: 'cast', kind: 'projectile', icon: 'leaf', motion: 'bolt', blast: 'petals', shots: [.46], duration: 1.2, push: .06, profile: { range: 'Long', travel: 0 }, summary: 'A warm wind full of lotus petals. It smells lovely and it hits hard.' },
  bite: { id: 'fang-snap', name: 'Fang Snap', element: 'Dark', category: 'Physical', power: 24, cost: 22, cooldown: 4.5, clip: 'strike', kind: 'melee', icon: 'paw', motion: 'claws', contacts: [.46], duration: 1.0, profile: { range: 'Close', reach: .16, travel: .56 }, effect: { syncDrain: 8 }, summary: 'Rushes in and clamps down with its jaws.' },
};
export const coverageFor = id => (COVERAGE[id] || []).map(([element, shape]) => {
  const own = shape === 'terrain' ? terrainMove(element) : STATUS_MOVES[shape] || TEAM_MOVES[shape] || BODY[shape]; if (own) return { level: 20, accuracy: 1, available: true, coverage: true, ...own, ...(own.flight && WINGS_AT[id] ? { needs: WINGS_AT[id] } : {}) };
  const i = MOVE_ELEMENTS.indexOf(element) * SHAPES.length + SHAPES.indexOf(shape), t = UNIVERSAL_MOVES[i], fist = shape === 'palm' && FISTS.includes(id);
  return { ...t, animationClip: 'move-' + t.motion, coverage: true, ...(fist ? { name: t.name.replace('Palm', 'Fist'), summary: t.summary.replace('palm strike', 'fist') } : {}) };
});
