// Soul Element (the creator's idea, Dec 31): everybody is best at what they are made of. A move
// of its own element, or a plain Neutral one, does everything its card says. A borrowed
// element does a quarter less. It counts for whoever attacks; what the target is made of is
// the matchup, and that is a different sum.
export const BORROWED = .75;
export const ownElement = (elements, element) => { const e = String(element || "neutral").toLowerCase(); return e === "neutral" || elements.some(x => x.toLowerCase() === e); };
export const soulElement = (elements, element) => ownElement(elements, element) ? 1 : BORROWED;
