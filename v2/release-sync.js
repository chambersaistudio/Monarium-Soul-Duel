// Keeps a blast and the body pose that throws it on the same beat.
//
// A projectile leaves at its shot time (30% into most casts). The cels were
// drawn with the launch pose later than that — Umbrelet and Miko were still
// charging the orb when it flew. Instead of delaying the shot, which would
// change balance, the pose is retimed: the cels before the launch pose play
// during the wind-up, and the launch pose lands exactly on the release.
import { TECHNIQUE_RECIPES, baseClip } from "./technique-recipes.js";

// First and last `cast` cel (0-based) that show the launch pose. Species not
// listed already launch on cel 2, which matches the default shot time.
// Flarepaw is synced by its own palm-hold rule in duel.js.
const CAST_LAUNCH = Object.freeze({
  umbrelette: [5, 6], miko: [6, 6], droplet: [4, 5], sproutodon: [4, 5], voltkit: [3, 6], pangnor: [4, 5], pufflet: [4, 5],
});
// Clips whose launch pose was authored separately from the cast clip.
const CLIP_LAUNCH = Object.freeze({
  duskhare: { "tech-1": 6, "move-bolt": 6, "move-reviewed-cast": 3 },
  sproutodon: { "move-reviewed-cast": 3 },
});

// The cel on which this projectile action shows its launch pose, and the cels
// that may follow it. Null when the stock eight-step timing already matches.
function launchPlan(id, action) {
  if (action?.kind !== "projectile") return null;
  const clip = action.animationClip || action.move;
  const through = first => ({ launch: first, after: Array.from({ length: 7 - first }, (_, n) => first + n) });
  const authored = CLIP_LAUNCH[id]?.[clip];
  if (authored !== undefined) return through(authored);
  const range = CAST_LAUNCH[id];
  if (!range) return null;
  if (clip === "cast") return through(range[0]);
  let motion, base;
  if (clip.startsWith("tech-")) { motion = action.technique?.motion; base = action.technique?.clip; }
  else if (clip.startsWith("move-")) { motion = clip.slice(5); base = baseClip(motion); }
  if (base !== "cast") return null;
  const recipe = TECHNIQUE_RECIPES[motion] || TECHNIQUE_RECIPES.claws;
  const launch = recipe.findIndex(cel => cel - 1 >= range[0] && cel - 1 <= range[1]);
  if (launch <= 0) return null;
  // Some recipes revisit a charging cel later; never show one after the launch.
  return { launch, after: through(launch).after.filter(i => recipe[i] - 1 >= range[0]) };
}
export const launchFrame = (id, action) => launchPlan(id, action)?.launch ?? null;

const linear = t => Math.min(7, Math.floor(t * 8));
// Cel to show at normalised action time t.
export function poseFrame(id, action, t) {
  if (action.phase === "approach") return 1;
  const plan = launchPlan(id, action), release = action.shots?.[0];
  if (!plan || !(release > 0 && release < 1)) return linear(t);
  // Wind-up: every cel before the launch pose, evenly, up to the release.
  if (t < release) return Math.min(plan.launch - 1, Math.floor(t / release * plan.launch));
  // Follow-through: hold the launch poses, and return to rest only at the end.
  const after = (t - release) / (1 - release);
  return after >= .86 ? 7 : plan.after[Math.min(plan.after.length - 1, Math.floor(after / .86 * plan.after.length))];
}
