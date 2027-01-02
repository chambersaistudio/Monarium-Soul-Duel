// Nobody should have to find out that a box scrolls (creator, Jan 2: "make sure there's no scrolling in
// little boxes"). A box first takes the room it needs, then sits closer together, then goes wider, and then
// gets a little smaller, until everything in it can be seen at once. Only a real list (the Codex, the bag)
// may still be longer than the screen: its buttons stay in view and an arrow says that there is more.
const SMALLEST = .76, STEPS = ['', 'fit-tight', 'fit-wide'], GAP = 2;
const px = value => parseFloat(value) || 0;
let cue = null, watched = null;
export function fitSheet(overlay) {
  const sheet = overlay.querySelector(':scope > .sheet'); if (!sheet || !overlay.classList.contains('open')) { cue?.remove(); return; }
  const at = sheet.scrollTop, room = () => { const s = getComputedStyle(overlay); return { w: overlay.clientWidth - px(s.paddingLeft) - px(s.paddingRight), h: overlay.clientHeight - px(s.paddingTop) - px(s.paddingBottom) }; };
  overlay.classList.remove('fit-tight', 'fit-wide', 'fit-long'); for (const p of ['zoom', 'width', 'maxHeight', 'maxWidth']) sheet.style[p] = '';
  // Somebody who looks over the top edge of the box needs room too.
  const above = () => overlay.classList.contains('dialog') ? Math.max(0, sheet.getBoundingClientRect().top - (overlay.querySelector('.dialog-person')?.getBoundingClientRect().top ?? 1e9)) * (innerWidth > innerHeight ? 1 : .55) : 0;
  const needs = () => sheet.scrollHeight + sheet.offsetHeight - sheet.clientHeight, fits = () => needs() + above() <= room().h + GAP;
  let done = false; sheet.style.maxHeight = 'none'; const long = needs() > room().h * 3;
  if (!long) for (const step of STEPS) { if (step) overlay.classList.add(step); if (fits()) { done = true; break; } }
  if (!done && !long && !overlay.classList.contains('map')) {
    const wide = sheet.offsetWidth, r = room(); let z = Math.max(SMALLEST, Math.min(1, r.h / (needs() + above())));
    // Smaller letters leave more room on a line, so it is tried from the gentlest size on.
    for (let k = Math.min(.96, z + .12); k >= SMALLEST - .001; k -= .03) { sheet.style.zoom = k; sheet.style.maxWidth = 'none'; sheet.style.setProperty('width', Math.min(r.w, wide * 1.04) / k + 'px', 'important'); if (sheet.getBoundingClientRect().height + above() * 1 <= r.h + GAP) { done = true; break; } }
    if (!done) sheet.style.zoom = sheet.style.width = sheet.style.maxWidth = '';
  }
  // Too long in every way: as wide as the phone is, so that the first look shows the most.
  if (!done) { overlay.classList.remove('fit-tight'); overlay.classList.add('fit-long', 'fit-wide'); sheet.style.maxHeight = ''; } sheet.scrollTop = at; more(overlay, sheet);
}
// The arrow at the lower edge. A tap on it goes one page on.
function more(overlay, sheet) {
  const left = () => sheet.scrollHeight - sheet.clientHeight - sheet.scrollTop; if (left() < 14 && sheet.scrollTop < 2) { cue?.remove(); return; }
  cue ||= Object.assign(document.createElement('button'), { type: 'button', className: 'more-below', innerHTML: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg><span>More</span>' });
  cue.setAttribute('aria-label', 'Show what is below'); cue.onclick = event => { event.stopPropagation(); sheet.scrollBy({ top: sheet.clientHeight * .75, behavior: 'smooth' }); }; if (cue.parentNode !== overlay) overlay.append(cue);
  const place = () => { const o = overlay.getBoundingClientRect(), s = sheet.getBoundingClientRect(), pinned = [...sheet.querySelectorAll(':scope > :is(.result-actions, .actions, .menu-foot, .pinned)')].pop(), up = pinned && getComputedStyle(pinned).position === 'sticky' ? pinned.offsetHeight : 0; cue.style.left = s.right - o.left - 10 + 'px'; cue.style.top = s.bottom - o.top - up - 10 + 'px'; cue.classList.toggle('is-off', left() < 14); };
  place(); if (watched !== sheet) { watched = sheet; sheet.addEventListener('scroll', place, { passive: true }); }
}
export function keepFitting(overlay) {
  let asked = 0; const again = () => { asked ||= requestAnimationFrame(() => { asked = 0; fitSheet(overlay); }); };
  new MutationObserver(list => { if (list.some(m => [...m.addedNodes, ...m.removedNodes].some(n => n !== cue))) again(); }).observe(overlay, { childList: true, subtree: true });
  new ResizeObserver(again).observe(overlay); overlay.addEventListener('load', again, true); overlay.addEventListener('toggle', again, true); document.fonts?.ready.then(again);
}
