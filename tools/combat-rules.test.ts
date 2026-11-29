import assert from 'node:assert/strict';
import test, { before } from 'node:test';
Object.assign(globalThis, { Image: class {}, Audio: class { play() { return Promise.resolve(); } pause() {} }, document: { addEventListener() {} } });
let Duel: any, COMBAT: any, basicLimit: any, combatPose: any, projectileTouches: any, meleeTouches: any, evading: any, elementMatchup: any, attackElement: any, monari: any;
before(async () => {
  ({Duel} = await import('../v2/duel.js'));
  ({COMBAT, basicLimit, combatPose, projectileTouches, meleeTouches, evading, elementMatchup, attackElement} = await import('../v2/combat-rules.js'));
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
  a.attack(a.p, 'strike'); b.attack(b.p, 'strike'); b.p.act.element = 'neutral';
  a.damage(a.p, a.e, 'strike'); b.damage(b.p, b.e, 'strike');
  assert.ok(a.e.max - a.e.hp > (b.e.max - b.e.hp) * 1.6);
});

test('rapid taps cannot cancel the current animation', () => {
  const d = duel();
  assert.equal(d.move('strike'), true);
  const first = d.p.act;
  for (let n = 0; n < 40; n++) {
    assert.equal(d.move('strike'), false); assert.equal(d.beginCharge(), false);
    assert.equal(d.move('tech0'), false); d.update(1 / 120);
  }
  assert.equal(d.p.act, first);
  while (d.p.act) d.update(1 / 120);
  assert.equal(d.p.lock, 0);
  assert.equal(d.beginCharge(), true); advance(d, .5); assert.equal(d.release(), true);
  assert.equal(d.p.act.move, 'heavy');
});

test('moving target can leave a telegraphed area; home-position damage is impossible', () => {
  const still = duel('sproutodon', 'miko');
  still.move('tech2'); advance(still, 1); assert.ok(still.e.hp < still.e.max);
  const moving = duel('sproutodon', 'miko');
  moving.move('tech2'); advance(moving, .55);
  moving.startAction(moving.e, 'tech0'); advance(moving, .5);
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
  d.p.act.t = d.p.act.duration * d.p.act.contact;
  assert.equal(meleeTouches(d.p, d.e, d.p.act), true);
  d.e.x = .1;
  assert.equal(meleeTouches(d.p, d.e, d.p.act), false);
});

test('step works with zero Aura but retains its narrow evasion window and cooldown', () => {
  for (const side of ['p', 'e']) {
    const d = duel(), actor = d[side];
    actor.aura = 0;
    assert.equal(d.startAction(actor, 'step'), true);
    assert.equal(actor.aura, 0); assert.equal(evading(actor), false);
    actor.act.t = .2; assert.equal(evading(actor), true);
    actor.act.t = .4; assert.equal(evading(actor), false);
    advance(d, .5); assert.equal(d.startAction(actor, 'step'), false);
    advance(d, 1.5); assert.equal(d.startAction(actor, 'step'), true);
  }
});

test('guard drains Aura, expires when held and breaks under insufficient pressure budget', () => {
  const d = duel(); d.move('guard'); d.guardHeld = true;
  advance(d, 1.5); assert.ok(d.aura < 60); assert.equal(d.p.act.move, 'guard');
  advance(d, 1); assert.equal(d.p.act, null);
  const b = duel(); b.move('guard'); b.aura = 1;
  b.attack(b.e, 'heavy'); b.damage(b.e, b.p, 'heavy');
  assert.equal(b.p.act, null); assert.equal(b.aura, 0); assert.ok(b.p.lock >= .65);
  assert.ok(b.pop.some((p: any) => p.text.includes('GUARD BREAK')));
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


test('only the used technique cools down; a different ready slot works on the next animation tick', () => {
  for (const side of ['p', 'e']) {
    const d = duel('miko', 'miko'), actor = d[side]; actor.aura = 100;
    assert.ok(d.startAction(actor, 'tech0'));
    assert.equal(d.startAction(actor, 'tech1'), false, 'cannot interrupt animation');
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
    advance(d, 1);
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
  for (const id of ['flarepaw', 'droplet', 'umbrelette', 'miko', 'voltkit', 'pufflet']) {
    const d = duel(id, 'pangnor'); d.move(id === 'droplet' ? 'tech0' : 'tech1'); advance(d, .46);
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
