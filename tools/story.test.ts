import './balance-dom.mjs';
import { ITEMS } from "../v2/items.js";
import { BONDERS } from "../v2/bonders.js";
import { monari as roster } from "../v2/data.js";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
// @ts-ignore
import { BEATS, CHAPTERS } from "../v2/story/chapters.js";
// @ts-ignore
import { CAST, PILLARS } from "../v2/story/cast.js";
// @ts-ignore
import * as engine from "../v2/story/engine.js";
// @ts-ignore
import { mapOf, route, walkable } from "../v2/maps/build.js";
// @ts-ignore
import { createCampaign, migrateCampaign, selectStarter } from "../v2/campaign.js";
// @ts-ignore
import { SHOWS } from "../v2/story/shows.js";
// @ts-ignore
import { REGIONS } from "../v2/regions.js";
// @ts-ignore
import { monari } from "../v2/data.js";
const walk = (lines: any[], visit: (l: any) => void) => { for (const l of lines || []) { visit(l); if (l[0] === "ask") for (const [, more] of l[1]) walk(more, visit); if (["if", "scene"].includes(l[0])) walk(l[2], visit); } };
const every = (visit: (l: any, b: any) => void) => BEATS.forEach((b: any) => [b.say, b.won, b.done, ...(b.seek?.each || [])].forEach((x: any) => walk(x, l => visit(l, b))));
const start = () => { const s = createCampaign(); selectStarter(s, "sproutodon"); return s; };

test("every line has a speaker with art, and every choice that is looked up later was offered earlier", () => {
  const offered = new Set<string>(), played = new Set<string>(); every((l, b) => { if (l[0] === "enter") { assert.ok(CAST[l[1]]?.sprite && b.cast.some((c: any) => c[0] === l[1]), `${b.id}: ${l[1]} walks in`); return; } if (l[0] === "gift") { assert.ok(l[1] && Object.keys(l[2]).every(id => ITEMS[id]), `${b.id}: gift`); return; } if (l[0] === "show") { assert.ok(SHOWS[l[1]], `${b.id}: ${l[1]} is a scene`); played.add(l[1]); return; } if (["fx", "ask", "name", "seal", "end", "if", "scene", ""].includes(l[0])) { if (l[0] === "ask") l[1].forEach((a: any) => { assert.ok(a[0] && a[1].length); if (a[2]) offered.add(a[2]); }); if (l[0] === "if") assert.ok(offered.has(l[1]), `${b.id}: ${l[1]}`); return; } const c = CAST[l[0]]; assert.ok(c, `${b.id}: ${l[0]}`); assert.ok(typeof l[1] === "string" && l[1].length < 230, l[1]); });
  for (const c of Object.values(CAST) as any[]) if (c.sprite) for (const f of ["portrait.webp", "down/00.webp"]) assert.ok(existsSync(`v2/assets/hd/bonders/${c.sprite}/${f}`), c.sprite + "/" + f);
  for (const id of Object.keys(SHOWS)) assert.ok(played.has(id), id + " is never played");
  assert.deepEqual(CHAPTERS.map((c: any) => c.n), [1, 2, 3, 4, 5, 6, 7, 8]); assert.equal(new Set(BEATS.map((b: any) => b.id)).size, BEATS.length);
});
test("every place the story sends you can be walked to, and you can touch what is there", () => {
  for (const b of BEATS) { const map = mapOf(b.map), go = ([x, y]: number[], within: number, what: string) => { const end = route(b.map, map.spawn, { x, y }).at(-1); assert.ok(Math.hypot(end.x - x, end.y - y) < within, `${b.id} ${what} at ${x},${y}: closest ${Math.round(end.x)},${Math.round(end.y)}`); };
    go(b.at, b.auto ? Math.max(28, b.auto - 6) : 26, "spot"); for (const p of (b.seek || b.echo)?.spots || []) go(p, 28, "find"); for (const p of b.chase?.path || []) go(p, 50, "runner"); for (const [who, x, y] of b.cast || []) assert.ok(x > 0 && y > 0 && x < map.width && y < map.height, who); }
  for (const b of BEATS) if (b.map !== "verge") for (const from of Object.keys(REGIONS)) if (from !== b.map && from !== "verge") assert.ok(engine.wayTo(from, b.map), `${from} to ${b.map}`);
});
test("the whole story plays through in order, and opponents keep pace with the player", () => {
  const s = start(); engine.storyOf(s).light = "Wick"; const seen: string[] = [];
  for (let n = 0; n < 60 && engine.beatOf(s); n++) { const b = engine.beatOf(s); seen.push(b.id); s.map = b.map; assert.ok(engine.goalOf(s) && !engine.goalOf(s).includes("{")); const spot = engine.spotOf(s); assert.ok(spot, b.id);
    for (const lead of [5, 14, 30, 60]) { s.partners[s.active].level = lead; const f = engine.storyFight(s); if (!f?.record) continue; assert.ok(f.record.team.length <= 4); for (const r of f.record.team) { assert.ok(monari[r.id], r.id); assert.ok(r.level >= 3 && r.level <= 60); } }
    for (const l of b.won || []) if (l[0] === "seal") engine.earnSeal(s, l[1]); if (b.id === "spar") s.renzoDone = true; if (b.id === "cages") s.rescued = true; engine.next(s); }
  assert.equal(seen.length, BEATS.length); assert.ok(s.story.done); assert.equal(s.story.seals.length, 5); assert.equal(engine.goalOf(s), null); s.map = "forest"; assert.ok(engine.castOf(s).some((c: any) => c.id === "taren"));
});
test("the place in the story survives a save, and an older save starts it without repeating finished duels", () => {
  const s = start(); s.story.at = 6; s.story.step = 1; s.story.got = [2]; s.story.light = "Nova"; s.story.flags.letSleep = true; s.story.seals = ["terrain"]; assert.deepEqual(migrateCampaign(JSON.parse(JSON.stringify(s))).story, s.story);
  const old: any = start(); delete old.story; old.renzoDone = true; const next = migrateCampaign(JSON.parse(JSON.stringify(old))); assert.equal(engine.beatOf(next).id, "hello"); engine.next(next); assert.equal(engine.beatOf(next).id, "gate"); assert.equal(engine.cleanName("<b>Zed</b> the 3rd!!"), "bZedb the 3r");
});
test("following the trail across maps always leads to the current step", () => { const s = start(); s.story.at = BEATS.findIndex((b: any) => b.map === "ridge"); s.map = "town"; const steps = []; for (let i = 0; i < 6 && s.map !== "ridge"; i++) { s.map = engine.wayTo(s.map, "ridge"); steps.push(s.map); } assert.deepEqual(steps, ["forest", "meadow", "ridge"]); });
test("after the ending the gate opens both ways, and everyone out in the world has a team and a place to stand", () => {
  for (const [map, [x, y, to]] of Object.entries(engine.GATES) as any) { assert.ok(engine.GATES[to]); const end = route(map, mapOf(map).spawn, { x, y }).at(-1); assert.ok(Math.hypot(end.x - x, end.y - y) < 26, `${map} gate: ${Math.round(end.x)},${Math.round(end.y)}`); }
  for (const [map, list] of Object.entries(engine.PILLAR_POSTS) as any) for (const [who, x, y] of list) { assert.ok(BONDERS[who]?.post, who); assert.ok(BONDERS[who].team.length === 4 && BONDERS[who].team.every((id: string) => (roster as any)[id]), who); const end = route(map, mapOf(map).spawn, { x, y }).at(-1); assert.ok(Math.hypot(end.x - x, end.y - y) < 34, `${who}: ${Math.round(end.x)},${Math.round(end.y)}`); }
  for (const b of Object.values(BONDERS) as any[]) assert.ok(b.team.every((id: string) => (roster as any)[id]), b.name);
});
test('every opponent follows the stage rules: nobody is grown before its level',async()=>{
 const {storyFight}=await import('../v2/story/engine.js') as any,{BEATS}=await import('../v2/story/chapters.js') as any,{openStage}=await import('../v2/stages.js') as any,{Duel}=await import('../v2/duel.js') as any;let seen=0;
 for(const beat of BEATS)if(beat.fight)for(const level of [5,12,19,20,30,39,40,55]){const save:any={active:'flarepaw',partners:{flarepaw:{level}},party:['flarepaw'],story:{at:0,step:'say',got:[],flags:{},seals:[]}};let f:any;try{f=storyFight(save,beat);}catch{continue;}if(!f?.record?.team)continue;
  for(const r of f.record.team){seen++;assert.ok(r.anchor<=openStage(r.id,r.level),`${beat.id}: ${r.id} is stage ${r.anchor} at level ${r.level}`);}
  const first=f.record.team[0],d:any=new Duel('flarepaw',first.id,'trainer',{hint(){},finish(){}},[],{enemy:first,enemyTeam:f.record.team});assert.ok(d.e.topStage<=openStage(d.e.id,d.e.level)&&d.e.stage<=d.e.topStage);}
 assert.ok(seen>50,'fights were checked: '+seen);
});

