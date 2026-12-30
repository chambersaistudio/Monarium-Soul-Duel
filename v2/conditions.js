import {CONDITION_RULES} from './move-library.js';
import {shiftSync} from './progression.js';
import {addBoost,steadyBonus} from './abilities.js';
import {BLIND} from './blind.js';
import {stageRule} from './stages.js';
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
export const PRISON=Object.freeze({longest:1,immunity:8,word:{ice:'FROZEN',crystal:'SEALED'}});
export function initializeConditions(actor){actor.conditions={};actor.conditionImmunity={};actor.dotRemainder=0;}
export function conditionLabels(actor){return [...(actor.aloft?.left>.3?['In the air']:actor.landed>0?['Landed '+Math.ceil(actor.landed)+'s']:[]),...Object.entries(actor.conditions||{}).filter(([,s])=>s.left>0).map(([id,s])=>(s.prison==='ice'?'Frozen':s.prison?'Sealed':id==='blind'?BLIND[s.level].name:CONDITION_RULES[id].name)+' '+Math.ceil(s.left)+'s')];}
export const movementScale=(actor,sky='')=>(actor.conditions?.slow?.left>0?.78:1)*steadyBonus(actor,'speed',sky)*stageRule(actor).speed;
export const cleanse=actor=>{const had=Object.keys(actor.conditions).length>0||actor.boosts?.some(b=>b.name==='Weakened');actor.conditions={};actor.boosts=(actor.boosts||[]).filter(b=>b.name!=='Weakened');return had;};
// `firm`: the target is in the middle of a move this blow is too light to stop.
export function applyMoveEffect(actor,target,action,firm=false){
 const effect=action.technique?.effect;if(!effect||action.effectApplied)return [];
 action.effectApplied=true;const notices=[];
 if(effect.auraDrain){const n=Math.min(target.aura,clamp(effect.auraDrain,0,12));target.aura-=n;if(n>0)notices.push('−'+Math.round(n)+' AURA');}
 if(effect.syncDrain){shiftSync(target,-clamp(effect.syncDrain,0,10));notices.push('SYNC DISRUPTED');}
 if(effect.weaken&&target.hp>0){addBoost(target,{...effect.weaken},'Weakened');notices.push(effect.weaken.power?'POWER DOWN':'DEFENSE DOWN');}
 const id=effect.condition,rule=CONDITION_RULES[id];
 if(!rule||target.hp<=0||target.conditionImmunity[id]>0||target.conditions[id]?.left>0)return notices;
 if((id==='burn'||id==='poison')&&(target.conditions.burn?.left>0||target.conditions.poison?.left>0))return notices;
 if(id==='stun'&&firm)return notices;
 if(id==='stun'&&target.act?.profile?.armor&&target.act.t/target.act.duration>=target.act.profile.armorStart&&target.act.t/target.act.duration<=target.act.profile.armorEnd)return notices;
 // A prison is a stun you can see: it may hold for up to a second, and whoever
 // gets out can't be caught again for a good while.
 const duration=clamp(effect.duration??rule.duration,.05,effect.prison?PRISON.longest:rule.duration);target.conditions[id]={left:duration,...(effect.prison?{prison:effect.prison,full:duration}:{})};
 if(id==='stun')target.conditionImmunity.stun=effect.prison?PRISON.immunity:rule.immunity;
 notices.push(effect.prison?PRISON.word[effect.prison]:rule.name.toUpperCase());return notices;
}
export function tickConditions(actor,dt,active){
 for(const id of Object.keys(actor.conditionImmunity))actor.conditionImmunity[id]=Math.max(0,actor.conditionImmunity[id]-dt);
 for(const [id,status]of Object.entries(actor.conditions)){
  const elapsed=Math.min(dt,status.left),rule=CONDITION_RULES[id];
  if(active&&actor.hp>0&&rule.dps){actor.dotRemainder+=actor.max*rule.dps*elapsed;const damage=Math.floor(actor.dotRemainder);actor.dotRemainder-=damage;actor.hp=Math.max(0,actor.hp-damage);}
  status.left=Math.max(0,status.left-dt);if(status.left<=0){delete actor.conditions[id];if(id!=='stun')actor.conditionImmunity[id]=id==='blind'?BLIND.rest:2;}
 }
}
