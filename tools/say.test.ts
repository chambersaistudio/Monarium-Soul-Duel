import './balance-dom.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,statSync} from 'node:fs';
import {DEX} from '../v2/rpg.js';
import {SAY,saidAs,sayKey,sayRow} from '../v2/say.js';
import {createCampaign} from '../v2/campaign.js';
import {menuView,ranksView} from '../v2/menu-views.js';
import {LADDER} from '../v2/standing.js';
import {posesUsed,restPose,scrapesOf} from '../v2/choreo.js';
const read=(f:string)=>readFileSync(new URL('../'+f,import.meta.url),'utf8'),clip=(key:string)=>new URL('../v2/assets/say/'+sayKey(key)+'.mp3',import.meta.url);
test('every name in the Codex says how it is said, with its loud syllable, and has a recording',()=>{
 for(const f of DEX as any[]){const said=saidAs(f.key);assert.match(said,/[A-Z]{2}/,f.key);assert.ok(existsSync(clip(f.key))&&statSync(clip(f.key)).size>1500,f.key+' recording');assert.ok(sayRow(f.key,f.name).includes('('+said+')'),f.key);}
 const keys=new Set((DEX as any[]).map(f=>f.key));for(const key of Object.keys(SAY))assert.ok(keys.has(key),key+' is not in the Codex');
 const lines=read('tools/say/names.txt').trim().split('\n').map(l=>l.split('|'));assert.deepEqual(Object.fromEntries(lines.map(([k,r])=>[k,r])),{...SAY});
});
test('a Monari with another name than its recording shows no wrong pronunciation',()=>{assert.equal(sayRow('noctyst','Something Else'),'');});
test('the status card opens a ladder from Rookie to Pillar, and only the player’s own step is lit',()=>{
 const save:any=createCampaign();assert.match(menuView(save),/data-do="ranks"/);const view=ranksView(save);
 const at=LADDER.map(s=>view.lastIndexOf('</i>'+s.name+'</span>'));at.forEach((n,i)=>{assert.ok(n>0,LADDER[i].name);if(i)assert.ok(n<at[i-1],'the top is on top');});
 assert.equal(view.match(/is-here/g)?.length,1);assert.match(view,/4 steps/);
 // Nobody the player hasn't met is named.
 for(const name of ['Marina','Zyren','Taren','Vaela'])assert.ok(!view.includes(name),name);
});
test('Verdantis wins by crossing its blades and letting go, and nothing rests on its shoulder',()=>{
 const pose=(won:number)=>JSON.stringify(restPose('verdantis',{won} as any)),[first,second]=scrapesOf('verdantis');const cross=pose(first-.05),open=pose(first+.05);
 assert.notEqual(cross.match(/"(?:sheet|pose|cel|file|src|url)":"?([^",}]+)/)?.[0]+cross.slice(0,40),open.match(/"(?:sheet|pose|cel|file|src|url)":"?([^",}]+)/)?.[0]+open.slice(0,40));assert.ok(second<1.2);
 for(const p of ['a7','b6'])assert.ok(posesUsed('verdantis').includes(p));assert.deepEqual(scrapesOf('miko'),[]);
});
test('the phone’s own pinch, double tap zoom and text selection stay out of the game',()=>{
 assert.match(read('index.html'),/maximum-scale=1,user-scalable=no/);assert.match(read('v2/main.js'),/\nkeepStill\(\);/);const css=read('v2/style.css');assert.ok(!/touch-action: ?manipulation/.test(css));assert.match(css,/font-size: max\(16px, 1em\) !important/);
});
test('the recordings are packed into the released game',()=>assert.match(read('vite.config.ts'),/directory of \[[^\]]*"say"/));
