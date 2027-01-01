// Turns a plan into a map: outlines for drawing, objects with their footprints,
// and a grid of the ground a foot can stand on. Collision is worked out from the
// very outlines and objects that are drawn.
import { PLANS } from './plans.js';
import { blob, box, bounds, clamp, edgeGap, hash, inside, mix, random, ribbon, ring, shifted, spline } from './shape.js';
export const CELL = 4;
const FOOT = 4;
// How much ground each object really takes up: a circle [r] or a box [w, h] around
// its base, in world units. Anything not here can be walked over.
export const FEET = {
  tree: o => [o.kind === 'ember' ? 6 : 8, 6], soultree: () => [34, 18], palm: () => [6, 5], bush: o => [11 * o.s, 6 * o.s], rock: o => [10 * o.s, 6 * o.s], mushroom: o => [7 * o.s + 2, 5 * o.s + 1], crystal: o => [11 * o.s, 6 * o.s],
  spire: o => [15, 9], stone: () => [10, 6], pillar: () => [9, 6], stump: () => [10, 6], lamp: () => [4, 3], banner: () => [4, 3], target: () => [8, 4], signpost: () => [5, 3], pylon: () => [7, 5], vent: () => [13, 8], campfire: () => [9, 6], barrel: () => [8, 5], shell: () => [0, 0], starfish: () => [0, 0],
};
const BOXES = {
  station: () => [-88, -52, 176, 52], house: o => [-o.w / 2, -40, o.w, 40], windmill: () => [-34, -34, 68, 34], lighthouse: () => [-26, -26, 52, 26], stall: () => [-32, -22, 64, 22], tent: () => [-34, -30, 68, 30], crate: () => [-10, -12, 20, 12], cage: () => [-15, -18, 30, 18], bench: () => [-19, -9, 38, 9], log: () => [-22, -9, 44, 9], hay: () => [-17, -14, 34, 14], boat: () => [-34, -16, 68, 16], fence: o => [0, -5, o.w, 5], garden: o => [0, -o.h, o.w, o.h],
  gate: () => [-52, -14, 104, 14], fountain: () => null, arch: () => null,
};
const OVALS = { fountain: () => [[0, 0, 60, 34]], arch: () => [[-27, -3, 9, 6], [27, -3, 9, 6]] };
export function footprint(o) {
  const shapes = [], at = (rx, ry, x = 0, y = 0) => rx > 0 && shapes.push(ring(o.x + x, o.y + y - ry * .5, rx, ry, 16));
  if (OVALS[o.type]) for (const [x, y, rx, ry] of OVALS[o.type](o)) shapes.push(ring(o.x + x, o.y + y, rx, ry, 24));
  else if (BOXES[o.type]) { const [x, y, w, h] = BOXES[o.type](o); shapes.push(box(o.x + x, o.y + y, w, h)); }
  else if (FEET[o.type]) at(...FEET[o.type](o));
  return shapes;
}
const HEIGHT = { tree: 118, soultree: 250, palm: 112, station: 176, house: 136, windmill: 190, lighthouse: 210, mushroom: 86, gate: 128, arch: 92, spire: 90, tent: 70, stall: 74, banner: 78, lamp: 62, fountain: 92, pillar: 62, pylon: 74 };
const WIDTH = { tree: 60, soultree: 150, palm: 62, station: 104, house: 62, windmill: 86, lighthouse: 44, mushroom: 56, gate: 66, fountain: 66, fence: 130, garden: 70, boat: 50, tent: 44, stall: 42 };
export const reach = o => { const s = o.type === 'mushroom' || o.type === 'crystal' ? Math.max(.6, o.s || 1) : 1; return { w: (WIDTH[o.type] || 34) * s, h: (HEIGHT[o.type] || 46) * s }; };

