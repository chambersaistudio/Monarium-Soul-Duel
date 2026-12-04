// Umbrelet's move choreography.
//
// Build: an upright clawed skirmisher — three talons per hand, a barbed tail,
// six shadow tentacles that unfold from its back, and a manifested dark blade
// (the blade currently plays from approved video cels, not from this file).
// Every attack here comes from one of those parts. Nothing fires from a body
// part Umbrelet does not have.
//
// Body poses are the approved cels. Claw trails and tentacles are drawn
// here so they can reach the real target position and move at full frame rate.
import { techniqueIdentity } from "../technique-identity.js";
import {
  clamp01, mix, phase, smooth, easeOut, easeIn, easeOutBack, pulse,
  lerpPose, limbPath, drawLimb, drawSlash, drawBurst, diamond, ringStroke, softDisc,
} from "./kit.js";

const INK = Object.freeze({ body: "#100818", rim: "#a855f7", light: "#e2bcff", glow: "#8b3dff", white: "#fbf1ff" });
// One source pixel of a 1.75× action cel, measured from the shared foot anchor.
const PX = 1.75 / 512;
const at = (x, y) => [x * PX, y * PX];
const BACK = at(-20, -76);
const CHEST = -.27;

export const GRASP = "umbrelet-umbral-grasp";
export const BLADE = "dark-blade";
const TENTACLES = "umbrelet-six-tentacles";
const COIL = "umbrelet-coil-guard";
const CLAW_COMBO = "umbrelet-claw-combo";

function local(args) {
  const { x, y, size, aimX, targetX = aimX, targetY = y, targetSize, action: a } = args;
  const ratio = (targetSize || size) / size;
  // Callers that do not track the live target fall back to the aimed position.
  return { tx: Number.isFinite(targetX) ? (targetX - x) / (size * a.dir) : .4, ty: (targetY - y) / size, ratio };
}

// ── Claws ───────────────────────────────────────────────────────────────────
function clawStyles(actor, a) {
  const key = techniqueIdentity(a.technique);
  if (key === CLAW_COMBO) return ["down", "up"];
  if (a.move === "signature") return a.contacts.map(() => "cross");
  if (a.move === "heavy") return a.contacts.map(() => "rise");
  if (a.technique) return a.contacts.map((_, i) => i % 2 ? "up" : "rake");
  return a.contacts.map((_, i) => (actor.basicCount + i) % 2 ? "down" : "up");
}
const SWINGS = {
  down: { from: -1.3, to: .95, talons: 3, radius: 1, width: .075 },
  up: { from: 1.1, to: -1.2, talons: 3, radius: 1, width: .075 },
  rake: { from: -1.45, to: 1.1, talons: 3, radius: 1.12, width: .09 },
  rise: { from: 1.3, to: -1.5, talons: 3, radius: 1.3, width: .13 },
};
function swing(c, style, pivotX, reach, q) {
  const s = SWINGS[style];
  c.save(); c.translate(pivotX, CHEST - .03);
  for (let n = 0; n < s.talons; n++) {
    drawSlash(c, { radius: reach * s.radius - n * .052, from: s.from + n * .05, to: s.to - n * .04,
      width: s.width * (1 - n * .16), q: q - n * .03, ink: INK });
  }
  c.restore();
}
function claws(c, args) {
  const { actor, action: a } = args, t = clamp01(a.t / a.duration);
  if (a.phase === "startup" || a.phase === "approach") return true;
  const { tx } = local(args);
  const pivotX = Math.max(-.02, Math.min(.2, tx - .34));
  const reach = Math.max(.27, Math.min(.42, tx - pivotX + .05));
  const styles = clawStyles(actor, a);
  for (const [i, contact] of a.contacts.entries()) {
    const q = phase(t, contact - .075, contact + .27), style = styles[i];
    if (style === "cross") {
      swing(c, "rake", pivotX, reach * 1.1, q);
      swing(c, "rise", pivotX, reach * .92, q - .06);
      const ring = phase(t, contact, contact + .3);
      if (ring > 0 && ring < 1) {
        c.save(); c.globalAlpha *= 1 - ring;
        softDisc(c, tx, CHEST, .12 + .22 * ring, "rgba(20,8,36,.85)", .9);
        ringStroke(c, tx, CHEST, .14 + .26 * easeOut(ring), .14 + .26 * easeOut(ring), INK.rim, .022 * (1 - ring));
        c.restore();
      }
    } else swing(c, style, pivotX, reach, q);
  }
  return true;
}

