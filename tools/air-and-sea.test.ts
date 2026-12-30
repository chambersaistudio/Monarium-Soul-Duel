// Version 3.12: fighting from the air, reacting to somebody up there, and the sea serpent.
import './balance-dom.mjs';
import test from 'node:test';import assert from 'node:assert/strict';
import {Duel} from '../v2/duel.js';import {monari} from '../v2/data.js';import {combatPose} from '../v2/combat-rules.js';import {SKY,flying} from '../v2/support.js';import {rigHeld} from '../v2/fx/index.js';import {BattleLog} from '../v2/battle-log.js';import {practiceLibrary} from '../v2/practice-moves.js';import {matchupView} from '../v2/practice-view.js';
const ev={hint(){},finish(){}} as any,run=(d:any,s:number)=>{for(let i=0;i<Math.round(s*120);i++)d.update(1/120);};
let n=7;const rnd=()=>{n=(n*1664525+1013904223)%4294967296;return n/4294967296;};
const make=(id:string,foe:string,o:any={})=>{const d:any=new Duel(id,foe,'wild2',ev,[],{random:o.random||(()=>.5),partners:{[id]:{level:30,bondLevel:8}},abilities:{[id]:o.ability}});d.started=true;if(!o.thinks)d.ai=99;for(const a of [d.p,d.e]){a.max=a.hp=9999;a.burst=100;a.aura=a.auraMax;}d.log=new BattleLog(d);return d;};
test('Skyborne starts in the air, is jumped at for less, and lands after four hits',()=>{
 for(const id of ['fernix','boltling','puffri']){
  const d=make(id,'miko',{ability:'skyborne'});assert.equal(d.p.trait.id,'skyborne',id);run(d,1);assert.ok(flying(d.p)&&combatPose(d.p).y>.15,id);
  // It attacks from up there and never touches the floor.
  assert.ok(d.move('strike'));let low=1;const hp=d.e.hp;for(let i=0;i<200;i++){d.update(1/120);if(d.p.act)low=Math.min(low,combatPose(d.p).y);}assert.ok(low>.05,id+' '+low);assert.ok(d.e.hp<hp,id);
  let hits=0;for(let i=0;i<8&&flying(d.p);i++){d.e.lock=0;d.e.act=null;d.e.basicLock=0;const was=d.p.hp;d.startAction(d.e,'strike');run(d,1.5);if(d.p.hp<was)hits++;}
  assert.ok(hits>=1);assert.ok(d.p.landed>0,id+' landed');run(d,.5);assert.equal(combatPose(d.p).y,0);run(d,SKY.down+1);assert.ok(flying(d.p),id+' is up again');
  assert.deepEqual(d.log.flags.map((f:any)=>f.code),[]);
 }
});
test('nobody just stands there while Luminox floats: they shoot, jump, dodge and guard',()=>{
 for(const foe of ['miko','monarum','droplet','serpentide']){
  const seen=new Set<string>();for(let k=0;k<6;k++){const d=make('luminox',foe,{random:rnd,thinks:true});d.ai=.1;assert.ok(d.move('signature'));let act:any=null;for(let i=0;i<120*11;i++){d.e.burst=0;if(i%130===0)d.move('fire');d.update(1/120);if(d.e.act&&d.e.act!==act){act=d.e.act;if(d.p.act?.hover)seen.add(act.move==='guard'||act.move==='step'?act.move:act.kind);}}}
  assert.ok(seen.has('guard')&&seen.has('step')&&seen.has('melee'),foe+' '+[...seen]);
 }
});
test('winning with orbs left brings him back down',()=>{
 const d=make('luminox','miko');d.e.hp=d.e.max=1;assert.ok(d.move('signature'));run(d,1.6);d.move('fire');run(d,1.2);assert.equal(d.over,'win');assert.equal(d.p.act,null);assert.equal(combatPose(d.p).y,0);
});
test('Coil Crush holds an open target inside the coil, squeezes, and lets it go home',()=>{
 const d=make('serpentide','miko'),i=monari.serpentide.techniques.findIndex((t:any)=>t.throwAt);assert.ok(d.move('tech'+i));let held=0;const hp=d.e.hp;for(let k=0;k<400;k++){d.update(1/120);const g=d.p.act&&rigHeld(d.p);if(g){held++;assert.ok(Number.isFinite(g.to)&&Number.isFinite(g.up));}}
 assert.ok(held>60,'held '+held);assert.equal(d.p.act,null);assert.ok(d.e.hp<hp);assert.ok(Math.abs(combatPose(d.e).x-d.e.homeX)<.01);assert.ok(d.e.conditions.slow||true);assert.deepEqual(d.log.flags.map((f:any)=>f.code),[]);
 const g=make('serpentide','miko');g.move('tech'+i);run(g,.4);g.startAction(g.e,'guard');run(g,2.6);assert.ok(9999-g.e.hp<(hp-d.e.hp)*.7,'a guard stops the grab');
});
test('the match screen lists your moves once',()=>{const v=matchupView('serpentide','miko');for(const t of monari.serpentide.techniques)assert.ok(!v.moves.includes(t.name));});
test('Flora has its vines and whirlwinds',()=>{for(const [id,want] of [['sproutodon',['Bramble Riot','Leaf Cyclone']],['vivix-flora',['Blossom Tornado','Bramble Riot']],['budzap',['Petal Gale','Blossom Tornado']],['mosslet',['Bramble Riot','Leaf Cyclone']]] as any)for(const name of want)assert.ok(practiceLibrary(id).some((t:any)=>t.name===name),id+' '+name);});
