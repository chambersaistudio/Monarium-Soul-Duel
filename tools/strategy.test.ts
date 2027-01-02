import './balance-dom.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {Duel,staleness} from '../v2/duel.js';
import {COMBAT,elementMatchup} from '../v2/combat-rules.js';
import {arrival,skillFor} from '../v2/brain.js';
import {monari} from '../v2/data.js';
import {asStage,elementsAt} from '../v2/stages.js';
import {DEX,DEX_ELEMENTS,codexForms} from '../v2/rpg.js';
import {codexView} from '../v2/rpg-views.js';
import {moveLibrary} from '../v2/loadouts.js';
import {genderOf,gendersOf,rollGender} from '../v2/genders.js';
import {BONDERS} from '../v2/bonders.js';
import {PILLARS} from '../v2/story/cast.js';
import {usesBlades} from '../v2/fx/water-blades.js';
import {STAGE_TRACKS} from '../v2/team-lines.js';
import {setAdmin} from '../v2/viewer.js';
setAdmin(true); // an admin sees the whole Codex; tools/player-view.test.ts looks at it as a player
const events:any={hint(){},finish(){}};
const make=(p='miko',e='lambeau',more:any={})=>{const d:any=new Duel(p,e,'practice',events,[],{random:()=>.5,...more});d.ai=Infinity;d.started=true;return d;};
const run=(d:any,s:number)=>{for(let i=0;i<Math.round(s*120);i++)d.update(1/120);};
test('one plain attack over and over does less, and any other choice makes it fresh again',()=>{
 const d=make('miko','lambeau');d.e.max=d.e.hp=99999;const dealt:number[]=[];
 for(let n=0;n<14;n++){const hp=d.e.hp;d.p.basicLock=0;assert.ok(d.move('strike'));run(d,2);dealt.push(hp-d.e.hp);}
 assert.equal(dealt[0],dealt[3]);assert.ok(dealt[4]<dealt[0]&&dealt[8]<dealt[4]&&dealt[12]<dealt[8]);assert.ok(Math.abs(dealt[12]/dealt[0]-COMBAT.stale[3])<.12);
 d.move('step');run(d,2);assert.equal(staleness(d.p),0);const hp=d.e.hp;d.p.basicLock=0;d.move('strike');run(d,2);assert.equal(hp-d.e.hp,dealt[0]);
});
test('a big attack that misses leaves its owner open, and the hit that catches it does a quarter more',()=>{
 const blow=(open:boolean)=>{const d=make('miko','lambeau');d.e.max=d.e.hp=9999;if(open){d.e.open=1;}const hp=d.e.hp;d.move('tech0');run(d,2.5);return [hp-d.e.hp,d.pop,d.e.open];};
 const plain=blow(false)[0] as number,punished=blow(true)[0] as number;assert.ok(Math.abs(punished/plain-COMBAT.punish)<.1,punished+' / '+plain);
 const d=make('miko','lambeau');d.p.aura=100;const reach=d.p.techniques.findIndex((t:any)=>t.profile?.travel===0);assert.ok(reach>=0);d.move('tech'+reach);let most=0;for(let i=0;i<240;i++){d.update(1/120);most=Math.max(most,d.p.open);}assert.ok(most>.4,'a miss opens the attacker');run(d,2);assert.equal(d.p.open,0);
});
test('opponents see what is on its way, and Pillars think harder than wild Monari',()=>{
 const d=make('flarepaw','miko');d.move('tech1');assert.equal(arrival(d)?.kind,'projectile');assert.ok(arrival(d)!.eta>.3);
 assert.equal(skillFor('wild',null,30),1);assert.equal(skillFor('wild',null,5),0);assert.equal(skillFor('sera',null,30),2);assert.equal(skillFor('story',{skill:3},30),3);
});
test('elements can change as a line grows, and damage follows',()=>{
 assert.deepEqual(elementsAt(monari,'lavyke',1),['Fire']);for(const s of [2,3])assert.deepEqual(elementsAt(monari,'lavyke',s),['Fire','Stone']);
 for(const s of [2,3])assert.deepEqual(elementsAt(monari,'droplet',s),['Water','Ice']);assert.deepEqual(elementsAt(monari,'spinlet',3),['Fire']);
 assert.deepEqual(monari.mu.profile.elements,['Cosmic','Light']);assert.deepEqual(monari.glacia.profile.elements,['Cosmic','Ice']);assert.deepEqual(monari.wispiki.profile.elements,['Fire','Dark']);assert.deepEqual(monari.noctyst.profile.elements,['Stone','Cosmic']);
 assert.notEqual(elementMatchup('water',asStage(monari,'lavyke',1)),elementMatchup('flora',asStage(monari,'lavyke',2)));
});
test('the Codex shows one element at a time, with a count that matches the list',()=>{
 for(const e of DEX_ELEMENTS){const shown=codexForms(null as any,{search:'',filter:'all',element:e.element} as any);assert.equal(shown.length,e.count,e.element);assert.ok(shown.every((f:any)=>f.elements.includes(e.element)));}
 assert.ok(DEX.length>120);const html=codexView(null as any,{search:'',filter:'all',element:'Ice'} as any);assert.match(html,/data-do="element-Ice" aria-pressed="true"/);assert.match(html,/Frostrend/);assert.doesNotMatch(html,/undefined|Flarepaw/);
});
test('every Monari has a gender or none, it stays the same, and it changes no number',()=>{
 for(const id of Object.keys(monari)){const all=gendersOf(id);assert.ok(all.length);assert.equal(genderOf(id,{instanceId:'a'}),genderOf(id,{instanceId:'a'}));assert.ok(all.includes(rollGender(id,()=>.99)));}
 assert.equal(genderOf('mu',{gender:'male'}),'none');assert.equal(genderOf('pufflet',{gender:'female'}),'female');
});
test('the Pillars bring their own Monari, and every one of them is in the Codex',()=>{
 const own:any={taren:['verdantis','noctyst','vivix-flora','mosslet'],marina:['aquari','tidelet','serpentide','celphin'],vaela:['puffri','zephyroo','sylphox','halotus']};
 for(const [who,team] of Object.entries(own) as any){assert.deepEqual([...(BONDERS as any)[who].team].sort(),[...team].sort());for(const id of team)assert.ok(DEX.some((f:any)=>f.id===id),id);assert.ok((PILLARS as any)[who].team.every((id:any)=>team.includes(id)),who);}
});
test('Tidelet’s line draws its water blades for blade moves only, and only a standing body can swing them',()=>{
 const d=make('tidelet','miko');d.move('tech0');assert.ok(!usesBlades(d.p,d.p.act),'a tackle has no blades');run(d,3);
 const whip:any=moveLibrary('tidelet').find((t:any)=>t.id==='tidelet-tide-whip');assert.equal(whip.needs,2);d.p.techniques[1]={...whip,level:1};d.p.cooldowns=[0,0,0,0];d.p.aura=95;
 assert.equal(d.move('tech1'),false);d.p.stage=2;assert.ok(d.move('tech1'));assert.ok(usesBlades(d.p,d.p.act));
});
