import './balance-dom.mjs';
import test from 'node:test';import assert from 'node:assert/strict';
test('no Monari goes past the maximum its stats are shown against',async()=>{
 const {statsAtLevel,LEVEL_CAP}=await import('../v2/practice-view.js') as any,{ids}=await import('../v2/data.js') as any,{stagesOf}=await import('../v2/stages.js') as any,{STATS,TOTAL_MAX,totalOf,rated}=await import('../v2/rpg-views.js') as any;
 let best=0;assert.equal(TOTAL_MAX,1400);for(const id of ids)for(const stage of [1,...stagesOf(id).map((s:any)=>s.stage)]){const s=statsAtLevel(id,LEVEL_CAP,stage);for(const [key,label,,max] of STATS)assert.ok(s[key]<=max,`${id} ${stage}: ${label} ${s[key]} of ${max}`);assert.ok(totalOf(rated(s))<TOTAL_MAX*.85,`${id} ${stage}: ${totalOf(rated(s))} in total, nobody is great at everything`);best=Math.max(best,totalOf(rated(s)));}
 console.log('best total',best);
});
