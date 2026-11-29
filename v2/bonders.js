// Original First Rift field-bonder encounters. Rival teams only use partners
// established by the creator (no invented evolution or unknown team members).
export const BONDERS=Object.freeze({
 amari:{name:'Amari',sprite:'amari',level:10,team:['umbrelette','bloomfawn'],intro:'Umbrelette and I have been training. Read our timing, and show us what your partners have learned.'},
 erix:{name:'Erix',sprite:'erix',level:10,team:['uvee','voltkit'],intro:'You adapted. So have we. Uvee, take position.'},
 sera:{name:'Field Bonder Sera',sprite:'sera',level:8,team:['pufflet','zapolotl','lambeau','sparail'],intro:'Coastal partners teach you to read the current. Let’s test your team.'},
 iris:{name:'Field Bonder Iris',sprite:'iris',level:10,team:['budzap','bloomfawn','glintcub','miko'],intro:'Healthy habitats make strong partnerships. Let’s see how your team responds to ours.'},
 niko:{name:'Ridge Bonder Niko',sprite:'niko',level:13,team:['chipcub','lavyke','pangnor','sparail'],intro:'A strong charge needs good timing. Keep an eye on our wind-up.'},
 lea:{name:'Research Bonder Lea',sprite:'lea',level:15,team:['nimbli','zapolotl','duskhare','lambeau'],intro:'The fen rewards patience. Match our rhythm and make space for your next move.'},
 'ridge-renzo':{name:'Renzo',sprite:'renzo',level:12,team:['sparail','glintcub','droplet','chipcub'],intro:'You passed the first assessment. Now train against a team that changes with every rematch.'},
 'fen-scout':{name:'Obelisk Order scout',sprite:'obelisk_grunt',level:14,team:['duskhare','chipcub','lavyke','nimbli'],intro:'The transport may be gone, but the Order still has work here. Stay out of our way.'},
});
export function bonderWins(save,id){return Math.max(0,Math.floor(id==='amari'?save.amariWins||0:id==='erix'?save.erixWins||0:save.bonderWins?.[id]??(id==='sera'?save.trainerWins||0:0)));}
export function bonderEncounter(save,id){
 const b=BONDERS[id];if(!b)return null;const wins=bonderWins(save,id),size=Math.min(b.team.length,1+Math.floor(wins/2));
 const cap=id==='amari'||id==='erix'?30:40,level=Math.min(cap,b.level+wins*3),bondLevel=Math.min(9,4+Math.floor(wins/2));
 const team=b.team.slice(0,size).map((id,n)=>({id,level:Math.min(cap,level+n),bondLevel}));
 return {...team[0],trainerId:id,trainerName:b.name,sprite:b.sprite,team,wins};
}
export function recordBonderWin(save,id){if(!Object.hasOwn(BONDERS,id))return;if(id==='amari'||id==='erix')save[id+'Wins']=(save[id+'Wins']||0)+1;else{save.bonderWins||={};save.bonderWins[id]=bonderWins(save,id)+1;if(id==='sera')save.trainerWins=save.bonderWins[id];}}
