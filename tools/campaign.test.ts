import assert from 'node:assert/strict';
import test,{before} from 'node:test';
import sharp from 'sharp';
import {createCampaign,selectStarter,changeRegion,joinPartner,toggleParty,maximumHP,healTeam,submitResearch,migrateCampaign,applyBattleResult,encounterOptions,writeCampaign,readCampaign,decodeCampaign,SAVE_KEY} from '../v2/campaign.js';
import {REGIONS,rollEncounter} from '../v2/regions.js';
import {outlineWidthFor,outlineCel} from '../v2/cel-outline.js';
Object.assign(globalThis,{Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{addEventListener(){}}});
let Duel:any,Field:any,canWalk:any;
before(async()=>{({Duel}=await import('../v2/duel.js'));({Field}=await import('../v2/field.js'));({canWalk}=await import('../v2/world-art.js'));});
const events={hint(){},finish(){}};
const fresh=()=>{const s=createCampaign();selectStarter(s,'droplet');return s;};
function result(s:any,kind:string,outcome='win',enemy='voltkit'){
 const record=encounterOptions(s,kind,{id:enemy,level:8,bondLevel:1});
 const d=new Duel(s.active,record.id,kind,events,s.team,{partners:s.partners,health:s.health,enemy:record,random:()=>.5});
 d.p.contribution=4;d.p.hp=Math.max(0,d.p.hp-12);applyBattleResult(s,d,outcome);return d;
}
test('all starter assignments require the readiness spar before leaving town',()=>{
 for(const id of ['flarepaw','droplet','sproutodon']){const s=createCampaign();assert.equal(s.avatar,'player');assert.ok(selectStarter(s,id));assert.equal(selectStarter(s,'droplet'),false);assert.equal(s.partners[id].level,5);assert.equal(changeRegion(s,'forest'),false);result(s,'renzo');assert.equal(s.renzoDone,true);assert.equal(s.health[id],maximumHP(s,id));assert.ok(changeRegion(s,'forest'));assert.ok(changeRegion(s,'coast'));assert.equal(changeRegion(s,'unknown'),false);}
});
test('legacy Amari saves become Field Bonders without losing Umbrelette, XP or bonds',()=>{
 const legacy={version:2,avatar:'amari',starter:'umbrelette',active:'droplet',team:['umbrelette','droplet'],stage:3,partners:{umbrelette:{level:13,xp:42,bondLevel:6,bondXP:72},droplet:{level:11,xp:12,bondLevel:4,bondXP:35}}};
 const s=migrateCampaign(legacy);assert.equal(s.avatar,'player');assert.equal(s.map,'town');assert.ok(s.renzoDone);assert.deepEqual(s.collection,legacy.team);assert.equal(s.active,'droplet');assert.equal(s.partners.umbrelette.xp,42);assert.equal(s.partners.umbrelette.bondLevel,6);assert.equal(s.partners.droplet.level,11);
});
test('catches fill four field slots, then reserve; repeat species never overwrites progress',()=>{
 const s=fresh();for(const id of ['miko','voltkit','pangnor','pufflet','sproutodon'])assert.ok(joinPartner(s,id,8));
 assert.equal(s.collection.length,6);assert.equal(s.team.length,4);assert.ok(!s.team.includes('pufflet'));s.partners.miko.xp=29;assert.equal(joinPartner(s,'miko',2),false);assert.equal(s.partners.miko.xp,29);
 assert.match(toggleParty(s,'pufflet'),/Four/);assert.equal(toggleParty(s,'droplet'),'');assert.equal(s.active,'miko');assert.equal(toggleParty(s,'pufflet'),'');
 for(const id of [...s.team].slice(1))assert.equal(toggleParty(s,id),'');assert.match(toggleParty(s,s.team[0]),/at least one/);
});
test('field results retain HP for active and bench, fainted partners stay fainted, practice is isolated',()=>{
 const s=fresh();joinPartner(s,'miko',8);joinPartner(s,'pufflet',8);s.health.miko=0;
 const d=new Duel(s.active,'voltkit','wild',events,s.team,{partners:s.partners,health:s.health});assert.equal(d.bench.find((p:any)=>p.id==='miko').hp,0);d.p.hp=23;d.p.contribution=3;d.bench.find((p:any)=>p.id==='pufflet').hp=35;applyBattleResult(s,d,'win');assert.equal(s.health.droplet,23);assert.equal(s.health.miko,0);assert.equal(s.health.pufflet,35);
 const before=structuredClone(s);d.kind='practice';applyBattleResult(s,d,'win');assert.deepEqual(s,before);healTeam(s);for(const id of s.collection)assert.equal(s.health[id],maximumHP(s,id));
});
test('forest and coast encounter tables cover every catchable species at habitat levels',()=>{
 const all=new Set();for(const map of ['forest','coast']){const r=REGIONS[map];const seen=new Set();for(let n=0;n<200;n++){let i=0;const rolls=[n/200,n%2?0:.9999],rec=rollEncounter(map,()=>rolls[i++]);assert.ok(rec.level>=r.levels[0]&&rec.level<=r.levels[1]);assert.ok(r.encounters.some(([id])=>id===rec.id));seen.add(rec.id);all.add(rec.id);}assert.equal(seen.size,r.encounters.filter(([,,when])=>!when).length);}assert.equal(all.size,25);assert.ok(!all.has('uvee')&&!all.has('umbrelette'));assert.equal(rollEncounter('town'),null);
});
test('all region landmarks are reachable from each other at mobile simulation rates',()=>{
 for(const map of ['town','forest','coast'])for(const fps of [30,60])for(const origin of [REGIONS[map].spawn,...Object.values(REGIONS[map].landmarks)])for(const goal of Object.keys(REGIONS[map].landmarks)){
  const s=fresh();s.renzoDone=true;s.map=map;Object.assign(s,origin);let reached='';const f=new Field(s,{save(){},interact(name:string){reached=name},encounter(){}});f.encounterGrace=Infinity;assert.ok(canWalk(f.pos.x,f.pos.y,map),map+' origin');f.goto(goal);
  for(let n=0;n<fps*35&&!reached;n++){f.update(1/fps,0,0);assert.ok(canWalk(f.pos.x,f.pos.y,map));}assert.equal(reached,goal,map+' to '+goal+' from '+JSON.stringify(origin));
 }
});
test('grass encounters require movement, have an entry grace and do not retrigger while pending',()=>{
 const s=fresh();s.map='forest';s.renzoDone=true;Object.assign(s,{x:430,y:640});let encounters=0;const f=new Field(s,{save(){},interact(){},encounter(){encounters++}});f.encounterThreshold=5;
 for(let n=0;n<60;n++)f.update(1/60,1,0);assert.equal(encounters,0);f.encounterGrace=0;f.update(1,0,0);assert.equal(encounters,0);for(let n=0;n<50;n++)f.update(1/60,-1,0);assert.equal(encounters,1);for(let n=0;n<20;n++)f.update(1/60,1,0);assert.equal(encounters,1);
});
test('full assignment persists partner growth, rescue, rival escalation and research across save recovery',()=>{
 const s=fresh();result(s,'renzo');changeRegion(s,'forest');joinPartner(s,'miko',6);result(s,'grunt');assert.ok(s.rescued);result(s,'amari');assert.equal(encounterOptions(s,'amari').level,13);changeRegion(s,'coast');joinPartner(s,'pangnor',9);result(s,'erix');assert.equal(encounterOptions(s,'erix').level,13);assert.ok(submitResearch(s)>0);assert.equal(submitResearch(s),0);
 const map=new Map(),storage={getItem:(k:string)=>map.get(k)??null,setItem:(k:string,v:string)=>map.set(k,v)};writeCampaign(storage,s);s.health.droplet=17;writeCampaign(storage,s);const restored=readCampaign(storage);assert.deepEqual(restored,s);assert.deepEqual(decodeCampaign(JSON.stringify(s)),s);map.set(SAVE_KEY,'broken');assert.equal(readCampaign(storage).amariWins,1);assert.equal(readCampaign(storage).map,'coast');assert.throws(()=>decodeCampaign('{bad'));assert.throws(()=>decodeCampaign('{"version":1}'));assert.throws(()=>decodeCampaign(JSON.stringify(createCampaign())));
 for(let n=0;n<20;n++)result(s,'erix');assert.equal(encounterOptions(s,'erix').level,60);
});
test('drawings with a thin or coloured outline are brought up to the shared black line, and nothing else is touched',()=>{
 for(const id of ['sproutodon','pangnor','uvee','uvee-astral','nimbli'])assert.equal(outlineWidthFor(id),3);
 for(const id of ['pufflet','voltkit','bloomfawn','budzap','glintcub','lavyke'])assert.equal(outlineWidthFor(id),2);
 for(const id of ['umbrelette','miko','flarepaw','droplet','sparail','duskhare','future-design','bonders/erix'])assert.equal(outlineWidthFor(id),0);
 const original={width:512,height:512};assert.equal(outlineCel(original),original);assert.equal(outlineCel(original,outlineWidthFor('miko')),original);
});
test('new habitat and Bonder assets have the runtime dimensions and transparent backgrounds',async()=>{
 for(const name of ['soulwood','prism-coast']){const m=await sharp('v2/assets/hd/world/'+name+'.webp').metadata();assert.equal(m.width,1536);assert.equal(m.height,1024);}
 for(const name of ['sera','obelisk_grunt']){const {data,info}=await sharp('v2/assets/hd/bonders/'+name+'/down/00.webp').ensureAlpha().raw().toBuffer({resolveWithObject:true});assert.equal(info.width,320);assert.equal(info.height,480);assert.equal(data[3],0);assert.ok(data.some((value:number,index:number)=>index%4===3&&value>220));const portrait=await sharp('v2/assets/hd/bonders/'+name+'/portrait.webp').metadata();assert.equal(portrait.width,512);assert.equal(portrait.height,512);}
});
test('a fainted lead goes to the bottom of the team, and the next one leads',async()=>{const {restFainted}=await import('../v2/campaign.js') as any;
 const s:any=createCampaign();selectStarter(s,'droplet');for(const id of ['lunyx','sproutodon','miko'])joinPartner(s,id,10);assert.deepEqual(s.team,['droplet','lunyx','sproutodon','miko']);
 assert.equal(restFainted(s),false);s.health.lunyx=0;assert.equal(restFainted(s),false);assert.deepEqual(s.team,['droplet','sproutodon','miko','lunyx'],'a fainted partner rests at the bottom');
 s.health.droplet=0;assert.equal(restFainted(s),true);assert.equal(s.active,'sproutodon');assert.deepEqual(s.team,['sproutodon','miko','droplet','lunyx']);
 s.health.sproutodon=s.health.miko=0;const team=[...s.team];assert.equal(restFainted(s),false);assert.deepEqual(s.team,team,'nobody awake: nothing moves');
});
test('everyone walks at the height they fight at',async()=>{const {BATTLE_SIZE_GUIDE:G,fieldHeight}=await import('../v2/battle-scale.js') as any;const seen=(id:string)=>fieldHeight(id)*G[id].sourceHeight/512;
 for(const id of Object.keys(G))assert.ok(Math.abs(seen(id)/seen('droplet')-G[id].feet/G.droplet.feet)<1e-6,id);
 assert.ok(seen('voltigra')>34&&seen('voltigra')<40,'nearly as tall as the player (40)');
});
