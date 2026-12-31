import assert from 'node:assert/strict';
import test,{before} from 'node:test';
import {battleVisualScale,battleGroundY,BATTLE_SIZE_GUIDE} from '../v2/battle-scale.js';
import {animationPhases,animationFramePrompt,prepareAnimationFrame,animationSources,animationMoves} from '../v2/admin/animation-plan.js';
import {runFrameBatch} from '../v2/admin/batch-queue.js';
Object.assign(globalThis,{Image:class{},Audio:class{play(){return Promise.resolve();}pause(){}},document:{addEventListener(){}}});
let Duel:any,monari:any,basicRecoveryFor:any;
before(async()=>{({Duel}=await import('../v2/duel.js'));({monari}=await import('../v2/data.js'));({basicRecoveryFor}=await import('../v2/combat-rules.js'));});
const events={hint(){},finish(){}};
const advance=(d:any,s:number)=>{for(let n=0;n<s*120;n++)d.update(1/120);};
test('Uvee and Nimbli exhaust three basics into at least five seconds of basic-only recovery, including after interruption',()=>{
 for(const id of ['uvee','nimbli'])for(const side of ['p','e']){
 const d=new Duel(side==='p'?id:'droplet',side==='e'?id:'droplet','practice',events,[],{random:()=>.5});d.ai=Infinity;d.p.hp=d.p.max=d.e.hp=d.e.max=10000;const a=d[side];
 for(let n=0;n<3;n++){assert.ok(d.startAction(a,'strike'));while(a.act)d.update(1/120);}
 assert.ok(a.basicLock>=5-1/120);advance(d,4.7);assert.equal(d.startAction(a,'strike'),false);assert.equal(d.startAction(a,'guard'),true);advance(d,2);assert.ok(d.startAction(a,'strike'));
 a.act=null;a.basicCount=2;a.basicLock=0;assert.ok(d.startAction(a,'strike'));d.interrupt(a,.1);assert.ok(a.basicLock>=5);
 }
 for(const id of ['uvee','nimbli']){assert.equal(basicRecoveryFor(id,.88),5);assert.ok(basicRecoveryFor(id,1.12)>=5);}
});
test('visual scale stands Droplet level with Sproutodon and Duskhare at a 3.5-to-2.8-foot ratio with per-species stable anchors',()=>{
 const h=(id:string)=>BATTLE_SIZE_GUIDE[id].sourceHeight*battleVisualScale(id);
 assert.ok(Math.abs(h('droplet')-h('sproutodon'))<1e-9);
 assert.ok(Math.abs(h('duskhare')/h('droplet')-3.5/2.8)<1e-10);assert.ok(battleVisualScale('duskhare')>1.3);
 for(const id of [...Object.keys(monari),'uvee-astral'])assert.ok(Number.isFinite(battleVisualScale(id))&&battleVisualScale(id)>.55&&battleVisualScale(id)<(id==='lunaire'?2.6:1.8),id);
});
test('Lavyke starts with a four-legged Flame Rush that burns like the special attacker he is, and that approaches and lands one real melee damage budget',()=>{
 const rush=monari.lavyke.techniques[0];assert.equal(rush.name,'Flame Rush');assert.equal(rush.kind,'melee');assert.equal(rush.category,'Special');assert.equal(rush.motion,'rush');assert.equal(rush.clip,'heavy');
 const d=new Duel('lavyke','droplet','practice',events,[],{random:()=>.5,practice:{behavior:'idle',player:{infiniteAura:true},enemy:{infiniteHP:false,stats:{hp:1000}}}});assert.ok(d.move('tech0'));advance(d,2.2);assert.ok(d.e.hp<d.e.max);assert.ok(d.e.max-d.e.hp<50);assert.equal(d.p.act,null);
 assert.equal(animationMoves('lavyke').find(t=>t.id===rush.id)?.animationClip,'tech-0');
});
test('animation requests describe distinct phases and retain individual frame identities and previous-frame continuity',async()=>{
 const phases=animationPhases('rush');assert.equal(phases.length,8);assert.match(phases[1],/all fours/);assert.equal(new Set(phases).size,8);
 const r:any={items:phases.map((phase,i)=>({frame:i+1,status:'queued',source:'source-'+(i+1),use:true,body:{frame:i+1,mode:'animation',requestId:'id-'+i,prompt:animationFramePrompt({name:'Flame Rush',motion:'rush',prompt:'A fast shoulder-led tackle',phase,frame:i+1})}}))};
 let calls=0;await runFrameBatch(r,{persist:async()=>{},wait:async()=>{},prepare:prepareAnimationFrame,request:async(_path:any,o:any)=>{calls++;const b=o.body;assert.equal(b.mode,'animation');assert.ok(b.prompt.length<=1200);if(b.frame===1)assert.ok(!b.reference);else assert.deepEqual(b.reference,{frame:b.frame-1,source:'proposal-'+(b.frame-1)});return {id:b.requestId,status:'ready',proposal:'proposal-'+b.frame};}});
 assert.equal(calls,8);assert.deepEqual(animationSources(r),Array.from({length:8},(_,i)=>'proposal-'+(i+1)));r.items[3].use=false;assert.equal(animationSources(r)[3],'source-4');
});

test('battle floor sits below the old raised line with deck clearance in both orientations',()=>{
 for(const [w,h,cap] of [[390,844,540],[709,1253,714],[844,390,298],[1536,709,510]]){
  const ground=battleGroundY(w,h,cap+12);
  assert.ok(ground>(cap+12)*(w<h?.86:.90));
  assert.ok(ground<=cap);
  assert.ok(ground<=h*(w<h?.72:.80));
 }
 assert.equal(battleGroundY(390,844,700),battleGroundY(390,844,750));
 assert.equal(battleGroundY(844,390,340),battleGroundY(844,390,370));
});

test('central meter placement lowers the floor without changing the actor-scale area',()=>{
 for(const [w,h,deck,meter] of [[390,844,540,548],[844,390,230,260]]){
  const oldGround=Math.min(h*(w<h?.68:.76),deck-12);
  assert.ok(battleGroundY(w,h,meter+12)>=oldGround+20);
 }
});
