import './balance-dom.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import {existsSync,readFileSync} from 'node:fs';
import {Duel,skinOf} from '../v2/duel.js';import {monari,ids} from '../v2/data.js';import {moveLibrary,lessonsOf,opponentLoadout,equipTechnique,defaultLoadout,knows} from '../v2/loadouts.js';
import {abilitiesOf,effectLines} from '../v2/abilities.js';import {STAGES,ASCENSION,openStage,stageSkin,whyNotAscend} from '../v2/stages.js';import {STAGE_TRACKS} from '../v2/team-lines.js';import {MASTERY_MOVES} from '../v2/mastery-moves.js';
import {validTrack,trackFor,posesUsed,sheetsFor} from '../v2/choreo.js';import {createCampaign,selectStarter,joinPartner,migrateCampaign,applyBattleResult,chooseAbility,reanchor,encounterOptions} from '../v2/campaign.js';
import {databaseFiles} from '../v2/database.js';import {partnerView,teachView,movePickerView} from '../v2/rpg-views.js';import {awardExperience,partnerRecord} from '../v2/progression.js';
const events={hint(){},finish(){}};const run=(d:any,s:number)=>{for(let n=0;n<s*120;n++)d.update(1/120);};
const duel=(id:string,o:any={})=>{const d:any=new Duel(id,o.foe||'droplet',o.kind||'spar',events as any,[],{partners:{[id]:{level:o.level||30,bondLevel:o.bond||6}},abilities:{[id]:o.ability},anchors:{[id]:o.anchor},loadouts:o.loadout?{[id]:o.loadout}:undefined,known:o.loadout?{[id]:o.loadout}:undefined,enemy:{level:o.level||30,bondLevel:6},random:()=>.5});d.ai=Infinity;return d;};
test('after its first four moves every Monari learns one new move every five levels, never two at once',()=>{
 for(const id of ids){const list=lessonsOf(id).filter((t:any)=>!t.late),levels=list.map((t:any)=>t.level);assert.ok(list.length>=12&&list.length<=16,id+' '+list.length);assert.deepEqual(levels.slice(0,4),[1,3,7,10],id);assert.deepEqual(levels.slice(4),levels.slice(4).map((_:any,i:number)=>15+i*5),id);assert.ok(!list[4].shared,id+' first lesson is its own move');
  assert.equal(new Set(list.map((t:any)=>t.name)).size,list.length,id+' repeats a name');}
});
test('every mastery move has poses its Monari can strike, connects or helps, and stays within its budget',()=>{
 for(const [id,moves] of Object.entries(MASTERY_MOVES) as any)for(const move of moves){
  const t=moveLibrary(id).find((m:any)=>m.id===move.id);assert.ok(t,move.id);assert.ok(validTrack(id,trackFor(id,{technique:t,kind:t.kind,move:t.clip})),move.id);assert.ok(t.summary.length>20);
  const d=duel(id,{level:50,loadout:[t.id,...defaultLoadout(id).slice(1)]});if(t.needs){assert.ok(t.level>=(t.needs===3?40:20),t.id+' comes after its body');assert.equal(d.move('tech0'),false,t.id+' waits for stage '+t.needs);d.p.stage=t.needs;}d.p.aura=100;d.p.hp=Math.round(d.p.max/2);const before=[d.e.hp,d.p.hp,d.p.boosts.length,d.skyType,d.p.aura-t.cost];
  if(t.profile?.travel===0&&t.kind==='melee')d.startAction(d.e,'strike');run(d,t.profile?.travel===0&&t.kind==='melee'?.12:0);assert.ok(d.move('tech0'),move.id);run(d,3);
  if(t.power)assert.ok(d.e.hp<before[0],move.id+' lands');else assert.ok(d.p.hp>before[1]||d.p.boosts.length>before[2]||d.skyType!==before[3]||d.p.aura>before[4],move.id+' helps');
 }});
