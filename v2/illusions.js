// Playful Illusion, on the battlefield. Copies of the body, as silhouettes, that
// rush in with the real one (a move with `copies`) or stand around it while a
// `decoys` boost lasts. Only the drawing lives here; being fooled by one is a
// rule in duel.js. Offsets are in body sizes, +x is toward the opponent.
import { BURST_SPEC } from "./archetypes.js";
const ease = k => k * k * (3 - 2 * k), clamp = n => Math.max(0, Math.min(1, n));
// Where each copy comes from: how far off, how high, how it moves.
// The creator's ghost drawings, once they are here: dark, pink-lined, yellow-eyed.
// `tall` is how much of the body unit the standing one fills (from its battle cel).
const TALL = { wispiki: .74, vexmaki: .84, malakuro: .80 }, sets = new Map();
export function ghostSet(skin) {
  if (!TALL[skin] || typeof Image === "undefined") return null;
  if (!sets.has(skin)) sets.set(skin, [1, 2, 3, 4, 5, 6].map(n => { const i = new Image(); i.decoding = "async"; i.src = "/v2/assets/cinema/quick/" + skin + "/g" + n + ".webp"; return i; }));
  const set = sets.get(skin); return set.every(i => i.complete && i.naturalWidth) ? set : null;
}
// Draws one copy with its feet on (x, y); false when the drawings aren't loaded.
export function drawGhost(c, skin, g, x, y, size, dir) {
  const set = ghostSet(skin); if (!set) return false;
  const img = set[g.pose - 1], unit = TALL[skin] * size / set[0].naturalHeight, w = img.naturalWidth * unit * g.scale, h = img.naturalHeight * unit * g.scale;
  c.save(); c.translate(x, y); c.scale(dir * g.face, 1); c.drawImage(img, -w / 2, -h, w, h); c.restore(); return true;
}
const FROM = [[-.80, .42, "leap"], [.85, .55, "leap"], [-1.45, 0, "run"], [1.55, 0, "run"], [-.25, .85, "leap"], [1.1, .2, "zig"]];
const STAND = [[-.44, .02], [.40, .05], [-.76, .0]];
export function copiesOf(actor, clock) {
  const beat = Math.floor(clock * 11);
  const act = actor.act, out = [], n = act ? act.technique?.copies ?? (act.move === "signature" && !act.technique ? BURST_SPEC[actor.id]?.copies : 0) ?? 0 : 0;
  if (n && act.duration) {
    const t = act.t / act.duration, hit = act.contacts?.[0] ?? .5, born = Math.max(0, hit - .46), k = clamp((t - born) / (hit - born));
    if (t >= born && t < hit + .10) for (let i = 0; i < n; i++) {
      const [x, y, way] = FROM[i % FROM.length], late = clamp((k - i * .05) / (1 - i * .05)), go = ease(late), out0 = Math.min(1, k * 5), fade = t > hit ? 1 - (t - hit) / .10 : 1;
      out.push({ pose: k < .16 ? 2 : way === "leap" ? 5 : (beat + i) % 2 ? 3 : 4, x: x * out0 * (1 - go) + (way === "zig" ? Math.sin(late * 14) * .10 * (1 - go) : 0), y: way === "leap" ? y * Math.sin(Math.PI * Math.min(1, late * .85 + .15)) * out0 : way === "run" ? Math.abs(Math.sin(late * 16)) * .04 : y * (1 - go), scale: .96, face: x > 0 ? -1 : 1, alpha: .92 * out0 * fade });
    }
  }
  const left = actor.boosts?.reduce((sum, b) => sum + (b.decoys || 0), 0) || 0;
  for (let i = 0; i < Math.min(left, STAND.length); i++) { const [x, y] = STAND[i], sway = Math.sin(clock * 3 + i * 2.1); out.push({ pose: Math.floor(clock * 1.3 + i * .5) % 3 ? 1 : 2, x: x + sway * .03, y: y + Math.abs(Math.sin(clock * 4 + i)) * .02, scale: .94, face: 1, alpha: .72 + .14 * sway }); }
  if (actor.vanish > 0) { const q = 1 - actor.vanish / .45; out.push({ pose: 2, x: .12 * q, y: .25 * q, scale: 1 + q * .35, face: 1, alpha: .8 * (1 - q) }); }
  return out;
}
