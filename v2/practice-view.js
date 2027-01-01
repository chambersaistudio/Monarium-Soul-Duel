import {ids,monari,portrait} from './data.js';
import {grown,stageStats,statRows} from './rpg-views.js';
import {stagesOf} from './stages.js';
import {levelHealth} from './progression.js';
import {basicGuide} from './combos.js';
import {elementBadges} from './element-assets.js';
import {elementColor,elementMark,glyph,moveChips} from './chips.js';
import {conditionGuide,givesText} from './gives.js';
import {MOVE_TYPES,moveType,slotType,moveDemo,typeTag} from './move-type.js';
import {STAT_KEYS,practiceSettings} from './practice.js';
const labels={hp:'Base HP',attack:'Attack',defense:'Defense',specialAttack:'Special attack',specialDefense:'Special defense',speed:'Speed',level:'Level',bondLevel:'Bond level',stage:'Starts as',aura:'Starting Aura %',burst:'Starting Soul Burst',sync:'Starting Sync'};
const toggles={infiniteAura:'Infinite Aura',infiniteBurst:'Always full Soul Burst',infiniteHP:'Infinite HP',noCooldowns:'No cooldowns / basic fatigue',lockSync:'Lock Sync at starting value'};
// What can be on together: one of each group (conditions.js).
const GROUPS=[['wound','Wounds','These hurt, or make other things hurt more.'],['legs','Legs','These make it slower.'],['eyes','Eyes','These make it miss.'],['mind','Out of action','These stop it from doing anything. Afterwards it’s safe from them for a while.']];
const corner=(id,label)=>{const m=monari[id];return '<div class="versus-side" style="--element:'+m.color+'"><small>'+label+'</small><img src="'+portrait(id)+'" alt=""><strong>'+m.name+'</strong><div>'+elementBadges(m)+'</div></div>';};
// Who is fighting whom, everything your fighter can do, and nothing else.
export function matchupView(player,enemy){
 const m=monari[player],element=m.profile.elements[0],burstGives=givesText({burst:true,element:m.burst?.element||element});
 const row=(slot,name,move,type,note)=>'<li style="--el:'+elementColor(move.element)+'"><span class="mv-band">'+elementMark(move.element)+'<small>'+slot+'</small></span><div><b>'+name+'</b><span class="chips">'+moveChips(move)+'</span><small>'+note+'</small><span class="mv-how">'+moveDemo(type)+typeTag(type)+'</span></div></li>';
 return {versus:'<div class="versus">'+corner(player,'You')+'<span class="versus-mark" aria-hidden="true">VS</span>'+corner(enemy,'Opponent')+'</div>',
  legend:'<div class="type-legend">'+['rush','stand','mid','long','ground'].map(t=>'<div>'+moveDemo(t)+'<b>'+MOVE_TYPES[t].label+'</b><small>'+MOVE_TYPES[t].hint+'</small></div>').join('')+'</div>',
  conditions:GROUPS.map(([group,title,words])=>'<h4 class="condition-group">'+title+'</h4><p class="hush">'+words+'</p><ul class="condition-guide">'+conditionGuide().filter(c=>c.group===group).map(c=>'<li><i>'+glyph(c.sign)+'</i><b>'+c.name+'</b><small>'+c.means+' Lasts '+(c.time<1?'about half a second':c.time===1?'up to 1 second':'up to '+c.time+' seconds')+'.</small></li>').join('')+'</ul>').join('')+'<p class="hush">One of each group can be on at the same time: Poison and Slow, yes. Poison and Burn, no. While one is on, another from the same group can’t start. Burn and Soaked cancel each other out. A percentage on a move is how likely a clean hit is to do it, and guarding stops all of them. In sunlight, Light attacks are 10% likelier to dazzle or blind, and it lasts 1 second longer.</p>',
  moves:'<h3 class="part">'+m.name+'’s basic attacks and Soul Burst</h3><ul class="matchup-moves">'+row('Tap',m.basic.name,{element:m.basic.element||element,category:m.basic.category||'Physical'},slotType(m,'strike'),basicGuide(player))+row('Hold',m.moves[1],{element,category:'Physical'},slotType(m,'heavy'),'Hold Basic, then let go.')+row('★',m.moves[3],{element:m.burst?.element||element,category:m.burstCategory,burst:true},slotType(m,'signature'),'Soul Burst. Ready when the Soul meter is full.'+(burstGives?' <b class="gives">'+burstGives+'.</b>':''))+'</ul>'};
}
// What this fighter is worth at any level. Every stat grows with a level
// (progression.js, YOUNG and shareAt).
export const LEVEL_CAP=100;
export const statsAtLevel=(id,level,stage=1)=>{const s=stageStats(id,stage);return grown({...s,hp:levelHealth(s.hp,level)},level);};
const levelRows=(id,level,stage)=>statRows(statsAtLevel(id,level,stage),statsAtLevel(id,LEVEL_CAP,stage));
const inDuel=(id,level,stage)=>{const s=statsAtLevel(id,level,stage);return 'In a duel: '+s.hp+' HP and '+s.aura+' Aura.';};
export function levelStats(id,level,stage=1){
 const forms=stagesOf(id).filter(s=>s.art),faces=forms.length?'<div class="stat-forms" role="group" aria-label="Stage">'+[{id,name:monari[id].name,stage:1},...forms].map(f=>'<button type="button" data-stat-stage="'+f.stage+'" aria-pressed="'+(f.stage===stage)+'"><img src="'+portrait(f.id)+'" alt=""><span>'+f.name+'</span></button>').join('')+'</div>':'';
 return '<section class="level-stats" data-stats="'+id+'" data-stage="'+stage+'"><h3 class="part">Stats</h3>'+faces+'<label class="level-slide"><span>Level <output>'+level+'</output></span><input type="range" min="1" max="'+LEVEL_CAP+'" step="1" value="'+level+'" aria-label="Level"></label><div class="stat-head" aria-hidden="true"><span>Now</span><span>Max</span></div><div class="stat-bars">'+levelRows(id,level,stage)+'</div><p class="hush"><span class="in-duel">'+inDuel(id,level,stage)+'</span> The faded part of a bar is where this Monari gets to at level '+LEVEL_CAP+'. Every stat grows with each level.</p></section>';
}
// The slider moves the bars at once, and it is the level your fighter brings to the duel.
export function mountLevelStats(host,onLevel){
 const box=host.querySelector('.level-stats');if(!box)return;const id=box.dataset.stats,slide=box.querySelector('input'),paint=()=>{box.querySelector('output').textContent=slide.value;slide.style.setProperty('--at',(slide.value-1)/(LEVEL_CAP-1)*100+'%');box.querySelector('.in-duel').textContent=inDuel(id,Number(slide.value),Number(box.dataset.stage));box.querySelector('.stat-bars').innerHTML=levelRows(id,Number(slide.value),Number(box.dataset.stage));};
 slide.addEventListener('input',()=>{paint();const field=host.querySelector('[data-practice="player.level"]');if(field)field.value=slide.value;});slide.addEventListener('change',()=>onLevel?.());
 host.querySelector('[data-practice="player.level"]')?.addEventListener('input',e=>{const n=Math.round(Number(e.target.value));if(n>=1&&n<=LEVEL_CAP){slide.value=n;paint();}});
 for(const face of box.querySelectorAll('[data-stat-stage]'))face.addEventListener('click',()=>{box.dataset.stage=face.dataset.statStage;for(const f of box.querySelectorAll('[data-stat-stage]'))f.setAttribute('aria-pressed',String(f===face));paint();});
 paint();
}
export function practiceView(player,enemy,raw){
 const settings=practiceSettings(raw);
 const numeric=(side,key,value,max,min=0,defaultStat=null)=>'<label>'+labels[key.split('.').at(-1)]+'<input data-practice="'+side+'.'+key+'" type="number" data-default-stat="'+(defaultStat??'')+'" min="'+min+'" max="'+max+'" step="1" value="'+value+'" required></label>';
 return '<details class="practice-options"><summary>Training options</summary><p>Change levels, stats and how your opponent acts. Nothing here changes your real team.</p>'+['player','enemy'].map(side=>{const id=side==='player'?player:enemy,s=settings[side];return '<details class="practice-actor" open><summary>'+ (side==='player'?'Your fighter':'Opponent')+' · '+monari[id].name+'</summary><div class="practice-numbers">'+numeric(side,'level',s.level,100,1)+numeric(side,'bondLevel',s.bondLevel,10,1)+(side==='enemy'&&stagesOf(id).some(f=>f.art)?'<label>'+labels.stage+'<select data-practice="enemy.stage">'+[{id,name:monari[id].name,stage:1},...stagesOf(id).filter(f=>f.art)].map(f=>'<option value="'+f.stage+'"'+(f.stage===s.stage?' selected':'')+'>'+f.name+'</option>').join('')+'</select></label>':'')+numeric(side,'aura',s.aura,100)+numeric(side,'burst',s.burst,100)+numeric(side,'sync',s.sync,100)+'</div><details><summary>Individual stats</summary><p class="hush">These are the numbers the duel itself works with, not the ones out of 200.</p><div class="practice-numbers">'+STAT_KEYS.map(key=>numeric(side,'stats.'+key,s.stats[key]??monari[id].stats[key],key==='hp'?9999:999,1,monari[id].stats[key])).join('')+'</div></details><div class="practice-toggles">'+Object.entries(toggles).map(([key,label])=>'<label><input type="checkbox" data-practice="'+side+'.'+key+'"'+(s[key]?' checked':'')+'>'+label+'</label>').join('')+'</div></details>';}).join('')+'<div class="practice-numbers"><label>Opponent behavior<select data-practice="behavior">'+[['normal','Fight normally'],['idle','Stand idle'],['guard','Guard repeatedly']].map(([value,label])=>'<option value="'+value+'"'+(settings.behavior===value?' selected':'')+'>'+label+'</option>').join('')+'</select></label><label>Battle speed<select data-practice="speed">'+[.25,.5,.75,1,1.5].map(v=>'<option value="'+v+'"'+(settings.speed===v?' selected':'')+'>'+v+'×</option>').join('')+'</select></label></div><label class="practice-check"><input type="checkbox" data-practice="noConditions"'+(settings.noConditions?' checked':'')+'>Disable status conditions</label><button type="button" class="secondary" data-do="reset">Reset options</button></details>';
}
export function readPracticeView(host){
 const result={player:{stats:{}},enemy:{stats:{}}};
 for(const input of host.querySelectorAll('[data-practice]')){const path=input.dataset.practice.split('.');if(path[1]==='stats'&&Number(input.value)===Number(input.dataset.defaultStat))continue;let target=result;for(const part of path.slice(0,-1))target=target[part]??={};target[path.at(-1)]=input.type==='checkbox'?input.checked:input.tagName==='SELECT'&&path[0]==='behavior'?input.value:Number(input.value);}
 return practiceSettings(result);
}
