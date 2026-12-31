import {newLineIds} from '../v2/new-lines.js';
import assert from 'node:assert/strict';
import test,{before} from 'node:test';
import {readFile} from 'node:fs/promises';
import sharp from 'sharp';
import {UNIVERSAL_MOVES,MOVE_ELEMENTS,compatibleLibrary} from '../v2/move-library.js';
import {initializeConditions,applyMoveEffect,tickConditions,movementScale} from '../v2/conditions.js';
Object.assign(globalThis,{Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{addEventListener(){}}});
let Duel:any,monari:any,moveLibrary:any,defaultLoadout:any,clipsFor:any,drawLiveActionFX:any,drawLiveProjectile:any;
before(async()=>{({Duel}=await import('../v2/duel.js'));({monari}=await import('../v2/data.js'));({moveLibrary,defaultLoadout}=await import('../v2/loadouts.js'));({clipsFor}=await import('../v2/frame-policy.js'));({drawLiveActionFX,drawLiveProjectile}=await import('../v2/battle-art.js'));});
const events={hint(){},finish(){}};
const advance=(d:any,t:number)=>{for(let n=0;n<Math.round(t*120);n++)d.update(1/120);};
test('each of twelve elements has ten complete, bounded move definitions with anatomical gates',()=>{
 assert.equal(UNIVERSAL_MOVES.length,120);assert.equal(new Set(UNIVERSAL_MOVES.map(t=>t.id)).size,120);
 for(const e of MOVE_ELEMENTS){const moves=UNIVERSAL_MOVES.filter(t=>t.element===e);assert.equal(moves.length,10);for(const t of moves){assert.ok(t.summary.length>20);assert.ok(t.cost>0&&t.cost<=32);assert.ok((t.quick?t.cooldown>=.5:t.cooldown>=3)&&t.cooldown<=8);assert.ok(t.level>=6&&t.level<=18);}}
 const bird={slug:'fire-bird',elements:['Fire'],taxonomies:['Sylph'],capabilities:['Wings','Beak','Aura']};const birdMoves=compatibleLibrary(bird);assert.ok(birdMoves.some(t=>t.motion==='feather'));assert.ok(!birdMoves.some(t=>['palm','claws','breath'].includes(t.motion)));
 assert.ok(!moveLibrary('uvee').some(t=>t.id==='library-fire-0'));assert.ok(!moveLibrary('sparail').some(t=>t.id==='library-steel-4'));
});
test('every species starts with two native techniques through level five and unlocks distinct action slots at seven and ten',()=>{
 for(const [id,m]of Object.entries(monari) as any){assert.deepEqual(m.techniques.map((t:any)=>t.level),[1,3,7,10]);assert.equal(new Set(m.techniques.map((t:any)=>t.animationClip)).size,4);const d=new Duel(id,'droplet','wild',events,[],{partners:{[id]:{level:5}},random:()=>.5});d.ai=Infinity;for(let i=0;i<4;i++){const accepted=d.move('tech'+i);assert.equal(accepted,i<2,id+'/'+i);advance(d,4);d.p.aura=100;}}
});
test('all 120 shared techniques with at least one eligible species execute their declared range, effect and damage model',()=>{
 const coverage=new Set<string>();for(const id of Object.keys(monari)){for(const t of moveLibrary(id).filter((t:any)=>t.shared)){coverage.add(t.id);const loadout=[t.id,...defaultLoadout(id).filter((k:string)=>k!==t.id)].slice(0,4);const d=new Duel(id,'droplet','practice',events,[],{partners:{[id]:{level:50}},loadouts:{[id]:loadout},known:{[id]:[t.id]},random:()=>.5});d.ai=Infinity;d.p.aura=100;const before=d.e.hp;assert.ok(d.move('tech0'),id+'/'+t.name);advance(d,3);assert.ok(Number.isFinite(d.e.hp));assert.equal(d.e.hp<before,t.clip!=='guard',id+'/'+t.name);assert.ok(d.p.cooldowns.filter((n:number)=>n>0).length<=1);}}
 // Missing Ice-only/Wing/Mouth combinations remain anatomy-gated, not granted to fake test species.
 // Physical and special specialists only learn a few off-type moves (archetypes.js).
 assert.ok(coverage.size>=75,'broad actual-roster coverage: '+coverage.size);
});
test('basic combinations split power, reward Sync once and preserve free defenses after exhaustion',()=>{
 for(const [id,count]of [['miko',3],['duskhare',2],['uvee',2]]){const d=new Duel(id,'droplet','practice',events,[],{random:()=>.5});d.ai=Infinity;d.move('strike');assert.equal(d.p.act.kind==='projectile'?d.p.act.shots.length:d.p.act.contacts.length,count);const burst=d.p.burst;advance(d,3);assert.ok(d.e.hp<d.e.max);assert.equal(d.p.burst-burst,8);assert.ok(d.e.max-d.e.hp<25,'one basic budget, not power per contact');}
});
function actor(){const a:any={id:'x',hp:100,max:100,aura:80,rhythm:70,bondLevel:1,ability:{},act:null};initializeConditions(a);return a;}
test('statuses apply once per clean action, cannot refresh indefinitely, and stun has a four-second protection window',()=>{
 const a=actor(),b=actor();const attack:any={technique:{effect:{condition:'stun',duration:3,auraDrain:99,syncDrain:99}}};applyMoveEffect(a,b,attack);assert.equal(b.conditions.stun.left,.6);assert.equal(b.conditionImmunity.stun,4);assert.equal(b.aura,68);const sync=b.rhythm;applyMoveEffect(a,b,attack);assert.equal(b.rhythm,sync);tickConditions(b,.7,true);assert.ok(!b.conditions.stun);applyMoveEffect(a,b,{technique:{effect:{condition:'stun',duration:.25}}});assert.ok(!b.conditions.stun);tickConditions(b,4,true);applyMoveEffect(a,b,{technique:{effect:{condition:'stun',duration:.25}}});assert.equal(b.conditions.stun.left,.25);
});
test('burn and poison share a non-stacking damage slot; bench time expires conditions without hidden KO, slow affects only approach',()=>{
 const a=actor(),b=actor();applyMoveEffect(a,b,{technique:{effect:{condition:'burn',duration:4}}});applyMoveEffect(a,b,{technique:{effect:{condition:'poison',duration:5}}});assert.ok(!b.conditions.poison);for(let i=0;i<240;i++)tickConditions(b,1/120,true);assert.ok(b.hp>=98&&b.hp<100);applyMoveEffect(a,b,{technique:{effect:{condition:'slow',duration:9}}});assert.equal(movementScale(b),.78);assert.equal(b.conditions.slow.left,5);const hp=b.hp;tickConditions(b,5,false);assert.equal(b.hp,hp);assert.equal(movementScale(b),1);assert.equal(Object.keys(b.conditions).length,0);
});
test('guarded contacts do not inflict conditions and multi-contact moves cannot repeatedly drain resources',()=>{
 const d=new Duel('duskhare','droplet','practice',events,[],{random:()=>.5});d.ai=Infinity;d.attack(d.e,'guard');d.e.act.t=.1;const t={...monari.duskhare.techniques[0],effect:{condition:'poison',duration:5,auraDrain:8}};d.attack(d.p,'strike',t);d.damage(d.p,d.e,'strike',d.p.act,.5);assert.ok(!d.e.conditions.poison);d.e.act=null;d.damage(d.p,d.e,'strike',d.p.act,.5);assert.ok(d.e.conditions.poison);const aura=d.e.aura;d.damage(d.p,d.e,'strike',d.p.act,.5);assert.equal(d.e.aura,aura);
});
test('each native technique and basic has a complete nonblank transparent animation, and no species shares identical native clips',async()=>{
 for(const id of [...Object.keys(monari).filter(id=>!newLineIds.includes(id)),'uvee-astral']){const digests=[];for(const clip of ['basic','tech-0','tech-1','tech-2','tech-3']){assert.ok(clipsFor(id).includes(clip));const contents=[];for(let n=1;n<=8;n++){const b=await readFile('v2/assets/hd/'+id+'/'+clip+'/'+String(n).padStart(2,'0')+'.webp');contents.push(b.toString('base64'));const {data,info}=await sharp(b).ensureAlpha().raw().toBuffer({resolveWithObject:true});assert.equal(info.width,512);assert.equal(info.height,512);let visible=0,clear=0;for(let i=3;i<data.length;i+=4){if(data[i]>64)visible++;if(data[i]===0)clear++;}assert.ok(visible>100&&clear>10000,id+'/'+clip+'/'+n);}digests.push(contents.join());}assert.equal(new Set(digests.slice(1)).size,4,id+' techniques need distinct cels');}
});
