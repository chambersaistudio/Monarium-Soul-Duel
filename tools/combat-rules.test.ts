import assert from 'node:assert/strict';
import test, { before } from 'node:test';
Object.assign(globalThis, { Image: class {}, Audio: class { play() { return Promise.resolve(); } pause() {} }, document: { addEventListener() {} } });
let Duel: any, COMBAT: any, basicLimit: any, armorActive: any, moveProfile: any, approachSpeed: any, combatPose: any, projectileTouches: any, meleeTouches: any, evading: any, elementMatchup: any, attackElement: any, monari: any;
before(async () => {
  ({Duel} = await import('../v2/duel.js'));
  ({COMBAT, basicLimit, armorActive, moveProfile, approachSpeed, combatPose, projectileTouches, meleeTouches, evading, elementMatchup, attackElement} = await import('../v2/combat-rules.js'));
  ({monari} = await import('../v2/data.js'));
});
const events = { hint() {}, finish() {} };
function duel(p = 'flarepaw', e = 'sproutodon') {
  const d = new Duel(p, e, 'practice', events, [], {random: () => .5});
  d.ai = Infinity; return d;
}
function advance(d: any, seconds: number, fps = 120) { for (let n = 0; n < Math.round(seconds * fps); n++) d.update(1 / fps); }

test('element chart uses move type including Ice, Neutral and dual-type defenses', () => {
  assert.equal(elementMatchup('fire', monari.sproutodon), 1.75);
  assert.equal(elementMatchup('water', monari.flarepaw), 1.75);
  assert.equal(elementMatchup('flora', monari.droplet), 1.75);
  assert.equal(elementMatchup('fire', monari.droplet), .75);
  assert.equal(elementMatchup('neutral', monari.umbrelette), 1);
  assert.equal(attackElement(monari.droplet, {technique: monari.droplet.techniques[3]}), 'ice');
  assert.equal(attackElement(monari.miko, {technique: monari.miko.techniques[0]}), 'neutral');
  assert.equal(attackElement(monari.pangnor, {technique: monari.pangnor.techniques[1]}), 'thunder');
  assert.equal(elementMatchup('stone', monari.pangnor), 1.25);
  // Equal attack, HP and defenses: effectiveness changes actual damage, not just labels.
  const a = duel(), b = duel();
  a.attack(a.p, 'strike'); b.attack(b.p, 'strike'); a.p.act.element = 'fire'; b.p.act.element = 'neutral';
  a.damage(a.p, a.e, 'strike'); b.damage(b.p, b.e, 'strike');
  assert.ok(a.e.max - a.e.hp > (b.e.max - b.e.hp) * 1.6);
});

test('plain attacks never cancel each other, however fast the taps', () => {
  const d = duel();
  assert.equal(d.move('strike'), true);
  const first = d.p.act;
  for (let n = 0; n < 40; n++) {
    assert.equal(d.move('strike'), false); d.queued = null; d.update(1 / 120);
  }
  assert.equal(d.p.act, first);
  while (d.p.act) d.update(1 / 120);
  assert.equal(d.p.lock, 0);
  assert.equal(d.beginCharge(), true); advance(d, .5); assert.equal(d.release(), true);
  assert.equal(d.p.act.move, 'heavy');
});

test('moving target can leave a telegraphed area; home-position damage is impossible', () => {
  const still = duel('sproutodon', 'miko');
  still.move('tech2'); advance(still, 1.4); assert.ok(still.e.hp < still.e.max);
  const moving = duel('sproutodon', 'miko');
  moving.move('tech2'); advance(moving, .05);
  moving.startAction(moving.e, 'tech0'); advance(moving, .45);
  assert.ok(combatPose(moving.e).x < .55, 'target visibly rushed away');
  assert.equal(moving.e.hp, moving.e.max, 'no damage at former standing position');
});

