// The creator's rule (Dec 30): press the button and the attack launches. No thinking first.
import './balance-dom.mjs';
import test from 'node:test';import assert from 'node:assert/strict';
const load=async()=>{const {Duel}=await import('../v2/duel.js') as any,{ids}=await import('../v2/data.js') as any,{practiceLibrary}=await import('../v2/practice-moves.js') as any,{planted}=await import('../v2/combat-rules.js') as any,{actionPose}=await import('../v2/choreo.js') as any;return {Duel,ids,practiceLibrary,planted,actionPose};};
const start=(Duel:any,id:string,move:string,t:any,near=false)=>{const d:any=new Duel(id,'miko','wild2',{hint(){},finish(){}},[],{partners:{[id]:{level:30,bondLevel:6}}});d.ai=Infinity;d.started=true;d.random=()=>.5;if(near)d.e.x=d.e.homeX=d.p.homeX+.2;d.attack(d.p,move,t);return d;};
test('every move of every Monari launches right after the tap',async()=>{const {Duel,ids,practiceLibrary,planted}=await load();
 const limit:any={projectile:.16,support:.25,area:.47,melee:.10,stand:.20};
 for(const id of ids)for(const [move,t] of [...practiceLibrary(id).map((t:any)=>[t.clip,t]),['heavy',null],['signature',null]] as any){const probe=start(Duel,id,move,t).p.act;if(probe.kind==='defense'||probe.hover)continue;
  const stand=planted(probe),d=start(Duel,id,move,t,stand),a=d.p.act;let n=0;const gone=()=>a.kind==='projectile'?a.shotIndex>0:a.kind==='melee'&&!stand?a.phase!=='startup':a.hit||a.contactIndex>0;
  while(!gone()&&n<240){d.update(1/120);d.ai=Infinity;n++;}
  // The last lessons and Celestial Judgment are meant to be seen coming, so there is time to answer.
  if(t?.patient){assert.ok((t.ultimate||t.spheres)&&n/120>.45&&n/120<=1.15,`${id} ${t.name} waits ${(n/120).toFixed(2)} seconds`);continue;}
  assert.ok(n/120<=limit[stand?'stand':a.kind],`${id} ${t?.name||move} (${a.kind}) waits ${(n/120).toFixed(2)} seconds`);}
});
test('the body is in its attack from the first moment: no pose of its own before a shot',async()=>{const {Duel,ids,practiceLibrary,actionPose}=await load();
 for(const id of ids)for(const t of practiceLibrary(id)){const d=start(Duel,id,t.clip,t),a=d.p.act;if(a.kind!=='projectile'||a.hover)continue;const seen=new Set<string>();
  while(a.shotIndex===0&&d.p.act===a){const p=actionPose(id,a,1);if(!p)break;seen.add(p.clip+p.frame);d.update(1/120);d.ai=Infinity;}
  assert.ok(seen.size<=1,`${id} ${t.name} poses first: ${[...seen]}`);}
});
