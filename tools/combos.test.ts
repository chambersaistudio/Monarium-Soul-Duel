import './balance-dom.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {monari} from '../v2/data.js';
import {COMBOS,basicFor,basicWords,growthOf,hits} from '../v2/combos.js';
import {BURSTS,burstFor} from '../v2/bursts.js';
import {STAGE_BASE,STAGES} from '../v2/stages.js';
import {trackFor,parseTrack,validTrack,sheetsFor,bodyId} from '../v2/choreo.js';
import {tipOf,mouthOf,muzzleAt} from '../v2/muzzle.js';
import {Duel} from '../v2/duel.js';
import {GRAND_LOOKS} from '../v2/fx/bursts.js';
// An awakening is drawn in place of the stage it comes from, and plays that stage's moves.
const EVERYONE=[...Object.keys(monari),...Object.keys(STAGE_BASE).filter(id=>id!=='astriven-divine')];
const make=(id:string,foe='pangnor',stage=1)=>{const d:any=new Duel(id,foe,'practice',{hint(){},finish(){}},[],{random:()=>.5,anchors:{[id]:stage}});d.practice={...(d.practice||{}),behavior:'idle'};return d;};
const run=(d:any,s:number)=>{for(let i=0;i<Math.round(s*120);i++)d.update(1/120);};
test('everybody has combinations of their own, and every pose in them is drawn',()=>{
 for(const id of EVERYONE){const blast=monari[STAGE_BASE[id]||id].basic?.kind==='projectile';assert.ok(blast||COMBOS[id],id);if(!COMBOS[id])continue;
  for(let n=1;n<=COMBOS[id].length;n++){const text=trackFor(id,{move:'strike',kind:'melee'},n);assert.ok(validTrack(id,text),id+' '+text);const h=parseTrack(text).hits;assert.equal(h.length,basicFor(id,n).contacts.length,id);
   for(let i=1;i<h.length;i++)if(!(id==='vivix'&&h[i].pose==='c2'))assert.notEqual(h[i].pose,h[i-1].pose,id+' repeats '+h[i].pose);}}
});
test('growing up makes the combination longer and gives the last hit something extra',()=>{
 for(const [base,forms] of Object.entries(STAGES) as any)for(const f of forms.filter((f:any)=>f.art)){if(!COMBOS[f.id])continue;const most=(id:string)=>Math.max(...COMBOS[id].map((r:string)=>hits(r).length));
  assert.ok(most(f.id)>=most(base),f.id);assert.ok(basicFor(f.id,1).gift,f.id);assert.equal(basicFor(base,1).gift,null,base);if(growthOf(f.id)===3)assert.ok(most(f.id)>=4||f.id==='volkarax',f.id);assert.match(basicWords(f.id),/hit/);}
});
test('nobody crouches or gathers before a ground slam',()=>{
 for(const id of EVERYONE)for(const [slot,t] of monari[STAGE_BASE[id]||id].techniques.entries()){const text=trackFor(id,{move:t.clip,technique:t,kind:t.kind||'melee'});if(!text)continue;const k=parseTrack(text);
  if(/slam|plant/.test(k.hits[0].motion)&&[...k.wind,...k.pre].some((b:any)=>['hop','soar','hang','lift'].includes(b.motion)))assert.ok(['soar','lift'].includes(k.wind[0].motion),id+' '+slot+' '+text);}
});
test('every Soul Burst plays to its end, in poses that exist, and is worth the same whatever its shape',()=>{
 for(const id of Object.keys(BURSTS).filter(id=>id!=='astriven-divine')){const p=burstFor(id);assert.ok(validTrack(id,trackFor(id,{move:'signature',kind:p.kind})),id);if(p.look)assert.ok(GRAND_LOOKS.includes(p.look));
  const first=p.kind==='melee'?p.hitWeight*p.contacts.length:p.kind==='projectile'?p.hitWeight*p.shots.length:1,total=first+p.finale.reduce((n:number,f:any)=>n+f.weight,0);assert.ok(total>.98&&total<1.13,id+' '+total);
  const base=STAGE_BASE[id]||id,stage=STAGE_BASE[id]?STAGES[base].find((s:any)=>s.id===id).stage:1,d=make(base,'pangnor',stage);assert.equal(bodyId(d.p),id);d.p.burst=100;assert.ok(d.move('signature'),id);run(d,p.duration+1.5);assert.ok(d.e.hp<d.e.max,id+' lands');assert.equal(d.p.act,null,id+' ends');}
});
test('a breath leaves the mouth: every pose that breathes knows where its head is',()=>{
 for(const id of EVERYONE)for(const t of monari[STAGE_BASE[id]||id].techniques){if(t.motion!=='breath'||t.kind!=='projectile')continue;const act={move:t.clip,technique:t,kind:'projectile',motion:t.motion,shots:t.shots},pose=parseTrack(trackFor(id,act)||'b1 | | | b1 | b1').hits[0].pose,m:any=muzzleAt(id,act);assert.ok(m,id+' '+t.name);assert.ok(m.up>.12&&m.x>-.05,id+' '+t.name+' '+JSON.stringify(m));if(/breath|roar/i.test(t.name))assert.ok(mouthOf(id,pose,true),id+' '+t.name+' needs a mouth for '+pose);}
 assert.ok(tipOf('vivix','c6','up')!.up>.7);
});
