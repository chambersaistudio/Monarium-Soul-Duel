import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { DuelHall, HALL } from '../server/src/duelHall.js';
import { attachDuels } from '../server/src/duelSocket.js';
import { Online, dropInvite, inviteLink, keptInvite, keptSeat, readInvite } from '../v2/online.js';

const box = () => { const got: any[] = [], wire = { closed: false, send: (t: string) => { got.push(JSON.parse(t)); }, close() { wire.closed = true; } }; return { got, wire, last: (t: string) => got.filter(m => m.t === t).at(-1) }; };
const TEAM = [{ id: 'droplet', level: 9 }];
function hall() { let now = 1000; const said: any[] = [], h = new DuelHall(() => now, (name, facts) => said.push([name, facts])); const come = (player: string, v = '1', team: unknown = TEAM) => { const b = box(); h.enter(b.wire, { player, name: player.toUpperCase() }, { t: 'hello', v, team }); return { ...b, say: (t: string, more = {}) => h.hear(b.wire, { t, ...more }), go: () => h.gone(b.wire) }; }; return { h, come, said, wait: (ms: number) => { now += ms; h.sweep(); } }; }
const paired = () => { const x = hall(), a = x.come('ann'), b = x.come('bob'); a.say('make', { even: false }); const code = a.last('room').code; b.say('join', { code: code.toLowerCase() }); return { ...x, a, b, code }; };
const running = () => { const x = paired(); x.a.say('ready'); assert.equal(x.a.last('go'), undefined); x.b.say('ready'); assert.ok(x.a.last('go') && x.b.last('go')); return x; };

test('a friend joins with the code and both get the same duel', () => {
  const { a, b } = running(), [ma, mb] = [a.last('match'), b.last('match')];
  assert.equal(ma.seed, mb.seed); assert.deepEqual(ma.teams, mb.teams); assert.deepEqual(ma.names, ['ANN', 'BOB']); assert.deepEqual([ma.seat, mb.seat], [0, 1]); assert.equal(ma.even, false); assert.notEqual(ma.key, mb.key); assert.equal(JSON.stringify(ma).includes(mb.key), false, 'nobody gets the other one’s key');
  a.say('i', { k: 10, w: 'strike' }); assert.deepEqual(b.last('i'), { t: 'i', k: 10, w: 'strike' }); assert.equal(a.last('i'), undefined);
});
test('codes that do not work say why', () => {
  const { come } = hall(), a = come('ann'), b = come('bob', '2'), c = come('cat'), d = come('dan'); a.say('make'); const { code } = a.last('room');
  a.say('join', { code }); assert.equal(a.last('no').why, 'own'); b.say('join', { code }); assert.equal(b.last('no').why, 'version'); c.say('join', { code: 'QQQQ' + code }); assert.equal(c.last('no').why, 'code'); c.say('join', { code }); d.say('join', { code }); assert.equal(d.last('no').why, 'code');
});
test('find a duel pairs two different players with the same version', () => {
  const { come, h } = hall(), a = come('ann'), again = come('ann'), old = come('old', '0'), b = come('bob'); a.say('find'); again.say('find'); old.say('find'); assert.equal(h.rooms.size, 3); b.say('find'); assert.ok(a.last('match') && b.last('match')); assert.equal(again.last('match'), undefined); assert.equal(old.last('match'), undefined);
});
test('a lost connection keeps the seat, and every press is still there', () => {
  const x = running(), { a, b, code, come } = x; a.say('i', { k: 5, w: 'tech0' }); b.say('i', { k: 7, w: 'guard+' }); a.say('h', { k: 40, at: 36, lag: 20 }); const key = a.last('match').key; a.go(); assert.ok(b.last('away')); b.say('i', { k: 60, w: 'guard-' });
  const thief = come('eve'); thief.say('back', { code, key }); assert.equal(thief.last('no').why, 'gone', 'a key only works for its own player');
  const back = come('ann'); back.say('back', { code, key }); const r = back.last('resume'); assert.deepEqual(r.mine, [{ k: 5, w: 'tech0' }]); assert.deepEqual(r.theirs, [{ k: 7, w: 'guard+' }, { k: 60, w: 'guard-' }]); assert.equal(r.mineThrough, 40); assert.equal(r.stage, 'duel'); assert.ok(b.last('here'));
  back.say('i', { k: 41, w: 'strike' }); assert.equal(b.last('i').k, 41); back.say('i', { k: 12, w: 'strike' }); assert.equal(b.last('i').k, 41, 'nothing can be slipped into the past');
});
test('somebody who does not come back loses the seat', () => { const { a, b, wait, h } = running(); a.go(); wait(HALL.away - 1000); assert.equal(b.last('left'), undefined); wait(3000); assert.equal(b.last('left').why, 'gone'); assert.equal(h.rooms.size, 0); });
test('a host who is texting the code keeps the room, and the friend can already join', () => {
  const { come, wait } = hall(), a = come('ann'), b = come('bob'); a.say('make'); const { code, key } = a.last('room'); a.go(); wait(120_000); b.say('join', { code }); assert.ok(b.last('match')); wait(20_000); const back = come('ann'); back.say('back', { code, key }); assert.equal(back.last('resume').stage, 'loading'); back.say('ready'); b.say('ready'); assert.ok(back.last('go'));
});
test('a rematch needs both, and starts fresh', () => {
  const { a, b, said } = running(), seed = a.last('match').seed; a.say('i', { k: 3, w: 'strike' }); a.say('again'); assert.equal(b.last('again'), undefined); a.say('end', { result: 'win', mark: 5 }); b.say('end', { result: 'lose', mark: 5 }); assert.equal(said.at(-1)[1].agree, true);
  a.say('again'); assert.ok(b.last('again')); b.say('again'); assert.equal(a.got.filter(m => m.t === 'match').length, 2); assert.notEqual(a.last('match').seed, seed); a.say('ready'); b.say('ready'); a.say('i', { k: 1, w: 'strike' }); assert.equal(b.last('i').k, 1);
});
test('leaving tells the other one, and a chatterbox is cut off', () => {
  const { a, b, h } = running(); b.say('leave'); assert.equal(a.last('left').why, 'left'); assert.equal(h.rooms.size, 0); a.say('i', { k: 1, w: 'strike' });
  for (let i = 0; i < HALL.perSecond * 5; i++) a.say('ping', { n: i }); assert.ok(a.wire.closed); assert.ok(a.got.filter(m => m.t === 'pong').length <= HALL.perSecond);
});

