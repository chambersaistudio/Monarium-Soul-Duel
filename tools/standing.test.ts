import './balance-dom.mjs';
import test from 'node:test';import assert from 'node:assert/strict';
import {createCampaign,selectStarter} from '../v2/campaign.js';import {LADDER,STEPS,playerRank,plateOf,standingOf,standingRow} from '../v2/standing.js';
import {CAST} from '../v2/story/cast.js';import {PEOPLE} from '../v2/records.js';
test('the player climbs with seals and levels, one step at a time, and never becomes a Pillar',()=>{
 const s:any=createCampaign();selectStarter(s,'droplet');assert.equal(playerRank(s).name,'Field Bonder');assert.match(playerRank(s).need,/1 Pillar seal/);
 const p=s.partners.droplet;p.level=100;assert.equal(playerRank(s).tier,1,'levels alone are not enough');
 s.story.seals=['terrain'];assert.equal(playerRank(s).name,'Ranger');s.story.seals=['terrain','water','wind'];assert.equal(playerRank(s).name,'Vanguard');
 s.story.seals=['terrain','water','wind','fire','thunder'];assert.equal(playerRank(s).name,'Guardian');assert.equal(playerRank(s).next,'');p.level=20;assert.equal(playerRank(s).name,'Ranger');assert.equal(STEPS.length,LADDER.length-1);});
test('everybody on a name plate has a title or a status',()=>{
 for(const p of PEOPLE)assert.ok(standingRow(p.key,20),p.key);for(const c of Object.values(CAST) as any)if(c.sprite)assert.ok(plateOf(c.sprite),c.name);
 for(const c of Object.values(CAST) as any)if(c.title)assert.equal(plateOf(c.sprite),c.title);
 assert.equal(standingOf('sera',8).status,'Field Bonder');assert.equal(standingOf('sera',26).status,'Vanguard','they climb as they train');assert.equal(standingOf('dwayne',99).status,'Freelancer');assert.equal(standingOf('blackhawk',5).title,'King of the Skies');});
