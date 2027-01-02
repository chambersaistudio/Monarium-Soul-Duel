// Nobody in this world walks alone. Who walks beside whom on the map, always in its first stage,
// and how it behaves: it keeps up, it stops when they stop, and then it does what it likes.
import { hiddenAt, mapOf, walkable } from '../maps/build.js';
import { hasWalk, strideOf, walkHeight } from '../walkers.js';
// Lucian is the one person nobody walks with.
export const COMPANY = Object.freeze({
  amari: 'umbrelette', erix: 'uvee', amir: 'miko', renzo: 'flareodon', marina: 'aquari', taren: 'mosslet', vaela: 'puffri', cade: 'lavyke', zyren: 'voltiger', dwayne: 'wispiki', moon: 'mu', vaelor: 'inferx',
  tamara: 'vivix', liora: 'solynx', marcel: 'razlit', damon: 'voltrix', kai: 'droplet', match: 'flarepaw',
});
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), hash = (text, n) => { let h = n * 7919; for (const c of text) h = (h * 31 + c.charCodeAt(0)) % 99991; return h / 99991; };
// What it does while its person stands still: [pose, seconds]. Floating ones and big ones keep standing.
const HABITS = [['stand', 3.2], ['blink', .22], ['stand', 2.4], ['sit', 6], ['blink', .22], ['stand', 3], ['fourth', 1.5], ['stand', 4], ['sit', 4]];
const CALM = { inferx: ['stand', 'blink', 'sit', 'third'], mosslet: ['stand', 'blink', 'sit'], verdantis: ['stand', 'blink'], uvee: ['stand', 'blink', 'fourth'], mu: ['stand', 'sit'], aquari: ['stand', 'blink'], sylphox: ['stand', 'blink', 'sit'], puffri: ['stand', 'blink', 'sit'], lavyke: ['stand', 'blink', 'sit'] };
// Standing in the line between two people who are close enough to talk.
const between = (q, person, player) => { const d = far(person, player); if (d > 58 || d < 1) return false; const along = ((q.x - person.x) * (player.x - person.x) + (q.y - person.y) * (player.y - person.y)) / d; return along > 6 && along < d + 4 && Math.abs((q.x - person.x) * (player.y - person.y) - (q.y - person.y) * (player.x - person.x)) / d < 13; };
export class Company {
  constructor(map) { this.map = map; this.pals = new Map(); }
  // Where it stands next to its person: on the side away from everyone else, and never behind a lamp or a tree.
  spot(skin, person, others, prefer, player) {
    const tall = walkHeight(skin), gap = 13 + tall * .36; let best = null, score = -1e9;
    for (const [dx, dy] of [[1, 0], [-1, 0], [1, .45], [-1, .45], [.9, -.4], [-.9, -.4], [1.35, 0], [-1.35, 0]]) { const q = { x: person.x + dx * gap, y: person.y + dy * gap + 1 }; if (!walkable(this.map, q.x, q.y)) continue; const near = Math.min(60, ...others.map(o => far(o, q))), s = Math.min(near, 30) * 3 - Math.abs(dy) * 4 - Math.abs(dx) * 2 + (Math.sign(dx) === prefer ? 9 : 0) - (player && between(q, person, player) ? 60 : 0) - 140 * hiddenAt(mapOf(this.map), q.x, q.y, tall * .36, tall); if (s > score) { score = s; best = q; } }
    return best || { x: person.x + gap * (prefer || 1), y: person.y };
  }
  // folk: [{ id, key, x, y, going, fade }] everyone in the picture now.
  update(dt, folk, player, buddy, stays) {
    const seen = new Set();
    for (const p of folk) {
      const skin = COMPANY[p.id]; if (!skin || !hasWalk(skin) || stays?.has(p.id)) continue; const key = p.key || p.id; if (seen.has(key)) continue; seen.add(key);
      let pal = this.pals.get(key); const moving = Boolean(p.going?.path), others = [player, ...(buddy ? [buddy] : []), ...folk.filter(o => o !== p && o.id !== p.id), ...[...this.pals].filter(([k]) => k !== key).map(([, o]) => o)];
      if (!pal || far(pal, p) > 210) { const at = this.spot(skin, p, others, hash(key, 3) > .5 ? 1 : -1, player); pal = { skin, of: p.id, x: at.x, y: at.y, dir: 'down', stride: 0, clock: hash(key, 5) * 20, moving: false, home: at, for: { x: p.x, y: p.y } }; if (moving) { const back = p.going.dir === 'left' ? 1 : -1; pal.x = p.x + back * (16 + walkHeight(skin) * .3); pal.y = p.y + 2; } this.pals.set(key, pal); }
      pal.fade = p.going?.fade; pal.clock += dt; pal.since = p.going?.since;
      // A new place to stand when they moved, or when someone is standing in it.
      if (moving) { const back = p.going.dir === 'left' ? 1 : -1; pal.home = { x: p.x + back * (15 + walkHeight(skin) * .34), y: p.y + 2 }; pal.for = null; }
      else if (!pal.for || far(pal.for, p) > 3 || (far(pal.home, player) < 9 || between(pal.home, p, player)) && !pal.moving) { pal.home = this.spot(skin, p, others, Math.sign(pal.x - p.x) || 1, player); pal.for = { x: p.x, y: p.y }; }
      const gap = far(pal, pal.home); if (gap > (pal.moving ? .8 : 4)) { const speed = Math.max(moving ? p.going.speed : 46, gap * 2.4), step = Math.min(gap, speed * dt), dx = pal.home.x - pal.x, dy = pal.home.y - pal.y; pal.x += dx / gap * step; pal.y += dy / gap * step; pal.stride += step / strideOf(skin); pal.moving = true; pal.clock = 0; pal.dir = Math.abs(dx) > Math.abs(dy) * .8 ? dx > 0 ? 'right' : 'left' : dy > 0 ? 'down' : 'up'; }
      else if (pal.moving) { pal.moving = false; pal.dir = 'down'; }
    }
    for (const key of [...this.pals.keys()]) if (!seen.has(key)) this.pals.delete(key);
  }
  pose(pal) {
    if (pal.moving) return 'walk'; const own = CALM[pal.skin], list = own ? HABITS.filter(([p]) => own.includes(p)) : HABITS, all = list.reduce((n, [, s]) => n + s, 0); let t = pal.clock % all;
    for (const [pose, s] of list) { if (t < s) return pose; t -= s; } return 'stand';
  }
}
