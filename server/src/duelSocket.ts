import type { Server } from 'node:http';
import type { Pool } from 'pg';
import { WebSocketServer, type WebSocket } from 'ws';
import { DuelHall } from './duelHall.js';
import type { SessionCheck } from './session.js';

// The door of the duel hall: /api/duels as a WebSocket. A browser can't put a sign-in token
// on a socket's request, so it comes as the first message and is checked like any other.
const HELLO = 12_000, BEAT = 20_000, MOST = 2000;
export function attachDuels(server: Server, { pool, check, allowed }: { pool: Pick<Pool, 'query'>; check: SessionCheck | null; allowed: (origin: string) => boolean }) {
  const hall = new DuelHall(Date.now, (name, facts) => console.log(JSON.stringify({ level: 'info', message: name, ...facts })));
  const sockets = new WebSocketServer({ noServer: true, maxPayload: 24 * 1024 }), alive = new WeakSet<WebSocket>();
  server.on('upgrade', (request, socket, head) => {
    const path = (request.url ?? '').split('?')[0], origin = request.headers.origin ?? '';
    if (path !== '/api/duels' || !check || !allowed(origin) || sockets.clients.size >= MOST) { socket.end('HTTP/1.1 ' + (path !== '/api/duels' ? '404 Not Found' : !check || sockets.clients.size >= MOST ? '503 Service Unavailable' : '403 Forbidden') + '\r\nConnection: close\r\n\r\n'); return; }
    sockets.handleUpgrade(request, socket, head, ws => sockets.emit('connection', ws, request));
  });
  sockets.on('connection', (ws: WebSocket) => {
    let state: 'new' | 'asking' | 'in' = 'new'; const late = setTimeout(() => ws.close(4001, 'no hello'), HELLO);
    const wire = { send: (text: string) => { if (ws.readyState === ws.OPEN) ws.send(text); }, close: () => ws.close() };
    alive.add(ws); ws.on('pong', () => alive.add(ws)); ws.on('error', () => ws.terminate());
    ws.on('close', () => { clearTimeout(late); hall.gone(wire); });
    ws.on('message', async data => {
      let message; try { message = JSON.parse(String(data)); } catch { ws.close(4002, 'not a message'); return; }
      if (state === 'in') { hall.hear(wire, message); return; }
      if (state !== 'new' || message?.t !== 'hello') return; state = 'asking';
      try {
        const player = await check!(typeof message.token === 'string' ? message.token : '');
        const { rows } = await pool.query('INSERT INTO players (id) VALUES ($1) ON CONFLICT (id) DO UPDATE SET last_seen = now() RETURNING name', [player]);
        if (ws.readyState !== ws.OPEN) return; clearTimeout(late); hall.enter(wire, { player, name: rows[0]?.name || 'Bonder' }, message); state = 'in';
      } catch { ws.close(4003, 'sign in'); }
    });
  });
  const beat = setInterval(() => { for (const ws of sockets.clients) { if (!alive.has(ws)) { ws.terminate(); continue; } alive.delete(ws); ws.ping(); } }, BEAT), sweep = setInterval(() => hall.sweep(), 3000);
  beat.unref(); sweep.unref(); return { hall, close: () => { clearInterval(beat); clearInterval(sweep); for (const ws of sockets.clients) ws.terminate(); sockets.close(); } };
}
