import express,{Router,type RequestHandler} from 'express';
import type {Pool} from 'pg';
import {ART_SCOPE} from '../gameArtPolicy.js';
import {editWithOpenAI,IMAGE_MODEL,openKey,sealKey,validateAiEdit,normalizeOpenAIKey,testOpenAIConnection} from '../frameAi.js';
export function createFrameAiRouter(store:Pick<Pool,'query'|'connect'>,requireAdmin:RequestHandler,config:{secret:string;apiKey?:string},generate=editWithOpenAI,verify=testOpenAIConnection){
 const router=Router();router.use(requireAdmin);router.use(express.json({limit:'4mb'}));router.use((_req,res,next)=>{res.setHeader('Cache-Control','no-store');next();});
 async function key(){if(config.apiKey)return config.apiKey;const r=await store.query('SELECT encrypted_key FROM game_art_ai_settings WHERE scope=$1',[ART_SCOPE]);return r.rows[0]?openKey(r.rows[0].encrypted_key,config.secret):'';}
 router.get('/settings',async(_req,res,next)=>{try{res.json({configured:Boolean(await key()),referenceFrames:true,animationSequences:true,model:IMAGE_MODEL,managedByEnvironment:Boolean(config.apiKey)});}catch(e){next(e);}});
 router.put('/settings',async(req,res,next)=>{try{if(config.apiKey){res.status(409).json({error:'This connection is managed by the server environment.'});return;}let value;try{value=normalizeOpenAIKey(req.body?.apiKey);}catch(e){res.status(400).json({error:(e as Error).message});return;}
 await store.query('INSERT INTO game_art_ai_settings(scope,encrypted_key) VALUES($1,$2) ON CONFLICT(scope) DO UPDATE SET encrypted_key=EXCLUDED.encrypted_key,updated_at=NOW()',[ART_SCOPE,sealKey(value,config.secret)]);res.json({configured:true,model:IMAGE_MODEL});}catch(e){next(e);}});
 router.post('/settings/test',async(req,res,next)=>{
  let value;try{value=req.body?.apiKey!==undefined?normalizeOpenAIKey(req.body.apiKey):await key();}catch(e){res.status(400).json({error:(e as Error).message});return;}
  if(!value){res.status(400).json({error:'No OpenAI key is saved. Enter a key to test, or save it first.'});return;}
  try{const result=await verify(value);res.json({...result,configured:Boolean(await key()),managedByEnvironment:Boolean(config.apiKey)});}
  catch(e){res.status(502).json({error:e instanceof Error?e.message:'OpenAI connection test failed. The saved key was not changed.'});}
 });
 const shape=(r:any)=>({id:r.id,monariId:r.monari_id,clip:r.clip,frame:r.frame,prompt:r.prompt,status:r.status,error:r.error??null,...(r.result?{proposal:'data:image/png;base64,'+r.result.toString('base64')}:{})});
 router.get('/jobs/:id',async(req,res,next)=>{if(!/^[0-9a-f-]{36}$/i.test(String(req.params.id))){res.status(404).json({error:'Proposal not found.'});return;}try{const r=await store.query('SELECT * FROM game_art_ai_jobs WHERE id=$1 AND scope=$2',[req.params.id,ART_SCOPE]);if(!r.rows[0]){res.status(404).json({error:'Proposal not found.'});return;}const row=r.rows[0];if(row.status==='running'&&Date.now()-new Date(row.created_at).getTime()>240000){await store.query("UPDATE game_art_ai_jobs SET status='failed',error=$2,updated_at=NOW() WHERE id=$1 AND status='running'",[row.id,'The generation ended without a result. Check the API account before retrying.']);row.status='failed';row.error='The generation ended without a result. Check the API account before retrying.';}res.json(shape(row));}catch(e){next(e);}});
 router.post('/jobs',async(req,res,next)=>{
 let edit;try{edit=validateAiEdit(req.body);}catch(e){res.status(400).json({error:(e as Error).message});return;}
 try{const apiKey=await key();if(!apiKey){res.status(503).json({error:'Connect OpenAI in AI settings first. Your frame and local edits are unchanged.'});return;}
 const client=await store.connect();let job;try{await client.query('BEGIN');await client.query('SELECT pg_advisory_xact_lock(684271902)');const existing=await client.query('SELECT * FROM game_art_ai_jobs WHERE request_id=$1',[edit.requestId]);if(existing.rows[0]){const row=existing.rows[0];if(row.scope!==ART_SCOPE||row.source_sha!==edit.sha||row.prompt!==edit.prompt||row.monari_id!==edit.id||row.clip!==edit.clip||row.frame!==edit.frame){await client.query('ROLLBACK');res.status(409).json({error:'This edit request already belongs to a different frame. Start a new edit.'});return;}await client.query('COMMIT');res.json(shape(row));return;}
 const limits=await client.query("SELECT COUNT(*) FILTER(WHERE status='running' AND created_at>NOW()-INTERVAL '4 minutes')::int AS active, COUNT(*)::int AS recent FROM game_art_ai_jobs WHERE scope=$1 AND created_at>NOW()-INTERVAL '30 minutes'",[ART_SCOPE]);if(limits.rows[0].active>=2||limits.rows[0].recent>=48){await client.query('ROLLBACK');res.status(429).json({error:'The workshop allows two active edits and forty-eight requests per 30 minutes. Wait before starting another.'});return;}
 const r=await client.query('INSERT INTO game_art_ai_jobs(request_id,scope,monari_id,clip,frame,prompt,source_sha) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *',[edit.requestId,ART_SCOPE,edit.id,edit.clip,edit.frame,edit.prompt,edit.sha]);job=r.rows[0];await client.query('COMMIT');}catch(e){await client.query('ROLLBACK');throw e;}finally{client.release();}
 res.status(202).json(shape(job));
 // Generations are proposals only. Publication remains the existing revisioned PATCH.
 void generate(edit,apiKey).then(png=>store.query("UPDATE game_art_ai_jobs SET status='ready',result=$2,updated_at=NOW() WHERE id=$1 AND status='running'",[job.id,png])).catch(async e=>{const message=e?.name==='TimeoutError'?'OpenAI timed out. Check the API account before retrying.':e instanceof Error?e.message:'The edit failed. No frame was changed.';await store.query("UPDATE game_art_ai_jobs SET status='failed',error=$2,updated_at=NOW() WHERE id=$1 AND status='running'",[job.id,message.slice(0,300)]).catch(()=>{});});
 }catch(e){next(e);}
 });return router;
}
