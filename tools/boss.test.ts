import './balance-dom.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { Duel as D } from '../v2/duel.js';
import { BONDERS, bonderEncounter } from '../v2/bonders.js';
import { BOSSES } from '../v2/story/bosses.js';
import { createCampaign } from '../v2/campaign.js';
import { CAST } from '../v2/story/cast.js';
import { POSED } from '../v2/story/walk-on.js';
import { walkable } from '../v2/maps/build.js';
import { PILLAR_POSTS } from '../v2/story/engine.js';

const Duel = D as any, record = () => bonderEncounter(createCampaign(), 'vaelor') as any;
const arena = () => { const r = record(), d = new Duel('droplet', r.team[0].id, 'trainer', { hint() {}, finish() {} }, [], { partners: { droplet: { level: 57, bondLevel: 5 } }, enemy: r.team[0], enemyTeam: r.team, skill: 3 }); d.ai = Infinity; while (d.enemyBench.length) { d.defeatedEnemies.push(d.e); d.e = d.enemyBench.shift(); } d.started = true; return d; };
const run = (d: any, s: number) => { for (let i = 0; i < s * 120; i++) { d.ai = Infinity; d.update(1 / 120); } };

test('InferX comes last, on four legs, and evolves once when it is half beaten', () => {
  const d = arena(); assert.equal(d.e.id, 'inferx'); assert.equal(d.e.stage, 1); assert.ok(d.e.topStage < 3, 'the last stage is out of reach until then');
  run(d, .5); assert.equal(d.e.stage, 1); d.e.hp = Math.round(d.e.max * .45); d.update(1 / 120); assert.match(d.label, /evolve/); assert.equal(d.tell, '');
  run(d, 3); assert.equal(d.e.stage, 3); assert.equal(d.e.anchor, 3); assert.ok(d.e.hp > d.e.max * .8 && d.e.hp <= d.e.max); assert.equal(d.e.techniques.length, 4);
  d.e.hp = 20; run(d, 2); assert.equal(d.e.stage, 3, 'only once'); d.e.hp = 0; run(d, .2); assert.equal(d.over, 'win');
});
test('one big hit can not skip it', () => { const d = arena(); d.e.hp = 0; d.update(1 / 120); assert.equal(d.over, ''); run(d, 3); assert.equal(d.e.stage, 3); assert.ok(d.e.hp > 0); });
test('nobody else evolves in the middle of a duel', () => { for (const id of Object.keys(BONDERS)) for (const m of (bonderEncounter(createCampaign(), id) as any).team) assert.equal(Boolean(m.grows), id === 'vaelor' && m.id === 'inferx', id); });
test('the boss stands at the end of the map, has words for the first time, and every pose he needs', () => {
  for (const [id, boss] of Object.entries(BOSSES) as any) {
    assert.ok((BONDERS as any)[id].post); assert.ok((CAST as any)[id]); assert.ok(POSED.includes(id));
    const [map, spot] = Object.entries(PILLAR_POSTS).map(([m, l]: any) => [m, l.find((p: any) => p[0] === id)]).find(([, p]) => p) as any; assert.ok(walkable(map, spot[1], spot[2])); assert.ok(walkable(map, boss.stand[0], boss.stand[1]));
    const poses = new Set<string>(['command', 'stand-up']), look = (l: any[]) => { for (const line of l) { if (line[0] === 'ask') { for (const [, more] of line[1]) look(more); continue; } if (line[2]) { const [mood, dir] = line[2].split(' '); poses.add(mood === 'stand' ? 'stand-' + dir : mood); } } }; look(boss.meets); look(boss.beaten);
    for (const p of poses) assert.ok(existsSync(`v2/assets/hd/bonders/${id}/poses/${p}.webp`), p); for (const f of ['portrait.webp', 'down/00.webp']) assert.ok(existsSync(`v2/assets/hd/bonders/${id}/${f}`));
  }
});