const made = new Map();
export const planIds = Object.keys(PLANS);
export function mapOf(id) { if (!made.has(id)) made.set(id, build(id)); return made.get(id); }
function build(id) {
  const plan = PLANS[id], [width, height] = plan.size, seed = planIds.indexOf(id) * 101 + 7, rand = random(seed);
  const land = spline(plan.land, true, 9).map(([x, y], i) => { const rim = x <= 1 || y <= 1 || x >= width - 1 || y >= height - 1; return rim ? [x, y] : [x + (noiseAt(x, y, seed) - .5) * 12, y + (noiseAt(y, x, seed + 3) - .5) * 12]; });
  const water = plan.water.map((w, n) => w.river ? { ...w, ...ribbon(w.river, 40, .14, n + seed), kind: 'river' } : { ...w, shape: blob(w.pond[0], w.pond[1], w.pond[2], w.pond[3], w.pond[4], .16), kind: 'pond' }).map(w => ({ ...w, bounds: bounds(w.shape) }));
  const paths = plan.paths.map((p, n) => ({ ...p, ...ribbon(p.to, p.w, p.stone ? .05 : .2, n + seed) }));
  const terraces = plan.terraces.map((t, n) => { const [x, y, rx, ry] = t.around, base = t.flat ? ring(x, y, rx, ry, 56) : blob(x, y, rx, ry, seed + n, .07), top = shifted(base, 0, -t.h), low = px => { let best = -Infinity; for (let i = 0, j = base.length - 1; i < base.length; j = i++) { const a = base[j], b = base[i]; if ((a[0] > px) !== (b[0] > px)) best = Math.max(best, a[1] + (b[1] - a[1]) * (px - a[0]) / (b[0] - a[0])); } return best; };
    const stairs = t.stairs.map(s => { const foot = Math.max(low(s.x + 4), low(s.x + s.w / 2), low(s.x + s.w - 4)) + 7, head = Math.min(low(s.x + 4), low(s.x + s.w - 4)) - t.h - 7; return { x: s.x, w: s.w, y: head, h: foot - head }; });
    return { ...t, x, y, rx, ry, base, top, stairs, bounds: bounds([...base, ...top]) }; });
  const bridges = plan.bridges.map(b => ({ ...b }));
  const grass = plan.grass.map(([x, y, rx, ry, s, deep]) => { const shape = blob(x, y, rx, ry, s + seed, .2); return { shape, x, y, rx, ry, deep: Boolean(deep), bounds: bounds(shape) }; });
  const marks = Object.fromEntries(Object.entries(plan.marks).map(([k, [x, y]]) => [k, { x, y }]));
  const spots = [...Object.values(marks), { x: plan.spawn[0], y: plan.spawn[1] }];
  const objects = plan.props.filter(p => !p[3]?.skip).map(([type, x, y, more], n) => ({ type, x, y, s: 1, w: 90, ...more, seed: seed * 31 + n }));

  // Growth around the edge and through the open ground, always clear of anything useful.
  const wet = (x, y, gap = 0) => water.some(w => x > w.bounds.x - gap && x < w.bounds.x + w.bounds.w + gap && y > w.bounds.y - gap && y < w.bounds.y + w.bounds.h + gap && (inside(x, y, w.shape) || gap && edgeGap(x, y, w.shape) < gap));
  const onPath = (x, y, gap) => paths.some(p => inside(x, y, p.shape) || edgeGap(x, y, p.line, false) < p.w / 2 + gap), busy = (x, y, gap) => onPath(x, y, gap) || wet(x, y, gap) || terraces.some(t => x > t.bounds.x - gap && x < t.bounds.x + t.bounds.w + gap && y > t.bounds.y - gap && y < t.bounds.y + t.bounds.h + gap + 12) || bridges.some(b => x > b.x - 26 && x < b.x + b.w + 26 && y > b.y - 30 && y < b.y + b.h + 34) || plan.plazas.some(p => ((x - p.x) / (p.rx + gap)) ** 2 + ((y - p.y) / (p.ry + gap)) ** 2 < 1) || spots.some(s => Math.hypot(x - s.x, y - s.y) < 34 + gap);
  const near = (x, y, gap) => objects.some(o => { const r = BOXES[o.type]?.(o), dx = r ? Math.max(o.x + r[0] - x, 0, x - o.x - r[0] - r[2]) : Math.abs(x - o.x), dy = r ? Math.max(o.y + r[1] - y, 0, y - o.y - r[1] - r[3]) : Math.abs(y - o.y); return Math.hypot(dx, dy * 1.4) < gap + (o.type === 'soultree' ? 40 : 0) + (o.type === 'fountain' ? 60 : 0); });
  const inGrass = (x, y) => grass.some(g => inside(x, y, g.shape));
  const add = (type, x, y, more = {}) => objects.push({ type, x, y, s: 1, w: 90, ...more, seed: seed * 977 + objects.length });
  // The hedge: a line of growth standing on the edge itself, so the end of the map is a thing you can see.
  if (plan.edge === 'forest') {
    let run = 0; for (let i = 0; i < land.length; i++) { const a = land[i], b = land[(i + 1) % land.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); run += l; if (run < 15) continue; run = 0; const nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l, out = inside(a[0] + nx * 8, a[1] + ny * 8, land) ? -1 : 1, x = a[0] + nx * out * 9, y = a[1] + ny * out * 9 + 3; if (x < -10 || y < -4 || x > width + 10 || y > height + 14 || wet(x, y, 6) || (plan.walls || []).some(w => edgeGap(x, y, w.line, false) < 30)) continue; add('hedge', x, y, { s: mix(.9, 1.35, rand()), edge: true }); }
    const step = 46; for (let gy = -20; gy < height + 120; gy += step * .74) for (let gx = -20 + (Math.round(gy / step) % 2) * step / 2; gx < width + 40; gx += step) {
      const x = gx + (rand() - .5) * 22, y = gy + (rand() - .5) * 18, gap = edgeGap(x, y, land); if (inside(x, y, land) || gap < 16) continue; const above = [46, 78, 104].some(d => inside(x, y - d, land) || inside(x - 26, y - d, land) || inside(x + 26, y - d, land)); if (above && gap < 104) { if (gap > 22 && rand() < .8) add('hedge', x, y, { s: mix(1, 1.6, rand()), edge: true }); continue; } if (wet(x, y, 16) || (plan.walls || []).some(w => edgeGap(x, y, w.line, false) < 40)) continue; add('tree', x, y, { kind: plan.theme === 'fen' ? 'dusk' : plan.theme === 'meadow' && rand() < .16 ? 'pink' : plan.theme === 'town' && rand() < .22 ? 'violet' : undefined, edge: true });
    }
  }
  const scatter = (type, count, gap, clear, more) => { for (let n = 0, tries = 0; n < count && tries < count * 30; tries++) { const x = rand() * width, y = rand() * height; if (!inside(x, y, land) || edgeGap(x, y, land) < 14 || busy(x, y, clear) || near(x, y, gap) || inGrass(x, y)) continue; add(type, x, y, more()); n++; } };
  const fill = plan.fill; scatter('bush', fill.bush || 0, 26, 12, () => ({ s: mix(.8, 1.25, rand()) })); scatter('rock', fill.rock || 0, 24, 8, () => ({ s: mix(.6, 1.35, rand()) })); scatter('fern', fill.fern || 0, 12, 4, () => ({ s: mix(.7, 1.2, rand()) }));
  if (plan.edge === 'sea') { // Rocks standing in the surf.
    for (let n = 0, tries = 0; n < 34 && tries < 900; tries++) { const x = rand() * width, y = rand() * height, gap = edgeGap(x, y, land); if (inside(x, y, land) || gap < 26 || gap > 190 || near(x, y, 40) || bridges.some(b => x > b.x - 20 && x < b.x + b.w + 20 && y > b.y - 30 && y < b.y + b.h + 50)) continue; add('rock', x, y, { s: mix(.8, 2.1, rand()), sea: true }); n++; } }
  // Tall grass, planted tuft by tuft inside its patch.
  const tufts = []; grass.forEach((g, n) => { for (let y = g.bounds.y; y < g.bounds.y + g.bounds.h; y += 7) for (let x = g.bounds.x; x < g.bounds.x + g.bounds.w; x += 9) { const px = x + (hash(x * 7 + n, y) - .5) * 8, py = y + (hash(y * 5, x + n) - .5) * 6; if (inside(px, py, g.shape)) tufts.push({ type: 'tuft', x: px, y: py, v: Math.floor(hash(px * 9, py * 9) * 6), s: mix(.8, 1.2, hash(py, px)) }); } });
  // Flowers grow in drifts.
  const BUILT = objects.filter(o => BOXES[o.type] || OVALS[o.type]).flatMap(o => footprint(o)).map(s => { const b = bounds(s); return box(b.x - 7, b.y - 4, b.w + 14, b.h + 14); });
  const flowers = []; for (let n = 0, tries = 0; n < fill.flower && tries < fill.flower * 20; tries++) { const x = rand() * width, y = rand() * height; if (noiseAt(x * 1.6, y * 1.6, seed + 9) < .52 || !inside(x, y, land) || edgeGap(x, y, land) < 5 || onPath(x, y, 3) || wet(x, y, 9) || plan.plazas.some(p => ((x - p.x) / (p.rx + 4)) ** 2 + ((y - p.y) / (p.ry + 4)) ** 2 < 1) || terraces.some(t => inside(x, y, t.base) || inside(x, y, t.top) || t.stairs.some(s => x > s.x - 4 && x < s.x + s.w + 4 && y > s.y && y < s.y + s.h + 4)) || inGrass(x, y) || bridges.some(b => x > b.x - 12 && x < b.x + b.w + 12 && y > b.y - 8 && y < b.y + b.h + 16) || BUILT.some(o => inside(x, y - 3, o))) continue; flowers.push({ type: 'flower', x, y, v: Math.floor(noiseAt(x * .8, y * .8, seed + 2) * 9.9) % 5, s: mix(.75, 1.25, rand()) }); n++; }

  const map = { id, plan, width, height, theme: plan.theme, land, landBounds: bounds(land), water, paths, terraces, bridges, grass, marks, objects, tufts, flowers, spawn: { x: plan.spawn[0], y: plan.spawn[1] } };
  map.grid = solidGrid(map); map.columns = Math.ceil(width / CELL);
  for (const o of objects) o.reach = reach(o);
  map.rows = shelf([...objects, ...tufts, ...flowers, ...bridges.flatMap(rails)]);
  return map;
}
function noiseAt(x, y, s) { const i = x / 46 + s * 3.7, j = y / 46 + s * 1.9, a = Math.floor(i), b = Math.floor(j), u = i - a, v = j - b, f = k => k * k * (3 - 2 * k); return mix(mix(hash(a, b), hash(a + 1, b), f(u)), mix(hash(a, b + 1), hash(a + 1, b + 1), f(u)), f(v)); }
// The near rail of a bridge is drawn over whoever crosses it.
const rails = b => b.up ? [{ type: 'rail', side: -1, bridge: b, x: b.x, y: b.y + b.h }, { type: 'rail', side: 1, bridge: b, x: b.x + b.w, y: b.y + b.h }] : [{ type: 'rail', side: 0, bridge: b, x: b.x + b.w / 2, y: b.y + b.h + 3 }];
// Everything that stands up, kept in bands so only the ones on screen are looked at.
const BAND = 64;
function shelf(items) { const rows = new Map(); for (const o of items) { const k = Math.floor(o.y / BAND); if (!rows.has(k)) rows.set(k, []); rows.get(k).push(o); } return rows; }
export function visibleObjects(map, view, extra = 0) { const out = []; for (let k = Math.floor((view.y - 10) / BAND); k <= Math.floor((view.y + view.h + 260 + extra) / BAND); k++) for (const o of map.rows.get(k) || []) { const r = o.reach || { w: o.type === 'rail' ? 420 : 12, h: o.type === 'rail' ? 420 : 20 }; if (o.x + r.w > view.x && o.x - r.w < view.x + view.w && o.y - r.h < view.y + view.h && o.y + 24 > view.y) out.push(o); } return out; }

