// Somebody who leaves the game open for days never heard of a new version, and then old code met new
// pictures (creator, Jan 2: "his lips and eyes are jumping all over the place"). The page asks now and
// then whether another build is out. Main.js decides when it is a good moment to load it.
const MINUTE = 60000, build = html => /assets\/game-[\w-]+\.js/.exec(html)?.[0] || '';
const mine = () => build([...document.scripts].map(s => s.src).join(' '));
let asked = 0, newer = '';
export async function newVersion() {
  const own = mine(); if (newer || !own || Date.now() - asked < MINUTE) return newer; asked = Date.now();
  try { const answer = await fetch('/?fresh=' + asked, { cache: 'no-store' }); if (answer.ok) { const theirs = build(await answer.text()); if (theirs !== own) newer = theirs; } } catch { /* no connection: later */ }
  return newer;
}
// Loads it, once for each build, so a server that still hands out the old page can't send anybody round
// in circles. `playing`: the game goes on by itself afterwards, without the title screen.
const TRIED = 'monarium:fresh', ON = 'monarium:go-on';
export function reloadFor(version, playing) {
  try { if (sessionStorage.getItem(TRIED) === version) return false; sessionStorage.setItem(TRIED, version); if (playing) sessionStorage.setItem(ON, '1'); } catch { return false; }
  location.reload(); return true;
}
export function goesOn() { try { const on = sessionStorage.getItem(ON) === '1'; sessionStorage.removeItem(ON); return on; } catch { return false; } }
