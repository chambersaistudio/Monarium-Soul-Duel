import assert from "node:assert/strict";
import test from "node:test";
// @ts-ignore
import { CELL, arrival, footprint, mapOf, planIds, route, walkable } from "../v2/maps/build.js";
// @ts-ignore
import { REGIONS } from "../v2/regions.js";
// @ts-ignore
import { edgeGap, inside } from "../v2/maps/shape.js";
const cells = function* (map: any) { for (let k = 0; k < map.grid.length; k++) yield [(k % map.columns + .5) * CELL, (Math.floor(k / map.columns) + .5) * CELL, map.grid[k]] as const; };
test("nobody can stand in water, inside an object or off the edge of the land", () => {
  for (const id of planIds) {
    const map = mapOf(id), over = (x: number, y: number) => map.bridges.some((b: any) => x > b.x - 12 && x < b.x + b.w + 12 && y > b.y - 12 && y < b.y + b.h + 12) || map.terraces.some((t: any) => t.stairs.some((s: any) => x > s.x - 8 && x < s.x + s.w + 8 && y > s.y - 8 && y < s.y + s.h + 8));
    const things = map.objects.filter((o: any) => !o.sea).flatMap((o: any) => footprint(o));
    for (const [x, y, open] of cells(map)) { if (!open || over(x, y)) continue; assert.ok(inside(x, y, map.land), `${id} off the land at ${x},${y}`); for (const w of map.water) assert.ok(!inside(x, y, w.shape), `${id} in water at ${x},${y}`); }
    for (const shape of things) for (const [x, y] of shape) if (walkable(id, x, y) && !over(x, y)) assert.fail(`${id} can stand on the edge of an object at ${x},${y}`);
  }
});
test("open ground is only closed by something that is drawn there", () => {
  for (const id of planIds) {
    const map = mapOf(id), things = map.objects.flatMap((o: any) => footprint(o)), hedges = map.objects.filter((o: any) => o.type === "hedge"); let hidden = 0;
    for (const [x, y, open] of cells(map)) { if (open || !inside(x, y, map.land) || edgeGap(x, y, map.land) < 12 || map.water.some((w: any) => inside(x, y, w.shape) || edgeGap(x, y, w.shape) < 8) || map.terraces.some((t: any) => x > t.bounds.x - 10 && x < t.bounds.x + t.bounds.w + 10 && y > t.bounds.y - 10 && y < t.bounds.y + t.bounds.h + 14) || things.some((s: any) => inside(x, y, s) || edgeGap(x, y, s) < 8) || hedges.some((h: any) => Math.hypot(x - h.x, y - h.y) < 26)) continue; hidden++; }
    assert.ok(hidden < 25, `${id}: ${hidden} closed cells with nothing on them`);
  }
});
test("every landmark, patch of tall grass and way out can be reached, and you arrive where you came from", () => {
  for (const id of planIds) {
    const map = mapOf(id); for (const [name, at] of Object.entries(map.marks) as any) { const end = route(id, map.spawn, at).at(-1); assert.ok(Math.hypot(end.x - at.x, end.y - at.y) < 6, `${id}/${name}`); }
    for (const g of map.grass) assert.ok([...Array(40)].filter((_, i) => walkable(id, g.x + Math.cos(i) * g.rx * .5, g.y + Math.sin(i) * g.ry * .5)).length > 24, `${id} grass ${g.x}`);
    for (const from of Object.keys(map.plan.exits)) { const p = arrival(id, from); assert.ok(walkable(id, p.x, p.y)); assert.ok(Math.hypot(p.x - map.marks[from].x, p.y - map.marks[from].y) < 60); assert.ok((REGIONS as any)[id].home === from ? map.plan.exits[from] === 'down' : Object.hasOwn((REGIONS as any)[from].exits, id), `${from} leads back to ${id}`); }
  }
});
