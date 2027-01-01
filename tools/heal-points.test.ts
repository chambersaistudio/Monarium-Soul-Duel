// The creator, Jan 1: after losing everyone you wake up healed, and the tents heal you, with a green light to show it.
import './balance-dom.mjs';
import test from 'node:test';import assert from 'node:assert/strict';
import {createCampaign,selectStarter} from '../v2/campaign.js';import {Field} from '../v2/field.js';import {REGIONS} from '../v2/regions.js';import {mapOf,walkable} from '../v2/maps/build.js';
const at=(map:string)=>{const s:any=createCampaign();selectStarter(s,'droplet');Object.assign(s,{renzoDone:true,stage:2,map,...mapOf(map).spawn});return new Field(s,{save(){},interact(){},encounter(){},task(){}} as any) as any;};
test('every place outside town that you can camp in has a tent with a heal sign you can walk to',()=>{
 for(const map of ['forest','coast','meadow','ridge','fen']){const f=at(map),heal=f.healAt();assert.ok(heal,map);assert.ok(walkable(map,heal.x,heal.y),map+' can be walked to');
  assert.ok(mapOf(map).objects.some((o:any)=>o.type==='tent'&&!o.order&&Math.hypot(o.x-heal.x,o.y-heal.y)<100),map+' has its tent next to it');}
 assert.ok(at('town').healAt());assert.ok((REGIONS as any).verge.landmarks.rest);
});
test('the sign gets brighter as soon as somebody is hurt',()=>{const f=at('forest');assert.equal(f.hurt,0);f.save.health.droplet=5;assert.equal(f.hurt,1);});
test('nobody wakes up inside Dr. Ellis or a wall',()=>{const c=(REGIONS as any).town.landmarks.camp;assert.ok(walkable('town',c.x+4,c.y+34));});
test('a talk or a menu stops whoever was running, and in a talk they look at the speaker',()=>{
 const f=at('forest');f.moving=true;f.gait='run';f.lastStep=f.lastBuddyStep=f.time;f.idle(.016);assert.equal(f.moving,false);assert.equal(f.gait,'walk');assert.ok(f.time-f.lastBuddyStep>=.09);
 f.moving=true;f.dir='up';const who=f.people()[0];assert.ok(who);f.pos={x:who.x+40,y:who.y};f.speaker=who.id;f.linger(.4);assert.equal(f.moving,false);assert.equal(f.dir,'left');f.pos={x:who.x-40,y:who.y};f.linger(.4);assert.equal(f.dir,'right');
});
test('Taren keeps Mosslet beside him, his story team is his whole team, and Sproutodon is not on it',async()=>{
 const {COMPANY}=await import('../v2/story/company.js') as any,{PILLARS}=await import('../v2/story/cast.js') as any,{BONDERS}=await import('../v2/bonders.js') as any;assert.equal(COMPANY.taren,'mosslet');
 assert.deepEqual(PILLARS.taren.team.map(([m]:any)=>m),BONDERS.taren.team);for(const id of ['sproutodon']){assert.ok(!PILLARS.taren.team.some(([m]:any)=>m===id));assert.ok(!BONDERS.taren.team.includes(id));}assert.equal(PILLARS.taren.team.at(-1)[0],'mosslet');
});
