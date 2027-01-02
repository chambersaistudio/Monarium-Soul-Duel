// @ts-nocheck
// How calm does a duel between two people look? Plays one over an uneven connection, as
// tools/net-play.mjs does, and measures on one of the two screens how far a fighter is moved
// in a single frame by a correction (somebody's press turned out to belong a few ticks back).
//   node --import tsx tools/net-smooth.ts [one way in ms] [jitter in ms]
import './balance-dom.mjs';
import { NetDuel } from '../v2/net-duel.js';
import { placeOnScreen } from '../v2/arena-space.js';
import { combatPose } from '../v2/combat-rules.js';
import { player, rng, teams } from './net-play.mjs';

// Where both stand on a screen with this much room, in duel widths.
const seen = (d, room) => { const two = ['p', 'e'].map(s => d.shown[s]); if (d.slip) ['p', 'e'].forEach((s, i) => { two[i].slip = d.slip[s]; }); const place = placeOnScreen(two[0], two[1], room), at = two.map(a => place(combatPose(a).x)); for (const a of two) delete a.slip; return at; };
export function measure({ seed, lag, jitter, room = .25, most = 60 * 90 }) {
  const match = { teams: teams(seed), seed, even: true }, r = rng(seed * 31 + 7), wires = [[], []], last = [0, 0]; let now = 0, over = 0;
  const send = seat => m => { const at = last[seat] = Math.max(last[seat], now + lag + r() * jitter); wires[seat].push({ at, m: JSON.parse(JSON.stringify(m)) }); };
  const ends = [0, 1].map(seat => { const d = new NetDuel({ match, seat, send: send(seat), onEnd: () => over++ }); d.lag = lag / 2; d.loading = false; d.glassRoom = room; return d; });
  const hands = [player(seed), player(seed + 500)], done = [0, 0], jumps = [], rate = { frames: 0, redos: 0 };
  let before = null; const redo = ends[0].redo; ends[0].redo = function () { rate.redos++; this.fixed = true; return redo.call(this); };
  for (let f = 0; f < most && over < 2; f++) {
    now = f * 1000 / 60;
    for (const s of [0, 1]) {
      while (wires[1 - s].length && wires[1 - s][0].at <= now) ends[s].take(wires[1 - s].shift().m);
      const d = ends[s], from = d.at; for (let k = done[s]; k < from; k++) for (const w of hands[s](k)) d.tap(w); done[s] = Math.max(done[s], from);
      d.update(1 / 60);
      if (s === 0) { rate.frames++; const at = seen(d, room); if (before && d.fixed) jumps.push(...at.map((x, i) => Math.abs(x - before[i]))); d.fixed = false; before = at; }
    }
  }
  return { jumps, ...rate };
}
if (process.argv[1]?.endsWith('net-smooth.ts')) {
  const lag = Number(process.argv[2] ?? 70), jitter = Number(process.argv[3] ?? 40), all = []; let frames = 0, redos = 0;
  for (let seed = 1; seed <= 12; seed++) { const m = measure({ seed, lag, jitter }); all.push(...m.jumps); frames += m.frames; redos += m.redos; }
  all.sort((a, b) => a - b); const at = q => (all[Math.floor(all.length * q)] * 100).toFixed(1);
  console.log(`one way ${lag} ms: ${(redos / frames * 60).toFixed(2)} corrections a second; moved in one frame, in % of the duel's width: half ${at(.5)}, 90% ${at(.9)}, 99% ${at(.99)}, most ${(all.at(-1) * 100).toFixed(1)}; over 5%: ${all.filter(x => x > .05).length} of ${all.length}`);
}
