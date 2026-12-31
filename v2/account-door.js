// The sign-in screen. It fills the whole page and only its X closes it: no tap beside it, no
// key and no trip to the mail app for a code. The step it is on lives in the address (#/…) and,
// because a phone may throw the page away in the background, also on the device. Clerk itself
// remembers what was already typed in and sent.
const PLACE = 'monarium:signing-in', KEEP = 20 * 60 * 1000;
const STEPS = /^#\/(?:[a-z][a-z0-9/-]*)?(?:\?.*)?$/i;
let node = null, watch = 0, shown = null;
const bare = () => location.pathname + location.search;
const disk = { read() { try { const p = JSON.parse(localStorage.getItem(PLACE)); return p && Date.now() - p.at < KEEP && p.at <= Date.now() + 1000 ? p : null; } catch { return null; } }, write(hash) { try { localStorage.setItem(PLACE, JSON.stringify({ at: Date.now(), hash })); } catch { /* private window */ } }, clear() { try { localStorage.removeItem(PLACE); } catch { /* private window */ } } };
export const stepIn = hash => STEPS.test(hash) ? hash : '';
// Was somebody in the middle of signing in when the page went away, or is Google sending them back?
export const doorWanted = () => Boolean(stepIn(location.hash) || disk.read());
export const doorOpen = () => Boolean(node);
// Where to go on. A code step is only worth going back to while Clerk still waits for that code.
export function resumeAt(client, here = '', kept = '') {
  const up = client?.signUp, entry = client?.signIn, hash = stepIn(here) || stepIn(kept);
  const code = Boolean(up?.status === 'missing_requirements' && up.emailAddress && up.unverifiedFields?.includes('email_address')), first = entry?.status === 'needs_first_factor';
  if (/sso-callback/.test(hash)) return hash;
  if (code && !/factor-one/.test(hash)) return '#/create/verify-email-address';
  if (first && (!hash || /factor-one/.test(hash))) return '#/factor-one';
  return /verify|factor|continue|protect/.test(hash) ? up?.status === 'missing_requirements' && /continue|protect/.test(hash) ? hash : '' : hash;
}
const remember = () => { if (node && shown) disk.write(stepIn(location.hash)); };
// The empty screen, up at once while Clerk is still on its way.
export function showDoor(onClose = () => {}) {
  if (node) { node.onClose = onClose; return; }
  node = document.createElement('div'); node.id = 'account-door'; node.setAttribute('role', 'dialog'); node.setAttribute('aria-modal', 'true'); node.setAttribute('aria-label', 'Sign in'); node.onClose = onClose;
  node.innerHTML = '<button type="button" class="door-close" aria-label="Close sign-in"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button><div class="door-room"><p class="door-wait">One moment…</p><div class="door-clerk"></div><p class="door-tip">Getting a code from your email? You can leave and come back. This screen waits for you.</p></div>';
  node.querySelector('.door-close').addEventListener('click', () => closeDoor());
  // Nothing typed in here is a button of the game behind it.
  for (const type of ['keydown', 'keyup', 'pointerdown', 'pointerup', 'contextmenu']) node.addEventListener(type, event => event.stopPropagation());
  document.body.append(node); document.body.classList.add('at-the-door');
}
export function openDoor(clerk, look, onClose) {
  showDoor(onClose); if (shown) return;
  const kept = disk.read()?.hash || '', at = resumeAt(clerk.client, location.hash, kept);
  if (location.hash !== at) history.replaceState(history.state, '', bare() + at);
  shown = clerk; const home = location.origin + bare(), room = node.querySelector('.door-clerk');
  clerk.mountSignIn(room, { routing: 'hash', withSignUp: true, appearance: look, fallbackRedirectUrl: home, signUpFallbackRedirectUrl: home });
  node.classList.add('ready'); remember(); watch = setInterval(remember, 1000);
}
if (typeof document !== 'undefined') { document.addEventListener('visibilitychange', remember); addEventListener('pagehide', remember); }
export function closeDoor(inside = false) {
  if (!node) return; const { onClose } = node; clearInterval(watch); disk.clear();
  try { shown?.unmountSignIn(node.querySelector('.door-clerk')); } catch (error) { console.warn(error); }
  shown = null; node.remove(); node = null; document.body.classList.remove('at-the-door');
  if (stepIn(location.hash)) history.replaceState(history.state, '', bare());
  onClose(inside);
}
