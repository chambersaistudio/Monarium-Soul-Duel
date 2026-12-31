// The creator's idea (Dec 30): attacks flow into each other. Aura and cooldowns are the limit.
import './balance-dom.mjs';
import test from 'node:test';import assert from 'node:assert/strict';
const load=async()=>{const {Duel}=await import('../v2/duel.js') as any,{monari}=await import('../v2/data.js') as any,{combatPose}=await import('../v2/combat-rules.js') as any,{practiceLibrary}=await import('../v2/practice-moves.js') as any;
 const duel=(id:string,moves?:string[])=>{const d:any=new Duel(id,'droplet','wild2',{hint(){},finish(){}},[],{partners:{[id]:{level:50,bondLevel:6}},enemy:{level:50}});d.ai=Infinity;d.started=true;d.random=()=>.5;d.p.aura=d.p.auraMax;d.e.max=d.e.hp=1e6;if(moves)d.p.techniques=moves.map(m=>practiceLibrary(id).find((t:any)=>t.id===m));return d;};
 const run=(d:any,s:number)=>{for(let i=0;i<s*120;i++){d.update(1/120);d.ai=Infinity;}};return {duel,run,monari,combatPose};};
test('a second shot leaves while the first one is still flying',async()=>{const {duel,run}=await load();const d=duel('pyrumew');const {practiceLibrary}=await import('../v2/practice-moves.js') as any;d.p.techniques=[...['Thought Flame','Gloom Dart'].map(n=>practiceLibrary('pyrumew').find((t:any)=>t.name===n)),...d.p.techniques.slice(2)];const shots=['tech0','tech1'];
 assert.ok(d.move(shots[0]));run(d,.05);assert.equal(d.move(shots[1]),false,'too early: kept');assert.equal(d.queued?.input,shots[1]);run(d,.32);
 assert.equal(d.projectiles.length,2,'both are in the air');assert.equal(d.p.act.chain,1);assert.equal(d.queued,null);});
test('a run-up can turn into something else, and half its Aura comes back',async()=>{const {duel,run,combatPose}=await load();const d=duel('pyrumew');const rush=d.p.techniques.findIndex((t:any)=>/Phantom Kick/.test(t.name)),shot=d.p.techniques.findIndex((t:any)=>/Thought Flame/.test(t.name));
 const full=d.p.aura;assert.ok(d.move('tech'+rush));run(d,.2);assert.equal(d.p.act.phase,'approach');const x=combatPose(d.p).x;assert.ok(x>d.p.homeX+.03,'on its way');const before=d.p.aura;
 assert.ok(d.move('tech'+shot));assert.equal(d.p.act.kind,'projectile');assert.ok(Math.abs(combatPose(d.p).x-x)<.001,'it fires from where it is');
 const cost=d.p.techniques[shot].cost,run2=d.p.techniques[rush].cost;assert.ok(Math.abs(before-d.p.aura-(cost-Math.round(run2/2)))<1.5);assert.ok(d.p.cooldowns[rush]<=1.5);assert.ok(d.p.aura<full);
 run(d,.9);assert.ok(Math.abs(combatPose(d.p).x-d.p.homeX)<.01,'and drops back to its side');});
test('nothing comes out of a Soul Burst, and plain attacks still wait for each other',async()=>{const {duel,run}=await load();const d=duel('miko');d.p.burst=100;assert.ok(d.move('signature'));run(d,.6);if(d.p.act){assert.equal(d.move('tech0'),false);assert.ok(!d.queued);}
 const e=duel('miko');assert.ok(e.move('strike'));run(e,.5);const a=e.p.act;e.move('strike');assert.equal(e.p.act,a,'the next jab waits');});
test('without Aura there is no chain, and each link hits for less',async()=>{const {duel,run}=await load();const {chainShare}=await import('../v2/flow.js') as any;const d=duel('pyrumew');d.p.aura=d.p.techniques[0].cost+5;assert.ok(d.move('tech0'));run(d,.4);assert.equal(d.move('tech3'),false);assert.ok(!d.queued);
 assert.equal(chainShare({chain:0}),1);assert.ok(chainShare({chain:1})<1&&chainShare({chain:2})<chainShare({chain:1})&&chainShare({chain:9})>=.55);});
test('whoever missed can press on, but not hide behind a guard',async()=>{const {follows}=await import('../v2/flow.js') as any;const act={kind:'projectile',move:'cast',technique:{},shots:[.3],shotIndex:1,contacts:[.5],t:1,duration:1.4,after:.3,opened:true};
 assert.equal(follows(act,'guard'),'');assert.equal(follows(act,'tech1'),'after');assert.equal(follows({...act,opened:false},'guard'),'after');});