test('projectiles use swept contact, including a target moving into their path', () => {
  assert.equal(projectileTouches({x:.1,y:.19}, {x:.9,y:.19}, {x:.5,y:0}, {x:.5,y:0}), true);
  assert.equal(projectileTouches({x:.1,y:.19}, {x:.2,y:.19}, {x:.77,y:0}, {x:.77,y:0}), false);
  assert.equal(projectileTouches({x:.4,y:.19}, {x:.42,y:.19}, {x:.55,y:0}, {x:.3,y:0}), true);
  const d = duel(); d.move('tech1'); advance(d, .46);
  assert.equal(d.e.hp, d.e.max); assert.equal(d.projectiles.length, 1);
  // A projectile that passes above the target never causes timer-based damage.
  d.projectiles[0].y = .65; d.projectiles[0].vy = 0;
  advance(d, 2); assert.equal(d.e.hp, d.e.max);
  const hit = duel(); hit.move('tech1'); advance(hit, 1.2);
  assert.ok(hit.e.hp < hit.e.max);
});

test('melee hit regions follow visible lunges and cannot strike through a passed opponent', () => {
  const d = duel(); d.attack(d.p, 'strike');
  assert.equal(meleeTouches(d.p, d.e, d.p.act), false);
  while (d.p.act?.contactIndex === 0) d.update(1 / 120);
  assert.equal(meleeTouches(d.p, d.e, d.p.act), true);
  d.e.x = .1;
  assert.equal(meleeTouches(d.p, d.e, d.p.act), false);
});

test('a step is free, slips a hit in the air, and the next one goes the moment the feet are down', () => {
  for (const side of ['p', 'e']) {
    const d = duel(), actor = d[side];
    actor.aura = 0;
    assert.equal(d.startAction(actor, 'step'), true);
    assert.equal(actor.aura, 0); assert.equal(evading(actor), false);
    actor.act.t = .2; assert.equal(evading(actor), true);
    actor.act.t = .31; assert.equal(evading(actor), false, 'landing is the moment to hit it');
  }
  const d = duel(), a = d.p; d.ai = Infinity;
  for (let n = 1; n <= 3; n++) { assert.equal(d.startAction(a, 'step'), true, 'step ' + n); advance(d, .2); assert.equal(d.startAction(a, 'step'), false, 'not in the air'); advance(d, .16); }
  assert.equal(d.startAction(a, 'step'), false, 'three in a row, then a breath'); advance(d, 1.3); assert.equal(d.startAction(a, 'step'), true);
});

test('a three hit combo can be dodged hit by hit', () => {
  const d = duel(), a = d.p; d.ai = Infinity; let hits = 0;
  // Three blows .36 s apart, and a player who taps again as soon as the ground is there.
  for (let t = 0, next = .15; t < 1.2; t += 1 / 120) { if (t <= 1.05 && !a.act) d.startAction(a, 'step'); else if (a.act?.move === 'step' && a.act.t >= .34) d.startAction(a, 'step'); if (t >= next) { if (!evading(a)) hits++; next += .36; } d.update(1 / 120); if (next > 1) break; }
  assert.equal(hits, 0);
});

