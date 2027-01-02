import './balance-dom.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { NET, NetDuel, buildDuel, copyDuel, duelMark, evenOut, press, readTeam } from '../v2/net-duel.js';
import { monari } from '../v2/data.js';
import { combatPose } from '../v2/combat-rules.js';
import { arch, length, times } from '../v2/exact.js';
import { rng } from './net-play.mjs';
import { player, play, teams } from './net-play.mjs';

test('the exact arithmetic is the ordinary arithmetic', () => {
  for (let t = 0; t <= 1; t += .001) assert.ok(Math.abs(arch(t) - Math.sin(Math.PI * t)) < 1e-9);
  assert.equal(times(.85, 3), .85 * .85 * .85); assert.equal(length(3, 4), 5);
});
test('a team from the wire is read carefully', () => {
  assert.deepEqual(readTeam('x'), []); assert.deepEqual(readTeam([{ id: '__proto__' }, { id: 'nobody' }, null, 5]), []);
  const team = readTeam([{ id: 'droplet', level: 9e9, bond: -4, loadout: [1, 'a'], known: 'x' }, { id: 'droplet' }, ...Object.keys(monari).slice(0, 9).map(id => ({ id, level: 12.7 }))]);
  assert.equal(team.length, NET.most); assert.equal(team[0].level, 100); assert.equal(team[0].bond, 1); assert.equal(team[1].level, 12);
  buildDuel({ teams: [team, team], seed: 1, even: false }, 'p');
});
test('an even match has one level and equal numbers', () => {
  const [a, b] = evenOut(teams(3)); assert.equal(a.length, b.length); assert.equal(new Set([...a, ...b].map(m => m.level)).size, 1);
});
test('a copy goes on exactly like the original and leaves it alone', () => {
  for (let seed = 1; seed <= 12; seed++) {
    const match = { teams: teams(seed), seed, even: true }, a = buildDuel(match, 'p'), one = player(seed), two = player(seed + 99); a.quiet = true;
    const run = (d, from, to, taps) => { for (let k = from; k < to; k++) { for (const [side, w] of taps[k] || []) press(d, side, w); d.stepSimulation(1 / 120); } };
    const taps = []; for (let k = 0; k < 4000; k++) taps.push([...one(k).map(w => ['p', w]), ...two(k).map(w => ['e', w])]);
    run(a, 0, 1500, taps); const mark = duelMark(a), b = copyDuel(a); assert.equal(duelMark(b), mark); run(b, 1500, 4000, taps); assert.equal(duelMark(a), mark, 'the original did not move'); run(a, 1500, 4000, taps); assert.equal(duelMark(a), duelMark(b), 'seed ' + seed);
  }
});
test('two devices see the same duel over a bad connection', () => {
  const results = {};
  for (let seed = 1; seed <= 14; seed++) {
    const end = play({ seed, lag: [30, 90, 160, 220][seed % 4], jitter: 40, even: seed % 2 === 0 });
    assert.deepEqual(end.apart, [], 'seed ' + seed); assert.ok(end.a.result && end.b.result, 'it ended, seed ' + seed); assert.equal(end.marks[0], end.marks[1]);
    const flip = { win: 'lose', lose: 'win', draw: 'draw' }; assert.equal(end.b.result, flip[end.a.result]); results[end.a.result] = (results[end.a.result] || 0) + 1;
    assert.ok(end.checks > 2, 'they compared notes');
  }
  assert.ok(Object.keys(results).length > 1, 'either side can win: ' + JSON.stringify(results));
});
test('my own tap shows at once, whatever the connection', () => {
  const match = { teams: teams(5), seed: 5, even: true }, d = new NetDuel({ match, seat: 1, send() {} }); d.loading = false; d.count = 0;
  d.update(1 / 60); d.beginCharge(); d.release(); d.update(1 / 60); d.update(1 / 60); d.update(1 / 60); assert.ok(d.p.act, 'it started within three frames'); assert.equal(d.p, d.shown.e); assert.equal(d.sureAt, 0);
});
test('nobody runs away from somebody who went quiet, and it goes on afterwards', () => {
  const sent = [], d = new NetDuel({ match: { teams: teams(2), seed: 2, even: true }, seat: 0, send: m => sent.push(m) }); d.loading = false; d.count = 0;
  for (let i = 0; i < 600; i++) d.update(1 / 60); assert.ok(d.at <= NET.ahead + 1); assert.ok(d.waiting > 5);
  assert.ok(sent.filter(m => m.t === 'h').length > 50, 'it still gives signs of life');
  d.take({ t: 'h', k: 400, at: 396, lag: 20 }); for (let i = 0; i < 60; i++) d.update(1 / 60); assert.ok(d.at > 150); assert.equal(d.waiting, 0);
});
test('a page that was closed comes back to the same duel', () => {
  for (const seed of [3, 8]) { const end = play({ seed, lag: 60, jitter: 20, even: true, reload: 700 }); assert.deepEqual(end.apart, []); assert.equal(end.marks[0], end.marks[1]); }
});
test('presses that make no sense are ignored', () => {
  const d = new NetDuel({ match: { teams: teams(2), seed: 2, even: true }, seat: 0, send() {} }); d.loading = false; d.count = 0;
  for (const m of [{ t: 'i', k: 1.5, w: 'strike' }, { t: 'i', k: 4, w: 'constructor' }, { t: 'i', k: 1e9, w: 'strike' }, { t: 'h', k: 'x', at: 1 }, { t: 'zzz' }]) d.take(m as any);
  assert.equal(d.theirs.length, 0); assert.equal(d.theirThrough, 0);
});
test('holding the guard and switching partners work on both sides', () => {
  for (const side of ['p', 'e']) {
    const d = buildDuel({ teams: teams(6), seed: 6, even: true }, side); press(d, side, 'guard+'); for (let i = 0; i < 240; i++) d.stepSimulation(1 / 120);
    assert.equal(d[side].act?.move, 'guard', side); press(d, side, 'guard-'); for (let i = 0; i < 160; i++) d.stepSimulation(1 / 120); assert.equal(d[side].act, null);
    const was = d[side].id; press(d, side, 'relay'); assert.notEqual(d[side].id, was); assert.equal(d[side].homeX, side === 'p' ? .23 : .77);
  }
});
test('a correction is glided over on the screen and changes nothing in the duel', () => {
  const match = { teams: teams(5), seed: 5, even: true }, d = new NetDuel({ match, seat: 0, send() {} }); d.loading = false; d.count = 0; d.take({ t: 'h', k: 1, at: 0, lag: 60 });
  for (let i = 0; i < 20; i++) d.update(1 / 60); const before = combatPose(d.e).x;
  d.take({ t: 'i', k: 2, w: 'strike' }); d.update(1 / 60); const now = combatPose(d.e).x, mark = duelMark(d.shown);
  assert.ok(Math.abs(now - before) > .01, 'the run was well on its way'); assert.ok(Math.abs(now + d.slip.e.x - before) < Math.abs(now - before) * .5, 'the picture starts where it was');
  let seen = null; d.shown.draw = function () { seen = combatPose(this.e).x; }; d.draw(); assert.ok(Math.abs(seen - now - d.slip.e.x) < 1e-9); assert.equal(d.e.slip, undefined); assert.equal(duelMark(d.shown), mark);
  for (let i = 0; i < 40; i++) d.update(1 / 60); assert.ok(Math.abs(d.slip.e.x) < .002);
});
test('a slow connection gives a tap a later place, and no promise is ever broken', () => {
  const sent = [], d = new NetDuel({ match: { teams: teams(2), seed: 2, even: true }, seat: 0, send: m => sent.push(m) }); d.loading = false; d.count = 0; d.lag = 2; assert.equal(d.delay, NET.delay); d.lag = 90; assert.equal(d.delay, NET.slow);
  let through = 0; for (let i = 0; i < 300; i++) { d.lag = i % 50 < 25 ? 90 : 2; d.take({ t: 'h', k: d.at + 30, at: d.at, lag: 5 }); if (i % 7 === 0) d.tap('step'); d.update(1 / 60); }
  for (const m of sent) if (m.t === 'i' || m.t === 'h') { assert.ok(m.k >= through, m.t + ' ' + m.k + ' after ' + through); through = m.k; }
});
