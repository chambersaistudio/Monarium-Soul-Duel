import './balance-dom.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createCampaign,selectStarter} from '../v2/campaign.js';
import {BEATS} from '../v2/story/chapters.js';
import {CAST,PILLARS} from '../v2/story/cast.js';
import {beatOf,lostTo,SAY,spotOf,storyFight,storyOf,WON} from '../v2/story/engine.js';
import {REGIONS} from '../v2/regions.js';
import {BONDERS,bonderEncounter} from '../v2/bonders.js';
import {COMPANY} from '../v2/story/company.js';
import {hasWalk} from '../v2/walkers.js';
const at=(id:string)=>{const save:any=createCampaign();selectStarter(save,'droplet');save.renzoDone=true;const story=storyOf(save);story.at=(BEATS as any[]).findIndex(b=>b.id===id);story.step=SAY;save.map=(BEATS as any[])[story.at].map;return save;};
test('a lost story duel never starts again by itself, whoever it was against',()=>{
 for(const beat of (BEATS as any[]).filter(b=>b.fight)){const save=at(beat.id);if(beatOf(save)?.id!==beat.id)continue;const before=(spotOf(save) as any)?.reach;assert.equal(before,beat.auto||0,beat.id);storyOf(save).heard=beat.id;assert.ok(lostTo(save),beat.id);assert.equal((spotOf(save) as any).reach,0,beat.id);storyOf(save).step=WON;assert.ok(!lostTo(save));}
});
test('there is a place to wake up on every map with a story duel, away from whoever won it',()=>{
 for(const beat of (BEATS as any[]).filter(b=>b.fight&&b.fight.kind!=='renzo')){const marks=(REGIONS as any)[beat.map].landmarks,spot=beat.map==='town'?marks.camp:marks.rest;assert.ok(spot,beat.id+' on '+beat.map);}
 const main=readFileSync(new URL('../v2/main.js',import.meta.url),'utf8');assert.match(main,/else toCheckpoint\(\);/);
});
test('the first time you meet them, everybody starts in the first stage',()=>{
 for(const id of ['taren','marina','vaela','cade','zyren']){const beat=(BEATS as any[]).find(b=>b.fight?.pillar===id),save=at(beat.id);save.partners.droplet.level=60;for(const mate of (storyFight(save,beat) as any).record.team)assert.equal(mate.anchor,1,id+' '+mate.id);for(const id2 of (PILLARS as any)[id].team)assert.ok((BONDERS as any)[id].team.includes(id2));}
 assert.equal((bonderEncounter({bonderWins:{}} as any,'vaela') as any).team[0].anchor,3,'and comes back grown');
});
test('Vaela brings her whole team, and Puffri walks with her',()=>{
 assert.deepEqual([...PILLARS.vaela.team].sort(),[...(BONDERS as any).vaela.team].sort());assert.equal(PILLARS.vaela.team.at(-1),'puffri');assert.equal(COMPANY.vaela,'puffri');assert.ok(hasWalk('puffri'));assert.ok(CAST.vaela);
});
