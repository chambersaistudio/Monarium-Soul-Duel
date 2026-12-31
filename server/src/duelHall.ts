import { randomBytes, randomInt } from 'node:crypto';

// Where two players meet (v2/online.js). The hall opens rooms, pairs people up and passes
// what they press on to each other. It never works out a duel: both games do that themselves
// from the same start (v2/net-duel.js). It does keep every press of a running duel, so
// somebody whose phone dropped the page can come back to it. Nothing is written to disk.
export interface Wire { send(text: string): void; close(): void }
type Message = Record<string, unknown> & { t: string };
type Press = { k: number; w: string };
interface Seat { key: string; player: string; name: string; avatar: string; team: unknown[]; wire: Wire | null; since: number; ready: boolean; again: boolean; presses: Press[]; through: number; end: { result: string; mark: number } | null }
interface Room { code: string; version: string; even: boolean; open: boolean; seats: Seat[]; stage: 'lobby' | 'loading' | 'duel' | 'after'; seed: number; made: number; began: number }
interface Guest { player: string; name: string; avatar: string; team: unknown[]; version: string; room: Room | null; seat: Seat | null; sent: number; window: number }

export const HALL = { letters: 'ABCDEFGHJKLMNPQRSTUVWXYZ', code: 4, wait: 20 * 60_000, away: 45_000, loading: 90_000, rooms: 500, presses: 30_000, perSecond: 90 } as const;
const text = (value: unknown, most: number) => typeof value === 'string' && value.length <= most ? value : '';

export class DuelHall {
  readonly rooms = new Map<string, Room>();
  private guests = new Map<Wire, Guest>();
  constructor(private now: () => number = Date.now, private log: (name: string, facts: Record<string, unknown>) => void = () => {}) {}
  private tell(wire: Wire | null, message: Message) { try { wire?.send(JSON.stringify(message)); } catch { /* it is on its way out */ } }
  private others(room: Room, seat: Seat) { return room.seats.find(s => s !== seat) ?? null; }

