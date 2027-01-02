// Who the player has met and fought: the Battle Records.
import { BONDERS } from './bonders.js';
import { REGIONS } from './regions.js';
import { CAST } from './story/cast.js';
import { BEATS } from './story/chapters.js';
// Everyone who can be fought, by their art folder. `secret` people stay "???" until
// they are met, even in the demo, because just seeing them would spoil the story.
const row = (key, name, map, group, secret = false) => Object.freeze({ key, name, map, group, secret });
export const PEOPLE = Object.freeze([
  row('renzo', 'Renzo', 'town', 'Rivals'), row('amari', 'Amari', 'forest', 'Rivals'), row('erix', 'Erix', 'coast', 'Rivals'),
  row('tamara', 'Tamara', 'town', 'Bonders'), row('caleb', 'Caleb', 'forest', 'Bonders'), row('sera', 'Sera', 'coast', 'Bonders'), row('kai', 'Kai', 'coast', 'Bonders'), row('iris', 'Iris', 'meadow', 'Bonders'), row('windbro', 'Kit Soren', 'meadow', 'Bonders'), row('amir', 'Amir', 'meadow', 'Bonders'), row('liora', 'Liora', 'meadow', 'Bonders'),
  row('niko', 'Niko', 'ridge', 'Bonders'), row('damon', 'Damon', 'ridge', 'Bonders'), row('match', 'Match', 'ridge', 'Bonders'), row('lea', 'Lea', 'fen', 'Bonders'), row('blackhawk', 'Blackhawk', 'fen', 'Bonders'), row('nibbleguy', 'Riven', 'fen', 'Bonders'), row('rayne', 'Rayne', 'fen', 'Bonders'),
  row('taren', 'Taren', 'forest', 'Pillars'), row('marina', 'Marina Vale', 'coast', 'Pillars'), row('vaela', 'Vaela Soren', 'meadow', 'Pillars'), row('cade', 'Cade', 'ridge', 'Pillars'), row('zyren', 'Zyren', 'fen', 'Pillars'),
  row('obelisk_grunt', 'Obelisk Order', 'forest', 'Bonders'), row('marcel', 'Marcel', 'ridge', 'Bonders', true), row('dwayne', 'Dwayne Holloway', 'fen', 'Rivals', true), row('moon', 'Moon', 'fen', 'Bonders', true), row('lucian', 'Lucian', 'verge', 'Rivals', true), row('vaelor', 'Vaelor', 'crown', 'Rivals', true),
]);
export const personOf = key => PEOPLE.find(p => p.key === key) || null;
const n = v => Number.isFinite(Number(v)) ? Math.max(0, Math.min(9999, Math.floor(Number(v)))) : 0;
export const recordOf = (save, key) => ({ won: 0, lost: 0, levels: {}, ...(save?.records?.[key] || {}) });
// Which person a finished duel was against, or null for a wild Monari.
export function opponentKey(duel) {
  const e = duel.encounterRecord || {};
  const key = e.trainerId ? BONDERS[e.trainerId]?.sprite : e.story ? e.sprite : null;
  return key || ({ renzo: 'renzo', amari: 'amari', erix: 'erix', grunt: 'obelisk_grunt', trainer: 'sera' })[duel.kind] || null;
}
export function writeRecord(save, duel, won) {
  const key = opponentKey(duel); if (!personOf(key)) return;
  const e = duel.encounterRecord || {}, level = Math.max(1, ...[...(e.team || []).map(t => t.level), e.level, duel.e?.level].map(n)), r = recordOf(save, key), at = r.levels[level] || [0, 0];
  (save.records ||= {})[key] = { won: r.won + (won ? 1 : 0), lost: r.lost + (won ? 0 : 1), levels: { ...r.levels, [level]: [at[0] + (won ? 1 : 0), at[1] + (won ? 0 : 1)] } };
  meet(save, key);
}
export function meet(save, key) { if (personOf(key) && !(save.met ||= []).includes(key)) save.met.push(key); }
// Met by talking, by fighting, or in a part of the story that is already behind the player.
export function metPeople(save) {
  const met = new Set(save?.met || []); if (!save) return met;
  for (const p of PEOPLE) { const r = recordOf(save, p.key); if (r.won + r.lost) met.add(p.key); }
  const at = save.story?.at || 0; BEATS.forEach((b, i) => { if (i < at || i === at && save.story.step > 0) for (const [who] of b.cast || []) if (CAST[who]?.sprite) met.add(CAST[who].sprite); });
  return met;
}
// Saves from before the records only knew how often somebody had been beaten.
export function migrateRecords(source) {
  const out = {};
  for (const { key } of PEOPLE) {
    const old = source.records?.[key];
    if (old && typeof old === 'object') { out[key] = { won: n(old.won), lost: n(old.lost), levels: Object.fromEntries(Object.entries(old.levels || {}).filter(([l, v]) => n(l) > 0 && Array.isArray(v)).map(([l, v]) => [n(l), [n(v[0]), n(v[1])]])) }; continue; }
    if (source.records) continue;
    const ids = Object.entries(BONDERS).filter(([, b]) => b.sprite === key).map(([id]) => id);
    const won = key === 'amari' ? n(source.amariWins) : key === 'erix' ? n(source.erixWins) : ids.reduce((sum, id) => sum + n(source.bonderWins?.[id] ?? (id === 'sera' ? source.trainerWins : 0)), 0) + (key === 'renzo' && source.renzoDone ? 1 : 0) + (key === 'obelisk_grunt' && source.rescued ? 1 : 0);
    if (won) out[key] = { won, lost: 0, levels: {} };
  }
  return out;
}
export const migrateMet = source => Array.isArray(source.met) ? [...new Set(source.met.filter(personOf))] : [];
// The team somebody brings next time.
export const placeOf = person => REGIONS[person.map]?.name || '';