// Where a visitor from `from` comes in: a few steps inside the way they came through.
export function arrival(id, from) { const { plan, spawn } = mapOf(id), at = plan.marks[from], way = plan.exits[from]; if (!way && plan.marks.secret && PLANS[from]?.exits[id]) return nearestOpen(id, plan.marks.secret[0], plan.marks.secret[1] + 16); if (!at || !way) return { ...spawn }; const [dx, dy] = { up: [0, 1], down: [0, -1], left: [1, 0], right: [-1, 0] }[way]; return nearestOpen(id, at[0] + dx * 44, at[1] + dy * 44); }
export function solidGrid(map) {
  const cols = Math.ceil(map.width / CELL), rows = Math.ceil(map.height / CELL), grid = new Uint8Array(cols * rows), { plan } = map;
  // Fill an outline row by row, then thicken it along its own edge.
  const fill = (shape, value) => { const b = bounds(shape), y0 = clamp(Math.floor(b.y / CELL), 0, rows - 1), y1 = clamp(Math.ceil((b.y + b.h) / CELL), 0, rows - 1); for (let j = y0; j <= y1; j++) { const y = (j + .5) * CELL, hits = []; for (let i = 0, k = shape.length - 1; i < shape.length; k = i++) { const p = shape[i], q = shape[k]; if ((p[1] > y) !== (q[1] > y)) hits.push((q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]) + p[0]); } hits.sort((m, n) => m - n); for (let n = 0; n + 1 < hits.length; n += 2) for (let i = clamp(Math.ceil(hits[n] / CELL - .5), 0, cols); i <= clamp(Math.floor(hits[n + 1] / CELL - .5), -1, cols - 1); i++) grid[j * cols + i] = value; } };
  const edge = (shape, value, r, skip = () => false) => { for (let n = 0, k = shape.length - 1; n < shape.length; k = n++) { const p = shape[k], q = shape[n]; if (skip(p, q)) continue; for (let j = clamp(Math.floor((Math.min(p[1], q[1]) - r) / CELL), 0, rows - 1); j <= clamp(Math.ceil((Math.max(p[1], q[1]) + r) / CELL), 0, rows - 1); j++) for (let i = clamp(Math.floor((Math.min(p[0], q[0]) - r) / CELL), 0, cols - 1); i <= clamp(Math.ceil((Math.max(p[0], q[0]) + r) / CELL), 0, cols - 1); i++) if (edgeGap((i + .5) * CELL, (j + .5) * CELL, [p, q], false) < r) grid[j * cols + i] = value; } };
  const paint = (shape, value, grow = 0) => { fill(shape, value); if (grow) edge(shape, value, grow); };
  // 1 = open ground. The edge of the land is the hedge, the surf or the drop you see there.
  const rim = p => p[0] <= 1 || p[1] <= 1 || p[0] >= map.width - 1 || p[1] >= map.height - 1;
  fill(map.land, 1); edge(map.land, 0, plan.edge === 'sea' ? 2 : 6, (p, q) => rim(p) && rim(q));
  for (const w of map.water) paint(w.shape, 0, FOOT);
  for (const t of map.terraces) { for (let k = 0; k <= t.h; k += CELL) fill(shifted(t.base, 0, -k), 0); edge(t.base, 0, 3); fill(t.top, 1); edge(t.top, 0, 7); }
  for (const o of map.objects) if (!o.sea) for (const shape of footprint(o)) paint(shape, 0, FOOT - 1);
  for (const o of map.objects) if (o.type === 'hedge') paint(ring(o.x, o.y - 3, 12 * o.s, 7 * o.s, 14), 0, 1);
  // Ways across and up are cleared last.
  for (const t of map.terraces) for (const s of t.stairs) { paint(box(s.x - 5, s.y, s.w + 10, s.h), 0); paint(box(s.x + 4, s.y - 5, s.w - 8, s.h + 10), 1); }
  for (const g of map.bridges) paint(g.up ? box(g.x + 7, g.y - 8, g.w - 14, g.h + 16) : box(g.x - 8, g.y + 5, g.w + 16, g.h - 9), 1);
  // A pocket nobody can reach is not open ground.
  const start = cellAt(map.spawn.x, map.spawn.y, cols), seen = new Uint8Array(grid.length), queue = grid[start] ? [start] : []; if (queue.length) seen[start] = 1; for (let n = 0; n < queue.length; n++) { const k = queue[n], i = k % cols; for (const q of [i > 0 ? k - 1 : -1, i < cols - 1 ? k + 1 : -1, k - cols, k + cols]) if (q >= 0 && q < grid.length && grid[q] && !seen[q]) { seen[q] = 1; queue.push(q); } }
  return seen;
}
const cellAt = (x, y, cols) => Math.floor(y / CELL) * cols + Math.floor(x / CELL);
export function walkable(id, x, y) { const map = mapOf(id); return Number.isFinite(x) && Number.isFinite(y) && x >= 0 && y >= 0 && x < map.width && y < map.height && map.grid[cellAt(x, y, map.columns)] === 1; }
// Where the rarest ones live, in the hidden places.
export const deepGrass = (id, x, y) => mapOf(id).grass.some(g => g.deep && inside(x, y, g.shape));
export const tallGrass = (id, x, y) => mapOf(id).grass.some(g => inside(x, y, g.shape));
export function nearestOpen(id, x, y) { const map = mapOf(id); if (walkable(id, x, y)) return { x, y }; for (let r = CELL; r < 400; r += CELL) for (let a = 0; a < 24; a++) { const px = x + Math.cos(a / 24 * Math.PI * 2) * r, py = y + Math.sin(a / 24 * Math.PI * 2) * r; if (walkable(id, px, py)) return { x: px, y: py }; } return { ...map.spawn }; }
// The shortest way there, then pulled straight so the walk looks like a walk.
export function route(id, from, to, avoid = []) {
  const map = mapOf(id), cols = map.columns, shut = (x, y) => avoid.some(p => Math.hypot(p.x - x, p.y - y) < 14), grid = avoid.length ? map.grid.map((v, k) => v && !shut((k % cols + .5) * CELL, (Math.floor(k / cols) + .5) * CELL) ? 1 : 0) : map.grid, rows = grid.length / cols, a = nearestOpen(id, from.x, from.y), start = cellAt(a.x, a.y, cols), goal = cellAt(clamp(to.x, 0, map.width - 1), clamp(to.y, 0, map.height - 1), cols), back = new Int32Array(grid.length).fill(-2), queue = new Int32Array(grid.length), gi = goal % cols, gj = Math.floor(goal / cols);
  let head = 0, tail = 0, best = start, gap = Infinity; queue[tail++] = start; back[start] = -1;
  while (head < tail) { const k = queue[head++], i = k % cols, j = (k - i) / cols, d = (i - gi) ** 2 + (j - gj) ** 2; if (d < gap) { gap = d; best = k; if (!d) break; } for (let n = 0; n < 8; n++) { const dx = [1, -1, 0, 0, 1, 1, -1, -1][n], dy = [0, 0, 1, -1, 1, -1, 1, -1][n], x = i + dx, y = j + dy, q = y * cols + x; if (x < 0 || y < 0 || x >= cols || y >= rows || !grid[q] || back[q] !== -2 || dx && dy && (!grid[j * cols + x] || !grid[y * cols + i])) continue; back[q] = k; queue[tail++] = q; } }
  const cells = []; for (let k = best; k >= 0; k = back[k]) cells.push({ x: (k % cols + .5) * CELL, y: (Math.floor(k / cols) + .5) * CELL }); cells.reverse();
  const clear = (p, q) => { const n = Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / 1.5); for (let s = 0; s <= n; s++) { const x = mix(p.x, q.x, s / n), y = mix(p.y, q.y, s / n); if (!walkable(id, x, y) || shut(x, y)) return false; } return true; };
  const out = [cells[0]]; for (let i = 0; i < cells.length - 1;) { let j = Math.min(cells.length - 1, i + 60); while (j > i + 1 && !clear(cells[i], cells[j])) j--; out.push(cells[j]); i = j; } return out;
}