// ── Six shadow tentacles (shared by the grab) ───────────────────────────────
// Odd tentacles arc high over the horns and are drawn in front; even ones
// sweep low behind both fighters. That split is what makes a wrap read as
// going around the target instead of lying on top of it.
// The fan opens three to each side of the body. Even tentacles (drawn behind)
// take the opponent's side so they never cross Umbrelet's face.
const FAN_ANGLES = [.42, 1.9, .86, 2.34, 1.3, 2.78];
function fanPose(i, time, tighten = 0) {
  const side = i % 2 ? 1 : -1;
  const angle = FAN_ANGLES[i] + .08 * Math.sin(time * 2.3 + i * 1.7) + tighten * .2 * side;
  const length = (.5 + .04 * Math.cos(FAN_ANGLES[i] * 2)) * (1 - tighten * .2);
  const dir = (a, r) => [BACK[0] + Math.cos(a) * r, BACK[1] - Math.sin(a) * r];
  // Each side curls outward: an S-curve that bends away from the spine.
  return [BACK, dir(angle + .5 * side, length * .42), dir(angle - .3 * side, length * .82), dir(angle, length)];
}
function reachPose(i, point) {
  const lane = Math.floor(i / 2);
  const across = mix(BACK[0], point[0], .58 + lane * .06);
  // High lanes rise behind the horns and dive onto the target; low lanes dip
  // toward the ground and climb into it. Each lane peaks at its own height.
  if (i % 2) return [BACK, [BACK[0] - .13 - lane * .06, BACK[1] - .4 - lane * .13], [across, point[1] - .52 + lane * .15], point];
  return [BACK, [BACK[0] - .2 - lane * .04, BACK[1] + .06 + lane * .07], [across, point[1] + .2 + lane * .05], point];
}
function graspTimeline(a) {
  const u = clamp01(a.t / a.duration), grab = a.contacts[0], slam = a.contacts[1] ?? .72;
  const clean = Boolean(a.clean), past = u >= grab;
  return { u, grab, slam, clean, held: clean && past && u < slam + .02, missed: past && !clean };
}
// How far a cleanly grabbed target is lifted and drawn in, in attacker units.
export function held(act) {
  if (techniqueIdentity(act?.technique) !== GRASP || !act.clean) return null;
  const { u, grab, slam } = graspTimeline(act);
  if (u < grab) return null;
  if (u < slam) {
    const lift = easeOut(phase(u, grab, grab + .16)) * (1 - easeIn(phase(u, slam - .055, slam)));
    return { x: .09 * smooth(phase(u, grab, slam - .05)), y: .3 * lift, tilt: -.22 * lift };
  }
  const settle = phase(u, slam, slam + .1);
  return settle < 1 ? { x: .09 * (1 - settle), y: .035 * Math.sin(Math.PI * settle), tilt: 0 } : null;
}
function grasp(c, args, layer) {
  const { action: a, time } = args, { u, grab, slam, clean, missed } = graspTimeline(a);
  const { tx, ty, ratio } = local(args), lift = held(a) || { x: 0, y: 0 };
  const centre = [tx - lift.x, ty - .27 * ratio - lift.y];
  const emerge = Math.min(1, easeOutBack(phase(u, 0, .17)));
  const coil = smooth(phase(u, .17, .30));
  const retract = missed ? smooth(phase(u, grab + .04, grab + .3)) : smooth(phase(u, slam + .04, slam + .2));
  const vanish = missed ? easeIn(phase(u, grab + .18, grab + .46)) : easeIn(phase(u, slam + .12, .985));
  if (layer === "back") {
    shadowPool(c, time, pulse(phase(u, 0, .98)), coil);
  }
  for (let i = 0; i < 6; i++) {
    if ((i % 2 ? "front" : "back") !== layer) continue;
    const spread = [(i % 2 ? .03 : -.03) * ratio, mix(-.15, .13, i / 5) * ratio];
    const wrap = clean ? smooth(phase(u, grab, grab + .08)) : 0;
    const orbit = i * 1.05 + 1.2;
    const point = [centre[0] + mix(spread[0], Math.cos(orbit) * .13 * ratio, wrap), centre[1] + mix(spread[1], Math.sin(orbit) * .17 * ratio, wrap)];
    const strike = easeIn(phase(u, grab - .115 + i * .009, grab - .004)) ** .8;
    let pose = lerpPose(fanPose(i, time), fanPose(i, time, 1), coil);
    pose = lerpPose(pose, reachPose(i, point), strike);
    pose = lerpPose(pose, fanPose(i, time), retract);
    const settled = strike >= 1 && retract <= 0;
    const points = limbPath(pose, { grow: emerge * (1 - vanish), amp: settled ? .009 : mix(.024, .012, strike), waves: settled ? 2.4 : 1.6,
      shift: time * (settled ? 14 : 5) + i * 1.3, anchorTip: strike > .5 && retract < .5 });
    drawLimb(c, points, mix(.052, .044, i / 5), INK, { seed: i + 3 });
  }
  if (layer !== "front") return true;
  // Coils across the target's body while it is held.
  if (clean && u >= grab && u < slam + .05) {
    const grip = smooth(phase(u, grab, grab + .08)) * (1 - phase(u, slam, slam + .05));
    const squeeze = 1 + .05 * Math.sin(time * 22);
    c.save(); c.globalAlpha *= grip; c.lineCap = "round";
    for (let band = 0; band < 3; band++) {
      const y = centre[1] + (band - 1) * .095 * ratio, half = .145 * ratio * squeeze, sag = (band % 2 ? -.035 : .045) * ratio;
      for (const [color, width] of [[INK.rim, .056], [INK.body, .04]]) {
        c.beginPath(); c.moveTo(centre[0] - half, y - sag * .4);
        c.quadraticCurveTo(centre[0], y + sag, centre[0] + half, y - sag * .4);
        c.strokeStyle = color; c.lineWidth = width * ratio; c.stroke();
      }
    }
    c.restore();
  }
  // The slam is only shown when the grab really connected.
  if (clean) {
    const shock = phase(u, slam, slam + .22);
    if (shock > 0 && shock < 1) {
      c.save(); c.globalAlpha *= 1 - shock;
      ringStroke(c, tx, ty - .01, .08 + .34 * easeOut(shock), .02 + .075 * easeOut(shock), INK.rim, .03 * (1 - shock));
      ringStroke(c, tx, ty - .01, .05 + .22 * easeOut(shock), .012 + .05 * easeOut(shock), INK.light, .014 * (1 - shock));
      c.restore();
      drawBurst(c, tx, ty - .02, shock, INK, { count: 12, reach: .36, seed: 9, aim: -Math.PI / 2, spread: 2.5, gravity: .22, size: .04 });
    }
  }
  return true;
}

