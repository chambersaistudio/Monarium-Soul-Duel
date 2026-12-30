import express, { Router, type RequestHandler } from 'express';
import type { Pool } from 'pg';
import { z } from 'zod';

// A signed-in player's name and games (v2/account.js). Everything here is about the person
// whose token came with the request; there is no way to ask about anybody else.
const NAME = z.string().trim().min(2).max(18).regex(/^[\p{L}\p{N}][\p{L}\p{N} _.'-]*$/u);
const slotOf = z.coerce.number().int().min(1).max(4);
const save = z.object({ base: z.number().int().min(0), played: z.number().int().min(0).max(100_000_000).default(0), data: z.object({ version: z.number(), starter: z.string().min(1).max(40), collection: z.array(z.string().max(40)).max(400) }).passthrough() });
const LIMIT = 40, WINDOW = 60_000;

export function createPlayersRouter(pool: Pool, requirePlayer: RequestHandler): Router {
  const router = Router(), seen = new Map<string, { n: number; since: number }>();
  router.use(requirePlayer, (_request, response, next) => {
    const id = response.locals.player as string, now = Date.now(); if (seen.size > 5000) for (const [k, v] of seen) if (now - v.since > WINDOW) seen.delete(k);
    const mine = seen.get(id); if (!mine || now - mine.since > WINDOW) seen.set(id, { n: 1, since: now }); else if (++mine.n > LIMIT) { response.status(429).json({ error: 'Too many requests. Wait a minute.' }); return; }
    response.setHeader('Cache-Control', 'no-store'); next();
  }, express.json({ limit: '600kb' }));
  const who = (response: express.Response) => response.locals.player as string;
  const arrive = (id: string) => pool.query('INSERT INTO players (id) VALUES ($1) ON CONFLICT (id) DO UPDATE SET last_seen = now() RETURNING name, created_at', [id]);

  router.get('/me', async (_request, response) => {
    const { rows } = await arrive(who(response)), saves = await pool.query('SELECT slot, rev, played, saved_at FROM cloud_saves WHERE player_id = $1 ORDER BY slot', [who(response)]);
    response.json({ name: rows[0]!.name, since: rows[0]!.created_at, saves: saves.rows.map(s => ({ slot: s.slot, rev: s.rev, played: s.played, at: new Date(s.saved_at).getTime() })) });
  });
  router.put('/me', async (request, response) => {
    const name = NAME.safeParse(request.body?.name); if (!name.success) { response.status(400).json({ error: 'Use 2 to 18 letters or numbers.' }); return; }
    await arrive(who(response)); await pool.query('UPDATE players SET name = $2 WHERE id = $1', [who(response), name.data]); response.json({ name: name.data });
  });
  // Deletes everything kept here about this player. The sign-in itself is deleted on the account page.
  router.delete('/me', async (_request, response) => { await pool.query('DELETE FROM players WHERE id = $1', [who(response)]); response.json({ ok: true }); });
  router.get('/me/saves/:slot', async (request, response) => {
    const slot = slotOf.safeParse(request.params.slot), found = slot.success ? await pool.query('SELECT rev, data, played, saved_at FROM cloud_saves WHERE player_id = $1 AND slot = $2', [who(response), slot.data]) : { rows: [] };
    if (!found.rows.length) { response.status(404).json({ error: 'Nothing is saved here.' }); return; }
    const s = found.rows[0]!; response.json({ rev: s.rev, data: s.data, played: s.played, at: new Date(s.saved_at).getTime() });
  });
  // `base` is the revision this device last had. If another device has saved since, nothing is
  // written and the game asks which one to keep.
  router.put('/me/saves/:slot', async (request, response) => {
    const slot = slotOf.safeParse(request.params.slot), sent = save.safeParse(request.body); if (!slot.success || !sent.success) { response.status(400).json({ error: 'This is not a Monarium save.' }); return; }
    await arrive(who(response)); const { base, data, played } = sent.data, values = [who(response), slot.data, JSON.stringify(data), played];
    const done = base === 0
      ? await pool.query('INSERT INTO cloud_saves (player_id, slot, data, played) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING RETURNING rev, saved_at', values)
      : await pool.query('UPDATE cloud_saves SET previous = data, data = $3, played = $4, rev = rev + 1, saved_at = now() WHERE player_id = $1 AND slot = $2 AND rev = $5 RETURNING rev, saved_at', [...values, base]);
    if (done.rows.length) { response.json({ rev: done.rows[0]!.rev, at: new Date(done.rows[0]!.saved_at).getTime() }); return; }
    const now = await pool.query('SELECT rev FROM cloud_saves WHERE player_id = $1 AND slot = $2', [who(response), slot.data]); response.status(409).json({ error: 'Another device saved this game.', rev: now.rows[0]?.rev ?? 0 });
  });
  router.delete('/me/saves/:slot', async (request, response) => {
    const slot = slotOf.safeParse(request.params.slot), rev = z.coerce.number().int().min(1).safeParse(request.query.rev); if (!slot.success || !rev.success) { response.status(400).json({ error: 'Which save?' }); return; }
    const gone = await pool.query('DELETE FROM cloud_saves WHERE player_id = $1 AND slot = $2 AND rev = $3', [who(response), slot.data, rev.data]); response.status(gone.rowCount ? 200 : 409).json({ ok: Boolean(gone.rowCount) });
  });
  return router;
}