test('guard costs no Aura: holding it and hits on it wear down a strength of its own', () => {
  const d = duel(); d.p.aura = 0; assert.ok(d.move('guard')); d.guardHeld = true;
  advance(d, 2.5); assert.equal(d.p.act?.move, 'guard', 'it stays up for as long as it is held'); assert.ok(d.p.guard < 60 && d.p.guard > 45);
  advance(d, 4); assert.equal(d.p.act, null, 'and wears through by itself'); assert.ok(d.pop.some((p: any) => p.text === 'GUARD BROKEN') || d.p.guardRest > 0 || d.p.guard < 100);
  const b = duel(); b.move('guard'); b.p.act.t = .3; b.p.guard = 5;
  b.attack(b.e, 'heavy'); b.damage(b.e, b.p, 'heavy');
  assert.equal(b.p.act, null); assert.equal(b.p.guard, 0); assert.ok(b.p.lock >= .99 && b.p.open >= .99, 'a broken guard leaves its owner open'); assert.equal(b.move('guard'), false);
  assert.ok(b.pop.some((p: any) => p.text.includes('GUARD BREAK')));
  const w = duel(); w.move('guard'); w.p.act.t = .3; const aura = w.p.aura; w.attack(w.e, 'heavy'); w.damage(w.e, w.p, 'heavy');
  assert.ok(w.p.guard < 90 && w.p.act?.move === 'guard'); assert.equal(w.p.aura, aura, 'a hit on it takes no Aura');
  const f = duel(); f.move('guard'); f.attack(f.e, 'heavy'); f.damage(f.e, f.p, 'heavy'); assert.equal(f.p.guard ?? 100, 100, 'a perfect guard loses nothing');
});
test('a held guard button brings the guard back between attacks, but never as a perfect one', () => {
  const d = duel(); d.holdGuard(true); assert.ok(d.move('strike') || true); advance(d, 3);
  assert.equal(d.p.act?.move, 'guard'); assert.ok(d.guardHeld); d.holdGuard(false); advance(d, 1.2); assert.equal(d.p.act, null);
  const e = duel(); e.holdGuard(true); advance(e, 1 / 120); assert.equal(e.p.act?.move, 'guard'); assert.ok(e.p.act.t > .16);
});
test('the guard goes up when the button is pressed and down when it is let go', () => {
  const press = (d: any) => { const ok = d.move('guard'); d.holdGuard(true); if (ok) d.guardHeld = true; }, frame = 1 / 60;
  const d = duel(); press(d); assert.equal(d.p.act?.move, 'guard', 'at once'); advance(d, .5); assert.equal(d.p.act?.move, 'guard'); d.holdGuard(false); advance(d, frame); assert.equal(d.p.act, null, 'down in the next frame'); assert.equal(d.p.lock, 0); assert.ok(d.move('tech0'), 'and free to attack');
  const tap = duel(); press(tap); tap.holdGuard(false); advance(tap, .05); assert.equal(tap.p.act?.move, 'guard', 'the quickest tap still guards for a moment'); advance(tap, .07); assert.equal(tap.p.act, null);
  advance(tap, .1); press(tap); assert.ok(tap.p.act.t > .16, 'tapping very fast is no perfect guard every time'); tap.holdGuard(false); advance(tap, 1); press(tap); assert.ok(tap.p.act.t < .01, 'after a rest it can be perfect again');
});
test('Sync decides how fast Aura comes back, and it comes slowly while attacking', () => {
  const gain = (sync: number, act = false) => { const d = duel(); d.p.practice = { lockSync: true, sync }; d.p.aura = 10; if (act) d.attack(d.p, 'heavy'); const n = act ? .3 : 1; for (let t = 0; t < n; t += 1 / 120) { d.p.rhythm = sync; d.update(1 / 120); } return (d.p.aura - 10) / n; };
  assert.ok(gain(100) > gain(77) * 1.15 && gain(77) > gain(20) * 1.6, [gain(100), gain(77), gain(20)].join()); assert.ok(gain(77, true) < gain(77) * .5);
});
test('an attack chain into a raised guard costs Sync', () => {
  const lost = (chain: number) => { const d = duel(); d.move('guard'); d.p.act.t = .3; d.attack(d.e, 'strike'); d.e.act.chain = chain; const before = d.e.rhythm; d.damage(d.e, d.p, 'strike'); return before - d.e.rhythm; };
  assert.ok(lost(2) > lost(0) + 5);
});

test('AI uses the same Aura, level, action lock and technique cooldown validation', () => {
  const d = duel();
  d.e.aura = 0; assert.equal(d.startAction(d.e, 'tech0'), false);
  d.e.aura = 100; d.e.level = 1; assert.equal(d.startAction(d.e, 'tech3'), false);
  d.e.level = 7; assert.equal(d.startAction(d.e, 'tech0'), true);
  assert.equal(d.e.aura, 100 - monari[d.e.id].techniques[0].cost);
  assert.equal(d.startAction(d.e, 'strike'), false);
  advance(d, 1.4); assert.equal(d.startAction(d.e, 'tech0'), false);
});

test('30, 60 and 120 FPS produce identical contact and resource outcomes', () => {
  const results = [30,60,120].map(fps => {
    const d = duel('miko', 'pangnor'); d.move('tech0');
    advance(d, .5, fps); d.startAction(d.e, 'cast'); advance(d, 2, fps);
    return [d.p.hp, d.e.hp, d.p.contribution, d.e.contribution, d.aura.toFixed(5), d.e.aura.toFixed(5)];
  });
  assert.deepEqual(results[0], results[1]); assert.deepEqual(results[1], results[2]);
});

test('a projectile keeps its team after relay and cannot hit its own incoming partner', () => {
  const d = new Duel('flarepaw', 'sproutodon', 'practice', events, ['flarepaw', 'droplet'], {random: () => .5});
  d.ai = Infinity; d.move('tech1'); advance(d, .46);
  assert.equal(d.projectiles.length, 1);
  const shot = d.projectiles[0];
  // Retain an in-flight shot while relay becomes legal.
  shot.vx = .01; advance(d, 1); shot.life = 3; advance(d, .7);
  assert.equal(d.relay(), true); shot.vx = .85; advance(d, 1);
  assert.equal(d.p.hp, d.p.max); assert.ok(d.e.hp < d.e.max);
});

