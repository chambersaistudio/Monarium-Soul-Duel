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
 'foamlet':{feet:2.1,sourceHeight:405,basis:'Round water chick'},
 'gemora':{feet:2.9,sourceHeight:420,basis:'Small upright crystal drake'},
 'fernix':{feet:3,sourceHeight:423,basis:'Upright leaf lizard'},
 'prismaris':{feet:2.5,sourceHeight:395,basis:'Small floating crystal'},
 'wispiki':{feet:2.5,sourceHeight:420,basis:'Small ghost-fire monkey on all fours'},
 'shadynt':{feet:2.3,sourceHeight:433,basis:'Tiny floating one-eyed imp'},
 'voltigra':{feet:3.6,sourceHeight:383,basis:'Lean upright tiger-cat martial artist'},
 'vivix-fire':{feet:2.8,sourceHeight:420,basis:'Small upright fire fox'},
 'vivix-light':{feet:2.8,sourceHeight:420,basis:'Small upright light fox'},
 'glacia':{feet:4.3,sourceHeight:423,basis:'Tall floating ice crystal queen'},
 // Grown stages. Bigger than their young, and still small enough for a phone.
 mirox:{feet:4.5,sourceHeight:367,basis:'Tall adult martial artist'},
 volkrax:{feet:4.1,sourceHeight:347,basis:'Long-necked young drake'},
 volkarax:{feet:4.8,sourceHeight:399,basis:'Massive adult dragon'},
 galefang:{feet:3.2,sourceHeight:341,basis:'Lean long-legged wolf'},
 tempestik:{feet:4,sourceHeight:354,basis:'Large storm wolf'},
 noxvane:{feet:4.8,sourceHeight:415,basis:'Tall cloaked shadow assassin (creator redesign, Dec 27)'},
 'aegarthund':{feet:3.9,sourceHeight:356,basis:'Walking steel fortress'},
 'aqualume':{feet:4.6,sourceHeight:416,basis:'Majestic water phoenix'},
 'bloomhart':{feet:4.5,sourceHeight:421,basis:'Tall antlered deer'},
 'crestwave':{feet:3.2,sourceHeight:324,basis:'Graceful water bird'},
 'gleamfang':{feet:3.3,sourceHeight:334,basis:'Sleek light panther'},
 'railshrike':{feet:3.9,sourceHeight:334,basis:'Bladed steel raptor'},
 'rambuoy':{feet:3.9,sourceHeight:412,basis:'Upright ram brawler'},
 'reefflash':{feet:3.6,sourceHeight:389,basis:'Legless sea dragon'},
 'riftsnout':{feet:3,sourceHeight:315,basis:'Tunneling boar'},
 'riftusk':{feet:3.9,sourceHeight:333,basis:'Giant rock boar'},
 'stormpetal':{feet:3.2,sourceHeight:373,basis:'Long-legged storm fox'},
 'tidaltor':{feet:4.7,sourceHeight:398,basis:'Massive tidal bull'},
 'veilumi':{feet:4.1,sourceHeight:425,basis:'Tall floating spirit'},
 'voltrike':{feet:3.1,sourceHeight:365,basis:'Running rail raptor'},
 'vexmaki':{feet:3.5,sourceHeight:420,basis:'Lean crouching ghost-fire monkey'},
 'malakuro':{feet:4.9,sourceHeight:420,basis:'Tall phantom-flame master with a staff'},
 'shadrift':{feet:3.5,sourceHeight:414,basis:'Lanky floating shade'},
 'shadereave':{feet:4.9,sourceHeight:372,basis:'Giant clawed shade with a ring tail'},
 'prismaris-prime':{feet:4.7,sourceHeight:422,basis:'Tall crystal guardian'},
});
export function battleVisualScale(id){const rule=BATTLE_SIZE_GUIDE[id];return rule?rule.feet/3*350/rule.sourceHeight:1;}

// Ground placement follows the arena art, aligned with the central Aura/move controls.
// Keep body/projectile scale independent of this floor correction.
export function battleGroundY(width,height,arenaHeight=height){
 return Math.min(height*(width<height?.72:.80),Math.max(0,arenaHeight-12));
}
