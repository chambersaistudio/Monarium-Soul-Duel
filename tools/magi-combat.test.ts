import assert from 'node:assert/strict';
import test from 'node:test';
import {moveBadge,moveClassification} from '../v2/move-badge.js';
import {canonicalText} from '../v2/vocabulary.js';
import {bonderFrameCount,bonderWalkSequence} from '../v2/cel-format.mjs';
Object.assign(globalThis,{Image:class{},Audio:class{play(){return Promise.resolve();}pause(){}},document:{addEventListener(){}}});

test('Aqua Bullet keeps saved identity and uses physical stats despite being a water projectile',async()=>{
 const {monari}=await import('../v2/data.js');
 const {Duel}=await import('../v2/duel.js');
 const {projectileRadiusFor}=await import('../v2/combat-rules.js');
 const technique=monari.droplet.techniques[0];
 assert.equal(technique.id,'aqua-splash');assert.equal(technique.name,'Aqua Bullet');
 assert.deepEqual(moveClassification(technique),{element:'Water',category:'Physical'});
 assert.equal(projectileRadiusFor('droplet',technique),.042);
 const damage=(attack:number,specialAttack:number,defense:number,specialDefense:number)=>{
  const d=new Duel('droplet','miko','practice',{hint(){},finish(){}},[],{random:()=>.99});
  Object.assign(d.p.stats,{attack,specialAttack});Object.assign(d.e.stats,{defense,specialDefense});
  d.e.hp=d.e.max=10000;d.attack(d.p,'cast',technique);d.damage(d.p,d.e,'cast');return d.e.max-d.e.hp;
 };
 assert.equal(damage(60,10,50,10),damage(60,300,50,300));
 assert.ok(damage(120,10,50,10)>damage(30,10,50,10));
 assert.ok(damage(60,10,100,10)<damage(60,10,25,10));
 const d=new Duel('droplet','miko','practice',{hint(){},finish(){}},[],{random:()=>.99});d.ai=Infinity;
 assert.ok(d.move('tech0'));for(let i=0;i<50&&!d.projectiles.length;i++)d.update(1/120);
 assert.equal(d.projectiles.length,1);assert.equal(Math.abs(d.projectiles[0].vx),1.3);
});

test('technique badges distinguish element and category with accessible icons',()=>{
 assert.match(moveBadge({element:'Water',category:'Physical'}),/Water.*aria-label="Physical"/);
 assert.match(moveBadge({element:'Dark',category:'Special'}),/Dark.*aria-label="Special"/);
 assert.deepEqual(moveClassification({element:'Light',category:'Status'}),{element:'Light',category:'Status'});
 assert.equal(canonicalText('Umbrelette and Umbrelete'),'Umbrelet and Umbrelet');
});

test('existing walks retain their approved frame counts',()=>{
 for(const id of ['amari'])for(const dir of ['left','right']){
  assert.equal(bonderFrameCount(id,dir),27);assert.equal(bonderWalkSequence(id,dir).length,26);
 }
 for(const gait of ['walk','run'])assert.equal(bonderWalkSequence('player','left',gait).length,12);
 assert.equal(bonderFrameCount('player','left'),13);assert.equal(bonderFrameCount('player','run-left'),13);
 assert.equal(bonderFrameCount('renzo','left'),7);assert.equal(bonderWalkSequence('renzo','left').length,6);
});
