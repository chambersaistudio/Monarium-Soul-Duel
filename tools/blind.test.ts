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
test('every screen shows the same chances the duel uses, and sunlight raises them',async()=>{
 const {givesOf,givesText,conditionGuide}=await import('../v2/gives.js'),{moveChips}=await import('../v2/chips.js');
 const field=light(26,{id:'library-light-8'});assert.match(givesText(field.technique),/30% chance to Blind for 2.5s, 45% to Dazzle for 5s. In sunlight 40% and 55%/);assert.match(moveChips(field.technique as any),/30% Blind.*45% Dazzle/);
 assert.deepEqual(givesOf({effect:{condition:'burn',duration:2.5}}).map((g:any)=>[g.id,g.chance,g.time]),[['burn',1,2.5]]);assert.deepEqual(givesOf({power:20,element:'Fire',category:'Special'}),[]);assert.equal(givesOf({burst:true,element:'Light'}).length,2);assert.equal(conditionGuide().length,11);assert.ok(conditionGuide().every((c:any)=>c.means.length>12));
 const d=duel('uvee'),roll=()=>.2;assert.equal(dazzle(d.e,light(20),roll),'');assert.equal(dazzle(d.e,light(20),roll,true),'DAZZLED');assert.equal(d.e.conditions.blind.left,BLIND[1].time+1);
 const real=duel('uvee',roll);real.setSky('sun',real.p);assert.equal(real.skyType,'sun');
});
test('Flarepaw never strikes with both paws, and Tidelash cuts instead of kicking',async()=>{
 const {trackFor}=await import('../v2/choreo.js'),{practiceLibrary}=await import('../v2/practice-moves.js');
 for(const [id,base,never] of [['flarepaw','flarepaw',/c6/],['tidelash','tidelet',/b2|kick/]] as any)for(const act of [...['heavy','signature'].map(move=>({move})),...[1,2,3].map(n=>({move:'strike',n})),...practiceLibrary(base).map((t:any)=>({move:'cast',technique:t,kind:t.kind}))] as any[])assert.doesNotMatch(trackFor(id,act,act.n)||'',never,id+' '+(act.technique?.name||act.move));
 const blades=practiceLibrary('tidelet').find((t:any)=>t.id==='tidelet-twin-tide-blades');assert.match(trackFor('tidelash',{move:'cast',technique:blades,kind:'melee'}),/tide.*tide.*tide.*tide/,'a lesson keeps its own staging on the grown body');
});
test('a beam always points at the target, from its first moment, whichever side fires',async()=>{
 const {rayTip}=await import('../v2/orbs.js');
 for(const side of [1,-1])for(const [body,aim] of [[.3,.7],[.45,.55]])for(let d=0;d<=.5;d+=.02){const from=side>0?body:1-body,to=side>0?aim:1-aim,x=from+side*.1,reach=Math.abs(to-x),at={x:from*800+side*90,y:100};
  const tip=rayTip({x:x+side*d,y:.3,vx:side*1.05,vy:0,distance:d,reach},at,side,200,{screenX:(n:number)=>n*800,screenY:(n:number)=>300-n*100});assert.ok(side*(tip.x-at.x)>0,`side ${side} at ${d}`);}
});
test('the shield stones stay out exactly as long as the shield',async()=>{
 const {practiceLibrary}=await import('../v2/practice-moves.js');const t=practiceLibrary('luminox').find((x:any)=>x.name==='Sixfold Shield');assert.ok(t.boost.stones&&t.boost.left===7);const ray=practiceLibrary('luminox').find((x:any)=>x.name==='Crystal Ray');assert.ok(ray.projectileSpeed>2);
});
test('Flarepaw changes paw with every strike',async()=>{
 const {trackFor}=await import('../v2/choreo.js'),{practiceLibrary}=await import('../v2/practice-moves.js');
 const acts:any[]=[...['heavy','signature'].map(move=>({move})),...[1,2,3].map(n=>({move:'strike',n})),...practiceLibrary('flarepaw').map((t:any)=>({move:'cast',technique:t,kind:t.kind}))];
 for(const act of acts){const hits=(trackFor('flarepaw',act,act.n)||'').split('|')[3]?.trim().split(' ').filter((h:string)=>/palm/.test(h)).map((h:string)=>h.startsWith('c3'))||[];hits.forEach((near:boolean,i:number)=>i&&assert.notEqual(near,hits[i-1],(act.technique?.name||act.move)+' uses one paw twice'));}
});
