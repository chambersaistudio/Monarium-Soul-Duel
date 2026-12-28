// Art direction estimates for this game, not canonical Codex measurements.
// Droplet's current 350px silhouette is the 3-foot visual reference. Source
// extents are sampled once from the idle take, never recomputed per pose.
export const BATTLE_SIZE_GUIDE=Object.freeze({
 flarepaw:{feet:3.1,sourceHeight:374,basis:'Upright fox martial artist'},
 droplet:{feet:3,sourceHeight:350,basis:'Creator-approved reference size'},
 sproutodon:{feet:2.8,sourceHeight:361,basis:'Low plant and spider body'},
 umbrelette:{feet:3.4,sourceHeight:300,basis:'Upright clawed skirmisher'},
 miko:{feet:3.3,sourceHeight:300,basis:'Upright rabbit martial artist'},
 voltkit:{feet:2.2,sourceHeight:249,basis:'Small agile quadruped'},
 pangnor:{feet:2.4,sourceHeight:198,basis:'Low, broad armored body'},
 pufflet:{feet:2,sourceHeight:250,basis:'Small wind scout'},
 uvee:{feet:3,sourceHeight:393,basis:'Long-eared Aether body'},
 'uvee-astral':{feet:3.15,sourceHeight:396,basis:'Existing Astral Bloom form'},
 sparail:{feet:2.1,sourceHeight:310,basis:'Small rail chick'},
 budzap:{feet:2,sourceHeight:310,basis:'Small Flora sprinter'},
 bloomfawn:{feet:3.1,sourceHeight:310,basis:'Slender standing fawn'},
 duskhare:{feet:3.5,sourceHeight:310,basis:'Creator estimate: taller than Droplet'},
 chipcub:{feet:2.7,sourceHeight:295,basis:'Broad stone cub'},
 glintcub:{feet:2.4,sourceHeight:310,basis:'Small Light cub'},
 lavyke:{feet:3.1,sourceHeight:310,basis:'Baby volcanic drake'},
 nimbli:{feet:1.9,sourceHeight:310,basis:'Small floating spirit'},
 zapolotl:{feet:2.1,sourceHeight:257,basis:'Low axolotl body'},
 lambeau:{feet:2.8,sourceHeight:310,basis:'Rounded wool defender'},
 // Grown stages. Bigger than their young, and still small enough for a phone.
 mirox:{feet:4.5,sourceHeight:367,basis:'Tall adult martial artist'},
 volkrax:{feet:4.1,sourceHeight:347,basis:'Long-necked young drake'},
 volkarax:{feet:4.8,sourceHeight:399,basis:'Massive adult dragon'},
 galefang:{feet:3.2,sourceHeight:341,basis:'Lean long-legged wolf'},
 tempestik:{feet:4,sourceHeight:354,basis:'Large storm wolf'},
 noxvane:{feet:4.8,sourceHeight:415,basis:'Tall cloaked shadow assassin (creator redesign, Dec 27)'},
});
export function battleVisualScale(id){const rule=BATTLE_SIZE_GUIDE[id];return rule?rule.feet/3*350/rule.sourceHeight:1;}

// Ground placement follows the arena art, aligned with the central Aura/move controls.
// Keep body/projectile scale independent of this floor correction.
export function battleGroundY(width,height,arenaHeight=height){
 return Math.min(height*(width<height?.72:.80),Math.max(0,arenaHeight-12));
}