  // Somebody whose sign-in was checked (duelSocket.ts).
  enter(wire: Wire, who: { player: string; name: string }, hello: Message) {
    const team = Array.isArray(hello.team) ? hello.team.slice(0, 4) : [];
    this.guests.set(wire, { ...who, avatar: text(hello.avatar, 40), team, version: text(hello.v, 40), room: null, seat: null, sent: 0, window: this.now() });
    this.tell(wire, { t: 'hi', name: who.name });
  }
  hear(wire: Wire, message: Message) {
    const guest = this.guests.get(wire); if (!guest || typeof message?.t !== 'string') return;
    const now = this.now(); if (now - guest.window >= 1000) { guest.window = now; guest.sent = 0; } if (++guest.sent > HALL.perSecond) { if (guest.sent > HALL.perSecond * 4) wire.close(); return; }
    const { room, seat } = guest;
    switch (message.t) {
      case 'ping': this.tell(wire, { t: 'pong', n: message.n }); return;
      case 'make': this.leave(wire); this.make(wire, guest, message.even !== false, false); return;
      case 'find': this.leave(wire); this.find(wire, guest); return;
      case 'join': this.join(wire, guest, text(message.code, 12).toUpperCase().replace(/[^A-Z]/g, '')); return;
      case 'back': this.back(wire, guest, text(message.code, 12), text(message.key, 60)); return;
      case 'leave': this.leave(wire); return;
    }
    if (!room || !seat) return; const other = this.others(room, seat);
    switch (message.t) {
      case 'even': if (room.stage === 'lobby' && room.seats[0] === seat) { room.even = message.even !== false; this.show(room); } return;
      case 'ready': if (room.stage === 'loading') { seat.ready = true; if (other?.ready) { room.stage = 'duel'; room.began = now; for (const s of room.seats) this.tell(s.wire, { t: 'go' }); } } return;
      case 'i': {
        const k = Number(message.k), w = text(message.w, 12); if (room.stage !== 'duel' || !w || !Number.isInteger(k) || seat.presses.length >= HALL.presses) return;
        if (k < seat.through) { this.log('online-late', { room: room.code, tick: k, through: seat.through }); return; }
        seat.presses.push({ k, w }); seat.through = k; this.tell(other?.wire ?? null, { t: 'i', k, w }); return;
      }
      case 'h': { const k = Number(message.k); if (room.stage !== 'duel' || !Number.isInteger(k)) return; seat.through = Math.max(seat.through, k); this.tell(other?.wire ?? null, { t: 'h', k, at: Number(message.at) || 0, lag: Number(message.lag) || 0 }); return; }
      case 'm': if (room.stage === 'duel') this.tell(other?.wire ?? null, { t: 'm', k: Number(message.k), h: Number(message.h) }); return;
      case 'apart': this.log('online-apart', { room: room.code, version: room.version, tick: Number(message.k) || 0, teams: this.teams(room) }); return;
      case 'end': {
        if (room.stage !== 'duel' || seat.end) return; seat.end = { result: text(message.result, 8), mark: Number(message.mark) || 0 };
        if (other?.end) { room.stage = 'after'; this.log('online-duel', { room: room.code, version: room.version, even: room.even, seconds: Math.round((now - room.began) / 1000), result: room.seats[0]!.end!.result, agree: room.seats[0]!.end!.mark === room.seats[1]!.end!.mark, teams: this.teams(room) }); }
        return;
      }
      case 'again': if (seat.end && other) { seat.again = true; if (other.again) this.start(room); else this.tell(other.wire, { t: 'again' }); } return;
    }
  }
  private teams(room: Room) { return room.seats.map(s => s.team.map(m => (m as { id?: string; level?: number })?.id + ' ' + (m as { level?: number })?.level).join(', ')); }
  private sit(room: Room, wire: Wire, guest: Guest) {
    const seat: Seat = { key: randomBytes(18).toString('base64url'), player: guest.player, name: guest.name, avatar: guest.avatar, team: guest.team, wire, since: this.now(), ready: false, again: false, presses: [], through: 0, end: null };
    room.seats.push(seat); guest.room = room; guest.seat = seat; return seat;
  }
  private make(wire: Wire, guest: Guest, even: boolean, open: boolean) {
    if (this.rooms.size >= HALL.rooms) { this.tell(wire, { t: 'no', why: 'full' }); return; }
    let code = ''; do { code = Array.from({ length: HALL.code }, () => HALL.letters[randomInt(HALL.letters.length)]).join(''); } while (this.rooms.has(code));
    const room: Room = { code, version: guest.version, even, open, seats: [], stage: 'lobby', seed: 0, made: this.now(), began: 0 };
    this.rooms.set(code, room); this.sit(room, wire, guest); this.show(room);
  }
  private show(room: Room) { room.seats.forEach((s, n) => this.tell(s.wire, { t: 'room', code: room.code, key: s.key, seat: n, even: room.even, open: room.open })); }
  // "Find a duel": whoever has waited longest with the same version of the game, but never yourself.
  private find(wire: Wire, guest: Guest) {
    const room = [...this.rooms.values()].find(r => r.open && r.stage === 'lobby' && r.seats.length === 1 && r.version === guest.version && r.seats[0]!.player !== guest.player && r.seats[0]!.wire);
    if (!room) { this.make(wire, guest, true, true); return; } this.sit(room, wire, guest); this.start(room);
  }
  private join(wire: Wire, guest: Guest, code: string) {
    const room = this.rooms.get(code), why = !room || room.stage !== 'lobby' ? 'code' : room.version !== guest.version ? 'version' : room.seats[0]?.wire === wire ? 'own' : room.seats.length > 1 ? 'taken' : '';
    if (why || !room) { this.tell(wire, { t: 'no', why }); return; } this.leave(wire); this.sit(room, wire, guest); this.start(room);
  }
  private start(room: Room) {
    room.stage = 'loading'; room.seed = randomInt(2 ** 32); room.began = this.now(); for (const s of room.seats) Object.assign(s, { since: this.now(), ready: false, again: false, presses: [], through: 0, end: null });
    room.seats.forEach((s, n) => this.tell(s.wire, { t: 'match', ...this.match(room), key: s.key, seat: n }));
  }
  private match(room: Room) { return { code: room.code, seed: room.seed, even: room.even, teams: room.seats.map(s => s.team), names: room.seats.map(s => s.name), avatars: room.seats.map(s => s.avatar) }; }
  // The connection broke, or the phone threw the page away: the seat is still there.
  private back(wire: Wire, guest: Guest, code: string, key: string) {
    const room = this.rooms.get(code), n = room?.seats.findIndex(s => s.key === key && s.player === guest.player) ?? -1;
    if (!room || n < 0 || room.version !== guest.version) { this.tell(wire, { t: 'no', why: 'gone' }); return; }
    const seat = room.seats[n]!, other = this.others(room, seat), old = seat.wire; seat.wire = wire; guest.room = room; guest.seat = seat; guest.team = seat.team;
    if (old && old !== wire) { const was = this.guests.get(old); if (was) { was.room = null; was.seat = null; } old.close(); }
    if (room.stage === 'lobby') { this.show(room); return; }
    this.tell(wire, { t: 'resume', ...this.match(room), key, seat: n, stage: room.stage, mine: seat.presses, theirs: other?.presses ?? [], mineThrough: seat.through, theirThrough: other?.through ?? 0, away: !other?.wire });
    this.tell(other?.wire ?? null, { t: 'here' });
  }
  leave(wire: Wire) {
    const guest = this.guests.get(wire); if (!guest?.room || !guest.seat) return; const { room, seat } = guest; guest.room = null; guest.seat = null; this.close(room, seat, 'left');
  }
  private close(room: Room, by: Seat, why: string) {
    this.rooms.delete(room.code); if (room.stage === 'duel' || room.stage === 'loading') this.log('online-left', { room: room.code, why, stage: room.stage, seconds: Math.round((this.now() - room.began) / 1000) });
    for (const s of room.seats) { const g = s.wire && this.guests.get(s.wire); if (g && g.room === room) { g.room = null; g.seat = null; } if (s !== by) this.tell(s.wire, { t: 'left', why }); }
  }
  // The connection is gone. A seat in a room is kept for a while.
  gone(wire: Wire) {
    const guest = this.guests.get(wire); this.guests.delete(wire); if (!guest?.room || !guest.seat || guest.seat.wire !== wire) return;
    guest.seat.wire = null; guest.seat.since = this.now(); this.tell(this.others(guest.room, guest.seat)?.wire ?? null, { t: 'away' });
  }
  // Called every few seconds.
  sweep() {
    const now = this.now();
    for (const room of [...this.rooms.values()]) {
      const lost = room.seats.find(s => !s.wire && now - s.since > (room.stage === 'lobby' ? 5 * 60_000 : room.stage === 'loading' ? HALL.loading : HALL.away));
      if (lost) this.close(room, lost, 'gone'); else if (room.stage === 'lobby' && now - room.made > HALL.wait) this.close(room, { } as Seat, 'late');
      else if (room.stage === 'loading' && now - room.began > HALL.loading) this.close(room, { } as Seat, 'slow');
    }
  }
  get size() { return this.guests.size; }
}
