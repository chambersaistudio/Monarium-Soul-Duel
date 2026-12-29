// When a Monari learns what. Its four natives come early (1, 3, 7, 10), its own
// named moves and the mastery moves have fixed levels, and the shared element
// moves fill the gaps so there is something new to teach all the way up.
export const LAST_LESSON = 50;
const FIRST = 4, LAST_SHARED = 42;
// Moves with a level of their own. Everything else gets spaced out.
const fixed = t => !t.shared && !t.fromCatalog;
export function spreadLevels(moves) {
  const taken = new Set(moves.filter(fixed).map(t => t.level));
  const loose = moves.filter(t => !fixed(t)).sort((a, b) => a.level - b.level || a.power - b.power || a.id.localeCompare(b.id));
  const levels = new Map(), step = (LAST_SHARED - FIRST) / Math.max(1, loose.length);
  loose.forEach((t, i) => {
    let at = Math.round(FIRST + (i + .35) * step);
    while (taken.has(at)) at++;
    taken.add(at); levels.set(t.id, at);
  });
  return moves.map(t => levels.has(t.id) ? { ...t, firstLevel: t.level, level: levels.get(t.id) } : t);
}
