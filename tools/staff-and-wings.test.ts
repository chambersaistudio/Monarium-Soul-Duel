// Version 3.34: Umbrelet's line stands on its feet and throws three slashes, Umbralord has wings of
// dark Aura, Malakuro's staff (five elements, a cage, a trance, a hall), and Verdantis.
import './balance-dom.mjs';
import test from 'node:test';import assert from 'node:assert/strict';
import {Duel} from '../v2/duel.js';import {moveLibrary} from '../v2/loadouts.js';import {trackFor,actionPose,validTrack,whirling} from '../v2/choreo.js';import {SEASONS} from '../v2/seasons.js';import {caged} from '../v2/conditions.js';import {flying} from '../v2/support.js';
import {copyDuel,duelMark} from '../v2/net-duel.js';
import {monari,ids} from '../v2/data.js';import {BONDERS} from '../v2/bonders.js';import {REGIONS} from '../v2/regions.js';
const ev:any={hint(){},finish(){}};
const make=(id:string,foe:string,first='',more:any={})=>{const d:any=new Duel(id,foe,'wild',ev,[],{random:()=>.5,partners:{[id]:{level:100,bondLevel:9}},enemy:{level:100,bondLevel:9},...more});if(first){const t=(moveLibrary as any)(id).find((t:any)=>t.id===first);assert.ok(t,first);d.p.techniques=[t,...d.p.techniques.slice(1)];}d.ai=Infinity;d.started=true;d.p.max=d.p.hp=d.e.max=d.e.hp=1e4;d.p.aura=200;return d;};
const ticks=(d:any,s:number,each:()=>void=()=>{})=>{for(let i=0;i<Math.round(s*120);i++){if(d.ai!==0)d.ai=Infinity;d.update(1/120);each();}};
test('Umbrevane and Umbralord never lie down or pounce, in any move',()=>{
 for(const skin of ['umbrevane','umbralord']){const seen:string[]=[];for(const t of (moveLibrary as any)('umbrelette')){const text=(trackFor as any)(skin,{technique:t,move:t.clip,kind:t.kind});if(text)seen.push(t.id+': '+text);}for(const move of ['strike','signature'])for(let n=1;n<4;n++)seen.push(move+': '+(trackFor as any)(skin,{move},n));
  for(const text of seen){assert.ok(!/\bb7\b/.test(text),skin+' '+text);assert.ok(!/\ba4 leap\b|\ba3 leap\b/.test(text),skin+' '+text);}
  assert.ok((trackFor as any)(skin,{move:'heavy'}).startsWith('b7'),'b7 is the claw held low');}
});
test('the held attack of all three stages is a wave of slashes that flies',()=>{
 for(const stage of [1,2,3]){const d=make('umbrelette','droplet','',{anchors:{umbrelette:stage}});d.e.homeX=d.e.x=d.p.homeX+.42;d.move('heavy');assert.equal(d.p.act.kind,'projectile');let flew=false;ticks(d,1,()=>{flew=flew||d.projectiles.length>0;});assert.ok(flew);assert.ok(d.e.hp<1e4,'stage '+stage);}
});
test('only Umbralord has the wings: he flies with them and sends three tornadoes',()=>{
 const small=make('umbrelette','droplet','demon-king-storm');assert.equal(small.move('tech0'),false);
 const d=make('umbrelette','droplet','demon-king-storm',{anchors:{umbrelette:3}});d.e.homeX=d.e.x=d.p.homeX+.42;assert.ok(d.move('tech0'));let most=0;ticks(d,3,()=>{most=Math.max(most,d.projectiles.reduce((n:number,s:any)=>Math.max(n,s.n+1),0));});assert.equal(most,3);assert.ok(d.e.hp<1e4);
 const f=make('umbrelette','droplet','take-flight',{anchors:{umbrelette:3}});assert.ok(f.move('tech0'));ticks(f,1.4);assert.ok(flying(f.p));
});
test('Five Seasons: five elements, far enough apart to answer each of them',()=>{
 const t=(moveLibrary as any)('wispiki').find((t:any)=>t.id==='wispiki-five-seasons');t.shots.slice(1).forEach((at:number,i:number)=>assert.ok((at-t.shots[i])*t.duration>=.5));assert.ok(t.cost>=50);assert.equal(make('wispiki','droplet',t.id).move('tech0'),false,'not without the staff');
 const d=make('wispiki','droplet',t.id,{anchors:{wispiki:3}});d.e.homeX=d.e.x=d.p.homeX+.42;assert.ok(d.move('tech0'));const seen:string[]=[];ticks(d,5,()=>{for(const s of d.projectiles)if(!seen.includes(s.action.element))seen.push(s.action.element);});assert.deepEqual(seen,[...SEASONS]);assert.ok(d.e.hp<1e4);
 // Stepping out of one of them doesn't help against the next.
 const open=1e4-d.e.hp,g=make('wispiki','droplet',t.id,{anchors:{wispiki:3}});g.e.homeX=g.e.x=g.p.homeX+.42;g.move('tech0');ticks(g,5,()=>{g.e.guard=100;if(!g.e.act)g.startAction(g.e,'guard');});assert.ok(1e4-g.e.hp<open*.6,'guarding works');
});
test('the cage leaves nothing but the guard, and then it opens',()=>{
 const d=make('wispiki','droplet','wispiki-phantom-cage',{anchors:{wispiki:3}});d.e.homeX=d.e.x=d.p.homeX+.42;assert.ok(d.move('tech0'));ticks(d,1);assert.ok(caged(d.e));for(const no of ['strike','heavy','step','tech0','signature'])assert.equal(d.startAction(d.e,no),false,no);assert.equal(d.startAction(d.e,'guard'),true);ticks(d,2.6);assert.ok(!caged(d.e));d.e.act=null;d.e.lock=0;assert.ok(d.startAction(d.e,'strike'));
 const g=make('wispiki','droplet','wispiki-phantom-cage',{anchors:{wispiki:3}});g.e.homeX=g.e.x=g.p.homeX+.42;g.move('tech0');ticks(g,1,()=>{if(!g.e.act)g.startAction(g.e,'guard');});assert.ok(!caged(g.e),'a guard keeps it shut out');
});
test('Verdantis: pure Flora, Rare, flies, fast, Taren’s, and his counter waits with its blades crossed',()=>{
 const v:any=(monari as any).verdantis;assert.ok(ids.includes('verdantis'));assert.deepEqual(v.profile.elements,['Flora']);assert.ok((BONDERS as any).taren.team.includes('verdantis'));assert.ok((REGIONS as any).forest.encounters.some((e:any)=>e[0]==='verdantis'));
 const moves=(moveLibrary as any)('verdantis').filter((t:any)=>t.level<=100);assert.ok(moves.some((t:any)=>t.flight));assert.ok(moves.filter((t:any)=>t.element==='Wind').length>=3);for(const t of moves){const text=(trackFor as any)('verdantis',{technique:t,move:t.clip,kind:t.kind});if(text)assert.ok(validTrack('verdantis',text),t.id);}
 const d=make('verdantis','droplet','verdantis-eye-of-the-reaper');d.e.homeX=d.e.x=d.p.homeX+.9;d.move('tech0');ticks(d,.7);const wait:any=actionPose('verdantis',d.p.act);assert.equal(wait.clip+wait.frame,'pose-a6');assert.equal(whirling('verdantis',d.p.act),null);
 const c=make('verdantis','droplet','verdantis-eye-of-the-reaper');c.e.homeX=c.e.x=c.p.homeX+.3;c.move('tech0');ticks(c,.6);assert.ok(whirling('verdantis',c.p.act));assert.ok(c.e.hp<1e4);
});
test('online, both phones see the same seasons, tornadoes, cage and blades',()=>{
 for(const [id,move,stage] of [['wispiki','wispiki-five-seasons',3],['wispiki','wispiki-phantom-cage',3],['wispiki','wispiki-hall-of-masks',3],['umbrelette','demon-king-storm',3],['verdantis','verdantis-green-hurricane',1]] as any){const d=make(id,'droplet',move,{anchors:{[id]:stage}});d.quiet=true;d.e.homeX=d.e.x=d.p.homeX+.42;assert.ok(d.move('tech0'),move);ticks(d,.45);const b:any=copyDuel(d);assert.equal(duelMark(b),duelMark(d));ticks(d,4.5);assert.notEqual(duelMark(b),duelMark(d));ticks(b,4.5);assert.equal(duelMark(b),duelMark(d),move);}
});
