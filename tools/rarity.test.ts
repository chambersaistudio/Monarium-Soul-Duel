import './balance-dom.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ids, monari } from '../v2/data.js';
import { RARITIES, TIERS, acceptRarities, balanced, loadRarities, rarityMark, rarityOf, sheetRarity, tierOf } from '../v2/rarity.js';
import { fullTotal } from '../v2/stat-sheet.js';
import { DEX_ELEMENTS, codexForms, dexCount } from '../v2/rpg.js';
import { codexView } from '../v2/rpg-views.js';
import { validateRarities } from '../server/src/monariDesign.js';
import {setAdmin} from '../v2/viewer.js';
setAdmin(true); // an admin sees the whole Codex; tools/player-view.test.ts looks at it as a player
test('everybody has a rarity, and is worth exactly what it says when fully grown', () => {
  for (const id of ids) { assert.ok(RARITIES.includes(rarityOf(id)), id); assert.equal(fullTotal(id, monari[id].stats), tierOf(id).total, id); }
  for (let i = 1; i < TIERS.length; i++) assert.ok(TIERS[i].total > TIERS[i - 1].total);
  for (const id of ['flarepaw', 'droplet', 'sproutodon', 'umbrelette', 'miko']) assert.equal(rarityOf(id), 'Super Rare'); for (const id of ['luminox', 'pyrumew', 'mu', 'uvee', 'glacia', 'inferx']) assert.equal(rarityOf(id), 'Ultra Rare');
});
test('a rarity changes how much there is, not what a Monari is good at', () => {
  const best = (s: any) => ['attack', 'defense', 'specialAttack', 'specialDefense', 'speed'].sort((a, b) => s[b] - s[a])[0];
  for (const id of ids) for (const t of TIERS) { const s = balanced(id, monari[id].stats, t.total); assert.equal(fullTotal(id, s), t.total, id + ' ' + t.name); assert.equal(s.hp, monari[id].stats.hp); assert.ok(Math.abs(s[best(s)] - s[best(monari[id].stats)]) <= 3, id); }
});
test('the creator’s choice moves the stats, and taking it back brings the old ones', () => {
  const before = JSON.stringify(monari.budzap.stats); assert.equal(rarityMark(), '');
  assert.deepEqual(acceptRarities([{ id: 'budzap', rarity: 'Common' }, { id: 'nobody', rarity: 'Rare' }, { id: 'miko', rarity: 'Shiny' }, { id: '__proto__', rarity: 'Rare' }, null]), ['budzap']);
  assert.equal(rarityOf('budzap'), 'Common'); assert.equal(fullTotal('budzap', monari.budzap.stats), 775); const mark = rarityMark(); assert.ok(mark && mark.length < 9); acceptRarities([{ id: 'budzap', rarity: 'Legendary' }]); assert.notEqual(rarityMark(), mark);
  acceptRarities([]); assert.equal(rarityOf('budzap'), sheetRarity('budzap')); assert.equal(JSON.stringify(monari.budzap.stats), before); assert.equal(rarityMark(), '');
});
test('the service takes only real rarities', () => {
  assert.deepEqual(validateRarities({ changes: [{ id: 'vivix-dark', rarity: 'Legendary' }, { id: 'miko', rarity: null }] }), [{ id: 'vivix-dark', rarity: 'Legendary' }, { id: 'miko', rarity: null }]);
  for (const bad of [null, {}, { changes: [] }, { changes: [{ id: 'miko' }] }, { changes: [{ id: 'miko', rarity: 'Mythic' }] }, { changes: [{ id: "a';--", rarity: 'Rare' }] }]) assert.throws(() => validateRarities(bad));
});
test('the Codex filters by rarity and by element, and the counts fit what it shows', () => {
  let families = 0; for (const rarity of RARITIES) { const all = dexCount({ rarity }); families += all.lines; assert.equal(codexForms(null as any, { rarity } as any).length, all.count, rarity); assert.ok(codexForms(null as any, { rarity } as any).every((f: any) => rarityOf(f.id) === rarity));
    for (const { element } of DEX_ELEMENTS) assert.equal(codexForms(null as any, { rarity, element } as any).length, dexCount({ rarity, element }).count, rarity + ' ' + element); }
  assert.equal(families, ids.length); assert.equal(dexCount({ element: 'Water' }).count, DEX_ELEMENTS.find(e => e.element === 'Water')!.count);
  const page = codexView(null as any, { search: '', filter: 'all', element: 'Water', rarity: 'Rare' } as any); assert.match(page, /<b>4<\/b> families of Rare Water Monari/); assert.match(page, /data-do="rarity-Rare" aria-pressed="true"/);
});
