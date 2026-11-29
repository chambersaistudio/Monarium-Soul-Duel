import {Router,type RequestHandler} from 'express';
import {ART_SCOPE,validateOutlinePatch} from '../gameArtPolicy.js';
type Store = {query: (sql:string,params?:unknown[])=>Promise<{rows:Record<string,unknown>[];rowCount:number|null}>};
export function createGameArtRouter(store:Store,requireAdmin:RequestHandler){
 const router=Router();
 router.get('/settings',async(_request,response,next)=>{
  response.setHeader('Access-Control-Allow-Origin','*');
  try{const result=await store.query('SELECT scope,revision,outlines,updated_at FROM game_art_settings WHERE scope=$1',[ART_SCOPE]);
   if(!result.rows[0]){response.status(503).json({error:'Appearance settings are not initialized.'});return;}
   response.setHeader('Cache-Control','no-store');response.json(result.rows[0]);
  }catch(error){next(error);}
 });
 router.get('/admin',requireAdmin,(_request,response)=>{response.setHeader('Cache-Control','no-store');response.json({authorized:true,scope:ART_SCOPE});});
 router.patch('/settings',requireAdmin,async(request,response,next)=>{
  let patch:Record<string,number>;
  try{if(!Number.isInteger(request.body?.revision)||request.body.revision<0)throw Error('Supply the latest published revision.');patch=validateOutlinePatch(request.body?.outlines);}catch(error){response.status(400).json({error:error instanceof Error?error.message:'Invalid appearance settings.'});return;}
  try{
   const result=await store.query('UPDATE game_art_settings SET outlines=outlines || $2::jsonb,revision=revision+1,updated_at=NOW() WHERE scope=$1 AND revision=$3 RETURNING scope,revision,outlines,updated_at',[ART_SCOPE,JSON.stringify(patch),request.body.revision]);
   if(!result.rowCount){response.status(409).json({error:'Published settings changed. Reload published settings before publishing your draft.'});return;}
   response.setHeader('Cache-Control','no-store');response.json(result.rows[0]);
  }catch(error){next(error);}
 });
 return router;
}
