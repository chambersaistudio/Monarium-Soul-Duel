import { ids, monari } from './data.js';
import { levelHealth, startingSync, levelXPNeeded, bondXPNeeded } from './progression.js';
import { canonicalText } from './vocabulary.js';
import { stagesOf } from './stages.js';
import { NEW_LINES } from './new-lines.js';
// From the creator's design sheets. Lines without a sheet are left unlabelled.
export const RARITY = Object.freeze({miko:'Rare',sparail:'Rare',budzap:'Rare',bloomfawn:'Common',pangnor:'Rare',duskhare:'Super Rare',chipcub:'Rare',glintcub:'Rare',prismaris:'Ultra Rare',lavyke:'Super Rare',pufflet:'Rare',nimbli:'Ultra Rare',zapolotl:'Rare',lambeau:'Rare',foamlet:'Rare',voltkit:'Rare',gemora:'Super Rare',fernix:'Rare',wispiki:'Ultra Rare',shadynt:'Super Rare',voltigra:'Super Rare','vivix-dark':'Ultra Rare','vivix-light':'Mythic',glacia:'Mythic',...Object.fromEntries(Object.entries(NEW_LINES).filter(([,line])=>line.rarity).map(([id,line])=>[id,line.rarity]))});
// The whole roster in one numbered list, every grown stage right after its young form.
export const DEX = ids.flatMap(id=>[{key:id,id,stage:1,name:monari[id].name},...stagesOf(id).map(f=>({key:f.id,id,stage:f.stage,name:f.name,art:f.art,level:f.level}))]).map((entry,n)=>({...entry,number:n+1}));
export const dexEntry = key => DEX.find(entry=>entry.key===key);
// What the list shows right now, in order. Stepping through entries follows it.
export function codexForms(save,state={}) {
  const lines=new Set(codexEntries(save,state).map(m=>m.id));
  return DEX.filter(entry=>lines.has(entry.id));
}
export function orderedPartners(save) {
  return [...(save.active && save.team.includes(save.active) ? [save.active] : []), ...save.team.filter(id=>id!==save.active), ...save.collection.filter(id=>!save.team.includes(id))];
}
export function partnerDetails(save,id) {
  if (!save.collection.includes(id)) return null;
  const m=monari[id], p=save.partners[id], max=levelHealth(m.stats.hp,p.level);
  return {id,name:m.name,level:p.level,bond:p.bondLevel,xp:p.xp,xpNeeded:levelXPNeeded(p.level),bondXP:p.bondXP,bondNeeded:bondXPNeeded(p.bondLevel),health:save.health[id],max,startingSync:startingSync(p.bondLevel),stats:{...m.stats,hp:max},ability:m.ability,lead:save.active===id,field:save.team.includes(id)};
}
export function codexEntries(save,{search='',filter='all'}={}) {
  const query=canonicalText(search).trim().toLowerCase();
  return ids.map(id=>({id,...monari[id],owned:Boolean(save?.collection.includes(id)),seen:Boolean(save?.seen.includes(id)),reported:Boolean(save?.researched.includes(id))}))
    .filter(m=>filter==='partners'?m.owned:filter==='observed'?m.seen:true)
    .filter(m=>('Monari '+m.name+' '+stagesOf(m.id).map(f=>f.name).join(' ')+' '+m.elementLabel+' '+m.profile.taxonomies.join(' ')).toLowerCase().includes(query))
    ;
}
