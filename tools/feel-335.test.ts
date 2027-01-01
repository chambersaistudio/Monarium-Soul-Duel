// Version 3.35: the picture pulls back for the big ones, Behind You goes through two gates, Transparent
// lasts, and what a move says works for whoever knows it.
import './balance-dom.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {Duel} from '../v2/duel.js';import {moveLibrary} from '../v2/loadouts.js';import {monari} from '../v2/data.js';
import {CAMERA,zoomFor} from '../v2/camera.js';import {conditionLabels} from '../v2/conditions.js';import {ambushView,gatesOf} from '../v2/fx/ambush.js';
const ev:any={hint(){},finish(){}};
const make=(id:string,foe:string,first:string)=>{const t=moveLibrary(id).find((t:any)=>t.id===first) as any;assert.ok(t,first);const d:any=new Duel(id,foe,'wild',ev,[],{random:()=>.5,partners:{[id]:{level:100}}} as any);d.p.techniques=[t,...d.p.techniques.slice(1)];d.p.aura=200;d.countdown=0;for(const a of [d.p,d.e])a.hp=a.max=1e4;d.ai=Infinity;return d;};
const ticks=(d:any,s:number,each:()=>void=()=>{})=>{for(let i=0;i<Math.round(s*120);i++){if(d.ai!==0)d.ai=Infinity;d.update(1/120);each();}};
test('the camera only pulls back as far as somebody needs, and never past its limit',()=>{
 assert.equal(zoomFor([100],300,393),1);const some=zoomFor([360],300,393),lots=zoomFor([2000],300,393);assert.ok(some<1&&some>lots);assert.equal(lots,CAMERA.least);
});
test('flying says one word and the seconds left',()=>{
 const d=make('nebul','droplet','nebul-behind-you');d.p.aloft={left:5.4};const all=conditionLabels(d.p).map((l:any)=>typeof l==='string'?l:l.text||l.label||l.name).join('|');assert.match(all,/Flying/);assert.doesNotMatch(all,/In the air/);
});
test('Behind You: out through one gate facing away, in through the other, high enough to hurt',()=>{
 const d=make('nebul','droplet','nebul-behind-you');assert.ok(d.move('tech0'));const poses=new Set<string>();let out=false,both=false,high=0,hit=0;
 ticks(d,2,()=>{const a=d.p.act;if(!a)return;const v=ambushView(a) as any,g=gatesOf(a) as any;if(v.pose)poses.add(v.pose);if(a.phase==='approach'&&v.at==='home'&&v.side<0)out=true;if(g.home.open>.5&&a.phase==='approach')both=true;if(a.slammed!==undefined&&!hit){hit=d.clock;high=v.lift;}});
 assert.ok(out&&both);assert.ok(!poses.has('t3'),'nobody falls over backwards');assert.ok(high>.15,'not at the legs');assert.ok(d.e.hp<1e4);
});
test('no move text names a Monari or calls the opponent “you”',()=>{
 const names=new Set(Object.values(monari as any).flatMap((m:any)=>[m.name,...(m.profile?.stages||[]).map((s:any)=>s?.name)]).filter(Boolean));const wrong:string[]=[];
 for(const id of Object.keys(monari))for(const t of moveLibrary(id) as any[]){const s=t.summary||'';if(/\b(you|your)\b/i.test(s.replace(/you can fire|you switch|You get 45 Aura|hits you before|you get nothing/g,'')))wrong.push(t.id+': '+s);for(const n of names)if(new RegExp('\\b'+n+'\\b').test(s))wrong.push(t.id+' names '+n);}
 assert.deepEqual(wrong,[]);
});
test('nobody the story meets before Cade has his dragon',async()=>{
 const {BEATS}=await import('../v2/story/chapters.js') as any,{BONDERS}=await import('../v2/bonders.js') as any;
 for(const b of BEATS)assert.ok(!(b.fight?.team||[]).some((t:any)=>t[0]==='lavyke'),b.id);
 for(const [id,b] of Object.entries(BONDERS) as any)assert.equal(b.team.includes('lavyke'),id==='cade',id);
});
