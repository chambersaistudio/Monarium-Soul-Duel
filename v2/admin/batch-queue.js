// One paid request at a time. An uncertain POST is retried with its original
// request ID; a recovered running job is polled rather than submitted again.
const pad=n=>String(n).padStart(2,'0');
export async function runFrameBatch(record,{request,persist,changed=()=>{},prepare=()=>{},wait=()=>new Promise(resolve=>setTimeout(resolve,1800))}){
 if(record.running)return;
 record.running=true;record.stop=false;changed();
 try{
  for(const item of record.items){
   if(record.stop)break;
   if(!['queued','running','submitting','uncertain'].includes(item.status))continue;
   record.message='Working on frame '+pad(item.frame)+'…';changed();
   if(!item.jobId){
    if(item.status==='queued')await prepare(item,record);
    item.status='submitting';await persist(record);
    try{
     const result=await request('/ai/jobs',{method:'POST',body:item.body,timeout:20000});
     item.jobId=result.id;item.status=result.status;item.error=result.error||'';item.proposal=result.proposal||'';await persist(record);
    }catch(error){item.status=error.status?'failed':'uncertain';item.error=error.message;await persist(record);throw error;}
   }
   const started=Date.now();
   while(item.status==='running'&&Date.now()-started<250000){
    await wait();const result=await request('/ai/jobs/'+item.jobId);
    item.status=result.status;item.error=result.error||'';item.proposal=result.proposal||'';await persist(record);changed();
   }
   if(item.status==='running')throw Error('This frame is still running. Resume to check the same request.');
   if(item.status==='failed')throw Error(item.error||'Frame generation failed.');
  }
  record.message=record.stop?'Batch paused. Resume when ready.':'Batch ready for review.';
 }catch(error){record.message=error.message+' Completed proposals are retained.';}
 finally{record.running=false;await persist(record);changed();}
}
