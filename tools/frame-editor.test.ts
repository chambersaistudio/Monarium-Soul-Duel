import assert from 'node:assert/strict';
import test from 'node:test';
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import sharp from 'sharp';
import {deflateSync} from 'node:zlib';
import {ART_IDS,ART_SCOPE} from '../v2/art-settings.js';
import {clipsFor,validateFrameSelection,retainedFrames,timelineFrame} from '../v2/frame-policy.js';
import {acceptPublishedFrames,getFramePlan,publishedClip,setFramePreview,validatePublishedClip} from '../v2/frame-settings.js';
import {canvasPoint,brushStroke,framePatch} from '../v2/admin/pixel-brush.js';
import {validFrameClip,validateFramePatch,decodeFramePng,MAX_PNG} from '../server/src/framePolicy.ts';
import {createFrameArtRouter} from '../server/src/routes/frameArt.ts';
const asset='00000000-0000-4000-8000-000000000001';
const png=async()=> 'data:image/png;base64,'+(await sharp({create:{width:512,height:512,channels:4,background:{r:110,g:40,b:190,alpha:.5}}}).png().toBuffer()).toString('base64');
test('every registered form has matching client/server actions and excludes only valid frames',()=>{
 for(const id of ART_IDS)for(const clip of ['idle','strike','heavy','cast','hurt','guard','signature','walk','walk-up','walk-down'])assert.equal(validFrameClip(id,clip),clipsFor(id).includes(clip));
 assert.equal(validFrameClip('bonders/erix','idle'),false);assert.deepEqual(clipsFor('future'),[]);assert.deepEqual(validateFrameSelection('uvee','cast',[8,2]),[2,8]);
 for(const value of [[1,1],[0],[9],[1.5],['1'],Array.from({length:8},(_,i)=>i+1),null])assert.throws(()=>validateFrameSelection('miko','idle',value));
 assert.throws(()=>validateFrameSelection('uvee-astral','walk',[]));
});
test('excluding cels redistributes the visual sequence across the original eight-slot duration',()=>{
 const kept=retainedFrames([2,4,6,8]);assert.deepEqual(kept,[1,3,5,7]);
 assert.deepEqual(Array.from({length:8},(_,f)=>kept[timelineFrame(f,kept.length)]),[1,1,3,3,5,5,7,7]);
 assert.equal(timelineFrame(8,4),0);assert.equal(timelineFrame(-1,4),3);
 const single=retainedFrames([1,2,3,4,5,6,7]);for(let f=0;f<8;f++)assert.equal(single[timelineFrame(f,1)],8);
});
test('frame plans keep forms separate, overlay explicit pixel restorations and never affect bonders',()=>{
 acceptPublishedFrames({scope:ART_SCOPE,clips:[{id:'uvee',clip:'cast',revision:2,disabled:[2],edits:{3:asset}},{id:'uvee-astral',clip:'cast',revision:1,disabled:[],edits:{}}]});
 assert.equal(publishedClip('uvee','cast').revision,2);assert.ok(getFramePlan('uvee','cast').sources[3].endsWith(asset));
 setFramePreview({id:'uvee',clip:'cast',revision:2,stamp:10,disabled:[4],overrides:{3:null,5:'data:image/png;base64,aA=='}});
 assert.equal(getFramePlan('uvee','cast').sources[3],undefined);assert.equal(getFramePlan('uvee','cast').sources[5],'data:image/png;base64,aA==');assert.deepEqual(getFramePlan('uvee','cast').kept,[1,2,3,5,6,7,8]);
 assert.equal(getFramePlan('uvee-astral','cast').kept.length,8);assert.equal(getFramePlan('bonders/amari','down'),null);
 assert.throws(()=>acceptPublishedFrames({scope:'other-game',clips:[]}));assert.throws(()=>validatePublishedClip({id:'uvee',clip:'idle',revision:1,disabled:[],edits:{1:'../../private'}}));
 assert.throws(()=>setFramePreview({id:'uvee',clip:'idle',stamp:1,disabled:[],overrides:['x']}));setFramePreview(null);acceptPublishedFrames({scope:ART_SCOPE,clips:[]});
});
test('the runtime loads only retained cels, uses edited PNGs and falls back to original art on failed edits',async()=>{
 const priorImage=globalThis.Image,priorFetch=globalThis.fetch;
 class FakeImage{width=512;height=512;decoding='';crossOrigin='';onload:any;onerror:any;value='';set src(value:string){this.value=value;queueMicrotask(()=>value.includes('broken')?this.onerror?.():this.onload?.());}get src(){return this.value;}}
 Object.assign(globalThis,{Image:FakeImage,fetch:async()=>({ok:false,status:404})});
 try{
  const {warmCreature,creature}=await import('../v2/frame-cache.js');
  acceptPublishedFrames({scope:ART_SCOPE,clips:[{id:'uvee',clip:'idle',revision:5,disabled:[2,4,6,8],edits:{3:asset}}]});await warmCreature('uvee');
  assert.ok(creature('uvee','idle',0).src.endsWith('/idle/01.webp'));assert.equal(creature('uvee','idle',1),creature('uvee','idle',0));assert.ok(creature('uvee','idle',2).src.endsWith(asset));assert.ok(creature('uvee','idle',7).src.endsWith('/idle/07.webp'));
  setFramePreview({id:'uvee',clip:'idle',stamp:22,disabled:[2,4,6,8],overrides:{3:'data:image/png;base64,broken'}});await warmCreature('uvee');assert.ok(creature('uvee','idle',2).src.endsWith('/idle/03.webp'));
 }finally{Object.assign(globalThis,{Image:priorImage,fetch:priorFetch});setFramePreview(null);acceptPublishedFrames({scope:ART_SCOPE,clips:[]});}
});
test('brush coordinates follow zoom and erase uses alpha removal without changing the full canvas',()=>{
 const canvas={width:512,height:512,getBoundingClientRect:()=>({left:20,top:10,width:256,height:256})};assert.deepEqual(canvasPoint({clientX:84,clientY:74},canvas),{x:128,y:128});assert.deepEqual(canvasPoint({clientX:-20,clientY:1000},canvas),{x:0,y:512});
 const calls:any[]=[];const ctx:any={save(){calls.push('save');},restore(){calls.push('restore');},beginPath(){},moveTo(x:number,y:number){calls.push(['start',x,y]);},lineTo(x:number,y:number){calls.push(['end',x,y]);},stroke(){calls.push(this.globalCompositeOperation);},arc(...args:any[]){calls.push(args);},fill(){}};
 brushStroke(ctx,{x:1,y:2},{x:5,y:6},{tool:'erase',size:24,color:'#ffffff'});assert.ok(calls.includes('destination-out'));assert.deepEqual(calls[1],['start',1,2]);assert.equal(ctx.lineWidth,24);assert.equal(calls.at(-1),'restore');
 brushStroke(ctx,{x:1,y:2},{x:5,y:6},{tool:'paint',size:12,color:'#010203'});assert.ok(calls.includes('source-over'));assert.equal(ctx.fillStyle,'#010203');
 assert.deepEqual(framePatch({revision:3,disabled:[2],overrides:{1:null,4:'png'}}),{revision:3,disabled:[2],restore:[1],pixels:{4:'png'}});
});
test('PNG uploads retain RGBA transparency and reject wrong canvas sizes, invalid formats and compressed bombs',async()=>{
 const value=await png(),decoded=decodeFramePng(value);assert.equal(decoded.sha.length,64);const pixels=await sharp(decoded.png).raw().toBuffer({resolveWithObject:true});assert.equal(pixels.info.channels,4);assert.equal(pixels.data[3],128);
 const wrong='data:image/png;base64,'+(await sharp({create:{width:16,height:16,channels:4,background:'#0000'}}).png().toBuffer()).toString('base64');assert.throws(()=>decodeFramePng(wrong));
 for(const bad of ['data:image/jpeg;base64,aA==','data:image/png;base64,!!',value.slice(0,-25),'data:image/png;base64,'+'a'.repeat(MAX_PNG*2)])assert.throws(()=>decodeFramePng(bad));
 // Valid header around an oversized inflated IDAT must fail before allocating unbounded pixel rows.
 const header=decoded.png.subarray(0,33),data=deflateSync(Buffer.alloc(512*(512*4+1)+1));const chunk=Buffer.alloc(data.length+12);chunk.writeUInt32BE(data.length,0);chunk.write('IDAT',4);data.copy(chunk,8);const end=Buffer.from([0,0,0,0,73,69,78,68,0,0,0,0]);assert.throws(()=>decodeFramePng('data:image/png;base64,'+Buffer.concat([header,chunk,end]).toString('base64')));
 assert.throws(()=>validateFramePatch('uvee','cast',{revision:0,disabled:[],pixels:{1:value},restore:[1]}));assert.throws(()=>validateFramePatch('uvee','cast',{revision:0,disabled:[],pixels:{9:value}}));
});
test('API authenticates before parsing pixels, publishes a whole action atomically and restores originals',async()=>{
 const require=createRequire(process.cwd()+'/server/package.json'),express=require('express');let record:any=null,snapshot:any,assetWrites=0,queries=0,commits=0,releases=0;const bytes=decodeFramePng(await png()).png;
 const query=async(sql:string,args:any[]=[])=>{
  queries++;
  if(sql==='BEGIN'){snapshot=structuredClone(record);return {rows:[]};}if(sql==='ROLLBACK'){record=snapshot;return {rows:[]};}if(sql==='COMMIT'){commits++;return {rows:[]};}
  if(sql.startsWith('INSERT INTO game_art_frames')){record??={monari_id:args[1],clip:args[2],revision:0,disabled:[],edits:{}};return {rows:[]};}
  if(sql.startsWith('INSERT INTO game_art_frame_assets')){assetWrites++;return {rows:[{id:asset}]};}
  if(sql.startsWith('UPDATE')){record={...record,revision:record.revision+1,disabled:args[3],edits:JSON.parse(args[4])};return {rows:[structuredClone(record)]};}
  if(sql.startsWith('SELECT png'))return {rows:args[0]===asset?[{png:bytes}]:[]};
  return {rows:record?[structuredClone(record)]:[]};
 };
 const store:any={query,connect:async()=>({query,release:()=>releases++})};
 const authorize=(req:any,res:any,next:any)=>req.header('x-admin-secret')==='frame-test-only-key'?next():res.status(401).json({error:'Unauthorized'});
 const app=express();app.use('/frames',createFrameArtRouter(store,authorize));const server=createServer(app);await new Promise<void>(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+(server.address() as any).port+'/frames';
 const patch=(body:any,key?:string)=>fetch(base+'/uvee/cast',{method:'PATCH',headers:{'content-type':'application/json',...(key?{'x-admin-secret':key}:{})},body:typeof body==='string'?body:JSON.stringify(body)});
 try{
  assert.equal((await patch('not even JSON')).status,401);assert.equal(queries,0);assert.equal((await fetch(base+'/uvee/walk')).status,404);
  const empty=await fetch(base+'/uvee/cast');assert.equal(empty.status,200);assert.equal(empty.headers.get('access-control-allow-origin'),'*');assert.deepEqual((await empty.json()).edits,{});
  assert.equal((await patch({revision:0,disabled:[1,2,3,4,5,6,7,8]},'frame-test-only-key')).status,400);assert.equal(record,null);
  const saved=await patch({revision:0,disabled:[8,2],pixels:{3:await png()}},'frame-test-only-key');assert.equal(saved.status,200);const published=await saved.json();assert.equal(published.revision,1);assert.deepEqual(published.disabled,[2,8]);assert.deepEqual(published.edits,{3:asset});assert.equal(commits,1);assert.equal(assetWrites,1);
  const stale=await patch({revision:0,disabled:[],pixels:{4:await png()}},'frame-test-only-key');assert.equal(stale.status,409);assert.equal(assetWrites,1);assert.deepEqual(record.edits,{3:asset});assert.equal(commits,1);
  const assetResponse=await fetch(base+'/assets/'+asset);assert.equal(assetResponse.status,200);assert.equal(assetResponse.headers.get('content-type'),'image/png');assert.ok(assetResponse.headers.get('cache-control').includes('immutable'));assert.deepEqual(Buffer.from(await assetResponse.arrayBuffer()),bytes);
  assert.equal((await fetch(base+'/assets/invalid')).status,404);
  const restored=await patch({revision:1,disabled:[],restore:[3]},'frame-test-only-key');assert.equal(restored.status,200);assert.deepEqual((await restored.json()).edits,{});assert.equal(commits,2);assert.equal(releases,3);
  const manifest=await (await fetch(base)).json();assert.equal(manifest.scope,ART_SCOPE);assert.equal(manifest.clips[0].revision,2);
 }finally{await new Promise<void>((resolve,reject)=>server.close(error=>error?reject(error):resolve()));}
});
