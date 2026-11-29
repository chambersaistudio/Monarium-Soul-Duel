import { ids, monari } from './data.js';
import { levelHealth, startingSync, levelXPNeeded, bondXPNeeded } from './progression.js';
import { canonicalText } from './vocabulary.js';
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
    .filter(m=>('Monari '+m.name+' '+m.elementLabel+' '+m.profile.taxonomies.join(' ')).toLowerCase().includes(query))
    .sort((a,b)=>a.name.localeCompare(b.name));
}
