import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { STROLLERS, WHOLE, WalkOns } from "../v2/story/walk-on.js";
import { BEATS } from "../v2/story/chapters.js";
import { CAST } from "../v2/story/cast.js";
import { nearestOpen } from "../v2/maps/build.js";
import { RUNS_EVERY_WAY } from "../v2/cel-format.mjs";
import { COVERAGE, coverageFor } from "../v2/coverage.js";
import { ids, monari } from "../v2/data.js";
import { moveLibrary } from "../v2/loadouts.js";
import { trackFor, validTrack } from "../v2/choreo.js";
import { createCampaign, selectStarter, joinPartner, migrateCampaign } from "../v2/campaign.js";

// A phone held upright, looking at the player.
const stageFor = (b: any) => { const me = { x: b.at[0], y: b.at[1] + 14 }, people = (b.cast || []).filter((c: any) => CAST[c[0]].sprite).map(([who, x, y]: any) => ({ id: CAST[who].sprite, x, y })); return { me, people, walk: new WalkOns({ map: b.map, view: () => ({ x: me.x - 73, y: me.y - 174, w: 146, h: 316 }), player: () => me, buddy: () => null, people: () => people }) }; };

test("whoever speaks from outside the picture walks in first and ends up in it, on open ground, beside nobody else", () => {
  let walked = 0;
  for (const b of BEATS as any[]) {
    const { people, walk } = stageFor(b), spoke = new Set<string>(); walk.hold(b.say.filter((l: any) => l[0] === "enter").map((l: any) => CAST[l[1]].sprite));
    for (const [who, words] of b.say) {
      const id = (CAST as any)[who === "enter" ? words : who]?.sprite; if (!id || spoke.has(id) || !people.some((p: any) => p.id === id)) continue; spoke.add(id);
      const wait = walk.enter(id), p = people.find((o: any) => o.id === id); assert.ok(wait <= 3.2, `${b.id}: ${id} takes ${wait}s`); if (wait > .5) walked++;
      for (let t = 0; t < wait + .1; t += 1 / 60) walk.update(1 / 60);
      const now = walk.where(p); assert.ok(!now.path && walk.seen(now, 0), `${b.id}: ${id} is in the picture`); const open = nearestOpen(b.map, now.x, now.y); assert.ok(Math.hypot(open.x - now.x, open.y - now.y) < 9 || now === p, `${b.id}: ${id} stands on open ground`);
    }
  }
  assert.ok(walked >= 6, walked + " people walk in");
});
test("skipping puts everyone where they were going, and leaving takes them out of sight", () => {
  const b = (BEATS as any[]).find(x => x.id === "home"), { people, walk } = stageFor(b); walk.hold(["amir"]); assert.ok(walk.hidden.has("amir")); walk.enter("amir"); walk.settle(); assert.ok(walk.seen(walk.where(people.find((p: any) => p.id === "amir")), 0));
  walk.leave(people, []); assert.ok(walk.gone.some((g: any) => g.id === "amir" && g.path)); for (let t = 0; t < 12; t += 1 / 60) walk.update(1 / 60); assert.equal(walk.gone.length, 0);
});
test("every walker has all twelve frames", () => { for (const id of STROLLERS) for (let i = 1; i <= 12; i++) assert.ok(existsSync(`v2/assets/hd/bonders/${id}/side/${String(i).padStart(2, "0")}.webp`), id + i); });