function shadowPool(c, time, power, strength = 0) {
  c.save(); c.globalAlpha *= power;
  c.save(); c.scale(1, .2); softDisc(c, -.02, 0, .36 + .08 * strength, "rgba(22,8,40,.9)", .8); c.restore();
  softDisc(c, BACK[0], BACK[1] - .05, .3 + .05 * Math.sin(time * 9), "rgba(168,85,247,.6)", .28 + .22 * strength);
  c.restore();
}

// Six Tentacles: fan out, draw back, then all six spear the target at once.
function lash(c, args, layer) {
  const { action: a, time } = args, u = clamp01(a.t / a.duration), contact = a.contacts[0];
  const { tx, ty, ratio } = local(args), centre = [tx, ty - .27 * ratio];
  const emerge = Math.min(1, easeOutBack(phase(u, 0, .16)));
  const coil = smooth(phase(u, .2, contact - .12));
  const retract = smooth(phase(u, contact + .13, contact + .32));
  const vanish = easeIn(phase(u, contact + .24, .97));
  if (layer === "back") shadowPool(c, time, pulse(phase(u, 0, .98)), coil);
  for (let i = 0; i < 6; i++) {
    if ((i % 2 ? "front" : "back") !== layer) continue;
    const point = [centre[0] + (i % 2 ? .02 : -.02) * ratio, centre[1] + mix(-.2, .17, i / 5) * ratio];
    const strike = easeIn(phase(u, contact - .1 + i * .008, contact - .004)) ** .8;
    let pose = lerpPose(fanPose(i, time), fanPose(i, time, 1), coil);
    pose = lerpPose(pose, reachPose(i, point), strike);
    pose = lerpPose(pose, fanPose(i, time), retract);
    const planted = strike >= 1 && retract <= 0;
    const points = limbPath(pose, { grow: emerge * (1 - vanish), amp: planted ? .012 : mix(.024, .012, strike), waves: planted ? 2.6 : 1.6,
      shift: time * (planted ? 18 : 5) + i * 1.3, anchorTip: strike > .5 && retract < .5 });
    drawLimb(c, points, mix(.054, .046, i / 5), INK, { seed: i + 11 });
  }
  return true;
}

