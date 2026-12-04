import test from 'node:test';
import assert from 'node:assert/strict';
Object.assign(globalThis,{Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{addEventListener(){}}});
async function cast(id:string,key:string){
 const {Duel}=await import('../v2/duel.js');const {defaultLoadout}=await import('../v2/loadouts.js');
 const d:any=new Duel(id,'droplet','practice',{hint(){},finish(){}},[],{random:()=>.5,partners:{[id]:{level:20}},loadouts:{[id]:[key,...defaultLoadout(id).filter((k:string)=>k!==key)].slice(0,4)}});
 d.ai=Infinity;d.p.aura=100;assert.ok(d.move('tech0'),id+' '+key);return d;
}
test('a blast leaves on the launch pose, never while the body is still charging',async()=>{
 const {poseFrame,launchFrame}=await import('../v2/release-sync.js');
 for(const [id,key,launch] of [['umbrelette','umbrelette-1',5],['umbrelette','umbrelette-3',5],['miko','miko-1',6],['miko','miko-3',6],['droplet','aqua-splash',4],['voltkit','voltkit-1',3],['pufflet','pufflet-1',4],['sproutodon','seed-shot',4],['duskhare','duskhare-1',6]] as any){
  const d=await cast(id,key),a=d.p.act;assert.equal(launchFrame(id,a),launch,id+' '+key);
  let before=-1,shots=0;
  for(let n=0;n<400&&d.p.act===a;n++){
   const frame=poseFrame(id,a,a.t/a.duration);
   if(a.shotIndex>shots){shots=a.shotIndex;assert.ok(frame>=launch&&frame<7,id+' '+key+' shot '+shots+' leaves on cel '+frame);}
   else if(!shots){assert.ok(frame<launch,id+' '+key+' winds up before release');assert.ok(frame>=before,'wind-up never runs backward');before=frame;}
   d.update(1/120);
  }
  assert.equal(shots,a.shots.length,'every shot was released');assert.equal(poseFrame(id,a,.99),7,'returns to rest at the end');
 }
});
test('release timing and balance are unchanged; only the pose is retimed',async()=>{
 const d=await cast('umbrelette','umbrelette-1'),a=d.p.act;assert.deepEqual(a.shots,[.3]);assert.equal(a.duration,1.475);
 let time=0;while(!d.projectiles.length&&time<2){d.update(1/120);time+=1/120;}
 assert.ok(time>.3&&time<.6,'Gloom Pulse still leaves in under 0.6 seconds, got '+time.toFixed(2));
});
test('species that already launch on time, melee moves and guards keep the stock eight-step timing',async()=>{
 const {poseFrame,launchFrame}=await import('../v2/release-sync.js');
 const d=await cast('uvee','uvee-0');assert.equal(launchFrame('uvee',d.p.act),null);
 for(const t of [0,.2,.3,.5,.9])assert.equal(poseFrame('uvee',d.p.act,t),Math.min(7,Math.floor(t*8)));
 const m=await cast('umbrelette','umbrelet-claw-combo');assert.equal(launchFrame('umbrelette',m.p.act),null);
 m.p.act.phase='approach';assert.equal(poseFrame('umbrelette',m.p.act,.5),1);
});
test('a recipe never returns to a charging cel after the launch',async()=>{
 const {poseFrame}=await import('../v2/release-sync.js');const {TECHNIQUE_RECIPES}=await import('../v2/technique-recipes.js');
 const action={kind:'projectile',animationClip:'move-wave',shots:[.3]};
 for(let t=.3;t<.9;t+=.01){const cel=TECHNIQUE_RECIPES.wave[poseFrame('umbrelette',action,t)]-1;assert.ok(cel>=5,'cast cel '+cel+' at '+t.toFixed(2));}
});
