import {createCipheriv,createDecipheriv,createHash,randomBytes} from 'node:crypto';
import sharp from 'sharp';
import {decodeFramePng,validFrameClip} from './framePolicy.js';
export const IMAGE_MODEL='gpt-image-2.6-sunburst';
export function sealKey(value:string,secret:string){const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',createHash('sha256').update('monarium-frame-ai:'+secret).digest(),iv);return [iv,Buffer.concat([cipher.update(value,'utf8'),cipher.final()]),cipher.getAuthTag()].map(b=>b.toString('base64')).join('.');}
export function openKey(value:string,secret:string){const [iv,data,tag]=value.split('.').map(s=>Buffer.from(s,'base64'));const cipher=createDecipheriv('aes-256-gcm',createHash('sha256').update('monarium-frame-ai:'+secret).digest(),iv!);cipher.setAuthTag(tag!);return Buffer.concat([cipher.update(data!),cipher.final()]).toString('utf8');}
export function validateAiEdit(body:any){
 if(!body||!validFrameClip(body.id,body.clip)||!Number.isInteger(body.frame)||body.frame<1||body.frame>8||typeof body.prompt!=='string'||body.prompt.trim().length<4||body.prompt.length>1200||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.requestId))throw Error('Choose a frame and describe the edit in 4–1200 characters.');
 if(body.mode!==undefined&&!['edit','animation'].includes(body.mode))throw Error('Choose frame editing or animation generation.');
 const mode: 'edit'|'animation'=body.mode==='animation'?'animation':'edit';
 const source=decodeFramePng(body.source);let region:any=null;
 let reference:{frame:number;png:Buffer;sha:string}|null=null;
 if(body.reference!=null){if(!Number.isInteger(body.reference.frame)||body.reference.frame<1||body.reference.frame>8||body.reference.frame===body.frame)throw Error('Choose a different reference frame from this action.');const decoded=decodeFramePng(body.reference.source);reference={frame:body.reference.frame,png:decoded.png,sha:decoded.sha};}
 if(body.region!=null){const r=body.region;if(!['x','y','width','height'].every(k=>Number.isInteger(r[k]))||r.x<0||r.y<0||r.width<4||r.height<4||r.x+r.width>512||r.y+r.height>512)throw Error('The selected edit area must fit within the 512 × 512 canvas.');region={x:r.x,y:r.y,width:r.width,height:r.height};}
 const fingerprint=createHash('sha256').update(source.sha+JSON.stringify(region)+(reference?reference.frame+reference.sha:'')+(mode==='animation'?'animation':'')).digest('hex');
 return {...source,sha:fingerprint,id:body.id as string,clip:body.clip as string,frame:body.frame as number,prompt:body.prompt.trim() as string,requestId:body.requestId as string,region,reference,mode};
}
export function framePrompt(edit:ReturnType<typeof validateAiEdit>){
 const identity=edit.id==='flarepaw'?'Flarepaw uses OPEN PALM / PAW strikes, not a closed fist. Preserve the visible paw digits and thumb.':edit.id==='lavyke'?'Lavyke is a baby volcanic drake: four legs with claws, two small wings, a long tail with its existing tail flame, original horns and yellow belly. Preserve the exact design. For a physical tackle, close the mouth, tuck the wings and use a shoulder-led four-legged charge. Breathing moves instead exhale from the mouth.':edit.id.startsWith('uvee')?'Uvee has FOUR digits on each hand: three fingers PLUS a little thumb. Preserve the rounded pear-shaped belly, two ribbon tails, long ears, and original form markings. Never make it skinny or add five fingers.':'';
 if(edit.mode==='animation')return `Create ONE individual transparent Monarium Monari animation cel: frame ${edit.frame} of eight, never a sprite sheet. Direction: ${edit.prompt}\n${identity}\nImage 1 provides the target character and canvas. ${edit.reference?'Image 2 is the preceding animation frame: preserve its identity, anatomy, palette, scale, facing and ground registration while advancing to the requested action phase. Do not freeze or duplicate the previous pose.':''} You may change the whole body pose to perform this action. Keep the same 512-by-512 relative composition and the original ground/hover anchor. Root stays centered; travel comes from the game. Preserve the established line weight and rendering. Draw one full character only, with true alpha transparency. No background, checkerboard, text, opponents, detached effects, extra limbs or baked fire trails. The battle renderer supplies the move effects.`;
 return `Edit this single Monarium Monari animation frame. Requested change: ${edit.prompt}\n${identity}\n${edit.reference?`Two images are attached: image 1 is the TARGET frame ${edit.frame}; image 2 is the corrected REFERENCE frame ${edit.reference.frame}. Transfer only the requested correction from image 2 to image 1. Preserve the target's distinct pose, motion phase, facing, limb placement, body scale and registration. Never replace the target with a duplicate of the reference.`:''}\nPreserve the same character identity, anatomy, proportions, line weight, palette, rendering style, pose except the requested change, framing, apparent scale and original foot/hover anchor. Keep the full 512-by-512 composition at the same relative coordinates; no zoom, recentering or cropping. Keep true alpha transparency with no background, checkerboard, text, extra body parts, detached attack fragments or extra stroke. ${edit.region?`Only change the region x=${edit.region.x}, y=${edit.region.y}, width=${edit.region.width}, height=${edit.region.height} on the 512 canvas. Everything outside it must stay identical.`:'Make the smallest localized change needed.'}`;
}
export async function normalizeProposal(bytes:Buffer,source:Buffer,region:any=null){
 const meta=await sharp(bytes,{limitInputPixels:16_777_216}).metadata();if(meta.format!=='png'&&meta.format!=='webp')throw Error('The AI returned an unsupported image. Retry the edit.');
 let png=await sharp(bytes,{limitInputPixels:16_777_216}).resize(512,512,{fit:'fill'}).ensureAlpha().png().toBuffer();
 const {data}=await sharp(png).raw().toBuffer({resolveWithObject:true});let clear=0,solid=0;for(let i=3;i<data.length;i+=4){if(data[i]!<8)clear++;if(data[i]!>64)solid++;}
 if(clear<512*512*.05||solid<80)throw Error('The AI result did not keep a usable transparent character. Retry with a more specific prompt.');
 if(region){const part=await sharp(png).extract({left:region.x,top:region.y,width:region.width,height:region.height}).png().toBuffer();
 // Replace pixels, including alpha, rather than flattening onto the original.
 const raw=await sharp(source).ensureAlpha().raw().toBuffer(),changed=await sharp(part).ensureAlpha().raw().toBuffer();for(let y=0;y<region.height;y++)changed.copy(raw,((region.y+y)*512+region.x)*4,y*region.width*4,(y+1)*region.width*4);png=await sharp(raw,{raw:{width:512,height:512,channels:4}}).png().toBuffer();}
 decodeFramePng('data:image/png;base64,'+png.toString('base64'));return png;
}
export async function editWithOpenAI(edit:ReturnType<typeof validateAiEdit>,apiKey:string,fetcher:typeof fetch=fetch){
 const body=new FormData();body.set('model',IMAGE_MODEL);body.set('prompt',framePrompt(edit));if(edit.reference){body.append('image[]',new Blob([new Uint8Array(edit.png)],{type:'image/png'}),'target-frame.png');body.append('image[]',new Blob([new Uint8Array(edit.reference.png)],{type:'image/png'}),'corrected-reference.png');}else body.set('image',new Blob([new Uint8Array(edit.png)],{type:'image/png'}),'frame.png');body.set('size','1024x1024');body.set('quality','medium');body.set('background','transparent');body.set('output_format','png');body.set('n','1');
 const response=await fetcher('https://api.openai.com/v1/images/edits',{method:'POST',headers:{Authorization:'Bearer '+apiKey},body,signal:AbortSignal.timeout(180000)});
 if(!response.ok){if(response.status===401)throw Error('OpenAI rejected the API key. Update the connection in AI settings.');if(response.status===429)throw Error('OpenAI reported a rate or billing limit. Check the API account before retrying.');if(response.status>=500)throw Error('OpenAI is temporarily unavailable. No frame was changed.');throw Error('OpenAI could not complete this edit ('+response.status+'). Adjust the prompt and retry.');}
 const result=await response.json() as any;const encoded=result.data?.[0]?.b64_json;if(typeof encoded!=='string'||encoded.length>24_000_000)throw Error('OpenAI returned no usable image. No frame was changed.');return normalizeProposal(Buffer.from(encoded,'base64'),edit.png,edit.region);
}

