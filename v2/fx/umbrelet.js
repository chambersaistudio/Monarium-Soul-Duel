// Umbrelet's move choreography.
//
// Build: an upright clawed skirmisher — three talons per hand, a barbed tail,
// a slim dark blade, and the Umbra Tails: six thick shadow tails that unfold
// from his back, three to a side, heavy in the middle and pointed at the tip.
// Every attack here comes from one of those parts. Nothing fires from a body
// part Umbrelet does not have.
//
// The body is drawn (pose sheets a, b, s and t, played by choreo-tracks.js).
// Claw trails and the Umbra Tails are drawn here so they can reach the real
// target position and move at full frame rate.
import { techniqueIdentity } from "../technique-identity.js";
import { hitCues } from "../choreo.js";
import {
  TAU, clamp01, mix, phase, smooth, easeOut, easeIn, easeOutBack, pulse,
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
const SWING_FOR = { lunge: "rake", sweep: "up", rise: "rise", slam: "down", jab: "down" };
function clawStyles(actor, a) {
  // The swing follows the pose the body is actually in.
  const cues = hitCues(actor.id, a, actor.basicCount);
  if (cues) return cues.hits.map(hit => SWING_FOR[hit.motion] || "rake");
  const key = techniqueIdentity(a.technique);
  if (key === CLAW_COMBO) return ["down", "up"];
  if (a.move === "signature") return a.contacts.map(() => "cross");
  if (a.move === "heavy") return a.contacts.map(() => "rise");
  if (a.technique) return a.contacts.map((_, i) => i % 2 ? "up" : "rake");
  return a.contacts.map((_, i) => (actor.basicCount + i) % 2 ? "down" : "up");
}
const SWINGS = {
  // Thicker and slower than a claw rake: both hands coming down.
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

// ── The Umbra Tails (shared by strike, throw and cocoon) ─────────────────────
// Like a nine-tails' tails: narrow where they leave the back, thickest past the
// middle, then a long point.
const tailShape = s => s < .45 ? mix(.52, 1, smooth(s / .45)) : (1 - ((s - .45) / .55) ** 1.9) ** .9;
const tail = (c, points, width, seed) => drawLimb(c, points, width, INK, { seed, flecks: 7, taper: tailShape });
// Odd tentacles arc high over the horns and are drawn in front; even ones
// sweep low behind both fighters. That split is what makes a wrap read as
// going around the target instead of lying on top of it.
// The fan opens three to each side of the body. Even tentacles (drawn behind)
// take the opponent's side so they never cross Umbrelet's face.
const FAN_ANGLES = [.42, 1.9, .86, 2.34, 1.3, 2.78];
function fanPose(i, time, tighten = 0) {
  const side = i % 2 ? 1 : -1;
  const angle = FAN_ANGLES[i] + .08 * Math.sin(time * 2.3 + i * 1.7) + tighten * .2 * side;
  const length = (.60 + .05 * Math.cos(FAN_ANGLES[i] * 2)) * (1 - tighten * .2);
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
  const u = clamp01(a.t / a.duration), grab = a.contacts[0], land = a.contacts[1] ?? .8, release = a.throwAt ?? .62;
  const clean = Boolean(a.clean), past = u >= grab;
  return { u, grab, release, land, clean, missed: past && !clean };
}
// Where a caught target is held, in attacker units: +x is toward Umbrelet.
// Lifted overhead, swung back, then flung in a tumbling arc to its own side.
export function held(act) {
  if (techniqueIdentity(act?.technique) !== GRASP || !act.clean) return null;
  const { u, grab, release, land } = graspTimeline(act);
  if (u < grab) return null;
  if (u < release) {
    const lift = easeOut(phase(u, grab, grab + .16)), wind = smooth(phase(u, grab + .14, release));
    return { x: .04 * lift + .20 * wind, y: .27 * lift + .05 * wind + .010 * Math.sin(u * 90), tilt: -.30 * lift - .45 * wind };
  }
  const fly = phase(u, release, land);
  if (fly < 1) return { x: .24 * (1 - fly) ** 2, y: .32 * (1 - fly) + .20 * Math.sin(Math.PI * fly), tilt: -.75 * (1 - fly) - TAU * fly };
  const settle = phase(u, land, land + .09);
  return settle < 1 ? { x: 0, y: .07 * Math.sin(Math.PI * settle), tilt: .10 * Math.sin(Math.PI * settle) } : null;
}
function grasp(c, args, layer) {
  const { action: a, time } = args, { u, grab, release, land, clean, missed } = graspTimeline(a);
  const { tx, ty, ratio } = local(args), lift = held(a) || { x: 0, y: 0 };
  // Before the catch the tails wait, open like a trap, just in front of him.
  const near = Math.min(tx, .52), centre = clean ? [tx - lift.x, ty - .27 * ratio - lift.y] : [near, -.28];
  const emerge = Math.min(1, easeOutBack(phase(u, 0, .14)));
  const coil = smooth(phase(u, .12, grab - .03));
  const open = missed ? smooth(phase(u, (a.liveUntil ?? grab) , (a.liveUntil ?? grab) + .14)) : smooth(phase(u, release, release + .10));
  const vanish = missed ? easeIn(phase(u, (a.liveUntil ?? grab) + .05, .97)) : easeIn(phase(u, release + .16, .985));
  if (layer === "back") shadowPool(c, time, pulse(phase(u, 0, .98)), coil);
  // Holding someone overhead, every tail stays behind him: his face is clear.
  const overhead = clean && u > grab + .05;
  for (let i = 0; i < 6; i++) {
    if ((i % 2 && !overhead ? "front" : "back") !== layer) continue;
    const spread = [(i % 2 ? .03 : -.03) * ratio, mix(-.16, .14, i / 5) * ratio];
    const wrap = clean ? smooth(phase(u, grab, grab + .06)) : 0, orbit = i * 1.05 + 1.2;
    const point = [centre[0] + mix(spread[0], Math.cos(orbit) * .14 * ratio, wrap), centre[1] + mix(spread[1], Math.sin(orbit) * .18 * ratio, wrap)];
    const strike = easeIn(phase(u, grab - .10 + i * .008, grab - .004)) ** .8;
    let pose = lerpPose(fanPose(i, time), fanPose(i, time, 1), coil);
    pose = lerpPose(pose, reachPose(i, point), strike);
    pose = lerpPose(pose, fanPose(i, time), open);
    const settled = strike >= 1 && open <= 0;
    const points = limbPath(pose, { grow: emerge * (1 - vanish), amp: settled ? .010 : mix(.026, .012, strike), waves: settled ? 2.2 : 1.5,
      shift: time * (settled ? 13 : 5) + i * 1.3, anchorTip: strike > .5 && open < .5 });
    tail(c, points, mix(.092, .080, i / 5), i + 3);
  }
  if (layer !== "front" || !clean) return true;
  // Coils across the body for as long as it is held.
  if (u >= grab && u < release + .015) {
    const grip = smooth(phase(u, grab, grab + .06)), squeeze = 1 + .05 * Math.sin(time * 22);
    c.save(); c.globalAlpha *= grip; c.translate(centre[0], centre[1]); c.rotate((lift.tilt || 0) * -1); c.lineCap = "round";
    for (let band = 0; band < 3; band++) {
      const y = (band - 1) * .105 * ratio, half = .15 * ratio * squeeze, sag = (band % 2 ? -.035 : .045) * ratio;
      for (const [color, width] of [[INK.rim, .078], [INK.body, .058]]) {
        c.beginPath(); c.moveTo(-half, y - sag * .4); c.quadraticCurveTo(0, y + sag, half, y - sag * .4);
        c.strokeStyle = color; c.lineWidth = width * ratio; c.stroke();
      }
    }
    c.restore();
  }
  // Streaks behind the thrown body, then the landing.
  const fly = phase(u, release, land);
  if (fly > 0 && fly < 1) { c.save(); c.globalAlpha *= Math.sin(Math.PI * fly) * .8; for (let i = 0; i < 4; i++) diamond(c, centre[0] - .16 - i * .05, centre[1] + (i - 1.5) * .09, mix(-.5, .7, fly), .20, .014, i % 2 ? INK.light : INK.rim); c.restore(); }
  const shock = phase(u, land, land + .20);
  if (shock > 0 && shock < 1) {
    c.save(); c.globalAlpha *= 1 - shock;
    ringStroke(c, tx, ty - .01, .08 + .40 * easeOut(shock), .02 + .085 * easeOut(shock), INK.rim, .034 * (1 - shock));
    ringStroke(c, tx, ty - .01, .05 + .26 * easeOut(shock), .012 + .06 * easeOut(shock), INK.light, .016 * (1 - shock));
    c.restore();
    drawBurst(c, tx, ty - .02, shock, INK, { count: 14, reach: .42, seed: 9, aim: -Math.PI / 2, spread: 2.5, gravity: .22, size: .045 });
  }
  return true;
}

function shadowPool(c, time, power, strength = 0) {
  c.save(); c.globalAlpha *= power;
  c.save(); c.scale(1, .2); softDisc(c, -.02, 0, .36 + .08 * strength, "rgba(22,8,40,.9)", .8); c.restore();
  softDisc(c, BACK[0], BACK[1] - .05, .3 + .05 * Math.sin(time * 9), "rgba(168,85,247,.6)", .28 + .22 * strength);
  c.restore();
}

// Umbra Barrage: the three left tails, the three right tails, then all six.
function lash(c, args, layer) {
  const { action: a, time } = args, u = clamp01(a.t / a.duration), marks = a.contacts, first = marks[0], last = marks.at(-1);
  const { tx, ty, ratio } = local(args), centre = [tx, ty - .27 * ratio];
  const emerge = Math.min(1, easeOutBack(phase(u, 0, .16)));
  const coil = smooth(phase(u, .16, first - .10));
  const vanish = easeIn(phase(u, last + .14, .97));
  if (layer === "back") shadowPool(c, time, pulse(phase(u, 0, .98)), coil);
  const thrust = at => u < at ? easeIn(phase(u, at - .10, at - .004)) ** .8 : 1 - smooth(phase(u, at + .045, at + .14));
  for (let i = 0; i < 6; i++) {
    if ((i % 2 ? "front" : "back") !== layer) continue;
    const lane = Math.floor(i / 2), mine = marks.filter((_, n) => n === marks.length - 1 || n % 2 !== i % 2);
    const strike = Math.max(...mine.map(at => thrust(at + (lane - 1) * .006)));
    const high = mix(-.22, .18, i / 5) * ratio;
    const point = [centre[0] + (i % 2 ? .04 : -.02) * ratio, centre[1] + high];
    let pose = lerpPose(fanPose(i, time), fanPose(i, time, 1), coil);
    pose = lerpPose(pose, reachPose(i, point), strike);
    const planted = strike > .98;
    const points = limbPath(pose, { grow: emerge * (1 - vanish), amp: planted ? .010 : mix(.028, .010, strike), waves: planted ? 2.4 : 1.5,
      shift: time * (planted ? 18 : 5) + i * 1.3, anchorTip: strike > .5 });
    tail(c, points, mix(.094, .082, i / 5), i + 11);
  }
  return true;
}

// Umbra Cocoon: the six tails grow straight into a cocoon around the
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
    tail(c, points, .100 - Math.floor(i / 2) * .006, i + 21);
  }
}

// ── Entry points ────────────────────────────────────────────────────────────
// Returns true when the move was fully drawn here; false leaves the stock
// effect in place (guards, projectiles, steps and ground techniques).
export function draw(c, args, layer) {
  const a = args.action, key = techniqueIdentity(a.technique);
  if (a.move === "step" || a.kind === "projectile" || a.kind === "area" || a.kind === "support") return false;
  if (a.move === "guard" && key !== COIL) return false;
  // A blade or barbed-tail blow uses the shared contact effects.
  if (a.kind === "melee" && key !== GRASP && key !== TENTACLES) {
    const cues = hitCues(args.actor.id, a, args.actor.basicCount);
    if (cues?.hits.some(hit => hit.effect && hit.effect !== "claw")) return false;
  }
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
  if (hit.technique === BLADE || hit.move === "signature") {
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
