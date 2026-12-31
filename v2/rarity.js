// How rare a Monari is (the creator's ladder, Dec 31): Common, Rare, Super Rare, Ultra Rare and
// Legendary. It says how special it is to meet one, and how much its stats add up to when it is
// fully grown at level 100. How those points are spread is the Monari's own nature and stays.
//
// The rarities come from the design sheets; the creator can change any of them in the Studio
// (/admin/database, tab Rarity). A change reaches every player the next time the game opens,
// and the stats follow by themselves.
import { ART_API } from './art-settings.js';
import { NEW_LINES } from './new-lines.js';
import { fullTotal } from './stat-sheet.js';

// `total`: all stats together. `xp`: the everyday ones learn faster, so they are never a waste of time.
export const TIERS = Object.freeze([
  { name: 'Common', total: 775, xp: 1.3, color: '#5f8f6b' }, { name: 'Rare', total: 810, xp: 1.15, color: '#2f7fd6' }, { name: 'Super Rare', total: 850, xp: 1, color: '#8b46e8' }, { name: 'Ultra Rare', total: 950, xp: 1, color: '#d9820f' }, { name: 'Legendary', total: 1000, xp: 1, color: '#c22f5b' },
]);
export const RARITIES = Object.freeze(TIERS.map(t => t.name));
// Ancient and Mythic on the older sheets are Ultra Rare.
const SHEETS = Object.freeze({ flarepaw: 'Super Rare', droplet: 'Super Rare', sproutodon: 'Super Rare', umbrelette: 'Super Rare', miko: 'Super Rare', uvee: 'Ultra Rare', sparail: 'Rare', budzap: 'Rare', bloomfawn: 'Common', pangnor: 'Rare', duskhare: 'Super Rare', chipcub: 'Rare', glintcub: 'Rare', prismaris: 'Ultra Rare', lavyke: 'Super Rare', pufflet: 'Rare', nimbli: 'Ultra Rare', zapolotl: 'Rare', lambeau: 'Rare', foamlet: 'Rare', voltkit: 'Rare', gemora: 'Super Rare', fernix: 'Rare', wispiki: 'Ultra Rare', shadynt: 'Super Rare', 'vivix-dark': 'Ultra Rare', 'vivix-light': 'Ultra Rare', glacia: 'Ultra Rare', ...Object.fromEntries(Object.entries(NEW_LINES).filter(([, line]) => line.rarity).map(([id, line]) => [id, line.rarity])), pyrumew: 'Ultra Rare' });
let chosen = {}, roster = null; const nature = {};
export const sheetRarity = id => RARITIES.includes(SHEETS[id]) ? SHEETS[id] : 'Rare';
export const rarityOf = id => chosen[id] || sheetRarity(id);
export const tierOf = id => TIERS[RARITIES.indexOf(rarityOf(id))];

// The same nature with more or less behind it, to exactly `total`. HP is left alone, since a saved
// game keeps count of it, and so is Aura: an everyday Monari with a deep tank can use more moves
// than a legend with a small one. Only + − × ÷ and rounding, so every phone gets the same numbers.
const SCALED = ['attack', 'defense', 'specialAttack', 'specialDefense', 'speed'];
export function balanced(id, base, total) {
  const at = k => ({ ...base, ...Object.fromEntries(SCALED.map(key => [key, Math.max(1, Math.round(base[key] * k))])) }); if (fullTotal(id, base) === total) return { ...base };
  let low = .3, high = 2.4; for (let i = 0; i < 24; i++) { const mid = (low + high) / 2; if (fullTotal(id, at(mid)) < total) low = mid; else high = mid; }
  // The last few points, one stat at a time, on the biggest one first: there one more shows least.
  let best = at(low), off = Math.abs(fullTotal(id, best) - total); const order = [...SCALED].sort((a, b) => base[b] - base[a] || (a < b ? -1 : 1));
  for (let round = 0; round < 6 && off; round++) { let next = null; for (const key of order) for (const step of [1, -1]) { const tried = { ...best, [key]: Math.max(1, best[key] + step) }, gap = Math.abs(fullTotal(id, tried) - total); if (gap < off) { off = gap; next = tried; } } if (!next) for (const a of order) for (const b of order) for (const [up, down] of [[1, -1], [1, 1], [-1, -1], [2, -1], [1, -2], [2, -3], [3, -2]]) { if (a === b || !off) continue; const tried = { ...best, [a]: Math.max(1, best[a] + up), [b]: Math.max(1, best[b] + down) }, gap = Math.abs(fullTotal(id, tried) - total); if (gap < off) { off = gap; next = tried; } } if (!next) break; best = next; }
  return best;
}
function settle(ids = Object.keys(roster || {})) { for (const id of ids) roster[id].stats = balanced(id, nature[id], tierOf(id).total); }
// Once, when the roster is put together (data.js).
export function balanceRoster(monari) { roster = monari; for (const id of Object.keys(monari)) nature[id] = { ...monari[id].stats }; settle(); }
// What the creator chose. Anything that isn't a Monari and a rarity is left out.
export function acceptRarities(list) {
  // Two lines are filed under their young forms since 3.27; what he chose for them before still counts.
  const now = { voltigra: 'voltabby', gravarok: 'gravlet' }, rows = (Array.isArray(list) ? list : []).map(row => row && now[row.id] ? { ...row, id: now[row.id] } : row);
  const next = {}; for (const row of rows) if (roster && Object.hasOwn(roster, String(row?.id)) && RARITIES.includes(row.rarity) && row.rarity !== sheetRarity(row.id)) next[row.id] = row.rarity;
  const touched = Object.keys(roster || {}).filter(id => next[id] !== chosen[id]); chosen = next; settle(touched); return touched;
}
// Two phones only play each other with the same rarities (online.js). '' while nothing was changed.
export const rarityMark = () => { const text = Object.keys(chosen).sort().map(id => id + RARITIES.indexOf(chosen[id])).join('.'); if (!text) return ''; let h = 0x811c9dc5; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };

const KEPT = 'monarium:rarities';
export async function loadRarities({ fetcher = globalThis.fetch, timeout = 1800 } = {}) {
  if (!ART_API) return; const stop = new AbortController(), timer = setTimeout(() => stop.abort(), timeout);
  try { const answer = await fetcher(ART_API + '/api/game-art/monari/rarities', { signal: stop.signal, cache: 'no-store', credentials: 'omit' }); if (!answer.ok) throw Error(String(answer.status)); const { rarities } = await answer.json(); acceptRarities(rarities); try { localStorage.setItem(KEPT, JSON.stringify(rarities)); } catch {} }
  catch { try { acceptRarities(JSON.parse(localStorage.getItem(KEPT) || '[]')); } catch {} } finally { clearTimeout(timer); }
}