export function normalizeOpenAIKey(value:unknown):string {
 const key=typeof value==='string'?value.trim():'';
 if(!/^sk-[A-Za-z0-9_\-]{20,2048}$/.test(key))throw Error('Enter a valid OpenAI API key. Paste only the key, without quotes or spaces inside it.');
 return key;
}
// A model lookup checks credentials/access without starting a paid image edit.
// Billing/Images-write permissions can still fail on a later generation.
export async function testOpenAIConnection(apiKey:string,fetcher:typeof fetch=fetch){
 let response:Response;
 try{response=await fetcher('https://api.openai.com/v1/models/'+encodeURIComponent(IMAGE_MODEL),{headers:{Authorization:'Bearer '+apiKey},signal:AbortSignal.timeout(12000)});}
 catch{throw Error('Could not reach OpenAI before the connection test timed out. The saved key was not changed. Try the test again.');}
 if(response.status===401)throw Error('OpenAI rejected this API key. Check that you copied the complete API key and that it has not been revoked.');
 if(response.status===403)throw Error('OpenAI denied model-read access for this key. Check the key’s model permissions in your OpenAI project.');
 if(response.status===404)throw Error('This OpenAI project could not access the configured image model ('+IMAGE_MODEL+'). Check its model access.');
 if(response.status===429)throw Error('OpenAI is rate limiting this connection test. Wait briefly and try again.');
 if(!response.ok)throw Error('OpenAI could not complete the connection test ('+response.status+'). Try again shortly.');
 const result=await response.json() as {id?:string};if(result.id!==IMAGE_MODEL)throw Error('OpenAI did not confirm access to the configured image model.');
 return {verified:true,model:IMAGE_MODEL,message:'Connection verified: the key can access '+IMAGE_MODEL+'. No image was generated. Billing and image-edit permissions are checked when you request an edit.'};
}
