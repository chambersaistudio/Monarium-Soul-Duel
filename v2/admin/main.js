import './style.css';
import {monari} from '../data.js';
import {outlineCel} from '../cel-outline.js';
import {ART_IDS,ART_API,ART_SCOPE,DEFAULT_OUTLINES,loadPublishedAppearance,publishedAppearance,acceptPublishedAppearance,applyDevicePreview,clearDevicePreview,hasDevicePreview,validateOutlines,appearanceChanges,rebaseAppearanceDraft} from '../art-settings.js';
import {protectDisplayVocabulary} from '../vocabulary.js';
const app=document.querySelector('#admin-app');protectDisplayVocabulary(app);
const enabled=import.meta.env.DEV||import.meta.env.VITE_ENABLE_ADMIN==='true';
const DRAFT_KEY='monarium:art-draft:'+ART_SCOPE,AUTH_KEY='monarium:admin:session-key';
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let selected='miko',clip='idle',background='arena',draft={...DEFAULT_OUTLINES},baseline={...DEFAULT_OUTLINES},publishedRevision=0,authorized=false,query='',filter='all',notice='',saving=false;
let started=performance.now(),paused=false,frame=0,images=new Map(),rendered=null;
function asset(id){return id==='uvee-astral'?monari.uvee:monari[id];}
function name(id){return id==='uvee-astral'?'Uvee · Astral Bloom':asset(id).name;}
function source(id,pose,index=1){return '/v2/assets/hd/'+id+'/'+pose+'/'+String(index).padStart(2,'0')+'.webp';}
function image(url){if(!images.has(url)){const img=new Image();img.src=url;images.set(url,img);if(images.size>24)images.delete(images.keys().next().value);}return images.get(url);}
function storeDraft(){try{localStorage.setItem(DRAFT_KEY,JSON.stringify({revision:publishedRevision,outlines:appearanceChanges(draft,baseline)}));}catch{notice='Draft storage is unavailable. Keep this page open until publishing.';}}
function dirtyCount(){return ART_IDS.filter(id=>draft[id]!==baseline[id]).length;}
function cardList(){return ART_IDS.filter(id=>(filter!=='on'||draft[id]>0)&&name(id).toLowerCase().includes(query.toLowerCase())).map(id=>'<button type="button" data-select="'+id+'" class="roster-card'+(id===selected?' selected':'')+'" aria-pressed="'+(id===selected)+'"><img src="/v2/assets/hd/'+id+'/portrait.webp" alt=""><span><strong>'+escape(name(id))+'</strong><small>'+escape(asset(id).elementLabel)+' · '+(draft[id]?draft[id]+' px added':'Original outline')+'</small></span><i class="'+(draft[id]?'on':'')+'">'+(draft[id]?'ON':'OFF')+'</i></button>').join('');}
function render(){
 app.innerHTML='<header class="studio-header"><a class="brand" href="/admin/appearance">◆ <span>MONARIUM <b>STUDIO</b></span></a><nav><a class="active" href="/admin/appearance">Appearance</a><a href="/admin/frames">Frame editor</a><a href="/admin/animator">Move animator</a><a href="/admin/moves">Move pool</a><a href="/admin/database">Database</a><a href="/admin/monari-intake">Review queue & Codex</a><a href="/" target="_blank" rel="noopener">Play test game ↗</a></nav></header><main><section class="page-intro"><div><span class="eyebrow">CREATOR CONTROLS</span><h1>Make every outline<br><em>feel right.</em></h1><p>Choose the Monari that need extra separation. Preserve the original linework on everyone else.</p></div><div class="publish-summary"><span class="status-dot"></span><strong>Test game appearance</strong><small>Published revision '+publishedRevision+' · '+dirtyCount()+' changed</small><span class="mode-badge">'+(hasDevicePreview()?'DEVICE PREVIEW ACTIVE':'PUBLISHED GAME SETTINGS')+'</span></div></section><div class="workspace"><aside><div class="section-heading"><h2>Your roster</h2><span>'+ART_IDS.length+' designs</span></div><label class="search-label">Find a Monari<input id="search" type="search" placeholder="Search roster…" value="'+escape(query)+'"></label><div class="filters"><button data-filter="all" class="'+(filter==='all'?'active':'')+'">All designs</button><button data-filter="on" class="'+(filter==='on'?'active':'')+'">Extra stroke on</button></div><div id="roster" class="roster">'+cardList()+'</div></aside><section class="editor"><div class="editor-header"><div><span class="eyebrow">'+escape(asset(selected).elementLabel)+' · APPEARANCE</span><h2>'+escape(name(selected))+'</h2></div><a class="frames-link" href="/admin/frames?id='+selected+'&clip='+clip+'">Review frames ↗</a><span class="setting-label">'+(draft[selected]?draft[selected]+' px extra':'Source linework')+'</span></div><div class="preview '+background+'"><div class="preview-label">LIVE CEL PREVIEW</div><canvas id="preview" width="768" height="512" aria-label="'+escape(name(selected))+' animation with selected outline"></canvas><div class="comparison-note">Extra stroke surrounds the opaque body. Soft Aura stays soft.</div></div><div class="preview-toolbar"><label>Animation<select id="clip">'+['idle','strike','heavy','cast','hurt','guard','signature'].map(id=>'<option value="'+id+'"'+(id===clip?' selected':'')+'>'+id[0].toUpperCase()+id.slice(1)+'</option>').join('')+'</select></label><label>Backdrop<select id="background">'+[['arena','Arena'],['forest','Forest'],['dark','Dark'],['light','Light'],['checker','Transparency']].map(([id,label])=>'<option value="'+id+'"'+(id===background?' selected':'')+'>'+label+'</option>').join('')+'</select></label><button data-action="play">'+(paused?'Play animation':'Pause animation')+'</button></div><section class="outline-controls"><div><h3>Additional black stroke</h3><p>Use this when the source outline needs more weight.</p></div><label class="switch"><input id="enabled" type="checkbox"'+(draft[selected]?' checked':'')+'><span></span><b>'+(draft[selected]?'On':'Off')+'</b></label><label class="thickness">Thickness <output id="width-label">'+draft[selected]+' source px</output><input id="width" type="range" min="0" max="6" step="1" value="'+draft[selected]+'"><span>0 · Original</span><span>6 · Bold</span></label><div class="compare-buttons"><button data-action="source">Compare original</button><button data-action="reset-one">Reset this design</button></div></section><p class="save-notice" role="status">'+escape(notice||'Changes stay in your draft until you apply a device preview or publish.')+'</p><div class="editor-actions"><button data-action="preview" class="secondary">Apply preview on this device</button><button data-action="publish" class="gold"'+(saving?' disabled':'')+'>'+(saving?'Publishing…':'Publish to test game')+'</button></div><div class="secondary-actions"><button data-action="clear-preview">Use published game settings</button><button data-action="reload">Reload published settings</button><button data-action="discard">Discard draft</button></div><section class="access-card"><div><span class="eyebrow">ADMIN ACCESS</span><h3>'+(authorized?'Connected to Monarium admin':'Unlock publishing')+'</h3><p>Publishing uses your existing Monarium admin key. Device previews stay on this browser.</p></div>'+(authorized?'<button data-action="lock">Lock publishing</button>':'<form id="unlock"><label>Admin key<input id="admin-key" type="password" autocomplete="off" required aria-label="Monarium admin key"></label><button type="submit">Connect</button></form>')+'</section></section></div></main><footer>MONARIUM STUDIO · Appearance controls affect this test game. Original artwork and combat rules stay intact.</footer>';
 app.querySelector('#search').addEventListener('input',e=>{query=e.target.value;app.querySelector('#roster').innerHTML=cardList();});
 app.querySelector('#clip').onchange=e=>{clip=e.target.value;frame=0;started=performance.now();render();};
 app.querySelector('#background').onchange=e=>{background=e.target.value;render();};
 app.querySelector('#enabled').onchange=e=>{draft[selected]=e.target.checked?3:0;storeDraft();render();};
 app.querySelector('#width').oninput=e=>{draft[selected]=Number(e.target.value);storeDraft();app.querySelector('#width-label').textContent=draft[selected]+' source px';app.querySelector('.setting-label').textContent=draft[selected]?draft[selected]+' px extra':'Source linework';app.querySelector('#enabled').checked=draft[selected]>0;rendered=null;};
 app.querySelector('#width').onchange=()=>render();
 app.querySelector('#unlock')?.addEventListener('submit',async e=>{e.preventDefault();const key=app.querySelector('#admin-key').value;try{await api('/admin',{key});sessionStorage.setItem(AUTH_KEY,key);authorized=true;notice='Publishing unlocked for this session.';}catch(error){notice=error.message;}render();});
 preload();
}
function preload(){for(let i=1;i<=8;i++)image(source(selected,clip,i));rendered=null;}
async function api(path,{key=sessionStorage.getItem(AUTH_KEY),method='GET',body}={}){
 if(!ART_API)throw Error('The appearance publishing service is not configured. Device preview is still available.');
 const response=await fetch(ART_API+'/api/game-art'+path,{method,headers:{...(key?{'x-admin-secret':key}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),credentials:'omit',cache:'no-store'});
 let data;try{data=await response.json();}catch{throw Error('The appearance service could not complete this request.');}
 if(!response.ok){if(response.status===401){authorized=false;sessionStorage.removeItem(AUTH_KEY);}throw Error(response.status===401?'Enter a valid Monarium admin key to publish.':data.error||'The appearance service returned '+response.status);}
 return data;
}
app.addEventListener('click',async event=>{
 const button=event.target.closest('button');if(!button||saving)return;
 if(button.dataset.select){selected=button.dataset.select;render();return;}
 if(button.dataset.filter){filter=button.dataset.filter;render();return;}
 const action=button.dataset.action;if(!action)return;
 try{
  if(action==='play'){paused=!paused;started=performance.now()-frame/6*1000;render();return;}
  if(action==='source'){const sourceMode=button.getAttribute('aria-pressed')!=='true';button.setAttribute('aria-pressed',String(sourceMode));button.textContent=sourceMode?'Show draft outline':'Compare original';app.querySelector('#preview').dataset.source=String(sourceMode);rendered=null;return;}
  if(action==='reset-one'){draft[selected]=DEFAULT_OUTLINES[selected];storeDraft();notice='This design is back to its reviewed default.';}
  if(action==='preview'){applyDevicePreview(draft);notice='Preview applied on this browser. Open or return to the test game to see it.';}
  if(action==='clear-preview'){clearDevicePreview();notice='This browser now uses published game settings.';}
  if(action==='discard'){draft={...baseline};localStorage.removeItem(DRAFT_KEY);notice='Draft discarded. Published settings are unchanged.';}
  if(action==='reload'){const data=await api('/settings',{key:null});acceptPublishedAppearance(data);draft=rebaseAppearanceDraft(draft,baseline,data.outlines);baseline={...data.outlines};publishedRevision=data.revision;storeDraft();notice='Published settings reloaded. Your edits have been preserved.';}
  if(action==='lock'){sessionStorage.removeItem(AUTH_KEY);authorized=false;notice='Publishing locked.';}
  if(action==='publish'){
   if(!authorized){notice='Connect with your Monarium admin key below to publish. You can apply a device preview now.';render();app.querySelector('#admin-key')?.focus();return;}
   if(!dirtyCount()){notice='Your draft already matches the published settings.';render();return;}
   saving=true;render();const data=await api('/settings',{method:'PATCH',body:{revision:publishedRevision,outlines:validateOutlines(appearanceChanges(draft,baseline))}});acceptPublishedAppearance(data);baseline={...data.outlines};draft={...baseline};publishedRevision=data.revision;clearDevicePreview();localStorage.setItem('monarium:published-art:'+ART_SCOPE,JSON.stringify(data));localStorage.removeItem(DRAFT_KEY);notice='Published to the test game. Players receive the new outlines when they open or reload the game.';
  }
 }catch(error){notice=error.message;}finally{saving=false;render();}
});
function animate(time){
 const canvas=app.querySelector('#preview');if(canvas){
  if(!paused)frame=Math.floor((time-started)/1000*6)%8;
  const radius=canvas.dataset.source==='true'?0:draft[selected],img=image(source(selected,clip,frame+1));
  if(img.complete&&img.naturalWidth){const signature=selected+'/'+clip+'/'+frame+'/'+radius;if(rendered?.key!==signature)rendered={key:signature,image:outlineCel(img,radius)};const ctx=canvas.getContext('2d');ctx.clearRect(0,0,768,512);ctx.imageSmoothingQuality='high';ctx.drawImage(rendered.image,128,-18,512,512);}
 }
 requestAnimationFrame(animate);
}
async function start(){
 if(!enabled){app.innerHTML='<main><h1>Admin tools are disabled</h1></main>';return;}
 await loadPublishedAppearance();const current=publishedAppearance();baseline={...current.outlines};publishedRevision=current.revision;draft={...baseline};
 try{const stored=localStorage.getItem(DRAFT_KEY);if(stored)draft={...baseline,...validateOutlines(JSON.parse(stored).outlines||JSON.parse(stored))};}catch{}
 try{if(sessionStorage.getItem(AUTH_KEY)){await api('/admin');authorized=true;}}catch{}
 render();requestAnimationFrame(animate);
}
start();