// Eclipse Coil: the six tentacles grow straight into a cocoon around the
// body, three over the horns and three across the legs, and hold there.
function coilPose(i, time) {
  const lane = Math.floor(i / 2), sway = .012 * Math.sin(time * 5 + i);
  if (i % 2) return [BACK, [-.3 - lane * .04, -.66 + lane * .07], [.36 - lane * .03, -.7 + lane * .16], [.17 + sway, -.42 + lane * .15]];
  return [BACK, [-.34 + lane * .03, -.02 - lane * .02], [.38 - lane * .04, -lane * .1], [.19 + sway, -.1 - lane * .1]];
}
function coil(c, args, layer) {
  const { action: a, time } = args, u = clamp01(a.t / a.duration);
  const grow = Math.min(1, easeOut(phase(u, 0, .24))) * (1 - easeIn(phase(u, .86, 1)));
  if (layer === "back") {
    const power = pulse(phase(u, .03, .97));
    c.save(); c.globalAlpha *= power;
    softDisc(c, 0, -.3, .5, "rgba(18,6,34,.95)", .5);
    for (let i = 0; i < 3; i++) ringStroke(c, 0, -.3, .38 + i * .03, .42 + i * .03, i === 1 ? INK.light : INK.rim, .012, time * (3 + i) + i * 2, time * (3 + i) + i * 2 + 2.2);
    c.restore();
    return;
  }
  const held = u > .25 && u < .875;
  for (let i = 0; i < 6; i++) {
    const points = limbPath(coilPose(i, time), { grow, amp: held ? .008 : .02, waves: 2, shift: time * (held ? 9 : 5) + i });
    drawLimb(c, points, .062 - Math.floor(i / 2) * .004, INK, { seed: i + 21 });
  }
}

// ── Entry points ────────────────────────────────────────────────────────────
// Returns true when the move was fully drawn here; false leaves the stock
// effect in place (guards, projectiles, steps and ground techniques).
export function draw(c, args, layer) {
  const a = args.action, key = techniqueIdentity(a.technique);
  if (a.move === "step" || a.kind === "projectile" || a.kind === "area" || a.kind === "support") return false;
  if (a.move === "guard" && key !== COIL) return false;
  // Dark Blade's approved sword cels already carry the blade and its trails.
  if (key === BLADE) return true;
  c.save(); c.translate(args.x, args.y); c.scale(args.size * a.dir, args.size);
  let handled = true;
  // The stock guard arc is still drawn in front of the cocoon.
  if (key === COIL) { coil(c, args, layer); handled = false; }
  else if (key === GRASP) grasp(c, args, layer);
  else if (key === TENTACLES) lash(c, args, layer);
  else if (a.kind === "melee") { if (layer === "front") claws(c, args); }
  else handled = false;
  c.restore();
  return handled;
}

