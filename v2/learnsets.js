// When a Monari learns what. Its four starting moves come at 1, 3, 7 and 10. After
// that there is one new move every five levels, up to level 70, so a lesson is an
// event. Its own named moves always make the list; the shared element moves fill
// the rest, a different kind each time. Moves that don't make the list are still in
// the library: practice duels can use them, and a partner that already knew one
// from an older save keeps it.
export const LAST_LESSON = 70, NEVER = 999;
// The approved energy swords come early: second lesson, level 20.
const SWORDS = ['lumen-edge', 'dark-blade'];
const FIRST = 15, GAP = 5, LESSONS = (LAST_LESSON - FIRST) / GAP + 1;
const fixed = t => !t.shared && !t.fromCatalog;
// How levels were handed out before (save versions 1 and 2). Only used to work out
// what a partner from an older save had already learned.
function oldLevels(moves) {
  const taken = new Set(moves.filter(fixed).map(t => t.level));
  const loose = moves.filter(t => !fixed(t)).sort((a, b) => a.level - b.level || a.power - b.power || a.id.localeCompare(b.id));
  const levels = new Map(), step = (42 - 4) / Math.max(1, loose.length);
  loose.forEach((t, i) => { let at = Math.round(4 + (i + .35) * step); while (taken.has(at)) at++; taken.add(at); levels.set(t.id, at); });
  return levels;
}
export function spreadLevels(moves, natives = []) {
  const old = oldLevels(moves), before = t => old.get(t.id) ?? t.level, level = new Map();
  const rest = moves.filter(t => !natives.includes(t.id) && t.available !== false && !t.variantOf).sort((a, b) => before(a) - before(b) || a.id.localeCompare(b.id));
  const chosen = rest.filter(t => fixed(t)).slice(0, LESSONS);
  // Fill up with shared moves: first one of every kind, its own elements before pure Aura.
  const kinds = new Set(), spare = rest.filter(t => !chosen.includes(t)).sort((a, b) => (a.element === 'Neutral') - (b.element === 'Neutral') || before(a) - before(b));
  const kind = t => t.motion || t.kind || t.clip;
  for (const again of [false, true]) for (const t of spare) if (chosen.length < LESSONS && !chosen.includes(t) && (again || !kinds.has(kind(t)))) { kinds.add(kind(t)); chosen.push(t); }
  chosen.sort((a, b) => before(a) - before(b) || a.id.localeCompare(b.id));
  // The first lesson after the starting four is always one of its own moves.
  const own = chosen.findIndex(fixed); if (own > 0) chosen.unshift(...chosen.splice(own, 1));
  const sword = chosen.findIndex(t => SWORDS.includes(t.id)); if (sword >= 0) chosen.splice(1, 0, ...chosen.splice(sword, 1));
  chosen.forEach((t, i) => level.set(t.id, FIRST + i * GAP));
  return moves.map(t => natives.includes(t.id) ? { ...t, firstLevel: t.level, secondLevel: before(t) } : { ...t, firstLevel: t.level, secondLevel: before(t), level: level.get(t.id) ?? NEVER });
}
