import assert from "node:assert/strict";
import test, { before } from "node:test";
// @ts-ignore
import { BEATS } from "../v2/story/chapters.js";
// @ts-ignore
import { SECRETS, homeOf, isOpen } from "../v2/secrets.js";
// @ts-ignore
import { REGIONS, rollEncounter, wildOf, inDeep } from "../v2/regions.js";
// @ts-ignore
import { arrival, mapOf, route, walkable } from "../v2/maps/build.js";
// @ts-ignore
import { changeRegion, createCampaign, migrateCampaign, selectStarter } from "../v2/campaign.js";
// @ts-ignore
import { monari } from "../v2/data.js";
// @ts-ignore
import { acceptRarities, rarityOf } from "../v2/rarity.js";
Object.assign(globalThis, { Image: class {}, Audio: class { play() { return Promise.resolve(); } pause() {} }, document: { addEventListener() {} } });
let Field: any;
before(async () => { ({ Field } = await import("../v2/field.js") as any); });
const fresh = (map: string) => { const s: any = createCampaign(); selectStarter(s, "droplet"); s.renzoDone = true; s.map = map; Object.assign(s, mapOf(map).spawn); return s; };
const walk = (f: any, x: number, y: number, until = () => false) => { f.route = route(f.map, f.pos, { x, y }); let n = 0; while (f.route.length && !until() && n++ < 60 * 90) { f.encounterGrace = 9; f.update(1 / 60, 0, 0); } return n / 60; };
test("an Ultra Rare is never met in the open, and the chances on every map add up to one", () => {
  for (const map of Object.keys(REGIONS) as any) for (const deep of [false, true]) { const wild = wildOf(map, deep) as any[]; if (!wild.length) continue;
    assert.ok(Math.abs(wild.reduce((n, [, p]) => n + p, 0) - 1) < 1e-9, map); assert.equal(new Set(wild.map(w => w[0])).size, wild.length, map + " lists somebody twice");
    const part = (r: string) => wild.filter(w => w[2] === r).reduce((n, w) => n + w[1], 0); assert.equal(part("Legendary"), 0);
    if (!(REGIONS as any)[map].home) { assert.equal(part("Ultra Rare"), 0, map); assert.ok(part("Common") > part("Rare") && part("Rare") > part("Super Rare") * 3, map); } else { assert.equal(part("Common"), 0); assert.ok(part("Ultra Rare") > 0 && part("Ultra Rare") <= .11, map); } }
});
test("everybody who was ever wild can still be found somewhere", () => {
  const found = new Set(Object.keys(REGIONS).flatMap(map => wildOf(map, true).map(([id]: any) => id))); const story = ["umbrelette", "uvee", "luminox"];
  for (const id of Object.keys(monari)) assert.ok(found.has(id) !== story.includes(id), id + " " + rarityOf(id));
  const rec: any = rollEncounter("moonwell", () => .5, true); assert.ok(rec.level >= 38 && monari[rec.id]); assert.equal(rollEncounter("town"), null);
});
test("every riddle can be solved on foot, opens its place for good, and the way back is the arch", () => {
  for (const [map, def] of Object.entries(SECRETS) as any) {
    const s = fresh(map); if (def.after) { const wait: any = new Field(s, { save() {}, interact() {}, encounter() {} }); assert.equal(wait.riddle.live, false, "it waits for the story"); assert.equal(wait.riddle.props().length, 1, "only the arch"); s.story.at = BEATS.findIndex((b: any) => b.id === def.after) + 1; } assert.equal(changeRegion(s, def.to), false, "closed at first"); let opened = ""; const f: any = new Field(s, { save() {}, interact() {}, encounter() {}, opened(m: string) { opened = m; }, riddle() {} });
    for (const [x, y] of def.spots) assert.ok(walkable(map, x, y), `${map} ${x},${y}`);
    const order = def.order || (def.way === "wisp" ? def.spots.map((_: any, i: number) => i) : [0, 1, 2, 3].slice(0, def.spots.length)); let took = 0;
    for (const [n, i] of order.entries()) { const [x, y] = def.spots[i]; const t = walk(f, x, y); if (n) took += t; for (let k = 0; k < 90 && def.way === "wisp"; k++) f.update(1 / 60, 0, 0); if (def.way === "song" && n + 1 < order.length) walk(f, x, y + 30); }
    assert.equal(opened, map, `${map} after ${took.toFixed(0)} s, got ${f.riddle.got}`); if (def.time) assert.ok(took < def.time * .8, `${map}: ${took.toFixed(0)} of ${def.time} s`);
    assert.ok(isOpen(s, map) && isOpen(migrateCampaign(JSON.parse(JSON.stringify(s))), map)); assert.equal(homeOf(def.to), map);
    assert.ok(changeRegion(s, def.to)); assert.ok(walkable(def.to, s.x, s.y)); assert.ok(changeRegion(s, map)); const door = mapOf(map).marks.secret; assert.ok(Math.hypot(s.x - door.x, s.y - door.y) < 50); assert.deepEqual(arrival(map, def.to), { x: s.x, y: s.y });
    assert.ok(mapOf(def.to).grass.some((g: any) => g.deep && inDeep(def.to, g.x, g.y)));
  }
});
test("a wrong answer starts the riddle over, and nothing happens before the first duel with Renzo", () => {
  const s = fresh("meadow"), f: any = new Field(s, { save() {}, interact() {}, encounter() {}, riddle() {} }), at = (SECRETS as any).meadow.spots; walk(f, ...(at[0] as [number, number])); assert.deepEqual(f.riddle.got, [0]); walk(f, ...(at[3] as [number, number])); assert.deepEqual(f.riddle.got, []);
  const early = fresh("forest"); early.renzoDone = false; assert.equal(new Field(early, { save() {}, interact() {}, encounter() {} }).riddle.live, false);
});
test("with the rarities the creator chose in the Studio (Dec 31) every hidden place still has an Ultra Rare", () => {
  acceptRarities([{"id": "arclaw", "rarity": "Super Rare"}, {"id": "aurelle", "rarity": "Rare"}, {"id": "budzap", "rarity": "Common"}, {"id": "celphin", "rarity": "Rare"}, {"id": "chipcub", "rarity": "Common"}, {"id": "duskhare", "rarity": "Rare"}, {"id": "fernling", "rarity": "Rare"}, {"id": "flareodon", "rarity": "Rare"}, {"id": "foamlet", "rarity": "Common"}, {"id": "gravarok", "rarity": "Super Rare"}, {"id": "halotus", "rarity": "Rare"}, {"id": "kitserah", "rarity": "Rare"}, {"id": "lambeau", "rarity": "Common"}, {"id": "lunyx", "rarity": "Rare"}, {"id": "monarum", "rarity": "Rare"}, {"id": "nimbli", "rarity": "Super Rare"}, {"id": "noctyst", "rarity": "Super Rare"}, {"id": "pufflet", "rarity": "Common"}, {"id": "quartzen", "rarity": "Super Rare"}, {"id": "shadynt", "rarity": "Rare"}, {"id": "solynx", "rarity": "Rare"}, {"id": "spinlet", "rarity": "Rare"}, {"id": "stellison", "rarity": "Rare"}, {"id": "tidelet", "rarity": "Rare"}, {"id": "vivix", "rarity": "Rare"}, {"id": "vivix-dark", "rarity": "Super Rare"}, {"id": "vivix-flora", "rarity": "Rare"}, {"id": "vivix-light", "rarity": "Super Rare"}, {"id": "voltrix", "rarity": "Super Rare"}, {"id": "zephyroo", "rarity": "Rare"}]);
  try { for (const map of Object.keys(REGIONS) as any) { const wild = wildOf(map, true) as any[], ultra = wild.filter(w => w[2] === "Ultra Rare"); if (!wild.length) continue; if (!(REGIONS as any)[map].home) assert.equal(ultra.length, 0, map); else { assert.ok(ultra.length, map); for (const [id, p] of ultra) assert.ok(p < .05, `${map} ${id} ${p}`); } }
    assert.ok(!(wildOf("fen") as any[]).some(w => w[0] === "mu")); } finally { acceptRarities([]); }
});
test("at the lighthouse there are four crystals, and the light sings until somebody answers", () => {
  const s = fresh("coast"); s.story.at = BEATS.findIndex((b: any) => b.id === "lamp"); s.story.step = 1; s.story.light = "Wick"; s.story.got = [1]; s.riddle = { map: "coast", got: [2] };
  const f: any = new Field(s, { save() {}, interact() {}, encounter() {}, riddle() {} }); f.open = true; const spots = (BEATS as any).find((b: any) => b.id === "lamp").echo;
  assert.equal(f.stagecraft().length + f.riddle.props().length - 1, 4, "four, not eight"); const heard = new Set<string>(); for (let i = 0; i < 60 * 5; i++) { f.update(1 / 60, 0, 0); if (f.sing) heard.add(f.sing); }
  assert.equal(heard.size, 4, "all four colors"); assert.deepEqual(s.story.got, [], "half a tune from another day does not count");
  // One right answer and then nothing: it waits a little, and then it sings again from the start.
  s.story.got = [spots.order[0]]; f.answering = true; f.flashEnd = f.time; for (let i = 0; i < 60 * 12; i++) f.update(1 / 60, 0, 0); assert.equal(f.sing, ""); assert.equal(s.story.got.length, 1);
  let again = false; for (let i = 0; i < 60 * 4; i++) { f.update(1 / 60, 0, 0); again ||= Boolean(f.sing); } assert.ok(again); assert.deepEqual(s.story.got, []);
});
test("once the lighthouse is lit its crystals stand gray and silent, and the shells of the arch never sing by themselves", () => {
  const s = fresh("coast"); s.story.at = BEATS.findIndex((b: any) => b.id === "erix"); s.story.step = 0; const f: any = new Field(s, { save() {}, interact() {}, encounter() {}, riddle() {} }); f.open = true;
  const spots = (BEATS as any).find((b: any) => b.id === "lamp").echo.spots, still = f.spent().map((o: any) => [o.x, o.y]); assert.deepEqual(still, spots); let heard = 0; for (let i = 0; i < 60 * 8; i++) { f.update(1 / 60, 0, 0); if (f.sing || f.riddle.sing >= 0) heard++; } assert.equal(heard, 0);
  const def = (SECRETS as any).coast; assert.notEqual(def.look, "note"); assert.deepEqual([...def.order].map((i: number) => def.sizes[i]), [...def.sizes].sort((a: number, b: number) => a - b), "from the smallest to the largest");
});
test("after an errand nobody talks across the map: both walk, meet in the open and then talk", async () => {
  const { storyOf } = await import("../v2/story/engine.js"), { hiddenAt } = await import("../v2/maps/build.js");
  for (const [id, who] of [["amir", "amir"], ["lamp", "sera"]]) { const beat: any = (BEATS as any).find((b: any) => b.id === id);
    for (const [x, y] of (beat.seek || beat.echo).spots) for (const size of [{ w: 852, h: 393 }, { w: 393, h: 852 }]) {
      const s: any = createCampaign(); selectStarter(s, "droplet"); s.renzoDone = true; const st: any = storyOf(s); st.at = BEATS.indexOf(beat); st.step = 1; st.light = "Pip"; s.map = beat.map; s.x = x; s.y = y + 12;
      const f: any = new Field(s, { save() {}, interact() {}, encounter() {}, riddle() {} }); f.size = size; f.open = true; f.talking = true; f.update(1 / 60, 0, 0); const wait = f.walkOns.enter(who); let last = { ...f.pos }, jump = 0;
      for (let t = 0; t < wait; t += 1 / 60) { f.linger(1 / 60); jump = Math.max(jump, Math.hypot(f.pos.x - last.x, f.pos.y - last.y)); last = { ...f.pos }; } const them = f.folkNow().find((p: any) => p.id === who), gap = Math.hypot(them.x - f.pos.x, them.y - f.pos.y);
      assert.ok(wait < 3.1 && gap < 76, `${id} ${x},${y}: ${gap.toFixed(0)} apart after ${wait.toFixed(1)} s`); assert.ok(!them.going?.path && !f.errand, id + " has arrived"); assert.ok(jump < 9, `${id} jumps ${jump.toFixed(1)}`); assert.ok(hiddenAt(mapOf(beat.map), f.pos.x, f.pos.y, 9, 50) < .5);
      const v = f.restView(); for (const p of [f.pos, them]) assert.ok(p.x > v.x && p.x < v.x + v.w && p.y - 50 > v.y && p.y < v.y + v.h * .8, `${id} ${x},${y} in the picture`);
    } }
});

// Cade stood behind the open way to Ember Crown and nobody could see him (creator, Jan 2).
test("nobody stands behind or in front of an open way", async () => {
  const { PILLAR_POSTS } = (await import("../v2/story/engine.js")) as any, { BEATS } = (await import("../v2/story/chapters.js")) as any, { PLANS } = (await import("../v2/maps/plans.js")) as any;
  for (const map of Object.keys(SECRETS)) {
    const { marks, npcs } = PLANS[map], [dx, dy] = marks.secret;
    const folk = [...(PILLAR_POSTS[map] || []), ...(npcs || []).map(([who, mark]: any) => [who, ...marks[mark]]), ...BEATS.filter((b: any) => b.map === map).flatMap((b: any) => [...(b.cast || []), ...(b.late || []), ...(b.friend ? [["friend", ...b.friend]] : [])])];
    for (const [who, x, y] of folk) assert.ok(Math.abs(x - dx) >= 50 || y < dy - 75 || y > dy + 70, `${map}: ${who} is at the way`);
  }
});
