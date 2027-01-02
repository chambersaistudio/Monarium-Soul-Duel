import './balance-dom.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {Duel} from '../v2/duel.js';
import {BONDERS,bonderEncounter} from '../v2/bonders.js';
import {brings,limitOf,stepsIn,switchIn} from '../v2/teamwork.js';
import {moveLibrary} from '../v2/loadouts.js';
const events:any={hint(){},finish(){}};
const fight=(seed=7)=>{const record:any=bonderEncounter({bonderWins:{}} as any,'taren');const d:any=new Duel('flarepaw',record.id,'bonder',events,['flarepaw'],{seed,partners:{flarepaw:{level:45,bondLevel:6}},enemy:{id:record.id,level:record.level,bondLevel:record.bondLevel},enemyTeam:record.team,skill:record.skill,teamwork:record.teamwork} as any);d.started=true;return d;};
test('Taren fields Verdantis, Noctyst, Flora Vivix and Mosslet, and Vivix really brings its support',()=>{
 assert.deepEqual((BONDERS as any).taren.team,['verdantis','noctyst','vivix-flora','mosslet']);const d=fight();assert.ok(d.teamwork);
 const want=(brings('taren','vivix-flora') as any).loadout;assert.deepEqual(d.enemyBench[1].techniques.map((t:any)=>t.id),want);for(const id of want)assert.ok((moveLibrary as any)('vivix-flora').some((t:any)=>t.id===id&&t.level<=100),id);
});
test('the healer steps in for a hurt teammate, leaves a gift, and the teammate comes back to it',()=>{
 const d=fight();const lead=d.e,vivix=d.enemyBench[1];
 assert.equal(stepsIn(d),null);lead.hp=lead.max*.4;assert.ok(switchIn(d));assert.equal(d.e,vivix);assert.equal(d.enemyBench.length,3);
 for(let i=0;i<60*3&&!d.gifts?.e;i++)d.update(1/60);assert.ok(d.gifts.e>0,'it heals right away');d.ai=Infinity;for(let i=0;i<60*4;i++)d.update(1/60);
 const before=lead.hp;assert.ok(switchIn(d));assert.equal(d.e,lead);assert.ok(lead.hp>before+lead.max*.3);assert.equal(d.gifts.e,0);
});
const zyren=(seed=7)=>{const record:any=bonderEncounter({bonderWins:{}} as any,'zyren');const d:any=new Duel('flarepaw',record.id,'bonder',events,['flarepaw'],{seed,partners:{flarepaw:{level:60,bondLevel:6}},enemy:record.team[0],enemyTeam:record.team,skill:record.skill,teamwork:record.teamwork} as any);d.started=true;return d;};
test('Zyren has the team from the creator’s folder, and Stellison charges the floor before it hands over',()=>{
 assert.deepEqual([...(BONDERS as any).zyren.team].sort(),['boltling','pangnor','stellison','voltiger']);const d=zyren();assert.equal(d.e.id,'stellison');assert.equal(stepsIn(d),null,'first the floor');
 for(let i=0;i<60*8&&!d.ground;i++)d.update(1/60);assert.equal(d.ground?.type,'thunder');for(let i=0;i<60*6&&d.e.id==='stellison';i++)d.update(1/60);
 assert.notEqual(d.e.id,'stellison');assert.ok(d.ground.left>4,'somebody gets to use it');assert.ok(d.e.techniques.some((t:any)=>t.power&&t.element==='Thunder'));
 d.ai=Infinity;d.ground=null;const jelly=d.enemyBench.find((a:any)=>a.id==='stellison');jelly.cooldowns.fill(0);jelly.aura=jelly.auraMax;assert.equal(stepsIn(d),jelly,'and it comes back when the floor is quiet');
});
test('a whole duel against Zyren ends within the limit',()=>{for(const seed of [3,11,29]){const d=zyren(seed);d.p.max=d.p.hp=9000;let t=0;for(;t<60*600&&!d.over;t++){if(t%40===0)d.move(t%80?'strike':'tech'+(t/80%4|0));d.update(1/60);}assert.ok(d.over);assert.ok(d.switches>=1&&d.switches<=3+d.teamwork*2);if(process.env.SHOW)console.log(seed,d.switches,(t/60)|0);}});
test('a whole duel against the team ends, and it never switches more than the limit',()=>{
 let used=0;for(const seed of [3,11,29,41]){const d=fight(seed);d.p.max=d.p.hp=6000;const seen=new Set();let t=0;for(;t<60*600&&!d.over;t++){if(d.act!==d.p.act&&t%40===0)d.move(t%80?'strike':'tech'+(t/80%4|0));if(d.e.act?.technique)seen.add(d.e.act.technique.id);d.update(1/60);}assert.ok(d.over,'seed '+seed);assert.ok((d.switches||0)<=limitOf(d));used+=d.switches||0;if(process.env.SHOW)console.log(seed,d.over,(t/60).toFixed(0)+'s','switches',d.switches,[...seen].join(' '));}
 assert.ok(used>0);
});
