// What a Monari's seven stats look like to a player, at any level and stage. Only numbers in
// here, no screens, so the rules (rarity.js) and the menus read the same sheet.
import { levelHealth, statAt } from './progression.js';
import { highestStage, ruleFor, statsAt } from './stages.js';
// Seven stats, each out of 200, 1400 all together (creator, Dec 30). The rules work with other
// numbers (Speed 84 is as fast as anyone gets, HP goes to 399), so each stat has its own
// ceiling here, the last number, and is shown as its share of 200.
export const STATS = [['hp', 'HP', 'hp', 400], ['attack', 'Attack', 'physical', 320], ['defense', 'Defense', 'shield', 90], ['specialAttack', 'Sp. Attack', 'special', 320], ['specialDefense', 'Sp. Defense', 'status', 90], ['speed', 'Speed', 'speed', 90], ['aura', 'Aura', 'aura', 150]];
export const STAT_MAX = 200, TOTAL_MAX = STAT_MAX * STATS.length;
export const rated = s => Object.fromEntries(STATS.map(([key, , , top]) => [key, Math.min(STAT_MAX, Math.round((Number(s[key]) || 0) / top * STAT_MAX))]));
export const totalOf = r => STATS.reduce((sum, [key]) => sum + r[key], 0);
export function sheetAt(id, stage, base) { const r = ruleFor(id, stage), s = statsAt(id, stage, base); return { hp: s.hp, attack: Math.round(s.attack * r.power), defense: Math.round(s.defense / r.guard), specialAttack: Math.round(s.specialAttack * r.power), specialDefense: Math.round(s.specialDefense / r.guard), speed: Math.round(s.speed * r.speed), aura: s.aura }; }
// How hard a level makes everything hit, and how far the rest has grown (progression.js).
export const grown = (s, level) => { const hit = 1 + (level - 7) * .022; return { ...s, attack: Math.round(s.attack * hit), specialAttack: Math.round(s.specialAttack * hit), ...Object.fromEntries(['defense', 'specialDefense', 'speed', 'aura'].map(key => [key, statAt(key, s[key], level)])) }; };
export const sheetAtLevel = (id, level, stage, base) => { const s = sheetAt(id, stage, base); return grown({ ...s, hp: levelHealth(s.hp, level) }, level); };
// The number a rarity is about: everything together, fully grown, at level 100.
export const fullTotal = (id, base) => totalOf(rated(sheetAtLevel(id, 100, highestStage(id), base)));
