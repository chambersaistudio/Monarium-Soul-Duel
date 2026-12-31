import './balance-dom.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
// @ts-ignore
import { createCampaign, selectStarter } from '../v2/campaign.js';
// @ts-ignore
import { BEATS } from '../v2/story/chapters.js';
// @ts-ignore
import { Field } from '../v2/field.js';
// @ts-ignore
import { REGIONS } from '../v2/regions.js';
// @ts-ignore
import { BONDERS } from '../v2/bonders.js';

const events={wild:()=>'flarepaw',interact(){},find(){}};
const at=(map:string,spot:any,story:any={})=>{const s:any=createCampaign();selectStarter(s,'flarepaw');Object.assign(s,{renzoDone:true,stage:2,rescued:true,amariWins:1,erixWins:1,map,x:spot.x,y:spot.y});Object.assign(s.story||={},story);const f:any=new Field(s,events);f.pos={x:spot.x,y:spot.y};f.update(0,0,0);return f;};

test('you can only talk to somebody who is standing there',()=>{
  for(const step of [0,...BEATS.keys(),-1])for(const [map,region] of Object.entries(REGIONS) as any)for(const [name,spot] of Object.entries(region.landmarks) as any){
    const f=at(map,spot,step<0?{at:BEATS.length,done:true}:{at:step}),near=f.near;
    if(near&&!['camp','grunt'].includes(near)&&(Object.hasOwn(BONDERS,near)||region.npcs.some((n:any)=>n[1]===near)))assert.ok(f.people().some((p:any)=>p.spot===near),`${map}: ${near} answers at ${name}, but nobody is there`);
  }
});
test('Erix does not answer at the bridge in Starter Town, and still answers on the coast',()=>{
  assert.equal(at('town',REGIONS.town.landmarks.erix,{at:BEATS.length,done:true}).near,'');
  assert.equal(at('coast',REGIONS.coast.landmarks.erix,{at:BEATS.length,done:true}).near,'erix');
});
