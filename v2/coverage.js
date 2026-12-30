// What a Monari can pick up outside its own element. The rule: its body must be able to
// do it, and its nature must make sense of it. Claws can dig and rake with anything
// hard or sharp, fists can carry a charge, wings can carry frost or light, wool holds
// static. Nothing here goes against what a Monari is: Voltkit never breathes fire.
// Each row is [element, shape], in the order they are learned.
import { fromLines } from './new-lines.js';
import { UNIVERSAL_MOVES, MOVE_ELEMENTS } from './move-library.js';
import { TEAM_MOVES, terrainMove } from './support.js';
const SHAPES = ['bolt', 'twins', 'wave', 'claws', 'palm', 'ram', 'feather', 'breath', 'field', 'ward'];
const MOVES = {
  ...fromLines(line => line.coverage || []),
  flarepaw: [['Light', 'bolt'], ['Thunder', 'palm'], ['Wind', 'palm'], ['Stone', 'field']],
  droplet: [['Stone', 'palm'], ['Wind', 'palm'], ['Steel', 'palm'], ['Light', 'bolt']],
  sproutodon: [['Water', 'twins'], ['Stone', 'field'], ['Light', 'bolt'], ['Stone', 'ram']],
  umbrelette: [['Wind', 'claws'], ['Steel', 'claws'], ['Cosmic', 'wave']],
  miko: [['Thunder', 'palm'], ['Steel', 'palm'], ['Fire', 'palm']],
  voltkit: [['Light', 'claws'], ['Stone', 'dig'], ['Wind', 'ram'], ['Steel', 'claws']],
  pangnor: [['Stone', 'dig'], ['Stone', 'ram'], ['Wind', 'ram']],
  pufflet: [['Flora', 'wave'], ['Light', 'bolt'], ['Water', 'twins'], ['Ice', 'breath']],
  uvee: [['Light', 'wave'], ['Dark', 'bolt'], ['Wind', 'wave'], ['Light', 'field']],
  sparail: [['Wind', 'ram'], ['Wind', 'feather'], ['Light', 'ram']],
  budzap: [['Water', 'bolt'], ['Wind', 'twins'], ['Light', 'wave']],
  bloomfawn: [['Light', 'wave'], ['Water', 'twins'], ['Wind', 'wave'], ['Light', 'field']],
  duskhare: [['Stone', 'dig'], ['Wind', 'ram'], ['Cosmic', 'claws'], ['Steel', 'claws']],
  chipcub: [['Stone', 'dig'], ['Flora', 'ram'], ['Steel', 'ram']],
  glintcub: [['Fire', 'claws'], ['Stone', 'dig'], ['Thunder', 'claws'], ['Wind', 'ram']],
  lavyke: [['Stone', 'claws'], ['Dark', 'bite'], ['Wind', 'wave'], ['Stone', 'dig']],
  nimbli: [['Light', 'twins'], ['Dark', 'bolt'], ['Ice', 'wave'], ['Wind', 'field']],
  zapolotl: [['Ice', 'bolt'], ['Light', 'wave'], ['Stone', 'field']],
  lambeau: [['Thunder', 'ram'], ['Wind', 'ram'], ['Ice', 'ram'], ['Stone', 'ram']],
  foamlet: [['Ice', 'feather'], ['Light', 'feather'], ['Thunder', 'twins']],
  gemora: [['Light', 'bolt'], ['Stone', 'dig'], ['Steel', 'twins'], ['Ice', 'twins']],
  fernix: [['Stone', 'palm'], ['Light', 'ram'], ['Steel', 'palm']],
  prismaris: [['Light', 'wave'], ['Ice', 'twins'], ['Steel', 'twins'], ['Light', 'field']],
  wispiki: [['Fire', 'claws'], ['Cosmic', 'twins'], ['Fire', 'wave']],
  shadynt: [['Fire', 'bolt'], ['Wind', 'twins'], ['Cosmic', 'wave']],
  voltigra: [['Light', 'palm'], ['Fire', 'palm'], ['Stone', 'palm'], ['Steel', 'palm']],
  'vivix-dark': [['Cosmic', 'ram'], ['Thunder', 'palm'], ['Cosmic', 'twins'], ['Steel', 'palm']],
  'vivix-light': [['Wind', 'ram'], ['Thunder', 'palm'], ['Cosmic', 'twins'], ['Flora', 'wave']],
  glacia: [['Water', 'wave'], ['Light', 'twins'], ['Wind', 'wave'], ['Water', 'field']],
};
// Support for the team (support.js). Healers and singers get more of it than fighters.
const TEAM = {
  stellison: [['Thunder', 'terrain'], ['Light', 'gift'], ['Neutral', 'rally']],
  bloomfawn: [['Flora', 'terrain'], ['Light', 'gift'], ['Light', 'dawn'], ['Neutral', 'rally']],
  halotus: [['Light', 'gift'], ['Light', 'dawn']], aquari: [['Water', 'terrain'], ['Light', 'gift']], celphin: [['Neutral', 'rally'], ['Light', 'gift']],
  'vivix-light': [['Light', 'terrain'], ['Neutral', 'rally']], 'vivix-flora': [['Flora', 'terrain'], ['Neutral', 'rally']],
  budzap: [['Thunder', 'terrain']], noctyst: [['Dark', 'terrain']], quartzen: [['Stone', 'terrain']], nimbli: [['Cosmic', 'terrain'], ['Light', 'gift']], lunepi: [['Cosmic', 'terrain']], corali: [['Water', 'terrain']],
};
// Everyone with real wings can take to the air.
export const FLIERS = ['sparail', 'lavyke', 'foamlet', 'fernix', 'corali', 'boltling', 'gravarok', 'solynx', 'lunepi', 'aurelle', 'celphin', 'puffri', 'zephyroo'];
// The most a Monari picks up from outside: the team's moves come early, then flight, then the rest.
const MOST = 5;
export const COVERAGE = Object.freeze(Object.fromEntries(Object.entries(MOVES).map(([id, rows]) => { const extra = [...(TEAM[id] || []), ...(FLIERS.includes(id) ? [['Wind', 'fly']] : [])]; return [id, [...extra, ...rows.slice(0, Math.max(0, MOST - extra.length))]]; })));
// Whoever fights with closed fists throws a fist, not an open palm.
export const FISTS = Object.freeze(['miko', 'droplet', 'vivix-dark', 'vivix-light', 'vivix', 'quartzen']);
// Two moves that belong to a body rather than an element.
const BODY = {
  dig: { id: 'burrow-break', name: 'Burrow Break', element: 'Stone', category: 'Physical', power: 27, cost: 25, cooldown: 5.5, clip: 'strike', kind: 'melee', icon: 'paw', motion: 'claws', dig: true, contacts: [.60], duration: 1.25, profile: { range: 'Close', reach: .16, travel: .62, approachSpeed: 1.1 }, push: .05, summary: 'Dives underground, tunnels over, and bursts up right under the target.' },
  bite: { id: 'fang-snap', name: 'Fang Snap', element: 'Dark', category: 'Physical', power: 24, cost: 22, cooldown: 4.5, clip: 'strike', kind: 'melee', icon: 'paw', motion: 'claws', contacts: [.46], duration: 1.0, profile: { range: 'Close', reach: .16, travel: .56 }, effect: { syncDrain: 8 }, summary: 'Rushes in and clamps down with its jaws.' },
};
export const coverageFor = id => (COVERAGE[id] || []).map(([element, shape]) => {
  const own = shape === 'terrain' ? terrainMove(element) : TEAM_MOVES[shape] || BODY[shape]; if (own) return { level: 20, accuracy: 1, available: true, coverage: true, ...own };
  const i = MOVE_ELEMENTS.indexOf(element) * SHAPES.length + SHAPES.indexOf(shape), t = UNIVERSAL_MOVES[i], fist = shape === 'palm' && FISTS.includes(id);
  return { ...t, animationClip: 'move-' + t.motion, coverage: true, ...(fist ? { name: t.name.replace('Palm', 'Fist'), summary: t.summary.replace('palm strike', 'fist') } : {}) };
});
