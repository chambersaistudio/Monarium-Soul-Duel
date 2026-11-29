import {ART_API} from '../art-settings.js';
export const ADMIN_SESSION_KEY='monarium:admin:session-key';
export function existingAdminKey(){try{return sessionStorage.getItem(ADMIN_SESSION_KEY)||'';}catch{return '';}}
export async function adminRequest(path,{method='GET',body,key=existingAdminKey(),timeout=30000}={}){
 if(!ART_API)throw Error('The Monarium service is not configured. Local editing is still available.');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeout);
 try{const r=await fetch(ART_API+'/api/game-art'+path,{method,headers:{...(key?{'x-admin-secret':key}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:controller.signal,cache:'no-store',credentials:'omit'});let data;try{data=await r.json();}catch{throw Error('The Monarium service could not complete this request.');}if(!r.ok){if(r.status===401){try{sessionStorage.removeItem(ADMIN_SESSION_KEY);}catch{}}throw Error(r.status===401?'Connect with your existing Monarium admin password to use admin tools.':data.error||'Request failed ('+r.status+').');}return data;}
 catch(error){if(error.name==='AbortError')throw Error('The request timed out. Reload published frames to check whether it completed before retrying.');throw error;}
 finally{clearTimeout(timer);}
}
export async function connectAdmin(key){await adminRequest('/admin',{key});sessionStorage.setItem(ADMIN_SESSION_KEY,key);}
