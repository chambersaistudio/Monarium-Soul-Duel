// The Chambers AI Studio account. One sign-in for every game; the sign-in window itself,
// passwords and Google belong to Clerk and never pass through the game. Without a key
// (VITE_CLERK_PUBLISHABLE_KEY) all of this is switched off and nothing is loaded.
import { ART_API } from './art-settings.js';
import { adminAccount, setAdmin } from './viewer.js';
import { createSync } from './cloud-sync.js';
import { closeDoor, doorOpen, doorWanted, openDoor, showDoor } from './account-door.js';
const KEY = (import.meta.env?.VITE_CLERK_PUBLISHABLE_KEY || '').trim();
const host = (() => { try { const h = atob(/^pk_(?:test|live)_(.+)$/.exec(KEY)[1]).replace(/\$$/, ''); return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(h) ? h : ''; } catch { return ''; } })();
export const accountsOn = Boolean(host && ART_API);
// off, loading, out (signed out), in, error (could not be reached; guests play on)
export const account = { state: accountsOn ? 'loading' : 'off', id: '', name: '', cloud: '', questions: [], sync: null };
let clerk = null, changed = () => {}, storage = null, ready = null;
const tell = () => { try { changed(account); } catch (error) { console.error(error); } };
const LOOK = { variables: { colorPrimary: '#8b5cf6', colorPrimaryForeground: '#ffffff', colorBackground: '#1b1442', colorForeground: '#ffffff', colorMutedForeground: '#c9c1ee', colorInput: '#2a2060', colorInputForeground: '#ffffff', colorNeutral: '#ffffff', borderRadius: '14px', fontSize: '16px' }, elements: { alertText: { overflowWrap: 'anywhere' }, rootBox: { width: '100%' }, cardBox: { width: '100%', boxShadow: 'none', border: '0' } } };
// Clerk comes in two files since its version 6: who is signed in, and the windows for it.
// Its server refuses sign-ups from the version before.
const load = (path, key) => new Promise((done, fail) => { const s = document.createElement('script'); s.src = 'https://' + host + '/npm/@clerk/' + path; s.async = true; s.crossOrigin = 'anonymous'; if (key) s.dataset.clerkPublishableKey = key; s.onload = done; s.onerror = () => { s.remove(); fail(Error('offline')); }; document.head.append(s); });
const script = () => Promise.all([window.Clerk || load('clerk-js@6/dist/clerk.browser.js', KEY), window.__internal_ClerkUICtor || load('ui@1/dist/ui.browser.js')]);
// For the server that brings two players together (online.js).
export const sessionToken = () => clerk?.session?.getToken();
async function api(method, path, body, keepalive = false) {
  const token = await clerk?.session?.getToken(); // without a connection this throws, like the call below
  if (!token) return { ok: false, status: 401, body: { error: 'Please sign in again.' } };
  const answer = await fetch(ART_API + '/api/players' + path, { method, keepalive, headers: { Authorization: 'Bearer ' + token, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(15000) });
  return { ok: answer.ok, status: answer.status, body: await answer.json().catch(() => null) };
}
async function arrive() {
  const id = clerk.user?.id || ''; if (id && doorOpen()) closeDoor(true);
  setAdmin(adminAccount(clerk.user));
  if (id === account.id && account.state !== 'loading') return;
  account.id = id; account.name = ''; account.questions = [];
  if (!id) { account.state = 'out'; account.sync = null; account.cloud = ''; tell(); return; }
  account.state = 'in'; account.sync = createSync({ storage, player: id, api, onChange: slot => account.placed?.(slot), playing: slot => Boolean(account.playing?.(slot)) }); await refresh();
}
export async function refresh() {
  if (!account.sync) return; account.cloud = 'saving'; tell();
  try { const { name, questions } = await account.sync.sync(); account.name = name; account.questions = questions; account.cloud = questions.length ? 'ask' : 'saved'; } catch { account.cloud = 'offline'; }
  tell();
}
export function startAccount({ disk, onChange, onPlaced, playing, onDoor }) {
  if (!accountsOn) return Promise.resolve(); storage = disk; changed = onChange; account.placed = onPlaced; account.playing = playing; account.closed = onDoor;
  return ready ||= (async () => {
    const back = doorWanted(); if (back) showDoor();
    try { await script(); clerk = window.Clerk; await clerk.load({ appearance: LOOK, ui: { ClerkUI: window.__internal_ClerkUICtor } }); clerk.addListener(() => { arrive().catch(console.error); }); await arrive(); if (back) clerk.user ? closeDoor(true) : openDoor(clerk, LOOK, account.closed); } catch { closeDoor(); account.state = 'error'; ready = null; tell(); }
  })();
}
export const signIn = () => { if (clerk) openDoor(clerk, LOOK, account.closed); };
export const manageAccount = () => clerk?.openUserProfile({ appearance: LOOK });
export async function signOut(clear) { if (clear) account.sync?.leave(); await clerk?.signOut(); }
export async function rename(name) { const answer = await api('PUT', '/me', { name }).catch(() => ({ ok: false })); if (answer.ok) { account.name = answer.body.name; tell(); return ''; } return answer.body?.error || 'That did not work. Try again.'; }
export async function forgetMe() { const answer = await api('DELETE', '/me').catch(() => ({ ok: false })); return answer.ok; }
// After every save: a little later, so a busy minute is one upload. Leaving sends it at once.
let timer = 0, due = 0;
export function savedHere(slot) { if (account.state !== 'in' || account.cloud === 'ask') return; due = slot; clearTimeout(timer); timer = setTimeout(flush, 12000); }
export async function flush() {
  clearTimeout(timer); const slot = due; due = 0; if (!slot || !account.sync) return;
  account.cloud = 'saving'; tell(); try { const said = await account.sync.push(slot); account.cloud = said === 'conflict' ? 'ask' : 'saved'; if (said === 'conflict') account.questions = []; } catch { account.cloud = 'offline'; due = due || slot; }
  tell();
}
export const erasedHere = slot => { if (account.state === 'in') account.sync.erase(slot).catch(() => {}); };
if (typeof window !== 'undefined' && accountsOn) { addEventListener('online', () => { if (account.state === 'error') startAccount({ disk: storage, onChange: changed, onPlaced: account.placed, playing: account.playing, onDoor: account.closed }); else due ? flush() : 0; }); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); }); }
