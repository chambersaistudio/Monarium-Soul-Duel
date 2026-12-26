import { learnsetFor } from '../src/data/codex/sharedBattleCatalog.ts';
import {compatibleLibrary} from './move-library.js';
import { monari } from './data.js';
import {speciesTechniques} from './signature-techniques.js';

// Only register moves with a supported battle presentation and contact model.
// Unproduced energy-blade/signature choreography remains a Codex record.
const runtime = {
  'pulse-drive': {clip:'heavy', icon:'bolt', cooldown:3.5, kind:'melee', profile:{armor:0}},
  'pulse-paw': {clip:'strike', icon:'paw', cooldown:3.2, palms:3, duration:1.25, kind:'melee'},
  'gloom-pulse': {clip:'cast', icon:'burst', cooldown:4, kind:'projectile'},
  'gale-shear': {clip:'cast', icon:'step', cooldown:4, kind:'projectile'},
  'spark-knuckle': {clip:'strike', icon:'bolt', cooldown:4, kind:'melee'},
  'prism-bolt': {clip:'cast', icon:'burst', cooldown:5, kind:'projectile'},
};
export function moveLibrary(id) {
  const m = monari[id], native = [...m.techniques,...(m.reserve||[])].map(t => ({...t, available:true}));
  const authored=speciesTechniques(id,native).map(t=>({...t,cost:t.variantOf?t.cost:Math.ceil(t.cost*(m.ability.modifiers.auraCost??1))}));
  // A renamed native keeps its saved ID; the Codex entry with that ID is the same move.
  const authoredIds=new Set([...authored,...native].map(t=>t.id));
  const names = new Set(native.map(t => t.name));
  const shared = learnsetFor(m.profile).filter(t => !names.has(t.name)&&!authoredIds.has(t.id)).map(t => {
    const presentation = runtime[t.id];
    // Uvee's physical motion is a shielded glide, not a paw combination.
    const available = Boolean(presentation) && !(id === 'uvee' && t.id === 'pulse-paw');
    return {...t, ...presentation, cost:Math.ceil(t.auraCost * (m.ability.modifiers.auraCost ?? 1)), available};
  });
  const ids=new Set([...native,...shared,...authored].map(t=>t.id));
  const library=compatibleLibrary(m.profile).filter(t=>!ids.has(t.id)&&!names.has(t.name)).map(t=>({...t,animationClip:'move-'+t.motion,cost:Math.ceil(t.cost*(m.ability.modifiers.auraCost??1))}));
  return [...native, ...shared, ...library,...authored].sort((a,b) => a.level-b.level || a.name.localeCompare(b.name));
}
export const defaultLoadout = id => monari[id].techniques.map(t => t.id);
export function normalizeLoadout(id, value, level) {
  const defaults = defaultLoadout(id), library = moveLibrary(id);
  if (!Array.isArray(value) || value.length !== 4 || new Set(value).size !== 4) return defaults;
  // One move a Monari can no longer use must not wipe the other three choices.
  const usable = key => library.some(t => t.id === key && t.available && (t.level <= level || defaults.includes(key)));
  const kept = value.filter(usable), spare = defaults.filter(key => !kept.includes(key));
  return value.map(key => usable(key) ? key : spare.shift());
}
export function equippedTechniques(id, loadout, level) {
  const library = moveLibrary(id);
  return normalizeLoadout(id,loadout,level).map(key => library.find(t => t.id === key));
}
export function equipTechnique(save,id,slot,key) {
  if (!save.collection.includes(id) || !Number.isInteger(slot) || slot < 0 || slot > 3) return 'Choose a field partner and a technique slot.';
  const level = save.partners[id].level, technique = moveLibrary(id).find(t => t.id === key);
  if (!technique?.available) return 'This technique is not available for battle yet.';
  if (technique.level > level) return 'This technique is learned at level '+technique.level+'.';
  const next = normalizeLoadout(id,save.loadouts?.[id],level), previous = next.indexOf(key);
  if (previous >= 0) [next[slot],next[previous]] = [next[previous],next[slot]];
  else next[slot] = key;
  (save.loadouts ||= {})[id] = next;
  return '';
}
