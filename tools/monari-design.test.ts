import assert from 'node:assert/strict';
import test from 'node:test';
import sharp from 'sharp';
import {cleanMonariName,drawDesign,suggestNames,validateDesign,validateProfile} from '../server/src/monariDesign.ts';
const png=async()=>'data:image/png;base64,'+(await sharp({create:{width:300,height:200,channels:4,background:'#336699'}}).png().toBuffer()).toString('base64');
const good=async()=>({line:'glacia',stage:2,model:'gpt-image-2.6-sunburst',prompt:'Design the stage 2 evolution of Glacia.',source:await png(),requestId:'9ca49746-995f-42ba-9fa4-730a5a6c1df2'});
test('a drawing request is checked before anything is paid for',async()=>{
 const design=await validateDesign(await good());assert.equal(design.stage,2);assert.equal((await sharp(design.png).metadata()).format,'png');
 for(const wrong of [{stage:4},{line:'../x'},{model:'gpt-9'},{prompt:'hi'},{source:'https://example.com/a.png'},{source:'data:image/png;base64,AAAA'},{requestId:'1'}])await assert.rejects(validateDesign({...await good(),...wrong}));
});
test('drawing sends one transparent high-quality edit, keeps the key out of the prompt and never retries by itself',async()=>{
 const design=await validateDesign(await good());let calls=0;
 const picture=await drawDesign(design,'sk-test-never-real',async(url:any,init:any)=>{calls++;assert.equal(url,'https://api.openai.com/v1/images/edits');assert.equal(init.headers.Authorization,'Bearer sk-test-never-real');assert.equal(init.body.get('model'),design.model);assert.equal(init.body.get('background'),'transparent');assert.ok(!init.body.get('prompt').includes('sk-'));return new Response(JSON.stringify({data:[{b64_json:design.png.toString('base64')}]}));});
 assert.equal((await sharp(picture).metadata()).format,'webp');assert.equal(calls,1);
 await assert.rejects(drawDesign(design,'sk-test-never-real',async()=>{calls++;return new Response('{}',{status:429});}),/billing limit/);assert.equal(calls,2);
});
test('names and reviews are cleaned the same way the game reads them',async()=>{
 assert.equal(cleanMonariName(' Frost  Elle '),'Frost Elle');for(const bad of ['','x','Minari King','a1'])assert.throws(()=>cleanMonariName(bad));
 assert.deepEqual(validateProfile({key:'glacia',name:null}),{key:'glacia',name:null});assert.throws(()=>validateProfile({key:'glacia'}));assert.throws(()=>validateProfile({key:'glacia',status:'live'}));
 const names=await suggestNames({elements:['Ice'],look:'queen',line:['Glacia'],avoid:['Glacia']},'sk-test','model',async()=>new Response(JSON.stringify({choices:[{message:{content:'{"names":["Glacia","Nivara","nivara","B4d","Cryolune"]}'}}]})));assert.deepEqual(names,['Nivara','Cryolune']);
});
