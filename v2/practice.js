import {COMBAT} from './combat-rules.js';
// Practice settings are local to the test arena. Campaign records never use them.
export const STAT_KEYS=['hp','attack','defense','specialAttack','specialDefense','speed'];
const number=(v,f,min,max)=>Number.isFinite(Number(v))?Math.max(min,Math.min(max,Number(v))):f;
export function practiceActor(raw={}){
 const stats=Object.fromEntries(STAT_KEYS.filter(k=>Number.isFinite(Number(raw.stats?.[k]))&&Number(raw.stats[k])>0).map(k=>[k,Math.round(number(raw.stats[k],1,1,k==='hp'?9999:999))]));
 return {level:Math.round(number(raw.level,10,1,100)),bondLevel:Math.round(number(raw.bondLevel,3,1,10)),stage:Math.round(number(raw.stage,1,1,3)),aura:number(raw.aura,85,0,100),burst:number(raw.burst,38,0,100),sync:number(raw.sync,77,0,100),stats,
 ...Object.fromEntries(['infiniteAura','infiniteHP','infiniteBurst','noCooldowns','lockSync'].map(k=>[k,raw[k]===true]))};
}
export function practiceSettings(raw={}){return {player:practiceActor(raw.player),enemy:practiceActor(raw.enemy),behavior:['normal','idle','guard'].includes(raw.behavior)?raw.behavior:'normal',speed:number(raw.speed,1,.25,1.5),noConditions:raw.noConditions===true};}
export function maintainPractice(actor,settings){
 if(!settings)return;
 if(settings.infiniteAura){actor.aura=actor.auraMax??100;actor.guard=100;}
 if(settings.infiniteBurst)actor.burst=100;
 if(settings.infiniteHP)actor.hp=actor.max;
 if(settings.lockSync)actor.rhythm=settings.sync;
 if(settings.noCooldowns){actor.cooldowns=[0,0,0,0];actor.stepLock=Math.min(actor.stepLock,COMBAT.stepLand);actor.stepCount=0;actor.basicLock=0;actor.basicCount=0;}
}
export function configurePractice(actor,settings){
 actor.stats={...actor.stats,...settings.stats};
 actor.max=Math.max(30,Math.round(actor.stats.hp+(actor.level-7)*3));actor.hp=actor.max;
 actor.aura=Math.round(settings.aura/100*(actor.auraMax??100));actor.burst=settings.burst;actor.rhythm=settings.sync;
 actor.practice=settings;maintainPractice(actor,settings);
}
