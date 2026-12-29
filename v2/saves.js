// Save slots. Each slot is a complete game of its own: starter, team, story, map.
//
// Slot 1 keeps the key the game has always used, so a game started before slots
// existed simply is slot 1. The save itself knows nothing about slots: campaign.js
// reads and writes through slotStorage(), which points it at the right place.
import { SAVE_KEY, readCampaign } from './campaign.js';
export const SLOTS = 4;
const LAST = SAVE_KEY + ':slot', slotKey = (key, slot) => slot === 1 ? key : key.replace(SAVE_KEY, SAVE_KEY + ':slot' + slot);
const metaKey = slot => SAVE_KEY + ':slot' + slot + ':meta';
const valid = slot => Number.isInteger(slot) && slot >= 1 && slot <= SLOTS;
export const slotStorage = (storage, slot) => ({ getItem: key => storage.getItem(slotKey(key, slot)), setItem: (key, value) => storage.setItem(slotKey(key, slot), value) });
export function readSlot(storage, slot) { try { return valid(slot) ? readCampaign(slotStorage(storage, slot)) : null; } catch { return null; } }
export function slotMeta(storage, slot) {
  try { const m = JSON.parse(storage.getItem(metaKey(slot))) || {}; return { at: Number(m.at) || 0, played: Math.max(0, Number(m.played) || 0) }; } catch { return { at: 0, played: 0 }; }
}
// When it was last saved and for how long it has been played, in seconds.
export function touchSlot(storage, slot, seconds = 0, now = Date.now()) {
  const m = slotMeta(storage, slot), next = { at: now, played: Math.round(m.played + Math.max(0, seconds)) };
  storage.setItem(metaKey(slot), JSON.stringify(next)); return next;
}
export function lastSlot(storage) {
  let last = 1; try { last = Number(storage.getItem(LAST)) || 1; } catch {}
  if (valid(last) && readSlot(storage, last)) return last;
  for (let n = 1; n <= SLOTS; n++) if (readSlot(storage, n)) return n;
  return 1;
}
export function rememberSlot(storage, slot) { try { storage.setItem(LAST, String(slot)); } catch {} }
export const listSlots = storage => Array.from({ length: SLOTS }, (_, i) => ({ slot: i + 1, save: readSlot(storage, i + 1), ...slotMeta(storage, i + 1) }));
export const anySave = storage => listSlots(storage).some(s => s.save);
export function eraseSlot(storage, slot) { if (!valid(slot)) return; for (const key of [SAVE_KEY, SAVE_KEY + ':backup']) storage.removeItem(slotKey(key, slot)); storage.removeItem(metaKey(slot)); }
// Puts a copy of one game into another slot. Both can be played on from there.
export function copySlot(storage, from, to, save) {
  if (!valid(from) || !valid(to) || from === to || !save) return false;
  const place = slotStorage(storage, to), text = JSON.stringify(save);
  place.setItem(SAVE_KEY + ':backup', text); place.setItem(SAVE_KEY, text);
  storage.setItem(metaKey(to), JSON.stringify({ ...slotMeta(storage, from), at: Date.now() })); return true;
}
export function playedText(seconds) { const m = Math.floor(seconds / 60), h = Math.floor(m / 60); return h ? h + ' h ' + (m % 60) + ' min' : m ? m + ' min' : 'Just started'; }
export function savedText(at, now = Date.now()) {
  if (!at) return ''; const mins = Math.floor((now - at) / 60000);
  if (mins < 1) return 'Saved just now'; if (mins < 60) return 'Saved ' + mins + ' min ago';
  const day = new Date(at), today = new Date(now), time = day.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  return day.toDateString() === today.toDateString() ? 'Saved today, ' + time : 'Saved ' + day.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ', ' + time;
}
