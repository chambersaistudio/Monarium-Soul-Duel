import {BONDERS,bonderEncounter,recordBonderWin} from './bonders.js';
import {ids,monari,starterIds} from './data.js';
import {partnerRecord,levelHealth,migratePartners,awardExperience} from './progression.js';
import {REGIONS,region,regionId} from './regions.js';
import {normalizeLoadout,moveLibrary} from './loadouts.js';
export const PARTY_LIMIT=4;
export const SAVE_KEY='monarium:first-rift:2';
const valid=id=>ids.includes(id);
const count=n=>Number.isFinite(Number(n))?Math.max(0,Math.min(9999,Math.floor(Number(n)))):0;
const list=value=>Array.isArray(value)?[...new Set(value.filter(valid))]:[];
export function createCampaign(){return {version:2,campaignRevision:1,worldRevision:2,bonderRevision:4,avatar:'player',map:'town',stage:0,starter:null,active:null,team:[],collection:[],partners:{},loadouts:{},health:{},seen:[],researched:[],wins:0,erixWins:0,amariWins:0,trainerWins:0,bonderWins:{},renzoDone:false,rescued:false,...REGIONS.town.spawn};}
export function migrateCampaign(source){
 if(!source||source.version!==2||typeof source!=='object')return null;
 const next=createCampaign(),starter=valid(source.starter)?source.starter:null;
 const collection=[...new Set([...(starter?[starter]:[]),...list(source.collection),...list(source.team)])];
 let team=list(source.team).filter(id=>collection.includes(id)).slice(0,PARTY_LIMIT);if(!team.length&&starter)team=[starter];
 const map=source.campaignRevision===1?regionId(source.map):'town';
 const renzoDone=source.campaignRevision===1?Boolean(source.renzoDone):source.stage>=3;
 const partners=migratePartners(collection,starter,source.partners);
 const health=Object.fromEntries(collection.map(id=>{const max=levelHealth(monari[id].stats.hp,partners[id].level),hp=source.health?.[id];return[id,Number.isFinite(hp)?Math.max(0,Math.min(max,Math.floor(hp))):max]}));
 return {...next,starter,collection,team,partners,loadouts:Object.fromEntries(collection.map(id=>[id,normalizeLoadout(id,source.loadouts?.[id],partners[id].level)])),health,map,renzoDone,stage:starter?(renzoDone?2:1):0,active:team.includes(source.active)?source.active:team[0]||null,seen:[...new Set([...list(source.seen),...collection])],researched:list(source.researched),wins:count(source.wins),erixWins:count(source.erixWins),amariWins:count(source.amariWins),trainerWins:count(source.trainerWins),bonderWins:Object.fromEntries(Object.keys(BONDERS).filter(id=>!['amari','erix'].includes(id)&&(Object.hasOwn(source.bonderWins||{},id)||(id==='sera'&&count(source.trainerWins)>0))).map(id=>[id,count(source.bonderWins?.[id]??(id==='sera'?source.trainerWins:0))])),rescued:Boolean(source.rescued),x:Number.isFinite(source.x)&&source.campaignRevision===1?source.x:region(map).spawn.x,y:Number.isFinite(source.y)&&source.campaignRevision===1?source.y:region(map).spawn.y};
}
export function maximumHP(save,id){return levelHealth(monari[id].stats.hp,save.partners[id].level);}
export function healTeam(save){for(const id of save.collection)save.health[id]=maximumHP(save,id);}
export function submitResearch(save){const newSpecies=save.seen.filter(id=>!save.researched.includes(id));save.researched.push(...newSpecies);return newSpecies.length;}
export function selectStarter(save,id){if(save.starter||!starterIds.includes(id))return false;save.starter=save.active=id;save.team=[id];save.collection=[id];save.partners[id]=partnerRecord(id,{}, {level:5,bondLevel:3});save.loadouts[id]=normalizeLoadout(id,null,5);save.seen=[id];save.stage=1;healTeam(save);return true;}
export function joinPartner(save,id,level){if(!valid(id)||save.collection.includes(id))return false;save.collection.push(id);save.loadouts[id]=normalizeLoadout(id,null,level);save.partners[id]=partnerRecord(id,{}, {level,bondLevel:1});if(save.team.length<PARTY_LIMIT)save.team.push(id);save.health[id]=maximumHP(save,id);if(!save.seen.includes(id))save.seen.push(id);return true;}
export function toggleParty(save,id){if(!save.collection.includes(id))return 'Unknown partner';if(save.team.includes(id)){if(save.team.length===1)return 'Keep at least one field partner';save.team=save.team.filter(other=>other!==id);if(save.active===id)save.active=save.team[0];return '';}if(save.team.length>=PARTY_LIMIT)return 'Four field partners maximum. Move one to reserve first.';save.team.push(id);return '';}
export function changeRegion(save,map){if(!Object.hasOwn(REGIONS,map)||(!save.renzoDone&&map!=='town'))return false;save.map=map;Object.assign(save,region(map).spawn);return true;}
export function encounterOptions(save,kind,record){
 if(kind==='amari'||kind==='erix')return bonderEncounter(save,kind);
 if(record?.trainerId&&Object.hasOwn(BONDERS,record.trainerId))return bonderEncounter(save,record.trainerId);
 if(kind==='renzo')return {id:save.starter==='flarepaw'?'droplet':save.starter==='droplet'?'sproutodon':'flarepaw',level:Math.max(5,Math.min(12,save.partners[save.active].level)),bondLevel:2};
 if(kind==='grunt')return {id:'voltkit',level:8,bondLevel:2};
 if(kind==='trainer')return bonderEncounter(save,'sera');
 return record;
}
export function applyBattleResult(save,duel,outcome){
 if(duel.kind==='practice')return [];
 const won=outcome==='win',rewards=[];
 for(const enemy of duel.defeatedEnemies||[])if(!save.seen.includes(enemy.id))save.seen.push(enemy.id);
 for(const fighter of [duel.p,...duel.bench]){
  if(!save.partners[fighter.id])continue;
  const prior=save.partners[fighter.id],oldMax=maximumHP(save,fighter.id);
  const reward=awardExperience(prior,{won,enemyLevel:duel.e.level,contribution:fighter.contribution,kind:duel.kind,opponents:duel.enemyTeamSize||1});
  save.partners[fighter.id]=reward.record;
  save.health[fighter.id]=fighter.hp<=0?0:Math.min(maximumHP(save,fighter.id),fighter.hp+maximumHP(save,fighter.id)-oldMax);
  if(reward.xp||reward.bondXP)rewards.push({id:fighter.id,...reward,leveled:reward.record.level>prior.level,learned:moveLibrary(fighter.id).filter(t=>t.available&&t.level>prior.level&&t.level<=reward.record.level).map(t=>t.name)});
 }
 if(!save.seen.includes(duel.e.id))save.seen.push(duel.e.id);
 if(won){save.wins++;if(duel.kind==='renzo'){save.renzoDone=true;save.stage=2;healTeam(save);}if(duel.encounterRecord?.trainerId)recordBonderWin(save,duel.encounterRecord.trainerId);else if(duel.kind==='amari'||duel.kind==='erix')recordBonderWin(save,duel.kind);else if(duel.kind==='trainer')recordBonderWin(save,'sera');if(duel.kind==='grunt')save.rescued=true;}
 return rewards;
}
export function fieldObjective(save){
 if(!save.starter)return ['Starter Town','Meet all three partners at Dr. Ellis’s field station','camp'];
 if(!save.renzoDone)return ['Field-readiness spar','Meet Renzo at the eastern training field','arena'];
 if(save.map==='forest')return !save.rescued?['Soulwood Glade','Investigate the Obelisk Order supply post','grunt']:!save.amariWins?['Amari’s challenge','Meet Amari at the old stone terrace','amari']:['Soulwood survey','Scout the grass or return to the field station','scout'];
 if(save.map==='coast')return !save.erixWins?['Erix’s challenge','Meet Erix on the observation terrace','erix']:['Prism Coast survey','Scout the coastal grass and train your team','scout'];
 if(save.map==='meadow')return ['Sunpetal survey','Scout the flower grass or challenge Field Bonder Iris','scout'];
 if(save.map==='ridge')return ['Cinder Ridge survey','Train with Niko or survey the amber grass','scout'];
 if(save.map==='fen')return ['Aether Fen survey','Research the luminous grass or challenge Lea','scout'];
 if(save.rescued&&save.amariWins&&save.erixWins)return ['Field assignment complete','Report your research and restore your team with Dr. Ellis','camp'];
 return ['Your first assignment','Travel to Soulwood Glade or Prism Coast','forest'];
}
export function writeCampaign(storage,save){const text=JSON.stringify(save),previous=storage.getItem(SAVE_KEY);if(previous)storage.setItem(SAVE_KEY+':backup',previous);storage.setItem(SAVE_KEY,text);return true;}
export function readCampaign(storage){for(const key of [SAVE_KEY,SAVE_KEY+':backup']){try{const saved=migrateCampaign(JSON.parse(storage.getItem(key)));if(saved)return saved;}catch{}}return null;}
export function decodeCampaign(text){let saved;try{saved=JSON.parse(text);}catch{throw Error('This file is not a valid Monarium save.');}const next=migrateCampaign(saved);if(!next||!next.starter)throw Error('Choose a First Rift save with an existing partner.');return next;}

// An idle title/practice window must not flush its stale snapshot over another
// window's newer team or loadout when pagehide/visibilitychange fires.
export function createCampaignWriter(storage,initial){
 let snapshot=JSON.stringify(initial);
 return save=>{const next=JSON.stringify(save);if(next===snapshot)return false;writeCampaign(storage,save);snapshot=next;return true;};
}
