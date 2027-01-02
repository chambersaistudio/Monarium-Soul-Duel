// How far does tapping the cheap little shot get you against the real opponents?
// node --import tsx tools/quick-sim.ts   ·  SHOTS/REST/COST try other rules, N duels per Monari and level
import './balance-dom.mjs';
async function main(){
const {Duel}=await import('../v2/duel.js') as any;const {UNIVERSAL_MOVES}=await import('../v2/move-library.js') as any;const {opponentLoadout}=await import('../v2/loadouts.js') as any;const {COMBAT}=await import('../v2/combat-rules.js') as any;
let seed=7;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296;};const ev={hint(){},finish(){}},far=process.env.FAR==='1';
const shots=+(process.env.SHOTS||COMBAT.quick.shots),rest=+(process.env.REST||COMBAT.quick.rest),cost=+(process.env.COST||0);
function fight(id:string,foe:string,level:number,skill:number,style:string){
 const d:any=new Duel(id,foe,'trainer',ev,[],{partners:{[id]:{level,bondLevel:5}},loadouts:{[id]:opponentLoadout(id,level)},skill,enemy:{level,bondLevel:5}});
 const own=UNIVERSAL_MOVES.find((t:any)=>t.quick&&t.element===(d.p.element||''))||UNIVERSAL_MOVES.find((t:any)=>t.quick&&t.element==='Neutral');const bolt={...own,...(cost?{cost}:{})};
 if(style!=='fair'){d.p.techniques=[bolt,...d.p.techniques.slice(1)];d.p.cooldowns=[0,0,0,0];}
 d.random=rnd;d.started=true;let wait=.3,t=0,fired=0,run=0,from=0;
 for(let n=0;n<120*180&&!d.over;n++){d.update(1/120);t+=1/120;const me=d.p;wait-=1/120;if(d.guardHeld&&!(d.e.act&&d.e.act.kind!=='defense'&&!d.e.act.hit))d.guardHeld=false;if(wait>0)continue;
  const free=(k:string)=>d.free(me,k)&&d.affords(me,k);if(!d.ready(me))continue;let did=false;
  // SHOTS=99 plays the old rule: no rest at all.
  if(shots===99){me.quickShots=0;}
  if(style!=='fair'&&free('tech0')&&me.cooldowns[0]<=0){did=d.startAction(me,'tech0');if(did){fired++;run++;if(shots!==99&&(shots!==COMBAT.quick.shots||rest!==COMBAT.quick.rest)){me.quickShots=0;if(run>=shots){run=0;me.cooldowns[0]=rest;}}}}
  else if(style==='tap'){if(me.burst>=100&&free('signature'))did=d.startAction(me,'signature');else if(me.cooldowns[0]>1.2&&free('strike'))did=d.startAction(me,'strike');}
  else{const techs=[0,1,2,3].filter(i=>!(style==='mix'&&i===0)&&me.techniques[i]&&d.worthIt(me,me.techniques[i])&&free('tech'+i));if(me.burst>=100&&free('signature'))did=d.startAction(me,'signature');else if(d.e.act&&d.e.act.kind!=='defense'&&!d.e.act.hit&&rnd()<.5&&free('guard'))d.guardHeld=did=d.startAction(me,'guard');else if(techs.length)did=d.startAction(me,'tech'+techs[Math.floor(rnd()*techs.length)]);else if(free('strike'))did=d.startAction(me,'strike');}
  if(did)wait=style==='fair'?.3+rnd()*.3:.06+rnd()*.08;}
 return {win:d.p.hp<=0?0:d.e.hp<=0?1:d.p.hp/d.p.max>d.e.hp/d.e.max?1:0,t,left:d.p.hp/d.p.max,fired:fired/t*10};}
const list='miko,flarepaw,droplet,sproutodon,umbrelette,uvee,voltkit,duskhare,spinlet,corali,pufflet,chipcub'.split(','),N=+(process.env.N||5);
for(const style of ['tap','fair'])for(const skill of [1,2,3]){const r:any[]=[];for(const level of [12,24])for(const id of list)for(let i=0;i<N;i++)r.push(fight(id,list[Math.floor(rnd()*list.length)],level,skill,style));const m=(k:string)=>r.reduce((s,x)=>s+x[k],0)/r.length;
 console.log(style.padEnd(5),'skill',skill,'wins',String(Math.round(m('win')*100)).padStart(3)+'%','time',m('t').toFixed(0)+'s','HP left',String(Math.round(m('left')*100)).padStart(3)+'%','shots per 10 s',m('fired').toFixed(1));}
}
main();
