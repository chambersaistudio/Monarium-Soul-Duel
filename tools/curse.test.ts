import './balance-dom.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {Duel} from '../v2/duel.js';
import {BattleLog} from '../v2/battle-log.js';
import {CURSE,cursesOn,isDoll} from '../v2/curse.js';
import {effectLines} from '../v2/abilities.js';
import {monari} from '../v2/data.js';
import {BONDERS,bonderEncounter} from '../v2/bonders.js';
import {regionWalkable} from '../v2/regions.js';
import {PLANS} from '../v2/maps/plans.js';
const hints:string[]=[],events:any={hint(t:string){hints.push(t);},finish(){}};
const make=(p:string,e:string,level=16)=>{const d:any=new Duel(p,e,'bonder',events,[],{random:()=>.5,partners:{[p]:{level:16,bondLevel:5}},enemy:{id:e,level,bondLevel:4}} as any);d.ai=Infinity;d.started=true;for(const a of [d.p,d.e]){a.max=a.hp=9999;}return d;};
const run=(d:any,s:number)=>{for(let i=0;i<Math.round(s*120);i++)d.update(1/120);};
const slap=(d:any)=>{const hp=d.e.hp;d.p.basicLock=0;d.p.habit={key:'',n:0};assert.ok(d.move('strike'));run(d,1.6);return hp-d.e.hp;};
test('a doll takes less from close-up hits, never flinches, and each attack that touches it adds one curse',()=>{
 const plain=make('miko','ragrin');plain.e.trait=null;const full=slap(plain),d=make('miko','ragrin'),soft=slap(d);
 assert.ok(Math.abs(soft/full-.6)<.12,soft+' / '+full);assert.equal(cursesOn(d.p),1,'a two-hit combo is one touch');
 d.startAction(d.e,'tech1');run(d,.1);const act=d.e.act;assert.ok(act);d.move('strike');run(d,.75);assert.ok(d.e.act===act||act.released||act.shotIndex>0,'nothing stops it');
});
test('curses make every attack weaker, and wear off one at a time',()=>{
 const d=make('miko','ragrin'),blows=[0,1,2,3].map(()=>slap(d));assert.equal(cursesOn(d.p),4);assert.ok(blows[3]<blows[0]*.87,blows.join());
 run(d,CURSE.first);assert.equal(cursesOn(d.p),3);run(d,CURSE.fade+.1);assert.equal(cursesOn(d.p),2);run(d,20);assert.equal(cursesOn(d.p),0);
});
test('the fifth curse wakes it up below its evolution level, for free, and it stays awake',()=>{
 const d=make('miko','ragrin',16);assert.equal(d.e.topStage,1);assert.ok(isDoll(d.e));for(let n=0;n<5;n++)slap(d);run(d,2);
 assert.equal(d.e.stage,2);assert.equal(d.e.anchor,2);assert.ok(!isDoll(d.e));run(d,30);assert.equal(d.e.stage,2,'no Sync clock');
 const before=cursesOn(d.p);slap(d);assert.equal(cursesOn(d.p),before,'awake, it no longer curses by being hit');
 const old=make('miko','ragrin',45);for(let n=0;n<5;n++)slap(old);run(old,2);assert.equal(old.e.stage,3);
});
test('fighting from far away adds no curse, and the doll’s own pins and strings do',()=>{
 const d=make('flarepaw','ragrin');d.p.aura=99;assert.ok(d.move('tech1'));run(d,2.5);assert.ok(d.e.hp<9999);assert.equal(cursesOn(d.p),0);
 d.e.aura=99;d.startAction(d.e,'tech1');run(d,2.5);assert.equal(cursesOn(d.p),1);
});
test('the player’s doll curses the opponent the same way, and the battle log agrees with every sum',()=>{
 const d=make('ragrin','miko');d.log=new BattleLog(d);for(let n=0;n<6;n++){d.e.basicLock=0;d.startAction(d.e,'strike');run(d,2);}
 assert.equal(d.p.stage,2);assert.ok(cursesOn(d.e)>=3);d.move('tech0');run(d,3);assert.deepEqual(d.log.flags.map((f:any)=>f.code),[]);
});
test('Rayne waits in the fen with her doll, still asleep',()=>{
 const at=(PLANS as any).fen.marks.rayne;assert.ok(regionWalkable('fen',at[0],at[1]));assert.equal((BONDERS as any).rayne.team[0],'ragrin');
 const e:any=bonderEncounter({bonderWins:{}} as any,'rayne');assert.equal(e.id,'ragrin');assert.equal(e.team.length,1);assert.equal(e.anchor,undefined);
 assert.match(effectLines(monari.ragrin.ability).join('\n'),/still a doll.*−40%[\s\S]*damage −6% for each, up to 5/);
});
