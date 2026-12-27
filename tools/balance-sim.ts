// Plays the same simple fighter on both sides, so only the thing under test
// differs. Run: node --import tsx --import ./tools/balance-dom.mjs tools/balance-sim.ts roster|ability|stage|natives
import {Duel} from '../v2/duel.js';import {monari,ids} from '../v2/data.js';import {opponentLoadout} from '../v2/loadouts.js';import {abilitiesOf} from '../v2/abilities.js';import {whyNotAscend,STAGES} from '../v2/stages.js';import {moveType} from '../v2/move-type.js';import {combatPose} from '../v2/combat-rules.js';
let seed=1;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296;};
const ev={hint(){},finish(){}};
type Side={id:string,level:number,ability?:string,anchor?:number,ascend?:boolean,loadout?:string[]};
// The same simple fighter plays both sides, so only the thing under test differs.
export function fight(a:Side,b:Side){
 const d:any=new Duel(a.id,b.id,'wild2',ev as any,[],{partners:{[a.id]:{level:a.level,bondLevel:6}},abilities:{[a.id]:a.ability},anchors:{[a.id]:a.anchor},loadouts:{[a.id]:a.loadout||opponentLoadout(a.id,a.level)},enemy:{level:b.level,bondLevel:6,ability:b.ability,anchor:b.anchor},random:rnd});
 if(b.loadout)d.e.techniques=new Duel(b.id,b.id,'x',ev as any,[],{partners:{[b.id]:{level:b.level}},loadouts:{[b.id]:b.loadout}}).p.techniques;
 d.ai=Infinity;d.started=true;const wait=[rnd()*.4,rnd()*.4];
 for(let n=0;n<120*150&&!d.over;n++){d.update(1/120);d.ai=Infinity;
  for(const [k,me,foe,plan] of [[0,d.p,d.e,a],[1,d.e,d.p,b]] as any){wait[k]-=1/120;if(wait[k]>0||!d.ready(me))continue;wait[k]=.25+rnd()*.35;
   if(me.stage>me.anchor&&me.rhythm<32&&d.revert(me))continue;
   if(plan.ascend!==false&&!whyNotAscend(me)&&me.stage>=me.anchor&&me.aura>60&&rnd()<.5){d.ascend(me);continue;}
   if(foe.act&&foe.act.kind!=='defense'&&rnd()<.3){d.startAction(me,rnd()<.5?'guard':'step');continue;}
   if(me.burst>=100){d.startAction(me,'signature');continue;}
   const ok=me.techniques.map((t:any,i:number)=>[t,i]).filter(([t,i]:any)=>me.cooldowns[i]<=0&&me.aura>=t.cost&&d.worthIt(me,t)&&!(moveType(monari[me.id],t)==='stand'&&foe.act?.kind!=='melee')&&!(moveType(monari[me.id],t)==='guard'));
   if(ok.length&&rnd()<.75)d.startAction(me,'tech'+ok[Math.floor(rnd()*ok.length)][1]);else d.startAction(me,'strike');}}
 return d.p.hp/d.p.max>d.e.hp/d.e.max?1:d.p.hp===d.e.hp?.5:0;}
export function rate(a:Side,b:Side,n=60){let w=0;for(let i=0;i<n/2;i++){w+=fight(a,b);w+=1-fight(b,a);}return Math.round(w/n*100);}
const mode=process.argv[2];
if(mode==='roster')for(const L of [10,30,48]){const r=ids.map(id=>[id,Math.round(ids.filter(o=>o!==id).reduce((s,o)=>s+rate({id,level:L,ascend:false},{id:o,level:L,ascend:false},8),0)/(ids.length-1))]);console.log(L,r.sort((x:any,y:any)=>y[1]-x[1]).map(x=>x.join(' ')).join(', '));}
if(mode==='ability')for(const id of ids){const l=abilitiesOf(monari,id);console.log(id.padEnd(11),l.slice(1).map((a:any)=>a.name+' '+rate({id,level:30,ability:a.id,ascend:false},{id,level:30,ability:l[0].id,ascend:false},160)).join(' | '));}
if(mode==='stage')for(const id of ['miko','lavyke','pufflet','duskhare'])console.log(id,'anchor2 v 1',rate({id,level:30,anchor:2,ascend:false},{id,level:30,anchor:1,ascend:false},200),'ascend v never',rate({id,level:30,ascend:true},{id,level:30,ascend:false},200),'ascend v anchor2',rate({id,level:30,ascend:true},{id,level:30,anchor:2,ascend:false},200),(STAGES as any)[id].length>1?'L45 anchor3 v1 '+rate({id,level:45,anchor:3,ascend:false},{id,level:45,ascend:false},200)+' anchor3 v ascend '+rate({id,level:45,anchor:3,ascend:false},{id,level:45,ascend:true},200):'');
if(mode==='natives')for(const id of ids)console.log(id,'learned kit v natives L48',rate({id,level:48,ascend:false},{id,level:48,ascend:false,loadout:monari[id].techniques.map((t:any)=>t.id)},120));