test('simultaneous lethal contacts trade instead of favoring update order', () => {
  const d = duel('sproutodon', 'sproutodon');
  d.p.hp = d.e.hp = 1;
  d.startAction(d.p, 'cast'); d.startAction(d.e, 'cast');
  advance(d, 1.1);
  assert.equal(d.p.hp, 0); assert.equal(d.e.hp, 0);
  assert.ok(d.label.includes('Double knockout'));
});


test('only the used technique cools down; a different ready slot works as soon as the first has done its work', () => {
  for (const side of ['p', 'e']) {
    const d = duel('miko', 'miko'), actor = d[side]; actor.aura = 100;
    assert.ok(d.startAction(actor, 'tech0'));
    while (actor.act) d.update(1 / 120);
    assert.ok(actor.cooldowns[0] > 0);
    assert.equal(d.startAction(actor, 'tech0'), false);
    assert.equal(d.startAction(actor, 'tech1'), true, 'no shared post-technique lock');
    assert.ok(actor.cooldowns[1] > 0); assert.equal(actor.cooldowns[2], 0);
  }
});

test('three/four basic chains exhaust only basics; zero-Aura step remains available', () => {
  for (const id of Object.keys(monari)) {
    const d = duel(id, 'pangnor'); d.e.hp = d.e.max = 10000; d.aura = 0;
    for (let n = 0; n < basicLimit(id); n++) {
      assert.ok(d.move('strike'), `${id} basic ${n}`);
      while (d.p.act) d.update(1 / 120);
      assert.equal(d.p.basicCount, n + 1);
    }
    assert.ok(d.p.basicLock > 0); assert.equal(d.move('strike'), false);
    assert.equal(d.beginCharge(), false, 'charge cannot bypass basic fatigue');
    d.aura = 100; assert.ok(d.move('tech0'), 'fatigue does not block techniques');
    while (d.p.act) d.update(1 / 120);
    advance(d, ['uvee','nimbli','prismaris'].includes(id)?5.1:1);
    assert.equal(d.p.basicCount, 0); assert.equal(d.p.basicLock, 0);
    d.aura = 0; assert.ok(d.move('step'), 'free escape at zero Aura');
  }
});

test('pausing basic pressure resets its chain without needing to reach exhaustion', () => {
  const d = duel(); d.move('strike'); while (d.p.act) d.update(1 / 120);
  assert.equal(d.p.basicCount, 1); advance(d, 1);
  assert.equal(d.p.basicCount, 0); assert.ok(d.move('strike'));
});

test('restored projectile cores are larger and use the same radius for rendering and contact', () => {
  for (const id of ['flarepaw', 'umbrelette', 'duskhare', 'voltkit', 'pufflet']) {
    const d = duel(id, 'pangnor'); d.move('tech1'); for (let i = 0; i < 60 && !d.projectiles.length; i++) advance(d, .01);
    assert.equal(d.projectiles.length, 1, id);
    assert.ok(d.projectiles[0].radius >= .06, id);
    assert.ok(d.projectiles[0].radius <= .075, id);
  }
});

test('a basic-only recovery never locks out zero-Aura evasion', () => {
  const d = duel('droplet', 'pangnor'); d.e.hp = 10000;
  for (let n = 0; n < 3; n++) { d.move('strike'); while (d.p.act) d.update(1 / 120); }
  assert.ok(d.p.basicLock > 0); d.aura = 0;
  assert.equal(d.move('strike'), false); assert.equal(d.move('step'), true);
});

function finishAction(d: any, side = 'p') {
  let ticks = 0;
  while (d[side].act && ticks++ < 1200) d.update(1 / 120);
  assert.ok(ticks < 1200, 'approach must finish, never chase forever');
  return ticks / 120;
}

