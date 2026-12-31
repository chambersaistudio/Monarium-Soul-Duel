// Two people playing each other in a test: random but repeatable fingers, and a connection
// that is slow and uneven. Also runs inside a browser page (tools/net-browsers.mjs).
import { NetDuel, duelMark } from '../v2/net-duel.js';
import { monari } from '../v2/data.js';
export const rng = seed => () => { seed = (seed + 0x9E3779B9) >>> 0; let t = seed; t = Math.imul(t ^ t >>> 16, 0x21f0aaad); t = Math.imul(t ^ t >>> 15, 0x735a2d97); return ((t ^ t >>> 15) >>> 0) / 4294967296; };
export function teams(seed) {
  const r = rng(seed * 7919), ids = Object.keys(monari), pick = () => { const team = []; const n = 2 + Math.floor(r() * 3); while (team.length < n) { const id = ids[Math.floor(r() * ids.length)]; if (!team.some(m => m.id === id)) team.push({ id, level: 5 + Math.floor(r() * 45), bond: 1 + Math.floor(r() * 9), loadout: null, known: [], ability: '', anchor: 0 }); } return team; };
  return [pick(), pick()];
}
// What the fingers do at tick k.
export function player(seed) {
  const r = rng(seed * 104729); let hold = 0, charge = 0, guard = false;
  return k => {
    const out = []; if (charge && k >= charge) { charge = 0; out.push('release'); } if (guard && k >= hold) { guard = false; out.push('guard-'); }
    if (r() < .035 && !charge && !guard) { const x = r(); if (x < .3) { out.push('charge'); charge = k + (r() < .3 ? 60 : 6); } else if (x < .65) out.push('tech' + Math.floor(r() * 4)); else if (x < .75) out.push('step'); else if (x < .87) { out.push('guard+'); guard = true; hold = k + 20 + Math.floor(r() * 150); } else if (x < .93) out.push('signature'); else if (x < .95) out.push('fire'); else if (x < .97) out.push('relay'); else out.push(r() < .7 ? 'ascend' : 'revert'); }
    return out;
  };
}
export function play({ seed, lag, jitter, even, reload = 0, most = 60 * 400 }) {
  const match = { teams: teams(seed), seed, even }, r = rng(seed * 31 + 7), wires = [[], []], logs = [{ i: [], k: 0 }, { i: [], k: 0 }], last = [0, 0], apart = [], got = {}; let now = 0, checks = 0;
  // In order, like a real socket, but never on time.
  const send = seat => m => { m = JSON.parse(JSON.stringify(m)); if (m.t === 'i') { logs[seat].i.push({ k: m.k, w: m.w }); logs[seat].k = Math.max(logs[seat].k, m.k); } if (m.t === 'h') logs[seat].k = Math.max(logs[seat].k, m.k); if (m.t === 'm') checks++; const at = last[seat] = Math.max(last[seat], now + lag + r() * jitter); wires[seat].push({ at, m }); };
  const make = seat => { const d = new NetDuel({ match, seat, send: send(seat), onEnd: (result, mark) => { got[seat] = { result, mark }; }, onApart: k => apart.push([seat, k]) }); d.lag = lag / 2; d.loading = false; return d; };
  const ends = [make(0), make(1)], hands = [player(seed), player(seed + 500)], phase = [0, 5], done = [0, 0];
  for (let f = 0; f < most && !(got[0] && got[1]); f++) {
    now = f * 1000 / 60;
    if (reload && f === reload) { const d = make(1); d.catchUp({ mine: logs[1].i.slice(), theirs: logs[0].i.slice(), mineThrough: logs[1].k, theirThrough: logs[0].k }); wires[0].length = 0; ends[1] = d; }
    for (const s of [0, 1]) {
      while (wires[1 - s].length && wires[1 - s][0].at <= now) ends[s].take(wires[1 - s].shift().m);
      if ((f + phase[s]) % 400 < 3 && r() < .5) continue; // a phone that hiccups
      const d = ends[s], from = d.at; for (let k = done[s]; k < from; k++) for (const w of hands[s](k)) d.tap(w); done[s] = Math.max(done[s], from);
      d.update(1 / 60);
    }
  }
  return { a: { result: got[0]?.result }, b: { result: got[1]?.result }, marks: [got[0]?.mark, got[1]?.mark], apart, checks, seconds: now / 1000, sure: duelMark(ends[0].sure) };
}
