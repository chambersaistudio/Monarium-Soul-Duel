// Team, summary, moves and Codex screens. Views only: main.js decides what a tap does.
import {sayRow} from './say.js';
import {chip,bondChip,elementChips,elementColor,elementMark,gauge,glyph,levelChip,moveChips} from './chips.js';
import {effectDescription} from './move-library.js';
import {REGIONS,homesOf} from './regions.js';
import {isOpen} from './secrets.js';
import {monari,ids,portrait} from './data.js';
import {orderedPartners,partnerDetails,codexForms,dexCount,DEX,DEX_ELEMENTS} from './rpg.js';
import {ARCHETYPE_LABEL} from './archetypes.js';
import {moveLibrary,lessonsOf,equippedTechniques,knows} from './loadouts.js';
import {biggestMoves} from './biggest.js';
import {abilitiesOf,abilityUnlocked,activeAbility,unlockText} from './abilities.js';
import {genderChip,genderFacts,genderMark,genderOf} from './genders.js';
import {STATS,STAT_MAX,TOTAL_MAX,grown,rated,sheetAt,sheetAtLevel,totalOf} from './stat-sheet.js';
export {STATS,STAT_MAX,TOTAL_MAX,grown,rated,totalOf} from './stat-sheet.js';
import {TIERS,rarityOf,tierOf} from './rarity.js';
import {ASCENSION,anchorStage,asStage,formName,highestStage,isForm,openStage,ruleFor,stageLabel,stagesOf,statsAt} from './stages.js';
import {MOVE_TYPES,moveType,moveDemo,typeTag} from './move-type.js';
import {moveClassification} from './move-badge.js';
import {PARTY_LIMIT} from './campaign.js';
import {escapeHTML,head} from './menu-views.js';
import {hasMet,isHidden,shape} from './viewer.js';
export {bagView,useItemView,escapeHTML} from './menu-views.js';
// Living crystal: Stone and one more element. The group's name is the creator's (Dec 29).
const CRYSTAL_BEASTS=new Set(['gemora','prismaris','luminox','quartzen']);
const btn=(id,label,kind='secondary',{disabled=false,sign=''}={})=>'<button type="button" class="'+kind+'" data-do="'+id+'"'+(disabled?' disabled':'')+'>'+(sign?glyph(sign):'')+'<span>'+escapeHTML(label)+'</span></button>';
const colorOf=id=>elementColor(monari[id].profile.elements[0]);
const part=text=>'<h3 class="part">'+escapeHTML(text)+'</h3>';
const tabs=(list,now)=>'<div class="tabs" role="tablist">'+list.map(([key,label,sign])=>'<button type="button" role="tab" aria-selected="'+(key===now)+'" data-do="'+key+'">'+glyph(sign)+'<span>'+label+'</span></button>').join('')+'</div>';
// The seven stats and what they add up to (stat-sheet.js).
const wide=(n,max)=>Math.min(100,n/max*100).toFixed(1)+'%';
const statRow=(key,label,sign,now,top,max)=>'<div class="stat stat-'+key+'"><i>'+glyph(sign)+'</i><span>'+label+'</span><b>'+now+'</b><em>'+(top>now?'<s style="width:'+wide(top,max)+'"></s>':'')+'<u style="width:'+wide(now,max)+'"></u></em><small aria-label="out of '+max+'">'+max+'</small></div>';
// `top`: the same Monari at its best, for the faded part of the bars.
export const statRows=(raw,best=raw)=>{const now=rated(raw),top=rated(best);return STATS.map(([key,label,sign])=>statRow(key,label,sign,now[key],top[key],STAT_MAX)).join('')+statRow('total','Total','power',totalOf(now),totalOf(top),TOTAL_MAX);};
// Now, and faded behind it where it ends up at level 100.
const peak=(id,stage)=>sheetAtLevel(id,100,stage,monari[id].stats);
const statBars=(s,best=s)=>'<div class="stat-bars">'+statRows(s,best)+'</div><p class="hush">In a duel: '+s.hp+' HP and '+s.aura+' Aura.</p>';

