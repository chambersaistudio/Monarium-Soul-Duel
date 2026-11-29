import {monari,portrait} from './data.js';
export const monariName=id=>id==='uvee-astral'?'Uvee · Astral Bloom':monari[id].name;
const escape=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function mountMonariPicker(host,{ids,value,onChange,label='Monari',disabled=()=>false}){
 host.classList.add('monari-picker');
 host.innerHTML='<details><summary aria-label="'+escape(label)+'"><img src="'+portrait(value)+'" alt=""><span>'+escape(monariName(value))+'</span><span aria-hidden="true">⌄</span></summary><div class="monari-options"><input type="search" aria-label="Search '+escape(label)+'" placeholder="Search Monari…" autocomplete="off"><div class="monari-results"></div></div></details>';
 const details=host.querySelector('details'),input=host.querySelector('input'),results=host.querySelector('.monari-results');
 function draw(){const q=input.value.trim().toLowerCase(),matches=ids.filter(id=>(monariName(id)+' '+id).toLowerCase().includes(q));results.innerHTML=matches.map(id=>'<button type="button" data-monari="'+id+'" aria-pressed="'+(id===value)+'"><img src="'+portrait(id)+'" alt=""><span>'+escape(monariName(id))+'</span></button>').join('')||'<p>No matching Monari.</p>';}
 input.oninput=draw;details.addEventListener('toggle',()=>{if(disabled()){details.open=false;return;}if(details.open)input.focus();});
 host.addEventListener('keydown',e=>{if(e.key==='Escape'){details.open=false;host.querySelector('summary').focus();}});
 results.onclick=async e=>{const button=e.target.closest('[data-monari]');if(!button||disabled())return;details.open=false;await onChange(button.dataset.monari);};draw();
}
