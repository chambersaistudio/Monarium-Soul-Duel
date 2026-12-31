// The way to the other player: one connection to the game's server (server/src/duelHall.ts),
// which opens a room, brings two people together and passes on what they press. A phone drops
// connections all the time (a look at a message is enough), so a seat in a room is kept and
// taken again by itself, even after the whole page was thrown away.
import { ART_API } from './art-settings.js';
const PLAY = new Set(['i', 'h', 'm', 'end', 'again', 'apart']), DEAF = 6500;
const SEAT = 'monarium:online-seat', KEEP = 4 * 60_000, TRY = 900, GIVE_UP = 44_000;
export const duelsAt = ART_API ? ART_API.replace(/^http/, 'ws') + '/api/duels' : '';

export class Online {
  // `token` gives a fresh sign-in token, `on` is told what happens: room, no, match, go, resume, left, away, here, again, lost, press
  constructor({ url = duelsAt, token, hello, on, storage, Socket = globalThis.WebSocket, now = Date.now }) { Object.assign(this, { url, token, hello, on, storage, Socket, now }); this.socket = null; this.seat = null; this.closed = false; this.lag = 60; this.broke = 0; this.busy = false; this.pings = new Map(); }
  tell(name, ...facts) { if (!this.closed) this.on[name]?.(...facts); }
  async open(first) {
    if (this.busy || this.closed) return; this.busy = true; let token = '';
    try { token = await this.token(); } catch {} if (this.closed) return;
    if (!token) { this.busy = false; this.dropped('sign in'); return; }
    this.flow = false; const socket = this.socket = new this.Socket(this.url), mine = () => this.socket === socket && !this.closed;
    const slow = setTimeout(() => { if (mine() && socket.readyState !== 1) socket.close(); }, 9000);
    socket.onopen = () => { clearTimeout(slow); if (mine()) socket.send(JSON.stringify({ t: 'hello', token, ...this.hello() })); };
    socket.onmessage = event => { if (!mine()) return; let m; try { m = JSON.parse(event.data); } catch { return; } this.heardAt = performance.now(); if (m.t === 'hi') { this.busy = false; this.name = m.name; this.beat(); first ? this.send(first) : this.seat && this.send({ t: 'back', code: this.seat.code, key: this.seat.key }); first = null; } else this.hear(m); };
    socket.onclose = event => { clearTimeout(slow); if (!mine()) return; this.busy = false; this.socket = null; this.flow = false; clearInterval(this.beating); this.dropped(event.code === 4003 ? 'sign in' : 'offline'); };
  }
  dropped(why) {
    if (this.closed) return; const now = this.now();
    if (!this.seat || why === 'sign in') { this.lost(why); return; }
    this.broke ||= now; if (now - this.broke > GIVE_UP && !globalThis.document?.hidden) { this.lost('offline'); return; }
    this.tell('trying'); clearTimeout(this.again); this.again = setTimeout(() => this.open(), TRY);
  }
  lost(why) { this.forget(); this.tell('lost', why); this.close(false); }
  // A phone that wakes up doesn't wait for its next try.
  wake() { if (!this.closed && this.seat && (!this.socket || this.socket.readyState > 1)) { clearTimeout(this.again); this.broke = this.now(); this.busy = false; this.open(); } }
  // A phone can keep a dead connection open for a long time. No answer means it is dead.
  beat() { clearInterval(this.beating); const ping = () => { if (performance.now() - this.heardAt > DEAF && !globalThis.document?.hidden) { const dead = this.socket; if (dead?.onclose) { const end = dead.onclose; dead.onclose = null; try { dead.close(); } catch {} end({ code: 4000 }); } return; } const n = Math.floor(performance.now()); this.pings.set(n, performance.now()); if (this.pings.size > 6) this.pings.delete(this.pings.keys().next().value); this.send({ t: 'ping', n }); }; ping(); setTimeout(ping, 250); this.beating = setInterval(ping, 2000); }
  // What belongs to a duel waits until both ends agree on what already arrived (`flow`): after a
  // lost connection the missed presses have to go first, or the other side would skip them.
  send(m) { if (this.socket?.readyState !== 1 || !this.flow && PLAY.has(m.t)) return false; this.socket.send(JSON.stringify(m)); return true; }
  keep(seat) { this.seat = seat; try { this.storage?.setItem(SEAT, JSON.stringify({ ...seat, at: this.now() })); } catch {} }
  forget() { this.seat = null; try { this.storage?.removeItem(SEAT); } catch {} }
  hear(m) {
    if (m.t === 'pong') { const at = this.pings.get(m.n); if (at) { this.pings.delete(m.n); const half = (performance.now() - at) / 2; this.lag = half < this.lag ? half : this.lag + (half - this.lag) * .12; } return; }
    if (m.t === 'i' || m.t === 'h' || m.t === 'm') { this.tell('press', m); return; }
    if (m.t === 'room') { this.broke = 0; this.keep({ code: m.code, key: m.key }); }
    else if (m.t === 'match' || m.t === 'resume') { this.broke = 0; this.flow = m.t === 'match'; this.keep({ code: m.code, key: m.key }); }
    else if (m.t === 'left') this.forget();
    else if (m.t === 'no' && this.seat && m.why === 'gone') { this.lost('gone'); return; }
    this.tell(m.t, m);
  }
  leave() { this.send({ t: 'leave' }); this.forget(); }
  close(tell = true) { if (tell && this.seat) this.leave(); this.closed = true; clearInterval(this.beating); clearTimeout(this.again); const socket = this.socket; this.socket = null; if (socket) { socket.onclose = null; try { socket.close(); } catch {} } }
}
// The seat from before the page was reloaded, if it can still be warm.
export function keptSeat(storage, now = Date.now()) { try { const s = JSON.parse(storage.getItem(SEAT)); return s?.code && s.key && now - s.at < KEEP ? { code: s.code, key: s.key } : null; } catch { return null; } }
export const dropSeat = storage => { try { storage.removeItem(SEAT); } catch {} };
// An invitation: …/?duel=ABCD. It survives signing in and the page being loaded again.
const CALL = 'monarium:online-invite';
export const inviteLink = code => 'https://monarium.chambersaistudio.com/?duel=' + code;
export function readInvite(address, storage) { const code = (new URL(address).searchParams.get('duel') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4); if (code.length === 4) try { storage.setItem(CALL, code); } catch {} return code.length === 4 ? code : ''; }
export const keptInvite = storage => { try { return storage.getItem(CALL) || ''; } catch { return ''; } };
export const dropInvite = storage => { try { storage.removeItem(CALL); } catch {} };
