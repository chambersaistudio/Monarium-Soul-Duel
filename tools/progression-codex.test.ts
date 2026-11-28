import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile, mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { partnerRecord, migratePartners, awardExperience, startingSync, combatOdds, damageScale, cooldownScale, shiftSync, levelHealth, speedRecovery } from '../v2/progression.js';
import { STARTER_PROFILES, SHARED_ABILITIES, SHARED_MOVES, compatible, compatibleAbilities, learnsetFor, learnedMoves } from '../src/data/codex/sharedBattleCatalog';
import { planIntake } from '../src/data/codex/intakePlanner';
import { scanArtwork } from './codex/scan-artwork';
import { verifyBattleAssets } from './codex/verify-assets';
Object.assign(globalThis, { Image: class {}, Audio: class { play() { return Promise.resolve(); } pause() {} }, document: { addEventListener() {} } });
const events = { hint() {}, finish() {} };
const seeded = (seed: number) => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 2 ** 32; };

test('old saves migrate without resetting the team; captured strength and trust are independent', () => {
  const team = migratePartners(['flarepaw', 'droplet'], 'flarepaw');
  assert.equal(team.flarepaw.level, 7);
  assert.equal(team.flarepaw.bondLevel, 3);
  assert.equal(team.droplet.bondLevel, 1);
  const capture = partnerRecord('droplet', {}, { level: 50, bondLevel: 1 });
  assert.equal(capture.level, 50);
  assert.equal(capture.bondXP, 0);
  assert.equal(startingSync(capture.bondLevel), 70);
  const reloaded = migratePartners(['droplet'], 'flarepaw', { droplet: capture });
  assert.deepEqual(reloaded.droplet, capture);
  assert.equal(partnerRecord('x', { level: NaN, bondLevel: 999, xp: -3 }).bondLevel, 10);
  assert.equal(partnerRecord('x', { level: NaN, xp: -3 }).xp, 0);
});

test('participating partners earn separate XP; practice, idle partners and max caps are safe', () => {
  const record = partnerRecord('flarepaw', { level: 7, xp: 195, bondLevel: 3, bondXP: 345 });
  const options = { won: true, enemyLevel: 7, contribution: 5, kind: 'rival' };
  const growth = awardExperience(record, options);
  assert.equal(growth.record.level, 8);
  assert.equal(growth.record.bondLevel, 4);
  assert.equal(record.level, 7, 'input must not mutate before save');
  assert.deepEqual(awardExperience(record, { ...options, kind: 'practice' }).record, record);
  assert.deepEqual(awardExperience(record, { ...options, contribution: 0 }).record, record);
  const lost = awardExperience(record, { ...options, won: false });
  assert.ok(lost.bondXP > 0 && lost.bondXP < growth.bondXP);
  const max = partnerRecord('x', { level: 100, bondLevel: 10 });
  assert.deepEqual(awardExperience(max, options), { record: max, xp: 0, bondXP: 0 });
});

test('speed changes recovery without changing attack duration', () => {
  assert.ok(speedRecovery(90) < speedRecovery(30));
  assert.equal(speedRecovery(1000), .88);
  assert.equal(speedRecovery(0), 1.12);
});

test('bond improves bounded odds and disruption resistance without guaranteeing criticals', () => {
  for (let bond = 1; bond <= 10; bond++) for (const rhythm of [0, 25, 50, 80, 100]) {
    const actor = { bondLevel: bond, rhythm };
    const odds = combatOdds(actor, { rhythm: 100 });
    assert.ok(odds.accuracy >= .72 && odds.accuracy <= .98);
    assert.ok(odds.critical >= .04 && odds.critical <= .2);
  }
  const weak = { bondLevel: 2, rhythm: 74 }, strong = { bondLevel: 10, rhythm: 100 };
  assert.ok(combatOdds(strong, weak).accuracy > combatOdds(weak, strong).accuracy);
  shiftSync(weak, -10); shiftSync(strong, -10);
  assert.ok(74 - weak.rhythm > 100 - strong.rhythm);
});

test('a level 35 Bond 10 partner can beat level 50 Bond 2 with equal attack opportunities', () => {
  let wins = 0;
  for (let seed = 1; seed <= 500; seed++) {
    const random = seeded(seed);
    const make = (level: number, bondLevel: number) => ({ level, bondLevel, rhythm: startingSync(bondLevel), hp: levelHealth(100, level), next: 0, misses: 0 });
    const strong = make(35, 10), weak = make(50, 2);
    for (let n = 0; n < 500 && strong.hp > 0 && weak.hp > 0; n++) {
      const actor = strong.next <= weak.next ? strong : weak, target = actor === strong ? weak : strong;
      actor.next += 3 * cooldownScale(actor.bondLevel);
      const odds = combatOdds(actor, target);
      if (actor.misses < 2 && random() >= odds.accuracy) { actor.misses++; shiftSync(actor, -5); continue; }
      actor.misses = 0;
      const crit = random() < odds.critical;
      target.hp -= Math.round(22 * damageScale(actor, target, 50, 50) * (crit ? 1.4 : 1));
      shiftSync(actor, 4); shiftSync(target, crit ? -9 : -5);
    }
    if (strong.hp > 0) wins++;
  }
  assert.ok(wins > 100 && wins < 490, `expected a viable, non-guaranteed underdog; ${wins}/500`);
});

