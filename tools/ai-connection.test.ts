import assert from 'node:assert/strict';
import test from 'node:test';
import {createConnectionController} from '../v2/admin/ai-connection.js';
import {normalizeOpenAIKey,testOpenAIConnection,IMAGE_MODEL} from '../server/src/frameAi.ts';
const key='sk-test-connection-key-not-real-12345';
const configured={configured:true,model:IMAGE_MODEL,managedByEnvironment:false};

test('a connection save remains open and busy through server read-back, then clears the field only after confirmation',async()=>{
 let finishSave:any,finishRead:any,clears=0;const calls:any[]=[];
 const c=createConnectionController({hasAdmin:()=>true,onSaved:()=>clears++,request:async(path:any,options:any)=>{calls.push({path,...options});return new Promise(r=>options?.method==='PUT'?finishSave=r:finishRead=r);}});
 const saving=c.save('  '+key+'\n');assert.ok(c.state.open);assert.ok(c.state.busy);assert.equal(c.state.status,'pending');assert.equal(calls[0].body.apiKey,key);assert.equal(clears,0);
 assert.equal(await c.refresh(),false,'no overlapping refresh may erase save feedback');finishSave(configured);await new Promise(r=>setImmediate(r));assert.equal(calls.length,2);assert.ok(c.state.busy);assert.equal(clears,0);
 finishRead(configured);assert.ok(await saving);assert.ok(c.state.open);assert.equal(c.state.status,'success');assert.match(c.state.message,/Saved securely/);assert.equal(clears,1);assert.deepEqual(c.state.settings,configured);assert.ok(!JSON.stringify(c.state).includes(key),'no API key in serializable UI state');
});

test('an expired admin session displays inline reconnection and retains the entered key for a successful retry',async()=>{
 let authorized=true,clears=0,fail=true;const request=async(_path:any,options:any)=>{if(fail){authorized=false;const error:any=Error('Unauthorized');error.status=401;throw error;}return configured;};
 const c=createConnectionController({request,hasAdmin:()=>authorized,connect:async password=>{assert.equal(password,'test-admin-only');authorized=true;},onSaved:()=>clears++});
 assert.equal(await c.save(key),false);assert.ok(c.state.open);assert.ok(c.state.needsAdmin);assert.equal(clears,0);assert.match(c.state.message,/admin session expired/i);
 assert.ok(await c.unlock('test-admin-only'));assert.ok(!c.state.needsAdmin);assert.ok(c.state.open);assert.equal(clears,0);fail=false;assert.ok(await c.save(key));assert.equal(clears,1);
});

test('server rejection, unavailable service and failed persistence stay visible without clearing the key or collapsing settings',async()=>{
 for(const message of ['Enter a valid OpenAI API key.','The service is unavailable.','Save confirmation timed out.']){let cleared=false;const c=createConnectionController({hasAdmin:()=>true,onSaved:()=>cleared=true,request:async()=>{throw Error(message);}});assert.equal(await c.save(key),false);assert.equal(c.state.message,message);assert.equal(c.state.status,'error');assert.ok(c.state.open);assert.ok(!c.state.busy);assert.ok(!cleared);}
 let cleared=false;const c=createConnectionController({hasAdmin:()=>true,onSaved:()=>cleared=true,request:async(_p:any,o:any)=>o?.method==='PUT'?configured:{configured:false}});assert.equal(await c.save(key),false);assert.match(c.state.message,/did not confirm/);assert.ok(!cleared);
});

test('Test connection uses an unsaved entered key or the saved key, without silently saving or starting an image edit',async()=>{
 const calls:any[]=[];let clears=0;const c=createConnectionController({hasAdmin:()=>true,onSaved:()=>clears++,request:async(path:any,options:any)=>{calls.push({path,...options});return {...configured,verified:true,message:'Connection verified. No image generated.'};}});
 assert.ok(await c.test(key));assert.equal(calls[0].path,'/ai/settings/test');assert.equal(calls[0].method,'POST');assert.deepEqual(calls[0].body,{apiKey:key});assert.match(c.state.message,/Press Save/);assert.equal(clears,0);assert.ok(c.state.open);
 assert.ok(await c.test());assert.deepEqual(calls[1].body,{});assert.match(c.state.message,/Connection verified/);assert.equal(clears,0);assert.equal(calls.length,2);
});

test('OpenAI key normalization accepts paste padding and refuses embedded spaces or header injection',()=>{
 assert.equal(normalizeOpenAIKey('\n '+key+' \r\n'),key);
 for(const bad of [null,'',key+' extra',key+'\nX-Header: injected','"'+key+'"'])assert.throws(()=>normalizeOpenAIKey(bad));
});

test('the provider connection test is a bounded model lookup, with safe errors and no generation endpoint',async()=>{
 let count=0;const result=await testOpenAIConnection(key,async(url:any,options:any)=>{count++;assert.equal(url,'https://api.openai.com/v1/models/'+IMAGE_MODEL);assert.equal(options.headers.Authorization,'Bearer '+key);assert.ok(options.signal);assert.ok(!options.body);return Response.json({id:IMAGE_MODEL});});assert.equal(count,1);assert.ok(result.verified);
 for(const [status,pattern]of [[401,/rejected this API key/],[403,/model-read access/],[404,/could not access/],[429,/rate limiting/],[503,/503/]] as const)await assert.rejects(()=>testOpenAIConnection(key,async()=>new Response('secret should never be echoed',{status})),pattern);
 await assert.rejects(()=>testOpenAIConnection(key,async()=>{throw Error('secret should never be echoed');}),/Could not reach OpenAI/);
});
