// Adjustable First Rift balance, not a canonical evolution threshold.
// The creator's example places these manifested swords at level 17, late
// before evolution. No evolution stage or evolution level is implied here.
export const SWORD_UNLOCK_LEVEL=17;
const sword={category:'Physical',level:SWORD_UNLOCK_LEVEL,power:32,cost:32,
 cooldown:6.5,accuracy:1,clip:'heavy',kind:'melee',icon:'swords',motion:'sword',
 animationClip:'move-sword',duration:1.05,artScale:1.875,
 profile:{range:'Mid',reach:.23,travel:.55,armor:0},available:true,
 summary:'A savage pair of full-body aura-sword cleaves. Total power is split between both contacts.'};
export const SPECIES_TECHNIQUES={
 miko:[{...sword,id:'lumen-edge',name:'Light Sword',element:'Light',contacts:[.25,.625]},
  {id:'miko-opening-combo',name:'Quickstep Combination',element:'Neutral',category:'Physical',level:3,power:22,cost:22,cooldown:4,accuracy:.96,clip:'strike',kind:'melee',icon:'paw',motion:'combo',animationClip:'move-combo',duration:.9,contacts:[.25,.5,.75],available:true,summary:'Two quick punches into a snapping kick. Total power is shared across three contacts.'}],
 droplet:[{id:'droplet-opening-combo',name:'Tidal Fists',element:'Water',category:'Physical',level:3,power:22,cost:22,cooldown:4,accuracy:.96,clip:'strike',kind:'melee',icon:'paw',motion:'combo',animationClip:'move-combo',duration:.85,contacts:[.25,.5,.75],available:true,summary:'A quick close-range punching combination. Total power is shared across three contacts.'}],
 umbrelette:[
  {id:'umbrelet-claw-combo',name:'Savage Claw Combination',element:'Dark',category:'Physical',level:3,power:22,cost:22,cooldown:4,accuracy:.96,clip:'strike',kind:'melee',icon:'paw',motion:'claws',animationClip:'move-claw-combo',duration:.9,contacts:[.25,.625],artScale:1.75,available:true,summary:'Two savage crossing claw strikes. Total power is shared across both contacts.'},
  {...sword,id:'dark-blade',name:'Dark Sword',element:'Dark',contacts:[.25,.625]},
  {id:'umbrelet-six-tentacles',name:'Six Tentacles',element:'Dark',category:'Physical',
   level:1,power:28,cost:28,cooldown:6,accuracy:1,clip:'heavy',kind:'melee',
   icon:'burst',motion:'tentacles',animationClip:'move-tentacles',duration:1.2,
   contacts:[.5],artScale:1.75,profile:{range:'Mid',reach:.35,travel:.3,armor:0},available:true,
   summary:'Six dark tentacles lash forward together for one mid-range physical hit.'},
  {id:'umbrelet-coil-guard',name:'Eclipse Coil',element:'Dark',category:'Status',
   level:5,power:0,cost:24,cooldown:8,accuracy:1,clip:'guard',kind:'defense',
   icon:'shield',motion:'ward',animationClip:'move-coil-guard',duration:1.2,
   artScale:1.75,specialGuard:{multiplier:.5,start:.25,end:.875},available:true,
   summary:'Coil six tentacles around yourself for 1.2 seconds. While fully coiled, blocked Special hits deal half their usual guard damage. Physical hits and Aura pressure follow ordinary guard rules.'},
 ],
};
// Optional presentations of approved native moves keep their original combat
// balance and leave every existing loadout and animation intact.
const variants={sproutodon:[['root-pulse','heavy'],['seed-shot','cast']],duskhare:[['duskhare-0','strike'],['duskhare-3','heavy'],['duskhare-1','cast']]};
export const speciesTechniques=(id,native=[])=>[
 ...(SPECIES_TECHNIQUES[id]||[]).map(t=>({...t})),
 ...(variants[id]||[]).flatMap(([key,clip])=>{
  const base=native.find(t=>t.id===key);
  return base?[{...base,id:key+'-variant',name:base.name+' · Variant',variantOf:key,animationClip:'move-reviewed-'+clip,available:true}]:[];
 }),
];
