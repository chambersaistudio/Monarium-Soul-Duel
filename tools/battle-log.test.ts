import './balance-dom.mjs';
import test from 'node:test';import assert from 'node:assert/strict';
import {Duel} from '../v2/duel.js';import {monari,ids} from '../v2/data.js';import {partnerRecord} from '../v2/progression.js';import {duelItems} from '../v2/items.js';import {abilitiesOf} from '../v2/abilities.js';import * as battleLog from '../v2/battle-log.js';const {BattleLog,keep,sendLogs,setLogs,logsEnabled}=battleLog as any;
const shelf=new Map<string,string>();(globalThis as any).localStorage={getItem:(k:string)=>shelf.get(k)??null,setItem:(k:string,v:string)=>void shelf.set(k,v),removeItem:(k:string)=>void shelf.delete(k)};

let seed=11;const R=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;},pick=(list:any)=>list[Math.floor(R()*list.length)];
const acts=['strike','strike','strike','heavy','tech0','tech1','tech2','tech3','guard','step','signature'];
// Somebody mashing every button there is, with any ability, stage and item.
function play(id:string,meddle?:(d:any)=>void){
 const foe=pick(ids),level=5+Math.floor(R()*50),all=(value:any)=>Object.fromEntries(ids.map((i:string)=>[i,value(i)]));
 const d:any=new Duel(id,foe,'trainer',{hint(){},finish(){}} as any,[id,pick(ids)],{random:R,partners:all(()=>({level,bondLevel:1+Math.floor(R()*9)})),abilities:all((i:string)=>pick(abilitiesOf(monari,i)).id),anchors:all(()=>1+Math.floor(R()*3)),enemy:partnerRecord(foe,{},{level,bondLevel:4}),enemyTeam:[{id:foe,level,grown:R()<.4,anchor:1+Math.floor(R()*3)}]} as any);
 const log=d.log=new BattleLog(d,{app:'test'});meddle?.(d);
 for(let t=0;!d.over&&t<120*120;t++){if(t%14===0){const x=R();if(x<.35)d.move(pick(acts));else if(x<.36)d.ascend();else if(x<.37)d.revert();else if(x<.375)d.useItem(pick(duelItems));else if(x<.378)d.relay();}d.update(1/120);}
 assert.equal(d.log,log,id+': the log fell over');return log.close(d.over||'left');
}
test('the second set of sums agrees with every hit, heal, bonus, cost and button in hundreds of duels',()=>{
 for(let round=0;round<8;round++)for(const id of ids){const out=play(id),bad=out.flags.filter((f:any)=>!['huge-hit','very-long'].includes(f.code));assert.deepEqual(bad,[],id+' '+JSON.stringify(bad).slice(0,600));assert.ok(out.events.length>5);assert.ok(JSON.stringify(out).length<90000);}
});
test('a wrong sum, a wrong stat or health that moves by itself is noticed',()=>{
 const codes=(meddle:any)=>{const seen=new Set<string>();for(const id of ids.slice(0,12))for(const f of play(id,meddle).flags)seen.add(f.code);return seen;};
 assert.ok(codes((d:any)=>{const real=d.attackFacts.bind(d);d.attackFacts=(a:any,x:any)=>({...real(a,x),category:'Special'});d.p.stats.specialAttack+=0;const hit=d.log.hit.bind(d.log);d.log.hit=(a:any,b:any,c:any,h:any)=>hit(a,b,c,{...h,raw:h.raw*1.1});}).has('damage-off'));
 assert.ok(codes((d:any)=>{const step=d.stepSimulation.bind(d);d.stepSimulation=(dt:number)=>{step(dt);if(d.p.hp>5)d.p.hp-=1;};}).has('health-moved'));
 const d:any={p:{id:'mu',stats:{...monari.mu.stats,attack:99},stage:1,techniques:[],trait:null,hp:5,max:5},e:{id:'mu',stats:{...monari.mu.stats},stage:1,techniques:[],trait:null,hp:5,max:5},bench:[],enemyBench:[],clock:0};assert.equal(new BattleLog(d).flags[0].code,'stats-off');
});
test('records wait on the device until the server has them, carry no names, and stop when switched off',async()=>{
 shelf.clear();for(let n=0;n<8;n++)keep(play('miko'));const waiting=JSON.parse(shelf.get('monarium:battle-log:queue')!);assert.equal(waiting.length,6);
 assert.equal(await sendLogs('https://x',async()=>({ok:false,status:503})),0);assert.equal(JSON.parse(shelf.get('monarium:battle-log:queue')!).length,6);
 const got:any[]=[];assert.equal(await sendLogs('https://x',async(url:string,o:any)=>{assert.equal(url,'https://x/api/battle-logs');got.push(JSON.parse(o.body));return {ok:true,status:201};}),6);assert.equal(JSON.parse(shelf.get('monarium:battle-log:queue')!).length,0);
 assert.match(got[0].device,/^[0-9a-f-]{36}$/);assert.equal(new Set(got.map(g=>g.device)).size,1);assert.ok(got.every(g=>!('name' in g)&&!('save' in g)));
 setLogs(false);keep(play('miko'));assert.equal(logsEnabled(),false);assert.equal(shelf.get('monarium:battle-log:queue'),undefined);setLogs(true);
});
