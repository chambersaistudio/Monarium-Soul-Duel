import express,{Router,type RequestHandler} from 'express';
import type {Pool} from 'pg';
import {ART_SCOPE} from '../gameArtPolicy.js';
import {validateFramePatch,validFrameClip} from '../framePolicy.js';
const shape=(row:any)=>({id:row.monari_id,clip:row.clip,revision:row.revision,disabled:row.disabled,edits:row.edits,updated_at:row.updated_at});
export function createFrameArtRouter(store:Pick<Pool,'query'|'connect'>,requireAdmin:RequestHandler){
 const router=Router();
 router.get('/',async(_request,response,next)=>{response.setHeader('Access-Control-Allow-Origin','*');response.setHeader('Cache-Control','no-store');try{const result=await store.query('SELECT monari_id,clip,revision,disabled,edits,updated_at FROM game_art_frames WHERE scope=$1',[ART_SCOPE]);response.json({scope:ART_SCOPE,clips:result.rows.map(shape)});}catch(error){next(error);}});
 router.get('/assets/:assetId',async(request,response,next)=>{
  response.setHeader('Access-Control-Allow-Origin','*');
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(request.params.assetId))){response.status(404).end();return;}
  try{const result=await store.query('SELECT png FROM game_art_frame_assets WHERE id=$1',[request.params.assetId]);if(!result.rows[0]){response.status(404).end();return;}response.setHeader('Content-Type','image/png');response.setHeader('X-Content-Type-Options','nosniff');response.setHeader('Cache-Control','public,max-age=31536000,immutable');response.end(result.rows[0].png);}catch(error){next(error);}
 });
 router.get('/:id/:clip',async(request,response,next)=>{
  response.setHeader('Access-Control-Allow-Origin','*');response.setHeader('Cache-Control','no-store');const id=String(request.params.id),clip=String(request.params.clip);if(!validFrameClip(id,clip)){response.status(404).json({error:'Unknown Monari action.'});return;}
  try{const result=await store.query('SELECT monari_id,clip,revision,disabled,edits,updated_at FROM game_art_frames WHERE scope=$1 AND monari_id=$2 AND clip=$3',[ART_SCOPE,id,clip]);response.json(result.rows[0]?shape(result.rows[0]):{id,clip,revision:0,disabled:[],edits:{}});}catch(error){next(error);}
 });
 router.patch('/:id/:clip',requireAdmin,express.json({limit:'14mb'}),async(request,response,next)=>{
  const id=String(request.params.id),clip=String(request.params.clip);let patch;try{patch=validateFramePatch(id,clip,request.body);}catch(error){response.status(400).json({error:error instanceof Error?error.message:'Invalid frame patch.'});return;}
  const client=await store.connect();try{
   await client.query('BEGIN');await client.query('INSERT INTO game_art_frames(scope,monari_id,clip) VALUES($1,$2,$3) ON CONFLICT DO NOTHING',[ART_SCOPE,id,clip]);
   const result=await client.query('SELECT revision,edits FROM game_art_frames WHERE scope=$1 AND monari_id=$2 AND clip=$3 FOR UPDATE',[ART_SCOPE,id,clip]);
   const previous=result.rows[0];if(previous.revision!==patch.revision){await client.query('ROLLBACK');response.status(409).json({error:'Another session published this action. Reload published frames and review your draft before publishing.'});return;}
   const edits={...previous.edits};for(const n of patch.restore)delete edits[String(n)];
   for(const [n,file]of Object.entries(patch.pixels)){const asset=await client.query('INSERT INTO game_art_frame_assets(sha256,png) VALUES($1,$2) ON CONFLICT(sha256) DO UPDATE SET sha256=EXCLUDED.sha256 RETURNING id',[file.sha,file.png]);edits[n]=asset.rows[0].id;}
   const saved=await client.query('UPDATE game_art_frames SET revision=revision+1,disabled=$4,edits=$5,updated_at=NOW() WHERE scope=$1 AND monari_id=$2 AND clip=$3 RETURNING monari_id,clip,revision,disabled,edits,updated_at',[ART_SCOPE,id,clip,patch.disabled,JSON.stringify(edits)]);
   await client.query('COMMIT');response.setHeader('Cache-Control','no-store');response.json(shape(saved.rows[0]));
  }catch(error){await client.query('ROLLBACK');next(error);}finally{client.release();}
 });
 return router;
}
