import express,{Router,type RequestHandler} from 'express';
import type {Pool} from 'pg';
import {ART_SCOPE} from '../gameArtPolicy.js';
import {openKey} from '../frameAi.js';
import {drawDesign,suggestNames,validateDesign,validateProfile,validateRarities,validKey,validUuid} from '../monariDesign.js';
// Names, review status and evolution drawings from the admin Database.
export function createMonariDesignRouter(store:Pick<Pool,'query'|'connect'>,requireAdmin:RequestHandler,config:{secret:string;apiKey?:string;nameModel?:string},draw=drawDesign,suggest=suggestNames){
 const router=Router();
 const quiet:RequestHandler=(_req,res,next)=>{res.setHeader('Cache-Control','no-store');next();};
 // The game reads names from any address, so this one is open and holds nothing private.
 router.get('/names',quiet,async(_req,res,next)=>{res.setHeader('Access-Control-Allow-Origin','*');try{const r=await store.query('SELECT monari_key,name FROM game_monari_profiles WHERE scope=$1 AND name IS NOT NULL',[ART_SCOPE]);res.json({scope:ART_SCOPE,names:Object.fromEntries(r.rows.map((x:any)=>[x.monari_key,x.name]))});}catch(e){next(e);}});
 // How rare each Monari is, where the creator chose something else than its design sheet (v2/rarity.js). Open for the same reason.
 router.get('/rarities',quiet,async(_req,res,next)=>{res.setHeader('Access-Control-Allow-Origin','*');try{const r=await store.query('SELECT monari_id AS id,rarity FROM game_monari_rarity WHERE scope=$1 ORDER BY monari_id',[ART_SCOPE]);res.json({rarities:r.rows});}catch(e){next(e);}});
 router.use(requireAdmin,quiet);
 const json=express.json({limit:'9mb'});
 async function key(){if(config.apiKey)return config.apiKey;const r=await store.query('SELECT encrypted_key FROM game_art_ai_settings WHERE scope=$1',[ART_SCOPE]);return r.rows[0]?openKey(r.rows[0].encrypted_key,config.secret):'';}
 // Several at once, all or nothing. A rarity of null goes back to the design sheet.
 router.put('/rarities',json,async(req,res,next)=>{
  let changes;try{changes=validateRarities(req.body);}catch(e){res.status(400).json({error:(e as Error).message});return;}
  const client=await store.connect();
  try{
   await client.query('BEGIN');
   for(const {id,rarity} of changes)rarity===null?await client.query('DELETE FROM game_monari_rarity WHERE scope=$1 AND monari_id=$2',[ART_SCOPE,id]):await client.query('INSERT INTO game_monari_rarity(scope,monari_id,rarity) VALUES($1,$2,$3) ON CONFLICT(scope,monari_id) DO UPDATE SET rarity=EXCLUDED.rarity,updated_at=NOW()',[ART_SCOPE,id,rarity]);
   const r=await client.query('SELECT monari_id AS id,rarity FROM game_monari_rarity WHERE scope=$1 ORDER BY monari_id',[ART_SCOPE]);
   await client.query('COMMIT');res.json({rarities:r.rows});
  }catch(e){await client.query('ROLLBACK').catch(()=>undefined);next(e);}finally{client.release();}
 });
 const profile=(x:any)=>({key:x.monari_key,name:x.name??null,status:x.status??null});
 const shape=(x:any,picture=false)=>({id:x.id,line:x.line_id,stage:x.stage,model:x.model,prompt:x.prompt,status:x.status,chosen:Boolean(x.chosen),error:x.error??null,createdAt:x.created_at,...(picture&&x.result?{picture:'data:image/webp;base64,'+x.result.toString('base64')}:{})});
 router.get('/profiles',async(_req,res,next)=>{try{const r=await store.query('SELECT monari_key,name,status FROM game_monari_profiles WHERE scope=$1',[ART_SCOPE]);res.json({profiles:r.rows.map(profile)});}catch(e){next(e);}});
 router.patch('/profiles',json,async(req,res,next)=>{
  let change;try{change=validateProfile(req.body);}catch(e){res.status(400).json({error:(e as Error).message});return;}
  try{
   if(change.name){const same=await store.query('SELECT monari_key FROM game_monari_profiles WHERE scope=$1 AND lower(name)=lower($2) AND monari_key<>$3',[ART_SCOPE,change.name,change.key]);if(same.rows[0]){res.status(409).json({error:'Another Monari already has that name.'});return;}}
   const r=await store.query('INSERT INTO game_monari_profiles(scope,monari_key,name,status) VALUES($1,$2,$3,$4) ON CONFLICT(scope,monari_key) DO UPDATE SET name=CASE WHEN $5 THEN EXCLUDED.name ELSE game_monari_profiles.name END,status=CASE WHEN $6 THEN EXCLUDED.status ELSE game_monari_profiles.status END,updated_at=NOW() RETURNING monari_key,name,status',[ART_SCOPE,change.key,change.name??null,change.status??null,'name' in change,'status' in change]);res.json(profile(r.rows[0]));
  }catch(e){next(e);}
 });
 router.post('/names/suggest',json,async(req,res,next)=>{
  const text=(v:unknown,n:number)=>typeof v==='string'?v.slice(0,n):'',list=(v:unknown,n:number)=>Array.isArray(v)?v.filter(x=>typeof x==='string').slice(0,n).map(x=>x.slice(0,40)):[];
  const about={elements:list(req.body?.elements,3),look:text(req.body?.look,400),line:list(req.body?.line,3),avoid:list(req.body?.avoid,300)};
  try{const apiKey=await key();if(!apiKey){res.status(503).json({error:'Connect OpenAI in AI settings first.'});return;}try{res.json({names:await suggest(about,apiKey,config.nameModel||'gpt-5.4-mini')});}catch{res.status(502).json({error:'The AI had no names this time.'});}}catch(e){next(e);}
 });
 router.get('/drawings',async(req,res,next)=>{if(!validKey(req.query.line)){res.status(400).json({error:'Choose a Monari.'});return;}try{const r=await store.query("SELECT * FROM game_monari_designs WHERE scope=$1 AND line_id=$2 AND status='ready' ORDER BY created_at DESC LIMIT 12",[ART_SCOPE,req.query.line]);res.json({drawings:r.rows.map((x:any)=>shape(x,true))});}catch(e){next(e);}});
 router.get('/drawings/:id',async(req,res,next)=>{if(!validUuid(req.params.id)){res.status(404).json({error:'Drawing not found.'});return;}try{const r=await store.query('SELECT * FROM game_monari_designs WHERE id=$1 AND scope=$2',[req.params.id,ART_SCOPE]),row=r.rows[0];if(!row){res.status(404).json({error:'Drawing not found.'});return;}if(row.status==='running'&&Date.now()-new Date(row.created_at).getTime()>300000){const error='The drawing ended without a result. Check the API account before retrying.';await store.query("UPDATE game_monari_designs SET status='failed',error=$2,updated_at=NOW() WHERE id=$1 AND status='running'",[row.id,error]);row.status='failed';row.error=error;}res.json(shape(row,true));}catch(e){next(e);}});
 router.post('/drawings/:id/choose',async(req,res,next)=>{if(!validUuid(req.params.id)){res.status(404).json({error:'Drawing not found.'});return;}try{const r=await store.query("UPDATE game_monari_designs d SET chosen=(d.id=$1),updated_at=NOW() FROM game_monari_designs pick WHERE pick.id=$1 AND pick.scope=$2 AND pick.status='ready' AND d.scope=pick.scope AND d.line_id=pick.line_id AND d.stage=pick.stage RETURNING d.id",[req.params.id,ART_SCOPE]);if(!r.rowCount){res.status(404).json({error:'Drawing not found.'});return;}res.json({chosen:req.params.id});}catch(e){next(e);}});
 router.post('/drawings',json,async(req,res,next)=>{
  let design;try{design=await validateDesign(req.body);}catch(e){res.status(400).json({error:(e as Error).message});return;}
  try{
   const apiKey=await key();if(!apiKey){res.status(503).json({error:'Connect OpenAI in AI settings first.'});return;}
   const client=await store.connect();let job:any;
   try{
    await client.query('BEGIN');await client.query('SELECT pg_advisory_xact_lock(684271903)');
    const old=(await client.query('SELECT * FROM game_monari_designs WHERE request_id=$1',[design.requestId])).rows[0];
    if(old){await client.query('COMMIT');if(old.source_sha!==design.sha||old.scope!==ART_SCOPE){res.status(409).json({error:'Start a new drawing request.'});return;}res.json(shape(old,true));return;}
    const busy=(await client.query("SELECT COUNT(*) FILTER(WHERE status='running' AND created_at>NOW()-INTERVAL '5 minutes')::int AS active,COUNT(*)::int AS recent FROM game_monari_designs WHERE scope=$1 AND created_at>NOW()-INTERVAL '30 minutes'",[ART_SCOPE])).rows[0];
    if(busy.active>=2||busy.recent>=30){await client.query('ROLLBACK');res.status(429).json({error:'Two drawings at a time, thirty per half hour. Wait a moment.'});return;}
    job=(await client.query('INSERT INTO game_monari_designs(request_id,scope,line_id,stage,model,prompt,source_sha) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *',[design.requestId,ART_SCOPE,design.line,design.stage,design.model,design.prompt,design.sha])).rows[0];await client.query('COMMIT');
   }catch(e){await client.query('ROLLBACK');throw e;}finally{client.release();}
   res.status(202).json(shape(job));
   void draw(design,apiKey).then(picture=>store.query("UPDATE game_monari_designs SET status='ready',result=$2,updated_at=NOW() WHERE id=$1 AND status='running'",[job.id,picture])).catch(async e=>{const message=e?.name==='TimeoutError'?'OpenAI timed out. Check the API account before retrying.':e instanceof Error?e.message:'The drawing failed.';await store.query("UPDATE game_monari_designs SET status='failed',error=$2,updated_at=NOW() WHERE id=$1 AND status='running'",[job.id,message.slice(0,300)]).catch(()=>{});});
  }catch(e){next(e);}
 });
 return router;
}
