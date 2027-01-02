import { tierOf } from './rarity.js';
import {abilitiesOf,abilityUnlocked,activeAbility,unlockText} from './abilities.js';
import {anchorStage,openStage} from './stages.js';
import {BONDERS,bonderEncounter,recordBonderWin} from './bonders.js';
import {ids,monari,starterIds} from './data.js';
import {cleanStages,meetMonari} from './viewer.js';
import {partnerRecord,levelHealth,migratePartners,awardExperience} from './progression.js';
import {REGIONS,region,regionId} from './regions.js';
import {SECRETS,cleanOpened,homeOf,isOpen} from './secrets.js';
import {arrival,walkable} from './maps/build.js';
import {createStory,migrateStory} from './story/engine.js';
import {STARTER_KIT,cleanBag,cleanFinds} from './items.js';
import {migrateMet,migrateRecords,writeRecord} from './records.js';
import {normalizeLoadout,moveLibrary,opponentLoadout} from './loadouts.js';
// Which version of the learnsets a save was made with.
export const LESSONS=4;
export const PARTY_LIMIT=4;
export const SAVE_KEY='monarium:first-rift:2';
const valid=id=>ids.includes(id);
const count=n=>Number.isFinite(Number(n))?Math.max(0,Math.min(9999,Math.floor(Number(n)))):0;
const list=value=>Array.isArray(value)?[...new Set(value.filter(valid))]:[];
export function createCampaign(){return {version:2,campaignRevision:1,worldRevision:3,bonderRevision:4,avatar:'player',map:'town',stage:0,starter:null,active:null,team:[],collection:[],partners:{},loadouts:{},health:{},seen:[],seenStages:{},researched:[],wins:0,erixWins:0,amariWins:0,trainerWins:0,bonderWins:{},records:{},met:[],known:{},abilities:{},anchors:{},items:{},finds:{},gifts:[],lessons:LESSONS,ids:IDS,renzoDone:false,rescued:false,story:createStory(),...REGIONS.town.spawn};}
// Dark Vivix shipped for a few hours as "Fire Vivix". Saves from then keep him,
// and his old ID stays free for the real Fire Vivix.
// Version 3: the Aether type is called Cosmic, and its shared moves with it.
// Version 4: two lines got their young forms. Voltigra grows out of Voltabby, Gravarok out of Gravlet.
export const IDS=4;
const RENAMED=[[2,/(^|:)vivix-fire(?=$|-)/,'$1vivix-dark'],[3,/^library-aether-/,'library-cosmic-'],[4,/(^|:)voltigra(?=$|-)/,'$1voltabby'],[4,/(^|:)gravarok(?=$|-)/,'$1gravlet']];
function rename(source){
 const from=Number(source.ids)||1,steps=RENAMED.filter(([version])=>version>from),swap=text=>steps.reduce((t,[,was,now])=>t.replace(was,now),text);
 const text=JSON.stringify(source,(key,value)=>value&&typeof value==='object'&&!Array.isArray(value)?Object.fromEntries(Object.entries(value).map(([k,v])=>[swap(k),v])):typeof value==='string'?swap(value):value);
 return JSON.parse(text);
}
export function migrateCampaign(source){
 if(!source||source.version!==2||typeof source!=='object')return null;
 if(source.ids!==IDS)source=rename(source);
 const next=createCampaign(),starter=valid(source.starter)?source.starter:null;
 const collection=[...new Set([...(starter?[starter]:[]),...list(source.collection),...list(source.team)])];
 let team=list(source.team).filter(id=>collection.includes(id)).slice(0,PARTY_LIMIT);if(!team.length&&starter)team=[starter];
 const map=source.campaignRevision===1?regionId(source.map):'town';
 const renzoDone=source.campaignRevision===1?Boolean(source.renzoDone):source.stage>=3;
 const partners=migratePartners(collection,starter,source.partners);
 const known=knownMoves(collection,partners,source);
 const health=Object.fromEntries(collection.map(id=>{const max=levelHealth(monari[id].stats.hp,partners[id].level),hp=source.health?.[id];return[id,Number.isFinite(hp)?Math.max(0,Math.min(max,Math.floor(hp))):max]}));
 return {...next,starter,collection,team,partners,known,loadouts:Object.fromEntries(collection.map(id=>[id,normalizeLoadout(id,source.loadouts?.[id],partners[id].level,known[id])])),abilities:pickAbilities(collection,partners,source.abilities),anchors:Object.fromEntries(collection.map(id=>[id,anchorStage(id,partners[id].level,source.anchors?.[id])])),items:source.items?cleanBag(source.items):starter?{...STARTER_KIT}:{},finds:cleanFinds(source.finds),...(cleanOpened(source.opened).length?{opened:cleanOpened(source.opened)}:{}),gifts:source.items?(Array.isArray(source.gifts)?source.gifts.filter(g=>typeof g==='string').slice(0,60):[]):starter?['kit']:[],lessons:LESSONS,health,map,renzoDone,stage:starter?(renzoDone?2:1):0,active:team.includes(source.active)?source.active:team[0]||null,seen:[...new Set([...list(source.seen),...collection])],seenStages:cleanStages(source.seenStages,list(source.seen)),researched:list(source.researched),wins:count(source.wins),erixWins:count(source.erixWins),amariWins:count(source.amariWins),trainerWins:count(source.trainerWins),bonderWins:Object.fromEntries(Object.keys(BONDERS).filter(id=>!['amari','erix'].includes(id)&&(Object.hasOwn(source.bonderWins||{},id)||(id==='sera'&&count(source.trainerWins)>0))).map(id=>[id,count(source.bonderWins?.[id]??(id==='sera'?source.trainerWins:0))])),records:migrateRecords(source),met:migrateMet(source),rescued:Boolean(source.rescued),story:migrateStory(source.story),...(source.worldRevision===3&&walkable(map,source.x,source.y)?{x:source.x,y:source.y}:region(map).spawn)};
}
// Moves have got new levels twice. Whatever a partner had already learned by then,
// it still knows.
function knownMoves(collection,partners,source){return Object.fromEntries(collection.map(id=>{const library=moveLibrary(id),valid=list=>[...new Set(Array.isArray(list)?list:[])].filter(key=>library.some(t=>t.id===key&&t.available));
 return[id,source.lessons===LESSONS?valid(source.known?.[id]):valid([...(source.known?.[id]||[]),...library.filter(t=>t.available&&t.level>partners[id].level&&(source.lessons===3?t.thirdLevel:source.lessons===2?t.secondLevel:Math.min(t.firstLevel,t.secondLevel))<=partners[id].level).map(t=>t.id)])];}));}
