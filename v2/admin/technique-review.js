import {createMovePreview} from './move-preview.js';
import {monari} from '../data.js';
import {moveLibrary} from '../loadouts.js';
import {effectDescription} from '../move-library.js';
import {moveProfile} from '../combat-rules.js';
const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function actionLabel(id,clip){const root=id==='uvee-astral'?'uvee':id,m=monari[root];if(clip==='basic')return 'Basic · '+m.basic.name;const native=moveLibrary(root).find(t=>t.animationClip===clip&&!t.shared);return native?'Technique · '+native.name:clip.startsWith('move-')?'Shared motion · '+clip.slice(5):['strike','heavy','cast'].includes(clip)?'Legacy action · '+clip:null;}
export function createTechniqueReview({context,openClip}){
 let selection=new Map(),host,run=0;const preview=createMovePreview();
 return {mount(element){host=element;const c=context(),id=c.id==='uvee-astral'?'uvee':c.id,m=monari[id],library=moveLibrary(id).filter(t=>t.available),current=selection.get(id)||'basic';
 let chosen=library.find(t=>t.id===current);if(c.clip==='basic')chosen=null;else if(!chosen||chosen.animationClip!==c.clip)chosen=library.find(t=>t.animationClip===c.clip);
 const selected=chosen?.id||'basic';selection.set(id,selected);
 const profile=chosen?moveProfile(id,chosen.clip,chosen):null;
 host.innerHTML='<div class="section-heading"><h2>Technique review</h2><span>Body motion + live effects</span></div><label>Basic or learned technique<select id="technique-review-select"><option value="basic"'+(selected==='basic'?' selected':'')+'>Basic · '+escape(m.basic.name)+'</option>'+library.map(t=>'<option value="'+t.id+'"'+(t.id===selected?' selected':'')+'>'+escape(t.element+' · '+t.name+' · Lv. '+t.level)+'</option>').join('')+'</select></label><p>'+escape(chosen?(chosen.summary||chosen.choreography||chosen.name):m.basic.summary)+'</p><p>'+(chosen?escape(chosen.category+' · '+chosen.power+' total power · '+chosen.cost+' Aura · '+chosen.cooldown+'s base cooldown · '+profile.range+' · '+effectDescription(chosen)):'Free basic · '+(m.basic.contacts?.length||m.basic.shots?.length||1)+' contacts / releases · one total damage budget')+'</p><div class="ai-actions"><button id="review-play">Play full technique</button><button id="review-frames">Open these frames</button><label>Target spacing<select id="review-spacing"><option value="normal">Normal</option><option value="near"'+(profile?.range==='Mid'?' selected':'')+'>Near</option></select></label></div><canvas id="technique-review-canvas" class="technique-review-canvas" width="900" height="480" aria-label="Live combat technique preview" hidden></canvas><p id="review-status" role="status"></p>';
 host.querySelector('#technique-review-select').onchange=async e=>{selection.set(id,e.target.value);const t=library.find(t=>t.id===e.target.value);await openClip(c.id,t?.animationClip||t?.clip||'basic');};
 host.querySelector('#review-frames').onclick=()=>openClip(c.id,chosen?.animationClip||chosen?.clip||'basic');
 host.querySelector('#review-play').onclick=async()=>{
 ++run;const button=host.querySelector('#review-play'),status=host.querySelector('#review-status'),canvas=host.querySelector('canvas');button.disabled=true;status.textContent='Loading technique frames…';
 try{const clip=chosen?.animationClip||chosen?.clip||'basic';const sources=c.clip===clip&&c.previewSources?await c.previewSources():null;
 await preview.play({id:c.id,move:chosen||{...m.basic,id:'basic',animationClip:'basic',level:1},canvas,status,sources,spacing:host.querySelector('#review-spacing').value,onDone:()=>{button.disabled=false;}});
 }catch(e){button.disabled=false;status.textContent=e.message;}

 };
 },stop(){run++;preview.stop();}};
}