// ── Team ──
function mate(save,id){
 const p=partnerDetails(save,id),marks=[...new Set(monari[id].profile.elements)].map(elementMark).join('');
 return '<article class="mate'+(p.lead?' is-lead':'')+'" style="--el:'+colorOf(id)+'"><button type="button" class="mate-main" data-do="inspect-'+id+'" aria-label="'+escapeHTML(p.name)+', level '+p.level+'. Open summary"><span class="mate-face"><img src="'+portrait(id)+'" alt=""></span><span class="mate-info"><span class="mate-name"><strong>'+escapeHTML(p.name)+'</strong>'+genderMark(genderOf(id,save.partners[id]))+marks+'</span><span class="chips">'+levelChip(p.level)+bondChip(p.bond)+'</span>'+gauge('hp',p.health,p.max,{label:'Health'})+gauge('aura',p.stats.aura,160,{text:String(p.stats.aura),label:'Aura reserve'})+'</span></button><div class="mate-actions">'+
  (p.lead?'<span class="lead-tag" role="img" aria-label="Leads in battle">'+glyph('crown')+'</span>':p.field?btn('lead-'+id,'Make lead','ghost',{sign:'crown'}):'')+btn('party-'+id,p.field?'To reserve':'To team','ghost',{sign:'swap'})+'</div></article>';
}
export function teamView(save){
 const order=orderedPartners(save),team=order.filter(id=>save.team.includes(id)),reserve=order.filter(id=>!save.team.includes(id));
 return head('Your Monari')+part('Team '+team.length+'/'+PARTY_LIMIT)+'<p class="team-key hush"><span>'+glyph('crown')+'fights first</span><span>'+glyph('swap')+'team or reserve</span></p>'+'<div class="mates">'+team.map(id=>mate(save,id)).join('')+'</div>'+(reserve.length?part('Reserve')+'<div class="mates">'+reserve.map(id=>mate(save,id)).join('')+'</div>':'');
}

