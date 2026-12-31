import assert from 'node:assert/strict';
import {statAt} from '../v2/progression.js';
import test,{before} from 'node:test';
Object.assign(globalThis,{Image:class{},Audio:class{play(){return Promise.resolve();}pause(){}},document:{addEventListener(){}}});
let Duel:any,monari:any;
before(async()=>{({Duel}=await import('../v2/duel.js'));({monari}=await import('../v2/data.js'));});
const events={hint(){},finish(){}};
const advance=(d:any,seconds:number)=>{for(let i=0;i<seconds*120;i++)d.update(1/120);};
const create=(settings:any,kind='practice')=>new Duel('flarepaw','droplet',kind,events,[],{practice:settings,random:()=>.5});
test('infinite resources and no cooldowns support repeated techniques while preserving animation locks',()=>{
 const d=create({behavior:'idle',enemy:{infiniteHP:true},player:{level:100,infiniteAura:true,infiniteBurst:true,noCooldowns:true}});
 for(let n=0;n<5;n++){assert.ok(d.move('tech0'));assert.equal(d.p.aura,d.p.auraMax);assert.equal(d.p.cooldowns[0],0);const action=d.p.act;assert.equal(d.move('tech0'),false);assert.equal(d.p.act,action);advance(d,4);assert.equal(d.p.act,null);}
 for(let n=0;n<2;n++){assert.ok(d.move('signature'));assert.equal(d.p.burst,100);advance(d,4);}
});
test('infinite HP survives direct lethal hits and ongoing damage, and an idle opponent does not act',()=>{
 const d=create({behavior:'idle',enemy:{infiniteHP:true}});d.move('strike');advance(d,10);assert.equal(d.e.hp,d.e.max);assert.equal(d.e.act,null);assert.equal(d.beat,0);
 d.e.conditions.burn={left:10};d.e.hp=1;advance(d,.2);assert.equal(d.over,'');assert.ok(d.e.hp>0);
});
test('levels and individual stats affect real combat without mutating species or campaign encounters',()=>{
 const original=structuredClone(monari.flarepaw.stats),settings={player:{level:80,bondLevel:10,stats:{hp:900,attack:999,speed:999},burst:100,aura:12},enemy:{level:3},speed:.5};
 const d=create(settings);assert.equal(d.p.level,80);assert.equal(d.e.level,3);assert.equal(d.p.max,1119);assert.equal(d.p.stats.attack,999);assert.equal(d.p.aura,Math.round(.12*d.p.auraMax));assert.equal(d.p.burst,100);assert.deepEqual(monari.flarepaw.stats,original);
 const campaign=create({...settings,player:{...settings.player,infiniteHP:true,infiniteAura:true}},'wild');assert.equal(campaign.practice,null);assert.notEqual(campaign.p.level,80);assert.equal(campaign.p.stats.attack,original.attack);assert.equal(campaign.p.aura,Math.round(.85*campaign.p.auraMax));assert.ok(!campaign.p.practice);
 const replay=create(settings);assert.equal(replay.p.level,d.p.level);assert.equal(replay.p.hp,d.p.max);assert.equal(replay.p.burst,100);
});
test('training speed scales simulation and guard dummy uses normal validated guard actions',()=>{
 const slow=create({speed:.5,behavior:'idle'}),normal=create({behavior:'idle'});advance(slow,2);advance(normal,2);assert.ok(Math.abs(normal.clock-2*slow.clock)<.02);
 const guard=create({behavior:'guard',enemy:{infiniteAura:true}});guard.started=true;advance(guard,.1);assert.equal(guard.e.act.move,'guard');
});
test('practice opens every move at level 1, swaps slots, remembers them per Monari and applies them mid-duel',async()=>{
 const {practiceLoadout,practiceKnown,practiceTechniques,setPracticeMove,resetPracticeMoves,isDefault,practiceMovesView}=await import('../v2/practice-moves.js');const {defaultLoadout,moveLibrary}=await import('../v2/loadouts.js');
 const kept=new Map(),store:any={getItem:(k:string)=>kept.get(k)??null,setItem:(k:string,v:string)=>kept.set(k,v)},id='fernix';
 assert.deepEqual(practiceLoadout(id,store),defaultLoadout(id));const last=moveLibrary(id).filter((t:any)=>t.available).at(-1);assert.ok(last.level>30);
 setPracticeMove(id,1,last.id,store);assert.equal(practiceLoadout(id,store)[1],last.id);assert.equal(isDefault(id,store),false);assert.deepEqual(practiceLoadout('miko',store),defaultLoadout('miko'));
 const before=practiceLoadout(id,store);setPracticeMove(id,0,last.id,store);const after=practiceLoadout(id,store);assert.equal(after[0],last.id);assert.equal(after[1],before[0]);assert.equal(new Set(after).size,4);
 setPracticeMove(id,9,last.id,store);setPracticeMove(id,0,'nope',store);assert.deepEqual(practiceLoadout(id,store),after);
 assert.ok(practiceTechniques(id,store).every((t:any)=>t.level<=1||defaultLoadout(id).includes(t.id)));const view=practiceMovesView(id,1,'Wind',store);assert.match(view,/class="mv is-on"/);assert.match(view,/Cyclone Frond/);assert.doesNotMatch(view,/undefined/);
 const d=new Duel(id,'droplet','practice',events,[],{practice:{behavior:'idle',player:{infiniteAura:true}},loadouts:{[id]:after},known:{[id]:practiceKnown(id)},random:()=>.5});assert.equal(d.p.techniques[0].id,last.id);assert.ok(d.move('tech0'));advance(d,4);
 const seen=d.rosterRevision;d.setMoves(defaultLoadout(id),practiceKnown(id));assert.ok(d.rosterRevision>seen);assert.deepEqual(d.p.techniques.map((t:any)=>t.id),defaultLoadout(id));assert.deepEqual(d.p.cooldowns,[0,0,0,0]);
 resetPracticeMoves(id,store);assert.ok(isDefault(id,store));
});
test('a deep Aura reserve pays for more moves and refills faster than a shallow one',()=>{
 const fight=(id:string)=>new Duel(id,'droplet','practice',events,[],{practice:{behavior:'idle',enemy:{infiniteHP:true}},random:()=>.5});const deep=fight('bloomfawn'),shallow=fight('voltigra');
 assert.ok(deep.p.auraMax>=1.5*shallow.p.auraMax);assert.equal(statAt('aura',monari.bloomfawn.stats.aura,deep.p.level),deep.p.auraMax);assert.ok(deep.p.aura>shallow.p.aura);
 for(const d of [deep,shallow]){d.p.aura=0;advance(d,5);}assert.ok(deep.p.aura>shallow.p.aura*1.3);
 for(const d of [deep,shallow]){d.p.aura=d.p.auraMax-1;advance(d,5);assert.equal(d.p.aura,d.p.auraMax,'never over the tank');}
});
