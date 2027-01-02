// Attacks flow into each other (the creator's idea, Dec 30): nobody waits for a drawing to
// finish. Aura and each move's own cooldown decide how long somebody can keep going.
import { COMBAT, planted } from "./combat-rules.js";

import { times } from "./exact.js";
export const FLOW = Object.freeze({
  gap: .10,      // seconds between a launch or a hit and whatever comes next
  guard: .12,    // a guard is up this long before something can come out of it
  hold: .45,     // a tap that comes too early waits this long for its turn
  refund: .5,    // Aura that comes back from a run nobody finished
  dropped: 1.5,  // and the seconds that move then rests
  share: .85, least: .55, // each move in a chain hits for this much of the one before it
});
// What may come out of an action now: "" nothing yet, "run" it is still running up and can
// change its mind, "after" its work is done and only the follow-through is left.
export function opening(act) {
  if (!act || act.hover || act.move === "signature") return "";
  if (act.move === "step") return act.t > COMBAT.stepEnd ? "after" : "";
  if (act.kind === "defense") return act.t >= FLOW.guard ? "after" : "";
  if (act.kind === "melee" && !planted(act) && act.phase !== "attack") return "run";
  if (act.finale?.length) return "";
  const shots = act.kind === "projectile", marks = shots ? act.shots : act.contacts, done = shots ? act.shotIndex : act.contactIndex;
  if (done < marks.length) return "";
  const last = Math.max(marks.at(-1), act.throwAt && act.clean ? act.throwAt : 0);
  return act.t >= last * act.duration + (act.kind === "melee" ? FLOW.gap * .7 : 0) && (act.after ?? 0) >= FLOW.gap ? "after" : "";
}
const plain = (act, input) => !act.technique && ["strike", "heavy"].includes(act.move) && ["strike", "heavy"].includes(input);
// May this input come out of what the fighter is doing?
export function follows(act, input, technique = null) {
  const way = opening(act); if (!way) return "";
  if (way === "run") return plain(act, input) || technique && technique === act.technique ? "" : way;
  if (act.move === "step" && input === "step") return act.t >= COMBAT.stepLand ? way : "";
  if (plain(act, input) || act.kind === "defense" && input === "guard") return "";
  // Whoever just hit nothing or a guard is open: they can press on, but not hide.
  if (act.opened && ["guard", "step"].includes(input)) return "";
  return way;
}
const attacks = act => ["melee", "projectile", "area"].includes(act?.kind);
export const chainOf = (act, way) => !attacks(act) ? act?.chain || 0 : way === "after" ? (act.chain || 0) + 1 : act.chain || 0;
export const chainShare = act => act?.chain ? Math.max(FLOW.least, times(FLOW.share, act.chain)) : 1;
