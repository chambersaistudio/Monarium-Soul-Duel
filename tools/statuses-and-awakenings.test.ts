// Version 3.27: what can be on together, moves without damage, zones, own elements, ultimates and awakenings.
import './balance-dom.mjs';
import test from 'node:test';import assert from 'node:assert/strict';
import {Duel} from '../v2/duel.js';import {monari,ids} from '../v2/data.js';import {moveLibrary} from '../v2/loadouts.js';
import {applyMoveEffect,helpless,healShare,movementScale} from '../v2/conditions.js';import {conditionGuide} from '../v2/gives.js';
import {STATUS_FOR,STATUS_MOVES} from '../v2/status-moves.js';import {ULTIMATE_LEVEL} from '../v2/ultimates.js';import {soulElement,BORROWED} from '../v2/soul-element.js';import {whyNotAwaken} from '../v2/awaken.js';
const ev:any={hint(){},finish(){}};
const make=(id:string,foe:string,more:any={})=>{const d:any=new Duel(id,foe,'wild',ev,[],{random:()=>.5,partners:{[id]:{level:100,bondLevel:9}},enemy:{level:100,bondLevel:9},...more});d.ai=Infinity;d.started=true;d.brain&&(d.brain.off=true);return d;};
const kit=(id:string,first:string)=>({loadouts:{[id]:[first,...monari[id].techniques.slice(1).map((t:any)=>t.id)]}});
const run=(d:any,s:number)=>{for(let i=0;i<s*120;i++){d.ai=Infinity;d.update(1/120);}};
const give=(t:any,condition:string,element='Fire')=>applyMoveEffect({trait:{}} as any,t,{technique:{effect:{condition},element}} as any);
test('one condition of each group at a time, and fire and water cancel out',()=>{
 const t:any=make('miko','droplet').e;give(t,'poison');assert.ok(t.conditions.poison);give(t,'burn');assert.ok(!t.conditions.burn,'poison and burn never stack');
 give(t,'slow');assert.ok(t.conditions.slow&&t.conditions.poison,'poison and slow do');assert.equal(healShare(t),.5);assert.ok(movementScale(t)<movementScale({...t,conditions:{}}));
 const w:any=make('miko','droplet').e;give(w,'burn');give(w,'slow','Water');assert.ok(!w.conditions.burn&&!w.conditions.soaked,'water puts the fire out');give(w,'slow','Water');assert.ok(w.conditions.soaked,'and the next splash soaks');
 for(const c of conditionGuide() as any[])assert.ok(['wound','legs','eyes','mind'].includes(c.group),c.id);
});
test('moves without damage never do damage, and only small ones have them',()=>{
 for(const id of ids){const list=moveLibrary(id).filter((t:any)=>t.hex||t.zone);assert.ok(list.length<=2,id);for(const t of list as any[])assert.equal(t.power,0,t.name);}
 assert.equal(moveLibrary('luminox').some((t:any)=>t.hex||t.zone||t.ultimate),false,'Luminox gets none of this');
 for(const id of Object.keys(STATUS_FOR))assert.ok(ids.includes(id),id);for(const t of Object.values(STATUS_MOVES) as any[])assert.equal(t.power,0);
});
test('a lullaby puts whoever steps inside to sleep, and a hit wakes it up',()=>{
 const d=make('reedstep','droplet',kit('reedstep','lullaby'));assert.equal(d.p.techniques[0].id,'lullaby');d.p.aura=100;const hp=d.e.hp;d.move('tech0');run(d,.9);assert.equal(d.zones.length,1);
 d.e.x=d.e.homeX=d.p.homeX+.18;run(d,.2);assert.ok(helpless(d.e),'asleep');assert.equal(d.e.hp,hp,'and unhurt');
 d.p.basicLock=0;d.move('strike');run(d,1);assert.ok(d.e.hp<hp);assert.ok(!d.e.conditions.sleep,'awake again');
});
test('borrowed elements hit softer than your own',()=>{assert.equal(soulElement(['Fire'],'Fire'),1);assert.equal(soulElement(['Fire'],'Water'),BORROWED);assert.equal(soulElement(['Fire','Stone'],'Stone'),1);assert.equal(soulElement(['Fire'],'Neutral'),1);});
test('Slipstream Rush is just as fast for the slowest Monari',()=>{
 const reach=(id:string)=>{const d=make(id,'droplet',kit(id,'library-wind-5'));const t:any=d.p.techniques.find((t:any)=>t.id==='library-wind-5');if(!t)return null;d.p.aura=100;d.p.x=d.p.homeX=.1;d.e.x=d.e.homeX=.9;d.move('tech'+d.p.techniques.indexOf(t));let n=0;while(n<400&&d.p.act?.phase!=='recovery'&&!d.p.act?.landed){d.update(1/120);n++;}return n;};
 const times=ids.map(id=>[id,reach(id)] as const).filter(([,n])=>n);assert.ok(times.length>5);const all=times.map(([,n])=>n as number);assert.ok(Math.max(...all)-Math.min(...all)<=8,JSON.stringify(times));
});
test('every element has one last lesson, at level 90',()=>{for(const id of ids){const last=moveLibrary(id).filter((t:any)=>t.ultimate);assert.equal(last.length,id==='luminox'?0:1,id);for(const t of last as any[])assert.equal(t.level,ULTIMATE_LEVEL);}});
test('Peblune finds its belt below half health, once a duel',()=>{
 const d=make('peblune','droplet');assert.ok(whyNotAwaken(d.p));assert.equal(d.awaken(),false);d.p.hp=Math.floor(d.p.max*.4);assert.equal(d.awaken(),true);assert.equal(d.p.awake.rocks,6);run(d,1);d.p.aura=100;d.move('strike');run(d,1.2);assert.ok(d.p.awake.rocks<6,'a stone leaves with an attack');run(d,17);assert.equal(d.p.awake,null);assert.equal(d.awaken(),false,'only once');
});
test('Divine Resonance needs a deep Soul Sync, drains Aura and leaves Astriven tired',()=>{
 const d=make('uvee','droplet',{anchors:{uvee:2}});assert.equal(d.p.stage,2);d.p.rhythm=70;d.p.aura=100;assert.ok(whyNotAwaken(d.p));d.p.rhythm=95;assert.equal(d.awaken(),true);const aura=d.p.aura;run(d,3);assert.ok(d.p.aura<aura);run(d,11);assert.equal(d.p.awake,null);assert.ok(d.p.spent?.left>0||d.p.drained>0,'worn out');
});
test('Moon Top gets faster three times, then it needs a rest',()=>{
 const d=make('peblune','droplet',kit('peblune','peblune-moon-top'));assert.equal(d.p.techniques[0].id,'peblune-moon-top');const seen=[];for(let i=0;i<3;i++){d.p.aura=100;d.e.hp=d.e.max;d.p.cooldowns[0]=Math.min(d.p.cooldowns[0],1);run(d,1.1);d.move('tech0');seen.push(d.p.act?.rev);run(d,1.3);}
 assert.deepEqual(seen,[1,2,3]);assert.ok(d.p.cooldowns[0]>8,'dizzy');
});
