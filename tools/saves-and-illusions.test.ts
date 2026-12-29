// @ts-nocheck
import test,{before} from 'node:test';import assert from 'node:assert/strict';import {existsSync} from 'node:fs';
import {createCampaign,migrateCampaign} from '../v2/campaign.js';
import {SLOTS,slotStorage,readSlot,touchSlot,lastSlot,rememberSlot,listSlots,anySave,eraseSlot,copySlot} from '../v2/saves.js';
import {BEATS} from '../v2/story/chapters.js';import {migrateStory,storyFight} from '../v2/story/engine.js';import {CAST} from '../v2/story/cast.js';import {BONDERS} from '../v2/bonders.js';
import {addBoost} from '../v2/abilities.js';import {copiesOf} from '../v2/illusions.js';
Object.assign(globalThis,{Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{addEventListener(){}}});
let Duel;before(async()=>{({Duel}=await import('../v2/duel.js'));});
const box=()=>{const m=new Map<string,string>();return {getItem:(k:string)=>m.has(k)?m.get(k)!:null,setItem:(k:string,v:string)=>{m.set(k,String(v));},removeItem:(k:string)=>{m.delete(k);},m};};
const game=(starter:string)=>{const s:any=createCampaign();s.starter=s.active=starter;s.team=[starter];s.collection=[starter];return migrateCampaign(s);};
test('a save from before slots is simply slot 1, and stays where it was',()=>{
 const b:any=box();b.setItem('monarium:first-rift:2',JSON.stringify(game('droplet')));
 assert.equal(readSlot(b,1)?.starter,'droplet');assert.equal(anySave(b),true);assert.equal(lastSlot(b),1);
});
test('slots never touch each other: play, copy, delete',()=>{
 const b:any=box();for(const [n,id] of [[1,'droplet'],[2,'miko']] as any){slotStorage(b,n).setItem('monarium:first-rift:2',JSON.stringify(game(id)));touchSlot(b,n,60);}rememberSlot(b,2);
 assert.equal(readSlot(b,1)?.starter,'droplet');assert.equal(readSlot(b,2)?.starter,'miko');assert.equal(lastSlot(b),2);assert.equal(listSlots(b).length,SLOTS);
 copySlot(b,2,3,readSlot(b,2));assert.equal(readSlot(b,3)?.starter,'miko');eraseSlot(b,2);assert.equal(readSlot(b,2),null);assert.equal(readSlot(b,3)?.starter,'miko');assert.equal(readSlot(b,1)?.starter,'droplet');
 eraseSlot(b,1);assert.equal(readSlot(b,1),null);assert.equal(anySave(b),true);
});
test('a story saved before Dwayne walked in goes on from the same scene',()=>{
 // Every save, from either older version, still points at the beat it was on.
 for(const [v,later] of [[1,['dwayne','amir']],[2,['amir']],[3,[]]] as [number,string[]][]){const then=BEATS.map((b:any)=>b.id).filter((id:string)=>!later.includes(id));
  then.forEach((id:string,at:number)=>{const mid=migrateStory({v,at,step:1}),fresh=migrateStory({v,at,step:0});assert.equal(BEATS[mid.at].id,id);const waiting=BEATS[BEATS.findIndex((b:any)=>b.id===id)-1]?.id;assert.equal(BEATS[fresh.at].id,later.includes(waiting)?waiting:id);assert.equal(mid.v,3);});
  assert.equal(migrateStory({v,at:then.length,step:0,done:true}).at,BEATS.length);}
 assert.equal(migrateStory({at:4,step:1}).at,4);
});
test('everyone who speaks or challenges you has a portrait and a figure',()=>{
 for(const id of new Set([...Object.values(CAST).map((c:any)=>c.sprite),...Object.values(BONDERS).map((b:any)=>b.sprite)].filter(Boolean)))for(const f of ['portrait.webp','down/00.webp'])assert.ok(existsSync('v2/assets/hd/bonders/'+id+'/'+f),id+' '+f);
});
const fight=()=>new Duel('wispiki','droplet','practice',{hint(){},finish(){}},['wispiki'],{random:()=>.9,practice:{player:{level:50,aura:100,sync:100},enemy:{level:50,aura:100},behavior:'idle'}} as any) as any;
const swing=(d:any,move:string)=>{d.e.act=null;d.e.lock=0;d.p.hp=d.p.max;d.attack(d.e,move);for(let i=0;i<300;i++)d.update(1/120);return d.p.max-d.p.hp;};
test('an illusion takes one whole attack, a Soul Burst finds the real one, and a guard never wastes it',()=>{
 let d=fight();addBoost(d.p,{decoys:2,left:30},'Playful Copies');assert.equal(copiesOf(d.p,0).length,2);
 assert.equal(swing(d,'strike'),0);assert.equal(swing(d,'strike'),0);assert.equal(copiesOf(d.p,0).length,0);assert.ok(swing(d,'strike')>0);
 d=fight();addBoost(d.p,{decoys:1,left:30},'Playful Copies');assert.ok(swing(d,'signature')>0);assert.equal(d.p.boosts[0].decoys,1);
});
test('Playful Illusion shows five copies and one real hit',()=>{
 const d=fight();d.p.burst=100;d.move('signature');let most=0,hits=0,hp=d.e.hp;for(let i=0;i<320;i++){d.update(1/120);most=Math.max(most,d.p.act?copiesOf(d.p,0).length:0);if(d.e.hp<hp){hits++;hp=d.e.hp;}}assert.equal(most,5);assert.equal(hits,1);
});
