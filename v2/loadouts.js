import { learnsetFor } from '../src/data/codex/sharedBattleCatalog.ts';
import {compatibleLibrary} from './move-library.js';
import { monari } from './data.js';
import {speciesTechniques} from './signature-techniques.js';
import {MASTERY_MOVES} from './mastery-moves.js';
import {coverageFor} from './coverage.js';
import {spreadLevels} from './learnsets.js';
import {moveType} from './move-type.js';
import {moveWords} from './words.js';
import {ultimateFor} from './ultimates.js';

// Only register moves with a supported battle presentation and contact model.
// Unproduced energy-blade/signature choreography remains a Codex record.
const runtime = {
  'pulse-drive': {summary:'A short, heavy shove with the whole body.',clip:'heavy', icon:'bolt', cooldown:3.5, kind:'melee', profile:{armor:0}},
  'pulse-paw': {summary:'Three quick paw strikes that share their power.',clip:'strike', icon:'paw', cooldown:3.2, palms:3, duration:1.25, kind:'melee'},
  'gloom-pulse': {summary:'A round pulse of shadow, pushed out from the chest.',clip:'cast', icon:'burst', cooldown:4, kind:'projectile'},
  'gale-shear': {summary:'A thin, fast blade of wind.',clip:'cast', icon:'step', cooldown:4, kind:'projectile'},
  'spark-knuckle': {summary:'One hard strike with lightning packed behind it.',clip:'strike', icon:'bolt', cooldown:4, kind:'melee'},
  'prism-bolt': {summary:'A beam of light bent through a prism.',clip:'cast', icon:'burst', cooldown:5, kind:'projectile'},
};
const libraries=new Map();
// The whole learnset, in the order it is learned.
export function moveLibrary(id) {
  if(!libraries.has(id))libraries.set(id,buildLibrary(id));
  return libraries.get(id).slice();
}
function buildLibrary(id) {
  const m = monari[id], native = [...m.techniques,...(m.reserve||[])].map(t => ({...t, available:true}));
  const authored=speciesTechniques(id,native).map(t=>({...t,cost:t.variantOf?t.cost:Math.ceil(t.cost*(m.ability.modifiers.auraCost??1))}));
  // A renamed native keeps its saved ID; the Codex entry with that ID is the same move.
  const authoredIds=new Set([...authored,...native].map(t=>t.id));
  const names = new Set(native.map(t => t.name));
  const shared = learnsetFor(m.profile).filter(t => !names.has(t.name)&&!authoredIds.has(t.id)).map(t => {
    const presentation = runtime[t.id];
    // Uvee's physical motion is a shielded glide, not a paw combination.
    const available = Boolean(presentation) && !(id === 'uvee' && t.id === 'pulse-paw');
    return {...t, ...presentation, fromCatalog:true, cost:Math.ceil(t.auraCost * (m.ability.modifiers.auraCost ?? 1)), available};
  });
  const ids=new Set([...native,...shared,...authored].map(t=>t.id));
  const coverage=coverageFor(id).filter(t=>!ids.has(t.id)&&!names.has(t.name)).map(t=>({...t,cost:Math.ceil(t.cost*(m.ability.modifiers.auraCost??1))}));for(const t of coverage)ids.add(t.id);
  const library=compatibleLibrary(m.profile).filter(t=>!ids.has(t.id)&&!names.has(t.name)).map(t=>({...t,...(id==='miko'&&t.motion==='palm'?{name:t.name.replace('Palm','Fist'),summary:t.summary.replace('palm strike','fist')}:{}),animationClip:'move-'+t.motion,cost:Math.ceil(t.cost*(m.ability.modifiers.auraCost??1))}));
  const mastery=(MASTERY_MOVES[id]||[]).map(t=>({...t,cost:Math.ceil(t.cost*(m.ability.modifiers.auraCost??1))}));
  const last=ultimateFor(id,m.profile.elements),ultimate=last?[{...last,cost:Math.ceil(last.cost*(m.ability.modifiers.auraCost??1))}]:[];
  return spreadLevels([...ultimate,...native, ...shared, ...library,...authored,...mastery,...coverage].map(t=>({...t,summary:moveWords(t.name,t.summary)})),m.techniques.map(t=>t.id)).sort((a,b) => a.level-b.level || a.name.localeCompare(b.name));
}
// What the lists show: moves it learns by level, and any extra one it already knows.
export const lessonsOf=(id,known=[])=>moveLibrary(id).filter(t=>t.available&&(t.level<=100||known.includes(t.id)));
export const defaultLoadout = id => monari[id].techniques.map(t => t.id);
// A move is learned by level. Moves a partner already knew before the levels
// were spread out stay known (campaign.js keeps them in save.known).
export const knows=(technique,level,known=[])=>technique.available&&(technique.level<=level||known.includes(technique.id));
export function normalizeLoadout(id, value, level, known=[]) {
  const defaults = defaultLoadout(id), library = moveLibrary(id);
  if (!Array.isArray(value) || value.length !== 4 || new Set(value).size !== 4) return defaults;
  // One move a Monari can no longer use must not wipe the other three choices.
  const usable = key => library.some(t => t.id === key && (knows(t,level,known) || (t.available && defaults.includes(key))));
  const kept = value.filter(usable), spare = defaults.filter(key => !kept.includes(key));
  return value.map(key => usable(key) ? key : spare.shift());
}
export function equippedTechniques(id, loadout, level, known=[]) {
  const library = moveLibrary(id);
  return normalizeLoadout(id,loadout,level,known).map(key => {
    const t=library.find(t => t.id === key);
    return known.includes(key)&&t.level>level?{...t,level}:t;
  });
}
export function equipTechnique(save,id,slot,key) {
  if (!save.collection.includes(id) || !Number.isInteger(slot) || slot < 0 || slot > 3) return 'Choose a Monari and a move slot.';
  const level = save.partners[id].level, known = save.known?.[id]||[], technique = moveLibrary(id).find(t => t.id === key);
  if (!technique?.available) return 'This move isn’t ready for battle yet.';
  if (!knows(technique,level,known)) return technique.level>100?'This Monari can’t learn that move.':technique.name+' is learned at level '+technique.level+'.';
  const next = normalizeLoadout(id,save.loadouts?.[id],level,known), previous = next.indexOf(key);
  if (previous >= 0) [next[slot],next[previous]] = [next[previous],next[slot]];
  else next[slot] = key;
  (save.loadouts ||= {})[id] = next;
  return '';
}
// What an opponent brings. Young ones use their natives; from level 14 they
// also use what they have learned since, keeping one of each kind of reach so a
// fight never becomes four blasts in a row.
export function opponentLoadout(id, level, stage = 1) {
  if (level < 14) return defaultLoadout(id);
  const own = t => t.shared || t.fromCatalog ? 0 : 1, m = monari[id], learned = moveLibrary(id).filter(t => knows(t, level) && !t.variantOf && (t.needs || 1) <= stage).sort((a, b) => (own(b) - own(a)) || b.level - a.level || a.id.localeCompare(b.id));
  const picked = [], add = t => { if (t && picked.length < 4 && !picked.includes(t.id)) picked.push(t.id); };
  for (const types of [['rush'], ['long', 'mid', 'ground'], ['stand', 'heal']]) add(learned.find(t => types.includes(moveType(m, t)) && !picked.includes(t.id)));
  learned.filter(t => t.power > 0).forEach(add); defaultLoadout(id).map(key => learned.find(t => t.id === key)).forEach(add);
  return picked;
}
