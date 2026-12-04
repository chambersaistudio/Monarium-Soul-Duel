// Umbrelet's move choreography.
//
// Build: an upright clawed skirmisher — three talons per hand, a barbed tail,
// six shadow tentacles that unfold from its back, and a manifested dark blade.
// Every attack here comes from one of those parts. Nothing fires from a body
// part Umbrelet does not have.
//
// Body poses are the approved cels. Claws, tentacles and the blade are drawn
// here so they can reach the real target position and move at full frame rate.
import { techniqueIdentity } from "../technique-identity.js";
import {
  TAU, clamp01, mix, phase, smooth, easeOut, easeIn, easeOutBack, pulse, rand,
  lerpPose, limbPath, drawLimb, drawSlash, drawBurst, diamond, ringStroke, softDisc,
} from "./kit.js";

const INK = Object.freeze({ body: "#100818", rim: "#a855f7", light: "#e2bcff", glow: "#8b3dff", white: "#fbf1ff" });
// One source pixel of a 1.75× action cel, measured from the shared foot anchor.
const PX = 1.75 / 512;
const at = (x, y) => [x * PX, y * PX];
// Front-hand positions on the approved claw poses (source frame → hand).
const HAND = { 1: at(65, -70), 2: at(80, -75), 3: at(92, -82), 4: at(45, -68), 5: at(85, -80), 6: at(95, -86), 7: at(86, -78), 8: at(65, -70) };
const RAISED_HAND = at(-75, -100);
const BACK = at(-20, -76);
const CHEST = -.27;

export const GRASP = "umbrelet-umbral-grasp";
export const BLADE = "dark-blade";
const TENTACLES = "umbrelet-six-tentacles";
const COIL = "umbrelet-coil-guard";
const CLAW_COMBO = "umbrelet-claw-combo";
// Body cel shown in each eighth of the blade action (claw source frames).
export const BLADE_POSES = Object.freeze([8, 4, 2, 3, 4, 7, 7, 1]);

const celIndex = (a, t) => a.phase === "approach" ? 1 : Math.min(7, Math.floor(t * 8));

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
    const power = pulse(phase(u, 0, .98));
    c.save(); c.globalAlpha *= power;
    c.save(); c.scale(1, .2); softDisc(c, -.02, 0, .34 + .1 * coil, "rgba(22,8,40,.9)", .8); c.restore();
    softDisc(c, BACK[0], BACK[1] - .05, .3 + .05 * Math.sin(time * 9), "rgba(168,85,247,.6)", .28 + .22 * coil);
    c.restore();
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

// The approved Six Tentacles cels already contain the limbs. Add only the
// shadow they rise from and the six separate points of contact.
function tentacleStrike(c, args, layer) {
  const { action: a, time } = args, u = clamp01(a.t / a.duration), contact = a.contacts[0];
  const { tx, ratio } = local(args);
  if (layer === "back") {
    const power = pulse(phase(u, .06, .94));
    c.save(); c.globalAlpha *= power;
    c.save(); c.scale(1, .2); softDisc(c, 0, 0, .42, "rgba(22,8,40,.9)", .8); c.restore();
    softDisc(c, BACK[0], -.3, .4 + .05 * Math.sin(time * 10), "rgba(139,61,255,.5)", .4);
    c.restore();
    return true;
  }
  if (a.phase === "startup" || a.phase === "approach") return true;
  const stab = phase(u, contact - .07, contact + .16);
  if (stab > 0 && stab < 1) {
    c.save(); c.globalAlpha *= 1 - phase(stab, .55, 1);
    for (let i = 0; i < 6; i++) {
      const y = CHEST + mix(-.2, .17, i / 5) * ratio, reach = easeOut(phase(stab, i * .035, .4 + i * .035));
      const x = mix(.3, tx - .03, reach);
      diamond(c, x, mix(CHEST - .12 + i * .04, y, reach), Math.atan2(y - CHEST, tx) * .5, .12, .014, INK.rim);
      diamond(c, x, mix(CHEST - .12 + i * .04, y, reach), Math.atan2(y - CHEST, tx) * .5, .1, .008, INK.body);
    }
    c.restore();
  }
  return true;
}

