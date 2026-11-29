import assert from 'node:assert/strict';
import test from 'node:test';
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {ART_IDS,DEFAULT_OUTLINES,validateOutlines,acceptPublishedAppearance,setAppearancePreview,getOutlineWidth,appearanceChanges,rebaseAppearanceDraft} from '../v2/art-settings.js';
import {outlineCel} from '../v2/cel-outline.js';
import {ART_IDS as SERVER_IDS,DEFAULT_OUTLINES as SERVER_DEFAULTS,validateOutlinePatch,ART_SCOPE} from '../server/src/gameArtPolicy.ts';
import {createGameArtRouter} from '../server/src/routes/gameArt.ts';
const requireServer=createRequire(process.cwd()+'/server/package.json'),express=requireServer('express');
test('client and server register the same independent forms and reviewed defaults including Miko',()=>{
 assert.deepEqual(SERVER_IDS,[...ART_IDS]);assert.deepEqual(SERVER_DEFAULTS,{...DEFAULT_OUTLINES});assert.equal(DEFAULT_OUTLINES.miko,3);assert.equal(DEFAULT_OUTLINES.uvee,0);assert.equal(DEFAULT_OUTLINES['uvee-astral'],0);assert.equal(getOutlineWidth('future-species'),0);assert.equal(getOutlineWidth('bonders/erix'),0);
});
test('outlines reject invalid widths, unknown asset IDs, partial invalid objects and prototype keys',()=>{
 for(const value of [null,[],{miko:-1},{miko:7},{miko:2.5},{miko:'3'},{future:3},JSON.parse('{"__proto__":3}'),{miko:3,uvee:Infinity}]){assert.throws(()=>validateOutlines(value));assert.throws(()=>validateOutlinePatch(value));}assert.deepEqual(validateOutlines({miko:4,'uvee-astral':0}),{miko:4,'uvee-astral':0});
});
test('published settings and local preview treat off as an explicit zero and keep forms separate',()=>{
 acceptPublishedAppearance({scope:ART_SCOPE,revision:1,outlines:{miko:4,uvee:0,'uvee-astral':0}});assert.equal(getOutlineWidth('miko'),4);setAppearancePreview({miko:0,'uvee-astral':2});assert.equal(getOutlineWidth('miko'),0);assert.equal(getOutlineWidth('uvee'),0);assert.equal(getOutlineWidth('uvee-astral'),2);setAppearancePreview(null);assert.equal(getOutlineWidth('miko'),4);acceptPublishedAppearance({scope:ART_SCOPE,revision:0,outlines:DEFAULT_OUTLINES});assert.throws(()=>acceptPublishedAppearance({scope:'another-game',revision:1,outlines:{miko:2}}));
});
test('the outline renderer preserves source art when disabled and uses the chosen source-pixel radius when enabled',()=>{
 const strokes:any[]=[];const image={width:512,height:512};const make=()=>({width:0,height:0,getContext:()=>({drawImage:(...args:any[])=>strokes.push(args),getImageData:()=>({data:new Uint8ClampedArray([255,255,255,255,255,255,255,100])}),putImageData:(pixels:any)=>{assert.deepEqual([...pixels.data],[12,13,18,255,12,13,18,0]);}})});
 const previous=globalThis.document;Object.assign(globalThis,{document:{createElement:make}});try{assert.equal(outlineCel(image,0),image);const outlined=outlineCel(image,4);assert.notEqual(outlined,image);assert.ok(strokes.some(args=>args[1]===4&&args[2]===0));assert.deepEqual(strokes.at(-1),[image,0,0]);}finally{Object.assign(globalThis,{document:previous});}
});
test('appearance API reads public settings, authenticates writes, validates values and rejects stale revisions atomically',async()=>{
 let record:any={scope:ART_SCOPE,revision:0,outlines:{...DEFAULT_OUTLINES},updated_at:'2026-11-29T00:00:00Z'},updates=0;
 const store={query:async(sql:string,params:any[])=>{if(sql.startsWith('SELECT'))return {rows:[structuredClone(record)],rowCount:1};updates++;if(params[2]!==record.revision)return {rows:[],rowCount:0};record={...record,revision:record.revision+1,outlines:{...record.outlines,...JSON.parse(params[1])}};return {rows:[structuredClone(record)],rowCount:1};}};
 const authorize=(req:any,res:any,next:any)=>req.header('x-admin-secret')==='test-only-admin-key'?next():res.status(401).json({error:'Unauthorized'});
 const app=express();app.use(express.json());app.use('/api/game-art',createGameArtRouter(store,authorize));const server=createServer(app);await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));const address=server.address() as any,base='http://127.0.0.1:'+address.port+'/api/game-art';
 try{
  const read=await fetch(base+'/settings');assert.equal(read.status,200);assert.equal((await read.json()).outlines.miko,3);assert.equal(read.headers.get('cache-control'),'no-store');assert.equal(read.headers.get('access-control-allow-origin'),'*');assert.equal((await fetch(base+'/admin')).status,401);
  const patch=(body:any,key?:string)=>fetch(base+'/settings',{method:'PATCH',headers:{'content-type':'application/json',...(key?{'x-admin-secret':key}:{})},body:JSON.stringify(body)});
  assert.equal((await patch({revision:0,outlines:{miko:5}})).status,401);assert.equal(updates,0);
  assert.equal((await patch({revision:0,outlines:{miko:9}},'test-only-admin-key')).status,400);assert.equal(updates,0);
  const saved=await patch({revision:0,outlines:{miko:4,'uvee-astral':0}},'test-only-admin-key');assert.equal(saved.status,200);const current=await saved.json();assert.equal(current.revision,1);assert.equal(current.outlines.miko,4);assert.equal(current.outlines.uvee,0);assert.equal(current.outlines.pangnor,3);
  assert.equal((await patch({revision:0,outlines:{uvee:6}},'test-only-admin-key')).status,409);assert.equal(record.outlines.uvee,0);assert.equal((await fetch(base+'/admin',{headers:{'x-admin-secret':'test-only-admin-key'}})).status,200);
 }finally{await new Promise<void>((resolve,reject)=>server.close(error=>error?reject(error):resolve()));}
});

test('reloading a newer publication retains only this draft’s edits and preserves unrelated creator changes',()=>{
 const old={...DEFAULT_OUTLINES},draft={...old,miko:5},latest={...old,pangnor:6};assert.deepEqual(appearanceChanges(draft,old),{miko:5});const rebased=rebaseAppearanceDraft(draft,old,latest);assert.equal(rebased.miko,5);assert.equal(rebased.pangnor,6);assert.deepEqual(appearanceChanges(rebased,latest),{miko:5});
});
