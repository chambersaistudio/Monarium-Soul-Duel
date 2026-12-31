import './balance-dom.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ids, monari } from '../v2/data.js';
import { Duel } from '../v2/duel.js';
import { statsAtLevel } from '../v2/practice-view.js';
import { damageScale, levelGap, shareAt } from '../v2/progression.js';
import { STATS } from '../v2/rpg-views.js';
import { reserveOf } from '../v2/aura.js';
import { BattleLog } from '../v2/battle-log.js';
import { buildDuel, press } from '../v2/net-duel.js';
import { player, teams } from './net-play.mjs';
const duel = (id: string, level: number, foe = id, foeLevel = level) => new Duel(id, foe, 'trainer', { hint() {}, finish() {} } as any, [], { partners: { [id]: { level, bondLevel: 3 } }, enemy: { level: foeLevel, bondLevel: 3 } }) as any;
test('every stat of every Monari grows from level 1 to 100, and none is close to its best early on', () => {
  for (const id of ids) for (const [key] of STATS) { const at = (l: number) => (statsAtLevel(id, l, 1) as any)[key]; let last = 0; for (const l of [1, 10, 25, 50, 75, 100]) { assert.ok(at(l) >= last, id + ' ' + key + ' ' + l); last = at(l); } assert.ok(at(7) < at(100) * .78, id + ' ' + key + ' at level 7: ' + at(7) + ' of ' + at(100)); }
});
test('the duel uses the numbers the player sees', () => {
  for (const id of ['droplet', 'voltkit', 'uvee']) for (const level of [5, 30, 100]) { const d = duel(id, level), seen: any = statsAtLevel(id, level, 1); assert.equal(d.p.stats.speed, seen.speed); assert.equal(d.p.auraMax, seen.aura); assert.equal(d.p.max, seen.hp); }
  assert.equal(duel('droplet', 100).p.auraMax, reserveOf('droplet')); assert.equal(duel('droplet', 100).p.stats.speed, monari.droplet.stats.speed);
});
test('equal levels fight as they always did; more levels mean less damage taken', () => {
  for (const l of [1, 20, 100]) assert.equal(levelGap(l, l), 1);
  const a = { level: 15, bondLevel: 3, rhythm: 77 }, hit = (me: number, foe: number) => damageScale({ ...a, level: me }, { ...a, level: foe }, 50, 50);
  assert.ok(hit(15, 25) < hit(15, 15) * .95); assert.ok(hit(15, 5) > hit(15, 15) * 1.07); assert.ok(hit(5, 50) < hit(5, 5) * .8); assert.ok(shareAt('speed', 100) === 1 && shareAt('hp', 3) === 1);
});
test('the battle log agrees with every damage sum, also between unequal levels', () => {
  for (let seed = 1; seed <= 12; seed++) { const d: any = buildDuel({ teams: teams(seed), seed, even: false } as any, 'p'); d.quiet = true; const log: any = d.log = new BattleLog(d, {}), one = player(seed), two = player(seed + 500); for (let k = 0; k < 40000 && !d.over; k++) { for (const w of one(k)) press(d, 'p', w); for (const w of two(k)) press(d, 'e', w); d.stepSimulation(1 / 120); } assert.deepEqual(log.flags.filter((f: any) => !/button/.test(f.code)), [], 'seed ' + seed); }
});