// ── Moves ──
// One move as a button: colour and symbol say the element, the pills say the rest.
// A hybrid move wears both of its elements.
const marks=t=>t.twin?'<span class="el-pair">'+elementMark(t.element)+elementMark(t.twin)+'</span>':elementMark(t.element);
export function moveTile(t,act,{badge='',locked=false,on=false,set=false,sign='',say='See what it does'}={}){
 return '<button type="button" class="mv'+(locked?' is-locked':'')+(on?' is-on':'')+(set?' is-set':'')+'" style="--el:'+elementColor(t.element)+'" data-do="'+act+'" aria-label="'+escapeHTML(t.name)+'. '+say+'"><span class="mv-band">'+marks(t)+(badge?'<small>'+badge+'</small>':'')+'</span><span class="mv-body"><strong>'+escapeHTML(t.name)+'</strong><span class="chips">'+moveChips(t)+'</span></span><span class="mv-more">'+glyph(set?'check':sign||(locked?'lock':'info'))+'</span></button>';
}
// One move in full. `actions` are the buttons under it.
export function moveSheet(id,t,{level=100,known=[],loadout=[],actions='',tag=''}={}){
 const type=moveType(monari[id],t),effect=effectDescription(t),slot=loadout.indexOf(t.id),learned=knows(t,level,known);
 return '<section class="mv-full" style="--el:'+elementColor(t.element)+'"><header>'+marks(t)+'<h3>'+escapeHTML(t.name)+'</h3>'+(tag||'<span class="lv-box"><small>Lv.</small><b>'+Math.min(level,t.level)+'</b></span>')+'</header><div class="chips">'+moveChips(t,{words:true})+'</div><p>'+escapeHTML(t.summary||t.choreography||'')+'</p>'+(effect==='Damage only.'?'':'<p class="mv-effect">'+glyph('special')+'<span>'+escapeHTML(effect)+'</span></p>')+'<div class="mv-how">'+moveDemo(type)+'<span>'+typeTag(type)+'<small>'+MOVE_TYPES[type].hint+'</small></span></div>'+(slot>=0?'<p class="mv-state">'+glyph('check')+'In slot '+(slot+1)+'</p>':learned?'':'<p class="mv-state">'+glyph('lock')+'Learned at level '+t.level+'</p>')+'</section>'+(actions?'<div class="actions">'+actions+'</div>':'');
}
export const moveDetailView=(id,t,options)=>head('Move')+moveSheet(id,t,options);
const slots=(save,id,act)=>{const p=save.partners[id],known=save.known?.[id]||[];return '<div class="mvs">'+equippedTechniques(id,save.loadouts[id],p.level,known).map((t,i)=>moveTile(t,act+(act==='into-'?i:t.id),{badge:String(i+1),locked:t.level>p.level})).join('')+'</div>';};
// A level brought a new move, or one was picked from the list: which one makes room?
export function teachView(save,id,key,{fresh=false}={}){
 const p=save.partners[id],t=moveLibrary(id).find(move=>move.id===key),name=escapeHTML(monari[id].name);
 const hero='<div class="learn-hero" style="--el:'+elementColor(t.element)+'"><img src="'+portrait(id)+'" alt=""><div>'+levelChip(p.level)+'<h2>'+name+' learned a new move!</h2></div></div>';
 return (fresh?'':head('New move'))+'<div class="split split-learn"><div class="split-side">'+(fresh?hero:'')+moveSheet(id,t,{level:p.level,known:save.known?.[id]||[]})+'</div><div class="split-main">'+part('Pick a move to swap out')+slots(save,id,'into-')+(fresh?'<div class="actions">'+btn('keep','Keep my four moves')+'</div>':'')+'</div></div>';
}
export function compareView(save,id,key,slot){
 const p=save.partners[id],known=save.known?.[id]||[],t=moveLibrary(id).find(move=>move.id===key),old=equippedTechniques(id,save.loadouts[id],p.level,known)[slot];
 return head('Swap moves?')+'<div class="versus-moves">'+moveSheet(id,old,{level:p.level,known,tag:'<span class="side-tag out">Out</span>'})+'<span class="versus-arrow">'+glyph('swap')+'</span>'+moveSheet(id,t,{level:p.level,known,tag:'<span class="side-tag in">In</span>'})+'</div><p class="hush">You can swap back any time from the Moves screen.</p><div class="actions">'+btn('swap','Use '+t.name,'gold',{sign:'swap'})+btn('back','Pick a different move')+'</div>';
}
// Changing moves, in two steps on one screen (creator, Jan 1): the four it fights with, one of them
// picked to go, and next to them every other move it knows. "Use" swaps at once, the move itself
// opens the full page. A new one lights up in its slot.
const KINDS=[['all','All'],['physical','Physical'],['special','Special'],['support','Support']];
const kindOf=t=>{const c=moveClassification(t).category.toLowerCase();return c==='physical'||c==='special'?c:'support';};
const pickRow=(t,use)=>'<article class="pick-row" style="--el:'+elementColor(t.element)+'">'+moveTile(t,'view-'+t.id)+'<button type="button" class="pick-use" data-do="equip-'+t.id+'" aria-label="'+use+' '+escapeHTML(t.name)+'">'+glyph('swap')+'<span>'+use+'</span></button></article>';
export function movePickerView(save,id,slot,{kind='all',fresh=-1}={}){
 const level=save.partners[id].level,known=save.known?.[id]||[],mine=equippedTechniques(id,save.loadouts[id],level,known),learned=lessonsOf(id,known).filter(t=>knows(t,level,known)),others=learned.filter(t=>!mine.some(m=>m.id===t.id)),list=others.filter(t=>kind==='all'||kindOf(t)===kind);
 const kinds=KINDS.filter(([k])=>k==='all'||others.some(t=>kindOf(t)===k));
 return head('Change moves')+'<div class="moves-swap"><div class="slots-side"><p class="swap-step"><b>1</b><span>Tap the one to swap out</span></p><div class="mvs four">'+mine.map((t,i)=>moveTile(t,'slot-'+i,{badge:String(i+1),on:i===slot,say:i===slot?'Picked to swap out. Tap again to see what it does':'Swap this one out'}).replace('class="mv','class="'+(i===fresh?'is-fresh ':'')+'mv')).join('')+'</div></div>'+
  '<div class="library-side"><p class="swap-step"><b>2</b><span>Pick a new move for <strong>slot '+(slot+1)+'</strong></span></p>'+(kinds.length>2&&others.length>5?'<div class="pick-kinds" role="group" aria-label="Show one kind">'+kinds.map(([k,label])=>'<button type="button" data-do="kind-'+k+'" aria-pressed="'+(k===kind)+'">'+label+'</button>').join('')+'</div>':'')+
  '<div class="pick-rows">'+(list.length?list.map(t=>pickRow(t,'Use')).join(''):'<p class="hush">It doesn’t know any other moves yet. Level it up to learn more.</p>')+'</div>'+
  (kind==='all'?'<h3 class="part">Trade places</h3><div class="pick-rows">'+mine.filter((t,i)=>i!==slot).map(t=>pickRow(t,'Trade')).join('')+'</div>':'')+'</div></div>';
}

