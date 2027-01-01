import {moveType} from '../v2/move-type.js';
import assert from 'node:assert/strict';
import test,{before} from 'node:test';
import {readFile} from 'node:fs/promises';
import sharp from 'sharp';
import {surveyIds,surveyMonari} from '../v2/survey-species.js';
import {ids,monari} from '../v2/data.js';
import {REGIONS,rollEncounter} from '../v2/regions.js';
import {BONDERS,bonderEncounter,recordBonderWin} from '../v2/bonders.js';
import {createCampaign,selectStarter,joinPartner,migrateCampaign,applyBattleResult,encounterOptions,fieldObjective} from '../v2/campaign.js';
import {attackKind,moveProfile} from '../v2/combat-rules.js';
import {combatClips} from '../v2/cel-format.mjs';
Object.assign(globalThis,{Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{addEventListener(){}}});
let Duel:any,Field:any,canWalk:any,drawLiveProjectile:any,drawLiveActionFX:any;
before(async()=>{({Duel}=await import('../v2/duel.js'));({Field}=await import('../v2/field.js'));({canWalk}=await import('../v2/world-art.js'));({drawLiveProjectile,drawLiveActionFX}=await import('../v2/battle-art.js'));});
const events={hint(){},finish(){}},fresh=()=>{const s=createCampaign();selectStarter(s,'flarepaw');s.renzoDone=true;return s;};
test('ten Codex source names, first stages and elements honor draft entries and the creator’s first-stage correction',async()=>{
 const entries=JSON.parse(await readFile('data/monari-intake/batches/batch_001.json','utf8')).entries;assert.equal(surveyIds.length,10);assert.equal(ids.length,93);assert.equal(new Set(ids).size,93);
 for(const id of surveyIds){const source=entries.find(e=>e.slug===id),m=monari[id];assert.equal(m.name,source.approved_name);assert.equal(source.stage_number,1);assert.deepEqual(m.elements,id==='lavyke'?['Fire']:[source.element_1,source.element_2].filter(Boolean).map((e:string)=>e==='Aether'?'Cosmic':e));assert.equal(m.ability.name,source.ability_name);assert.ok(Object.values(m.stats).every(Number.isFinite));assert.equal(new Set(m.techniques.map(t=>t.id)).size,4);assert.ok(m.techniques.every(t=>t.level<=10&&t.cost>0&&t.cooldown>0));}
 assert.ok(monari.chipcub.stats.defense>monari.budzap.stats.defense);assert.ok(monari.glintcub.stats.speed>monari.lambeau.stats.speed);assert.ok(monari.nimbli.stats.specialAttack>monari.nimbli.stats.attack);
});
test('all ten are catchable in distinct habitats, persist growth and leave the starter choice unchanged',()=>{
 const seen=new Set();for(const map of ['meadow','ridge','fen','moonwell'])for(let i=0;i<3000;i++){const r=rollEncounter(map,()=>i/3000,true);seen.add(r.id);assert.ok(r.level>=REGIONS[map].levels[0]&&r.level<=REGIONS[map].levels[1]);}
 const s=fresh();for(const id of surveyIds){assert.ok(seen.has(id),id+' is missing from wild encounters');assert.ok(joinPartner(s,id,12));s.partners[id].xp=25;}
 assert.equal(s.team.length,4);const migrated=migrateCampaign(s);for(const id of surveyIds){assert.equal(migrated.partners[id].xp,25);assert.equal(migrated.partners[id].level,12);assert.equal(migrated.loadouts[id].length,4);}
 assert.equal(selectStarter(createCampaign(),'chipcub'),false);
});
test('all new paths, spawn points, camps, NPCs and habitats are reachable at 30 and 60 FPS',()=>{
 for(const map of ['meadow','ridge','fen'])for(const fps of [30,60])for(const goal of Object.keys(REGIONS[map].landmarks)){
  const s=fresh();s.map=map;Object.assign(s,REGIONS[map].spawn);let reached='';const field=new Field(s,{save(){},interact(n){reached=n},encounter(){}});field.encounterGrace=Infinity;assert.ok(canWalk(field.pos.x,field.pos.y,map));field.goto(goal);
  for(let n=0;n<fps*20&&!reached;n++)field.update(1/fps,0,0);assert.equal(reached,goal,map+'/'+goal);assert.ok(canWalk(field.pos.x,field.pos.y,map));
 }
 for(const map of ['meadow','ridge','fen']){const s=fresh();s.map=map;assert.equal(fieldObjective(s)[2],'scout');for(const [x,y,w,h]of REGIONS[map].grass)assert.ok(canWalk(x+w/2,y+h/2,map));}
});
test('each bonder grows independently, adds partners at two-win intervals and stays within a four-partner team',()=>{
 const s=fresh();for(const [id,b] of Object.entries(BONDERS) as any){if(b.post){const full=bonderEncounter(s,id);assert.equal(full.team.length,4);recordBonderWin(s,id);assert.ok(bonderEncounter(s,id).level>full.level);continue;}const first=bonderEncounter(s,id);assert.equal(first.team.length,1);recordBonderWin(s,id);const one=bonderEncounter(s,id);assert.equal(one.team.length,1);assert.ok(one.level>first.level);recordBonderWin(s,id);assert.equal(bonderEncounter(s,id).team.length,2);}
 const untouched=bonderEncounter(s,'lea');for(let i=0;i<5;i++)recordBonderWin(s,'iris');assert.deepEqual(bonderEncounter(s,'lea'),untouched);assert.equal(bonderEncounter(s,'iris').team.length,4);assert.equal(bonderEncounter(s,'amari').team.length,2);
 const loaded=migrateCampaign(s);assert.deepEqual(loaded.bonderWins,s.bonderWins);const legacy=migrateCampaign({...fresh(),trainerWins:3,bonderWins:undefined});assert.equal(bonderEncounter(legacy,'sera').wins,3);assert.equal(bonderEncounter(legacy,'niko').wins,0);
});
test('new attacks use collision, per-technique cooldowns and real defensive/support outcomes',()=>{
 for(const id of surveyIds)for(let slot=0;slot<4;slot++){
  const d=new Duel(id,'droplet','practice',events);d.ai=Infinity;d.aura=100;d.p.hp=Math.floor(d.p.max*.5);const beforeHP=d.p.hp,t=monari[id].techniques[slot];if(moveType(monari[id],t)==='stand')d.e.x=d.e.homeX=.46;
  assert.ok(d.move('tech'+slot));assert.equal(d.aura,100-t.cost);assert.equal(d.p.cooldowns.filter(n=>n>0).length,1);assert.equal(d.move('tech'+slot),false);d.queued=null;
  for(let i=0;i<180;i++)d.update(1/60);assert.ok(Number.isFinite(d.e.hp));
  if(t.kind==='support'){assert.ok(d.p.hp>beforeHP);assert.equal(d.e.hp,d.e.max);}else if(t.clip!=='guard')assert.ok(d.e.hp<d.e.max,id+'/'+slot+' did not contact');
 }
});
test('restorative casts can be interrupted, heal once, respect their passive and cannot exceed max HP',()=>{
 const d=new Duel('bloomfawn','miko','practice',events);d.ai=Infinity;d.aura=100;d.p.hp=d.p.max-4;assert.ok(d.move('tech1'));for(let i=0;i<180;i++)d.update(1/60);assert.equal(d.p.hp,d.p.max);
 const n=new Duel('nimbli','miko','practice',events);n.ai=Infinity;n.p.hp=20;n.aura=100;n.move('tech0');n.interrupt(n.p,.3);for(let i=0;i<180;i++)n.update(1/60);assert.equal(n.p.hp,20);
});
test('knockouts advance both teams, clear old projectiles and end only when an entire team is exhausted',()=>{
 const s=fresh();joinPartner(s,'chipcub',12);const roster=[{id:'budzap',level:10,bondLevel:3},{id:'bloomfawn',level:11,bondLevel:3},{id:'glintcub',level:12,bondLevel:3}];const d=new Duel(s.active,'budzap','trainer',events,s.team,{partners:s.partners,enemyTeam:roster});d.ai=Infinity;d.e.hp=0;d.p.hp=0;d.projectiles=[{x:0,y:0,vx:1,vy:0,life:0,distance:0,maxDistance:1,side:'player',actor:d.p,action:{}}];d.stepSimulation(1/120);assert.equal(d.over,'');assert.equal(d.p.id,'chipcub');assert.equal(d.e.id,'bloomfawn');assert.equal(d.enemyBench.length,1);assert.equal(d.projectiles.length,0);assert.equal(d.defeatedEnemies[0].id,'budzap');assert.equal(d.rosterRevision,1);
 d.stop=0;d.e.hp=0;d.stepSimulation(1/120);assert.equal(d.e.id,'glintcub');assert.equal(d.over,'');d.stop=0;d.e.hp=0;d.stepSimulation(1/120);assert.equal(d.over,'win');
 const lost=new Duel('flarepaw','budzap','trainer',events,[],{enemyTeam:roster});lost.p.hp=0;lost.stepSimulation(1/120);assert.equal(lost.over,'lose');
});
test('losses do not escalate a trainer; victories update that trainer and research defeated partners',()=>{
 const s=fresh(),rec=encounterOptions(s,'trainer',{trainerId:'iris'}),d=new Duel(s.active,rec.id,'trainer',events,s.team,{partners:s.partners,enemyTeam:rec.team});d.encounterRecord=rec;d.p.contribution=4;d.defeatedEnemies=[{id:'bloomfawn'}];applyBattleResult(s,d,'lose');assert.equal(s.bonderWins.iris,undefined);applyBattleResult(s,d,'win');assert.equal(s.bonderWins.iris,1);assert.equal(s.bonderWins.niko,undefined);assert.ok(s.seen.includes('bloomfawn'));
});
test('every new combat clip has visible alpha art, complete cels and unique frames on the unchanged anchor canvas',async()=>{
 for(const id of surveyIds)for(const clip of combatClips){const hashes=new Set();for(let i=1;i<=8;i++){const path='v2/assets/hd/'+id+'/'+clip+'/'+String(i).padStart(2,'0')+'.webp';const b=await readFile(path);hashes.add(b.toString('base64'));const {data,info}=await sharp(b).ensureAlpha().raw().toBuffer({resolveWithObject:true});assert.deepEqual([info.width,info.height],[512,512]);assert.equal(data[3],0);assert.ok(data.some((v,n)=>n%4===3&&v>220),path+' is blank');}assert.ok(hashes.size>=4);}
 for(const id of ['iris','niko','lea']){const m=await sharp('v2/assets/hd/bonders/'+id+'/down/00.webp').metadata();assert.deepEqual([m.width,m.height,m.hasAlpha],[320,480,true]);}
});
test('all new projectile and melee presentations produce finite geometry rather than missing VFX',()=>{
 const calls:any[]=[],ctx=new Proxy({globalAlpha:1},{get(target,key){if(key in target)return target[key];if(key==='createRadialGradient'||key==='createLinearGradient')return ()=>({addColorStop(){}});return (...args)=>{for(const n of args)if(typeof n==='number')assert.ok(Number.isFinite(n));calls.push([key,...args]);};},set(t,k,v){t[k]=v;return true;}});
 for(const id of surveyIds){calls.length=0;drawLiveProjectile(ctx,{actor:{id},vx:1,action:{technique:monari[id].techniques[1]}},100,100,20,.5);assert.ok(calls.some(c=>c[0]==='fill'||c[0]==='stroke'),id);calls.length=0;drawLiveActionFX(ctx,{actor:{id},action:{kind:'melee',move:'heavy',dir:1,phase:'attack',t:.6,duration:1,contact:.6,profile:{reach:.145}},x:100,y:200,aimX:400,groundY:200,size:180,span:500,time:.5});assert.ok(calls.some(c=>c[0]==='fill'||c[0]==='stroke'),id+' melee');}
});