test('nobody leaves the picture between two scenes in the same place',()=>{
  // An upright phone shows about 146 units across and 316 down, with the player a little below the middle.
  const out=(b:any,[,x,y]:any)=>Math.abs(x-b.at[0])>64||y-b.at[1]>120||y-b.at[1]<-150;let prev:any=null;
  for(const b of BEATS as any[]){if(prev&&prev.map===b.map&&!prev.travel)for(const c of b.cast||[]){const was=(prev.cast||[]).find((p:any)=>p[0]===c[0]);if(was&&!out(prev,was))assert.ok(!out(b,c),`${prev.id} > ${b.id}: ${c[0]} walks out of the picture`);}prev=b;}
});
test('the old gate is shut until it sings, shuts behind the light, and opens when the story opens it',()=>{
 const saved=()=>{const s=createCampaign() as any;selectStarter(s,'droplet');return s;},at=(id: string,step=0)=>{const save=saved();const i=(BEATS as any[]).findIndex((b: any)=>b.id===id);engine.storyOf(save).at=i;engine.storyOf(save).step=step;return engine.gateOpen(save);};
 for(const id of ['gate','scan','hush','taren','erix','five'])assert.equal(at(id),0,id);for(const id of ['siege','lucian','last','night','home'])assert.equal(at(id),1,id);
 const all=SHOWS as any,g=all.lightFalls.gate,w=all.gateWakes.gate,p=all.pillarsOpen.gate,s=all.gateShuts.gate;assert.ok(w(0)===0&&w(4.2)===1&&g(0)===1&&g(3.4)===0&&s(0)===1&&s(3.8)===0&&p(0)===0&&p(6.6)===1);
});
test('the light leads from one sprite to the next, in its own order',()=>{
 const save=createCampaign() as any;selectStarter(save,'droplet');const i=(BEATS as any[]).findIndex((b: any)=>b.id==='hush'),beat=(BEATS as any[])[i],story=engine.storyOf(save);story.at=i;story.step=1;save.map=beat.map;
 beat.seek.spots.forEach(([x,y]: number[],n: number)=>{const far={x:beat.seek.spots.at(-1)[0],y:beat.seek.spots.at(-1)[1]};const to=engine.spotOf(save,far) as any;assert.deepEqual([to.x,to.y,to.pick],[x,y,n]);story.got.push(n);});assert.equal(engine.spotOf(save,{x:0,y:0}),null);
});
