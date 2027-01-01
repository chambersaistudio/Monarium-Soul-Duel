import {CONDITION_RULES,conditionOf} from './gives.js';
import {shiftSync} from './progression.js';
import {addBoost,steadyBonus} from './abilities.js';
import {BLIND} from './blind.js';
import {stageRule} from './stages.js';
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
export const PRISON=Object.freeze({longest:1,immunity:8,word:{ice:'FROZEN',crystal:'SEALED'}});
export function initializeConditions(actor){actor.conditions={};actor.conditionImmunity={};actor.dotRemainder=0;}
export function conditionLabels(actor){return [...(actor.aloft?.left>.3?[actor.aloft.left===Infinity?'Flying':'Flying '+Math.ceil(actor.aloft.left)+'s']:actor.landed>0?['Landed '+Math.ceil(actor.landed)+'s']:[]),...Object.entries(actor.conditions||{}).filter(([,s])=>s.left>0).map(([id,s])=>(s.prison==='ice'?'Frozen':s.prison?'Sealed':id==='blind'?BLIND[s.level].name:CONDITION_RULES[id].name)+' '+Math.ceil(s.left)+'s')];}
const on=(actor,id)=>actor.conditions?.[id]?.left>0;
// Nothing it presses does anything: stunned, stuck in ice or crystal, or fast asleep.
export const helpless=actor=>on(actor,'stun')||on(actor,'sleep');
// Locked in (Malakuro's Phantom Cage): no attack, no step, no switch. Only the guard is left.
export const caged=actor=>on(actor,'cage');
export const helplessFor=actor=>Math.max(actor.conditions?.stun?.left||0,actor.conditions?.sleep?.left||0);
// What its conditions do to it.
export const wadingScale=actor=>on(actor,'slow')?CONDITION_RULES.slow.speed:on(actor,'soaked')?CONDITION_RULES.soaked.speed:1;
export const movementScale=(actor,sky='')=>wadingScale(actor)*steadyBonus(actor,'speed',sky)*stageRule(actor).speed;
export const healShare=actor=>on(actor,'poison')?CONDITION_RULES.poison.healing:1;
export const easyToCrit=actor=>on(actor,'cut')?CONDITION_RULES.cut.critical:0;
export const soreness=(actor,element)=>Object.keys(actor.conditions||{}).reduce((n,id)=>on(actor,id)?n*(CONDITION_RULES[id]?.taken??1)*(CONDITION_RULES[id]?.weak?.[element]??1):n,1);
export const wakeUp=actor=>{if(!on(actor,'sleep'))return false;delete actor.conditions.sleep;return true;};
export const cleanse=actor=>{const had=Object.keys(actor.conditions).length>0||actor.boosts?.some(b=>b.name==='Weakened');actor.conditions={};actor.boosts=(actor.boosts||[]).filter(b=>b.name!=='Weakened');return had;};
const WORDS={burn:'BURNED',poison:'POISONED',cut:'CUT!',slow:'SLOWED',soaked:'SOAKED',stun:'STUNNED',sleep:'ASLEEP',cage:'CAGED!'};
// Could this condition start on somebody right now? One of each group (gives.js).
export const canCatch=(target,id)=>{const rule=CONDITION_RULES[id];return Boolean(rule)&&target.hp>0&&!(target.conditionImmunity?.[id]>0)&&!Object.keys(target.conditions||{}).some(k=>on(target,k)&&CONDITION_RULES[k]?.group===rule.group);};
function catchIt(target,id,effect,firm){
 const rule=CONDITION_RULES[id];if(!rule||target.hp<=0)return '';
 // Fire and water cancel out.
 if(id==='burn'&&on(target,'soaked')){delete target.conditions.soaked;return 'DRIED OFF';}
 if(id==='soaked'&&on(target,'burn')){delete target.conditions.burn;target.conditionImmunity.burn=rule.rest;return 'FIRE OUT';}
 if(!canCatch(target,id))return '';
 if(rule.group==='mind'){const act=target.act,t=act?act.t/act.duration:0;if(firm||act?.profile?.armor&&t>=act.profile.armorStart&&t<=act.profile.armorEnd)return '';}
 // A prison is a stun you can see: it may hold for up to a second, and whoever
 // gets out can't be caught again for a good while.
 const duration=clamp(effect.duration??rule.duration,.05,effect.prison?PRISON.longest:rule.duration);target.conditions[id]={left:duration,full:duration,...(effect.prison?{prison:effect.prison}:{})};
 if(rule.group==='mind')target.conditionImmunity[id]=(effect.prison?PRISON.immunity:rule.immunity)+(id==='sleep'?duration:0);
 return effect.prison?PRISON.word[effect.prison]:WORDS[id];
}
// `firm`: the target is in the middle of a move this blow is too light to stop.
export function applyMoveEffect(actor,target,action,firm=false){
 const effect=action.technique?.effect;if(!effect||action.effectApplied)return [];
 action.effectApplied=true;const notices=[];
 if(effect.auraDrain){const n=Math.min(target.aura,clamp(effect.auraDrain,0,12));target.aura-=n;if(n>0)notices.push('−'+Math.round(n)+' AURA');}
 if(effect.syncDrain){shiftSync(target,-clamp(effect.syncDrain,0,10));notices.push('SYNC DISRUPTED');}
 if(effect.weaken&&target.hp>0){addBoost(target,{...effect.weaken},'Weakened');notices.push(effect.weaken.power?'POWER DOWN':'DEFENSE DOWN');}
 for(const [id,row]of [[conditionOf(action.technique),effect],[effect.then?.condition,effect.then]]){const word=id&&catchIt(target,id,row,firm);if(word)notices.push(word);}
 return notices;
}
export function tickConditions(actor,dt,active){
 for(const id of Object.keys(actor.conditionImmunity))actor.conditionImmunity[id]=Math.max(0,actor.conditionImmunity[id]-dt);
 for(const [id,status]of Object.entries(actor.conditions)){
  const elapsed=Math.min(dt,status.left),rule=CONDITION_RULES[id];
  if(active&&actor.hp>0&&rule.dps){actor.dotRemainder+=actor.max*rule.dps*elapsed;const damage=Math.floor(actor.dotRemainder);actor.dotRemainder-=damage;actor.hp=Math.max(0,actor.hp-damage);}
  status.left=Math.max(0,status.left-dt);if(status.left<=0){delete actor.conditions[id];if(rule.group!=='mind')actor.conditionImmunity[id]=id==='blind'?BLIND.rest:rule.rest;}
 }
}