test('Speed changes real approach time while head starts and bounded startup still matter', () => {
  assert.ok(approachSpeed(67) > approachSpeed(28));
  const old = monari.miko.stats.speed;
  try {
    const times = [28, 67].map(speed => {
      monari.miko.stats.speed = speed;
      const d = duel('miko', 'pangnor'); d.e.hp = 10000; d.move('strike');
      let n = 0; while (d.p.act && !d.p.act.landed && n++ < 400) d.update(1 / 120);
      assert.ok(d.p.act?.landed); return n;
    });
    assert.ok(times[1] < times[0] - 8, `fast ${times[1]}, slow ${times[0]}`);
  } finally { monari.miko.stats.speed = old; }
  const early = duel('pangnor', 'miko'); early.e.hp = 10000; early.p.hp = 10000;
  early.move('strike'); advance(early, .8); // Miko now has a faster first jab within its three-piece basic.
  early.startAction(early.e, 'strike'); advance(early, 1.5);
  assert.ok(early.e.hp < 10000, 'early slow attack can connect before a late fast attack');
});

test('mid-range lash misses distant targets but intercepts an incoming melee approach', () => {
  const miss = duel('sproutodon', 'miko'); miss.move('tech0'); finishAction(miss);
  assert.equal(miss.e.hp, miss.e.max);
  const intercept = duel('sproutodon', 'pangnor');
  intercept.startAction(intercept.e, 'strike'); advance(intercept, .22);
  intercept.move('tech0'); advance(intercept, .9);
  assert.ok(intercept.e.hp < intercept.e.max, 'lash intercepts approaching body');
  assert.equal(intercept.p.hp, intercept.p.max, 'intercept interrupts the incoming light attack');
});

test('light contact interrupts light wind-up symmetrically; same-tick contacts trade', () => {
  for (const side of ['p', 'e']) {
    const d = duel('miko', 'miko'); const attacker = d[side], target = side === 'p' ? d.e : d.p;
    d.attack(attacker, 'strike'); d.attack(target, 'strike');
    d.damage(attacker, target, 'strike');
    assert.equal(target.act, null); assert.ok(target.lock > 0);
  }
  const trade = duel('miko', 'miko'); trade.startAction(trade.p, 'strike'); trade.startAction(trade.e, 'strike');
  advance(trade, 2); assert.ok(trade.p.hp < trade.p.max); assert.ok(trade.e.hp < trade.e.max);
});

test('armor is move-specific and timed: light deals damage, heavy breaks it, and a charged attack holds firm', () => {
  const protectedDuel = duel('flarepaw', 'pangnor');
  protectedDuel.attack(protectedDuel.p, 'strike'); protectedDuel.attack(protectedDuel.e, 'heavy');
  protectedDuel.e.act.t = protectedDuel.e.act.duration * .3;
  const heavy = protectedDuel.e.act;
  assert.ok(armorActive(heavy)); protectedDuel.damage(protectedDuel.p, protectedDuel.e, 'strike');
  assert.ok(protectedDuel.e.hp < protectedDuel.e.max); assert.equal(protectedDuel.e.act, heavy);
  assert.ok(protectedDuel.pop.some((p: any) => p.text.includes('ARMORED')));
  const breaker = duel('flarepaw', 'pangnor'); breaker.attack(breaker.p, 'heavy'); breaker.attack(breaker.e, 'heavy');
  breaker.e.act.t = breaker.e.act.duration * .3; breaker.damage(breaker.p, breaker.e, 'heavy');
  assert.equal(breaker.e.act, null); assert.ok(breaker.pop.some((p: any) => p.text.includes('ARMOR BREAK')));
  const startup = duel('flarepaw', 'pangnor'); startup.attack(startup.p, 'strike'); startup.attack(startup.e, 'heavy');
  assert.equal(armorActive(startup.e.act), false); const wound = startup.e.act; startup.damage(startup.p, startup.e, 'strike'); assert.equal(startup.e.act, wound, 'a tap never stops a charged attack');
  assert.ok(startup.e.hp < startup.e.max, 'it still hurts'); assert.ok(startup.pop.some((p: any) => p.text.includes('HELD FIRM')));
  assert.equal(moveProfile('pangnor', 'strike').armor, 0, 'bulk alone does not armor every move');
  assert.equal(moveProfile('flarepaw', 'heavy').armor, 0, 'heavy alone does not imply armor');
});