// Ghost poses trail a melee rush. Strength is 0 when nothing should be drawn.
export function afterimage(act) {
  return act?.kind === "melee" && act.phase === "approach" && act.travelled > .012 ? Math.min(1, act.travelled / .08) : 0;
}
export const GHOST_COLOR = INK.glow;

export function impactLife(action) {
  const key = techniqueIdentity(action.technique);
  return key === BLADE ? .42 : key === GRASP ? .3 : action.kind === "melee" ? .36 : .2;
}

// Marks left on the target. Drawn in screen pixels at the point of contact.
export function impact(c, hit, x, y, span) {
  if (hit.kind !== "melee") return false;
  const u = clamp01(1 - hit.life / (hit.duration || .2)), dir = hit.dir || 1, odd = (hit.n || 1) % 2 === 0;
  c.save(); c.translate(x, y); c.scale(span * dir, span);
  softDisc(c, 0, 0, .1 * (1 - u * .5), "rgba(226,188,255,.95)", (1 - u) ** 2 * (hit.blocked ? .4 : .9));
  if (hit.blocked) {
    ringStroke(c, 0, 0, .03 + .06 * easeOut(u), .03 + .06 * easeOut(u), INK.light, .006 * (1 - u));
    c.restore(); return true;
  }
  const grow = easeOut(phase(u, 0, .22)), fade = 1 - phase(u, .45, 1);
  c.globalAlpha *= fade;
  if (hit.technique === BLADE) {
    const angle = odd ? -.75 : .7;
    diamond(c, 0, 0, angle, .2 * grow, .013, INK.rim);
    diamond(c, 0, 0, angle + Math.PI, .2 * grow, .013, INK.rim);
    diamond(c, 0, 0, angle, .17 * grow, .006, INK.white);
    diamond(c, 0, 0, angle + Math.PI, .17 * grow, .006, INK.white);
    drawBurst(c, 0, 0, u, INK, { count: 12, reach: .16, seed: hit.n, aim: angle, spread: 1.3, size: .018 });
  } else if (hit.technique === TENTACLES) {
    for (let i = 0; i < 6; i++) {
      const angle = mix(-.9, .9, i / 5), px = Math.cos(angle + Math.PI) * .05 * (1 - grow), py = (i - 2.5) * .022;
      diamond(c, px, py, angle * .4, .05 * grow, .008, i % 2 ? INK.light : INK.rim);
    }
    ringStroke(c, 0, 0, .025 + .04 * grow, .025 + .04 * grow, INK.rim, .006 * (1 - u));
  } else if (hit.technique === GRASP) {
    ringStroke(c, 0, 0, .02 + .035 * grow, .02 + .035 * grow, INK.light, .006 * (1 - u));
    drawBurst(c, 0, 0, u, INK, { count: 8, reach: .09, seed: hit.n + 5, size: .014 });
  } else {
    // Three parallel talon marks, raked in the direction of the swing.
    const angle = hit.move === "heavy" ? -.95 : odd ? -.85 : .85, scale = hit.move === "heavy" || hit.move === "signature" ? 1.35 : 1;
    c.save(); c.rotate(angle);
    for (let n = -1; n <= 1; n++) {
      const length = (.085 - Math.abs(n) * .012) * scale * grow;
      diamond(c, 0, n * .026 * scale, 0, length, .0085, INK.rim);
      diamond(c, 0, n * .026 * scale, Math.PI, length, .0085, INK.rim);
      diamond(c, 0, n * .026 * scale, 0, length * .8, .0035, INK.white);
      diamond(c, 0, n * .026 * scale, Math.PI, length * .8, .0035, INK.white);
    }
    c.restore();
    drawBurst(c, 0, 0, u, INK, { count: 9, reach: .13 * scale, seed: hit.n + 1, aim: angle, spread: 2.2, size: .017 });
    if (hit.move === "signature") ringStroke(c, 0, 0, .06 + .12 * grow, .06 + .12 * grow, INK.rim, .012 * (1 - u));
  }
  c.restore();
  return true;
}
