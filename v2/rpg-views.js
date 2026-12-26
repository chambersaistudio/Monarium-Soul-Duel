import {elementBadges} from './element-assets.js';
import {effectDescription} from './move-library.js';
import {REGIONS} from './regions.js';
import {monari,ids,portrait} from './data.js';
import {orderedPartners,partnerDetails,codexEntries} from './rpg.js';
import {moveLibrary,equippedTechniques} from './loadouts.js';
import {moveProfile} from './combat-rules.js';
import {moveType,moveDemo,typeTag} from './move-type.js';
export const escapeHTML=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(id,label,kind='secondary',disabled=false)=>'<button type="button" class="'+kind+'" data-do="'+id+'"'+(disabled?' disabled':'')+'>'+escapeHTML(label)+'</button>';
const head=(title,sub,back='menu',label='Start menu')=>'<div class="sheet-head"><div><div class="kicker">'+escapeHTML(sub)+'</div><h2>'+escapeHTML(title)+'</h2></div>'+btn(back,label,'ghost')+'</div>';
const meter=(value,max,label)=>'<div class="rpg-meter"><span>'+escapeHTML(label)+'</span><b>'+value+' / '+max+'</b><i><em style="width:'+Math.max(0,Math.min(100,value/max*100))+'%"></em></i></div>';
const stats=(s)=>'<dl class="species-stats">'+[['HP',s.hp],['Attack',s.attack],['Defense',s.defense],['Special Attack',s.specialAttack],['Special Defense',s.specialDefense],['Speed',s.speed]].map(([name,n])=>'<div><dt>'+name+'</dt><dd>'+n+'</dd></div>').join('')+'</dl>';
const techniqueInfo=(id,t)=>{const p=moveProfile(id,t.clip,t);return typeTag(moveType(monari[id],t))+'<br>'+escapeHTML(t.element+' · '+t.category+' · '+t.cost+' Aura · '+p.weight);};
export function teamView(save){
 const order=orderedPartners(save);
 return head('Your Monari',save.team.length+'/4 field partners · '+save.collection.length+' registered')+'<p class="progression-help">Your lead travels first. Inspect a partner to view stats, ability and techniques.</p><div class="pick-list">'+order.map(id=>{
  const p=partnerDetails(save,id);
  return '<article class="partner-entry'+(p.lead?' is-lead':'')+'"'+(p.lead?' aria-label="Lead Monari: '+escapeHTML(p.name)+'"':'')+'><img src="'+portrait(id)+'" alt=""><div><div class="partner-badges">'+(p.lead?'<span class="lead-badge">◆ LEAD MONARI</span>':'')+'<span>'+(p.field?'Field team':'Reserve')+'</span></div><strong>'+escapeHTML(p.name)+'</strong>'+elementBadges(monari[id])+'<small>Lv. '+p.level+' · Bond '+p.bond+'/10 · '+p.health+'/'+p.max+' HP</small>'+meter(p.health,p.max,'Health')+'<div class="partner-actions">'+btn('inspect-'+id,'Summary','ghost')+(p.field?btn('lead-'+id,p.lead?'Leading':'Make lead','ghost',p.lead):'')+btn('party-'+id,p.field?'To reserve':'To field team','ghost')+'</div></div></article>';
 }).join('')+'</div>'+btn('close','Return to field','secondary');
}
export function partnerView(save,id,tab='stats'){
 const p=partnerDetails(save,id),m=monari[id];
 const hero='<div class="partner-hero"><img src="'+portrait(id)+'" alt=""><div>'+(p.lead?'<span class="lead-badge">◆ LEAD MONARI</span>':'')+''+elementBadges(m)+'<h3>'+escapeHTML(m.name)+'</h3><p>Lv. '+p.level+' · Bond '+p.bond+'/10 · '+(p.field?'Field team':'Reserve')+'</p></div></div>'+meter(p.health,p.max,'HP');
 const tabs='<div class="rpg-tabs">'+btn('stats','Stats & ability',tab==='stats'?'gold':'secondary')+btn('moves','Techniques',tab==='moves'?'gold':'secondary')+'</div>';
 const growth=meter(p.xp,p.xpNeeded,p.level===100?'Max level':'Level XP')+meter(p.bondXP,Math.max(1,p.bondNeeded),p.bond===10?'Max bond':'Bond XP');
 if(tab==='moves')return head(m.name,'Monari summary','team','Your Monari')+hero+tabs+'<p class="progression-help">Four equipped techniques. Changes save immediately and apply to your next duel. Basic attacks and Soul Burst keep their own controls.</p><div class="move-slots">'+equippedTechniques(id,save.loadouts[id],p.level).map((t,slot)=>'<article><span class="slot-number">'+(slot+1)+'</span><div><strong>'+escapeHTML(t.name)+'</strong><small>'+techniqueInfo(id,t)+'<br>'+(t.level>p.level?'Learned at Lv. '+t.level:'Power '+t.power+' · '+t.cooldown+'s base cooldown<br>'+escapeHTML(effectDescription(t))+'<br>'+escapeHTML(t.summary||t.choreography||'')+'')+'</small></div>'+moveDemo(moveType(monari[id],t))+btn('slot-'+slot,'Change','ghost')+'</article>').join('')+'</div><h3>Move records</h3><p class="progression-help">'+moveLibrary(id).filter(t=>t.available&&t.level>p.level).map(t=>'Lv. '+t.level+' · '+escapeHTML(t.name)).join('<br>')+'</p>';
 return head(m.name,'Monari summary','team','Your Monari')+hero+tabs+growth+stats(p.stats)+'<section class="ability-card"><div class="kicker">Ability</div><h3>'+escapeHTML(p.ability.name)+'</h3><p>'+escapeHTML(p.ability.description)+'</p></section><p class="progression-help">Starting Sync: '+p.startingSync+'% · Aura capacity: 100<br>Taxonomy: '+escapeHTML(m.profile.taxonomies.join(' / '))+'</p>'+btn('codex-'+id,'View Codex entry');
}
export function movePickerView(save,id,slot){
 const level=save.partners[id].level,loadout=save.loadouts[id];
 return head('Choose a technique',monari[id].name+' · Slot '+(slot+1),'moves-back','Techniques')+'<p class="progression-help">Equipping an already equipped technique swaps its slot. Locked techniques unlock as your Monari levels up.</p><div class="move-library">'+moveLibrary(id).map(t=>{
 const position=loadout.indexOf(t.id),locked=t.level>level,unavailable=!t.available;
 return '<article class="move-record'+(unavailable||locked?' is-locked':'')+'"><div>'+(unavailable?'':moveDemo(moveType(monari[id],t)))+'<strong>'+escapeHTML(t.name)+'</strong><small>'+escapeHTML(t.element+' · '+t.category)+' · Lv. '+t.level+'<br>'+(unavailable?'Codex record · Battle technique not yet available':techniqueInfo(id,t)+'<br>Power '+t.power+' · '+t.cooldown+'s base cooldown<br>'+escapeHTML(effectDescription(t))+'<br>'+escapeHTML(t.summary||t.choreography||'')+'')+'</small>'+(position>=0?'<span class="equipped-badge">Equipped · Slot '+(position+1)+'</span>':'')+'</div>'+btn('equip-'+t.id,unavailable?'Documented':locked?'Lv. '+t.level:position===slot?'Equipped':'Equip','ghost',unavailable||locked||position===slot)+'</article>';
 }).join('')+'</div>';
}
export function codexCards(save,state){const entries=codexEntries(save,state);return entries.length?entries.map(m=>'<button type="button" class="codex-card" data-do="entry-'+m.id+'"><img src="'+portrait(m.id)+'" alt=""><strong>'+escapeHTML(m.name)+'</strong>'+elementBadges(m)+'<small>'+(m.owned?'◆ Partner':m.seen?'Observed':'Not yet observed')+'</small></button>').join(''):'<p class="progression-help">No matching Monari records.</p>';}
export function codexView(save,state,field){
 return head('Monarium Codex','Species records · '+(save?.seen.length||0)+' observed / '+ids.length,field?'menu':'close',field?'Start menu':'Close')+'<label class="codex-search">Find a Monari<input type="search" id="codex-search" placeholder="Name, element or taxonomy" value="'+escapeHTML(state.search)+'"></label><div class="rpg-tabs codex-filters">'+[['all','All'],['observed','Observed'],['partners','Partners']].map(([id,label])=>btn('filter-'+id,label,state.filter===id?'gold':'secondary')).join('')+'</div><div id="codex-results" class="codex-grid">'+codexCards(save,state)+'</div>';
}
export function codexEntryView(save,id,allowManage=true){
 const m=monari[id],owned=save?.collection.includes(id),seen=save?.seen.includes(id);
 return head(m.name,'Monarium Codex','codex-back','Codex')+'<div class="partner-hero"><img src="'+portrait(id)+'" alt=""><div>'+elementBadges(m)+'<h3>'+escapeHTML(m.className)+'</h3><p>'+(owned?'Registered partner':seen?'Observed in the field':'Not yet observed')+'</p></div></div><p>'+escapeHTML(m.notes)+'</p><div class="kicker">Species reference stats · Level 7</div>'+stats(m.stats)+'<section class="ability-card"><div class="kicker">Ability</div><h3>'+escapeHTML(m.ability.name)+'</h3><p>'+escapeHTML(m.ability.description)+'</p></section><h3>Taxonomy</h3><p>'+escapeHTML(m.profile.taxonomies.join(' / '))+'</p><h3>Habitat</h3><p>'+escapeHTML(Object.values(REGIONS).filter(r=>r.encounters?.some(([species])=>species===id)).map(r=>r.name).join(' · ')||'Known through bonder encounters')+'</p><h3>Forms & evolution</h3><p>'+(id==='uvee'?'Astral Bloom is a temporary battle form activated by Soul Burst. Uvee remains Aether. Evolution records are not yet documented.':'Evolution records are not yet documented.')+'</p><details class="learnset"><summary>Move records</summary><p>'+moveLibrary(id).map(t=>'Lv. '+t.level+' · '+escapeHTML(t.name)+(t.available?'':' · Recorded')).join('<br>')+'</p></details>'+(owned&&allowManage?btn('partner-'+id,'View your partner'): '');
}
export function bagView(){return head('Bag','Field supplies')+'<div class="bag-empty"><span aria-hidden="true">◇</span><h3>Your bag is empty</h3><p>Visit a field station to restore your Monari. You don’t have any items to use yet.</p></div>';}