test('the four moves stop only for something heavy, a Soul Burst for nothing, and a basic for anything', () => {
  const hit = (blow: string, target: string) => { const d = duel('flarepaw', 'miko'); d.p.burst = d.e.burst = 100; d.p.aura = d.e.aura = 100; d.startAction(d.e, target); const act = d.e.act; d.attack(d.p, blow); d.damage(d.p, d.e, blow); assert.ok(d.e.hp < d.e.max); return d.e.act === act; };
  assert.equal(hit('strike', 'strike'), false); assert.equal(hit('strike', 'tech0'), true); assert.equal(hit('strike', 'signature'), true);
  assert.equal(hit('heavy', 'tech0'), false); assert.equal(hit('heavy', 'heavy'), false); assert.equal(hit('heavy', 'signature'), true); assert.equal(hit('signature', 'tech0'), false);
  // A planted counter still beats whoever runs into it.
  const d = duel('miko', 'flarepaw'); d.startAction(d.e, 'tech0'); advance(d, .12); const run = d.e.act; assert.ok(run); d.attack(d.p, 'strike', { ...d.p.techniques[1], kind: 'melee', profile: { travel: 0 } }); d.damage(d.p, d.e, 'strike'); assert.equal(d.e.act, null, 'countered on the way in');
});
test('a committed run-up strikes on arrival; a tap keeps its readable beat', () => {
  const wait = (input: string) => { const d = duel('droplet', 'miko'); d.p.burst = 100; d.p.aura = 100; d.move(input); let arrived = -1; for (let i = 0; i < 360 && d.p.act; i++) { if (arrived < 0 && d.p.act.phase === 'attack') arrived = i; if (d.p.act.contactIndex > 0) return (i - arrived) / 120; advance(d, 1 / 120); } return 9; };
  assert.ok(wait('heavy') <= .09, 'charged ' + wait('heavy')); assert.ok(wait('tech1') <= .13, 'move ' + wait('tech1')); assert.ok(wait('strike') >= .10, 'tap ' + wait('strike'));
});
test('projectiles can interrupt approach; released shots survive caster interruption', () => {
  const d = duel('flarepaw', 'pangnor');
  d.move('tech1'); advance(d, .46); assert.ok(d.projectiles.length);
  const shot = d.projectiles[0];
  d.attack(d.e, 'strike'); d.damage(d.e, d.p, 'strike');
  assert.ok(d.projectiles.includes(shot)); advance(d, 1);
  assert.ok(d.e.hp < d.e.max, 'travelling shot hits the approaching opponent');
});

test('opposing approaches never cross through one another and are frame-rate independent', () => {
  const results = [30, 60, 120].map(fps => {
    const d = duel('flarepaw', 'pangnor'); d.startAction(d.p, 'strike'); d.startAction(d.e, 'heavy');
    for (let n = 0; n < fps * 3; n++) {
      d.update(1 / fps);
      assert.ok(combatPose(d.p).x <= combatPose(d.e).x + .001, 'no cross-through');
    }
    return [d.p.hp, d.e.hp, d.p.contribution, d.e.contribution];
  });
  assert.deepEqual(results[0], results[1]); assert.deepEqual(results[1], results[2]);
});
test('the cheap little shots come in threes: then every one of them rests, and a pause starts the count again', async () => {
  const { UNIVERSAL_MOVES } = await import('../v2/move-library.js') as any, { COMBAT: C } = await import('../v2/combat-rules.js') as any, quick = UNIVERSAL_MOVES.filter((t: any) => t.quick); assert.equal(quick.length, 12); assert.ok(quick.every((t: any) => t.cost === 12));
  const fire = (pause: number) => { const d: any = duel(); d.started = true; d.p.techniques = [quick[0], quick[1], d.p.techniques[2], d.p.techniques[3]]; d.p.cooldowns = [0, 0, 0, 0]; const rests = []; for (let n = 0; n < 3; n++) { d.p.aura = 90; d.e.act = null; d.p.lock = 0; d.p.act = null; d.p.cooldowns = [0, 0, 0, 0]; assert.ok(d.startAction(d.p, 'tech0')); rests.push([...d.p.cooldowns]); advance(d, pause); } return rests; };
  const row = fire(.7); assert.ok(row[0][0] < 1 && row[1][0] < 1 && row[2][0] > 3 && row[2][1] > 3, JSON.stringify(row)); const calm = fire(C.quick.keep + 1.2); assert.ok(calm.every(r => r[0] < 1), JSON.stringify(calm));
});
