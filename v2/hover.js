// Six Orbs of Judgment (Luminox). He floats up out of reach, six crystal orbs open around
// him, and whoever plays him decides when each one fires: one tap, one beam. The other side
// can still do everything: step out of the way, guard, or shoot back at him. After ten
// seconds, or six beams, he comes down. Data: `hover: { time, height, weight }` on the burst.
//
// The action is an ordinary volley whose clock waits just before each shot until it is told
// to go on, so aiming, poses, hits and the battle log all work the way they always do.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const HOLD = .012;                                  // how far before a shot the clock waits
export const hoverOf = action => action?.hover || null;
export function startHover(action, spec) { action.hover = { left: spec.time, time: spec.time, height: spec.height, weight: spec.weight, go: false, shown: 0 }; }
export const beamsLeft = action => action?.hover ? action.shots.length - action.shotIndex : 0;
// Waiting for the word, with an orb ready.
export const canFire = action => Boolean(action?.hover && beamsLeft(action) && action.hover.up && !action.hover.go);
export function fire(action) { if (!canFire(action)) return false; action.hover.go = true; return true; }
// Called after the clock moved. Returns "end" when the time is up.
export function holdHover(action, dt) {
  const h = action.hover, n = action.shotIndex; if (n >= action.shots.length) return "";
  const at = (action.shots[n] - HOLD) * action.duration;
  if (action.t >= at) h.up = true;
  if (!h.up) return "";
  h.left -= dt;
  if (h.left <= 0) { action.shotIndex = action.shots.length; action.t = Math.max(action.t, (action.shots.at(-1) + .02) * action.duration); h.left = 0; return "end"; }
  if (!h.go) action.t = Math.min(action.t, at);
  return "";
}
// How high he is, in arena units.
export function hoverHeight(action) {
  const h = action.hover, t = action.t / action.duration, first = action.shots[0], last = action.shots.at(-1), s = k => k * k * (3 - 2 * k);
  return h.height * s(clamp(t / first, 0, 1)) * (1 - s(clamp((t - last - .03) / (1 - last - .06), 0, 1)));
}
// The computer plays by the same rules. It waits for a moment when the target can't get away.
export function thinkHover(action, foe, random, dt, smart) {
  const h = action.hover; if (!canFire(action)) return;
  h.wait = (h.wait ?? .5 + random() * .5) - dt;
  const caught = foe.stepLock > 0 || foe.lock > .1 || foe.open > 0 || foe.act && !["guard", "step"].includes(foe.act.move);
  if (caught && h.wait > .3 && random() < smart * dt * 5) h.wait = .3;
  // The orb swings forward and swells for a moment first, so there is something to react to.
  h.aim = clamp(1 - h.wait / .4, 0, 1);
  if (h.wait <= 0) { fire(action); h.wait = Math.min(.55 + random() * 1.1, Math.max(.45, h.left / Math.max(1, beamsLeft(action) - 1) * .8)); }
}
