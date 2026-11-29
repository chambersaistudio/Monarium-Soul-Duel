import assert from 'node:assert/strict';
import test from 'node:test';
import {runFrameBatch} from '../v2/admin/batch-queue.js';
const item=(n:number)=>({frame:n,body:{frame:n,requestId:'request-'+n},status:'queued',proposal:'',jobId:''});
const batch=()=>({items:[item(4),item(5),item(6)],running:false,stop:false,message:''});
const persist=async()=>{},wait=async()=>{};
test('batch edits submit serially, retain all proposals and do not change draft source frames',async()=>{
 const r=batch();let active=0;const order:any[]=[];
 await runFrameBatch(r,{persist,wait,request:async(path:any,options:any)=>{order.push(path);if(options){assert.equal(active,0);active++;assert.equal(options.body.requestId,'request-'+options.body.frame);return {id:'job-'+options.body.frame,status:'running'};}active--;return {status:'ready',proposal:'png-'+path.at(-1)};}});
 assert.deepEqual(order,['/ai/jobs','/ai/jobs/job-4','/ai/jobs','/ai/jobs/job-5','/ai/jobs','/ai/jobs/job-6']);assert.deepEqual(r.items.map(i=>i.proposal),['png-4','png-5','png-6']);assert.ok(!r.running);
});
test('unknown submission resumes with the same request ID and completed jobs are never generated twice',async()=>{
 const r=batch(),seen:any[]=[];let drop=true;
 const request=async(path:any,options:any)=>{if(options){seen.push(options.body.requestId);if(drop){drop=false;throw Error('Network timeout');}return {id:'job-'+options.body.frame,status:'running'};}return {status:'ready',proposal:'png'};};
 await runFrameBatch(r,{persist,wait,request});assert.equal(r.items[0].status,'uncertain');assert.equal(r.items[1].status,'queued');assert.deepEqual(seen,['request-4']);
 await runFrameBatch(r,{persist,wait,request});assert.deepEqual(seen,['request-4','request-4','request-5','request-6']);
 await runFrameBatch(r,{persist,wait,request});assert.equal(seen.length,4);
});
test('reload polls the retained job; failure retains previous proposals and stops spending on queued frames',async()=>{
 const r=batch();r.items[0]={...r.items[0],status:'ready',proposal:'approved-later'};r.items[1]={...r.items[1],status:'running',jobId:'retained-job'};let posts=0;
 await runFrameBatch(r,{persist,wait,request:async(path:any,options:any)=>{if(options)posts++;assert.equal(path,'/ai/jobs/retained-job');return {status:'failed',error:'Provider billing limit'};}});
 assert.equal(posts,0);assert.equal(r.items[0].proposal,'approved-later');assert.equal(r.items[2].status,'queued');assert.match(r.message,/billing limit/);
});
test('pause finishes the active job and leaves later frames queued for explicit resume',async()=>{
 const r=batch();let posts=0;
 await runFrameBatch(r,{persist,wait,request:async(_path:any,options:any)=>{if(options){posts++;return {id:'job',status:'running'};}r.stop=true;return {status:'ready',proposal:'png'};}});
 assert.equal(posts,1);assert.equal(r.items[0].status,'ready');assert.equal(r.items[1].status,'queued');assert.match(r.message,/paused/);
});