function coilAura(c, args, layer) {
  if (layer !== "back") return false;
  const { action: a, time } = args, u = clamp01(a.t / a.duration), power = pulse(phase(u, .05, .95));
  c.save(); c.globalAlpha *= power;
  softDisc(c, 0, -.3, .5, "rgba(18,6,34,.95)", .55);
  for (let i = 0; i < 3; i++) ringStroke(c, 0, -.3, .36 + i * .03, .4 + i * .03, i === 1 ? INK.light : INK.rim, .012, time * (3 + i) + i * 2, time * (3 + i) + i * 2 + 2.2);
  c.restore();
  return false;
}

// ── Dark Blade ──────────────────────────────────────────────────────────────
// A manifested saber: black body, lit edge, barbs along the spine near the
// grip. The grip follows the hand of whichever body pose is on screen.
// Outline traced from the approved blade sprite, in blade lengths: x runs
// from the grip to the tip, negative y is the spine. A slim saber with three
// flame licks along the spine, one barb near the tip and a smooth belly.
const SPINE = [
  [.009, -.041], [.115, -.0485], [.172, -.077], [.197, -.047], [.27, -.038], [.305, -.0545], [.328, -.024],
  [.427, -.024], [.444, -.0486], [.467, -.024], [.671, -.019], [.676, -.044], [.709, -.0095],
];
function bladeShape(c, L) {
  const at = i => [SPINE[i][0] * L, SPINE[i][1] * L];
  c.beginPath();
  c.moveTo(0, .006 * L);
  c.lineTo(...at(0)); c.lineTo(...at(1));
  // Each lick rises in a curve to a cusp, then scoops back down to the spine.
  for (const [base, peak, valley] of [[1, 2, 3], [4, 5, 6], [7, 8, 9]]) {
    c.lineTo(...at(base));
    c.quadraticCurveTo((SPINE[peak][0] - .03) * L, (SPINE[peak][1] + .004) * L, ...at(peak));
    c.quadraticCurveTo((SPINE[peak][0] - .002) * L, (SPINE[valley][1] - .006) * L, ...at(valley));
  }
  c.lineTo(...at(10)); c.lineTo(...at(11)); c.lineTo(...at(12));
  c.quadraticCurveTo(.86 * L, -.012 * L, L, 0);
  c.quadraticCurveTo(.5 * L, .014 * L, 0, .006 * L);
  c.closePath();
}
function drawBlade(c, grip, angle, length, alpha = 1) {
  if (length <= .01 || alpha <= 0) return;
  c.save(); c.translate(grip[0], grip[1]); c.rotate(angle); c.globalAlpha *= alpha;
  c.lineJoin = "round"; c.lineCap = "round";
  // Pommel: a short tang behind the fist ending in a lit ring, as on the sprite.
  c.beginPath(); c.moveTo(0, -.004); c.lineTo(-.15 * length, -.03 * length);
  c.strokeStyle = INK.rim; c.lineWidth = .012; c.stroke();
  ringStroke(c, -.175 * length, -.037 * length, .022 * length, .022 * length, INK.light, .006);
  c.save(); c.globalAlpha *= .24;
  bladeShape(c, length); c.strokeStyle = INK.glow; c.lineWidth = .04; c.stroke();
  c.restore();
  bladeShape(c, length); c.strokeStyle = INK.rim; c.lineWidth = .015; c.stroke();
  c.fillStyle = INK.body; c.fill();
  c.strokeStyle = INK.light; c.lineWidth = .0045; c.stroke();
  c.restore();
}
const BLADE_LENGTH = .43;
// Blade angles keep the tip above the ground line in every pose.
const CUT_DOWN = [-1.9, .55], CUT_UP = [.6, -1.3];
function bladeState(a) {
  const u = clamp01(a.t / a.duration), pose = BLADE_POSES[celIndex(a, u)];
  const [first, second] = a.contacts;
  let grip = HAND[pose], angle = .3, length = BLADE_LENGTH;
  if (a.phase === "approach" || (u >= .125 && u < .25)) angle = 2.85;
  else if (u < .125) length *= easeOut(phase(u, .015, .11));
  else if (pose === 2) { grip = RAISED_HAND; angle = -2.25 - .12 * Math.sin(phase(u, .25, .375) * Math.PI); }
  else if (u < .5) angle = mix(CUT_DOWN[0], CUT_DOWN[1], easeOut(phase(u, first - .03, first + .03)));
  else if (u < .625) angle = mix(2.95, 3.2, smooth(phase(u, .5, .625)));
  else if (u < .875) angle = mix(CUT_UP[0], CUT_UP[1], easeOut(phase(u, second - .035, second + .025)));
  const fade = 1 - smooth(phase(u, .8, .9));
  return { u, grip, angle, length: length * mix(.4, 1, fade), alpha: fade, first, second };
}
function blade(c, args, layer) {
  const { action: a, time } = args, s = bladeState(a);
  if (layer === "back") {
    const power = pulse(phase(s.u, 0, .9));
    softDisc(c, .02, CHEST, .36 + .04 * Math.sin(time * 11), "rgba(139,61,255,.5)", .3 * power);
    return true;
  }
  if (a.phase !== "approach" && a.phase !== "startup") {
    const cuts = [
      { grip: HAND[3], from: CUT_DOWN[0], to: CUT_DOWN[1], q: phase(s.u, s.first - .03, s.first + .17) },
      { grip: HAND[7], from: CUT_UP[0], to: CUT_UP[1], q: phase(s.u, s.second - .035, s.second + .17) },
    ];
    for (const cut of cuts) {
      c.save(); c.translate(cut.grip[0], cut.grip[1]);
      drawSlash(c, { radius: BLADE_LENGTH * 1.04, from: cut.from, to: cut.to, width: .12, q: cut.q, ink: INK });
      drawSlash(c, { radius: BLADE_LENGTH * .72, from: cut.from + .1, to: cut.to - .1, width: .045, q: cut.q - .04, ink: INK, alpha: .8 });
      c.restore();
    }
  }
  drawBlade(c, s.grip, s.angle, s.length, s.alpha);
  // Ignition sparks, then a glint at the top of each wind-up.
  const ignite = phase(s.u, .01, .14);
  if (ignite > 0 && ignite < 1) drawBurst(c, s.grip[0] + .1, s.grip[1], ignite, INK, { count: 7, reach: .2, seed: 4, aim: .3, spread: 1.6, gravity: -.05, size: .028 });
  for (const [from, to] of [[.27, .37], [.52, .62]]) {
    const glint = pulse(phase(s.u, from, to));
    if (glint <= 0) continue;
    const tip = [s.grip[0] + Math.cos(s.angle) * s.length, s.grip[1] + Math.sin(s.angle) * s.length];
    diamond(c, tip[0], tip[1], 0, .09 * glint, .012 * glint, INK.white);
    diamond(c, tip[0], tip[1], Math.PI / 2, .09 * glint, .012 * glint, INK.white);
  }
  return true;
}

// ── Entry points ────────────────────────────────────────────────────────────
// Returns true when the move was fully drawn here; false leaves the stock
// effect in place (guards, projectiles, steps and ground techniques).
export function draw(c, args, layer) {
  const a = args.action, key = techniqueIdentity(a.technique);
  if (a.move === "step" || a.kind === "projectile" || a.kind === "area" || a.kind === "support") return false;
  if (key === COIL) return coilAura(c, args, layer);
  if (a.move === "guard") return false;
  c.save(); c.translate(args.x, args.y); c.scale(args.size * a.dir, args.size);
  let handled = true;
  if (key === GRASP) grasp(c, args, layer);
  else if (key === BLADE) blade(c, args, layer);
  else if (key === TENTACLES) tentacleStrike(c, args, layer);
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
