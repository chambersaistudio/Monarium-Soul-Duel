// The cursed doll (Ragrin). Its creator's rule: punch it and it doesn't flinch, but the
// longer you fight it the weaker you get, and then it transforms and goes on the attack.
//
//   In its doll form, close-up hits barely hurt it and never stop it.
//   Every one of them puts a curse on whoever threw it: 6% less damage each, five at most.
//   Curses wear off one at a time once you stop touching it.
//   Five curses on one Monari wake the doll up: it takes its next form for the rest of
//   the duel, for free, even below the level where it would normally evolve.
//
// The way out is to keep your distance: moves from far away and ground moves don’t touch
// it, and they hurt it more. Or switch partners: the curse stays with whoever has it.
// Ability data: { curse: true }. A move can add curses too: { curse: 1 }.
export const CURSE = Object.freeze({ max: 5, weaken: .06, first: 6, fade: 3.5, name: "Cursed", rush: Object.freeze({ power: 1.1, speed: 1.2, left: 8 }) });
// Still a doll, and still the kind that curses.
export const isDoll = actor => Boolean(actor?.trait?.curse) && actor.stage === 1 && actor.hp > 0;
export const cursesOn = actor => actor?.boosts?.find(b => b.curse)?.curse || 0;
export const curseLabel = boost => CURSE.name + " " + boost.curse + "/" + CURSE.max;
const made = (n, left) => ({ name: CURSE.name, curse: n, power: 1 - CURSE.weaken * n, left });
// Puts `count` more curses on a fighter and says how many it has now.
export function addCurse(actor, count = 1) {
  const n = Math.min(CURSE.max, cursesOn(actor) + count);
  actor.boosts = [...(actor.boosts || []).filter(b => !b.curse), made(n, CURSE.first)];
  return n;
}
// One curse lifts, and the next one starts to.
export const fadeCurse = boost => boost.curse && boost.left <= 0 && boost.curse > 1 ? made(boost.curse - 1, CURSE.fade) : boost;
// The form it wakes into: the next one, or the highest its level has opened.
export const wokenStage = actor => Math.max(2, actor.topStage);

// Red buttons with a cross, like the ones on its chest, sewn in the air over a cursed head.
export function drawCurses(ctx, boost, x, y, size, clock) {
  // The newest one drops into place.
  const n = boost.curse, fresh = Math.max(0, 1 - (CURSE.first - boost.left) / .3) * (boost.left > CURSE.fade ? 1 : 0);
  const r = size * .034, gap = r * 2.5;
  ctx.save(); ctx.translate(x, y); ctx.lineJoin = ctx.lineCap = "round";
  for (let i = 0; i < CURSE.max; i++) {
    const on = i < n, cx = (i - (CURSE.max - 1) / 2) * gap, cy = -Math.sin(i / (CURSE.max - 1) * Math.PI) * r * 1.1 + (on ? Math.sin(clock * 3 + i) * r * .16 : 0);
    ctx.save(); ctx.translate(cx, cy); if (n === CURSE.max) { const beat = 1 + Math.sin(clock * 9) * .09; ctx.scale(beat, beat); } if (i === n - 1 && fresh) ctx.scale(1 + fresh * 1.1, 1 + fresh * 1.1);
    ctx.beginPath(); ctx.arc(0, 0, on ? r : r * .62, 0, Math.PI * 2);
    ctx.fillStyle = on ? "#e0261c" : "rgba(18,14,20,.45)"; ctx.fill(); ctx.lineWidth = Math.max(1.5, r * .24); ctx.strokeStyle = on ? "#160d10" : "rgba(255,255,255,.35)"; ctx.stroke();
    if (on) { ctx.beginPath(); ctx.moveTo(-r * .38, -r * .38); ctx.lineTo(r * .38, r * .38); ctx.moveTo(r * .38, -r * .38); ctx.lineTo(-r * .38, r * .38); ctx.lineWidth = Math.max(1.5, r * .26); ctx.stroke(); }
    ctx.restore();
  }
  ctx.restore();
}
// A dressmaker's pin with a round red head, flying point first.
export function drawPin(ctx, x, y, long, dir, clock) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir || 1, 1); ctx.rotate(Math.sin(clock * 22) * .05); ctx.lineCap = "round";
  const trail = ctx.createLinearGradient(-long * 2.4, 0, -long, 0); trail.addColorStop(0, "rgba(224,38,28,0)"); trail.addColorStop(1, "rgba(224,38,28,.55)");
  ctx.fillStyle = trail; ctx.beginPath(); ctx.moveTo(-long * 2.4, 0); ctx.lineTo(-long, -long * .2); ctx.lineTo(-long, long * .2); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-long * .8, -long * .07); ctx.lineTo(long * 1.15, 0); ctx.lineTo(-long * .8, long * .07); ctx.closePath();
  ctx.fillStyle = "#eef1f6"; ctx.strokeStyle = "#160d10"; ctx.lineWidth = Math.max(1.5, long * .07); ctx.stroke(); ctx.fill();
  ctx.beginPath(); ctx.arc(-long * .88, 0, long * .24, 0, Math.PI * 2); ctx.fillStyle = "#e0261c"; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(-long * .95, -long * .08, long * .07, 0, Math.PI * 2); ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.fill();
  ctx.restore();
}
