import './balance-dom.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { starterIds, monari } from '../v2/data.js';
import { NEWCOMERS, ARRIVAL, WELCOME, aboutNewcomer, bitAt, meetCard } from '../v2/meet-card.js';
import { createCampaign } from '../v2/campaign.js';
import { region } from '../v2/regions.js';

test('a new game begins right in front of the three, and every one of them can be walked up to', () => {
  const camp = (region('town') as any).landmarks.camp, spots = NEWCOMERS.map(([id, x, y]: any) => ({ id, x: camp.x + x, y: camp.y + y }));
  assert.deepEqual(spots.map((s: any) => s.id).sort(), [...starterIds].sort());
  for (const s of spots) assert.ok(Math.hypot(s.x - ARRIVAL.x, s.y - ARRIVAL.y) < 100, s.id + ' is in view from the start');
  for (const a of spots) for (const b of spots) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= 40, 'each of them has its own place');
  assert.equal(createCampaign().starter, null);
  assert.ok(WELCOME.every(([who, text]: any) => who === 'ellis' && text.length < 110));
});
test('the card shows one whole Monari, with a way to both others and one clear choice', () => {
  const tools = { monari, portrait: (id: string) => id + '.png', badges: () => '', icon: () => '' };
  for (const id of starterIds) {
    const html = meetCard(id, tools as any), others = starterIds.filter((o: string) => o !== id);
    for (const o of others) assert.ok(html.includes('data-do="meet-' + o + '"') && html.includes('<span>' + (monari as any)[o].name));
    assert.equal(html.match(/data-do="ask-/g)?.length, 1); assert.ok(meetCard(id, { ...tools, joined: true } as any).includes('data-do="join-' + id + '"'));
    assert.ok(existsSync('v2/assets/hd/meet/' + id + '.webp'));
  }
});
test('nobody stands there like a statue: they blink, smile, tilt their head, wave and hop', () => {
  for (const id of starterIds) { const seen = new Set<number>(); for (let t = 0; t < 30; t += 1 / 60) { const [act, u] = bitAt(id, t); assert.ok(act >= 0 && act < 8 && u >= 0); seen.add(act); } assert.deepEqual([...seen].sort(), [0, 1, 2, 3, 4, 5, 6, 7]); assert.ok((aboutNewcomer(id) as any).text); }
  assert.ok(!/Palm/.test(readFileSync('v2/data.js', 'utf8').match(/flarepaw[^\n]*className[^\n]*/)?.[0] || ''));
});
