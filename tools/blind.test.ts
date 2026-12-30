import './balance-dom.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {Duel} from '../v2/duel.js';
import {BLIND,dazzle,flashOf,glare,blindness} from '../v2/blind.js';
import {counts,summarize} from '../server/src/routes/battleLogs.js';
const quiet={hint(){},finish(){}};
const duel=(p:string,random=()=>.5)=>{const d:any=new Duel(p,'miko','practice',quiet as any,[],{random});d.ai=Infinity;d.started=true;return d;};
const run=(d:any,s:number)=>{for(let i=0;i<s*120;i++){d.ai=Infinity;d.update(1/120);}};
const light=(power:number,more={})=>({technique:{id:'x',element:'Light',category:'Special',power,...more}});
test('only bright attacks dazzle, big flashes can blind, and eyes get a rest afterwards',()=>{
 assert.deepEqual(flashOf(light(20)),[0,.15]);assert.equal(flashOf(light(20,{category:'Physical'})),null);assert.equal(flashOf(light(0,{category:'Status'})),null);assert.equal(flashOf({technique:{element:'Fire',category:'Special',power:20}}),null);assert.ok(flashOf({move:'signature',element:'light'}));
 const d=duel('uvee');assert.equal(dazzle(d.e,light(20),()=>.9),'');const big=light(26,{id:'library-light-8'});assert.equal(dazzle(d.e,big,()=>.1),'BLINDED');assert.equal(blindness(d.e),2);assert.equal(dazzle(d.e,{...big,flashed:false},()=>.1),'','not twice');
 run(d,BLIND[2].time+.1);assert.equal(blindness(d.e),0);assert.equal(dazzle(d.e,{...big,flashed:false},()=>.1),'','eyes are resting');run(d,BLIND.rest);assert.equal(dazzle(d.e,{...big,flashed:false},()=>.5),'DAZZLED');
});
test('a blinded attacker really aims beside the target, and can still hit when it aims well',()=>{
 for(const move of ['strike','cast']){
  const off=duel('uvee',()=>0);off.p.conditions.blind={left:4,full:4,level:2};assert.ok(off.move(move)||move==='cast'&&off.startAction(off.p,'cast'));run(off,3);assert.equal(off.e.hp,off.e.max,move+' goes past');
  const on=duel('uvee',()=>.99);on.p.conditions.blind={left:4,full:4,level:2};on.startAction(on.p,move);run(on,3);assert.ok(on.e.hp<on.e.max,move+' lands');}
 const m=duel('miko',()=>0);m.p.conditions.blind={left:4,full:4,level:1};m.move('strike');run(m,3);assert.equal(m.e.hp,m.e.max,'stops short');
});
test('the haze comes and goes smoothly and never flickers',()=>{
 for(const level of [1,2] as const){const full=BLIND[level].time;let last=0,turns=0,up=true;for(let t=0;t<=full;t+=1/60){const {k}=glare({conditions:{blind:{left:full-t,full,level}}});if(k<last-1e-9&&up){up=false;turns++;}else if(k>last+1e-9&&!up){up=true;turns++;}last=k;}assert.equal(turns,1);}
});
test('practice against somebody who stands still stays out of the balance numbers',()=>{
 const t=(use:number)=>({use,hit:use,guard:0,perfect:0,miss:0,dodge:0,crit:0,counter:0,dmg:use*20,want:use*20});
 const row=(more:any)=>({id:'12345678',app:'x',device:'d',kind:'practice',result:'win',seconds:20,mine:'miko',foe:'uvee',tally:{'0:miko:1:strike':t(5)},flags:[],crit:[0,0],sides:[],...more}) as any;
 assert.equal(counts(row({})),false,'older record, the rival never attacked');assert.equal(counts(row({tally:{'0:miko:1:strike':t(5),'1:uvee:1:strike':t(2)}})),true);assert.equal(counts(row({rival:'idle',tally:{'1:uvee:1:strike':t(2)}})),false);assert.equal(counts(row({rival:'normal',helped:true})),false);assert.equal(counts(row({rival:'normal'})),true);assert.equal(counts(row({kind:'wild'})),true);
 const sum=summarize([row({rival:'idle'}),row({rival:'normal'}),row({kind:'wild'})],7);assert.equal(sum.standingStill,1);assert.equal(sum.moves['player miko s1 strike'].use,10);assert.deepEqual(sum.fighters.miko,{played:1,won:1,lost:0});
});
