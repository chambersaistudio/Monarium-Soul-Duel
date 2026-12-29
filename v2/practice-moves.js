// The four moves a fighter brings to a practice duel. Every move it could ever
// learn is open here, whatever its level, so any animation can be tried. Kept
// apart from the campaign: choosing here never changes a partner's real moves.
import { monari } from './data.js';
import { moveLibrary, defaultLoadout, normalizeLoadout, equippedTechniques } from './loadouts.js';
import { moveType, typeTag } from './move-type.js';
import { moveBadge } from './move-badge.js';

export const PRACTICE_MOVES_KEY = 'monarium:first-rift:practice-moves';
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

const tile = (m, t, i, on) => '<button type="button" class="slot-tile' + (on ? ' on' : '') + '" data-do="slot-' + i + '"' + (on === null ? '' : ' aria-pressed="' + Boolean(on) + '"') + ' aria-label="Slot ' + (i + 1) + ': ' + t.name + '"><span class="move-slot">' + (i + 1) + '</span><strong>' + t.name + '</strong>' + moveBadge(t) + '</button>';
// The four slots on the "Ready to fight?" sheet. Tapping one opens the swap screen on it.
export function practiceSlots(id, storage) {
  const m = monari[id];
  return '<h3 class="moves-title">Your four moves</h3><p class="slot-hint">Tap one to swap it.</p><div class="slot-grid">' + practiceTechniques(id, storage).map((t, i) => tile(m, t, i, null)).join('') + '</div>';
}
export function practiceMovesView(id, slot, filter, storage) {
  const m = monari[id], chosen = practiceTechniques(id, storage), library = practiceLibrary(id), own = new Set([...m.techniques, ...(m.reserve || [])].map(t => t.id));
  const elements = [...new Set([...m.profile.elements, ...library.map(t => t.element)])].filter(e => library.some(t => t.element === e)), shown = elements.includes(filter) ? filter : 'All';
  const rows = library.filter(t => shown === 'All' || t.element === shown).sort((a, b) => own.has(b.id) - own.has(a.id) || a.level - b.level || a.name.localeCompare(b.name));
  return '<div class="moves-swap"><div class="slots-side"><div class="slot-grid">' + chosen.map((t, i) => tile(m, t, i, i === slot)).join('') + '</div></div>' +
    '<div class="library-side"><p class="slot-hint">Pick a move for slot <b>' + (slot + 1) + '</b>.</p><div class="element-filter" role="group" aria-label="Show">' + ['All', ...elements].map(e => '<button type="button" data-do="show-' + e + '" aria-pressed="' + (e === shown) + '">' + e + '</button>').join('') + '</div><div class="swap-list">' +
    rows.map(t => { const at = chosen.findIndex(c => c.id === t.id); return '<button type="button" class="swap-row' + (at === slot ? ' here' : at >= 0 ? ' used' : '') + '" data-do="use-' + t.id + '"><span class="swap-name"><strong>' + t.name + '</strong>' + (at >= 0 ? '<em>Slot ' + (at + 1) + '</em>' : '') + '</span><span class="swap-tags">' + typeTag(moveType(m, t)) + moveBadge(t) + '</span><small>' + (t.summary || '') + '</small></button>'; }).join('') + '</div></div></div>';
}
