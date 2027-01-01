// The creator's rule (Jan 1): a new player meets Monari by playing. Nothing unmet is in the Codex,
// on the map or in practice, not even as a shape. Only an admin sees everything.
import './balance-dom.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createCampaign,migrateCampaign,selectStarter,applyBattleResult} from '../v2/campaign.js';
import {adminAccount,isHidden,meetMonari,practicePool,PRACTICE_FIRST,setAdmin,setLaunchView,launchView} from '../v2/viewer.js';
import {codexEntryView,codexView,partnerView} from '../v2/rpg-views.js';
import {mapView,settingsView} from '../v2/menu-views.js';
import {DEX} from '../v2/rpg.js';
import {ids,monari} from '../v2/data.js';
import {REGIONS,wildOf} from '../v2/regions.js';
const all:any={search:'',filter:'all'},game=()=>{const s:any=createCampaign();selectStarter(s,'droplet');return s;},entries=(html:string)=>[...html.matchAll(/data-do="entry-([^"]+)"/g)].map(m=>m[1]);
test('somebody without an admin account is a player',()=>{assert.equal(launchView(),true);for(const user of [null,undefined,{},{publicMetadata:{}},{unsafeMetadata:{role:'admin'}},{publicMetadata:{role:'player'}}])assert.equal(adminAccount(user as any),false);assert.equal(adminAccount({publicMetadata:{role:'admin'}} as any),true);});
test('a player’s Codex holds only who they met, and no shape or name of anybody else',()=>{
 const s=game(),html=codexView(s,all);assert.deepEqual(entries(html),['droplet']);assert.doesNotMatch(html,/is-dark|\?\?\?|in all/);
 const names=new Set(DEX.filter(f=>f.id!=='droplet').map(f=>f.key));for(const key of names)assert.ok(!html.includes('/'+key+'/'),key);
 assert.deepEqual(entries(codexView(null as any,all)),[]);assert.match(codexView(null as any,all),/Nobody in here yet/);
 meetMonari(s,'umbrelette');assert.deepEqual(entries(codexView(s,all)).sort(),['droplet','umbrelette']);
});
test('later stages stay a secret until they were fought or reached',()=>{
 const s=game(),later=DEX.filter(f=>f.id==='umbrelette'&&f.stage>1);meetMonari(s,'umbrelette');
 for(const f of later){assert.ok(!codexView(s,all).includes('entry-'+f.key));assert.ok(!codexEntryView(s,'umbrelette',{stage:f.stage}).includes(f.name),f.name);}
 const own=partnerView(s,'droplet','stages');for(const f of DEX.filter(f=>f.id==='droplet'&&f.stage>1))assert.ok(!own.includes(f.name)&&!own.includes('/'+f.key+'/'),f.name);
 const duel:any={kind:'bonder',p:{id:'none'},bench:[],defeatedEnemies:[],e:{id:'umbrelette',stage:2,level:30},encounterRecord:{}};applyBattleResult(s,duel,'loss');
 assert.ok(entries(codexView(s,all)).includes(later.find(f=>f.stage===2)!.key));assert.equal(isHidden(s,'umbrelette',3),true);
 const again:any=migrateCampaign(structuredClone(s));assert.deepEqual(again.seenStages,{umbrelette:2});
});
test('the map says how many are left to find, and not which',()=>{const s=game();s.renzoDone=true;for(const at of Object.keys(REGIONS)){const html=mapView(s,at);for(const [id] of wildOf(at))if(id!=='droplet')assert.ok(!html.includes(monari[id].name)||!html.includes('/'+id+'/'),id);}assert.match(mapView(s,'forest'),/to find/);});
test('practice opens with six, and everybody met in any saved game joins them',()=>{
 assert.deepEqual([...PRACTICE_FIRST].sort(),['droplet','flarepaw','miko','sproutodon','umbrelette','uvee']);assert.equal(practicePool([]).length,6);
 const a=game(),b=game();meetMonari(a,'voltkit');meetMonari(b,'lavyke');assert.deepEqual(practicePool([a,null,b]).sort(),[...PRACTICE_FIRST,'lavyke','voltkit'].sort());
});
test('an admin sees all of it, and can look at the game like a player',()=>{
 setAdmin(true);const s=game();assert.equal(launchView(),false);assert.equal(entries(codexView(s,all)).length,DEX.length);assert.equal(practicePool([s]).length,ids.length);assert.match(settingsView({} as any,''),/See it like a player/);
 const store=globalThis.localStorage as any,was=store.getItem;store.getItem=(key:string)=>key==='monarium:launch-view'?'on':null;assert.equal(launchView(),true);assert.equal(entries(codexView(s,all)).length,1);store.getItem=was;
 setAdmin(false);setLaunchView(false);assert.equal(launchView(),true);assert.doesNotMatch(settingsView({} as any,''),/See it like a player/);
});
