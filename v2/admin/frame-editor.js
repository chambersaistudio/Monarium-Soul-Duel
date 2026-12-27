import {createMoveAnimationLab} from './move-animation-lab.js';
import {createBatchWorkshop} from './batch-ai-workshop.js';
import {mountMonariPicker} from '../monari-picker.js';
import '../monari-picker.css';
import {rebaseFrameDraft} from './frame-draft.js';
import {mountMoveLibrary} from './move-library-view.js';
import './style.css';
import './frames.css';
import {actionLabel,createTechniqueReview} from './technique-review.js';
import {createAiWorkshop} from './ai-frame-workshop.js';
import {monari} from '../data.js';
import {ART_IDS,ART_API,ART_SCOPE,loadPublishedAppearance,getOutlineWidth} from '../art-settings.js';
import {outlineCel} from '../cel-outline.js';
import {clipsFor,frameKey,emptyClip,retainedFrames,validateFrameSelection} from '../frame-policy.js';
import {loadPublishedFrames,publishedClip,mergePublishedClip,notifyFramePreview} from '../frame-settings.js';
import {readFrameRecord,writeFrameRecord} from '../frame-storage.js';
import {protectDisplayVocabulary} from '../vocabulary.js';
import {brushStroke,canvasPoint,framePatch} from './pixel-brush.js';
import {adminRequest,connectAdmin,existingAdminKey,ADMIN_SESSION_KEY} from './session.js';
const app=document.querySelector('#admin-app');protectDisplayVocabulary(app);
const escape=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels={idle:'Idle',strike:'Basic / light attack',heavy:'Heavy attack',cast:'Ranged / casting',hurt:'Hurt',guard:'Guard',signature:'Soul Burst / signature',walk:'Walk · side','walk-up':'Walk · up','walk-down':'Walk · down'};
const params=new URL(location.href).searchParams;
let id=ART_IDS.includes(params.get('id'))?params.get('id'):'miko',clip=clipsFor(id).includes(params.get('clip'))?params.get('clip'):'idle',frame=1,opening=Math.min(8,Math.max(1,Number(params.get('frame'))||1));
let baseline=emptyClip(id,clip),draft,tool='erase',brush=24,color='#101116',zoom='fit',history=[],future=[],stroke=null,sourceView=false,paused=false,fps=8,authorized=false,busy=false,notice='',generation=0,savePending=0,storageFailed=false,clipLoading=false,clipGeneration=0;
let aiRegion=null,selectedFrames=new Set();
let canvas,context,animCanvas,animContext,loadedFrame=false,images=new Map(),paintedImages=new Map(),lastPreview=-1,saveQueue=Promise.resolve();
const techniqueReview=createTechniqueReview({context:()=>({id,clip,previewSources:async()=>{const kept=retainedFrames(draft.disabled);return Promise.all(Array.from({length:8},(_,i)=>framePng(kept[Math.floor(i/8*kept.length)],true)));}}),openClip});
const aiWorkshop=createAiWorkshop({context:()=>({id,clip,frame,framePng,region:aiRegion,sourceToken:()=>sourceFor(frame),source:()=>{const out=document.createElement('canvas');out.width=out.height=512;const ctx=out.getContext('2d');const img=image(sourceFor(frame));if(!img.complete||!img.naturalWidth)throw Error('Wait for the current frame to load.');ctx.drawImage(img,0,0,512,512);return out.toDataURL('image/png');},selectRegion:()=>{tool='ai-region';setNotice('Drag a rectangle around the part you want AI to edit.');updateStatus();},clearRegion:()=>{aiRegion=null;app.querySelector('#erase-box').hidden=true;}}),approve:async url=>{if(busy)throw Error("Finish the current admin action first.");busy=true;updateStatus();try{await finishStroke();sourceView=false;await showFrame(frame);const before=context.getImageData(0,0,512,512),beforeOverride=draft.overrides[frame],img=await decoded(url);context.clearRect(0,0,512,512);context.drawImage(img,0,0,512,512);captureStroke(before,beforeOverride);await saveQueue;}finally{busy=false;updateStatus();}},previewChanged:()=>{lastPreview=-1;paintedImages.clear();updateTimeline();}});
async function framePng(n,proposal=false){const img=await decoded(proposal?(batchWorkshop.candidate(n)||aiWorkshop.candidate(n)||sourceFor(n)):sourceFor(n));const out=document.createElement('canvas');out.width=out.height=512;out.getContext('2d').drawImage(img,0,0,512,512);return out.toDataURL('image/png');}
const batchWorkshop=createBatchWorkshop({context:()=>({id,clip,frame,region:aiRegion,selectedFrames:[...selectedFrames].sort((a,b)=>a-b),sourceFor,framePng,referenceUrl:n=>aiWorkshop.candidate(n)||sourceFor(n)}),approve:async(items,selection)=>{
 if(busy||clipLoading||id!==selection.id||clip!==selection.clip)throw Error('Open the action that created these proposals before approving.');
 busy=true;updateStatus();try{await finishStroke();
  for(const item of items){if(sourceFor(item.frame)!==item.sourceToken)throw Error('Frame '+item.frame+' changed after generation. Retry against its current draft before approving.');await decoded(item.proposal);}
  const before=structuredClone(draft);for(const item of items)draft.overrides[item.frame]=item.proposal;
  push({kind:'draft',before,after:structuredClone(draft)});sourceView=false;await queueSave();await showFrame(frame);invalidate();
 }finally{busy=false;updateStatus();}
},previewChanged:()=>{lastPreview=-1;paintedImages.clear();updateTimeline();}});
const moveLab=createMoveAnimationLab({context:()=>({id,clip,busy:busy||clipLoading,framePng,sourceFor}),stageDraft:async value=>{
 if(busy||clipLoading)throw Error('Finish the current editor action first.');
 if(value.frames.length!==8)throw Error('An animation needs eight individual frames.');
 busy=true;updateStatus();try{await finishStroke();
  if(id!==value.id||clip!==value.clip)await openClip(value.id,value.clip);
  const urls=[];for(const url of value.frames){const img=await decoded(url);if(img.naturalWidth!==512||img.naturalHeight!==512)throw Error('Keep every animation frame at 512 × 512.');urls.push(url);}
  const before=structuredClone(draft);draft.disabled=[];draft.overrides=Object.fromEntries(urls.map((url,i)=>[i+1,url]));
  push({kind:'draft',before,after:structuredClone(draft)});sourceView=false;await queueSave();await showFrame(1);invalidate();setNotice('Custom animation added to this move’s draft. Undo is available. Preview the technique, then publish when ready.');
 }finally{busy=false;updateStatus();moveLab.redraw();}
}});
function name(){return id==='uvee-astral'?'Uvee · Astral Bloom':monari[id].name;}
const key=()=>frameKey(id,clip),draftKey=()=> 'draft:'+key(),previewKey=()=> 'preview:'+key();
const rawSource=n=>'/v2/assets/hd/'+id+'/'+clip+'/'+String(n).padStart(2,'0')+'.webp';
function sourceFor(n,original=false){if(original)return rawSource(n);if(Object.hasOwn(draft.overrides,n))return draft.overrides[n]===null?rawSource(n):draft.overrides[n];return baseline.edits[n]?ART_API+'/api/game-art/frames/assets/'+baseline.edits[n]:rawSource(n);}
function image(url){if(images.has(url))return images.get(url);const img=new Image();img.crossOrigin='anonymous';img.src=url;images.set(url,img);if(images.size>20)images.delete(images.keys().next().value);return img;}
async function decoded(url){const img=image(url);if(img.complete&&img.naturalWidth)return img;await img.decode();if(!img.naturalWidth)throw Error('This frame could not be loaded.');return img;}
function freshDraft(){return {id,clip,revision:baseline.revision,disabled:[...baseline.disabled],overrides:{},baseDisabled:[...baseline.disabled],baseEdits:{...baseline.edits}};}
function changed(){return JSON.stringify(draft.disabled)!==JSON.stringify(baseline.disabled)||Object.keys(draft.overrides).length>0;}
function setNotice(message){notice=message;const el=app.querySelector('#frame-notice');if(el)el.textContent=message;}
function queueSave(){const record=structuredClone(draft),recordKey=draftKey();savePending++;saveQueue=saveQueue.catch(()=>{}).then(()=>writeFrameRecord(recordKey,record)).then(()=>{storageFailed=false;}).catch(()=>{storageFailed=true;setNotice('Local storage is unavailable. Keep this page open and publish or export your edited frame before leaving.');}).finally(()=>{savePending--;updateStatus();});return saveQueue;}
function setOverride(n,value){if(value===undefined)delete draft.overrides[n];else draft.overrides[n]=value;}
function push(action){history.push(action);if(history.length>12)history.shift();future=[];updateStatus();}
function invalidate(){lastPreview=-1;paintedImages.clear();updateTimeline();updateStatus();}
function captureStroke(before,beforeOverride){const after=context.getImageData(0,0,512,512),afterOverride=canvas.toDataURL('image/png');draft.overrides[frame]=afterOverride;push({kind:'pixels',frame,before,after,beforeOverride,afterOverride});sourceView=false;invalidate();queueSave();}
function setZoom(){if(!canvas)return;const wrap=app.querySelector('#pixel-workspace'),size=zoom==='fit'?Math.min(512,Math.max(180,wrap.clientWidth-24)):512*Number(zoom);const inner=app.querySelector('#pixel-inner');inner.style.width=size+'px';inner.style.height=size+'px';canvas.style.width=size+'px';canvas.style.height=size+'px';}
function timelineHtml(){return Array.from({length:8},(_,i)=>{const n=i+1,on=!draft.disabled.includes(n);return '<article class="frame-tile '+(n===frame?'current ':'')+(selectedFrames.has(n)?'batch-selected ':'')+(!on?'excluded':'')+'"><button data-frame="'+n+'" aria-label="Open frame '+n+'"><img src="'+(batchWorkshop.candidate(n)||aiWorkshop.candidate(n)||sourceFor(n))+'" alt=""><span>'+String(n).padStart(2,'0')+(Object.hasOwn(draft.overrides,n)?' · edited':baseline.edits[n]?' · published edit':'')+'</span></button><label><input type="checkbox" data-include="'+n+'"'+(on?' checked':'')+'> Include</label><label><input type="checkbox" data-batch-select="'+n+'"'+(selectedFrames.has(n)?' checked':'')+'> Edit</label></article>';}).join('');}
function updateTimeline(){const el=app.querySelector('#frame-timeline');if(el)el.innerHTML=timelineHtml();}
function updateStatus(){
 if(!draft)return;
 const included=8-draft.disabled.length;
 const state=app.querySelector('#clip-state');if(state)state.textContent=included+'/8 included · Published rev. '+baseline.revision+' · '+(savePending?'Saving draft…':storageFailed?'Draft not saved':changed()?'Draft saved locally':'Matches published frames');
 const number=app.querySelector('#current-frame');if(number)number.textContent='Frame '+String(frame).padStart(2,'0')+(draft.disabled.includes(frame)?' · Excluded':' · Included')+(sourceView?' · Viewing original':'');
 const toggle=app.querySelector('[data-action="toggle-frame"]');if(toggle)toggle.textContent=draft.disabled.includes(frame)?'Include this frame':'Exclude this frame';
 for(const [action,disabled]of [['undo',!history.length],['redo',!future.length],['publish',busy||!changed()],['preview',busy]]){const el=app.querySelector('[data-action="'+action+'"]');if(el)el.disabled=disabled;}
 const compare=app.querySelector('[data-action="compare"]');if(compare){compare.textContent=sourceView?'Return to edit':'Compare original';compare.setAttribute('aria-pressed',String(sourceView));}
 for(const el of app.querySelectorAll('#frame-action,[data-include],[data-batch-select],[data-action^="select-"]'))el.disabled=busy||clipLoading;
 if(canvas)canvas.style.touchAction=tool==='pan'?'auto':'none';
 for(const el of app.querySelectorAll('[data-tool]'))el.classList.toggle('active',el.dataset.tool===tool);
}
async function showFrame(n,{keepPixels=false}={}){
 frame=n;aiRegion=null;if(app.querySelector('#erase-box'))app.querySelector('#erase-box').hidden=true;loadedFrame=false;const token=++generation;updateTimeline();updateStatus();
 try{const img=await decoded(sourceFor(frame,sourceView));if(token!==generation)return;context.clearRect(0,0,512,512);context.drawImage(img,0,0,512,512);loadedFrame=true;await aiWorkshop.mount(app.querySelector('#ai-frame-workshop'));await batchWorkshop.mount(app.querySelector('#batch-ai-workshop'));await moveLab.mount(app.querySelector('#move-animation-lab'));}
 catch(error){if(token===generation){context.clearRect(0,0,512,512);setNotice(error.message+' Choose another frame or reload.');}}
}
async function toggleFrame(n){
 const before=[...draft.disabled],next=before.includes(n)?before.filter(x=>x!==n):[...before,n].sort((a,b)=>a-b);
 try{validateFrameSelection(id,clip,next);}catch(error){setNotice(error.message);return;}
 draft.disabled=next;push({kind:'disabled',before,after:[...next]});invalidate();await queueSave();
}
async function undo(redo=false){
 const from=redo?future:history,to=redo?history:future,action=from.pop();if(!action)return;
 if(action.kind==='pixels'){sourceView=false;setOverride(action.frame,redo?action.afterOverride:action.beforeOverride);await showFrame(action.frame);context.putImageData(redo?action.after:action.before,0,0);loadedFrame=true;}
 if(action.kind==='disabled')draft.disabled=[...(redo?action.after:action.before)];
 if(action.kind==='draft'){draft=structuredClone(redo?action.after:action.before);sourceView=false;await showFrame(frame);}
 to.push(action);invalidate();await queueSave();
}
function render(){
 app.innerHTML='<header class="studio-header"><a class="brand" href="/admin">◆ <span>MONARIUM <b>STUDIO</b></span></a><nav><a href="/admin/appearance">Appearance</a><a class="active" href="/admin/frames">Frame editor</a><a href="/admin/animator">Move animator</a><a href="/admin/moves">Move pool</a><a href="/admin/database">Database</a><a href="/admin/monari-intake">Review queue & Codex</a><a href="/" target="_blank" rel="noopener">Play test game ↗</a></nav></header><main class="frame-page"><section class="frame-page-heading"><div><span class="eyebrow">ASSET WORKSHOP</span><h1>Monari frame editor</h1><p>Review poses, create move animations, and choose which frames play.</p></div><span class="mode-badge">'+(authorized?'PUBLISHING UNLOCKED':'LOCAL EDITING · PUBLISHING LOCKED')+'</span></section><section class="frame-selectors"><div class="frame-monari-field"><span>Monari</span><div id="frame-monari-picker"></div></div><label>Action<select id="frame-action">'+clipsFor(id).map(value=>'<option value="'+value+'"'+(value===clip?' selected':'')+'>'+escape(actionLabel(id,value)||labels[value]||value)+'</option>').join('')+'</select></label><div><strong>'+escape(name())+'</strong><small id="clip-state"></small><small>Use Technique review to open the frames used in battle. Legacy actions remain available.</small></div></section><section id="technique-review" class="ai-frame-workshop"></section><section id="move-animation-lab" class="ai-frame-workshop"></section><section class="frame-workbench"><div class="pixel-panel"><div class="pixel-panel-header"><h2 id="current-frame">Frame 01</h2><label>Zoom<select id="pixel-zoom"><option value="fit">Fit</option><option value="1">100%</option><option value="2">200%</option><option value="4">400%</option></select></label></div><div class="pixel-tools"><button data-tool="erase" class="active">Erase</button><button data-tool="box">Erase area</button><button data-tool="paint">Paint</button><button data-tool="pan">Pan</button><label>Brush <input id="brush-size" type="range" min="1" max="100" value="'+brush+'"><output id="brush-label">'+brush+' px</output></label><label class="paint-color">Color<input id="paint-color" type="color" value="'+color+'"></label></div><div id="pixel-workspace" class="pixel-workspace checker"><div id="pixel-inner" class="pixel-inner"><canvas id="pixel-canvas" width="512" height="512" aria-label="Editable transparent frame. Draw to erase or paint with the selected tool."></canvas><div id="erase-box" hidden></div></div></div><div class="pixel-history"><button data-action="undo">Undo</button><button data-action="redo">Redo</button><button data-action="compare">Compare original</button><button data-action="reset-frame">Reset frame pixels</button><button data-action="export">Export PNG</button></div></div><aside class="animation-panel"><div class="section-heading"><h2>Animation preview</h2><span>Included frames</span></div><div class="animation-preview checker"><canvas id="animation-canvas" width="512" height="512" aria-label="Animation preview using included frames and pixel edits"></canvas></div><div class="animation-controls"><button data-action="play">Pause</button><label>Preview speed<select id="preview-fps"><option value="4">4 FPS</option><option value="8" selected>8 FPS</option><option value="12">12 FPS</option></select></label></div><p>Editing pixels keeps the same canvas size. Excluding frames keeps attack timing and damage unchanged.</p><button data-action="toggle-frame">Exclude this frame</button><button data-action="reset-action">Restore original action</button></aside></section><section class="timeline-panel"><div class="section-heading"><h2>Frames</h2><span>Include controls playback · Edit selects batch targets</span></div><div class="batch-selection-actions"><button data-action="select-all">Select all 8 for editing</button><button data-action="select-included">Select included frames</button><button data-action="select-none">Clear selection</button></div><div id="frame-timeline" class="frame-timeline">'+timelineHtml()+'</div></section><section id="batch-ai-workshop" class="ai-frame-workshop"></section><section id="ai-frame-workshop" class="ai-frame-workshop"></section><section id="shared-move-library" class="ai-frame-workshop"></section><p id="frame-notice" class="save-notice" role="status">'+escape(notice||'Drafts save locally. Originals stay available, and excluded frames can be restored.')+'</p><section class="frame-save-actions"><button data-action="save">Save draft</button><button data-action="preview" class="secondary">Apply preview on this device</button><button data-action="clear-preview">Use published frames</button><button data-action="reload">Reload published frames</button><button data-action="publish" class="gold">'+(busy?'Publishing…':'Publish this action')+'</button></section><section class="frame-access access-card"><div><span class="eyebrow">MONARIUM ADMIN</span><h3>'+(authorized?'Publishing unlocked':'Connect to publish')+'</h3><p>Use the same password as your Codex admin. Local edits and previews work before connecting.</p></div>'+(authorized?'<button data-action="lock">Lock publishing</button>':'<form id="frame-login"><label>Admin password<input id="frame-password" type="password" autocomplete="off" required></label><button type="submit">Connect</button></form>')+'</section></main>';
 canvas=app.querySelector('#pixel-canvas');context=canvas.getContext('2d',{willReadFrequently:true});animCanvas=app.querySelector('#animation-canvas');animContext=animCanvas.getContext('2d');
 mountMonariPicker(app.querySelector('#frame-monari-picker'),{ids:ART_IDS,value:id,disabled:()=>busy||clipLoading,onChange:async value=>{await finishStroke();await openClip(value,'idle');}});
 app.querySelector('#frame-action').onchange=async e=>{await finishStroke();await openClip(id,e.target.value);};
 app.querySelector('#pixel-zoom').value=zoom;app.querySelector('#pixel-zoom').onchange=e=>{zoom=e.target.value;setZoom();};
 app.querySelector('#brush-size').oninput=e=>{brush=Number(e.target.value);app.querySelector('#brush-label').textContent=brush+' px';};
 app.querySelector('#paint-color').oninput=e=>color=e.target.value;
 app.querySelector('#preview-fps').value=String(fps);app.querySelector('#preview-fps').onchange=e=>fps=Number(e.target.value);
 app.querySelector('#frame-login')?.addEventListener('submit',async e=>{e.preventDefault();try{await connectAdmin(app.querySelector('#frame-password').value);setNotice('Monarium admin unlocked for this session.');await aiWorkshop.refresh();}catch(error){setNotice(error.message);}});
 canvas.addEventListener('pointerdown',startStroke);canvas.addEventListener('pointermove',moveStroke);canvas.addEventListener('pointerup',finishStroke);canvas.addEventListener('pointercancel',finishStroke);
 mountMoveLibrary(app.querySelector('#shared-move-library'));techniqueReview.mount(app.querySelector('#technique-review'));setZoom();updateStatus();showFrame(frame);
}
function startStroke(event){
 if(busy||clipLoading||!loadedFrame||!event.isPrimary)return;
 if(sourceView){setNotice('Return to edit before changing pixels.');return;}
 if(tool==='pan'){if(event.pointerType==='mouse'){stroke={kind:'pan',start:{x:event.clientX,y:event.clientY},left:app.querySelector('#pixel-workspace').scrollLeft,top:app.querySelector('#pixel-workspace').scrollTop};canvas.setPointerCapture(event.pointerId);}return;}
 event.preventDefault();canvas.setPointerCapture(event.pointerId);const point=canvasPoint(event,canvas);
 stroke={kind:tool,start:point,last:point,before:context.getImageData(0,0,512,512),beforeOverride:Object.hasOwn(draft.overrides,frame)?draft.overrides[frame]:undefined};
 if(tool!=='box'&&tool!=='ai-region')brushStroke(context,point,point,{tool,size:brush,color});
}
function moveStroke(event){
 if(!stroke)return;
 if(stroke.kind==='pan'){const wrap=app.querySelector('#pixel-workspace');wrap.scrollLeft=stroke.left-(event.clientX-stroke.start.x);wrap.scrollTop=stroke.top-(event.clientY-stroke.start.y);return;}
 event.preventDefault();const point=canvasPoint(event,canvas);
 if(stroke.kind==='box'||stroke.kind==='ai-region'){const box=app.querySelector('#erase-box');box.hidden=false;box.style.left=Math.min(stroke.start.x,point.x)/512*100+'%';box.style.top=Math.min(stroke.start.y,point.y)/512*100+'%';box.style.width=Math.abs(stroke.start.x-point.x)/512*100+'%';box.style.height=Math.abs(stroke.start.y-point.y)/512*100+'%';}
 else brushStroke(context,stroke.last,point,{tool:stroke.kind,size:brush,color});
 stroke.last=point;
}
async function finishStroke(){
 if(!stroke)return;const current=stroke;stroke=null;app.querySelector('#erase-box').hidden=true;
 if(current.kind==='ai-region'){const a=current.start,b=current.last,x=Math.max(0,Math.floor(Math.min(a.x,b.x))),y=Math.max(0,Math.floor(Math.min(a.y,b.y)));aiRegion={x,y,width:Math.min(512-x,Math.max(4,Math.ceil(Math.abs(a.x-b.x)))),height:Math.min(512-y,Math.max(4,Math.ceil(Math.abs(a.y-b.y))))};app.querySelector('#erase-box').hidden=false;tool='erase';aiWorkshop.redraw();updateStatus();setNotice('AI edit area selected. Pixels outside it will be preserved exactly.');return;}if(current.kind==='pan')return;
 if(current.kind==='box'){const a=current.start,b=current.last;context.clearRect(Math.min(a.x,b.x),Math.min(a.y,b.y),Math.abs(a.x-b.x),Math.abs(a.y-b.y));}
 captureStroke(current.before,current.beforeOverride);await saveQueue;
}
async function openClip(nextId,nextClip){
 techniqueReview.stop();moveLab.stop();const token=++clipGeneration;clipLoading=true;loadedFrame=false;++generation;updateStatus();await saveQueue;
 let nextBaseline;try{nextBaseline=mergePublishedClip(await adminRequest('/frames/'+nextId+'/'+nextClip,{key:'',timeout:5000}));}catch{nextBaseline=publishedClip(nextId,nextClip);}
 let nextDraft={id:nextId,clip:nextClip,revision:nextBaseline.revision,disabled:[...nextBaseline.disabled],overrides:{},baseDisabled:[...nextBaseline.disabled],baseEdits:{...nextBaseline.edits}};
 try{const saved=await readFrameRecord('draft:'+frameKey(nextId,nextClip));if(saved&&saved.id===nextId&&saved.clip===nextClip){validateFrameSelection(nextId,nextClip,saved.disabled);validateDraft(saved);nextDraft=structuredClone(saved);}}catch{storageFailed=true;}
 if(token!==clipGeneration)return;
 id=nextId;clip=nextClip;baseline=nextBaseline;draft=nextDraft;frame=opening;opening=1;selectedFrames=new Set();history=[];future=[];sourceView=false;images.clear();paintedImages.clear();lastPreview=-1;clipLoading=false;
 notice=draft.revision!==baseline.revision?'A newer action was published. Your saved draft remains available; reload published frames before publishing.':'';
 window.history.replaceState(null,'','/admin/frames?id='+id+'&clip='+clip);render();
}
function validateDraft(value){
 if(!Number.isInteger(value.revision)||value.revision<0||!value.overrides||typeof value.overrides!=='object'||Array.isArray(value.overrides))throw Error('Invalid local draft.');
 for(const [n,url]of Object.entries(value.overrides))if(!/^[1-8]$/.test(n)||(url!==null&&(typeof url!=='string'||!url.startsWith('data:image/png;base64,')||url.length>1_500_000)))throw Error('Invalid local frame edit.');
}

