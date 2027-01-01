// Everyone who speaks or fights in the story. `sprite` is their folder of art.
export const CAST = Object.freeze({
  ellis: { name: 'Dr. Ellis', sprite: 'warren_ellis', tone: '#e8c46a' }, renzo: { name: 'Renzo', sprite: 'renzo', tone: '#ff6a4d' }, amari: { name: 'Amari', sprite: 'amari', tone: '#b98cff' }, erix: { name: 'Erix', sprite: 'erix', tone: '#cfe2ff' },
  sera: { name: 'Sera', sprite: 'sera', tone: '#ffc35c' }, iris: { name: 'Iris', sprite: 'iris', tone: '#9fd86a' }, niko: { name: 'Niko', sprite: 'niko', tone: '#ff9a52' }, lea: { name: 'Lea', sprite: 'lea', tone: '#c9b0ff' }, order: { name: 'Order operative', sprite: 'obelisk_grunt', tone: '#a48cff' },
  marina: { name: 'Marina Vale', sprite: 'marina', tone: '#4fd0ee', title: 'Pillar of Water' }, cade: { name: 'Cade', sprite: 'cade', tone: '#ff8a3c', title: 'Pillar of Fire' }, zyren: { name: 'Zyren', sprite: 'zyren', tone: '#ffd95a', title: 'Pillar of Thunder' }, taren: { name: 'Taren', sprite: 'taren', tone: '#a9cf72', title: 'Pillar of Terrain' }, vaela: { name: 'Vaela Soren', sprite: 'vaela', tone: '#7be8d2', title: 'Pillar of Wind' },
  amir: { name: 'Amir', sprite: 'amir', tone: '#e6ecf5' }, marcel: { name: 'Marcel', sprite: 'marcel', tone: '#ff5a4a' }, dwayne: { name: 'Dwayne Holloway', sprite: 'dwayne', tone: '#ff2e84', title: 'The Silent Inferno' }, moon: { name: 'Moon', sprite: 'moon', tone: '#dfe4f5' }, lucian: { name: 'Lucian', sprite: 'lucian', tone: '#8fe6ff' },
  tamara: { name: 'Tamara', sprite: 'tamara', tone: '#ff9c4a' }, liora: { name: 'Liora', sprite: 'liora', tone: '#e6b8ff' }, match: { name: 'Match', sprite: 'match', tone: '#ff6a2a' },
  light: { name: '{light}', light: true, tone: '#fff2c4' }, voice: { name: '???', shade: true, tone: '#9aa4d0' }, you: { name: 'You', you: true, tone: '#ffe1a0' },
});
// The five Pillars and who fights beside them. Swap a partner here when its own art arrives.
export const PILLARS = Object.freeze({
  taren: { seal: 'terrain', team: [['verdantis', 1], ['noctyst', 1], ['vivix-flora', 1], ['mosslet', 2]] }, marina: { seal: 'water', team: [['celphin', 1], ['tidelet', 2], ['aquari', 2]] }, vaela: { seal: 'wind', team: [['sylphox', 1], ['zephyroo', 2], ['puffri', 2]] }, cade: { seal: 'fire', team: [['kitserah', 1], ['pyrumew', 2], ['lavyke', 2]] }, zyren: { seal: 'thunder', team: [['boltling', 2], ['stellison', 2], ['voltiger', 2]] },
});
