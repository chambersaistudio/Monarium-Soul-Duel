// The four moves a fighter brings to a practice duel. Every move it could ever
// learn is open here, whatever its level, so any animation can be tried. Kept
// apart from the campaign: choosing here never changes a partner's real moves.
import { monari } from './data.js';
import { moveLibrary, defaultLoadout, normalizeLoadout, equippedTechniques } from './loadouts.js';
import { moveTile } from './rpg-views.js';
import { abilitiesOf } from './abilities.js';
import { biggestMoves } from './biggest.js';
import { stagesOf } from './stages.js';
import { glyph } from './chips.js';
import { givesText } from './gives.js';

export const PRACTICE_MOVES_KEY = 'monarium:first-rift:practice-moves';
const ABILITY_KEY = 'monarium:first-rift:practice-abilities';
const readAbilities = storage => { try { const all = JSON.parse(storage.getItem(ABILITY_KEY) || '{}'); return all && typeof all === 'object' && !Array.isArray(all) ? all : {}; } catch { return {}; } };
// Every ability is open in practice, whatever its level or bond.
export const practiceAbility = (id, storage) => { const all = abilitiesOf(monari, id); return all.find(a => a.id === readAbilities(storage)[id]) || all[0]; };
export function setPracticeAbility(id, key, storage) { if (!abilitiesOf(monari, id).some(a => a.id === key)) return; try { storage.setItem(ABILITY_KEY, JSON.stringify({ ...readAbilities(storage), [id]: key })); } catch { /* a blocked store only forgets the choice */ } }
// Pick one of three; the words under them belong to the one that is on.
export function practiceAbilities(id, storage) {
  const now = practiceAbility(id, storage);
  return '<h3 class="part">Ability</h3><div class="ability-pick" role="group" aria-label="Ability">' + abilitiesOf(monari, id).map(a => '<button type="button" data-do="ability-' + a.id + '" aria-pressed="' + (a.id === now.id) + '">' + (a.id === now.id ? glyph('check') : '') + '<span>' + a.name + '</span></button>').join('') + '</div><p class="ability-say">' + now.description + '</p>';
}
const read = storage => { try { const all = JSON.parse((storage.getItem(PRACTICE_MOVES_KEY) || '{}').replaceAll('library-aether-', 'library-cosmic-')); return all && typeof all === 'object' && !Array.isArray(all) ? all : {}; } catch { return {}; } };
const write = (storage, all) => { try { storage.setItem(PRACTICE_MOVES_KEY, JSON.stringify(all)); } catch { /* a full or blocked store only forgets the choice */ } };
// Everything this Monari can do in a battle today.
export const practiceLibrary = id => moveLibrary(id).filter(t => t.available);
export const practiceKnown = id => practiceLibrary(id).map(t => t.id);
export const practiceLoadout = (id, storage) => normalizeLoadout(id, read(storage)[id], 1, practiceKnown(id));
export const practiceTechniques = (id, storage) => equippedTechniques(id, practiceLoadout(id, storage), 1, practiceKnown(id));
export const isDefault = (id, storage) => practiceLoadout(id, storage).join() === defaultLoadout(id).join();
// Puts a move in a slot. A move that already sits in another slot trades places.
export function setPracticeMove(id, slot, key, storage) {
  const next = practiceLoadout(id, storage), at = next.indexOf(key);
  if (!Number.isInteger(slot) || slot < 0 || slot > 3 || !practiceKnown(id).includes(key)) return next;
  if (at >= 0) [next[slot], next[at]] = [next[at], next[slot]]; else next[slot] = key;
  write(storage, { ...read(storage), [id]: next });
  return next;
}
export function resetPracticeMoves(id, storage) { const all = read(storage); delete all[id]; write(storage, all); }

const tile = (t, i, on) => moveTile(t, 'slot-' + i, { badge: i + 1, on: Boolean(on), sign: on ? 'check' : 'swap', say: 'Slot ' + (i + 1) });
// The four slots on the "Ready to fight?" sheet. Tapping one opens the swap screen on it.
export function practiceSlots(id, storage) {
  return '<h3 class="part">Your four moves</h3><div class="mvs">' + practiceTechniques(id, storage).map((t, i) => tile(t, i, false)).join('') + '</div>' + practiceAbilities(id, storage);
}
export function practiceMovesView(id, slot, filter, storage) {
  const m = monari[id], chosen = practiceTechniques(id, storage), library = practiceLibrary(id), own = new Set([...m.techniques, ...(m.reserve || [])].map(t => t.id));
  const elements = [...new Set([...m.profile.elements, ...library.map(t => t.element)])].filter(e => library.some(t => t.element === e)), shown = elements.includes(filter) ? filter : 'All';
  const rows = library.filter(t => shown === 'All' || t.element === shown).sort((a, b) => own.has(b.id) - own.has(a.id) || a.level - b.level || a.name.localeCompare(b.name));
  return '<div class="moves-swap"><div class="slots-side"><div class="mvs four">' + chosen.map((t, i) => tile(t, i, i === slot)).join('') + '</div></div>' +
    '<div class="library-side">' + practiceAbilities(id, storage) + '<h3 class="part">Biggest moves</h3><div class="ability-list">' + biggestMoves(id, [1, ...stagesOf(id).filter(s => s.art).map(s => s.stage)], glyph) + '</div>' + '<h3 class="part">Pick a move for slot ' + (slot + 1) + '</h3><div class="element-filter" role="group" aria-label="Show">' + ['All', ...elements].map(e => '<button type="button" data-do="show-' + e + '" aria-pressed="' + (e === shown) + '">' + e + '</button>').join('') + '</div><div class="swap-list">' +
    rows.map(t => { const at = chosen.findIndex(c => c.id === t.id); return '<div class="swap-one">' + moveTile(t, 'use-' + t.id, { badge: at >= 0 ? at + 1 : '', on: at === slot, set: at >= 0, sign: 'swap', say: at >= 0 ? 'Already in slot ' + (at + 1) : 'Put it in slot ' + (slot + 1) }) + '<small>' + (at >= 0 ? '<b class="in-slot">In slot ' + (at + 1) + '.</b> ' : '') + (t.summary || '') + (givesText(t) ? ' <b class="gives">' + givesText(t) + '.</b>' : '') + '</small></div>'; }).join('') + '</div></div></div>';
}
