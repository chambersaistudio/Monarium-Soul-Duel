// A Soul Sprite: a little soul that is lit. Round at the bottom, with flames licking up at the top.
// Vivid blue, so nobody walks past one (creator, Jan 2). `k` is how awake it is, from 0 to 1: a faded
// one burns lower and keeps its eyes shut, but it is never pale. (x, y) is the middle of the round part.
const TAU = Math.PI * 2, mix = (a, b, k) => a + (b - a) * k;
export const SOUL_BLUE = Object.freeze({ edge: '#0a2a9c', deep: '#1257ff', bright: '#22a6ff', light: '#9cecff', glow: '30,130,255' });
const near = new Map();
// The same flame in another colour, for the lights that belong to other places.
function toned(tone) {
  if (!tone) return SOUL_BLUE; if (near.has(tone)) return near.get(tone);
  const [r, g, b] = [1, 3, 5].map(i => parseInt(tone.slice(i, i + 2), 16)), to = (q, v) => '#' + [r, g, b].map(c => Math.round(mix(c, v, q)).toString(16).padStart(2, '0')).join('');
  const all = { edge: to(.78, 20), deep: to(.34, 0), bright: tone, light: to(.6, 255), glow: [r, g, b].join() }; near.set(tone, all); return all;
}
// One drop of fire: a ball whose top is drawn out into a tip that leans with the draught, and a
// smaller tongue on each side that comes and goes.
function flame(c, s, t, seed, lick) {
  const a = Math.sin(t * 4.3 + seed) * .30 + Math.sin(t * 7.9 + seed * 2) * .12, h = 2.05 + lick * (.55 + .22 * Math.sin(t * 6.1 + seed)), l = .5 + .5 * Math.sin(t * 5.2 + seed + 1), r = .5 + .5 * Math.sin(t * 4.6 + seed + 3.4);
  c.beginPath(); c.moveTo(0, s);
  c.bezierCurveTo(s * .62, s, s * 1.08, s * .54, s * 1.06, -s * .10);
  c.bezierCurveTo(s * 1.06, -s * .40, s * 1.02, -s * .62, s * (.98 + .10 * r), -s * (.92 + .42 * r));
  c.bezierCurveTo(s * .86, -s * (.92 + .2 * r), s * .76, -s * .92, s * .66, -s * .96);
  c.bezierCurveTo(s * .62, -s * 1.42, s * (.34 + a * .7), -s * 1.62, s * a, -s * h);
  c.bezierCurveTo(-s * (.14 - a * .5), -s * 1.72, -s * .60, -s * 1.50, -s * .68, -s * .94);
  c.bezierCurveTo(-s * .78, -s * .94, -s * .88, -s * (.94 + .2 * l), -s * (.98 + .10 * l), -s * (.90 + .42 * l));
  c.bezierCurveTo(-s * 1.02, -s * .62, -s * 1.06, -s * .40, -s * 1.06, -s * .10);
  c.bezierCurveTo(-s * 1.08, s * .54, -s * .62, s, 0, s); c.closePath();
}
export function soulFlame(c, x, y, t, { k = 1, size = 7, tone = '', seed = 0, eyes = true } = {}) {
  const ink = toned(tone), s = size * (.86 + .14 * k), beat = .5 + .5 * Math.sin(t * 3.1 + seed); c.save(); c.translate(x, y);
  const g = c.createRadialGradient(0, -s * .5, 0, 0, -s * .5, s * (4.2 + beat * .5)); g.addColorStop(0, `rgba(${ink.glow},${.62 + .2 * k})`); g.addColorStop(.45, `rgba(${ink.glow},${.26 + .12 * k})`); g.addColorStop(1, `rgba(${ink.glow},0)`); c.fillStyle = g; c.fillRect(-s * 5, -s * 5.6, s * 10, s * 10.4);
  // Sparks that come off the top.
  for (let i = 0; i < 5; i++) { const q = (t * (.55 + .1 * (i % 3)) + i / 5 + seed) % 1; c.globalAlpha = (1 - q) * (.5 + .5 * k); c.fillStyle = i % 2 ? ink.light : ink.bright; c.beginPath(); c.arc(Math.sin(i * 2.6 + t * 2 + seed) * s * (.5 + q * .5), -s * (1.5 + q * 2.6), s * .17 * (1 - q) + .15, 0, TAU); c.fill(); }
  c.globalAlpha = 1; c.lineJoin = 'round'; const lick = mix(.35, 1, k);
  flame(c, s, t, seed, lick); const body = c.createLinearGradient(0, -s * 2.8, 0, s); body.addColorStop(0, ink.bright); body.addColorStop(.55, ink.deep); body.addColorStop(1, ink.deep); c.fillStyle = body; c.fill(); c.strokeStyle = ink.edge; c.lineWidth = Math.max(.8, s * .13); c.stroke();
  c.save(); c.translate(0, s * .20); c.scale(.74, .74); flame(c, s, t + .12, seed, lick); c.fillStyle = ink.bright; c.fill(); c.restore();
  c.save(); c.translate(0, s * .36); c.scale(.50, .46 + .06 * beat); flame(c, s, t + .2, seed + 1, lick); c.fillStyle = ink.light; c.fill(); c.restore();
  c.globalAlpha = .55 + .4 * k; c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(0, s * .42, s * .34, s * .30, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
  if (eyes) { c.fillStyle = c.strokeStyle = '#071a5e'; for (const e of [-1, 1]) { c.beginPath(); if (k > .45) { c.ellipse(e * s * .40, s * .06, s * .13, s * .20, 0, 0, TAU); c.fill(); } else { c.lineWidth = s * .12; c.lineCap = 'round'; c.arc(e * s * .40, s * .0, s * .17, .25, Math.PI - .25); c.stroke(); } } }
  c.restore();
}
