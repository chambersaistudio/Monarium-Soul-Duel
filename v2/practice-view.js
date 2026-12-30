import {monari,portrait} from './data.js';
import {basicGuide} from './combos.js';
import {elementBadges} from './element-assets.js';
import {elementColor,elementMark,moveChips} from './chips.js';
import {MOVE_TYPES,moveType,slotType,moveDemo,typeTag} from './move-type.js';
import {STAT_KEYS,practiceSettings} from './practice.js';
const labels={hp:'Base HP',attack:'Attack',defense:'Defense',specialAttack:'Special attack',specialDefense:'Special defense',speed:'Speed',level:'Level',bondLevel:'Bond level',aura:'Starting Aura %',burst:'Starting Soul Burst',sync:'Starting Sync'};
const toggles={infiniteAura:'Infinite Aura',infiniteBurst:'Always full Soul Burst',infiniteHP:'Infinite HP',noCooldowns:'No cooldowns / basic fatigue',lockSync:'Lock Sync at starting value'};
const corner=(id,label)=>{const m=monari[id];return '<div class="versus-side" style="--element:'+m.color+'"><small>'+label+'</small><img src="'+portrait(id)+'" alt=""><strong>'+m.name+'</strong><div>'+elementBadges(m)+'</div></div>';};
// Who is fighting whom, everything your fighter can do, and nothing else.
export function matchupView(player,enemy,techniques=monari[player].techniques){
 const m=monari[player],element=m.profile.elements[0];
 const row=(slot,name,move,type,note)=>'<li style="--el:'+elementColor(move.element)+'"><span class="mv-band">'+elementMark(move.element)+'<small>'+slot+'</small></span><div><b>'+name+'</b><span class="chips">'+moveChips(move)+'</span><small>'+note+'</small><span class="mv-how">'+moveDemo(type)+typeTag(type)+'</span></div></li>';
 return {versus:'<div class="versus">'+corner(player,'You')+'<span class="versus-mark" aria-hidden="true">VS</span>'+corner(enemy,'Opponent')+'</div>',
  legend:'<div class="type-legend">'+['rush','stand','mid','long','ground'].map(t=>'<div>'+moveDemo(t)+'<b>'+MOVE_TYPES[t].label+'</b><small>'+MOVE_TYPES[t].hint+'</small></div>').join('')+'</div>',
  moves:'<h3 class="part">'+m.name+'’s moves</h3><ul class="matchup-moves">'+row('Tap',m.basic.name,{element:m.basic.element||element,category:m.basic.category||'Physical'},slotType(m,'strike'),basicGuide(player))+row('Hold',m.moves[1],{element,category:'Physical'},slotType(m,'heavy'),'Hold Basic, then let go.')+techniques.map((t,i)=>row(i+1,t.name,t,moveType(m,t),t.summary)).join('')+row('★',m.moves[3],{element:m.burst?.element||element,category:m.burstCategory},slotType(m,'signature'),'Soul Burst. Ready when the Soul meter is full.')+'</ul>'};
}
export function practiceView(player,enemy,raw){
 const settings=practiceSettings(raw);
 const numeric=(side,key,value,max,min=0,defaultStat=null)=>'<label>'+labels[key.split('.').at(-1)]+'<input data-practice="'+side+'.'+key+'" type="number" data-default-stat="'+(defaultStat??'')+'" min="'+min+'" max="'+max+'" step="1" value="'+value+'" required></label>';
 return '<details class="practice-options"><summary>Training options</summary><p>Change levels, stats and how your opponent acts. Nothing here changes your real team.</p>'+['player','enemy'].map(side=>{const id=side==='player'?player:enemy,s=settings[side];return '<details class="practice-actor" open><summary>'+ (side==='player'?'Your fighter':'Opponent')+' · '+monari[id].name+'</summary><div class="practice-numbers">'+numeric(side,'level',s.level,100,1)+numeric(side,'bondLevel',s.bondLevel,10,1)+numeric(side,'aura',s.aura,100)+numeric(side,'burst',s.burst,100)+numeric(side,'sync',s.sync,100)+'</div><details><summary>Individual stats</summary><div class="practice-numbers">'+STAT_KEYS.map(key=>numeric(side,'stats.'+key,s.stats[key]??monari[id].stats[key],key==='hp'?9999:999,1,monari[id].stats[key])).join('')+'</div></details><div class="practice-toggles">'+Object.entries(toggles).map(([key,label])=>'<label><input type="checkbox" data-practice="'+side+'.'+key+'"'+(s[key]?' checked':'')+'>'+label+'</label>').join('')+'</div></details>';}).join('')+'<div class="practice-numbers"><label>Opponent behavior<select data-practice="behavior">'+[['normal','Fight normally'],['idle','Stand idle'],['guard','Guard repeatedly']].map(([value,label])=>'<option value="'+value+'"'+(settings.behavior===value?' selected':'')+'>'+label+'</option>').join('')+'</select></label><label>Battle speed<select data-practice="speed">'+[.25,.5,.75,1,1.5].map(v=>'<option value="'+v+'"'+(settings.speed===v?' selected':'')+'>'+v+'×</option>').join('')+'</select></label></div><label class="practice-check"><input type="checkbox" data-practice="noConditions"'+(settings.noConditions?' checked':'')+'>Disable status conditions</label><button type="button" class="secondary" data-do="reset">Reset options</button></details>';
}
export function readPracticeView(host){
 const result={player:{stats:{}},enemy:{stats:{}}};
 for(const input of host.querySelectorAll('[data-practice]')){const path=input.dataset.practice.split('.');if(path[1]==='stats'&&Number(input.value)===Number(input.dataset.defaultStat))continue;let target=result;for(const part of path.slice(0,-1))target=target[part]??={};target[path.at(-1)]=input.type==='checkbox'?input.checked:input.tagName==='SELECT'&&path[0]==='behavior'?input.value:Number(input.value);}
 return practiceSettings(result);
}
