import test from 'node:test';
import assert from 'node:assert/strict';
import './balance-dom.mjs';
import {readFileSync} from 'node:fs';
import {Duel as D} from '../v2/duel.js';import {GATHER,whyNotGather} from '../v2/gather.js';
const Duel=D as any;
const make=(id='droplet',foe='flarepaw',on=true)=>{const d:any=new Duel(id,foe,'wild',{hint(){},finish(){}},[],{partners:{[id]:{level:30,bondLevel:3}},enemy:{level:30,bondLevel:3}});d.gathers=on;d.ai=Infinity;return d;};
const run=(d:any,s:number)=>{for(let i=0;i<s*120;i++)d.update(1/120);};

test('holding draws Aura in, slowly at first, and stops at 80%',()=>{
 const d=make();d.p.aura=0;assert.ok(d.gather(true));run(d,GATHER.windup);const early=d.p.aura;run(d,2);const sure=d.p.aura-early;
 assert.ok(early<d.p.auraMax*.04,'nothing much in the wind-up');assert.ok(sure>d.p.auraMax*.2&&sure<d.p.auraMax*.36);
 run(d,8);assert.ok(!d.p.gather);assert.ok(d.p.gatherRest>=0);});
test('big and small bars take the same time',()=>{
 const time=(id:string)=>{const d=make(id);d.p.aura=0;d.p.stats={...d.p.stats};d.gather(true);let t=0;while(d.p.gather&&t<20){d.update(1/120);t+=1/120;}return t;};
 const a=time('sproutodon'),b=time('bloomfawn');assert.ok(Math.abs(a-b)<.5,a+' '+b);assert.ok(a>4&&a<8,String(a));});
test('nothing else can be done meanwhile, and a hit stops it and hurts more',()=>{
 const hit=(charging:boolean)=>{const d=make();d.random=()=>.5;d.p.aura=0;if(charging)d.gather(true);run(d,.5);if(charging)for(const m of ['guard','step','strike','tech0'])assert.ok(!d.move(m),m);assert.ok(!charging||!d.ascend());const was=d.p.hp;d.startAction(d.e,'strike');for(let i=0;i<240&&d.p.hp===was;i++)d.update(1/120);return [was-d.p.hp,d];};
 const [plain]=hit(false) as any,[more,d]=hit(true) as any;assert.ok(more>plain,more+' '+plain);assert.ok(!d.p.gather);assert.ok(d.p.gatherRest>1);assert.match(whyNotGather(d.p),/again in/);});
test('never in the air, never for players, never online',()=>{
 const d=make();d.p.aura=0;d.p.aloft={left:3,time:0,height:.3};assert.ok(!d.gather(true));
 assert.ok(!make('droplet','flarepaw',false).gather(true));
 const main=readFileSync('v2/main.js','utf8');assert.match(main,/duel\.gathers=mayGather\(\)&&kind!=="online"/);assert.match(main,/mayGather = \(\) => isAdmin\(\)/);});
test('Soul Sync and the Special are not filled by it',()=>{const d=make();d.p.aura=0;d.p.burst=10;d.started=true;d.gather(true);run(d,3);assert.equal(d.p.burst,10);});
