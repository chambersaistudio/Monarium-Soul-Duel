// Two bots against the real opponents: one never stops attacking, one guards and picks its moments.
// N=5 node --import tsx tools/mash-sim.ts
import './balance-dom.mjs';
async function main(){
const {Duel}=await import('../v2/duel.js') as any;const {monari,ids}=await import('../v2/data.js') as any;const {opponentLoadout}=await import('../v2/loadouts.js') as any;
let seed=7;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296;};
const ev={hint(){},finish(){}};
// style: mash = never stops; fair = mixes guard, waits between attacks
function fight(id:string,foe:string,level:number,skill:number,style:string){
 const d:any=new Duel(id,foe,'trainer',ev,[],{partners:{[id]:{level,bondLevel:5}},loadouts:{[id]:opponentLoadout(id,level)},skill,enemy:{level:level+Number(process.env.GAP||0),bondLevel:5}});
 d.random=rnd;d.started=true;let wait=.3,t=0,streak=0,best=0,quiet=0,foeActs=0,last:any=null,dry=0,hits=0,hp=d.e.hp,strk=0,dealt=0,guardT=0;
 for(let n=0;n<120*180&&!d.over;n++){d.update(1/120);t+=1/120;const me=d.p,e=d.e;
  if(e.hp<hp){strk+=hp-e.hp;hits++;quiet=0;}else quiet+=1/120;if(quiet>.8||e.act?.kind&&e.act.move!=='guard'&&e.act!==last){best=Math.max(best,strk);strk=0;}hp=e.hp;
  if(e.act&&e.act!==last){foeActs++;}last=e.act;if(me.aura<18)dry+=1/120;if(e.act?.move==='guard')guardT+=1/120;
  if(d.guardHeld&&!(e.act&&e.act.kind!=='defense'&&!e.act.hit))d.guardHeld=false; // the finger leaves the button when the attack is over
  wait-=1/120;if(wait>0)continue;
  const free=(k:string)=>d.free(me,k)&&d.affords(me,k);
  if(style==='fair'){if(!d.ready(me)&&rnd()<.97)continue;}
  const techs=[0,1,2,3].filter(i=>me.techniques[i]&&['melee','projectile','area'].includes(me.techniques[i].kind||'melee')&&d.worthIt(me,me.techniques[i])&&free('tech'+i));
  let did=false;
  if(me.burst>=100&&free('signature'))did=d.startAction(me,'signature');
  else if(style==='fair'&&e.act&&e.act.kind!=='defense'&&!e.act.hit&&rnd()<.5&&free('guard'))d.guardHeld=did=d.startAction(me,'guard');
  else if(techs.length)did=d.startAction(me,'tech'+techs[Math.floor(rnd()*techs.length)]);
  else if(free('strike'))did=d.startAction(me,'strike');
  else if(free('heavy'))did=d.startAction(me,'heavy');
  if(did)wait=style==='mash'?.05+rnd()*.08:.35+rnd()*.35;}
 best=Math.max(best,strk);
 return {win:d.over==='win'||d.e.hp<=0?1:d.p.hp<=0?0:d.p.hp/d.p.max>d.e.hp/d.e.max?1:0,t,left:d.p.hp/d.p.max,best:best/d.e.max,acts:foeActs/t*10,dry:dry/t,guardT:guardT/t,hits};
}
const list=(process.env.IDS||'miko,flarepaw,droplet,sproutodon,umbrelette,uvee,voltkit,duskhare,spinlet,corali').split(',');
const N=+(process.env.N||6);
const out:any={};
for(const style of ['mash','fair'])for(const skill of [1,2,3]){const r:any[]=[];for(const level of (process.env.LEVELS||'15,40').split(',').map(Number))for(const id of list)for(let i=0;i<N;i++)r.push({id,...fight(id,list[Math.floor(rnd()*list.length)],level,skill,style)});
 const m=(k:string,f=r)=>f.reduce((s,x)=>s+x[k],0)/f.length;out[style+skill]=m;const mk=r.filter(x=>x.id==='miko');
 console.log(style,'skill'+skill,'win',String(Math.round(m('win')*100)).padStart(3)+'%','time',m('t').toFixed(0)+'s','hp',String(Math.round(m('left')*100)).padStart(2)+'%','run',Math.round(m('best')*100)+'%','dry',Math.round(m('dry')*100)+'%','guard',Math.round(m('guardT')*100)+'%','miko',Math.round(m('win',mk)*100)+'%');}
}
main();
