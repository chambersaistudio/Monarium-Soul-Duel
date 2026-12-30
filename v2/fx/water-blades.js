// Tidelet and Tidelash's twin water blades: two mid-size blades of living water that
// grow out of the paws for a blade move. They trail behind the arm, then crack
// forward like a whip and stretch as they land. Drawn with the body's own
// transform, so they stay in the paw through every hop and squash.
import { hitCues } from "../choreo.js";
import { clamp01, mix, phase, smooth, easeOut, pulse, limbPath, drawLimb, drawBurst, TAU } from "./kit.js";
const INK = Object.freeze({ glow: "#38a8ff", rim: "#0a2a63", body: "#7fdcff", light: "#e6fbff", white: "#ffffff" });
// Where each paw is on every pose, as shares of the 512 px cel, and where its blade
// points at rest. The first is the far or back paw, drawn behind the body.
const PAWS = {
  tidelash: {
    a1: [[.34, .585, 2.75], [.87, .84, -.45]], a2: [[.335, .50, 2.6], [.935, .365, -.20]], a3: [[.43, .455, 2.9], [.855, .52, -.85]], a4: [[.30, .50, 2.6], [.805, .50, -.55]],
    a5: [[.24, .52, 2.6], [.81, .42, .10]], a6: [[.44, .52, 2.2], [.805, .48, -1.05]], b1: [[.50, .455, 2.5], [.79, .375, -1.0]], b2: [[.295, .475, 2.4], [.645, .25, -1.05]],
    b4: [[.155, .28, 3.0], [.89, .295, .12]], b5: [[.86, .33, -.45], [.905, .36, .12]], b7: [[.75, .83, .55], [.895, .83, .15]],
  },
  tidelet: {
    a1: [[.63, .85, .10], [.84, .82, -.15]], a2: [[.745, .585, .25], [.76, .575, -.30]], a3: [[.74, .85, .05], [.93, .83, -.20]], a4: [[.70, .77, .10], [.86, .68, -.30]],
    b4: [[.40, .62, 3.0], [.60, .62, .1]], b7: [[.74, .84, .15], [.94, .78, -.10]],
  },
};
const LENGTH = { tidelash: .36, tidelet: .27 };
const PAWS_OF = actor => actor.id === "tidelet" ? PAWS[actor.stage > 1 ? "tidelash" : "tidelet"] : null;
export const usesBlades = (actor, act) => Boolean(PAWS_OF(actor) && act && (act.technique ? act.technique.blades : act.move === "signature"));
// A blade is widest just past the paw and ends in a point.
const EDGE = s => Math.min(1, .30 + s * 3.6) * Math.max(0, 1 - s ** 2.6) ** .8;
function blade(c, x, y, angle, bend, length, width, time, seed, alpha) {
  const at = (r, a) => [x + Math.cos(a) * r, y + Math.sin(a) * r];
  const pose = [[x, y], at(length * .34, angle), at(length * .70, angle - bend * .45), at(length, angle - bend)];
  const points = limbPath(pose, { amp: .010, waves: 1.6, shift: time * 13 + seed * 2 });
  drawLimb(c, points, width, INK, { seed, alpha, flecks: 0, taper: EDGE });
  // The bright inside and the hard white edge of the water.
  c.save(); c.globalAlpha *= alpha; c.lineCap = "round"; c.lineJoin = "round";
  for (const [color, thick, side, from, to] of [["#2f9bff", width * .20, .24, 2, 17], ["#ffffff", width * .24, -.16, 2, 20]]) {
    c.beginPath();
    for (let i = from; i <= to && i < points.length - 1; i++) { const [ax, ay] = points[i - 1], [bx, by] = points[i + 1], l = Math.hypot(bx - ax, by - ay) || 1, w = width * side * EDGE(i / (points.length - 1)); c.lineTo(points[i][0] - (by - ay) / l * w, points[i][1] + (bx - ax) / l * w); }
    c.strokeStyle = color; c.lineWidth = thick; c.stroke();
  }
  for (let i = 0; i < 4; i++) { // drops running off the point
    const u = (time * 2.4 + i / 4 + seed * .13) % 1, p = points[Math.min(points.length - 1, 12 + i * 3)], r = width * .17 * (1 - u);
    c.globalAlpha = alpha * (1 - u); c.beginPath(); c.arc(p[0] - .03 * u, p[1] + .13 * u * u, r + .002, 0, TAU); c.fillStyle = i % 2 ? "#ffffff" : "#8fdcff"; c.fill();
  }
  c.restore();
}
// `layer` 0 is behind the body, 1 in front. The caller has moved to the feet, scaled so
// that 1 is the fighter's size, and mirrored for whoever faces left.
export function drawBlades(c, actor, pose, time, layer) {
  const act = actor.act, paws = PAWS_OF(actor)?.[pose.clip.slice(5) + (pose.frame + 1)]; if (!paws) return;
  const d = act.duration, t = clamp01(act.t / d), hits = hitCues(actor.stage > 1 ? "tidelash" : "tidelet", act, 1)?.hits || [], last = hits.at(-1)?.at ?? .6;
  // The hit this pose belongs to: the next one, until a moment after it lands.
  const n = hits.findIndex(h => t < h.at + .10), hit = n < 0 ? null : hits[n], since = hit ? (t - hit.at) * d : 1, closing = act.kind === "melee" && act.phase === "approach";
  const grow = act.kind === "melee" && act.phase !== "startup" ? 1 : easeOut(phase(t, .02, .14)), leave = smooth(phase(t, last + .12, last + .26)), alpha = grow * (1 - leave); if (alpha <= .02) return;
  const crack = closing || !hit ? 0 : phase(since, -.07, .05), whip = pulse(phase(since, -.06, .26)), long = act.technique?.blades > 1 ? act.technique.blades : 1.35;
  const [x, y, rest] = paws[layer], skin = actor.stage > 1 ? "tidelash" : "tidelet", size = LENGTH[skin], striking = !closing && hit && since > -.07;
  // Cracked from where it stands, a blade grows until its point is on the target, however
  // far away that is and however small the paw it grew from.
  const across = act.profile?.travel === 0 && striking && actor.gap ? Math.max(size * long, Math.min(3, actor.gap - (x - .5) + .06)) : 0;
  // Pulled back and trailing until the crack, a little past the mark, then settled.
  const side = layer ? 1 : -1, wind = closing ? .10 * Math.sin(time * 24 + layer) : hit && !striking ? -.25 * side : 0;
  const swing = striking ? mix(-1.55 * side, .22 * side, easeOut(crack)) * (since < .16 ? 1 : mix(1, .3, phase(since, .16, .3))) : wind, bend = striking ? mix(1.5, -.35, easeOut(crack)) * side : closing ? -.5 : .25 * side + .08 * Math.sin(time * 5 + layer);
  const aim = across ? mix(rest, .10 - .16 * side, easeOut(crack)) : rest;
  blade(c, x - .5, y - .8789, aim + swing * (across ? 1 - .6 * whip : 1), bend * (across ? .35 : 1), across ? mix(size, across, easeOut(Math.min(1, whip * 1.6))) * grow : size * grow * mix(1, long, whip), size * (across ? .26 : .20), time, layer * 3 + 1, alpha);
  if (layer && striking) drawBurst(c, x - .5 + Math.cos(aim) * (across || size * 1.1), y - .8789 + Math.sin(aim) * (across || size * 1.1), phase(since, -.01, .32), INK, { count: 9, reach: .22, seed: n + 4, aim: rest, spread: 2.2, gravity: .16, size: .026 });
}
