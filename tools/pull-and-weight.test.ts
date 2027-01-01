// Version 3.32: a pull is one smooth drag, a slam leaves you where you stand, and whoever is under
// Mu's moon can be stopped by anything.
import './balance-dom.mjs';
import test from 'node:test';import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {Duel} from '../v2/duel.js';import {monari} from '../v2/data.js';import {moveLibrary} from '../v2/loadouts.js';import {combatPose} from '../v2/combat-rules.js';import {rarityOf} from '../v2/rarity.js';import {elementsAt} from '../v2/stages.js';import {practiceSettings} from '../v2/practice.js';
const ev:any={hint(){},finish(){}};
const make=(id:string,foe:string,first:string,more:any={})=>{const t=moveLibrary(id).find((t:any)=>t.id===first) as any;assert.ok(t,first);const d:any=new Duel(id,foe,'wild',ev,[],{random:()=>.5,partners:{[id]:{level:100,bondLevel:9}},enemy:{level:100,bondLevel:9},...more});d.ai=Infinity;d.started=true;d.p.techniques=[t,...d.p.techniques.slice(1)];d.p.max=d.p.hp=d.e.max=d.e.hp=1e5;d.p.aura=200;d.p.burst=100;return d;};
const ticks=(d:any,s:number,each:(n:number)=>void=()=>{})=>{for(let i=0;i<s*120;i++){d.ai=Infinity;d.update(1/120);each(i);}};
const biggestJump=(d:any,s:number)=>{let last=combatPose(d.e).x,most=0;ticks(d,s,()=>{const x=combatPose(d.e).x;most=Math.max(most,Math.abs(x-last));last=x;});return most;};
test('Heavy Moon and Gravity Well hit them where they stand',()=>{
 for(const id of ['mu-heavy-moon','mu-gravity-well','mu-1']){const t=moveLibrary('mu').find((t:any)=>t.id===id) as any;if(!t)continue;
  const d=make('mu','droplet',id),x=d.e.homeX;assert.ok(d.move('tech0'));let far=0;ticks(d,2.5,()=>{far=Math.max(far,Math.abs(combatPose(d.e).x-x));});assert.ok(d.e.hp<1e5,t.name+' hits');assert.ok(far<.02,t.name+' moved them by '+far.toFixed(3));}
});
test('Come Here drags them all the way in without a jump, and then they can act again',()=>{
 const d=make('mu','droplet','mu-gravity-pull');assert.ok(d.move('tech0'));let near=1,held=0,last=combatPose(d.e).x,most=0;
 ticks(d,2.6,()=>{const x=combatPose(d.e).x,gap=Math.abs(x-combatPose(d.p).x);most=Math.max(most,Math.abs(x-last));last=x;near=Math.min(near,gap);if(d.e.drag&&d.e.drag.t>=d.e.drag.time)held+=1/120;});
 assert.ok(near<.28,'right in front of Mu: '+near);assert.ok(most<.05,'no teleport: '+most);assert.ok(held>.4&&held<1.1,'a short window: '+held);
 ticks(d,1);assert.equal(d.e.drag,null);d.startAction(d.e,'strike');assert.ok(d.e.act,'and it is their turn again');
});
test('a guard keeps the star out',()=>{
 const d=make('mu','droplet','mu-gravity-pull');d.startAction(d.e,'guard');d.e.holding=true;const x=combatPose(d.e).x;d.move('tech0');ticks(d,.9);assert.ok(Math.abs(combatPose(d.e).x-x)<.05);
});
test('under the Weight of the Moon everything takes far longer, and any hit of Mu stops it',()=>{
 const time=(moon:boolean)=>{const d=make('mu','droplet','mu-zero-gravity',{anchors:{mu:2}});if(moon){assert.ok(d.move('tech0'));ticks(d,1.4);assert.ok(d.zones.some((z:any)=>z.type==='gravity'));}d.e.homeX=d.e.x=d.p.homeX+.30;d.e.lock=0;ticks(d,.1);d.startAction(d.e,'strike');assert.ok(d.e.act);let s=0;while(d.e.act&&s<6){ticks(d,1/60);s+=1/60;}return s;};
 const plain=time(false),heavy=time(true);assert.ok(heavy>plain*2,`${plain.toFixed(2)}s, and ${heavy.toFixed(2)}s under the moon`);
 for(const theirs of ['strike','heavy'])for(const mine of ['strike','heavy']){
  const d=make('mu','droplet','mu-zero-gravity',{anchors:{mu:2}});d.move('tech0');ticks(d,1.4);d.e.homeX=d.e.x=d.p.homeX+.30;d.e.lock=d.p.lock=0;ticks(d,.1);d.startAction(d.e,theirs);ticks(d,.05);const act=d.e.act,hp=d.e.hp;assert.ok(act&&d.e.heavy);assert.ok(d.startAction(d.p,mine));ticks(d,.7);assert.ok(d.e.hp<hp,mine+' lands');assert.notEqual(d.e.act,act,theirs+' is stopped by '+mine);
 }
});
test('Blackout only blinds, for less than three seconds',()=>{
 const t=moveLibrary('nebul').find((t:any)=>t.name==='Blackout') as any;assert.equal(t.power,0);assert.ok(t.lightsOut>1&&t.lightsOut<3);
 const d=make('nebul','droplet',t.id);d.move('tech0');ticks(d,1.2);assert.ok(d.e.conditions.blind?.dark&&!d.p.conditions.blind);ticks(d,3);assert.ok(!d.e.conditions.blind?.left);assert.equal(d.e.hp,1e5);
});
test('the creator’s picks: Drakolt is all Thunder, Joltling is an Ultra Rare, and practice can start against a grown opponent',()=>{
 for(const s of [1,2,3])assert.deepEqual(elementsAt(monari,'joltling',s),['Thunder']);assert.equal(rarityOf('joltling'),'Ultra Rare');assert.equal(rarityOf('lunaire'),'Ultra Rare');
 assert.equal((practiceSettings({enemy:{level:60,stage:3}} as any) as any).enemy.stage,3);
 for(const id of ['mu','mueclis','nebul','lavyke','volkrax','volkarax'])for(let n=1;n<=8;n++)assert.ok(existsSync(`tools/hd-art/battle-poses/keys/${id}/pose-c/0${n}.webp`),id+' c'+n);
});
