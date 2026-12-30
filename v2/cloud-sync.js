// Games in the cloud: which way each slot has to go. No screen and no network here, so the
// rules can be tested. The one promise: nobody loses a game without having been asked.
//
// Every slot remembers what it last agreed on with the account: whose it is, the cloud's
// revision, and a fingerprint of the game at that moment.
import { SAVE_KEY, migrateCampaign } from './campaign.js';
import { SLOTS, eraseSlot, readSlot, slotMeta, slotStorage } from './saves.js';
const markKey = slot => SAVE_KEY + ':cloud:' + slot;
// The same game gives the same fingerprint, whatever order its fields are in.
const steady = v => Array.isArray(v) ? '[' + v.map(steady).join() + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + steady(v[k])).join() + '}' : JSON.stringify(v ?? null);
export function fingerprint(save) { const text = steady(save); let a = 0x811c9dc5, b = 5381; for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = Math.imul(b, 33) ^ c; } return (a >>> 0).toString(36) + (b >>> 0).toString(36) + text.length.toString(36); }
export function readMark(storage, slot) { try { const m = JSON.parse(storage.getItem(markKey(slot))); return m?.player && m.rev > 0 ? m : null; } catch { return null; } }
export const setMark = (storage, slot, player, rev, save) => storage.setItem(markKey(slot), JSON.stringify({ player, rev, print: fingerprint(save) }));
export const clearMark = (storage, slot) => storage.removeItem(markKey(slot));
// What to do with one slot: '', 'upload', 'download', 'link' (they are the same already),
// 'replace' (what is here is safe in somebody else's account), or 'ask'.
export function plan({ player, local, cloud, mark }) {
  const other = mark && mark.player !== player, synced = Boolean(local && mark && mark.print === fingerprint(local));
  if (!local) return cloud ? 'download' : '';
  if (other) return synced ? 'replace' : 'ask';
  if (!cloud) return 'upload';
  if (!mark) return 'ask';
  const newer = cloud.rev !== mark.rev;
  return synced ? newer ? 'download' : '' : newer ? 'ask' : 'upload';
}
// Puts a cloud game into a slot. It has to be a real Monarium save, or nothing changes.
export function place(storage, slot, player, { rev, data, played = 0, at = Date.now() }) {
  const save = migrateCampaign(structuredClone(data)); if (!save?.starter) throw Error('This cloud save can’t be read.');
  const text = JSON.stringify(save), room = slotStorage(storage, slot), old = room.getItem(SAVE_KEY); if (old) room.setItem(SAVE_KEY + ':backup', old);
  room.setItem(SAVE_KEY, text); storage.setItem(SAVE_KEY + ':slot' + slot + ':meta', JSON.stringify({ at, played })); setMark(storage, slot, player, rev, readSlot(storage, slot)); return save;
}
export function createSync({ storage, api, player, onChange = () => {}, playing = () => false }) {
  let busy = null; const waiting = new Map();
  // A game without a first partner has nothing in it yet.
  const local = slot => { const save = readSlot(storage, slot); return save?.starter ? save : null; }, mark = slot => readMark(storage, slot);
  async function upload(slot, base) {
    const save = local(slot); if (!save?.starter) return 'none';
    const answer = await api('PUT', '/me/saves/' + slot, { base, data: save, played: slotMeta(storage, slot).played });
    if (answer.status === 409) return 'conflict'; if (!answer.ok) throw Error(answer.body?.error || 'The game could not be saved online.');
    setMark(storage, slot, player, answer.body.rev, save); return 'saved';
  }
  async function download(slot) { const answer = await api('GET', '/me/saves/' + slot); if (!answer.ok) throw Error(answer.body?.error || 'The game could not be loaded.'); return answer.body; }
  // Looks at all four slots. Gives back the ones only the player can decide about.
  async function run() {
    const answer = await api('GET', '/me'); if (!answer.ok) throw Error(answer.body?.error || 'The account could not be reached.');
    const questions = [], cloud = new Map(answer.body.saves.map(s => [s.slot, s]));
    for (let slot = 1; slot <= SLOTS; slot++) {
      let step = plan({ player, local: local(slot), cloud: cloud.get(slot), mark: mark(slot) });
      // Never swap a game under somebody who is in the middle of it.
      if ((step === 'download' || step === 'replace') && playing(slot)) step = 'ask';
      if (step === 'upload') { if (await upload(slot, cloud.get(slot)?.rev ?? 0) === 'conflict') questions.push(await question(slot)); }
      else if (step === 'download') { place(storage, slot, player, await download(slot)); onChange(slot); }
      else if (step === 'replace') { eraseSlot(storage, slot); clearMark(storage, slot); if (cloud.has(slot)) place(storage, slot, player, await download(slot)); onChange(slot); }
      else if (step === 'ask') { const q = await question(slot, cloud.has(slot)); if (q) questions.push(q); }
    }
    return { name: answer.body.name, questions };
  }
  async function question(slot, there = true) {
    const here = local(slot), away = there ? await download(slot) : null; if (!here) return null;
    if (away && fingerprint(migrateCampaign(structuredClone(away.data))) === fingerprint(here)) { setMark(storage, slot, player, away.rev, here); return null; }
    return { slot, here, away, meta: slotMeta(storage, slot) };
  }
  const only = job => busy = (busy || Promise.resolve()).catch(() => {}).then(job);
  return {
    sync: () => only(run).then(r => ({ ...r, questions: r.questions.filter(Boolean) })),
    // Keep the game on this device, or the one in the account. The other one stays as a backup.
    choose: (q, keepHere) => only(async () => { if (keepHere) { const m = await upload(q.slot, q.away?.rev ?? 0); if (m === 'conflict') throw Error('This game changed again on another device. Try once more.'); } else if (q.away) { place(storage, q.slot, player, q.away); onChange(q.slot); } else { eraseSlot(storage, q.slot); clearMark(storage, q.slot); onChange(q.slot); } }),
    // After the game saved itself. 'conflict' means another device has been playing this one.
    push: slot => only(async () => { const save = local(slot), m = mark(slot); if (!save?.starter || m?.player === player && m.print === fingerprint(save)) return 'none'; if (m && m.player !== player) return 'conflict'; return upload(slot, m?.rev ?? 0); }),
    erase: slot => only(async () => { const m = mark(slot); clearMark(storage, slot); if (m?.player === player) await api('DELETE', '/me/saves/' + slot + '?rev=' + m.rev); }),
    // Everything here is also in the account, so it can leave this device.
    safe: () => Array.from({ length: SLOTS }, (_, i) => i + 1).every(slot => { const save = local(slot), m = mark(slot); return !save?.starter || m?.player === player && m.print === fingerprint(save); }),
    leave: () => { for (let slot = 1; slot <= SLOTS; slot++) if (mark(slot)?.player === player) { eraseSlot(storage, slot); clearMark(storage, slot); } },
  };
}
