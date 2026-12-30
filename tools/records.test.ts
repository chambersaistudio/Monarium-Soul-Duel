import './balance-dom.mjs';
import test from 'node:test';import assert from 'node:assert/strict';
import {createCampaign,migrateCampaign,selectStarter} from '../v2/campaign.js';
import {PEOPLE,meet,metPeople,recordOf,writeRecord} from '../v2/records.js';import {recordsView,personView,mapView,menuView} from '../v2/menu-views.js';import {teamView,codexView,isHidden} from '../v2/rpg-views.js';
import {BASIC_WORDS,MOVE_WORDS,ABILITY_WORDS,MONARI_WORDS,STAGE_WORDS} from '../v2/words.js';import {CHAPTERS} from '../v2/story/chapters.js';
const save=()=>{const s:any=createCampaign();selectStarter(s,'droplet');return s;};
test('battle records keep wins, losses and the level each duel was fought at, and survive a reload',()=>{
 const s=save(),duel:any={kind:'renzo',e:{level:12},encounterRecord:{}};writeRecord(s,duel,true);writeRecord(s,duel,true);writeRecord(s,duel,false);const r=recordOf(s,'renzo');assert.deepEqual([r.won,r.lost],[2,1]);assert.deepEqual(r.levels[12],[2,1]);
 const again:any=migrateCampaign(structuredClone(s));assert.deepEqual(recordOf(again,'renzo'),r);meet(again,'renzo');assert.match(recordsView(again,{search:'ren',filter:'All'}),/person-renzo/);assert.match(personView(again,'renzo'),/2 wins/);assert.ok(metPeople(again).size>=1);
});
test('nobody the story keeps back is named before you meet them',()=>{const html=recordsView(save(),{search:'',filter:'All'});for(const p of PEOPLE.filter((p:any)=>p.secret))assert.ok(!html.includes(p.name),p.key);});
test('menus, map, team and Codex draw without leaking code',()=>{const s=save();for(const html of [menuView(s),mapView(s,'town'),teamView(s),codexView(s,{search:'',filter:'all'}),recordsView(s,{search:'',filter:'All'})])assert.ok(!/undefined|NaN|\[object/.test(html));});
test('player-facing words are whole sentences without rulebook talk',()=>{
 const odd=/\b(technique|cooldown|percentage point|contact|budget|recovery|disruption|chip damage|readable|kinetic)\b/i;
 for(const [name,text] of Object.entries({...BASIC_WORDS,...MOVE_WORDS,...ABILITY_WORDS,...MONARI_WORDS,...STAGE_WORDS}) as any){assert.match(text,/^[A-Z0-9].*[.!)]$/,name);assert.doesNotMatch(text,odd,name);assert.ok(text.length<=190,name+' '+text.length);}
 assert.ok(CHAPTERS.length>=8);
});
