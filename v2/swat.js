// Four of Me can be answered (the creator's idea, Jan 1): the shadows are bodies, so they can be
// hit. Tap Basic right before one arrives and it's gone, and Nebul feels it. Too early is a swing
// at nothing, and that shadow lands. One try for each shadow, so mashing doesn't help.
import { untilMark } from "./combat-rules.js";
export const SWAT = Object.freeze({
  see: .52,    // seconds before a shadow arrives in which a tap goes at it at all
  reach: .30,  // and from here on the tap really hits it
  time: .28, whiff: .36, // how long the arm is busy after a hit, and after a miss
  cost: .035,  // of Nebul's own health, for each shadow
});
// The next shadow on its way, and how long it still needs. Null when nothing can be swatted.
export function nextShadow(act) {
  if (!act?.technique?.clones) return null;
  let n = act.contactIndex; while (act.popped?.[n] !== undefined) n++;
  return n < act.contacts.length ? { n, wait: untilMark(act, act.contacts[n]) } : null;
}
// "" nothing there to hit, "early" a swing at nothing, "hit" gone.
export function swatNow(act) {
  const next = nextShadow(act); if (!next || next.wait > SWAT.see || act.tried?.[next.n]) return "";
  return next.wait > SWAT.reach ? "early" : "hit";
}