const shelf = () => { const kept = new Map<string, string>(); return { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => { kept.set(k, v); }, removeItem: (k: string) => { kept.delete(k); } }; };
test('an invitation survives until it is used', () => { const s = shelf(); assert.equal(readInvite(inviteLink('ABCD'), s), 'ABCD'); assert.equal(keptInvite(s), 'ABCD'); dropInvite(s); assert.equal(keptInvite(s), ''); assert.equal(readInvite('https://x.y/?duel=%3Cscript', s), 'SCRI'); assert.equal(readInvite('https://x.y/', s), ''); });

const { WebSocket } = globalThis as any;
test('over a real socket: only signed-in players of our own page, and a dropped line heals', { skip: !WebSocket && 'needs a WebSocket client', timeout: 60_000 }, async () => {
  const server = createServer(), door = attachDuels(server, { pool: { query: async (_: any, [id]: any) => ({ rows: [{ name: id.slice(5) }] }) } as any, check: async t => { if (!/^user_/.test(t)) throw Error(); return t; }, allowed: o => o === '' || o === 'https://game.example' });
  await new Promise<void>(done => server.listen(0, '127.0.0.1', done)); const url = 'ws://127.0.0.1:' + (server.address() as AddressInfo).port + '/api/duels';
  const heard: any = {}, make = (who: string, s = shelf()) => { heard[who] = []; const on = new Proxy({}, { get: (_, t: string) => (m: any) => { heard[who].push([t, m]); } }); return new Online({ url, storage: s, token: async () => who, hello: () => ({ v: '1', team: TEAM }), on } as any); };
  const until = async (f: () => any) => { for (let i = 0; i < 1500; i++) { const v = f(); if (v) return v; await new Promise(r => setTimeout(r, 10)); } throw Error('waited too long: ' + String(f) + JSON.stringify(Object.fromEntries(Object.entries(heard).map(([k, v]: any) => [k, v.map((x: any) => x[0] + (x[1]?.k ?? '')).join()])))); }, got = (who: string, t: string) => heard[who].filter((x: any) => x[0] === t).at(-1)?.[1];
  const nobody = make('nobody'); nobody.open({ t: 'make' }); assert.equal(await until(() => got('nobody', 'lost')), 'sign in');
  const store = shelf(), a = make('user_ann', store), b = make('user_bob'); a.open({ t: 'make', even: true }); const { code } = await until(() => got('user_ann', 'room')); assert.equal(keptSeat(store)!.code, code); b.open({ t: 'join', code }); await until(() => got('user_ann', 'match') && got('user_bob', 'match')); a.send({ t: 'ready' }); b.send({ t: 'ready' }); await until(() => got('user_bob', 'go'));
  assert.ok(a.send({ t: 'i', k: 9, w: 'strike' })); assert.equal((await until(() => got('user_bob', 'press'))).k, 9);
  a.socket.close(); await until(() => heard.user_ann.some((x: any) => x[0] === 'trying')); assert.equal(a.send({ t: 'i', k: 11, w: 'strike' }), false); const r = await until(() => got('user_ann', 'resume')); assert.equal(r.mine.length, 1); assert.equal(a.send({ t: 'h', k: 50, at: 1 }), false, 'nothing new before the missed presses'); a.flow = true; assert.ok(a.send({ t: 'i', k: 11, w: 'strike' })); await until(() => got('user_bob', 'press').k === 11);
  await new Promise(r => setTimeout(r, 50)); a.close(); await until(() => got('user_bob', 'left')); assert.equal(keptSeat(store), null); b.close(); nobody.close(); door.close(); server.close();
});