// ── One partner ──
// The choice an evolution gives, side by side: change during the duel, or start changed.
export function evolveCompare(stage,id=''){
 const r=ruleFor(id,stage),pct=n=>Math.round(Math.abs(n)*100)+'%',burst=r.power*Math.pow(ASCENSION.surge,stage-1),row=(good,text)=>'<li class="'+(good?'good':'bad')+'">'+glyph(good?'check':'loss')+'<span>'+text+'</span></li>';
 return '<div class="ways"><section><h4>Evolve in the duel</h4><ul>'+row(1,'<b>+'+pct(burst-1)+' damage</b> while it lasts. Nothing hits harder.')+row(1,'Aura comes back fast until you change.')+row(0,'It drains Sync. Run out, and your partner is tired for '+ASCENSION.exhaustion+' seconds.')+'</ul></section><section><h4>Start evolved</h4><ul>'+row(1,'<b>+'+pct(r.power-1)+' damage</b> and tougher from the first second.')+row(1,'It never runs out.')+row(0,'Aura comes back '+pct(1-r.regen)+' slower for the whole duel, and it’s a bigger, slower target.')+'</ul></section></div>';
}
// Which strength it fights with, so a team can be balanced at a glance.
const fightsAs=m=>chip(m.archetype==='Physical'?'physical':m.archetype==='Special'?'special':'status',ARCHETYPE_LABEL[m.archetype]);
// Upright the picture is on top. Sideways it stands on the left and only the right half scrolls by (ui.css, .split).
export const partnerView=(...at)=>partnerPage(...at)+'</div></div>';
function partnerPage(save,id,tab='stats'){
 const p=partnerDetails(save,id),m=monari[id],known=save.known?.[id]||[],loadout=save.loadouts[id],anchor=anchorStage(id,p.level,save.anchors?.[id]),forms=stagesOf(id);
 const top=head(m.name)+'<div class="split"><div class="split-side"><div class="hero" style="--el:'+colorOf(id)+'"><img src="'+body(id)+'" alt=""><div>'+(p.lead?'<span class="lead-tag">'+glyph('crown')+'Lead</span>':'')+'<div class="chips">'+elementChips(asStage(monari,id,anchorStage(id,p.level,save.anchors?.[id])))+'</div><div class="chips">'+genderChip(genderOf(id,save.partners[id]))+levelChip(p.level)+chip('bond','Bond level '+p.bond)+'</div><div class="chips">'+fightsAs(m)+'</div>'+gauge('hp',p.health,p.max,{label:'Health'})+gauge('aura',p.stats.aura,160,{text:String(p.stats.aura),label:'Aura reserve'})+gauge('exp',p.level===100?1:p.xp,p.level===100?1:p.xpNeeded,{text:p.level===100?'Max':p.xp+'/'+p.xpNeeded,label:'Experience'})+gauge('bond',p.bond===10?1:p.bondXP,p.bond===10?1:Math.max(1,p.bondNeeded),{text:p.bond===10?'Max':p.bondXP+'/'+p.bondNeeded,label:'Bond'})+'</div></div></div><div class="split-main">'+tabs([['stats','Stats','special'],['moves','Moves','swords'],['ability','Ability','shield'],...(forms.length||id==='uvee'?[['stages','Stages','level']]:[])],tab);
 if(tab==='moves'){
  const library=lessonsOf(id,known),next=library.find(t=>!knows(t,p.level,known));
  return top+part('In battle')+slots(save,id,'move-')+'<div class="actions">'+btn('change-moves','Change moves','gold',{sign:'swap'})+'</div>'+part('Biggest moves')+'<div class="ability-list">'+biggestMoves(id,Array.from({length:Math.max(1,openStage(id,p.level))},(_,i)=>i+1),glyph)+'</div>'+(next?part('Still to learn')+'<p class="next-move">'+glyph('level')+'<span>Next: <b>'+escapeHTML(next.name)+'</b> at level '+next.level+'</span></p><div class="mvs">'+library.filter(t=>!knows(t,p.level,known)).map(t=>moveTile(t,'move-'+t.id,{badge:'Lv. '+t.level,locked:true})).join('')+'</div>':'');
 }
 if(tab==='stages'){
  if(id==='uvee')return top+'<section class="ability-card"><h3>Astral Bloom</h3><p>Uvee’s Soul Burst turns it into its cosmic form for 8 seconds. It isn’t an evolution, so it always changes back.</p></section>';
  const open=openStage(id,p.level),growth=([...forms].reverse().find(f=>!f.form&&f.stage<=open)||forms.find(f=>!f.form))?.stage||2,card=(stage,name,face,text,level,art)=>{const free=stage<=open,secret=art&&isHidden(save,id,stage,open),rule=ruleFor(id,stage),less=n=>(n>=0?'−':'+')+Math.round(Math.abs(n)*100)+'%';return '<article class="stage-card'+(free?'':' is-locked')+(anchor===stage?' is-anchor':'')+'">'+(secret?'<img class="shape" src="'+shape(forms.find(f=>f.stage===stage).id)+'" alt="" draggable="false">':art?'<img src="'+face+'" alt="">':'<span class="stage-unknown" aria-hidden="true">?</span>')+'<div><small>'+escapeHTML(stageLabel(id,stage))+'</small><strong>'+escapeHTML(secret?'???':name)+'</strong><p>'+escapeHTML(!art?'Its battle form is still being drawn.':secret?'You’ll find out when it gets there.':text)+'</p>'+(art?'<div class="chips">'+(stage>1?chip('power','+'+Math.round((rule.power-1)*100)+'%','Damage up')+chip('status',less(1-rule.guard),'Damage taken')+chip('aura',less(1-rule.regen),'How fast Aura comes back'):chip('speed','Fastest')+chip('aura','Best'))+'</div>':'')+(anchor===stage?'<span class="equipped-badge">'+glyph('check')+'Soul Anchor</span>':free?btn('anchor-'+stage,'Anchor here','ghost'):art?'<span class="stage-lock">'+glyph('lock')+'Opens at Lv. '+level+'</span>':'')+'</div></article>';};
  return top+'<div class="stage-list">'+card(1,m.name,portrait(id),m.notes,1,true)+forms.map(f=>card(f.stage,f.name,portrait(f.id),f.summary,f.level,f.art)).join('')+'</div>'+(forms.some(f=>f.form)?'<ul class="how"><li><b>Form Shift</b> is free. Change between '+[1,...forms.filter(f=>f.form||forms.some(g=>g.form&&g.stage===f.stage+1)).map(f=>f.stage)].map(n=>stageLabel(id,n)).filter(n=>!n.startsWith('Stage')).join(' and ')+' as often as you like in a duel.</li></ul>':'')+(forms.some(f=>!f.form)?part('Evolve in the duel, or start evolved?')+evolveCompare(growth,id)+'<ul class="how"><li><b>Ascend</b> costs '+ASCENSION.cost+' Aura and needs '+ASCENSION.minSync+' Sync.</li><li>Your <b>Soul Anchor</b> is the stage your partner starts every duel in. You can change it any time outside a duel.</li></ul>':'');
 }
 const active=activeAbility(monari,id,save.partners[id],save.abilities?.[id]).id;
 if(tab!=='ability')return top+statBars(grown(p.stats,p.level),peak(id,highestStage(id)))+part('Ability in use')+abilityCard(activeAbility(monari,id,save.partners[id],save.abilities?.[id]),{ok:true,on:true,action:btn('ability','Change ability','ghost',{sign:'swap'})})+'<div class="actions">'+btn('codex-'+id,'See Codex entry','secondary',{sign:'book'})+'</div>';
 return top+part('Abilities')+'<p class="hush">Pick the one your partner fights with. Only one works at a time.</p><div class="ability-list">'+abilitiesOf(monari,id).map(a=>{const ok=abilityUnlocked(a,save.partners[id]);return abilityCard(a,{ok,on:a.id===active,note:ok?'':unlockText(a),action:ok&&a.id!==active?btn('ability-'+a.id,'Use this one','ghost'):''});}).join('')+'</div>';
}
const abilityCard=(a,{ok,on,note='',action=''})=>'<section class="ability-card'+(ok?'':' is-locked')+(on?' is-active':'')+'"><header><i>'+glyph(ok?on?'check':'special':'lock')+'</i><h3>'+escapeHTML(a.name)+'</h3>'+(on?'<span class="equipped-badge">Active</span>':note?'<small>'+escapeHTML(note)+'</small>':'')+'</header><p>'+escapeHTML(a.description)+'</p>'+action+'</section>';

