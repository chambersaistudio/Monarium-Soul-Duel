import assert from 'node:assert/strict';
import test,{before} from 'node:test';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createCampaign,selectStarter,joinPartner,migrateCampaign,writeCampaign,readCampaign,applyBattleResult,createCampaignWriter} from '../v2/campaign.js';
import {equipTechnique,moveLibrary,defaultLoadout,normalizeLoadout,equippedTechniques} from '../v2/loadouts.js';
import {orderedPartners,partnerDetails,codexEntries} from '../v2/rpg.js';
import {teamView,partnerView,codexEntryView,codexView} from '../v2/rpg-views.js';
import {ids} from '../v2/data.js';
import {canonicalText,normalizeDisplayTree,protectDisplayVocabulary} from '../v2/vocabulary.js';
import {assertPlayerVocabulary} from './player-vocabulary.mjs';
import {setAdmin} from '../v2/viewer.js';
setAdmin(true); // an admin sees the whole Codex; tools/player-view.test.ts looks at it as a player
Object.assign(globalThis,{Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{addEventListener(){}}});
let Duel:any;before(async()=>{({Duel}=await import('../v2/duel.js'));});
const fresh=(id='droplet')=>{const s=createCampaign();selectStarter(s,id);return s;};
const events={hint(){},finish(){}};
test('the lead is first and highlighted, followed by field partners and reserves without changing relay order',()=>{
 const s=fresh();for(const id of ['flarepaw','miko','pufflet','pangnor'])joinPartner(s,id,8);s.active='miko';const original=[...s.team];assert.deepEqual(orderedPartners(s),['miko','droplet','flarepaw','pufflet','pangnor']);assert.deepEqual(s.team,original);
 const html=teamView(s);assert.ok(html.indexOf('inspect-miko')<html.indexOf('inspect-droplet'));assert.match(html,/mate is-lead/);assert.match(html,/Leads in battle/);assert.doesNotMatch(html,/HP</);assert.match(html,/Reserve/);
});
test('partner summaries show saved health, XP, Bond and actual combat stats and ability',()=>{
 const s=fresh();s.health.droplet=29;s.partners.droplet.xp=37;s.partners.droplet.bondXP=42;
 const details=partnerDetails(s,'droplet'),d=new Duel('droplet','flarepaw','wild',events,s.team,{partners:s.partners,health:s.health,loadouts:s.loadouts});assert.equal(details.max,d.p.max);assert.equal(details.health,d.p.hp);assert.equal(details.stats.attack,60);assert.equal(details.stats.defense,46);assert.equal(details.startingSync,d.p.rhythm);const html=partnerView(s,'droplet');assert.match(html,/29\/92/);assert.match(html,/37\/160/);assert.match(html,/42\/350/);assert.match(html,/Steady Heart/);assert.match(html,/Sp\. Defense/);
});
test('learned techniques swap slots or replace them, persist across save reload, and power the matching battle slot',()=>{
 const s=fresh();assert.equal(equipTechnique(s,'droplet',0,'breaker-ram'),'');assert.equal(s.loadouts.droplet[0],'breaker-ram');assert.equal(s.loadouts.droplet[1],'aqua-splash');s.partners.droplet.level=70;assert.equal(equipTechnique(s,'droplet',3,'pulse-drive'),'');assert.equal(new Set(s.loadouts.droplet).size,4);
 const memory=new Map(),store={getItem:(k:string)=>memory.get(k)??null,setItem:(k:string,v:string)=>memory.set(k,v)};writeCampaign(store,s);const restored=readCampaign(store);assert.deepEqual(restored.loadouts,s.loadouts);
 const d=new Duel('droplet','flarepaw','wild',events,s.team,{partners:restored.partners,loadouts:restored.loadouts});d.ai=Infinity;const before=d.aura;assert.ok(d.move('tech0'));assert.equal(d.p.act.technique.id,'breaker-ram');assert.equal(d.p.act.move,'heavy');assert.equal(d.aura,before-d.p.techniques[0].cost);assert.equal(d.p.cooldowns.filter((n:number)=>n>0).length,1);
 const loadout=[...s.loadouts.droplet];d.p.contribution=2;applyBattleResult(s,d,'win');assert.deepEqual(s.loadouts.droplet,loadout);
});
test('level gates, anatomy and unproduced signature moves cannot be bypassed by equipping or imported loadouts',()=>{
 const s=fresh();assert.match(equipTechnique(s,'droplet',0,'frost-pounce'),/level 10/);assert.match(equipTechnique(s,'droplet',0,'ember-shot'),/can’t|isn’t|not/);assert.match(equipTechnique(s,'droplet',9,'pulse-drive'),/slot/);joinPartner(s,'miko',30);assert.match(equipTechnique(s,'miko',0,'brightline-slash'),/can’t|isn’t|not/);
 for(const value of [['aqua-splash','aqua-splash','bubble-dance','frost-pounce'],['uvee-star-pulse','breaker-ram','bubble-dance','frost-pounce'],['lumen-edge'],null])assert.deepEqual(normalizeLoadout('droplet',value,5),defaultLoadout('droplet'));
 const old=structuredClone(s);delete old.loadouts;const migrated=migrateCampaign(old);assert.deepEqual(migrated.loadouts.droplet,defaultLoadout('droplet'));assert.equal(migrated.partners.miko.level,30);
 assert.ok(!moveLibrary('uvee').find(t=>t.id==='pulse-paw').available);
});
test('level-up rewards report newly available battle techniques, with no forced loadout replacement',()=>{
 const s=fresh();s.partners.droplet.level=6;s.partners.droplet.xp=179;const d=new Duel('droplet','flarepaw','wild',events,s.team,{partners:s.partners,loadouts:s.loadouts});d.p.contribution=4;const rewards=applyBattleResult(s,d,'win');assert.equal(s.partners.droplet.level,7);assert.ok(rewards[0].learned.includes('Bubble Dance'));assert.equal(equipTechnique(s,'droplet',0,'bubble-dance'),'');assert.equal(equippedTechniques('droplet',s.loadouts.droplet,7)[0].id,'bubble-dance');
});
test('reordered Uvee Mirror Veil retains its defensive behavior and correct Aura cost',()=>{
 const s=fresh();joinPartner(s,'uvee',8);assert.equal(equipTechnique(s,'uvee',0,'uvee-mirror-veil'),'');const d=new Duel('uvee','flarepaw','wild',events,s.team,{partners:s.partners,loadouts:s.loadouts});d.ai=Infinity;const before=d.aura;assert.ok(d.move('tech0'));assert.equal(d.p.act.technique.id,'uvee-mirror-veil');assert.equal(d.p.act.kind,'defense');assert.equal(d.p.act.move,'guard');assert.equal(d.aura,before-20);assert.equal(d.p.cooldowns.filter((n:number)=>n>0).length,1);
});
test('Codex supports species search and research/partner filters without inventing evolution lines',()=>{
 const s=fresh();s.seen.push('uvee');assert.equal(codexEntries(s).length,ids.length);assert.equal(codexEntries(s,{filter:'partners'}).length,1);assert.equal(codexEntries(s,{filter:'observed'}).length,2);assert.ok(codexEntries(s,{search:'cosmic'}).some(m=>m.id==='uvee'));assert.equal(codexEntries(s,{search:'Astral'}).some(m=>m.id==='uvee'),true);assert.equal(codexEntries(s,{search:'no such species'}).length,0);
 const html=codexEntryView(s,'uvee');assert.match(html,/Astral Bloom/);assert.match(html,/data-do="stage-2"/);assert.doesNotMatch(html,/data-do="stage-3"|Divine Resonance Form/);assert.match(html,/Cosmic/);assert.match(codexView(null,{search:'"<script>',filter:'all'},false),/&quot;&lt;script&gt;/);
});
function element(tag:string,attrs:Record<string,string>={},children:any[]=[]){return {nodeType:1,childNodes:children,matches:()=>['script','style','textarea'].includes(tag),getAttribute:(n:string)=>attrs[n]??null,setAttribute:(n:string,v:string)=>{attrs[n]=v}};}
test('canonical vocabulary fixes authored and dynamically supplied text and labels while preserving assets and input data',()=>{
 assert.equal(canonicalText('Minari MINARI minaris Monaris Monarium'),'Monari Monari Monari Monari Monarium');assert.equal(canonicalText('minarium minari_asset'),'minarium minari_asset');const text={nodeType:3,nodeValue:'Free the Minari'};const attributes={src:'/legacy/minari/idle.webp',alt:'MINARI portrait',title:'Your Minaris'};const root=element('article',{},[text,element('img',attributes)]);normalizeDisplayTree(root);assert.equal(text.nodeValue,'Free the Monari');assert.equal(attributes.alt,'Monari portrait');assert.equal(attributes.src,'/legacy/minari/idle.webp');
 let callback:any;Object.assign(globalThis,{MutationObserver:class{constructor(cb:any){callback=cb}observe(){}}});protectDisplayVocabulary(root);text.nodeValue='New Minari';callback([{type:'characterData',target:text}]);assert.equal(text.nodeValue,'New Monari');const later={nodeType:3,nodeValue:'Wild minari'};callback([{type:'childList',addedNodes:[later]}]);assert.equal(later.nodeValue,'Wild Monari');
});
test('production vocabulary guard catches a future spelling regression before deployment',async()=>{
 const root=await mkdtemp(join(tmpdir(),'monarium-vocabulary-'));try{await writeFile(join(root,'dialog.js'),'export const text="Free the Monari"');await assertPlayerVocabulary(root);await writeFile(join(root,'dialog.js'),'export const text="Free the Minari"');await assert.rejects(()=>assertPlayerVocabulary(root),/Official spelling is Monari/);}finally{await rm(root,{recursive:true,force:true});}
});
test('additional supported techniques execute contact and damage using the equipped move element',()=>{
 for(const [id,key,level] of [['droplet','pulse-drive',8],['flarepaw','pulse-paw',50],['pufflet','gale-shear',50],['voltkit','spark-knuckle',50],['uvee','prism-bolt',50]]){
  const s=fresh();if(id!=='droplet')joinPartner(s,id,Number(level));else s.partners.droplet.level=70;s.partners[id].level=70;s.known={...s.known,[id]:[key]};
  assert.equal(equipTechnique(s,id,0,key),'');const d=new Duel(id,'flarepaw','wild',events,[id],{partners:s.partners,loadouts:s.loadouts,known:s.known,random:()=>.5});d.ai=Infinity;const before=d.e.hp;assert.ok(d.move('tech0'));assert.equal(d.p.act.technique.id,key);assert.equal(d.p.act.element,d.p.techniques[0].element.toLowerCase());for(let n=0;n<360;n++)d.update(1/120);assert.ok(d.e.hp<before,id+'/'+key+' reaches contact');assert.ok(Number.isFinite(d.e.hp));
 }
});

test('an idle game window does not overwrite newer lead and technique choices during background saves',()=>{
 const memory=new Map(),store={getItem:(k:string)=>memory.get(k)??null,setItem:(k:string,v:string)=>memory.set(k,v)};const original=fresh();original.partners.droplet.level=70;joinPartner(original,'flarepaw',5);writeCampaign(store,original);const idle=readCampaign(store),active=readCampaign(store),idleWriter=createCampaignWriter(store,idle),activeWriter=createCampaignWriter(store,active);active.active='flarepaw';assert.equal(equipTechnique(active,'droplet',0,'pulse-drive'),'');assert.equal(activeWriter(active),true);assert.equal(idleWriter(idle),false);const restored=readCampaign(store);assert.equal(restored.active,'flarepaw');assert.equal(restored.loadouts.droplet[0],'pulse-drive');assert.equal(activeWriter(active),false);
});