// ── Who stands behind something ──
// The part of each tall object that covers people: [left, top, right] from its foot, in world units.
const COVER = { lamp: [[-5, -62, 5]], banner: [[-9, -74, 9]], signpost: [[-9, -34, 9]], pillar: [[-8, -58, 8]], pylon: [[-9, -70, 9]], stump: [[-10, -14, 10]], barrel: [[-8, -20, 8]], crate: [[-10, -22, 10]], cage: [[-15, -38, 15]], target: [[-9, -32, 9]], hay: [[-17, -24, 17]], stall: [[-36, -74, 36]], tent: [[-38, -62, 38]], station: [[-88, -150, 88]], windmill: [[-34, -150, 34]], lighthouse: [[-26, -190, 26]], fountain: [[-22, -80, 22]], bench: [[-19, -18, 19]], log: [[-22, -14, 22]], gate: [[-52, -110, -30], [30, -110, 52]], arch: [[-34, -84, -18], [18, -84, 34]], palm: [[-5, -80, 5], [-34, -112, 34, -70]], tree: [[-7, -46, 7], [-40, -118, 40, -40]], soultree: [[-34, -120, 34], [-120, -250, 120, -110]] };
const coverOf = o => o.type === 'house' ? [[-o.w / 2, -110, o.w / 2]] : o.type === 'bush' || o.type === 'rock' || o.type === 'crystal' || o.type === 'mushroom' ? [[-12 * o.s, -(o.type === 'mushroom' ? 40 : 18) * o.s, 12 * o.s]] : COVER[o.type];
// How much of somebody standing at x, y is hidden, from 0 to 1: `half` is half as wide as they are, `tall` their height.
export function hiddenAt(map, x, y, half, tall) {
  let worst = 0; for (const o of map.objects) { if (o.y <= y || o.y > y + 260 || Math.abs(o.x - x) > 260) continue;
    for (const [l, t, r, b = 0] of coverOf(o) || []) { const w = Math.min(x + half, o.x + r) - Math.max(x - half, o.x + l), h = Math.min(y, o.y + b) - Math.max(y - tall, o.y + t); if (w > 0 && h > 0) worst = Math.max(worst, w * h / (2 * half * tall)); } }
  return worst;
}
