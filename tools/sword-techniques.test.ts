import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import sharp from 'sharp';
import {createCampaign,selectStarter,joinPartner} from '../v2/campaign.js';
import {equipTechnique,moveLibrary,defaultLoadout,normalizeLoadout} from '../v2/loadouts.js';
import {clipsFor} from '../v2/frame-policy.js';
import {animationFramePrompt,animationPhases} from '../v2/admin/animation-plan.js';
Object.assign(globalThis,{Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{addEventListener(){}}});

test('approved swords unlock at 17, survive save normalization and cannot be granted to another species',async()=>{
 const {Duel}=await import('../v2/duel.js');
 for(const [id,key] of [['miko','lumen-edge'],['umbrelette','dark-blade']]){
  const s=createCampaign();selectStarter(s,'droplet');joinPartner(s,id,16);
  assert.match(equipTechnique(s,id,0,key),/level 17/);
  const forged=[key,...defaultLoadout(id).slice(1)];
  assert.deepEqual(normalizeLoadout(id,forged,16),defaultLoadout(id));
  s.partners[id].level=17;assert.equal(equipTechnique(s,id,0,key),'');
  assert.deepEqual(normalizeLoadout(id,s.loadouts[id],17),s.loadouts[id]);
  const d=new Duel(id,'droplet','practice',{hint(){},finish(){}},[],{partners:s.partners,loadouts:s.loadouts,random:()=>.99});
  d.ai=Infinity;const hp=d.e.hp;assert.ok(d.move('tech0'));
  // Umbrelet's blade uses its own rig-driven action; Miko keeps the approved sword cels.
  assert.equal(d.p.act.animationClip,id==='umbrelette'?'move-blade':'move-sword');assert.equal(d.p.act.duration,id==='umbrelette'?1.15:1.05);
  assert.equal(d.p.act.contacts.length,2);assert.equal(d.p.act.kind,'melee');
  for(let n=0;n<360;n++)d.update(1/120);
  assert.ok(d.e.hp<hp,'approved sword reaches its opponent');
  assert.ok(!moveLibrary('droplet').some(t=>t.id===key&&t.available));
 }
});
test('six tentacles are available before swords and use their own midrange physical action',async()=>{
 const s=createCampaign();selectStarter(s,'droplet');joinPartner(s,'umbrelette',1);
 assert.equal(equipTechnique(s,'umbrelette',0,'umbrelet-six-tentacles'),'');
 const t=moveLibrary('umbrelette').find(t=>t.id==='umbrelet-six-tentacles');
 assert.equal(t.level,1);assert.equal(t.animationClip,'move-tentacles');assert.equal(t.category,'Physical');
 assert.ok(t.profile.reach>.23);assert.equal(t.profile.armor,0);
 assert.ok(clipsFor('umbrelette').includes('move-tentacles'));
 assert.ok(!clipsFor('miko').includes('move-tentacles'));assert.ok(!clipsFor('droplet').includes('move-sword'));
});
test('approved source actions contain eight distinct transparent cels with empty canvas edges',async()=>{
 for(const [source,clip,fps] of [['umbrelet-savage','sword',24],['miko-savage','sword',24],['umbrelet-combat','tentacles',25]]){
  const root='tools/hd-art/magi-dec01/cels/'+source;
  const manifest=JSON.parse(await readFile(root+'/frames.json','utf8'));
  assert.equal(manifest.source_fps,fps);
  const hashes=new Set();
  for(let n=1;n<=8;n++){
   const bytes=await readFile(root+'/'+clip+'/'+String(n).padStart(2,'0')+'.png');hashes.add(bytes.toString('base64'));
   const {data,info}=await sharp(bytes).ensureAlpha().raw().toBuffer({resolveWithObject:true});
   assert.deepEqual([info.width,info.height],[512,512]);
   for(let x=0;x<512;x++){assert.equal(data[x*4+3],0);assert.equal(data[(511*512+x)*4+3],0);}
   for(let y=0;y<512;y++){assert.equal(data[(y*512)*4+3],0);assert.equal(data[(y*512+511)*4+3],0);}
  }
  assert.equal(hashes.size,8);
 }
});
test('sword frame direction keeps a focused face and creature movement',()=>{
 const p=animationFramePrompt({name:'Light Sword',motion:'sword',prompt:'Savage creature cleaves',phase:animationPhases('sword')[2],frame:3});
 assert.match(p,/Keep the determined reference face and closed mouth/);assert.doesNotMatch(p,/gritted|grimace|never freeze/i);
 assert.equal(animationPhases('sword').length,8);assert.equal(animationPhases('tentacles').length,8);
});
