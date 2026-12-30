import './balance-dom.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {Duel} from '../v2/duel.js';
import {beamsLeft} from '../v2/hover.js';
import {combatPose} from '../v2/combat-rules.js';
import {monari} from '../v2/data.js';
import {BattleLog} from '../v2/battle-log.js';
const events:any={hint(){},finish(){}};
const make=(p:string,e:string,more:any={})=>{const d:any=new Duel(p,e,'bonder',events,[],{random:()=>.5,partners:{[p]:{level:40,bondLevel:5}},enemy:{id:e,level:40,bondLevel:5},...more} as any);d.ai=Infinity;d.started=true;d.p.burst=d.e.burst=100;for(const a of [d.p,d.e])a.max=a.hp=9999;return d;};
const run=(d:any,s:number)=>{for(let i=0;i<Math.round(s*120);i++)d.update(1/120);};
test('Luminox floats out of reach until the player fires, one beam for each tap',()=>{
 const d=make('luminox','miko');assert.ok(d.move('signature'));run(d,1.5);assert.ok(combatPose(d.p).y>.28);assert.equal(beamsLeft(d.p.act),6);assert.equal(d.projectiles.length,0,'nothing fires by itself');
 d.startAction(d.e,'strike');run(d,1.6);assert.ok(d.p.hp<9999&&d.p.hp>9999-25,'a run-up attack jumps at him, for 25% less');assert.ok(d.p.act?.hover,'and he stays up');d.e.act=null;d.e.x=d.e.homeX;run(d,.5);
 const hp=d.e.hp;assert.ok(d.move('fire'));assert.equal(d.move('fire'),false,'one at a time');run(d,1.2);assert.equal(beamsLeft(d.p.act),5);assert.ok(d.e.hp<hp);
 for(let n=0;n<5;n++){assert.ok(d.move('strike'),'any button fires');run(d,.6);}run(d,1);assert.equal(d.p.act,null);assert.equal(combatPose(d.p).y,0);
});
test('after ten seconds he comes down with whatever is left',()=>{
 const d=make('luminox','miko');d.move('signature');run(d,12.5);assert.equal(d.p.act,null);assert.equal(d.e.hp,9999);
});
test('the target can step out of a beam, guard it, or shoot back',()=>{
 const d=make('luminox','flarepaw');d.log=new BattleLog(d);d.move('signature');run(d,1.5);d.move('fire');run(d,.16);d.startAction(d.e,'step');run(d,1);assert.equal(d.e.hp,9999);
 const free=make('luminox','flarepaw'),kept=make('luminox','flarepaw');for(const x of [free,kept]){x.move('signature');run(x,1.5);x.move('fire');run(x,.1);if(x===kept)x.startAction(x.e,'guard');run(x,1);}assert.ok(9999-kept.e.hp<(9999-free.e.hp)*.6);
 d.e.aura=99;d.startAction(d.e,'tech1');run(d,2.5);assert.ok(d.p.hp<9999,'a shot reaches him');assert.deepEqual(d.log.flags.map((f:any)=>f.code),[]);
});
test('the computer fires all six inside its time',()=>{
 const d=make('miko','luminox');let s=7;d.random=()=>(s=(s*16807)%2147483647)/2147483647;d.startAction(d.e,'signature');let most=0;for(let i=0;i<120*12;i++){d.update(1/120);if(d.e.act?.hover)most=Math.max(most,d.e.act.shotIndex);if(!d.e.act&&most)break;}assert.equal(most,6);assert.ok(d.p.hp<9999);
});
test('Luminox is pure Stone, and Spinlet learns Light instead of Steel',()=>{
 assert.deepEqual(monari.luminox.profile.elements,['Stone']);assert.ok(monari.luminox.techniques.every((t:any)=>t.element==='Stone'));assert.equal(monari.spinlet.techniques[1].web,true);
});
test('a basic attack is Neutral for everyone who doesn’t shoot it',()=>{
 for(const [id,m] of Object.entries(monari) as any)assert.equal(m.basic.element==='Neutral',m.basic.kind!=='projectile'||m.basic.element==='Neutral',id);
});
