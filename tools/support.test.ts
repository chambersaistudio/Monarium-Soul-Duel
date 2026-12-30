import './balance-dom.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {Duel} from '../v2/duel.js';
import {combatPose} from '../v2/combat-rules.js';
import {monari} from '../v2/data.js';
import {BattleLog} from '../v2/battle-log.js';
import {COVERAGE,FLIERS} from '../v2/coverage.js';
import {TEAM_MOVES,terrainMove,flying} from '../v2/support.js';
import {practiceLibrary} from '../v2/practice-moves.js';
const events:any={hint(){},finish(){}};
const make=(p:string,e:string,team:string[]=[],moves:any[]=[])=>{const partners:any={};for(const id of [p,...team])partners[id]={level:40,bondLevel:5};const d:any=new Duel(p,e,'bonder',events,[p,...team],{random:()=>.5,partners,enemy:{id:e,level:40,bondLevel:5}} as any);d.ai=Infinity;d.started=true;for(const a of [d.p,d.e,...d.bench]){a.max=a.hp=1000;a.aura=99;}moves.forEach((m,i)=>d.p.techniques[i]={level:1,accuracy:1,...m});d.log=new BattleLog(d);return d;};
const run=(d:any,s:number)=>{for(let i=0;i<Math.round(s*120);i++)d.update(1/120);};
const clean=(d:any)=>assert.deepEqual(d.log.flags.filter((f:any)=>f.code!=='stats-off').map((f:any)=>f.code+JSON.stringify(f.detail)),[]);
test('charged ground makes its element hit harder and stays after a swap',()=>{
 const hit=(set:boolean)=>{const d=make('stellison','miko',['voltkit'],[terrainMove('Thunder')]);if(set){assert.ok(d.move('tech0'));run(d,1.6);assert.equal(d.ground.type,'thunder');}assert.ok(d.relay());run(d,1);d.p.aura=99;const i=d.p.techniques.findIndex((t:any)=>t.element==='Thunder'&&t.power);d.move('tech'+i);run(d,2.4);if(set)assert.ok(d.ground);clean(d);return 1000-d.e.hp;};
 const a=hit(false),b=hit(true);assert.ok(Math.abs(b/a-1.25)<.08,b+' / '+a);const d=make('stellison','miko',[],[terrainMove('Thunder')]);d.move('tech0');run(d,17);assert.equal(d.ground,null);
});
test('a gift heals the next partner to step in, once',()=>{
 const d=make('stellison','miko',['voltkit'],[TEAM_MOVES.gift]);d.bench[0].hp=200;d.log=new BattleLog(d);d.move('tech0');run(d,1.6);d.relay();assert.equal(d.p.id,'voltkit');assert.equal(d.p.hp,550);run(d,5);d.p.hp=100;d.log=new BattleLog(d);d.relay();assert.equal(d.gifts.p,0);clean(d);
});
test('Second Dawn trades places with a fainted partner, once a duel',()=>{
 const d=make('bloomfawn','miko',['voltkit','pufflet'],[TEAM_MOVES.dawn]);assert.equal(d.move('tech0'),false,'nobody has fainted');d.bench[0].hp=0;d.log=new BattleLog(d);assert.ok(d.move('tech0'));run(d,2.2);
 assert.equal(d.over,'');assert.equal(d.p.id,'voltkit');assert.equal(d.p.hp,500);assert.equal(d.bench.find((a:any)=>a.id==='bloomfawn').hp,0);assert.equal(d.canRevive(d.p),false);clean(d);
});
test('Rally Song reaches the bench',()=>{const d=make('stellison','miko',['voltkit'],[TEAM_MOVES.rally]);d.move('tech0');run(d,1.4);for(const a of [d.p,...d.bench])assert.ok(a.boosts.some((b:any)=>b.power===1.12),a.id);});
test('in the air nothing close-up lands, shots do, and it swoops down to hit',()=>{
 const d=make('puffri','flarepaw',[],[{...TEAM_MOVES.fly,animationClip:'tech-0'}]);d.move('tech0');run(d,1.6);assert.ok(flying(d.p)&&combatPose(d.p).y>.2);d.startAction(d.e,'strike');run(d,1.4);assert.equal(d.p.hp,1000);
 const hp=d.e.hp;assert.ok(d.move('strike'));let low=1;for(let i=0;i<150;i++){d.update(1/120);if(d.p.act)low=Math.min(low,combatPose(d.p).y);}assert.ok(low<.09&&low>.05,'just over the ground, never on it');assert.ok(d.e.hp<hp);assert.ok(combatPose(d.p).y>.15,'and back up');
 d.e.aura=99;d.startAction(d.e,'tech1');run(d,2);assert.ok(d.p.hp<1000);run(d,6);assert.equal(d.p.aloft,null);assert.equal(combatPose(d.p).y,0);clean(d);
});
test('every flier has wings, healers bring support, and no move of theirs repeats',()=>{
 for(const id of FLIERS){const fly:any=practiceLibrary(id).find((t:any)=>t.flight);assert.ok(fly,id);assert.ok(fly.needs>1||(monari as any)[id].profile.capabilities.includes('Wings'),id);}
 for(const id of ['stellison','bloomfawn','halotus'])assert.ok(practiceLibrary(id).filter((t:any)=>t.kind==='support').length>=4,id);for(const rows of Object.values(COVERAGE) as any)assert.ok(rows.length<=5);
});