async function action(name){
 await finishStroke();
 if(name==='undo'||name==='redo'){await undo(name==='redo');return;}
 if(name==='play'){paused=!paused;app.querySelector('[data-action="play"]').textContent=paused?'Play':'Pause';return;}
 if(name==='compare'){sourceView=!sourceView;await showFrame(frame);return;}
 if(name==='toggle-frame'){await toggleFrame(frame);return;}
 if(name==='save'){await queueSave();if(!storageFailed)setNotice('Draft saved on this browser.');return;}
 if(name==='export'){const link=document.createElement('a');link.href=canvas.toDataURL('image/png');link.download=id+'-'+clip+'-'+String(frame).padStart(2,'0')+'.png';document.body.append(link);link.click();link.remove();setNotice('PNG exported with transparency.');return;}
 if(name==='reset-frame'){
  const before=context.getImageData(0,0,512,512),beforeOverride=draft.overrides[frame];sourceView=false;const original=await decoded(rawSource(frame));context.clearRect(0,0,512,512);context.drawImage(original,0,0);const after=context.getImageData(0,0,512,512),afterOverride=baseline.edits[frame]?null:undefined;setOverride(frame,afterOverride);push({kind:'pixels',frame,before,after,beforeOverride,afterOverride});invalidate();await queueSave();setNotice('Original frame pixels restored in your draft. Undo is available.');return;
 }
 if(name==='reset-action'){
  const before=structuredClone(draft);draft={...freshDraft(),disabled:[],overrides:Object.fromEntries(Object.keys(baseline.edits).map(n=>[n,null]))};push({kind:'draft',before,after:structuredClone(draft)});sourceView=false;await showFrame(frame);invalidate();await queueSave();setNotice('Original action restored in your draft. Undo is available.');return;
 }
 if(name==='preview'){
  await queueSave();await writeFrameRecord(previewKey(),{...structuredClone(draft),stamp:Date.now()});notifyFramePreview();setNotice('This action’s preview is active on this browser. Reopen the game to review it.');return;
 }
 if(name==='clear-preview'){await writeFrameRecord(previewKey(),null);notifyFramePreview();setNotice('This action now uses published frames in the game.');return;}
 if(name==='reload'){
  const latest=await adminRequest('/frames/'+id+'/'+clip,{key:''}),merged=rebaseFrameDraft(draft,latest);draft=merged.draft;baseline=latest;mergePublishedClip(latest);await queueSave();await showFrame(frame);invalidate();setNotice(merged.legacy?'Older draft restored. Published frame inclusion was retained because the old draft had no baseline; review the checkboxes before publishing.':merged.conflicts.length?'Published frames '+merged.conflicts.join(', ')+' also changed in another session. Your own pixel edits remain; compare before publishing.':'Latest published frames loaded. Your own edits are preserved.');return;
 }
 if(name==='lock'){sessionStorage.removeItem(ADMIN_SESSION_KEY);authorized=false;render();return;}
 if(name==='publish'){
  if(!authorized){setNotice('Connect with the same Monarium admin password as the Codex to publish.');app.querySelector('#frame-password')?.focus();return;}
  if(!changed())return;busy=true;updateStatus();setNotice('Publishing transparent frames…');
  try{await queueSave();const saved=await adminRequest('/frames/'+id+'/'+clip,{method:'PATCH',body:framePatch(draft)});baseline=saved;mergePublishedClip(saved);draft=freshDraft();history=[];future=[];await writeFrameRecord(draftKey(),null);await writeFrameRecord(previewKey(),null);notifyFramePreview();sourceView=false;await showFrame(frame);invalidate();setNotice('Action published to the test game. Players receive it when they open or reload the game.');}finally{busy=false;updateStatus();}return;
 }
}
app.addEventListener('click',async event=>{const button=event.target.closest('button');if(!button||busy||clipLoading)return;try{if(button.dataset.frame){await finishStroke();sourceView=false;await showFrame(Number(button.dataset.frame));return;}if(button.dataset.tool){await finishStroke();tool=button.dataset.tool;updateStatus();return;}if(button.dataset.action)await action(button.dataset.action);}catch(error){setNotice(error.message);busy=false;updateStatus();}});
app.addEventListener('change',async event=>{if(event.target.dataset.batchSelect&&!busy&&!clipLoading){const n=Number(event.target.dataset.batchSelect);if(event.target.checked)selectedFrames.add(n);else selectedFrames.delete(n);updateTimeline();batchWorkshop.redraw();return;}if(event.target.dataset.include&&!busy&&!clipLoading){await finishStroke();await toggleFrame(Number(event.target.dataset.include));}});
window.addEventListener('keydown',async event=>{if(event.target.matches('input,select,textarea')||busy||clipLoading)return;const key=event.key.toLowerCase();try{if((event.ctrlKey||event.metaKey)&&key==='z'){event.preventDefault();await action(event.shiftKey?'redo':'undo');return;}if((event.ctrlKey||event.metaKey)&&key==='s'){event.preventDefault();await action('save');return;}if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();await finishStroke();await showFrame((frame+(event.key==='ArrowRight'?1:7)-1)%8+1);return;}if(key==='e'||key==='b'||key==='h'){tool=key==='e'?'erase':key==='b'?'paint':'pan';updateStatus();}if(event.key===' '){event.preventDefault();await action('play');}}catch(error){setNotice(error.message);}});
window.addEventListener('monarium:admin-session-change',async()=>{const next=Boolean(existingAdminKey());if(next===authorized)return;authorized=next;await finishStroke();render();await showFrame(frame);setNotice(next?'Monarium admin unlocked for this session.':'Your admin session expired. Reconnect in OpenAI connection settings or below; your draft and entered API key are retained.');});
window.addEventListener('beforeunload',event=>{if(savePending||stroke||storageFailed){event.preventDefault();event.returnValue='';}});
new ResizeObserver(()=>setZoom()).observe(app);
function preview(time){
 if(animCanvas&&draft&&!clipLoading){const sequence=retainedFrames(draft.disabled),index=paused?lastPreview<0?0:lastPreview:Math.floor(time/1000*fps)%sequence.length;lastPreview=index;const n=sequence[index]||sequence[0],url=batchWorkshop.candidate(n)||aiWorkshop.candidate(n)||sourceFor(n),img=image(url);if(img.complete&&img.naturalWidth){const radius=getOutlineWidth(id),cacheKey=url+'@'+radius;let ink=paintedImages.get(cacheKey);if(!ink){ink=outlineCel(img,radius);paintedImages.set(cacheKey,ink);if(paintedImages.size>12)paintedImages.delete(paintedImages.keys().next().value);}animContext.clearRect(0,0,512,512);animContext.drawImage(ink,0,0,512,512);}}
 requestAnimationFrame(preview);
}
async function start(){
 if(!import.meta.env.DEV&&import.meta.env.VITE_ENABLE_ADMIN!=='true'){app.innerHTML='<main><h1>Admin tools are disabled</h1></main>';return;}
 app.innerHTML='<main><p>Opening the frame workshop…</p></main>';await Promise.all([loadPublishedAppearance(),loadPublishedFrames()]);try{if(existingAdminKey()){await adminRequest('/admin');authorized=true;}}catch{}
 await openClip(id,clip);if(authorized)void aiWorkshop.refresh();requestAnimationFrame(preview);
}
start().catch(error=>{app.innerHTML='<main><h1>Frame workshop unavailable</h1><p>'+escape(error.message)+'</p></main>';});
