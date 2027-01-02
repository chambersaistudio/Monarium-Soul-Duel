// @ts-nocheck
import test,{before} from 'node:test';import assert from 'node:assert/strict';
Object.assign(globalThis,{Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{addEventListener(){}}});
let Duel,A,combatPose,monari,moveType;before(async()=>{({Duel}=await import('../v2/duel.js'));A=await import('../v2/arena-space.js');({combatPose}=await import('../v2/combat-rules.js'));({monari}=await import('../v2/data.js'));({moveType}=await import('../v2/move-type.js'));});
const fight=(id='miko')=>new Duel(id,'droplet','practice',{hint(){},finish(){}},[id],{random:()=>.9,practice:{player:{level:40,aura:100,sync:100},enemy:{level:40,aura:100},behavior:'idle'}});
test('an upright phone keeps its spacing and a wide screen stands them further apart',()=>{
 assert.equal(A.sideRoom(390,780,390),0);assert.ok(A.sideRoom(852,393,460)>.1);assert.ok(A.sideRoom(1280,720,870)>0);
 const d=fight(),flat=A.placeOnScreen(d.p,d.e,0),wide=A.placeOnScreen(d.p,d.e,.15);assert.equal(flat(.23),.23);assert.ok(wide(.77)-wide(.23)>.54+.29);
});
test('a run-up crosses the extra ground, takes longer, and still ends in contact',()=>{
 const run=room=>{const d=fight();d.room=room;const hp=d.e.hp;d.attack(d.p,'strike');let seconds=0,last=0;for(;d.p.act?.phase!=='attack'&&seconds<3;seconds+=1/120){d.update(1/120);const p=A.placeOnScreen(d.p,d.e,room),x=p(combatPose(d.p).x);assert.ok(!last||Math.abs(x-last)<.03,'no jump');last=x;}
  const p=A.placeOnScreen(d.p,d.e,room),shown=p(combatPose(d.e).x)-p(combatPose(d.p).x),real=combatPose(d.e).x-combatPose(d.p).x;assert.ok(Math.abs(shown-real)<.01,'touching on screen as in the duel');
  for(let i=0;i<240;i++)d.update(1/120);assert.ok(d.e.hp<hp);return seconds;};
 assert.ok(run(.15)>run(0)+.15);
});
test('a blast flies across the wider arena and hits',()=>{const time=room=>{const d=fight('flarepaw');d.room=room;const hp=d.e.hp;const i=d.p.techniques.findIndex(t=>moveType(monari.flarepaw,t)==='long');assert.ok(d.move('tech'+i));let n=0;while(d.e.hp===hp&&n<900){d.update(1/120);n++;}assert.ok(n<900);return n;};assert.ok(time(.15)>time(0));});
test('somebody who dodges or sets off never throws the other one back over the ground between them',()=>{
 for(const what of ['step','strike'])for(const room of [0,.16,.28]){const d=fight(),key={};d.room=room;d.attack(d.p,'strike');let last=-9,tapped=false;
  for(let i=0;i<360&&d.p.act?.phase!=='attack'&&d.p.act;i++){d.update(1/120);const x=A.steadyPlace(key,d.p,d.e,room,d.clock)(combatPose(d.p).x);
   if(d.p.act?.phase==='approach'){assert.ok(x>last-.004,what+' '+room+': '+last.toFixed(3)+' → '+x.toFixed(3));last=x;}
   if(!tapped&&d.p.act?.phase==='approach'&&d.p.act.travelled>(what==='step'?.06:.15)){tapped=true;assert.ok(d.move(what,'e'),what);}}
  assert.ok(tapped);}
});
