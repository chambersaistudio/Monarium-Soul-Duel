// Behind You (crew-lines.js): Nebul lets itself fall backwards off its own side of the screen and
// comes flying in from the other one, at the back of whoever was watching it. Then it is gone
// again, and back where it started.
import { clamp01, easeOut, smooth } from "./kit.js";
export { AMBUSH, backAt } from "../ambush.js";
import { AMBUSH, backAt } from "../ambush.js";
// Where and how it is drawn: `slide` in body heights along `dir`, `alpha`, and which way it looks.
export function ambushView(act) {
  if (!act?.technique?.behind) return null;
  const own = act.from ?? act.dir;
  if (act.phase === "startup") return { slide: 0, side: own, alpha: 1, pose: "t3" };
  if (act.phase === "approach") {
    const s = act.approachTime, out = clamp01(s / AMBUSH.leave), inn = clamp01((s - AMBUSH.enter) / (AMBUSH.time - AMBUSH.enter));
    if (s < AMBUSH.leave) return { slide: -2.3 * out * out, side: own, alpha: 1 - smooth(clamp01(out * 1.5 - .5)), pose: "t3", ghosts: out };
    if (s < AMBUSH.enter) return { alpha: 0, side: own, pose: "t3" };
    return { slide: 2.5 * (1 - easeOut(inn)), side: -own, alpha: clamp01(inn * 4), pose: "t4", ghosts: 1 - inn * .5 };
  }
  const t = act.t / act.duration, back = backAt(act), end = act.contacts.at(-1);
  if (t < end + .06) return { slide: 0, side: -own, alpha: 1 };
  if (t < back) return { slide: -.35 * smooth((t - end - .06) / (back - end - .06)), side: -own, alpha: 1 - smooth(clamp01((t - end - .06) / (back - end - .06))) };
  return { slide: 0, side: own, alpha: smooth(clamp01((t - back) / .12)), pose: "b1" };
}
