// Geometry for the code-drawn maps. The same outlines are used to draw a thing
// and to decide where a foot can go, so the picture and the collision cannot
// drift apart. Nothing here touches the page, so it also runs in tests.
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mix = (a, b, k) => a + (b - a) * k;
export const wrap = n => n - Math.floor(n);
export const smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
export function random(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const hash = (x, y = 0) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
// Soft value noise, 0 to 1.
export function noise(x, y) { const i = Math.floor(x), j = Math.floor(y), a = smooth(x - i), b = smooth(y - j); return mix(mix(hash(i, j), hash(i + 1, j), a), mix(hash(i, j + 1), hash(i + 1, j + 1), a), b); }
// A smooth line through every point.
export function spline(points, closed = false, gap = 7) {
  const n = points.length, at = i => closed ? points[(i + n) % n] : points[clamp(i, 0, n - 1)], out = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2), steps = Math.max(1, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / gap));
    for (let s = 0; s < steps; s++) { const t = s / steps, t2 = t * t, t3 = t2 * t; out.push([0, 1, 2].slice(0, p1.length).map(k => .5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t3))); }
  }
  if (!closed) out.push([...points[n - 1]]);
  return out;
}
// A rounded patch with an uneven edge.
export function blob(x, y, rx, ry = rx, seed = 1, rough = .12) { const n = Math.max(18, Math.round((rx + ry) / 5)), out = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, k = 1 + (noise(Math.cos(a) * 1.7 + seed * 7.3 + 40, Math.sin(a) * 1.7 + seed * 3.1 + 40) - .5) * 2 * rough; out.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]); } return out; }
export const ring = (x, y, rx, ry = rx, n = 40) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * TAU) * rx, y + Math.sin(i / n * TAU) * ry]);
export const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
// A ribbon around a centre line. A third number on a point sets the width there.
export function ribbon(points, width, rough = 0, seed = 1) {
  const line = spline(points, false, 6), left = [], right = [];
  line.forEach((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = (p[2] ?? width) / 2; const q = side => w * (1 + (noise(i * .21 + side * 50 + seed * 9, seed) - .5) * 2 * rough); left.push([p[0] + nx * q(0), p[1] + ny * q(0)]); right.push([p[0] - nx * q(1), p[1] - ny * q(1)]); });
  return { line, shape: [...left, ...right.reverse()] };
}
export function inside(x, y, points) { let yes = false; for (let i = 0, j = points.length - 1; i < points.length; j = i++) { const a = points[i], b = points[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) yes = !yes; } return yes; }
export function edgeGap(x, y, points, closed = true) { let best = Infinity; for (let i = closed ? 0 : 1, j = closed ? points.length - 1 : 0; i < points.length; j = i++) { const [ax, ay] = points[j], [bx, by] = points[i], dx = bx - ax, dy = by - ay, k = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)); best = Math.min(best, (x - ax - dx * k) ** 2 + (y - ay - dy * k) ** 2); } return Math.sqrt(best); }
export function bounds(points) { let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity; for (const [x, y] of points) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return { x: a, y: b, w: c - a, h: d - b }; }
export const shifted = (points, dx, dy) => points.map(([x, y]) => [x + dx, y + dy]);
// Which way round the outline runs.
export const area = points => { let s = 0; for (let i = 0, j = points.length - 1; i < points.length; j = i++) s += points[j][0] * points[i][1] - points[i][0] * points[j][1]; return s / 2; };
