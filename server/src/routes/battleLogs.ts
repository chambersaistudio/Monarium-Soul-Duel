import express, { Router, type RequestHandler } from 'express';
import type { Pool } from 'pg';
import { z } from 'zod';

// Battle records from the game (v2/battle-log.js), and the digest the weekly review reads.
// Anyone's game may send; only an admin may read. The digest is also printed to the
// service log, one JSON line at a time, so it can be read without the admin password.
// See docs/gameplay/BATTLE_LOG.md.
const count = z.number().finite();
const row = z.object({ use: count, hit: count, guard: count, perfect: count, miss: count, dodge: count, crit: count, counter: count, dmg: count, want: count });
const shape = z.object({
  v: z.number().int(), id: z.string().uuid(), device: z.string().uuid(), at: z.string().max(40), app: z.string().max(60).default(''),
  result: z.enum(['win', 'lose', 'left', 'closed', 'practice', 'draw']), kind: z.string().max(20), seconds: z.number().min(0).max(36000),
  sides: z.array(z.array(z.object({ id: z.string().max(40), lv: count, bond: count, st: count, hp: count, max: count, ab: z.string().max(60), mv: z.array(z.string().max(60)).max(6) })).min(1).max(6)).length(2),
  crit: z.tuple([count, count]), tally: z.record(z.string().max(160), row), flags: z.array(z.object({ code: z.string().max(40), n: count, at: count, detail: z.unknown(), more: z.array(z.unknown()).max(6) })).max(60), events: z.array(z.array(z.unknown()).max(30)).max(1700),
}).passthrough();
type Log = z.infer<typeof shape>;
type Tally = z.infer<typeof row>;

const KEEP_DAYS = 180, LIMIT = 90, WINDOW = 60 * 60 * 1000, DAY = 24 * WINDOW;
const line = (name: string, facts: Record<string, unknown>) => console.log(JSON.stringify({ level: 'info', message: name, ...facts }));

export function createBattleLogRouter(pool: Pool, requireAdmin: RequestHandler): Router {
  const router = Router(), seen = new Map<string, { n: number; since: number }>();
  // Nobody plays ninety duels an hour. Counted per device in memory only.
  const busy = (who: string) => { const now = Date.now(); if (seen.size > 5000) for (const [k, v] of seen) if (now - v.since > WINDOW) seen.delete(k); const mine = seen.get(who); if (!mine || now - mine.since > WINDOW) { seen.set(who, { n: 1, since: now }); return seen.size > 20000; } return ++mine.n > LIMIT; };
  router.post('/', express.json({ limit: '400kb' }), async (request, response) => {
    const parsed = shape.safeParse(request.body);
    if (!parsed.success) { response.status(400).json({ error: 'This is not a battle record.' }); return; }
    const log: Log = parsed.data;
    if (busy(log.device)) { response.status(429).json({ error: 'Too many battle records.' }); return; }
    const flags = log.flags.reduce((n, f) => n + f.n, 0), lead = (n: number) => log.sides[n]?.[0]?.id ?? '';
    const saved = await pool.query('INSERT INTO battle_logs (id,device,app,kind,result,seconds,mine,foe,flag_count,log) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (id) DO NOTHING', [log.id, log.device, log.app, log.kind, log.result, log.seconds, lead(0), lead(1), flags, JSON.stringify(log)]);
    if (saved.rowCount) {
      line('battle-log', { battle: log.id.slice(0, 8), app: log.app, kind: log.kind, result: log.result, seconds: log.seconds, mine: log.sides[0]!.map(a => a.id + ' ' + a.lv).join(', '), foe: log.sides[1]!.map(a => a.id + ' ' + a.lv).join(', '), flags });
      for (const f of log.flags) line('battle-flag', { battle: log.id.slice(0, 8), code: f.code, n: f.n, detail: JSON.stringify(f.detail).slice(0, 900) });
    }
    response.status(201).json({ ok: true });
  });
  router.get('/', requireAdmin, async (request, response) => {
    const flagged = request.query.flagged === '1', limit = Math.min(200, Math.max(1, Number(request.query.limit) || 50));
    const found = await pool.query('SELECT id,received_at,app,kind,result,seconds,mine,foe,flag_count FROM battle_logs WHERE ($1::boolean = false OR flag_count > 0) ORDER BY received_at DESC LIMIT $2', [flagged, limit]);
    response.json({ battles: found.rows });
  });
  router.get('/digest', requireAdmin, async (request, response) => { response.json(await digest(pool, Math.min(90, Math.max(1, Number(request.query.days) || 7)))); });
  router.get('/:id', requireAdmin, async (request, response) => {
    const id = z.string().uuid().safeParse(request.params.id); const found = id.success ? await pool.query('SELECT log FROM battle_logs WHERE id=$1', [id.data]) : { rows: [] };
    if (!found.rows.length) { response.status(404).json({ error: 'No such battle.' }); return; } response.json(found.rows[0]!.log);
  });
  return router;
}

