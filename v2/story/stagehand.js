// What the scenes on the map are made of: people and Monari that can be moved by hand, lights,
// dust, sound and the sea. shows.js says what happens with them. All in map units, feet at (x, y).
import { drawCel, BONDER_FRAME, MONARI_FRAME, STROLL_FRAME } from '../cel-format.mjs';
import { creature, person, personPose, personStill, stroller } from '../media.js';
import { drawWalker, hasWalk, strideOf, walkHeight } from '../walkers.js';
import { fieldHeight } from '../battle-scale.js';
import { POSED, STROLLERS, WHOLE } from './walk-on.js';
import { soulFlame } from '../fx/soul-flame.js';
import { TAU, clamp01, mix, phase, rand, smooth, softDisc, ringStroke } from '../fx/kit.js';
export { TAU, clamp01, mix, phase, rand, smooth, softDisc, ringStroke };
export const go = (t, a, b) => smooth(phase(t, a, b));
export const lerp = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
export function shade(c, x, y, r, a = .34) { c.save(); c.globalAlpha *= a; c.fillStyle = '#1e1130'; c.beginPath(); c.ellipse(x, y, r, r * .3, 0, 0, TAU); c.fill(); c.restore(); }
// A Monari at its feet. `tone` paints it one flat colour (a shadow, a light).
export function mon(c, skin, x, y, { pose = 'stand', dir = 'right', t = 0, stride = 0, lift = 0, scale = 1, rot = 0, alpha = 1, clip = null, dark = true } = {}) {
  const high = (hasWalk(skin) ? walkHeight(skin) : fieldHeight(skin) * .82) * scale; if (alpha <= 0) return high; c.save(); c.globalAlpha *= alpha; if (dark) shade(c, x, y, high * .28 * (1 - Math.min(.6, lift / 70)));
  c.translate(x, y - lift); if (rot) { c.translate(0, -high * .4); c.rotate(rot); c.translate(0, high * .4); } if (clip) { c.beginPath(); clip(c, high); c.clip(); }
  if (!hasWalk(skin) || !drawWalker(c, skin, 0, 0, { pose, dir, stride, time: t, scale })) { const [sheet, n] = { walk: ['pose-a', Math.floor(stride * 4) % 2 ? 6 : 5], sit: ['pose-b', 0], third: ['pose-a', 7], fourth: ['pose-b', 7] }[pose] || ['pose-b', 0]; drawCel(c, creature(skin, sheet, n) || creature(skin), MONARI_FRAME, 0, 0, fieldHeight(skin) * scale, dir === 'left' ? -1 : 1); }
  c.restore(); return high;
}
// Drawings of somebody at rest or full of feeling, side by side in hd/rests/<id>.webp. Every sheet has
// cells of w x h with the ground at `floor`; `full` is how many pixels of it are `high` on the map (a
// standing person is 50). Luminox: FEEL. Lucian and Luminox drawn together: PAIR.
const SHEETS = { taren: { w: 360, h: 360, floor: 352, full: 330, high: 33 }, luminox: { w: 360, h: 360, floor: 352, full: 330 }, 'lucian-luminox': { w: 360, h: 640, floor: 632, full: 612, high: 50 } }, rests = new Map();
export const FEEL = Object.freeze({ happy: 0, gentle: 1, lean: 2, scared: 3, angry: 4, leap: 5, sit: 6, sleep: 7 });
export const PAIR = Object.freeze({ foreheads: 0, hug: 1, ledge: 2, side: 3, ledgeAt: 182 / 612 });
export function warmRest(id) { let r = rests.get(id); if (!r) { r = { img: null }; rests.set(id, r); r.ready = new Promise(done => { const img = new Image(); img.onload = () => { r.img = img; done(true); }; img.onerror = () => done(false); img.src = '/v2/assets/hd/rests/' + id + '.webp'; }); } return r.ready; }
// One of those drawings with its feet at (x, y). They face right; `left` turns them. False until it is loaded.
export function drawn(c, id, n, x, y, { high, t = 0, left = false, alpha = 1, rot = 0, lift = 0, squash = 1, breath = 1, clip = null, dark = true } = {}) {
  warmRest(id); const img = rests.get(id).img, s = SHEETS[id], tall = high || s.high, k = tall / s.full; if (!img) return false; if (alpha <= 0) return true;
  c.save(); c.globalAlpha *= alpha; if (dark) shade(c, x, y, tall * .3 * (1 - Math.min(.6, lift / 70))); c.translate(x, y - lift); if (left) c.scale(-1, 1); if (rot) { c.translate(0, -tall * .4); c.rotate(rot); c.translate(0, tall * .4); }
  if (clip) { c.beginPath(); clip(c, tall); c.clip(); } c.scale(k, k * (1 + Math.sin(t * 1.5) * .014 * breath) * squash); c.imageSmoothingQuality = 'high'; c.drawImage(img, n * s.w, 0, s.w, s.h, -s.w / 2, -s.floor, s.w, s.h); c.restore(); return true;
}
export function resting(c, id, n, x, y, { t = 0, squash = 1 } = {}) { shade(c, x, y, 16); if (!drawn(c, id, n, x, y, { t, squash, dark: false })) man(c, id, x, y, { dark: false }); }
// The people of the coast, two in a boat: 0 fisherman, 1 waving, 2 cheering child, 3 grandmother, 4 pointing, 5 relieved.
// Drawn from hair to knees, looking right; the side of the boat hides the rest.
export function aboard(c, pair, t) {
  warmRest('coastfolk'); const img = rests.get('coastfolk').img; if (!img) return; c.save(); c.beginPath(); c.moveTo(-60, -90); c.lineTo(60, -90); c.lineTo(36, -13.6); c.quadraticCurveTo(0, -5, -33, -12); c.closePath(); c.clip(); c.imageSmoothingQuality = 'high';
  pair.forEach((n, i) => { const k = .098, lively = n === 1 || n === 2 ? .05 : .018; c.save(); c.translate(i ? 13 : -13, 2 + Math.sin(t * 2.3 + i * 2) * .5); c.rotate(Math.sin(t * (n === 2 ? 9 : n === 1 ? 7 : 2.3) + i) * lively); c.scale(k, k); c.drawImage(img, n * 360, 0, 360, 360, -180, -352, 360, 360); c.restore(); }); c.restore();
}
// Someone on foot. `walk` in map units walked, 0 to stand.
export function man(c, id, x, y, { dir = 'down', walk = 0, run = false, pose = '', scale = 1, alpha = 1, rot = 0, lift = 0, dark = true } = {}) {
  if (alpha <= 0) return; const high = (id === 'warren_ellis' ? 52 : 50) * scale; c.save(); c.globalAlpha *= alpha; if (dark) shade(c, x, y, 8 * scale); c.translate(x, y - lift); if (rot) c.rotate(rot);
  const side = dir === 'left' || dir === 'right';
  if (id === 'player' || id === 'amari') { const gait = run ? 'run' : 'walk', img = person(id, dir, walk ? Math.floor(walk / (run ? 7 : 4.6)) % 12 : 0, gait) || person(id, dir, 0) || personStill(id); drawCel(c, img, BONDER_FRAME, 0, 0, high, id === 'amari' && dir === 'left' ? -1 : 1); }
  else if (walk && WHOLE.includes(id)) drawCel(c, stroller(id, Math.floor(walk / (run ? 7 : 4)), dir, run), STROLL_FRAME, 0, 0, high, dir === 'right' ? -1 : 1);
  else if ((WHOLE.includes(id) || POSED.includes(id)) && (pose || dir !== 'down')) { const name = !pose ? 'stand' : pose, turned = /^(stand|reach|hold)$/.test(name); drawCel(c, personPose(id, turned ? name + '-' + (side ? 'left' : dir) : name) || personStill(id), STROLL_FRAME, 0, 0, high, dir === 'right' ? -1 : 1); }
  else if (walk && side && STROLLERS.includes(id)) drawCel(c, stroller(id, Math.floor(walk / 4)), STROLL_FRAME, 0, 0, high, dir === 'left' ? 1 : -1);
  else drawCel(c, personStill(id), BONDER_FRAME, 0, walk ? -Math.abs(Math.sin(walk * .2)) * 2.4 : 0, high, 1);
  c.restore();
}
// A Soul Sprite, drawn as the little lit soul it is (fx/soul-flame.js). `tone` only for lights of other places.
export const soul = (c, x, y, t, { tone = '', k = 1, size = 6.4 } = {}) => soulFlame(c, x, y, t, { tone, k, size, seed: x % 7 });
export function star(c, x, y, r, color, a = 1) { if (r <= 0 || a <= 0) return; c.save(); c.globalAlpha *= a; c.fillStyle = color; c.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, d = i % 2 ? r * .32 : r; c.lineTo(x + Math.cos(q) * d, y + Math.sin(q) * d); } c.closePath(); c.fill(); c.restore(); }
export function sleepy(c, x, y, t) { c.save(); c.lineJoin = c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const k = (t * .34 + i / 3) % 1, s = 2 + k * 3.4, px = x + 3 + k * 9 + Math.sin(k * 6 + i) * 2, py = y - k * 22; c.globalAlpha = Math.sin(Math.PI * k); for (const [w, color] of [[2.6, '#26305c'], [1.1, '#ffffff']]) { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(px - s, py - s); c.lineTo(px + s, py - s); c.lineTo(px - s, py + s); c.lineTo(px + s, py + s); c.stroke(); } } c.restore(); }
export function tune(c, x, y, t, n = 5, tones = ['#ff9f9f', '#ffe08a', '#9ff0bd', '#9fc8ff']) { c.save(); for (let i = 0; i < n; i++) { const k = (t * .42 + i / n) % 1, px = x + Math.sin(i * 2.1 + k * 4) * (8 + k * 26), py = y - k * 46; c.globalAlpha = Math.sin(Math.PI * k); c.fillStyle = tones[i % tones.length]; c.strokeStyle = '#2b2350'; c.lineWidth = .8; c.beginPath(); c.ellipse(px, py, 3, 2.2, -.4, 0, TAU); c.rect(px + 2, py - 10, 1.3, 10); c.fill(); c.stroke(); } c.restore(); }
export function mark(c, x, y, k, text = '!') { if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); c.font = '900 17px "Baloo 2", system-ui, sans-serif'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = '#2b1540'; c.strokeText(text, 0, 0); c.fillStyle = '#ffe066'; c.fillText(text, 0, 0); c.restore(); }
// Puffs of dust that roll out and fade. `age` in seconds.
export function dust(c, x, y, age, { n = 9, wide = 26, tone = '#e9dfc8', size = 7, life = .8, seed = 1 } = {}) { const k = clamp01(age / life); if (age < 0 || k >= 1) return; c.save(); for (let i = 0; i < n; i++) { const a = Math.PI + Math.PI * (i + .5) / n, d = wide * (1 - (1 - k) ** 2) * (.6 + .6 * rand(i, seed)); c.globalAlpha = (1 - k) * .8; c.fillStyle = tone; c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * .42, size * (.5 + .7 * rand(i, seed + 2)) * (1 - k * .5), 0, TAU); c.fill(); } c.restore(); }
export function shards(c, x, y, age, { n = 14, up = 120, wide = 90, tones = ['#5b567c', '#38345a', '#b69bff'], size = 4, seed = 3, fall = 260, floor = 1e9 } = {}) { if (age < 0 || age > 2) return; c.save(); for (let i = 0; i < n; i++) { const vx = (rand(i, seed) - .5) * 2 * wide, vy = -up * (.35 + .65 * rand(i, seed + 1)), px = x + vx * age, py = Math.min(floor, y + vy * age + fall * age * age / 2); c.globalAlpha = clamp01(2.2 - age * 1.6); c.save(); c.translate(px, py); c.rotate(age * (6 + 6 * rand(i, 9)) * (i % 2 ? 1 : -1)); c.fillStyle = tones[i % tones.length]; c.strokeStyle = '#15122a'; c.lineWidth = .7; const s = size * (.5 + rand(i, seed + 4)); c.beginPath(); c.moveTo(-s, s * .5); c.lineTo(-s * .3, -s); c.lineTo(s, -s * .2); c.lineTo(s * .4, s); c.closePath(); c.fill(); c.stroke(); c.restore(); } c.restore(); }
// A blade of wind or light: a thin crescent along a line that is cut open.
export function cut(c, x, y, a, long, k, tone = '#dffff6', edge = '#1b5a48') { if (k <= 0 || k >= 1) return; const open = smooth(clamp01(k * 2.6)), thin = (1 - k) * long * .07; c.save(); c.translate(x, y); c.rotate(a); c.translate(-long / 2, 0); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(long * open * .55, -thin * 2.2, long * open, 0); c.quadraticCurveTo(long * open * .5, thin * .3, 0, 0); c.lineWidth = 1.8; c.strokeStyle = edge; c.stroke(); c.fillStyle = tone; c.fill(); c.restore(); }
export function swirl(c, x, y, r, t, tones, k = 1, n = 18) { c.save(); c.lineCap = 'round'; for (let i = 0; i < n; i++) { const q = (t * .6 + i / n) % 1, a = i * 2.4 + t * 2 + q * 5, d = r * (1 - q); c.globalAlpha = Math.sin(Math.PI * q) * k; c.strokeStyle = tones[i % tones.length]; c.lineWidth = 2.6 * (1 - q) + .5; c.beginPath(); c.ellipse(x, y, d, d * .9, 0, a, a + 1.2); c.stroke(); } c.restore(); }
// The sea rising into one wave. (x, y) is the middle of its foot, `h` how high, `curl` 0 to 1 how far the lip has come over, `dir` the way it runs.
export function wave(c, x, y, w, h, curl, dir, t) {
  c.save(); c.translate(x, y); c.scale(dir, 1); const back = -w * .62, front = w * .38, lip = [front * .2 + w * .52 * curl, -h * (1 - .34 * curl)];
  const body = () => { c.beginPath(); c.moveTo(back * 1.5, 4); c.bezierCurveTo(back * .8, -h * .12, back * .5, -h * .84, -w * .02, -h * 1.02); c.bezierCurveTo(w * .16, -h * 1.10, lip[0] - w * .03, lip[1] - h * .16, lip[0], lip[1]); c.bezierCurveTo(lip[0] - w * .15, lip[1] - h * .05, front * .30, -h * .62, front * .34, -h * .34); c.bezierCurveTo(front * .4, -h * .10, front * 1.1, 0, front * 1.7, 4); c.closePath(); };
  const g = c.createLinearGradient(0, -h * 1.05, 0, 6); g.addColorStop(0, '#9df0ff'); g.addColorStop(.4, '#37b4e6'); g.addColorStop(1, '#1266ad'); body(); c.fillStyle = g; c.fill(); c.save(); body(); c.clip(); c.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const q = i / 9, k = (t * .9 + rand(i, 2)) % 1; c.strokeStyle = i % 2 ? 'rgba(214,250,255,.75)' : 'rgba(12,78,150,.45)'; c.lineWidth = h * .022; c.beginPath(); c.moveTo(back * (1 - q) + w * .1, 0); c.bezierCurveTo(back * .45 * (1 - q), -h * .4, -w * .08 + w * .18 * q, -h * (.62 + .14 * k), w * .10 + w * .3 * q * curl, -h * (.98 - .05 * q)); c.stroke(); } c.restore();
  body(); c.strokeStyle = '#0a3a70'; c.lineWidth = 2; c.stroke();
  for (let i = 0; i < 15; i++) { const q = i / 14, px = mix(-w * .22, lip[0], q), py = -h * (1.02 + .05 * Math.sin(q * Math.PI)) + (lip[1] + h * 1.02) * q * q, r = h * (.05 + .035 * rand(i, 5)) * (1 + .2 * Math.sin(t * 9 + i)); c.fillStyle = '#0a3a70'; c.beginPath(); c.arc(px, py, r + 1, 0, TAU); c.fill(); } 
  for (let i = 0; i < 15; i++) { const q = i / 14, px = mix(-w * .22, lip[0], q), py = -h * (1.02 + .05 * Math.sin(q * Math.PI)) + (lip[1] + h * 1.02) * q * q, r = h * (.05 + .035 * rand(i, 5)) * (1 + .2 * Math.sin(t * 9 + i)); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(px, py, r, 0, TAU); c.fill(); }
  for (let i = 0; i < 18; i++) { const k = (t * 1.5 + rand(i, 8)) % 1, px = lip[0] + (rand(i, 3) - .3) * w * .28 * k, py = lip[1] + (k * k * 1.3 - .35 * k) * h * .8; c.globalAlpha = (1 - k) * curl; c.fillStyle = i % 3 ? '#e9fbff' : '#8fe2ff'; c.beginPath(); c.arc(px, py, h * .026 * (1 + rand(i, 6)), 0, TAU); c.fill(); }
  c.restore();
}
export function splash(c, x, y, age, size = 60, seed = 2) { const k = clamp01(age / 1.1); if (age < 0 || k >= 1) return; c.save(); for (let i = 0; i < 3; i++) { const q = clamp01(k * 1.3 - i * .14); if (q > 0 && q < 1) { c.globalAlpha = 1 - q; ringStroke(c, x, y, size * (.3 + 1.1 * q), size * (.3 + 1.1 * q) * .3, '#eaffff', 2.4 * (1 - q) + .4); } } for (let i = 0; i < 26; i++) { const vx = (rand(i, seed) - .5) * size * 2.2, vy = -size * (1.2 + 2 * rand(i, seed + 1)), px = x + vx * age, py = y + vy * age + size * 2.6 * age * age; if (py > y + 4) continue; const r = size * .05 * (.6 + rand(i, 4)) * (1 - k * .5); c.globalAlpha = 1; c.fillStyle = '#0f5da0'; c.beginPath(); c.arc(px, py, r + .9, 0, TAU); c.fill(); c.fillStyle = i % 3 ? '#e9fbff' : '#7fd8ff'; c.beginPath(); c.arc(px, py, r, 0, TAU); c.fill(); } c.restore(); }
export function cover(c, v, color, a) { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.fillStyle = color; c.fillRect(v.x - 4, v.y - 4, v.w + 8, v.h + 8); c.restore(); }
// A machine of the Order in two halves. `open` 0 to 1: how far the top has slid off.
export function brokenTower(c, prop, x, y, open, t, scale = 1) { for (const top of [false, true]) { c.save(); c.translate(x, y); c.scale(scale, scale); if (top) { c.translate(open * 15, open * open * 30); c.rotate(open * 1.35); } c.beginPath(); if (top) { c.moveTo(-30, -36); c.lineTo(30, -24); c.lineTo(30, -110); c.lineTo(-30, -110); } else { c.moveTo(-30, -36); c.lineTo(30, -24); c.lineTo(30, 10); c.lineTo(-30, 10); } c.clip(); c.globalAlpha *= top ? 1 - clamp01((open - .8) * 5) * .0 : 1; prop(c, 0, 0); c.restore(); } }
export const hopping = (t, every, high) => Math.abs(Math.sin(t / every * Math.PI)) * high;
export { strideOf, walkHeight };
