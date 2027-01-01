// Jan 1: hybrid attacks, Damon's and Marcel's teams, and nobody on the map without their Monari.
import './balance-dom.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import { existsSync } from 'node:fs';
const load = async () => { const [{ monari }, rules, { COMPANY }, { WALK_SHEETS }, { BONDERS }, { BEATS }, { Duel }, { practiceLibrary }, { needsOf, SHOWS }] = await Promise.all([import('../v2/data.js'), import('../v2/combat-rules.js'), import('../v2/story/company.js'), import('../v2/walk-sheets.js'), import('../v2/bonders.js'), import('../v2/story/chapters.js'), import('../v2/duel.js'), import('../v2/practice-moves.js'), import('../v2/story/shows.js')]) as any[]; return { monari, rules, COMPANY, WALK_SHEETS, BONDERS, BEATS, Duel, practiceLibrary, needsOf, SHOWS }; };
test('a hybrid attack lands as the element that hurts more', async () => {
  const { monari, rules } = await load(), { landsAs, elementMatchup } = rules;
  assert.equal(landsAs('fire', 'Thunder', monari.droplet), elementMatchup('thunder', monari.droplet) > elementMatchup('fire', monari.droplet) ? 'thunder' : 'fire');
  assert.equal(landsAs('fire', undefined, monari.droplet), 'fire');
  for (const foe of Object.values(monari) as any[]) for (const [a, b] of [['fire', 'Thunder'], ['dark', 'Fire']]) assert.equal(elementMatchup(landsAs(a, b, foe), foe), Math.max(elementMatchup(a, foe), elementMatchup(b.toLowerCase(), foe)), foe.id);
});
test('a hybrid hit is never worth less than the same attack in one element', async () => {
  const { Duel, practiceLibrary } = await load(), wire = practiceLibrary('razlit').find((t: any) => t.name === 'Hot Wire'); assert.equal(wire.twin, 'Fire');
  const lost = (twin: any, foe: string) => { const d = new Duel('razlit', foe, 'wild', { hint() {}, finish() {} }, [], { random: () => .99, partners: { razlit: { level: 50, bondLevel: 1 } }, enemy: { level: 50, bondLevel: 1 } }); d.ai = Infinity; d.e.max = d.e.hp = 1e5; d.started = true; d.p.trait = null; d.p.techniques[0] = { ...wire, twin }; d.p.aura = 100; assert.ok(d.move('tech0')); for (let i = 0; i < 360; i++) { d.ai = Infinity; d.update(1 / 120); } return 1e5 - d.e.hp; };
  for (const foe of ['sproutodon', 'droplet', 'pangnor']) assert.ok(lost('Fire', foe) >= lost(undefined, foe), foe); assert.ok(lost('Fire', 'sproutodon') > lost(undefined, 'sproutodon') * 1.3, 'Flora burns');
});
test('Damon has his own team, and Marcel brings his own partner', async () => {
  const { BONDERS, BEATS, monari } = await load(); assert.deepEqual(BONDERS.damon.team, ['voltrix', 'smokub', 'ossiflare', 'vivix-dark']);
  for (const b of BEATS.filter((b: any) => b.fight?.who === 'marcel')) assert.ok(b.fight.team.some((t: any) => t[0] === 'razlit'), b.id);
  assert.deepEqual([monari.smokub.rarity, monari.ossiflare.rarity, monari.razlit.rarity].map(Boolean).length, 3);
});
test('everyone who walks with a Monari has its drawings, and Amari is never without Umbrelet', async () => {
  const { COMPANY, WALK_SHEETS, needsOf, SHOWS, monari } = await load(); assert.equal(COMPANY.amari, 'umbrelette'); assert.equal(COMPANY.marina, 'aquari'); assert.equal(COMPANY.lucian, undefined);
  for (const skin of Object.values(COMPANY) as string[]) { assert.ok(monari[skin], skin + ' is a first stage'); assert.ok(WALK_SHEETS[skin] && existsSync(`v2/assets/hd/walks/${skin}.webp`), skin); }
  for (const id of Object.keys(SHOWS)) { assert.ok(SHOWS[id].for > 0 && SHOWS[id].look, id); for (const n of needsOf(id)) assert.ok(n.startsWith('who:') || monari[n], id + ' needs ' + n); }
});
