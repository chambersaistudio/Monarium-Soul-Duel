// Registry of authored move rigs. A species without a rig keeps the stock
// effects in battle-art.js, so adding one never changes any other Monari.
import * as umbrelet from "./umbrelet.js";

const RIGS = { umbrelette: umbrelet };
// A rig paints in its owner's own element. Neutral moves are only the body, in plain white,
// and a move of another element looks like that element.
const plain = action => Boolean((action?.technique || action)?.coverage) || String(action?.element || "").toLowerCase() === "neutral";
const rigFor = (id, action) => plain(action) ? undefined : RIGS[id];

// layer "back" is drawn before both fighters, "front" after them.
export function drawRigFX(ctx, args, layer) {
  const rig = rigFor(args.actor?.id, args.action || args.actor?.act);
  return rig ? rig.draw(ctx, args, layer) : false;
}
export function drawRigImpact(ctx, hit, x, y, span) {
  const rig = rigFor(hit.id, hit);
  return rig?.impact ? rig.impact(ctx, hit, x, y, span) : false;
}
export const rigImpactLife = (id, action) => rigFor(id, action)?.impactLife?.(action) ?? (action?.kind === "projectile" ? .34 : .2);
export const rigAfterimage = actor => RIGS[actor.id]?.afterimage?.(actor.act) ?? 0;
// Presentation-only lift of a target that the attacker is holding. Collision
// and position stay owned by the simulation.
export const rigHeld = attacker => attacker.act?.technique?.throwAt && attacker.act.technique.liftAt ? inCoil(attacker.act) : RIGS[attacker.id]?.held?.(attacker.act) ?? null;
// Inside a serpent's coil. `to` and `up` are places on the attacker's own drawing: in the middle
// of the spiral, then up in the loop at the end of the tail, then through the air and home.
function inCoil(act) {
  if (!act.clean) return null;
  const t = act.t / act.duration, s = k => k * k * (3 - 2 * k), k = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), { liftAt, throwAt } = act.technique, land = act.contacts.at(-1);
  if (t < act.contacts[0] || t > land) return null;
  if (t < throwAt) { const up = s(k(liftAt - .04, liftAt + .07)), tight = Math.sin(t * 150) * .006 * (1 - up); return { to: .235 + .10 * up + tight, up: .05 + .36 * up, tilt: .10 * Math.sin(t * 38) - .35 * up, squeeze: act.contacts.slice(0, 3).some(c => t > c && t < c + .05) ? .86 : .94, home: 0 }; }
  const f = k(throwAt, land); return { to: .335, up: .41 * (1 - f) + .13 * Math.sin(Math.PI * f), tilt: -.35 - 5.9 * f, squeeze: 1, home: s(f) };
}

// A flat-colour silhouette of a cel for speed ghosts, built once per image.
const silhouettes = new WeakMap();
export function rigGhost(actor, image) {
  const color = rigFor(actor.id, actor.act)?.GHOST_COLOR;
  if (!color || !image || typeof document === "undefined") return image;
  if (!silhouettes.has(image)) {
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth || image.width; canvas.height = image.naturalHeight || image.height;
    const c = canvas.getContext("2d");
    c.drawImage(image, 0, 0);
    c.globalCompositeOperation = "source-atop"; c.globalAlpha = .82; c.fillStyle = color;
    c.fillRect(0, 0, canvas.width, canvas.height);
    silhouettes.set(image, canvas);
  }
  return silhouettes.get(image);
}