// Everything worth knowing about the last days, small enough to read.
export async function digest(pool: Pool, days: number) {
  const { rows } = await pool.query("SELECT id, app, device, kind, result, seconds, mine, foe, log->'tally' AS tally, log->'flags' AS flags, log->'crit' AS crit, log->'sides' AS sides, log->>'rival' AS rival, (log->>'helped')::boolean AS helped FROM battle_logs WHERE received_at > now() - ($1 || ' days')::interval ORDER BY received_at DESC LIMIT 5000", [String(days)]);
  return summarize(rows, days);
}
type Row = { id: string; app: string; device: string; kind: string; result: string; seconds: number; mine: string; foe: string; tally: Record<string, Tally>; flags: { code: string; n: number; detail: unknown }[]; crit: [number, number]; sides: { id: string; lv: number }[][]; rival?: string | null; helped?: boolean | null };
// A practice duel against somebody who only stands there says nothing about balance: every hit
// lands and nobody answers. It is counted as a duel, checked for mistakes, and kept out of
// every number about winning, hitting and damage. Older records don't say how the rival
// behaved, so there a rival that never attacked counts as standing still.
export const counts = (r: Pick<Row, 'kind' | 'tally' | 'rival' | 'helped'>) => r.kind !== 'practice' || !r.helped && (r.rival ? r.rival === 'normal' : Object.entries(r.tally || {}).some(([key, t]) => key.startsWith('1:') && !/:(guard|step)$/.test(key) && t.use > 0));
export function summarize(rows: Row[], days: number) {
  const moves = new Map<string, Tally & { battles: number }>(), flags = new Map<string, { n: number; battles: number; examples: unknown[] }>(), fighters = new Map<string, { played: number; won: number; lost: number }>(), kinds: Record<string, { n: number; win: number; lose: number; left: number; seconds: number }> = {}, crit: [number, number] = [0, 0];
  let still = 0; const keepFlags = (r: Row) => {for (const f of r.flags || []) { const x = flags.get(f.code) || { n: 0, battles: 0, examples: [] }; x.n += f.n; x.battles++; if (x.examples.length < 4) x.examples.push({ battle: r.id.slice(0, 8), app: r.app, detail: f.detail }); flags.set(f.code, x); } };
  for (const r of rows) {
    const real = r.kind !== 'practice', k = kinds[r.kind] ||= { n: 0, win: 0, lose: 0, left: 0, seconds: 0 }; k.n++; k.seconds += r.seconds; if (r.result === 'win') k.win++; else if (r.result === 'lose') k.lose++; else k.left++;
    crit[0] += r.crit?.[0] || 0; crit[1] += r.crit?.[1] || 0;
    if (real) { const f = fighters.get(r.mine) || { played: 0, won: 0, lost: 0 }; f.played++; if (r.result === 'win') f.won++; if (r.result === 'lose') f.lost++; fighters.set(r.mine, f); }
    if (!counts(r)) { still++; keepFlags(r); continue; }
    for (const [key, t] of Object.entries(r.tally || {})) { const [side, id, stage, move] = key.split(':'), name = (side === '0' ? 'player ' : 'rival ') + id + ' s' + stage + ' ' + move, m = moves.get(name) || { battles: 0, use: 0, hit: 0, guard: 0, perfect: 0, miss: 0, dodge: 0, crit: 0, counter: 0, dmg: 0, want: 0 }; m.battles++; for (const f of ['use', 'hit', 'guard', 'perfect', 'miss', 'dodge', 'crit', 'counter', 'dmg', 'want'] as const) m[f] += t[f] || 0; moves.set(name, m); }
    keepFlags(r);
  }
  for (const k of Object.values(kinds)) k.seconds = Math.round(k.seconds / k.n);
  return { days, battles: rows.length, standingStill: still, devices: new Set(rows.map(r => r.device)).size, kinds, crit: { got: crit[0], expected: Math.round(crit[1] * 10) / 10 }, fighters: Object.fromEntries([...fighters].sort((a, b) => b[1].played - a[1].played)), flags: Object.fromEntries(flags),
    moves: Object.fromEntries([...moves].sort((a, b) => b[1].use - a[1].use).slice(0, 160).map(([name, m]) => [name, { ...m, want: Math.round(m.want), each: m.use ? Math.round(m.dmg / m.use * 10) / 10 : 0 }])) };
}
// Once a day the last week goes into the service log, and very old records go away.
export function startBattleDigest(pool: Pool): void {
  const run = async () => {
    try {
      const d = await digest(pool, 7); await pool.query("DELETE FROM battle_logs WHERE received_at < now() - ($1 || ' days')::interval", [String(KEEP_DAYS)]);
      const { moves, flags, fighters, ...top } = d; line('battle-digest', top); for (const [code, f] of Object.entries(flags)) line('battle-digest-flag', { code, n: f.n, battles: f.battles, examples: JSON.stringify(f.examples).slice(0, 3000) });
      for (const [name, f] of Object.entries(fighters)) line('battle-digest-fighter', { name, ...f }); for (const [name, m] of Object.entries(moves).slice(0, 80)) line('battle-digest-move', { name, ...m });
    } catch (error) { console.error('battle digest', error); }
  };
  setTimeout(run, 30_000).unref(); setInterval(run, DAY).unref();
}
