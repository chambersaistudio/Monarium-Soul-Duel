// Jan 2: an admin can win any duel on the spot, and it pays and counts like one that was fought.
import './balance-dom.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import { readFileSync } from 'node:fs';
test('every fight of the story can be won on the spot, against the whole team, and the story takes it for a win', async () => {
  const [{ Duel }, { BEATS }, c] = await Promise.all([import('../v2/duel.js'), import('../v2/story/chapters.js'), import('../v2/campaign.js')]) as any[]; let fights = 0;
  for (const b of BEATS as any[]) { if (!b.fight) continue; const save = c.createCampaign(); c.selectStarter(save, 'droplet'); const team = (b.fight.team || [['flareodon', 5]]).map(([id, level, stage = 1]: any) => ({ id, level, stage })); let told = '';
    const d = new Duel('droplet', team[0].id, 'story', { finish: (o: string) => told = o, hint() {} }, save.team, { partners: save.partners, health: save.health, enemyTeam: team }); d.encounterRecord = { story: b.id };
    assert.equal(d.winNow(), true, b.id); assert.equal(d.winNow(), false); for (let i = 0; i < 240 && !told; i++) d.update(1 / 120); assert.equal(told, 'win', b.id); assert.equal(d.defeatedEnemies.length + 1, team.length, b.id);
    const rewards = c.applyBattleResult(save, d, told); assert.ok(rewards[0].xp > 0, b.id); assert.equal(save.wins, 1); assert.ok(save.health.droplet > 0); fights++; }
  assert.ok(fights >= 8, String(fights));
});
test('only an admin gets the button, and never online', () => {
  const main = readFileSync('v2/main.js', 'utf8'); assert.match(main, /const mayWinNow = \(\) => isAdmin\(\) && duel && duel\.kind !== "online"/); assert.match(main, /function winNow\(\) \{ if \(!mayWinNow\(\)\) return;/);
});
