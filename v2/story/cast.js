// Everyone who speaks or fights in the story. `sprite` is their folder of art.
export const CAST = Object.freeze({
  ellis: { name: 'Dr. Ellis', sprite: 'warren_ellis', tone: '#e8c46a' }, renzo: { name: 'Renzo', sprite: 'renzo', tone: '#ff6a4d' }, amari: { name: 'Amari', sprite: 'amari', tone: '#b98cff' }, erix: { name: 'Erix', sprite: 'erix', tone: '#cfe2ff' },
  sera: { name: 'Sera', sprite: 'sera', tone: '#ffc35c' }, iris: { name: 'Iris', sprite: 'iris', tone: '#9fd86a' }, niko: { name: 'Niko', sprite: 'niko', tone: '#ff9a52' }, lea: { name: 'Lea', sprite: 'lea', tone: '#c9b0ff' }, order: { name: 'Order operative', sprite: 'obelisk_grunt', tone: '#a48cff' },
  marina: { name: 'Marina Vale', sprite: 'marina', tone: '#4fd0ee', title: 'Pillar of Water' }, cade: { name: 'Cade', sprite: 'cade', tone: '#ff8a3c', title: 'Pillar of Fire' }, zyren: { name: 'Zyren', sprite: 'zyren', tone: '#ffd95a', title: 'Pillar of Thunder' }, taren: { name: 'Taren', sprite: 'taren', tone: '#a9cf72', title: 'Pillar of Terrain' }, vaela: { name: 'Vaela Soren', sprite: 'vaela', tone: '#7be8d2', title: 'Pillar of Wind' },
  amir: { name: 'Amir', sprite: 'amir', tone: '#e6ecf5' }, marcel: { name: 'Marcel', sprite: 'marcel', tone: '#ff5a4a' }, dwayne: { name: 'Dwayne Holloway', sprite: 'dwayne', tone: '#ff2e84', title: 'The Silent Inferno' }, moon: { name: 'Moon', sprite: 'moon', tone: '#dfe4f5' }, lucian: { name: 'Lucian', sprite: 'lucian', tone: '#8fe6ff' }, vaelor: { name: 'Vaelor', sprite: 'vaelor', tone: '#c9cfe0' },
  tamara: { name: 'Tamara', sprite: 'tamara', tone: '#ff9c4a' }, liora: { name: 'Liora', sprite: 'liora', tone: '#e6b8ff' }, match: { name: 'Match', sprite: 'match', tone: '#ff6a2a' },
  light: { name: '{light}', light: true, tone: '#fff2c4' }, voice: { name: '???', shade: true, tone: '#9aa4d0' }, you: { name: 'You', you: true, tone: '#ffe1a0' },
});
// The five Pillars and who fights beside them. Swap a partner here when its own art arrives.
// All four of them come to the story duel, and the last one is the ace (creator, Jan 1). They are only as
// high as the player's level allows, so nobody has all stages yet. After the story they don't hold back:
// bonders.js, `post`. Strongest first: Marina, Cade, Zyren, Vaela, Taren.
// In their story duel everybody starts in the first stage, and evolves in the middle of the fight, so
// the player sees it happen (creator, Jan 1). Later duels start anchored (bonders.js, `post`).
export const PILLARS = Object.freeze({
  taren: { seal: 'terrain', team: ['verdantis', 'noctyst', 'vivix-flora', 'mosslet'] }, marina: { seal: 'water', team: ['celphin', 'tidelet', 'serpentide', 'aquari'] }, vaela: { seal: 'wind', team: ['sylphox', 'zephyroo', 'halotus', 'puffri'] }, cade: { seal: 'fire', team: ['kitserah', 'ignirith', 'lavyke', 'pyrumew'] }, zyren: { seal: 'thunder', team: ['stellison', 'boltling', 'pangnor', 'voltiger'] },
});