test('real combat honors dodge and guard, bounds miss streaks, preserves per-partner Sync on relay', async () => {
  const { Duel } = await import('../v2/duel.js');
  const d = new Duel('flarepaw', 'droplet', 'rival', events, ['flarepaw', 'sproutodon'], { random: () => .999 });
  d.p.rhythm = 28;
  d.attack(d.p, 'strike');
  const before = d.e.hp;
  d.damage(d.p, d.e, 'strike'); d.damage(d.p, d.e, 'strike');
  assert.equal(d.e.hp, before);
  d.damage(d.p, d.e, 'strike');
  assert.ok(d.e.hp < before, 'third contact must land after two accuracy misses');
  d.attack(d.e, 'step');
  const dodging = d.e.hp;
  d.damage(d.p, d.e, 'signature');
  assert.equal(d.e.hp, dodging, 'explicit dodge beats Burst guarantee');
  d.attack(d.e, 'guard');
  d.damage(d.p, d.e, 'strike');
  assert.ok(d.e.hp < dodging && d.e.hp >= dodging - 4);
  d.p.act = null;
  const original = d.p.rhythm;
  assert.ok(d.relay());
  assert.equal(d.p.rhythm, 77);
  assert.equal(d.bench[0].rhythm, original);
});

test('learnsets require element AND anatomy, unlock by level, and do not grant unique abilities by rarity', () => {
  const floraWithoutVines = { slug: 'flora-test', elements: ['Flora'], taxonomies: ['Feral'], capabilities: ['Leaves'] };
  assert.ok(!learnsetFor(floraWithoutVines).some(m => m.id === 'vine-lash'));
  assert.ok(learnsetFor(floraWithoutVines).some(m => m.id === 'canopy-burst'));
  assert.ok(!learnsetFor(STARTER_PROFILES.flarepaw).some(m => m.element === 'Water'));
  assert.ok(!learnedMoves(STARTER_PROFILES.flarepaw, 6).some(m => m.id === 'blazing-palm-chain'));
  assert.ok(learnedMoves(STARTER_PROFILES.flarepaw, 7).some(m => m.id === 'blazing-palm-chain'));
  assert.equal(compatible(floraWithoutVines, { taxonomies: ['Chitin'] }), false);
  assert.ok(SHARED_ABILITIES.every(a => !a.compatibility.exclusiveTo));
  assert.equal(new Set(SHARED_MOVES.map(m => m.id)).size, SHARED_MOVES.length);
  for (const profile of Object.values(STARTER_PROFILES)) {
    assert.ok(compatibleAbilities(profile).some(a => a.id === profile.ability));
    assert.ok(profile.techniques.every(id => learnedMoves(profile, 7).some(m => m.id === id)));
  }
  const plan = planIntake({ slug: 'new', element_1: 'Fire', role: 'Tank', tags: 'armor' });
  assert.equal(plan.uniqueAbility, null);
  assert.equal(plan.evidence, 'metadata-suggestions');
  assert.equal(Object.values(plan.proposedStats).reduce((a, b) => a + b, 0), 420);
});

test('folder scan is repeatable, covers all real intake entries, and ties visual review to image bytes', async () => {
  const batch = JSON.parse(await readFile('data/monari-intake/batches/batch_001.json', 'utf8'));
  const reviews = JSON.parse(await readFile('data/monari-intake/reviews/batch_001.json', 'utf8'));
  const root = 'public/assets/monari/_incoming/batch_001';
  const a = await scanArtwork(root, batch, reviews), b = await scanArtwork(root, batch, reviews);
  assert.deepEqual(a, b);
  assert.equal(a.entries, 41); assert.equal(a.sources, 20); assert.equal(a.missing, 0);
  assert.equal(a.jobs.filter(j => j.stage === 'design_reviewed').length, 2);
  reviews.miko.sha256 = 'stale';
  const stale = await scanArtwork(root, batch, reviews);
  assert.equal(stale.jobs.find(j => j.slug === 'miko').stage, 'needs_visual_review');
  assert.ok(a.jobs.every(j => !j.release.playable));
});

test('asset gate rejects missing cels and opaque/blank artwork rather than calling a concept playable', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'monari-assets-'));
  try {
    const { default: sharp } = await import('sharp');
    await writeFile(join(dir, 'portrait.webp'), await sharp({ create: { width: 512, height: 512, channels: 4, background: '#ffffff' } }).webp().toBuffer());
    const errors = await verifyBattleAssets(dir);
    assert.ok(errors.some(e => e.includes('transparent and visible')));
    assert.ok(errors.some(e => e.includes('missing or unreadable')));
  } finally { await rm(dir, { recursive: true, force: true }); }
});
