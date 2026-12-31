import {createHash} from 'node:crypto';
import sharp from 'sharp';
// The image models the evolution editor offers. All of them run on the studio's own OpenAI key.
export const DESIGN_MODELS=['gpt-image-2.6-sunburst','gpt-image-2.6-flare','gpt-image-2.5-sunburst'] as const;
export const STATUSES=['approved','needs-work','placeholder'] as const;
const KEY=/^[a-z][a-z0-9-]{1,39}$/,UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const validUuid=(value:unknown)=>UUID.test(String(value));
export const validKey=(value:unknown):value is string=>typeof value==='string'&&KEY.test(value);
// A name is one or two words of letters. "Minari" is an old spelling and never goes back in.
export function cleanMonariName(value:unknown):string{
 const name=typeof value==='string'?value.normalize('NFC').replace(/\s+/g,' ').trim():'';
 if(!/^\p{L}[\p{L}\p{M}'’ -]{1,23}$/u.test(name))throw Error('A name is 2 to 24 letters.');
 if(/minari/i.test(name))throw Error('Use “Monari”, not the old spelling.');
 return name;
}
export function validateProfile(body:any){
 if(!validKey(body?.key))throw Error('Choose a Monari or one of its stages.');
 const out:{key:string;name?:string|null;status?:string|null}={key:body.key};
 if('name' in body)out.name=body.name===null?null:cleanMonariName(body.name);
 if('status' in body){if(body.status!==null&&!STATUSES.includes(body.status))throw Error('Choose approved, needs work or placeholder.');out.status=body.status;}
 if(!('name' in out)&&!('status' in out))throw Error('Change the name or the status.');
 return out;
}
export async function validateDesign(body:any){
 if(!validKey(body?.line)||!Number.isInteger(body.stage)||body.stage<1||body.stage>3)throw Error('Choose a Monari and stage 1, 2 or 3.');
 if(!DESIGN_MODELS.includes(body.model))throw Error('Choose one of the listed image models.');
 if(typeof body.prompt!=='string'||body.prompt.trim().length<8||body.prompt.length>3000)throw Error('Describe the drawing in 8 to 3000 characters.');
 if(!validUuid(body.requestId))throw Error('Start a new drawing request.');
 const match=/^data:image\/(png|webp);base64,([A-Za-z0-9+/]+=*)$/.exec(typeof body.source==='string'?body.source:'');
 if(!match||match[2]!.length>8_000_000)throw Error('Send one PNG or WebP reference picture, up to 6 MB.');
 const input=Buffer.from(match[2]!,'base64');let png:Buffer;
 try{const meta=await sharp(input,{limitInputPixels:16_777_216}).metadata();if(meta.format!==match[1]||!meta.width||!meta.height||Math.min(meta.width,meta.height)<64)throw Error();png=await sharp(input,{limitInputPixels:16_777_216}).resize(1024,1024,{fit:'inside',withoutEnlargement:true}).ensureAlpha().png().toBuffer();}
 catch{throw Error('That reference picture could not be read.');}
 const prompt=body.prompt.trim() as string;
 return {line:body.line as string,stage:body.stage as number,model:body.model as string,prompt,requestId:body.requestId as string,png,sha:createHash('sha256').update(png).update(body.model+prompt).digest('hex')};
}
export type DesignRequest=Awaited<ReturnType<typeof validateDesign>>;
export async function drawDesign(design:DesignRequest,apiKey:string,fetcher:typeof fetch=fetch):Promise<Buffer>{
 const body=new FormData();body.set('model',design.model);body.set('prompt',design.prompt);body.set('image',new Blob([new Uint8Array(design.png)],{type:'image/png'}),'reference.png');body.set('size','1024x1024');body.set('quality','high');body.set('background','transparent');body.set('output_format','png');body.set('n','1');
 const response=await fetcher('https://api.openai.com/v1/images/edits',{method:'POST',headers:{Authorization:'Bearer '+apiKey},body,signal:AbortSignal.timeout(230000)});
 if(!response.ok)throw Error(response.status===401?'OpenAI rejected the API key. Update the connection in AI settings.':response.status===429?'OpenAI reported a rate or billing limit. Check the API account before retrying.':response.status===400?'OpenAI declined this prompt or picture. Reword it and try again.':'OpenAI could not finish this drawing ('+response.status+').');
 const encoded=(await response.json() as any).data?.[0]?.b64_json;if(typeof encoded!=='string'||encoded.length>24_000_000)throw Error('OpenAI returned no usable picture.');
 return sharp(Buffer.from(encoded,'base64'),{limitInputPixels:16_777_216}).webp({quality:92,alphaQuality:100}).toBuffer();
}
export async function suggestNames(about:{elements:string[];look:string;line:string[];avoid:string[]},apiKey:string,model:string,fetcher:typeof fetch=fetch):Promise<string[]>{
 const response=await fetcher('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json'},signal:AbortSignal.timeout(30000),body:JSON.stringify({model,response_format:{type:'json_object'},messages:[{role:'system',content:'You name original creatures for the game Monarium. Names are one invented word of 5 to 10 letters, easy to say aloud, and hint at the creature. Never use a name from Pokemon, Digimon, Palworld, Temtem or any other franchise. Reply as JSON: {"names":[8 names]}.'},{role:'user',content:JSON.stringify(about)}]})});
 if(!response.ok)throw Error('The name service answered '+response.status+'.');
 const raw=(await response.json() as any).choices?.[0]?.message?.content,names=JSON.parse(String(raw)).names;if(!Array.isArray(names))throw Error('No names came back.');
 const taken=new Set(about.avoid.map(n=>n.toLowerCase())),out:string[]=[];
 for(const value of names){try{const name=cleanMonariName(value);if(!taken.has(name.toLowerCase())){taken.add(name.toLowerCase());out.push(name);}}catch{}}
 return out.slice(0,8);
}

export const RARITIES = ['Common', 'Rare', 'Super Rare', 'Ultra Rare', 'Legendary'];
// A list of { id, rarity }, rarity null meaning "as on its design sheet".
export function validateRarities(value: unknown): { id: string; rarity: string | null }[] {
  const list = (value as { changes?: unknown } | null)?.changes; if (!Array.isArray(list) || !list.length || list.length > 300) throw Error('Choose at least one Monari.');
  return list.map(item => { const { id, rarity } = (item ?? {}) as { id?: unknown; rarity?: unknown }; if (typeof id !== 'string' || !/^[a-z][a-z0-9-]{1,39}$/.test(id) || rarity !== null && !RARITIES.includes(rarity as string)) throw Error('That is not a rarity.'); return { id, rarity: rarity as string | null }; });
}
