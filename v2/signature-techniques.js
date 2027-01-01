// Adjustable First Rift balance, not a canonical evolution threshold.
// The creator's example places these manifested swords at level 17, late
// before evolution. No evolution stage or evolution level is implied here.
export const SWORD_UNLOCK_LEVEL=17;
// Drawn from the creator's own sword sheet (tools/hd-art/battle-poses/refs).
const sword={category:'Physical',level:SWORD_UNLOCK_LEVEL,power:32,cost:32,
 cooldown:6.5,accuracy:1,clip:'heavy',kind:'melee',icon:'swords',motion:'sword',
 animationClip:'move-sword',duration:1.25,
 profile:{range:'Mid',reach:.29,travel:.55,armor:0},available:true,
 summary:'A savage pair of full-body aura-sword cleaves. Total power is split between both contacts.'};
export const SPECIES_TECHNIQUES={
 miko:[{...sword,id:'lumen-edge',name:'Light Sword',element:'Light',contacts:[.32,.62],summary:'Runs in with the light sword: one clean flat cut, then a leaping downward cut. Total power is split between both.'},
  {id:'lumen-slash',name:'Lumen Slash',element:'Light',category:'Special',level:10,power:26,cost:28,cooldown:5.5,accuracy:1,clip:'cast',kind:'projectile',icon:'swords',motion:'slash',animationClip:'move-sword',duration:1.05,shots:[.42],projectileSpeed:1.15,profile:{range:'Long',travel:0},available:true,summary:'Draws the light sword and cuts the air. The edge flies off the blade as a crescent of light.'},
  {id:'miko-opening-combo',name:'Quickstep Combination',element:'Neutral',category:'Physical',level:3,power:22,cost:22,cooldown:4,accuracy:.96,clip:'strike',kind:'melee',icon:'paw',motion:'combo',animationClip:'move-combo',duration:.9,contacts:[.25,.5,.75],available:true,summary:'Two quick punches into a snapping kick. Total power is shared across three contacts.'}],
 droplet:[{id:'droplet-opening-combo',name:'Tidal Fists',element:'Water',category:'Physical',level:3,power:22,cost:22,cooldown:4,accuracy:.96,clip:'strike',kind:'melee',icon:'paw',motion:'combo',animationClip:'move-combo',duration:.85,contacts:[.25,.5,.75],available:true,summary:'A quick close-range punching combination. Total power is shared across three contacts.'}],
 umbrelette:[
  {id:'umbrelet-claw-combo',name:'Savage Claws',element:'Dark',category:'Physical',level:3,power:22,cost:22,cooldown:4,accuracy:.96,clip:'strike',kind:'melee',icon:'paw',motion:'claws',animationClip:'move-claw-combo',duration:1.05,contacts:[.30,.48,.68],available:true,summary:'Rake, backhand and a rising claw. Total power is shared across three contacts.'},
  {...sword,id:'dark-blade',name:'Dark Blade',element:'Dark',contacts:[.32,.62],summary:'Runs in behind the dark blade: one flat cut, then a leaping cleave. Total power is split between both.'},
  // The edge of the same sword, let go three times (fx/edges.js).
  {id:'dark-blade-barrage',name:'Dark Blade Barrage',element:'Dark',category:'Special',level:58,power:38,cost:34,cooldown:8,accuracy:1,clip:'cast',kind:'projectile',icon:'swords',motion:'slash',animationClip:'move-sword',duration:1.75,since:332,shots:[.28,.46,.68],projectileSpeed:1.25,profile:{range:'Long',travel:0},available:true,summary:'Swings the dark blade three times without moving a step. Every swing throws a black slash: one flat, one rising, and a big one to finish.'},
  // Wings of dark Aura (fx/wings.js). Every beat lets go of a vortex, and the last one is the biggest.
  {id:'demon-king-storm',name:'Demon King’s Storm',element:'Dark',category:'Special',level:72,late:72,power:46,cost:38,cooldown:10,accuracy:1,clip:'cast',kind:'projectile',icon:'burst',motion:'twister',duration:2.3,since:334,needs:3,wings:true,lift:.13,shots:[.27,.47,.69],projectileSpeed:.80,push:.07,effect:{auraDrain:5},profile:{range:'Long',travel:0,armor:1},available:true,summary:'Wings of dark Aura open on the user’s back. Three wing beats send three black tornadoes at the opponent, and the last one is the biggest. Needs the third stage.'},
  // Umbra Tails: six thick shadow tails that unfold from his back, three to a
  // side. He fights with them three ways: strike, seize and shelter. The body
  // conducts (pose sheet t); the tails are drawn by fx/umbrelet.js so they can
  // reach the real target. Saved move IDs keep their first names.
  {id:'umbrelet-six-tentacles',name:'Umbra Barrage',element:'Dark',category:'Physical',
   level:1,power:26,cost:26,cooldown:5.5,accuracy:1,clip:'heavy',kind:'melee',
   icon:'burst',motion:'tentacles',animationClip:'move-lash',duration:1.45,
   contacts:[.34,.50,.70],profile:{range:'Mid',reach:.52,travel:0,armor:0},available:true,
   summary:'Stands still and sends the six Umbra Tails across the arena in pairs: left, right, then all together. Power is shared across the three strikes.'},
  // The throw is the timing move of the set. The tails only seize someone who
  // is already close. A clean grab lifts the target overhead and hurls it back
  // across the arena; the landing is the second half of the damage.
  {id:'umbrelet-umbral-grasp',name:'Umbra Throw',element:'Dark',category:'Physical',
   level:7,power:34,cost:28,cooldown:7,accuracy:1,clip:'heavy',kind:'melee',
   icon:'burst',motion:'grasp',animationClip:'move-grasp',duration:1.7,
   contacts:[.26,.80],hold:.36,throwAt:.62,profile:{range:'Close',reach:.33,travel:0,armor:1},
   effect:{condition:'slow',duration:2.5},available:true,
   summary:'Grabs whoever comes close, lifts them overhead and throws them back. Time it as they run in.'},
  {id:'umbrelet-coil-guard',name:'Umbra Cocoon',element:'Dark',category:'Status',
   level:10,power:0,cost:24,cooldown:8,accuracy:1,clip:'guard',kind:'defense',
   icon:'shield',motion:'ward',animationClip:'move-coil',duration:1.2,
   specialGuard:{multiplier:.5,start:.25,end:.875},available:true,
   summary:'Blocks for 1.2 seconds behind all six Umbra Tails. Special hits do half the usual guarded damage.'},
 ],
};
// Optional presentations of approved native moves keep their original combat
// balance and leave every existing loadout and animation intact.
const variants={duskhare:[['duskhare-0','strike'],['duskhare-3','heavy'],['duskhare-1','cast']]};
export const speciesTechniques=(id,native=[])=>[
 ...(SPECIES_TECHNIQUES[id]||[]).filter(t=>!native.some(n=>n.id===t.id)).map(t=>({...t})),
 ...(variants[id]||[]).flatMap(([key,clip])=>{
  const base=native.find(t=>t.id===key);
  return base?[{...base,id:key+'-variant',name:base.name+' · Variant',variantOf:key,animationClip:'move-reviewed-'+clip,available:true}]:[];
 }),
];
// Which four moves Umbrelet arrives with; his other natives stay learnable.
export const NATIVE_KITS={umbrelette:['umbrelet-six-tentacles','umbrelette-1','umbrelet-umbral-grasp','umbrelet-coil-guard']};