// ── Codex ──
// Everyone stands in its own ready stance.
const body=key=>'/v2/assets/hd/'+key+'/art.webp';
const number=n=>'No. '+String(n).padStart(3,'0');
// A player's Codex lists every Monari there is. Whoever they haven't met yet, stage by stage,
// is a black shape without a name (viewer.js).
const openFor=(save,id)=>save?.collection.includes(id)?openStage(id,save.partners[id].level):0;
const inBook=(save,f)=>!isHidden(save,f.id,f.stage,openFor(save,f.id));
export {isHidden};
export const codexOrder=(save,state,id)=>{const lines=[...new Set(codexForms(save,state).map(entry=>entry.id))].filter(line=>!isHidden(save,line));return lines.includes(id)?lines:ids.filter(line=>!isHidden(save,line));};
export function codexCards(save,state){
 // Looking for a name, or for who was seen, never gives a hidden one away.
 const known=(state.search||'').trim()||state.filter==='observed',forms=codexForms(save,state).filter(f=>!known||inBook(save,f));
 return forms.length?forms.map(f=>{if(!inBook(save,f))return '<div class="dex-card is-shape" role="img" aria-label="Number '+f.number+', not met yet"><small>'+number(f.number)+'</small><img src="'+shape(f.key)+'" alt="" loading="lazy" draggable="false"><strong>???</strong></div>';
  const owned=save?.collection.includes(f.id),seen=save?.seen.includes(f.id),open=f.stage===1||owned&&openFor(save,f.id)>=f.stage;
  return '<button type="button" class="dex-card'+(owned&&open?' is-owned':'')+'" style="--el:'+elementColor(f.elements[0])+'" data-do="entry-'+f.key+'"><small>'+number(f.number)+'</small><img src="'+portrait(f.key)+'" alt="" loading="lazy"><strong>'+escapeHTML(f.name)+'</strong><span class="dex-marks">'+f.elements.map(elementMark).join('')+'</span>'+(owned&&open?'<em class="got" title="Partner">'+glyph('paw')+'</em>':seen&&f.stage===1?'<em class="saw" title="Seen">'+glyph('hidden')+'</em>':'')+'</button>';}).join(''):'<p class="hush">No Monari here. Try another name, element or rarity.</p>';
}
// Every stage counts as one, like in the list.
export const dexProgress=save=>{const seen=DEX.filter(f=>hasMet(save,f.id,f.stage,openFor(save,f.id))).length;return {seen,left:DEX.length-seen,all:DEX.length};};
function dexScore(save){
 const {seen,left,all}=dexProgress(save);
 return '<div class="score"><span class="score-seen"><b>'+seen+'</b>seen</span><span class="score-left"><b>'+left+'</b>left to find</span><span class="score-won"><b>'+(save?.collection.length||0)+'</b>'+(save?.collection.length===1?'partner':'partners')+'</span></div><div class="dex-bar" role="img" aria-label="'+seen+' of '+all+' Monari seen"><i style="width:'+Math.max(seen?1.5:0,seen/all*100).toFixed(1)+'%"></i><b>'+seen+' / '+all+'</b></div>';
}
// The two rows of buttons count for each other: with Rare on, every element shows how many
// Rare ones it has, and the other way round.
const rarityFilter=state=>'<div class="dex-rarities" role="group" aria-label="Show one rarity">'+TIERS.map(t=>{const n=dexCount({element:state.element,rarity:t.name}).count;return '<button type="button" style="--tier:'+t.color+'" data-do="rarity-'+t.name+'" aria-pressed="'+(state.rarity===t.name)+'"'+(n?'':' class="is-none"')+' aria-label="'+t.name+', '+n+' Monari"><b>'+n+'</b><span>'+t.name+'</span></button>';}).join('')+'</div>';
const elementFilter=state=>'<div class="dex-elements" role="group" aria-label="Show one element">'+DEX_ELEMENTS.filter(e=>e.count).map(e=>{const n=dexCount({element:e.element,rarity:state.rarity}).count;return '<button type="button" style="--el:'+elementColor(e.element)+'" data-do="element-'+e.element+'" aria-pressed="'+(state.element===e.element)+'"'+(n?'':' class="is-none"')+' aria-label="'+e.element+', '+n+' Monari">'+elementMark(e.element)+'<b>'+n+'</b></button>';}).join('')+'</div>';
const families=n=>'<b>'+n+'</b>'+(n===1?' family':' families');
function dexSummary(state){
 if(!state.element&&!state.rarity)return '';const {count,lines}=dexCount(state),e=state.element&&!state.rarity&&DEX_ELEMENTS.find(e=>e.element===state.element);
 return '<p class="dex-count">'+families(lines)+' of '+[state.rarity,state.element].filter(Boolean).join(' ')+' Monari, '+count+' with every stage counted.'+(e?' '+e.element+' is the first element of '+e.first+'.':'')+'</p>';
}
export function codexView(save,state){
 return head('Codex')+dexScore(save)+'<label class="search">'+glyph('search')+'<input type="search" id="codex-search" placeholder="Name or element" aria-label="Find a Monari" value="'+escapeHTML(state.search)+'"></label>'+'<div class="filters">'+[['all','All'],['observed','Seen'],['partners','Partners']].map(([id,label])=>'<button type="button" data-do="filter-'+id+'" aria-pressed="'+(state.filter===id)+'">'+label+'</button>').join('')+'</div>'+rarityFilter(state)+elementFilter(state)+dexSummary(state)+'<div id="codex-results" class="dex-grid">'+codexCards(save,state)+'</div>';
}
// A grown stage fights with the same training, scaled by the stage rules, so its
// numbers are the young form's numbers with those rules applied.
export const stageStats=(id,stage,base=monari[id].stats)=>sheetAt(id,stage,base);
const step=(act,label,path)=>'<button type="button" class="round dex-step" data-do="'+act+'" aria-label="'+label+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg></button>';
export const codexEntryView=(...at)=>codexPage(...at)+'</div></div>';
function codexPage(save,id,{tab='stats',stage=1,manage=true,place=null}={}){
 const m=monari[id],owned=Boolean(save?.collection.includes(id)),seen=save?.seen.includes(id),partner=owned?save.partners[id]:null,known=save?.known?.[id]||[];
 const forms=DEX.filter(entry=>entry.id===id),form=forms.find(entry=>entry.stage===stage&&inBook(save,entry))||forms[0],top=owned?openStage(id,partner.level):0;
 const line=forms.length>1?'<div class="dex-line">'+forms.map((f,n)=>(n?'<span aria-hidden="true">›</span>':'')+(f!==form&&!inBook(save,f)?'<span class="dex-stage is-unknown"><img src="'+shape(f.key)+'" alt="" draggable="false"><strong>???</strong>'+levelChip(f.level)+'</span>':'<button type="button" class="dex-stage'+(f===form?' is-on':'')+(owned&&f.stage>top?' is-locked':'')+'" data-do="stage-'+f.stage+'" aria-pressed="'+(f===form)+'"><img src="'+portrait(f.key)+'" alt=""><strong>'+escapeHTML(formName(id,f.stage)||f.name)+'</strong>'+(f.stage>1&&!(owned&&f.stage<=top)?levelChip(f.level):'')+'</button>')).join('')+'</div>':'';
 const hero='<div class="dex-hero" style="--el:'+elementColor(form.elements[0])+'"><small>'+number(form.number)+'</small>'+(place?step('entry-prev','Previous Monari','m15 5-7 7 7 7'):'')+'<img src="'+body(form.key)+'" alt="'+escapeHTML(form.name)+'">'+(place?step('entry-next','Next Monari','m9 5 7 7-7 7'):'')+'</div>';
 const facts='<div class="chips dex-facts">'+elementChips(asStage(monari,id,form.stage))+genderFacts(id)+'<span class="chip chip-rarity" style="--chip:'+tierOf(id).color+'"><i>'+glyph('crown')+'</i><b>'+rarityOf(id)+'</b></span>'+(owned?chip('paw','Partner'):seen?chip('hidden','Seen'):chip('lock','Not found yet'))+'</div>';
 const start=head(form.name)+'<div class="split"><div class="split-side">'+sayRow(form.key,form.name)+hero+line+facts+'</div><div class="split-main">'+tabs([['tab-stats','Stats','special'],['tab-abilities','Abilities','status'],['tab-moves','Moves','swords']],'tab-'+tab);
 const mine=owned&&manage?'<div class="actions">'+btn('partner-'+id,'Open your '+m.name,'secondary',{sign:'paw'})+'</div>':'';
 if(tab==='abilities'){
  const active=owned?activeAbility(monari,id,partner,save.abilities?.[id]).id:'';
  return start+'<div class="ability-list">'+abilitiesOf(monari,id).map(a=>{const ok=owned&&abilityUnlocked(a,partner);return abilityCard(a,{ok,on:a.id===active,note:ok?'':a.unlock.bond?'Bond level '+a.unlock.bond:'Level '+a.unlock.level});}).join('')+'</div>'+mine;
 }
 if(tab==='moves'){
  return start+'<div class="ability-list">'+biggestMoves(id,[form.stage],glyph)+'</div>'+'<div class="mvs">'+lessonsOf(id,known).map(t=>{const ok=owned&&knows(t,partner.level,known);return moveTile(t,'move-'+t.id,{badge:t.level>100?'':'Lv. '+t.level,locked:owned&&!ok});}).join('')+'</div>'+mine;
 }
 const rule=ruleFor(id,form.stage),home=homesOf(id).map(at=>REGIONS[at].home&&save&&!isOpen(save,REGIONS[at].home)?'A hidden place near '+REGIONS[REGIONS[at].home].name:REGIONS[at].name);
 return start+'<p class="dex-notes">'+escapeHTML(form.stage>1?stagesOf(id)[form.stage-2].summary:m.notes)+'</p>'+'<div class="stat-bars">'+statRows(peak(id,form.stage))+'</div><p class="hush">These are its stats maxed out, at level 100.'+(owned?' Yours is level '+partner.level+' right now.':'')+'</p>'+
  '<dl class="dex-table"><div><dt>'+glyph('pin')+'Found in</dt><dd>'+escapeHTML(home.join(', ')||'Not found in the wild')+'</dd></div><div><dt>'+glyph('paw')+'Family</dt><dd>'+escapeHTML([...(CRYSTAL_BEASTS.has(id)?['Crystal Beast']:[]),...m.profile.taxonomies].join(', '))+'</dd></div><div><dt>'+glyph('swords')+'Fighting style</dt><dd>'+escapeHTML(ARCHETYPE_LABEL[m.archetype]||m.className)+'</dd></div><div><dt>'+glyph('exp')+'Soul Burst</dt><dd>'+escapeHTML(m.moves[3])+'</dd></div>'+(form.stage>1?'<div><dt>'+glyph('level')+'In battle</dt><dd>+'+Math.round((rule.power-1)*100)+'% damage, −'+Math.round((1-rule.guard)*100)+'% damage taken, slower Aura</dd></div>':'')+(forms.length>1?'<div><dt>'+glyph('level')+'Evolves</dt><dd>'+forms.slice(1).map(f=>isForm(id,f.stage)?escapeHTML(stageLabel(id,f.stage))+(f.level>1?' at Lv. '+f.level:''):(inBook(save,f)?escapeHTML(f.name):'???')+' at Lv. '+f.level).join(', ')+'</dd></div>':id==='uvee'?'<div><dt>'+glyph('level')+'Astral Bloom</dt><dd>A temporary form from its Soul Burst</dd></div>':'')+'</dl>'+mine;
}
