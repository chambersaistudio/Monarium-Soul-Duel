import './balance-dom.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { starterIds, monari } from '../v2/data.js';
import { rated, totalOf } from '../v2/rpg-views.js';
import { statsAtLevel } from '../v2/practice-view.js';
const total = (id: string, level: number, stage: number) => totalOf(rated(statsAtLevel(id, level, stage)));
test('the three starters are equals: 850 each when fully grown, and close all the way there', () => {
  const three = ['flarepaw', 'droplet', 'sproutodon']; for (const id of three) { assert.ok(monari[id]); assert.equal(total(id, 100, 3), 850, id); }
  for (const [level, stage] of [[100, 2], [100, 1], [50, 3], [25, 2], [7, 1]]) { const all = three.map(id => total(id, level, stage)); assert.ok(Math.max(...all) / Math.min(...all) < 1.05, level + ' ' + all); }
  assert.equal(new Set(three.map(id => JSON.stringify(rated(statsAtLevel(id, 100, 3))))).size, 3, 'each spread out its own way');
});
