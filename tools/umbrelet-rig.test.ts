import test from 'node:test';
import assert from 'node:assert/strict';
Object.assign(globalThis,{Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{addEventListener(){}}});
function canvas(){
 const calls:any[]=[];const ctx:any=new Proxy({globalAlpha:1},{get(target:any,key:string){if(key in target)return target[key];return (...args:any[])=>{for(const arg of args)if(typeof arg==='number')assert.ok(Number.isFinite(arg),key+' must use finite geometry');calls.push([key,...args]);};},set(target:any,key:string,value:any){target[key]=value;return true;}});
 return {ctx,calls};
}
async function duel(key:string,enemy='droplet'){
 const {Duel}=await import('../v2/duel.js');const {defaultLoadout}=await import('../v2/loadouts.js');
 const d:any=new Duel('umbrelette',enemy,'practice',{hint(){},finish(){}},[],{random:()=>.99,partners:{umbrelette:{level:20}},loadouts:{umbrelette:[key,...defaultLoadout('umbrelette').filter((k:string)=>k!==key)].slice(0,4)}});
 d.ai=Infinity;d.p.aura=100;return d;
}
test('Umbra Throw seizes someone who comes close, lifts them, throws them home and slows them',async()=>{
 const {rigHeld}=await import('../v2/fx/index.js');
 const far=await duel('umbrelet-umbral-grasp');far.move('tech0');for(let n=0;n<300;n++)far.update(1/120);assert.equal(far.e.hp,far.e.max,'the tails cannot seize a target across the arena');
 const d=await duel('umbrelet-umbral-grasp'),hp=d.e.hp;d.startAction(d.e,'strike');for(let n=0;n<14;n++)d.update(1/120);assert.ok(d.move('tech0'));
 const act=d.p.act;assert.equal(act.animationClip,'move-grasp');assert.equal(act.contacts.length,2);assert.equal(act.profile.travel,0);
 let lifted=0,heldLock=0,afterGrab=0,caughtAt=0;
 for(let n=0;n<240&&d.p.act===act;n++){d.update(1/120);const grip=rigHeld(d.p);if(grip){lifted=Math.max(lifted,grip.y);heldLock=Math.max(heldLock,d.e.lock);}if(act.contactIndex===1&&!afterGrab){afterGrab=hp-d.e.hp;caughtAt=d.e.returning?.from??0;}}
 assert.ok(act.clean,'an unguarded grab is clean');assert.ok(lifted>.2,'the held target is visibly lifted');assert.ok(heldLock>.3,'the target cannot act while held');
 assert.ok(afterGrab>0&&hp-d.e.hp>afterGrab,'the grab and the landing are separate damage contacts');assert.ok(caughtAt>0&&caughtAt<.65,'caught on the way in: '+caughtAt);assert.equal(d.e.x,d.e.homeX,'and thrown back to its own side');
 assert.ok(d.e.conditions.slow?.left>0,'a clean grab leaves the target slowed');
 assert.equal(d.p.x,d.p.homeX,'Umbrelet never leaves its position');
});
test('a guard beats Umbra Throw: no hold, no lift and no slow',async()=>{
 const {rigHeld}=await import('../v2/fx/index.js');
 const d=await duel('umbrelet-umbral-grasp');d.e.x=d.e.homeX=.46;d.attack(d.e,'guard');assert.ok(d.move('tech0'));const act=d.p.act;
 let lifted=false;
 for(let n=0;n<240&&d.p.act===act;n++){if(!d.e.act)d.attack(d.e,'guard');d.update(1/120);lifted||=Boolean(rigHeld(d.p));}
 assert.ok(!act.clean&&!lifted,'a blocked grab never takes hold');assert.ok(!d.e.conditions.slow,'guarding prevents the slow');
});
test('Dark Blade matches the Light Sword; Umbra Barrage strikes three times across the arena',async()=>{
 const {moveLibrary}=await import('../v2/loadouts.js');
 const find=(id:string,key:string)=>moveLibrary(id).find((t:any)=>t.id===key);
 const blade=find('umbrelette','dark-blade'),sword=find('miko','lumen-edge');
 assert.equal(blade.name,'Dark Blade');assert.equal(blade.animationClip,'move-sword');assert.equal(blade.power,sword.power);assert.equal(blade.duration,sword.duration);assert.equal(blade.level,20);
 assert.equal(find('umbrelette','umbrelet-six-tentacles').animationClip,'move-lash');assert.equal(find('umbrelette','umbrelet-coil-guard').animationClip,'move-coil');
 const {clipsFor}=await import('../v2/frame-policy.js');
 for(const clip of ['move-lash','move-coil','move-grasp','move-tentacles','move-coil-guard'])assert.ok(clipsFor('umbrelette').includes(clip),clip+' stays registered');
 const d=await duel('umbrelet-six-tentacles'),hp=d.e.hp;assert.ok(d.move('tech0'));assert.equal(d.p.act.contacts.length,3);for(let n=0;n<360;n++)d.update(1/120);assert.ok(d.e.hp<hp,'the lash reaches its target');
});
test('every Umbrelet action draws finite geometry on both layers, with or without a live target',async()=>{
 const {drawLiveActionFX,drawLiveImpact}=await import('../v2/battle-art.js');const {drawRigFX}=await import('../v2/fx/index.js');const {moveLibrary}=await import('../v2/loadouts.js');
 const keys=moveLibrary('umbrelette').filter((t:any)=>t.available).map((t:any)=>t.id);let drawn=0;
 for(const key of keys){
  const d=await duel(key);if(!d.move('tech0'))continue;const a=d.p.act;
  for(const clean of [false,true])for(const t of [0,.1,.2,.3,.41,.45,.6,.7,.73,.8,.9,1]){
   a.t=t*a.duration;a.phase=t<.2?'startup':t<.3?'approach':'attack';a.clean=clean;a.travelled=.05;
   for(const target of [{},{targetX:410,targetY:300,targetSize:180}]){
    const {ctx,calls}=canvas(),args={actor:d.p,action:a,x:100,y:300,aimX:410,groundY:300,size:220,span:500,time:.73+t,...target};
    drawRigFX(ctx,args,'back');drawLiveActionFX(ctx,args);drawn+=calls.length;
   }
  }
  for(const blocked of [false,true])for(const life of [.36,.2,.05]){const {ctx}=canvas();drawLiveImpact(ctx,{id:'umbrelette',move:a.move,technique:key,kind:a.kind,n:1,dir:1,blocked,life,duration:.36},140,220,500);}
 }
 assert.ok(drawn>2000,'the rig draws real choreography');
});
test('the move pool lists every move once with its learners and honest filters',async()=>{
 const {buildMovePool,filterMovePool}=await import('../v2/move-pool.js');const {monari}=await import('../v2/data.js');const {UNIVERSAL_MOVES}=await import('../v2/move-library.js');
 const pool=buildMovePool();assert.equal(new Set(pool.map((m:any)=>m.id)).size,pool.length,'no duplicate entries');
 assert.ok(UNIVERSAL_MOVES.every((t:any)=>pool.some((m:any)=>m.id===t.id)),'all 120 library moves are present, learned or not');
 for(const id of Object.keys(monari))for(const kind of ['basic','charged','burst'])assert.ok(pool.some((m:any)=>m.id===kind+':'+id));
 const fire=filterMovePool(pool,{element:'Fire',category:'Physical'});assert.ok(fire.length>0&&fire.every((m:any)=>m.element==='Fire'&&m.category==='Physical'));
 const mine=filterMovePool(pool,{learner:'umbrelette'});assert.ok(mine.some((m:any)=>m.id==='umbrelet-umbral-grasp')&&mine.every((m:any)=>m.learners.some((l:any)=>l.id==='umbrelette')));
 const grasp=pool.find((m:any)=>m.id==='umbrelet-umbral-grasp');assert.equal(grasp.hits,2);assert.match(grasp.effect,/Slow/);assert.equal(grasp.delivery,'Counter');assert.ok(pool.every((m:any)=>m.delivery||m.source==='Codex catalog'),'every move says how it is delivered');
 assert.deepEqual(filterMovePool(pool,{query:'umbra throw'}).map((m:any)=>m.id),['umbrelet-umbral-grasp']);
 const strongest=filterMovePool(pool,{sort:'power'});assert.ok(strongest[0].power>=strongest.at(-1).power);
});
