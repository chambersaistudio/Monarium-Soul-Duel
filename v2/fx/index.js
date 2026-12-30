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
export const rigHeld = attacker => RIGS[attacker.id]?.held?.(attacker.act) ?? null;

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
