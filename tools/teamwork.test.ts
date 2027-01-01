import './balance-dom.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {Duel} from '../v2/duel.js';
import {BONDERS,bonderEncounter} from '../v2/bonders.js';
import {brings,stepsIn,switchIn,SWITCHES} from '../v2/teamwork.js';
import {moveLibrary} from '../v2/loadouts.js';
const events:any={hint(){},finish(){}};
const fight=(seed=7)=>{const record:any=bonderEncounter({bonderWins:{}} as any,'taren');const d:any=new Duel('flarepaw',record.id,'bonder',events,['flarepaw'],{seed,partners:{flarepaw:{level:45,bondLevel:6}},enemy:{id:record.id,level:record.level,bondLevel:record.bondLevel},enemyTeam:record.team,skill:record.skill,teamwork:record.teamwork} as any);d.started=true;return d;};
test('Taren fields Flora Vivix, Noctyst, Gravlet and Mosslet, and Vivix really brings its support',()=>{
 assert.deepEqual((BONDERS as any).taren.team,['noctyst','vivix-flora','gravlet','mosslet']);const d=fight();assert.ok(d.teamwork);
 const want=(brings('taren','vivix-flora') as any).loadout;assert.deepEqual(d.enemyBench[0].techniques.map((t:any)=>t.id),want);for(const id of want)assert.ok((moveLibrary as any)('vivix-flora').some((t:any)=>t.id===id&&t.level<=100),id);
});
test('the healer steps in for a hurt teammate, leaves a gift, and the teammate comes back to it',()=>{
 const d=fight();const noctyst=d.e,vivix=d.enemyBench[0];
 assert.equal(stepsIn(d),null);noctyst.hp=noctyst.max*.4;assert.ok(switchIn(d));assert.equal(d.e,vivix);assert.equal(d.enemyBench.length,3);
 for(let i=0;i<60*3&&!d.gifts?.e;i++)d.update(1/60);assert.ok(d.gifts.e>0,'it heals right away');d.ai=Infinity;for(let i=0;i<60*4;i++)d.update(1/60);
 const before=noctyst.hp;assert.ok(switchIn(d));assert.equal(d.e,noctyst);assert.ok(noctyst.hp>before+noctyst.max*.3);assert.equal(d.gifts.e,0);
});
test('a whole duel against the team ends, and it never switches more than the limit',()=>{
 let used=0;for(const seed of [3,11,29,41]){const d=fight(seed);d.p.max=d.p.hp=6000;const seen=new Set();let t=0;for(;t<60*600&&!d.over;t++){if(d.act!==d.p.act&&t%40===0)d.move(t%80?'strike':'tech'+(t/80%4|0));if(d.e.act?.technique)seen.add(d.e.act.technique.id);d.update(1/60);}assert.ok(d.over,'seed '+seed);assert.ok((d.switches||0)<=SWITCHES);used+=d.switches||0;if(process.env.SHOW)console.log(seed,d.over,(t/60).toFixed(0)+'s','switches',d.switches,[...seen].join(' '));}
 assert.ok(used>0);
});
