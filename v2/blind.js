// Light so bright that it hurts. Two strengths: Dazzled is a soft bright haze for five
// seconds, Blinded is almost nothing but white for half of that. It works on both sides. A
// player sees less of the arena (the buttons and health bars stay sharp), and an opponent
// notices attacks late. Whoever can't see well may aim beside the target, so the attack
// really goes past; nothing that touches ever turns into a miss.
export const BLIND = Object.freeze({
  1: { name: "Dazzled", word: "DAZZLED", time: 5, stray: .16, notice: .55, late: .10 },
  2: { name: "Blinded", word: "BLINDED", time: 2.5, stray: .5, notice: .12, late: .30 },
  rest: 6, aside: .20,
});
// While the sun is out (Sunbathe and other sunny moves) every flash is likelier and lasts longer.
export const SUNLIT = Object.freeze({ chance: .10, time: 1 });
// How likely a clean hit is to do it: [blinded, dazzled].
const FLASH = { "library-light-8": [.30, .45] };
export function flashOf(action, sunny = false) {
  const odds = plainFlash(action);
  return odds && sunny ? odds.map(n => n && Math.min(1, n + SUNLIT.chance)) : odds;
}
function plainFlash(action) {
  const t = action?.technique; if (t?.flash) return t.flash;
  if (String(t?.element || action?.element || "").toLowerCase() !== "light") return null;
  if (action.move === "signature") return [.35, .35];
  if (!t || !(t.power > 0) || t.category !== "Special") return null;
  return FLASH[t.id] || [0, .15];
}
export const blindness = actor => actor?.conditions?.blind?.left > 0 ? actor.conditions.blind.level : 0;
// Called once for an attack that landed clean. Gives the word to show, or "".
export function dazzle(target, action, random, sunny = false) {
  const odds = !action.flashed && flashOf(action, sunny); if (!odds) return "";
  action.flashed = true;
  if (target.hp <= 0 || target.conditions.blind?.left > 0 || target.conditionImmunity.blind > 0) return "";
  const roll = random(), level = roll < odds[0] ? 2 : roll < odds[0] + odds[1] ? 1 : 0; if (!level) return "";
  const time = BLIND[level].time + (sunny ? SUNLIT.time : 0); target.conditions.blind = { left: time, full: time, level }; return BLIND[level].word;
}
// Which way a blinded attacker aims: 0, or a step to one side of the target.
export const strayOf = (actor, random) => { const level = blindness(actor); return level && random() < BLIND[level].stray ? BLIND.aside : 0; };
// How much of the picture is gone, from 0 to 1: quick to come, slow to leave. Never flickers.
export function glare(actor) {
  const s = actor?.conditions?.blind; if (!(s?.left > 0)) return { level: 0, k: 0 };
  const k = Math.min(1, (s.full - s.left) / .18, s.left / Math.min(.9, s.full * .5)); return { level: s.level, k: k * k * (3 - 2 * k) };
}
export function drawGlare(ctx, w, h, actor, x, y) {
  const { level, k } = glare(actor); if (!k) return;
  if (actor.conditions.blind.dark) return drawDark(ctx, w, h, x, y, k, actor.conditions.blind.left);
  const light = ctx.createRadialGradient(x, y, 0, x, y, Math.hypot(w, h) * .8), a = (level === 2 ? .90 : .42) * k;
  light.addColorStop(0, `rgba(255,253,240,${Math.min(1, a * 1.08)})`); light.addColorStop(.45, `rgba(255,248,222,${a * .92})`); light.addColorStop(1, `rgba(255,244,205,${a * .74})`);
  ctx.save(); ctx.fillStyle = light; ctx.fillRect(0, 0, w, h); ctx.restore();
}
// Blackout: nothing but night, and two red eyes where somebody is standing.
function drawDark(ctx, w, h, x, y, k, left) {
  ctx.save(); ctx.fillStyle = `rgba(5,2,12,${.95 * k})`; ctx.fillRect(0, 0, w, h);
  const r = Math.min(w, h) * .030, blink = left % 1.1 < .09 ? .12 : 1, dx = x > w / 2 ? -1 : 1; ctx.globalAlpha = k;
  for (const side of [-1, 1]) { const ex = x + side * r * 1.5, glow = ctx.createRadialGradient(ex, y, 0, ex, y, r * 3); glow.addColorStop(0, "rgba(255,40,40,.55)"); glow.addColorStop(1, "rgba(255,20,40,0)"); ctx.fillStyle = glow; ctx.fillRect(ex - r * 3, y - r * 3, r * 6, r * 6); ctx.save(); ctx.translate(ex, y); ctx.rotate(side * .30); ctx.fillStyle = "#ff2a33"; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.05, r * .62 * blink, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#ffd9c9"; ctx.beginPath(); ctx.arc(dx * r * .3, -r * .1, r * .22 * blink, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  ctx.restore();
}
// Little lights turning over the head of whoever can't see.
export function drawDazed(ctx, actor, time, size) {
  const { level, k } = glare(actor), box = actor?.box; if (!k || !box) return;
  const x = (box.left + box.right) / 2, y = box.top - size * .02, n = level === 2 ? 5 : 3;
  ctx.save(); ctx.globalAlpha *= k;
  for (let i = 0; i < n; i++) { const a = time * 4 + i / n * Math.PI * 2, px = x + Math.cos(a) * size * .15, py = y + Math.sin(a) * size * .035, r = size * (.020 + .006 * Math.sin(a)); ctx.fillStyle = "#fff6c4"; ctx.strokeStyle = "#8a6a1e"; ctx.lineWidth = Math.max(1, size * .004); ctx.beginPath(); for (let p = 0; p < 8; p++) { const q = p / 8 * Math.PI * 2 + a, d = p % 2 ? r * .45 : r; ctx.lineTo(px + Math.cos(q) * d, py + Math.sin(q) * d); } ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
