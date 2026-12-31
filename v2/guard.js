// Guard has a strength of its own (the creator's plan, Dec 30): it costs no Aura, so it can go
// up between any two attacks, but holding it and taking hits on it wears it down. An empty
// guard breaks and leaves its owner wide open. Let go, and it comes back.
export const GUARD = Object.freeze({
  full: 100, least: 20,  // it takes this much to raise it
  hold: 18,              // lost every second it is up
  touch: 8, share: .72,  // lost for each hit on it: a little, and more for a hard one
  trained: .6,           // the guard moves on a Monari's list wear down this much of that
  rest: .6, refill: 22,  // seconds after letting go until it returns, and how fast
  tap: .10,              // the shortest guard there is: a quick tap of the button
  broken: 1,             // seconds without a defence after it breaks
  hint: 45,              // below this the screen warns
});
export const guardOf = actor => actor.guard ?? GUARD.full;
export const canGuard = actor => guardOf(actor) > GUARD.least;
// What one hit takes out of it. A perfect guard loses nothing.
export const guardWear = (damage, technique, perfect) => perfect ? 0 : (GUARD.touch + damage * GUARD.share) * (technique ? GUARD.trained : 1);
// Let go and it is down, with nothing left to wait for. The guard moves on a Monari's list
// are moves: they run their course.
export const lowered = (actor, held) => actor.act?.move === "guard" && !actor.act.technique && !held && actor.act.t >= GUARD.tap;
// Up again right after it came down is a wall, not a parry, so tapping very fast isn't a perfect guard every time.
export const freshGuard = actor => !(actor.guardRest > 0);
export function tickGuard(actor, dt) {
  if (actor.act?.move === "guard") { actor.guard = Math.max(0, guardOf(actor) - GUARD.hold * dt); actor.guardRest = GUARD.rest; return; }
  actor.guardRest = Math.max(0, (actor.guardRest || 0) - dt);
  if (!actor.guardRest) actor.guard = Math.min(GUARD.full, guardOf(actor) + GUARD.refill * dt);
}

// The little bar over the head: there while the guard is up, a moment longer after it comes
// down, and flashing when it broke. From blue over orange to red as it wears away.
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)), BLUE = [92, 211, 245], ORANGE = [255, 168, 64], RED = [240, 58, 52];
export const guardColor = share => { const k = Math.max(0, Math.min(1, share)); return "rgb(" + (k > .55 ? mix(ORANGE, BLUE, Math.min(1, (k - .55) / .25)) : mix(RED, ORANGE, Math.max(0, (k - .22) / .33))).join() + ")"; };
export function guardShown(actor) {
  const up = actor.act?.move === "guard", broke = guardOf(actor) <= 0 || (actor.guardRest || 0) > GUARD.rest;
  if (actor.hp <= 0) return null;
  return up ? { alpha: 1, broke: false } : broke && actor.guardRest > 0 ? { alpha: Math.min(1, actor.guardRest / .25), broke: true } : actor.guardRest > GUARD.rest - .3 ? { alpha: (actor.guardRest - GUARD.rest + .3) / .3, broke: false } : null;
}
export function drawGuardBar(c, actor, x, top, unit, time) {
  const shown = guardShown(actor); if (!shown) return; const share = guardOf(actor) / GUARD.full, w = unit * .30, h = Math.max(5, unit * .026), r = h / 2, low = share < GUARD.hint / 100 && !shown.broke;
  c.save(); c.globalAlpha *= shown.alpha * (shown.broke ? .55 + .45 * Math.sin(time * 26) : 1); c.translate(x + (low ? Math.sin(time * 40) * unit * .003 : 0), top);
  c.fillStyle = "rgba(14,10,34,.86)"; c.strokeStyle = "rgba(255,255,255,.78)"; c.lineWidth = Math.max(1, unit * .005);
  c.beginPath(); c.roundRect(-w / 2 - 1.5, -h - 1.5, w + 3, h + 3, r + 1.5); c.fill(); c.stroke();
  if (shown.broke) { c.fillStyle = "rgb(" + RED.join() + ")"; c.beginPath(); c.roundRect(-w / 2, -h, w, h, r); c.fill(); }
  else if (share > 0) { c.beginPath(); c.roundRect(-w / 2, -h, w, h, r); c.clip(); c.fillStyle = guardColor(share); c.fillRect(-w / 2, -h, w * share, h); c.fillStyle = "rgba(255,255,255,.34)"; c.fillRect(-w / 2, -h, w * share, h * .38); }
  c.restore();
}
