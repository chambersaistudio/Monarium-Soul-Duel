import assert from 'node:assert/strict';
import test, {before} from 'node:test';
Object.assign(globalThis, {Image:class{}, Audio:class{play(){return Promise.resolve()} pause(){}}, document:{addEventListener(){}}});
let Duel:any, monari:any, elementMatchup:any, Field:any, LANDMARKS:any;
before(async()=>{
 ({Duel}=await import('../v2/duel.js'));
 ({monari}=await import('../v2/data.js'));
 ({elementMatchup}=await import('../v2/combat-rules.js'));
 ({Field}=await import('../v2/field.js'));
 ({LANDMARKS}=await import('../v2/world-art.js'));
});
const events={hint(){},finish(){}};
function duel(p='uvee',e='flarepaw',team:string[]=[]){const d=new Duel(p,e,'practice',events,team,{random:()=>.5});d.ai=Infinity;return d;}
function advance(d:any,s:number){for(let i=0;i<Math.round(s*120);i++)d.update(1/120);}
function waitFor(d:any,condition:()=>boolean){for(let i=0;i<600&&!condition();i++)d.update(1/120);assert.ok(condition(),'simulation reached expected contact');}
test('Uvee is Cosmic, vulnerable to Dark, with special offense and low physical offense',()=>{
 assert.deepEqual(monari.uvee.profile.elements,['Cosmic']);
 assert.equal(elementMatchup('dark',monari.uvee),1.75);
 assert.ok(monari.uvee.stats.specialAttack>monari.uvee.stats.attack*2);
 for(const tech of monari.uvee.techniques)assert.equal(tech.element,'Cosmic');
});
test('Uvee offensive techniques land, spend Aura and cool down independently; Mirror Veil deals no free damage',()=>{
 for(let slot=0;slot<4;slot++){
  const d=duel();d.aura=100;
  assert.ok(d.move('tech'+slot));
  assert.equal(d.aura,100-monari.uvee.techniques[slot].cost);
  assert.ok(d.p.cooldowns[slot]>0);
  assert.equal(d.p.cooldowns.filter((n:number)=>n>0).length,1);
  advance(d,3);
  assert.ok(Number.isFinite(d.e.hp));
  assert.equal(d.e.hp<d.e.max,slot!==2);
 }
});
function incoming(mirrorSide:'p'|'e',late=false){
 const d=duel(mirrorSide==='p'?'uvee':'flarepaw',mirrorSide==='e'?'uvee':'flarepaw');
 const mirror=d[mirrorSide], sender=mirrorSide==='p'?d.e:d.p;
 if(late){d.startAction(mirror,'tech2');advance(d,.33);}
 assert.ok(d.startAction(sender,'cast'));
 waitFor(d,()=>d.projectiles.length===1);
 const shot=d.projectiles[0];
 if(!late){advance(d,.15);assert.ok(d.startAction(mirror,'tech2'));}
 return {d,mirror,sender,shot};
}
test('a timed Mirror Veil returns an actual projectile on either team and cannot hit its new owner',()=>{
 for(const side of ['p','e'] as const){
  const {d,mirror,sender,shot}=incoming(side);
  waitFor(d,()=>shot.reflected===true);
  assert.equal(shot.actor,mirror);assert.equal(shot.side,side==='p'?'player':'enemy');
  assert.equal(mirror.hp,mirror.max);
  waitFor(d,()=>sender.hp<sender.max);
  assert.equal(mirror.hp,mirror.max);
 }
});
test('late Mirror Veil guards or takes damage without reflecting; a returned shot cannot bounce forever',()=>{
 const late=incoming('p',true);advance(late.d,1);
 assert.ok(!late.shot.reflected);assert.ok(late.mirror.hp<late.mirror.max);
 const {d,mirror,sender,shot}=incoming('p');
 // A previously reflected projectile still contacts its target, but cannot reflect again.
 shot.reflected=true;advance(d,.6);
 assert.equal(shot.actor,sender);assert.ok(mirror.hp<mirror.max);
});
test('Astral Bloom requires a full Soul meter, lasts eight simulation seconds, adds no HP or immunity and expires on the bench',()=>{
 const natural=monari.uvee.stats.specialAttack,d=duel('uvee','flarepaw',['uvee','droplet']);d.p.hp-=25;const hp=d.p.hp;
 assert.equal(d.move('signature'),false);
 d.sync=100;assert.ok(d.move('signature'));assert.equal(d.sync,0);
 waitFor(d,()=>d.p.formTime>0);
 assert.ok(d.p.formTime<=8&&d.p.formTime>7.98);assert.equal(d.p.hp,hp);
 assert.equal(elementMatchup('dark',monari[d.p.id]),1.75);
 const transformed=d.p;
 while(d.p.act||d.p.lock>0)d.update(1/120);
 const attacker=d.e;d.attack(attacker,'cast');d.damage(attacker,d.p,'cast');assert.ok(d.p.hp<hp,'form grants no damage immunity');
 while(d.p.lock>0)d.update(1/120);
 assert.ok(d.relay());advance(d,8);assert.equal(transformed.formTime,0);
 assert.equal(monari.uvee.stats.specialAttack,natural,'no permanent stat mutation');
});
test('Astral Bloom increases special damage by 15% subject to integer rounding; physical attacks retain their strength',()=>{
 for(const move of ['cast','heavy']){
  const base=duel(), astral=duel();astral.p.formTime=8;
  base.attack(base.p,move);astral.attack(astral.p,move);
  base.damage(base.p,base.e,move);astral.damage(astral.p,astral.e,move);
  const a=base.e.max-base.e.hp,b=astral.e.max-astral.e.hp;
  if(move==='cast')assert.ok(Math.abs(b-a*1.15)<=1.15);else assert.equal(b,a);
 }
});
test('after Renzo, the next objective leads to a reachable Erix challenge',()=>{
 let reached='';const field=new Field({...LANDMARKS.arena,stage:3,worldRevision:2},{save(){},interact(name:string){reached=name}});
 assert.equal(field.target(),'erix');field.goto(field.target());
 for(let i=0;i<3600&&!reached;i++)field.update(1/120,0,0);
 assert.equal(reached,'erix');assert.equal(field.near,'erix');
});
