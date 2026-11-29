import {ART_API,ART_SCOPE} from './art-settings.js';
import {frameKey,clipsFor,emptyClip,validateFrameSelection,retainedFrames} from './frame-policy.js';
import {allFramePreviews} from './frame-storage.js';
export const FRAME_EVENT='monarium:frame-preview-updated';
const CACHE='monarium:published-frames:'+ART_SCOPE;
let published=new Map(),previews=new Map();
const assetId=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function validatePublishedClip(value){
 const disabled=validateFrameSelection(value?.id,value?.clip,value?.disabled);
 if(!Number.isInteger(value.revision)||value.revision<0||!value.edits||typeof value.edits!=='object'||Array.isArray(value.edits))throw Error('Invalid frame revision.');
 for(const [n,id]of Object.entries(value.edits))if(!/^[1-8]$/.test(n)||!assetId.test(id))throw Error('Invalid frame asset.');
 return {...value,disabled,edits:{...value.edits}};
}
export function acceptPublishedFrames(value){
 if(value?.scope!==ART_SCOPE||!Array.isArray(value.clips))throw Error('Invalid frame manifest.');
 const next=new Map();for(const raw of value.clips){const c=validatePublishedClip(raw);next.set(frameKey(c.id,c.clip),c);}published=next;return value;
}
export function mergePublishedClip(value){const c=validatePublishedClip(value);published.set(frameKey(c.id,c.clip),c);try{localStorage.setItem(CACHE,JSON.stringify({scope:ART_SCOPE,clips:[...published.values()]}));}catch{}return c;}
export const publishedClip=(id,clip)=>structuredClone(published.get(frameKey(id,clip))||emptyClip(id,clip));
export function setFramePreview(value){
 if(value===null){previews=new Map();return;}
 validateFrameSelection(value.id,value.clip,value.disabled);
 if(!value.overrides||typeof value.overrides!=='object'||Array.isArray(value.overrides)||!Number.isFinite(value.stamp))throw Error('Invalid pixel preview.');
 for(const [n,url]of Object.entries(value.overrides||{}))if(!/^[1-8]$/.test(n)||(url!==null&&(typeof url!=='string'||!url.startsWith('data:image/png;base64,')||url.length>1_500_000)))throw Error('Invalid pixel preview.');
 previews.set(frameKey(value.id,value.clip),structuredClone(value));
}
export async function refreshFramePreviews(){try{const next=await allFramePreviews();previews=new Map();for(const c of next)setFramePreview(c);}catch{}}
export function getFramePlan(id,clip){
 if(!clipsFor(id).includes(clip))return null;
 const key=frameKey(id,clip),saved=published.get(key)||emptyClip(id,clip),local=previews.get(key);
 const disabled=local?.disabled||saved.disabled,edits={...saved.edits};
 for(const [n,url]of Object.entries(local?.overrides||{})){if(url===null)delete edits[n];else edits[n]=url;}
 const sources=Object.fromEntries(Object.entries(edits).map(([n,value])=>[n,value.startsWith('data:')?value:ART_API+'/api/game-art/frames/assets/'+value]));
 return {kept:retainedFrames(disabled),sources,version:local?'preview-'+local.stamp:'published-'+saved.revision};
}
export async function loadPublishedFrames({fetcher=globalThis.fetch,timeout=1800}={}){
 await refreshFramePreviews();if(!ART_API)return;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeout);
 try{const r=await fetcher(ART_API+'/api/game-art/frames',{cache:'no-store',credentials:'omit',signal:controller.signal});if(!r.ok)throw Error();const manifest=acceptPublishedFrames(await r.json());try{localStorage.setItem(CACHE,JSON.stringify(manifest));}catch{}}
 catch{try{const cached=localStorage.getItem(CACHE);if(cached)acceptPublishedFrames(JSON.parse(cached));}catch{}}
 finally{clearTimeout(timer);}
}
export function cachePublishedFrames(manifest){acceptPublishedFrames(manifest);try{localStorage.setItem(CACHE,JSON.stringify(manifest));}catch{}}
export function notifyFramePreview(){try{localStorage.setItem(FRAME_EVENT,String(Date.now()));}catch{}if(typeof window!=='undefined')window.dispatchEvent(new Event(FRAME_EVENT));}
if(typeof window!=='undefined'){window.addEventListener(FRAME_EVENT,()=>refreshFramePreviews());window.addEventListener('storage',event=>{if(event.key===FRAME_EVENT)refreshFramePreviews();if(event.key===CACHE&&event.newValue){try{acceptPublishedFrames(JSON.parse(event.newValue));}catch{}}});}