test('rival rosters respect their level cap and new Soul Bursts use their declared ranges',()=>{
 const s=fresh();s.amariWins=99;s.erixWins=99;for(const id of ['amari','erix'])assert.ok(bonderEncounter(s,id).team.every(r=>r.level<=60));
 for(const id of surveyIds){const d=new Duel(id,'droplet','practice',events);d.ai=Infinity;d.sync=100;assert.ok(d.move('signature'));for(let n=0;n<240;n++)d.update(1/60);assert.ok(d.e.hp<d.e.max,id+' signature must make contact');}
});
test('a dual type starts with both of its elements and can learn at least five moves of each',async()=>{
 const {moveLibrary}=await import('../v2/loadouts.js');const {monari:all}=await import('../v2/data.js') as any;
 for(const [id,m] of Object.entries(all) as any){if(m.profile.elements.length<2)continue;for(const element of m.profile.elements){assert.ok(m.techniques.some((t:any)=>t.element===element),id+' starts without '+element);assert.ok(moveLibrary(id).filter((t:any)=>t.available&&t.element===element).length>=5,id+' learns too little '+element);}}
});
test('a save that knew Dark Vivix by his first name keeps him, and the old name stays free',async()=>{
 const {migrateCampaign,createCampaign,joinPartner,selectStarter}=await import('../v2/campaign.js') as any;const save=createCampaign();selectStarter(save,'flarepaw');joinPartner(save,'vivix-dark',12);
 const old=JSON.parse(JSON.stringify(save).replaceAll('vivix-dark','vivix-fire'));delete old.ids;const back=migrateCampaign(old);assert.ok(back.collection.includes('vivix-dark'));assert.ok(back.team.includes('vivix-dark'));assert.equal(back.partners['vivix-dark'].level,12);assert.deepEqual(back.loadouts['vivix-dark'],['vivix-dark-0','vivix-dark-1','vivix-dark-2','vivix-dark-3']);assert.equal(JSON.stringify(back).includes('vivix-fire'),false);
});