test('each Monari has three distinct abilities that unlock at 1, 12 and bond level 6, with rules in words',()=>{
 for(const id of ids){const list=abilitiesOf(monari,id);assert.equal(list.length,3);assert.equal(new Set(list.map((a:any)=>a.id)).size,3);for(const a of list.slice(1)){assert.ok(effectLines(a).length,a.id);assert.ok(!/undefined|NaN/.test(effectLines(a).join()),a.id);}}
 const s:any=createCampaign();selectStarter(s,'flarepaw');assert.match(chooseAbility(s,'flarepaw','inner-ignition'),/Lv. 12/);s.partners.flarepaw.level=12;assert.equal(chooseAbility(s,'flarepaw','inner-ignition'),'');assert.match(chooseAbility(s,'flarepaw','flare-step'),/bond level 6/);
});
test('abilities change the numbers they promise',()=>{
 const deal=(ability:string,setup=(d:any)=>{})=>{const d=duel('flarepaw',{ability});setup(d);const hp=d.e.hp;d.attack(d.p,'cast',d.p.techniques[1]);d.damage(d.p,d.e,'cast',d.p.act);return hp-d.e.hp;};
 const low=(d:any)=>{d.p.hp=Math.floor(d.p.max*.3);};assert.ok(deal('inner-ignition',low)>deal('flow-state',low)*1.12);assert.equal(deal('inner-ignition'),deal('flow-state'));
 const c=duel('chipcub',{ability:'stubborn'});c.p.hp=60;c.attack(c.e,'strike');for(let i=0;i<2;i++){c.e.act={...c.e.act,damageRemainder:500};c.damage(c.e,c.p,'strike',c.e.act);if(!i)assert.equal(c.p.hp,1);}assert.equal(c.p.hp,0,'only once');
 const l=duel('lavyke',{ability:'molten-blood'});l.attack(l.e,'strike');l.damage(l.e,l.p,'strike',l.e.act);assert.ok(l.e.conditions.burn);
});
test('stages open by level, need art, and every drawn stage has all the poses its young form uses',()=>{
 assert.equal(openStage('lavyke',19),1);assert.equal(openStage('lavyke',20),2);assert.equal(openStage('lavyke',40),3);assert.equal(openStage('chipcub',90),2);assert.equal(openStage('foamlet',40),3);assert.equal(openStage('gemora',90),2);assert.equal(openStage('flarepaw',90),3);assert.equal(openStage('umbrelette',19),1);assert.equal(openStage('solynx',90),1);
 // A battle form opens at its own level: InferX is born with both of its forms.
 assert.equal(openStage('inferx',5),2);assert.equal(openStage('inferx',40),3);assert.equal(openStage('voltiger',20),3);
 for(const [base,forms] of Object.entries(STAGES) as any)for(const f of forms.filter((x:any)=>x.art)){const own=Object.hasOwn(STAGE_TRACKS,f.id);if(!own)assert.ok(sheetsFor(f.id).startsWith(sheetsFor(base)));for(const pose of own?['a1','a2','a3','a4','a5','a6','a7','a8','b1','b2','b3','b4','b5','b6','b7','b8']:posesUsed(base))assert.ok(existsSync('tools/hd-art/battle-poses/keys/'+f.id+'/pose-'+pose[0]+'/0'+pose[1]+'.webp'),f.id+' '+pose);assert.ok(existsSync('tools/hd-art/battle-poses/keys/'+f.id+'/portrait.webp'));}
});
test('Ascension costs Aura, hits harder, drains Sync and ends in exhaustion if it is held too long',()=>{
 const d=duel('miko');assert.equal(whyNotAscend(d.p),'');const aura=d.p.aura;assert.ok(d.ascend());assert.equal(d.p.stage,2);assert.equal(skinOf(d.p),'mirox');assert.equal(d.p.aura,aura,'stepping up is free');
 const hit=(x:any)=>{const hp=x.e.hp;x.attack(x.p,'heavy');x.damage(x.p,x.e,'heavy',x.p.act);return hp-x.e.hp;};const other=duel('miko');other.p.rhythm=d.p.rhythm;assert.ok(hit(d)>hit(other)*1.2);d.p.act=null;
 run(d,60);assert.equal(d.p.stage,1);assert.match(d.label,/exhausted/);assert.ok(!d.ascend()||d.p.exhausted===0);
 const e=duel('miko');e.ascend();run(e,2);assert.ok(e.revert());assert.equal(e.p.stage,1);assert.equal(e.p.exhausted,0);assert.match(whyNotAscend(e.p),/Ready in/);
});
test('the Soul Anchor decides where a duel starts and returns to, without a drain',()=>{
 const s:any=createCampaign();selectStarter(s,'droplet');joinPartner(s,'lavyke',30);assert.equal(reanchor(s,'lavyke',2),'');assert.match(reanchor(s,'lavyke',3),/not open/);
 const d=duel('lavyke',{level:45,anchor:s.anchors.lavyke});assert.equal(d.p.stage,2);const sync=d.p.rhythm;d.started=true;run(d,3);assert.ok(d.p.rhythm>=sync);d.ascend();assert.equal(d.p.stage,3);run(d,2);d.revert();assert.equal(d.p.stage,2);
});
test('opponents bring the moves of their level and may ascend',()=>{
 assert.deepEqual(opponentLoadout('miko',9),defaultLoadout('miko'));for(const id of ids)for(const level of [14,25,48]){const kit=opponentLoadout(id,level);assert.equal(new Set(kit).size,4,id+level);for(const key of kit)assert.ok(knows(moveLibrary(id).find((t:any)=>t.id===key),level),id+key);}
 let changed=false;for(let i=0;i<8&&!changed;i++){const d:any=new Duel('droplet','lavyke','trainer',events as any,[],{partners:{droplet:{level:30}},enemy:{level:30,bondLevel:6}});d.started=true;d.e.hp=d.e.max*.5;d.p.hp=d.p.max=9999;for(let n=0;n<120*30&&!changed;n++){d.e.hp=d.e.max*.5;d.update(1/120);changed=d.e.stage>1;}}assert.ok(changed);
});
test('an older save keeps every move it had learned before the levels moved',()=>{
 const s:any=createCampaign();selectStarter(s,'flarepaw');s.partners.flarepaw.level=17;s.loadouts.flarepaw=['library-fire-7','library-neutral-1','ember-shot','flame-vortex'];for(const k of ['known','lessons','abilities','anchors'])delete s[k];
 const next:any=migrateCampaign(s);assert.deepEqual(next.loadouts.flarepaw,s.loadouts.flarepaw);assert.ok(next.known.flarepaw.includes('library-fire-7'));assert.deepEqual(migrateCampaign(next),next);
 const d:any=new Duel('flarepaw','droplet','wild',events as any,[],{partners:next.partners,loadouts:next.loadouts,known:next.known});d.ai=Infinity;assert.ok(d.move('tech0'));
});
test('levelling up reports each lesson, ability and stage once',()=>{
 const s:any=createCampaign();selectStarter(s,'droplet');joinPartner(s,'miko',19);s.active='miko';s.partners.miko.xp=430;const d:any=new Duel('miko','droplet','wild',events as any,s.team,{partners:s.partners,loadouts:s.loadouts});d.p.contribution=5;d.e.level=19;const r=applyBattleResult(s,d,'win').find((x:any)=>x.id==='miko');assert.equal(s.partners.miko.level,20);assert.equal(r.stage,2);
 let record:any=partnerRecord('x',{level:5}),wins=0;while(record.level<50){record=awardExperience(record,{won:true,enemyLevel:record.level,contribution:4,kind:'wild'}).record;wins++;}assert.ok(wins>90&&wins<160,'level 5 to 50 in '+wins+' even wins');
});
test('the screens show levels, locks and choices without leaking code',()=>{
 const s:any=createCampaign();selectStarter(s,'droplet');joinPartner(s,'lavyke',22);for(const html of [partnerView(s,'lavyke','moves'),partnerView(s,'lavyke','stages'),partnerView(s,'lavyke'),teachView(s,'lavyke','lavyke-magma-skin',{fresh:true}),movePickerView(s,'lavyke',0),partnerView(s,'droplet','moves')])assert.ok(!/undefined|NaN|\[object/.test(html));
 assert.match(partnerView(s,'lavyke','stages'),/Volkrax[\s\S]*Anchor here[\s\S]*40/);assert.match(partnerView(s,'lavyke','moves'),/data-do="change-moves"/);assert.ok(partnerView(s,'droplet','moves').includes('data-do="stages"'));joinPartner(s,'solynx',10);assert.ok(!partnerView(s,'solynx','moves').includes('data-do="stages"'));
 joinPartner(s,'inferx',45);const cat=partnerView(s,'inferx','stages');assert.match(cat,/Ravager Form[\s\S]*Reaper Form[\s\S]*Hell Sovereign/);assert.match(cat,/Form Shift/);assert.ok(!/undefined|NaN|transform/i.test(cat));
});
test('docs/database matches the game',()=>{for(const [name,text] of Object.entries(databaseFiles()) as any)assert.equal(readFileSync('docs/database/'+name,'utf8'),text,'run npm run codex:database');});
test('a move that already waits in a slot wakes up there, without asking for a slot',()=>{
 const s:any=createCampaign();selectStarter(s,'droplet');s.partners.droplet.level=9;s.partners.droplet.xp=9999;const d:any=new Duel('droplet','miko','wild',events as any,s.team,{partners:s.partners,loadouts:s.loadouts});d.p.contribution=5;d.e.level=12;
 const r=applyBattleResult(s,d,'win').find((x:any)=>x.id==='droplet');assert.ok(s.partners.droplet.level>=10);assert.ok(r.ready.some((m:any)=>m.name==='Frost Punch'&&m.slot===4),JSON.stringify(r.ready));assert.ok(!(r.lessons||[]).includes('frost-pounce'));
});
test('whoever climbs during the duel keeps full Aura recovery, whoever starts high recovers slower',async()=>{
 const {stageRegen}=await import('../v2/stages.js');const at=(anchor:number,stage:number)=>stageRegen({id:'miko',anchor,stage,topStage:3,exhausted:0} as any);
 assert.equal(at(1,2),at(1,1));assert.equal(at(1,3),at(1,1));assert.ok(at(2,2)<at(1,2)&&at(3,3)<at(2,2));assert.equal(at(2,3),at(2,2));assert.equal(whyNotAscend({...duel('miko').p,aura:0} as any),'');
});
