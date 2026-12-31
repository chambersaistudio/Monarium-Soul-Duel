import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {monari} from '../v2/data.js';
import {moveLibrary,defaultLoadout} from '../v2/loadouts.js';
import {ELEMENT_COLORS,elementBadges} from '../v2/element-assets.js';
import {learnsetFor} from '../src/data/codex/sharedBattleCatalog.ts';
Object.assign(globalThis,{Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{addEventListener(){}}});
test('approved additions never overwrite native animation actions or default loadouts',async()=>{
 const selected=JSON.parse(await readFile('tools/hd-art/magi-dec01/selection.json','utf8'));
 assert.deepEqual(new Set(selected.map(t=>t.character)),new Set(['umbrelette','miko','droplet','sproutodon','duskhare']));
 for(const take of selected)for(const c of Object.values(take.clips) as any[])for(const target of c.targets)assert.ok(target.startsWith('move-'));
 for(const id of Object.keys(monari))assert.deepEqual(defaultLoadout(id),monari[id].techniques.map(t=>t.id));
 for(const id of ['sproutodon','duskhare'])for(const v of moveLibrary(id).filter(t=>t.variantOf)){
  const base=monari[id].techniques.find(t=>t.id===v.variantOf);
  assert.equal(v.power,base.power);assert.equal(v.cost,base.cost);assert.equal(v.cooldown,base.cooldown);assert.notEqual(v.animationClip,base.animationClip);
 }
});
test('trimmed opening combinations execute in under a second and retain old combinations',async()=>{
 const {Duel}=await import('../v2/duel.js');
 for(const [id,key] of [['droplet','droplet-opening-combo'],['miko','miko-opening-combo']]){
  const t=moveLibrary(id).find(t=>t.id===key);assert.ok(t.duration<1);assert.equal(t.contacts.length,3);
  const d=new Duel(id,'flarepaw','practice',{hint(){},finish(){}},[],{random:()=>.99});d.ai=Infinity;d.p.level=10;
  // Default spacing must approach before the first contact.
  d.e.hp=d.e.max=10000;d.attack(d.p,'strike',t);
  for(let i=0;i<360;i++)d.update(1/120);
  assert.ok(d.e.hp<10000);assert.equal(d.p.act,null);
  assert.equal(monari[id].techniques[0].animationClip,'tech-0');
 }
});
test('element assets represent current dual types and first-stage Lavyke has no Stone affinity',async()=>{
 assert.deepEqual(monari.lavyke.profile.elements,['Fire']);
 assert.equal(monari.lavyke.elementLabel,'Fire');
 assert.ok(!learnsetFor(monari.lavyke.profile).some(t=>t.element==='Stone'));
 for(const id of Object.keys(monari)){
  const html=elementBadges(monari[id]);
  assert.equal((html.match(/class="element-chip"/g)||[]).length,new Set(monari[id].profile.elements).size);
 }
 assert.equal((elementBadges(monari.miko,true).match(/class="element-chip"/g)||[]).length,2);
 for(const type of Object.keys(ELEMENT_COLORS))assert.match(await readFile('v2/assets/elements/'+type.toLowerCase()+'.svg','utf8'),/<svg/);
});

test('new individual actions can be saved through the authenticated frame editor',async()=>{
 const {validFrameClip}=await import('../server/src/framePolicy.ts');
 const {clipsFor}=await import('../v2/frame-policy.js');
 for(const id of Object.keys(monari))for(const clip of clipsFor(id))assert.ok(validFrameClip(id,clip),id+'/'+clip);
 assert.equal(validFrameClip('flarepaw','move-sword'),false);
 assert.equal(validFrameClip('miko','move-tentacles'),false);
});

test('animation variants preserve projectile/area classification, reach and collision radii',async()=>{
 const {attackKind,moveProfile,projectileRadiusFor}=await import('../v2/combat-rules.js');
 const {techniqueIdentity}=await import('../v2/technique-identity.js');
 for(const id of ['sproutodon','duskhare'])for(const v of moveLibrary(id).filter(t=>t.variantOf)){
  const base=monari[id].techniques.find(t=>t.id===v.variantOf);
  assert.equal(techniqueIdentity(v),base.id);
  assert.equal(attackKind({id},{move:v.clip,technique:v}),attackKind({id},{move:base.clip,technique:base}));
  assert.deepEqual(moveProfile(id,v.clip,v),moveProfile(id,base.clip,base));
  assert.equal(projectileRadiusFor(id,v),projectileRadiusFor(id,base));
 }
});

test('Eclipse Coil blocks Special chip, wears down and can break without dealing damage',async()=>{
 const {Duel}=await import('../v2/duel.js');
 const coil=moveLibrary('umbrelette').find(t=>t.id==='umbrelet-coil-guard');
 assert.equal(coil.cost,23);
 function hit(category:string,guard:any,aura=100,time=.45){
  const d=new Duel('umbrelette','droplet','practice',{hint(){},finish(){}},[],{random:()=>0});
  d.attack(d.p,'guard',guard);d.p.act.t=time;d.p.guard=aura;
  d.attack(d.e,'strike',{category,power:50,element:'Neutral',clip:'strike'});
  const before=d.p.hp;
  d.damage(d.e,d.p,'strike');
  return {lost:before-d.p.hp,aura:d.p.aura,guard:d.p.guard,report:d.pop.map(p=>p.text).join(' ')};
 }
 const normal=hit('Special',null),protectedHit=hit('Special',coil);
 assert.ok(Math.abs(protectedHit.lost-normal.lost/2)<=1);
 assert.equal(protectedHit.aura,normal.aura);assert.ok(protectedHit.guard>normal.guard,'a trained guard wears down less');
 for(const time of [.08,1.14])assert.equal(hit('Special',coil,100,time).lost,hit('Special',null,100,time).lost);
 assert.equal(hit('Physical',coil).lost,hit('Physical',null).lost);
 assert.match(hit('Special',coil,1).report,/GUARD BREAK/);
 const d=new Duel('umbrelette','droplet','practice',{hint(){},finish(){}},[],{random:()=>.99});
 d.ai=Infinity;d.p.level=17;d.p.techniques[0]=coil;d.p.aura=100;
 assert.ok(d.startAction(d.p,'tech0'));assert.equal(d.p.aura,77);
 assert.ok(d.p.cooldowns[0]>0);d.guardHeld=true;
 const hp=d.e.hp;for(let i=0;i<175;i++)d.update(1/120);
 assert.equal(d.p.act,null);assert.equal(d.e.hp,hp);assert.ok(d.p.cooldowns[0]>0);
});