const pickAbilities=(collection,partners,chosen)=>Object.fromEntries(collection.map(id=>[id,activeAbility(monari,id,partners[id],chosen?.[id]).id]));
export function chooseAbility(save,id,key){const ability=save.collection.includes(id)&&abilitiesOf(monari,id).find(a=>a.id===key);if(!ability)return 'Unknown ability.';if(!abilityUnlocked(ability,save.partners[id]))return ability.name+': '+unlockText(ability)+'.';(save.abilities||={})[id]=key;return '';}
export function reanchor(save,id,stage){if(!save.collection.includes(id)||anchorStage(id,save.partners[id].level,stage)!==stage)return 'This stage is not open yet.';(save.anchors||={})[id]=stage;return '';}
export function maximumHP(save,id){return levelHealth(monari[id].stats.hp,save.partners[id].level);}
// Whoever has fainted rests at the bottom of the team, and the next one in line leads and
// walks along (the creator's rule, Dec 30). With nobody awake the order stays as it is.
export function restFainted(save){
 const awake=save.team.filter(id=>save.health[id]>0);if(!awake.length)return false;
 const lead=awake.includes(save.active)?save.active:awake[0],changed=lead!==save.active;
 save.team=[...awake,...save.team.filter(id=>!awake.includes(id))];save.active=lead;return changed;
}
export function healTeam(save){for(const id of save.collection)save.health[id]=maximumHP(save,id);}
export function submitResearch(save){const newSpecies=save.seen.filter(id=>!save.researched.includes(id));save.researched.push(...newSpecies);return newSpecies.length;}
const settle=(save,id)=>{(save.known||={})[id]=[];(save.abilities||={})[id]=monari[id].ability.id;(save.anchors||={})[id]=1;};
export function selectStarter(save,id){if(save.starter||!starterIds.includes(id))return false;save.starter=save.active=id;save.team=[id];save.collection=[id];save.partners[id]=partnerRecord(id,{}, {level:5,bondLevel:3});save.loadouts[id]=normalizeLoadout(id,null,5);settle(save,id);save.seen=[id];save.stage=1;healTeam(save);return true;}
export function joinPartner(save,id,level,gender){if(!valid(id)||save.collection.includes(id))return false;save.collection.push(id);settle(save,id);save.loadouts[id]=normalizeLoadout(id,opponentLoadout(id,level),level);save.partners[id]=partnerRecord(id,{}, {level,bondLevel:1,gender});if(save.team.length<PARTY_LIMIT)save.team.push(id);save.health[id]=maximumHP(save,id);if(!save.seen.includes(id))save.seen.push(id);return true;}
export function toggleParty(save,id){if(!save.collection.includes(id))return 'Unknown partner';if(save.team.includes(id)){if(save.team.length===1)return 'Keep at least one field partner';save.team=save.team.filter(other=>other!==id);if(save.active===id)save.active=save.team[0];return '';}if(save.team.length>=PARTY_LIMIT)return 'Four field partners maximum. Move one to reserve first.';save.team.push(id);return '';}
export function changeRegion(save,map){if(!Object.hasOwn(REGIONS,map)||(!save.renzoDone&&map!=='town')||homeOf(map)!==map&&!isOpen(save,homeOf(map)))return false;const from=regionId(save.map);save.map=map;Object.assign(save,arrival(map,from));return true;}
export function encounterOptions(save,kind,record){
 if(record?.story)return record;
 if(kind==='amari'||kind==='erix')return bonderEncounter(save,kind);
 if(record?.trainerId&&Object.hasOwn(BONDERS,record.trainerId))return bonderEncounter(save,record.trainerId);
 if(kind==='renzo')return {id:'flareodon',level:Math.max(5,Math.min(12,save.partners[save.active].level)),bondLevel:2};
 if(kind==='grunt')return {id:'voltkit',level:8,bondLevel:2};
 if(kind==='trainer')return bonderEncounter(save,'sera');
 return record;
}
const learnedNow=(save,id,from,to)=>moveLibrary(id).filter(t=>t.available&&t.level>from&&t.level<=to&&!save.known?.[id]?.includes(t.id));
export function applyBattleResult(save,duel,outcome){
 if(duel.kind==='practice')return [];
 const won=outcome==='win',rewards=[],fresh=(id,from,to)=>learnedNow(save,id,from,to);
 for(const enemy of duel.defeatedEnemies||[])meetMonari(save,enemy.id,enemy.stage);
 for(const fighter of [duel.p,...duel.bench]){
  if(!save.partners[fighter.id])continue;
  const prior=save.partners[fighter.id],oldMax=maximumHP(save,fighter.id);
  const reward=awardExperience(prior,{won,enemyLevel:Math.round(duel.e.level),contribution:fighter.contribution,kind:duel.kind,opponents:duel.enemyTeamSize||1,boost:(duel.encounterRecord?.story?3:1)*tierOf(fighter.id).xp});
  save.partners[fighter.id]=reward.record;
  save.health[fighter.id]=fighter.hp<=0?0:Math.min(maximumHP(save,fighter.id),fighter.hp+maximumHP(save,fighter.id)-oldMax);
  if(reward.xp||reward.bondXP)rewards.push({id:fighter.id,...reward,leveled:reward.record.level>prior.level,learned:moveLibrary(fighter.id).filter(t=>t.available&&t.level>prior.level&&t.level<=reward.record.level).map(t=>t.name),lessons:fresh(fighter.id,prior.level,reward.record.level).filter(t=>!save.loadouts?.[fighter.id]?.includes(t.id)).map(t=>t.id),ready:fresh(fighter.id,prior.level,reward.record.level).filter(t=>save.loadouts?.[fighter.id]?.includes(t.id)).map(t=>({name:t.name,slot:save.loadouts[fighter.id].indexOf(t.id)+1})),stage:openStage(fighter.id,reward.record.level)>openStage(fighter.id,prior.level)?openStage(fighter.id,reward.record.level):0,ability:abilitiesOf(monari,fighter.id).find(a=>abilityUnlocked(a,reward.record)&&!abilityUnlocked(a,prior))?.id||''});
 }
 meetMonari(save,duel.e.id,duel.e.stage);
 writeRecord(save,duel,won);
 if(won){save.wins++;if(duel.kind==='renzo'){save.renzoDone=true;save.stage=2;healTeam(save);}if(duel.encounterRecord?.trainerId)recordBonderWin(save,duel.encounterRecord.trainerId);else if(duel.kind==='amari'||duel.kind==='erix')recordBonderWin(save,duel.kind);else if(duel.kind==='trainer')recordBonderWin(save,'sera');if(duel.kind==='grunt')save.rescued=true;if(duel.encounterRecord?.story&&!duel.encounterRecord.noRest)healTeam(save);}
 restFainted(save);
 return rewards;
}
export function fieldObjective(save){
 if(!save.starter)return ['Starter Town','Say hi to the three Monari and choose your partner','camp'];
 if(!save.renzoDone)return ['Field-readiness spar','Meet Renzo at the training court','arena'];
 if(save.map==='forest')return !save.rescued?['Soulwood Glade','Check out the Obelisk Order’s camp','grunt']:!save.amariWins?['Amari’s challenge','Find Amari on the old stone terrace','amari']:['Soulwood survey','Look for wild Monari in the tall grass','scout'];
 if(save.map==='coast')return !save.erixWins?['Erix’s challenge','Meet Erix on the observation terrace','erix']:['Prism Coast survey','Look for wild Monari in the tall grass','scout'];
 if(save.map==='crown'&&save.story?.done&&!save.bonderWins?.vaelor)return ['Ember Crown',save.story.flags?.met_vaelor?'Beat Vaelor at the top of the mountain':'Somebody is standing at the top of the mountain','vaelor'];
 const hidden=homeOf(save.map);if(hidden!==save.map)return [region(save.map).name,'Look for rare Monari. The rarest ones live in the grass that shines',hidden];
 if(save.map==='meadow')return ['Sunpetal survey','Look for wild Monari, or duel Iris','scout'];
 if(save.map==='ridge')return ['Cinder Ridge survey','Look for wild Monari, or duel Niko','scout'];
 if(save.map==='fen')return ['Aether Fen survey','Look for wild Monari, or duel Lea','scout'];
 if(save.rescued&&save.amariWins&&save.erixWins)return ['Field assignment complete','Visit Dr. Ellis to heal your team','camp'];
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
