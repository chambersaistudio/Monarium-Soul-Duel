// Version 3.33: Nebul's shadows can be swatted, Behind You really comes from behind, Transparent
// lets Physical attacks through, and a black breath is one river.
import './balance-dom.mjs';
import test from 'node:test';import assert from 'node:assert/strict';
import {Duel} from '../v2/duel.js';import {moveLibrary} from '../v2/loadouts.js';import {combatPose} from '../v2/combat-rules.js';import {SWAT,nextShadow} from '../v2/swat.js';import {hellFlow} from '../v2/fx/hellfire.js';
const ev:any={hint(){},finish(){}};
const make=(id:string,foe:string,first:string,more:any={})=>{const t=moveLibrary(id).find((t:any)=>t.id===first) as any;assert.ok(t,first);const d:any=new Duel(id,foe,'wild',ev,[],{random:()=>.5,partners:{[id]:{level:100,bondLevel:9}},enemy:{level:100,bondLevel:9},...more});d.ai=Infinity;d.started=true;d.p.techniques=[t,...d.p.techniques.slice(1)];d.p.max=d.p.hp=d.e.max=d.e.hp=1e4;d.p.aura=200;return d;};
const ticks=(d:any,s:number,each:()=>void=()=>{})=>{for(let i=0;i<Math.round(s*120);i++){if(d.ai!==0)d.ai=Infinity;d.update(1/120);each();}};
test('every shadow that is swatted in time does nothing, and Nebul pays for it',()=>{
 const open=make('nebul','droplet','nebul-four-of-me');open.move('tech0');ticks(open,3);const whole=1e4-open.e.hp;assert.ok(whole>0);
 const d=make('nebul','droplet','nebul-four-of-me');d.move('tech0');let n=0;ticks(d,3,()=>{const next=nextShadow(d.p.act);if(next&&next.wait<.15&&d.startAction(d.e,'strike'))n++;});
 assert.equal(n,4);assert.equal(d.e.hp,1e4,'not a scratch');assert.equal(d.p.hp,1e4-4*Math.round(1e4*SWAT.cost));assert.ok(d.p.open>0||!d.p.act);
 const half=make('nebul','droplet','nebul-four-of-me');half.move('tech0');ticks(half,3,()=>{const next=nextShadow(half.p.act);if(next&&next.n<2&&next.wait<.15)half.startAction(half.e,'strike');});
 assert.ok(half.e.hp<1e4&&1e4-half.e.hp<whole*.7);
});
test('too early is a swing at nothing, and mashing is no answer',()=>{
 const d=make('nebul','droplet','nebul-four-of-me');d.move('tech0');let once=false;ticks(d,.9,()=>{const next=nextShadow(d.p.act);if(!once&&next&&next.wait<.48&&next.wait>.34)once=d.startAction(d.e,'strike');});
 assert.ok(once);assert.ok(d.e.hp<1e4,'that one lands');assert.equal(d.p.hp,1e4);assert.ok(Math.abs(combatPose(d.e).x-d.e.homeX)<.06,'and nobody ran off');
 const m=make('nebul','droplet','nebul-four-of-me');m.move('tech0');ticks(m,3,()=>{m.startAction(m.e,'strike');});assert.ok(m.e.hp<1e4,'mashing still gets hit');
});
test('the opponent can swat too, the clever one more often',()=>{
 const swats=(skill:number)=>{let n=0,seed=7;for(let i=0;i<14;i++){const d=make('nebul','droplet','nebul-four-of-me',{random:()=>(seed=(seed*16807)%2147483647)/2147483647});d.skill=skill;d.e.aura=0;d.e.burst=0;d.move('tech0');for(let k=0;k<300&&(d.p.act||!k);k++){if(d.ai>1)d.ai=1;d.update(1/120);}if(d.p.hp<1e4)n++;}return n;};
 assert.ok(swats(3)>swats(0),`${swats(3)} against ${swats(0)}`);
});
test('Behind You leaves, can’t be touched, and hits from the other side',()=>{
 const d=make('nebul','droplet','nebul-behind-you'),home=d.p.homeX;assert.ok(d.move('tech0'));let behind=false,facing=0,at=0;
 ticks(d,2,()=>{const x=combatPose(d.p).x;if(x>combatPose(d.e).x+.05)behind=true;if(d.e.hp<1e4&&!facing){facing=d.p.act.dir;at=x;}});
 assert.ok(behind);assert.equal(facing,-1,'it looks back toward its own side');assert.ok(at>d.e.homeX);assert.ok(Math.abs(combatPose(d.p).x-home)<.001&&!d.p.act,'and it is home again');
 const s=make('nebul','droplet','nebul-behind-you');s.move('tech0');ticks(s,.25);s.startAction(s.e,'heavy');ticks(s,.25);assert.equal(s.p.hp,1e4);
 const g=make('nebul','droplet','nebul-behind-you');g.startAction(g.e,'guard');g.move('tech0');ticks(g,.5);assert.ok(1e4-g.e.hp<300);
});
test('Behind You stays on the opponent’s side: whoever ran forward isn’t there any more',()=>{
 const d=make('nebul','droplet','nebul-behind-you'),home=d.e.homeX;assert.ok(d.move('tech0'));let most=0,least=9,word='';
 ticks(d,2,()=>{const a=d.p.act;if(a?.phase==='approach'&&a.approachTime<.2&&!d.e.act)d.startAction(d.e,'strike');if(a?.phase==='attack'&&a.contactIndex===0){most=Math.max(most,a.positionX);least=Math.min(least,combatPose(d.e).x);}word+=d.pop.filter((p:any)=>p.text==='MISS').length?'m':'';});
 assert.ok(least<home-.1,'the opponent had run forward: '+least);assert.ok(Math.abs(most-home-.17)<.02,'it still comes out behind the place of the opponent: '+most);assert.equal(d.e.hp,1e4,'and hits nothing');assert.ok(word);
});
test('Transparent: Physical goes through, Special hurts more, and it stays while he fights',()=>{
 const t=moveLibrary('nebul').find((t:any)=>t.id==='nebul-transparent') as any;assert.equal(t.boost.left,8);
 const run=(ghost:boolean,foe:string,category:string)=>{const d=make('nebul',foe,'nebul-transparent');const own=moveLibrary(foe).find((m:any)=>m.category===category&&m.power>0&&m.kind==='projectile'&&!m.needs&&m.level<=60) as any;assert.ok(own,category);d.e.techniques=[own,...d.e.techniques.slice(1)];d.e.aura=200;if(ghost){assert.ok(d.move('tech0'));ticks(d,1.6);assert.ok(d.p.boosts.some((b:any)=>b.ghost));}d.startAction(d.e,'tech0');ticks(d,1.8);return 1e4-d.p.hp;};
 assert.ok(run(false,'droplet','Physical')>0);assert.equal(run(true,'droplet','Physical'),0);const plain=run(false,'prismaris','Special'),open=run(true,'prismaris','Special');assert.ok(open>plain*1.1,`${plain} then ${open}`);
 const d=make('nebul','droplet','nebul-transparent');d.move('tech0');ticks(d,1.6);d.startAction(d.p,'strike');ticks(d,.9);assert.ok(d.p.boosts.some((b:any)=>b.ghost),'still smoke after a punch');assert.ok(d.e.hp<1e4,'and the punch landed');
 const e=make('nebul','droplet','nebul-transparent');e.move('tech0');ticks(e,9.5);assert.ok(!e.p.boosts.some((b:any)=>b.ghost),'and it runs out');
});
test('a black breath is one river: it only ever grows, holds, and then lets go of the mouth',()=>{
 let s:any=null;const seen:number[]=[];for(const shots of [[.1],[.4,.1],[.8,.5,.2],[.9,.5],[.5]]){s=hellFlow(s,{shots,more:true,dt:.05});seen.push(s.head);}
 assert.deepEqual([...seen].sort((a,b)=>a-b),seen);assert.equal(s.tail,0);for(let i=0;i<12;i++)s=hellFlow(s,{shots:[],more:false,dt:.05});assert.ok(s.over);
});
