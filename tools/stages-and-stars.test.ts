import './balance-dom.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {Duel} from '../v2/duel.js';
import {ids,monari} from '../v2/data.js';
import {moveLibrary,opponentLoadout,defaultLoadout} from '../v2/loadouts.js';
import {STAGE_LEVEL,stagesOf} from '../v2/stages.js';
import {statsAtLevel,levelStats} from '../v2/practice-view.js';
const quiet={hint(){},finish(){}};
const duel=(p:string,options:any={})=>{const d:any=new Duel(p,'miko','practice',quiet as any,[],{random:()=>.5,...options});d.ai=Infinity;d.started=true;return d;};
const run=(d:any,s:number)=>{for(let i=0;i<s*120;i++){d.ai=Infinity;d.update(1/120);}};
test('a move that needs a grown body belongs to a line that has one, and is never learned first or used by a young opponent',()=>{
 let n=0;for(const id of ids){for(const t of moveLibrary(id) as any[])if(t.needs){n++;assert.ok(stagesOf(id).some((s:any)=>s.stage===t.needs&&s.art),id+' '+t.name);assert.ok(t.level>=(STAGE_LEVEL as any)[t.needs],t.name+' at '+t.level);assert.ok(!defaultLoadout(id).includes(t.id),t.name);}
  for(const level of [14,30,60]){const kit=opponentLoadout(id,level).map((k:string)=>(moveLibrary(id) as any[]).find(t=>t.id===k));assert.ok(kit.every((t:any)=>!t.needs),id+' '+level);}}
 assert.ok(n>=7);
});
test('Boundless Sky makes Uvee’s moves free in Astral Bloom, and only then',()=>{
 const d=duel('uvee',{abilities:{uvee:'boundless-sky'}});assert.equal(d.p.trait.id,'boundless-sky');d.p.aura=60;const cost=d.p.techniques[0].cost;
 d.move('tech0');assert.ok(Math.abs(d.p.aura-(60-cost))<.01);run(d,3);d.p.cooldowns=[0,0,0,0];d.p.formTime=8;d.p.aura=0;assert.ok(d.move('tech0'),'free with an empty tank');assert.equal(d.p.act.astral,false,'and without the 15%');
 const r=duel('uvee',{abilities:{uvee:'cosmic-resonance'}});r.p.formTime=8;r.p.aura=0;assert.equal(r.move('tech0'),false);r.p.aura=60;assert.ok(r.move('tech0'));assert.equal(r.p.act.astral,true);
});
test('Uvee learns moves of at least eight elements that nobody else has',()=>{
 const own=(moveLibrary('uvee') as any[]).filter(t=>t.mastery&&!t.late&&t.level<=100);assert.equal(own.length,12);assert.ok(new Set(own.map(t=>t.element)).size>=8);
 for(const id of ids)if(id!=='uvee')for(const t of moveLibrary(id) as any[])assert.ok(!own.some(o=>o.id===t.id),id+' '+t.name);
});
test('the stats before a practice duel are the ones the duel uses',()=>{
 for(const level of [1,10,55,100]){const d=duel('tidelet',{practice:{player:{level},enemy:{level:10}}});assert.equal(statsAtLevel('tidelet',level).hp,Math.max(30,d.p.max));}
 const now=statsAtLevel('tidelet',10),top=statsAtLevel('tidelet',100);assert.ok(top.attack>now.attack&&top.hp>now.hp);assert.ok(top.defense>now.defense&&top.speed>now.speed&&top.aura>now.aura);assert.equal(statsAtLevel('tidelet',7).attack,monari.tidelet.stats.attack);assert.equal(top.defense,monari.tidelet.stats.defense);
 assert.match(levelStats('tidelet',10),/type="range" min="1" max="100"/);assert.match(levelStats('tidelet',10),/Tidelash/);
});
