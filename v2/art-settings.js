export const ART_SCOPE = 'first-rift-test';
export const ART_IDS = Object.freeze(['flarepaw','droplet','sproutodon','umbrelette','miko','voltkit','pangnor','pufflet','uvee','uvee-astral','sparail','budzap','bloomfawn','duskhare','chipcub','glintcub','lavyke','nimbli','zapolotl','lambeau']);
// Everyone wears the same black line. The drawings that came with a thin or a
// coloured one get the difference added here (the battle poses have it drawn in).
const THIN = {sproutodon:3,pangnor:3,uvee:3,'uvee-astral':3,nimbli:3,pufflet:2,voltkit:2,bloomfawn:2,budzap:2,glintcub:2,lavyke:2};
export const DEFAULT_OUTLINES = Object.freeze(Object.fromEntries(ART_IDS.map(id=>[id,THIN[id]||0])));
export const ART_PREVIEW_KEY = 'monarium:art-preview:'+ART_SCOPE;
const CACHE_KEY = 'monarium:published-art:'+ART_SCOPE;
export const ART_API = (import.meta.env?.VITE_MONARIUM_ADMIN_API_URL || '').trim().replace(/\/+$/,'');
let published = {...DEFAULT_OUTLINES}, preview = {}, revision = 0;
export function validateOutlines(value) {
  if(!value || typeof value!=='object' || Array.isArray(value))throw Error('Choose Monari outline settings.');
  const result={};
  for(const [id,radius] of Object.entries(value)){
    if(!ART_IDS.includes(id)||!Number.isInteger(radius)||radius<0||radius>6)throw Error('Outline values must be 0–6 pixels for a registered Monari or form.');
    result[id]=radius;
  }
  return result;
}
export const appearanceChanges=(draft,baseline)=>Object.fromEntries(ART_IDS.filter(id=>draft[id]!==baseline[id]).map(id=>[id,draft[id]]));
export const rebaseAppearanceDraft=(draft,baseline,latest)=>({...latest,...appearanceChanges(draft,baseline)});
export function acceptPublishedAppearance(data){
  if(data?.scope!==ART_SCOPE || !Number.isInteger(data.revision)||data.revision<0)throw Error('Invalid published appearance settings.');
  const outlines=validateOutlines(data.outlines);
  published={...DEFAULT_OUTLINES,...outlines};revision=data.revision;
  return {...data,outlines:{...published}};
}
export const publishedAppearance=()=>({scope:ART_SCOPE,revision,outlines:{...published}});
export function setAppearancePreview(value){preview=value===null?{}:validateOutlines(value);}
export const getOutlineWidth=id=>ART_IDS.includes(id)?(Object.hasOwn(preview,id)?preview[id]:published[id]):0;
function readPreview(){try{const value=localStorage.getItem(ART_PREVIEW_KEY);setAppearancePreview(value?JSON.parse(value):null);}catch{setAppearancePreview(null);}}
export function applyDevicePreview(value){const valid=validateOutlines(value);localStorage.setItem(ART_PREVIEW_KEY,JSON.stringify(valid));setAppearancePreview(valid);}
export function clearDevicePreview(){localStorage.removeItem(ART_PREVIEW_KEY);setAppearancePreview(null);}
export function hasDevicePreview(){try{return Boolean(localStorage.getItem(ART_PREVIEW_KEY));}catch{return false;}}
export async function loadPublishedAppearance({fetcher=globalThis.fetch,timeout=1800}={}){
  readPreview();
  if(!ART_API)return publishedAppearance();
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeout);
  try{
    const response=await fetcher(ART_API+'/api/game-art/settings',{signal:controller.signal,cache:'no-store',credentials:'omit'});
    if(!response.ok)throw Error('Appearance service returned '+response.status);
    const result=acceptPublishedAppearance(await response.json());
    try{localStorage.setItem(CACHE_KEY,JSON.stringify(result));}catch{}
    return result;
  }catch{
    try{const cache=localStorage.getItem(CACHE_KEY);if(cache)acceptPublishedAppearance(JSON.parse(cache));}catch{}
    return publishedAppearance();
  }finally{clearTimeout(timer);}
}
if(typeof window!=='undefined')window.addEventListener('storage',event=>{if(event.key===ART_PREVIEW_KEY||event.key===CACHE_KEY){readPreview();if(event.key===CACHE_KEY&&event.newValue){try{acceptPublishedAppearance(JSON.parse(event.newValue));}catch{}}}});