test("everyone learns moves of other elements that their body can do", () => {
  assert.deepEqual(Object.keys(COVERAGE).sort(), [...ids].sort());
  const has = (id: string, ...need: string[]) => need.some(n => monari[id].profile.capabilities.includes(n));
  for (const id of ids) {
    const extra = coverageFor(id), list = moveLibrary(id).filter((t: any) => t.coverage); if (id !== "uvee") assert.ok(extra.length >= 3 && list.length === extra.length, id);
    for (const t of list) { assert.ok(t.level >= 25 && t.level <= 65, id + " " + t.name); assert.ok(t.summary.length < 191);
      if (t.motion === "palm") assert.ok(has(id, "Hands", "Paws"), id); if (t.motion === "feather") assert.ok(has(id, "Wings"), id); if (t.motion === "claws") assert.ok(has(id, "Claws", "Tusks", "Horn", "Mouth"), id + " " + t.name);
      const track = trackFor(id, { technique: t, kind: t.kind, animationClip: t.animationClip, move: "tech0" }); assert.ok(validTrack(id, track), `${id} ${t.name}: ${track}`); if (t.dig) assert.match(track, /tunnel/); }
  }
  const voltkit = moveLibrary("voltkit").filter((t: any) => t.level <= 100); assert.ok(!voltkit.some((t: any) => t.element === "Fire")); assert.ok(voltkit.some((t: any) => t.name === "Burrow Break")); assert.ok(new Set(voltkit.map((t: any) => t.element)).size >= 5);
});
test("a save from 3.5 keeps every move its partners had learned", () => {
  const s: any = createCampaign(); selectStarter(s, "droplet"); joinPartner(s, "voltkit", 40); s.lessons = 3; s.known = {}; const had = moveLibrary("voltkit").filter((t: any) => t.available && t.thirdLevel <= 40).map((t: any) => t.id);
  const next: any = migrateCampaign(s), now = moveLibrary("voltkit").filter((t: any) => t.level <= 40 || next.known.voltkit.includes(t.id)).map((t: any) => t.id); for (const id of had) assert.ok(now.includes(id), id); assert.ok(had.includes("pulse-drive")); assert.deepEqual(migrateCampaign(next), next);
});
test("the health bar follows a heal at once, and a grown form never borrows its young drawing", () => {
  const main = readFileSync("v2/main.js", "utf8"), duel = readFileSync("v2/duel.js", "utf8"); assert.match(main, /submitResearch\(save\);healTeam\(save\);persist\(\);renderFieldHUD\(\)/);
  assert.match(duel, /actor\.stage>1\?null:creature\(actor\.id/); assert.doesNotMatch(duel, /\|\| creature\(actor\.id, "idle", 0\)/);
});
test("nobody who is still in the story walks off one side and turns up on the other", () => {
  const list = BEATS as any[];
  for (let i = 1; i < list.length; i++) {
    const a = list[i - 1], b = list[i]; if (a.map !== b.map || !a.cast || !b.cast) continue;
    const { me, people, walk } = stageFor(a), next = stageFor(b).people; void me;
    walk.leave(people, next);
    for (const p of people) {
      const same = next.find((n: any) => n.id === p.id); if (!same || !walk.seen(p, -8) || Math.hypot(same.x - p.x, same.y - p.y) < 16) continue;
      const left = walk.gone.find((g: any) => g.id === p.id);
      if (!left) { for (let t = 0; t < 12; t += 1 / 60) walk.update(1 / 60); const now = walk.where(same); assert.ok(Math.hypot(now.x - same.x, now.y - same.y) < 1 || (now.x === p.x && now.y === p.y && !walk.seen(same, 0)), `${b.id}: ${p.id} walks to the new place or stays in sight`); }
      else if (left.path) assert.ok(Math.sign(left.path.at(-1).x - p.x) === Math.sign(same.x - p.x) || Math.abs(same.x - p.x) < 80, `${b.id}: ${p.id} leaves toward the new place`);
    }
  }
  const last = list.findIndex(b => b.id === "last"), { people, walk } = stageFor(list[last]); walk.leave(people, stageFor(list[last + 1]).people); assert.equal(walk.gone.length, 0, "Lucian stays one person"); assert.ok(people.filter((p: any) => p.id === "lucian").every((p: any) => walk.where(p) === p), "and does not move from his spot");
});
test("whoever has the whole set has every direction, the run and the poses", () => {
  for (const id of WHOLE) { for (const clip of ["side", "front", "back", "run-side", ...(RUNS_EVERY_WAY.includes(id) ? ["run-front", "run-back"] : [])]) for (let i = 1; i <= 12; i++) assert.ok(existsSync(`v2/assets/hd/bonders/${id}/${clip}/${String(i).padStart(2, "0")}.webp`), id + clip + i);
    for (const pose of [...["stand", "reach", "hold"].flatMap(p => ["down", "left", "up"].map(d => p + "-" + d)), "command", "halt", "folded", "hit", "spent", "kneel"]) assert.ok(existsSync(`v2/assets/hd/bonders/${id}/poses/${pose}.webp`), id + pose); }
});
