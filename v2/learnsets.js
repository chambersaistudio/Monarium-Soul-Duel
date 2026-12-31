// When a Monari learns what. Its four starting moves come at 1, 3, 7 and 10. After
// that there is one new move every five levels, up to level 70, so a lesson is an
// event. Its own named moves always make the list, then a few from other elements that
// suit its body (coverage.js); the shared moves of its own element fill the rest, a
// different kind each time. Moves that don't make the list are still in
// the library: practice duels can use them, and a partner that already knew one
// from an older save keeps it.
export const LAST_LESSON = 70, NEVER = 999;
// The approved energy swords come early: second lesson, level 20.
const SWORDS = ['lumen-edge', 'dark-blade'];
const FIRST = 15, GAP = 5, LESSONS = (LAST_LESSON - FIRST) / GAP + 1;
const fixed = t => !t.shared && !t.fromCatalog && !t.coverage;
// The biggest moves are not part of the climb: they come after it, at the level they name.
const LATE = t => Boolean(t.late);
// `since` marks a move that joined a line later: an older save can't have learned it, and it
// must not move the levels that save was counted with.
const KNOWN_THEN = t => !t.coverage && !t.since;
// How levels were handed out before (save versions 1 and 2). Only used to work out
// what a partner from an older save had already learned.
function oldLevels(moves) {
  const taken = new Set(moves.filter(fixed).map(t => t.level));
  const loose = moves.filter(t => !fixed(t)).sort((a, b) => a.level - b.level || a.power - b.power || a.id.localeCompare(b.id));
  const levels = new Map(), step = (42 - 4) / Math.max(1, loose.length);
  loose.forEach((t, i) => { let at = Math.round(4 + (i + .35) * step); while (taken.has(at)) at++; taken.add(at); levels.set(t.id, at); });
  return levels;
}
// The list of versions 3.4 and 3.5, before other elements were taught.
function ownOnlyLevels(moves, natives, before) {
  const level = new Map(), rest = moves.filter(t => KNOWN_THEN(t) && !natives.includes(t.id) && t.available !== false && !t.variantOf).sort((a, b) => before(a) - before(b) || a.id.localeCompare(b.id));
  const chosen = rest.filter(t => fixed(t)).slice(0, LESSONS), kinds = new Set(), spare = rest.filter(t => !chosen.includes(t)).sort((a, b) => (a.element === 'Neutral') - (b.element === 'Neutral') || before(a) - before(b)), kind = t => t.motion || t.kind || t.clip;
  for (const again of [false, true]) for (const t of spare) if (chosen.length < LESSONS && !chosen.includes(t) && (again || !kinds.has(kind(t)))) { kinds.add(kind(t)); chosen.push(t); }
  chosen.sort((a, b) => before(a) - before(b) || a.id.localeCompare(b.id)); arrange(chosen); chosen.forEach((t, i) => level.set(t.id, FIRST + i * GAP)); return level;
}
// The first lesson after the starting four is always one of its own moves, a sword the second.
function arrange(chosen) {
  const own = chosen.findIndex(fixed); if (own > 0) chosen.unshift(...chosen.splice(own, 1));
  const sword = chosen.findIndex(t => SWORDS.includes(t.id)); if (sword >= 0) chosen.splice(1, 0, ...chosen.splice(sword, 1));
}
// A move that needs a grown body is never learned before that body.
const BODY_AT = { 2: 20, 3: 40 };
function waitForStage(chosen) {
  const early = (t, i) => t.needs && FIRST + i * GAP < BODY_AT[t.needs];
  for (let i = 0; i < chosen.length; i++) if (early(chosen[i], i)) { const j = chosen.findIndex((t, n) => n > i && !early(chosen[i], n) && !t.needs); if (j > 0) [chosen[i], chosen[j]] = [chosen[j], chosen[i]]; }
}
export function spreadLevels(all, natives = []) {
  const moves = all.filter(t => !LATE(t)), late = all.filter(LATE).map(t => ({ ...t, firstLevel: NEVER, secondLevel: NEVER, thirdLevel: NEVER, level: t.late }));
  const old = oldLevels(moves.filter(KNOWN_THEN)), before = t => old.get(t.id) ?? t.level, level = new Map();
  const rest = moves.filter(t => !natives.includes(t.id) && t.available !== false && !t.variantOf).sort((a, b) => before(a) - before(b) || a.id.localeCompare(b.id));
  const others = moves.filter(t => t.coverage), chosen = rest.filter(t => fixed(t)).slice(0, LESSONS - others.length), room = LESSONS - others.length;
  // Fill up with shared moves: first one of every kind, its own elements before pure Aura.
  const kinds = new Set(), spare = rest.filter(t => !t.coverage && !chosen.includes(t)).sort((a, b) => (a.element === 'Neutral') - (b.element === 'Neutral') || before(a) - before(b));
  const kind = t => t.motion || t.kind || t.clip;
  for (const again of [false, true]) for (const t of spare) if (chosen.length < room && !chosen.includes(t) && (again || !kinds.has(kind(t)))) { kinds.add(kind(t)); chosen.push(t); }
  chosen.sort((a, b) => before(a) - before(b) || a.id.localeCompare(b.id)); arrange(chosen);
  // Other elements are spread through the whole climb, never two in a row.
  others.forEach((t, i) => chosen.splice([2, 4, 6, 8, 10][i], 0, t));
  waitForStage(chosen); chosen.forEach((t, i) => level.set(t.id, FIRST + i * GAP));
  const third = ownOnlyLevels(moves, natives, before), was = t => !KNOWN_THEN(t) ? { firstLevel: NEVER, secondLevel: NEVER, thirdLevel: NEVER } : { firstLevel: t.level, secondLevel: before(t), thirdLevel: natives.includes(t.id) ? t.level : third.get(t.id) ?? NEVER };
  return [...late, ...moves].map(t => LATE(t) ? t : ({ ...t, ...was(t), level: natives.includes(t.id) ? t.level : level.get(t.id) ?? NEVER }));
}
