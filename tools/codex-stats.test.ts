// Every page of the Codex shows the same thing: fully grown, at level 100, whether it is a partner or not.
import './balance-dom.mjs';
import test from 'node:test';import assert from 'node:assert/strict';
import {ids,monari} from '../v2/data.js';import {codexEntryView} from '../v2/rpg-views.js';import {createCampaign,selectStarter,joinPartner} from '../v2/campaign.js';
import {rated,sheetAtLevel,totalOf,STATS} from '../v2/stat-sheet.js';import {highestStage} from '../v2/stages.js';import {tierOf} from '../v2/rarity.js';
import {setAdmin} from '../v2/viewer.js';
setAdmin(true); // every stage is open to an admin
test('all stats in the Codex are the ones at level 100, and it says so',()=>{
 const save:any=createCampaign();selectStarter(save,'umbrelette');for(const id of ids)joinPartner(save,id,12);const none:any=createCampaign();
 for(const id of ids){let before=0;for(let stage=1;stage<=highestStage(id);stage++){
  const now=rated(sheetAtLevel(id,100,stage,monari[id].stats)),total=totalOf(now);assert.ok(total>before,id+' grows at stage '+stage);before=total;
  for(const who of [save,none]){const page=codexEntryView(who,id,{stage}),shown=[...page.split('dex-table')[0].matchAll(/<b[^>]*>(\d+)<\/b>/g)].map(m=>Number(m[1]));
   assert.match(page,/maxed out, at level 100/,id);for(const [key] of STATS as any)assert.ok(page.includes('>'+(now as any)[key]+'<'),id+' stage '+stage+' '+key);assert.ok(page.includes('>'+total+'<'),id+' stage '+stage+' total '+shown);}
 }assert.equal(before,tierOf(id).total,id);}
});
