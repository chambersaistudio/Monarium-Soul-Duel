// Who is looking: a player, or somebody who makes the game.
//
// Players start with nothing in the Codex and meet Monari by playing. The makers see all of it.
// Being an admin is set on the account itself, in Clerk (public metadata: { "role": "admin" }),
// where the person signed in can't change it. It only decides what is shown: it opens no admin
// page and no server door, those have their own key.
import { starterIds, ids } from './data.js';
const ADMIN = 'monarium:admin', LAUNCH = 'monarium:launch-view';
const read = key => { try { return localStorage.getItem(key) || ''; } catch { return ''; } };
const write = (key, value) => { try { value ? localStorage.setItem(key, value) : localStorage.removeItem(key); } catch { /* private window */ } };
// Remembered on the device, so an admin without a connection is still one.
let admin = null;
export const isAdmin = () => admin ??= read(ADMIN) === 'yes';
export function setAdmin(on) { admin = Boolean(on); write(ADMIN, on ? 'yes' : ''); }
export const adminAccount = user => user?.publicMetadata?.role === 'admin';
// What a player sees. An admin can switch it on to look at the game the same way.
export const launchView = () => !isAdmin() || read(LAUNCH) === 'on';
export const setLaunchView = on => write(LAUNCH, on ? 'on' : 'off');

// ── Met Monari ──
// Met means: stood in front of you in the story, in a duel or as a wild one. A later stage
// counts once it was fought, or once your own partner got there.
export function meetMonari(save, id, stage = 1) {
  if (!save.seen.includes(id)) save.seen.push(id);
  if (stage > (save.seenStages?.[id] || 1)) (save.seenStages ||= {})[id] = stage;
}
export const hasMet = (save, id, stage = 1, open = 0) => Boolean(save?.seen.includes(id)) && stage <= Math.max(1, open, save.seenStages?.[id] || 1);
export const isHidden = (save, id, stage = 1, open = 0) => launchView() && !hasMet(save, id, stage, open);
// The whole body in black (tools/hd-art/portraits/shapes.py). Its own picture, so the real
// drawing never reaches somebody who hasn't met that Monari.
export const shape = key => '/v2/assets/hd/shapes/' + key + '.webp';
export const cleanStages = (source, seen) => Object.fromEntries(seen.map(id => [id, Math.floor(Number(source?.[id]))]).filter(([, n]) => n === 2 || n === 3));
// Practice: these six are there from the start, and everybody met in any of your games joins them.
export const PRACTICE_FIRST = [...starterIds, 'miko', 'umbrelette', 'uvee'];
export function practicePool(saves) {
  if (!launchView()) return ids;
  const met = new Set(PRACTICE_FIRST); for (const save of saves) for (const id of save?.seen || []) met.add(id);
  return ids.filter(id => met.has(id));
}
