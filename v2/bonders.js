// Original First Rift field-bonder encounters. Rival teams only use partners
// established by the creator (no invented evolution or unknown team members).
export const BONDERS=Object.freeze({
 amari:{name:'Amari',sprite:'amari',level:10,team:['umbrelette','bloomfawn'],intro:'Umbrelet and I have been training. Read our timing, and show us what your partners have learned.'},
 erix:{name:'Erix',sprite:'erix',level:10,team:['uvee','voltkit'],intro:'You adapted. So have we. Uvee, take position.'},
 sera:{name:'Field Bonder Sera',sprite:'sera',level:8,team:['pufflet','zapolotl','lambeau','sparail'],intro:'Coastal partners teach you to read the current. Let’s test your team.'},
 iris:{name:'Field Bonder Iris',sprite:'iris',level:10,team:['budzap','bloomfawn','glintcub','miko'],intro:'Healthy habitats make strong partnerships. Let’s see how your team responds to ours.'},
 niko:{name:'Ridge Bonder Niko',sprite:'niko',level:13,team:['chipcub','lavyke','pangnor','sparail'],intro:'A strong charge needs good timing. Keep an eye on our wind-up.'},
 lea:{name:'Research Bonder Lea',sprite:'lea',level:15,team:['nimbli','zapolotl','duskhare','lambeau'],intro:'The fen rewards patience. Match our rhythm and make space for your next move.'},
 'ridge-renzo':{name:'Renzo',sprite:'renzo',level:12,team:['sparail','glintcub','droplet','chipcub'],intro:'You passed the first assessment. Now train against a team that changes with every rematch.'},
 taren:{name:'Taren',sprite:'taren',level:40,team:['sproutodon','bloomfawn','chipcub','fernix'],post:true,intro:'Back again? Good. The ground missed you.'},
 marina:{name:'Marina Vale',sprite:'marina',level:44,team:['droplet','foamlet','zapolotl','pangnor'],post:true,intro:'Lighthouse kid! I have been bored for DAYS. Get over here.'},
 vaela:{name:'Vaela Soren',sprite:'vaela',level:42,team:['pufflet','sparail','nimbli','duskhare'],post:true,intro:'I reviewed our last duel. I found eleven mistakes. Four of them were yours.'},
 cade:{name:'Cade',sprite:'cade',level:43,team:['lavyke','flarepaw','glintcub','gemora'],post:true,intro:'TWO arms this time. You are SO done.'},
 zyren:{name:'Zyren',sprite:'zyren',level:43,team:['voltkit','budzap','sparail','lambeau'],post:true,intro:'I have set aside exactly fifteen minutes. I hope you will need all of them.'},
 caleb:{name:'Caleb',sprite:'caleb',level:7,team:['lambeau','droplet','foamlet','bloomfawn'],intro:'Lambeau says hi! Well, she says baa. It means let’s battle! …I’m pretty sure it does.'},
 kai:{name:'Kai',sprite:'kai',level:9,team:['zapolotl','droplet','foamlet','lambeau'],intro:'The waves are perfect right now, so this has to be quick. Unless you’re good. Then the waves can wait.'},
 windbro:{name:'Kit Soren',sprite:'windbro',level:11,team:['pufflet','sparail','nimbli','voltkit'],intro:'Kit Soren, hero of the wind! My sister’s Vaela, the PILLAR, so basically I’m the hero of this meadow. Prepare to be saved! I mean beaten!'},
 amir:{name:'Amir',sprite:'amir',level:14,team:['miko','glintcub','prismaris','voltkit'],intro:'Miko doesn’t like loud rooms or slow hands. Show me yours are fast.',after:'Amari and I go out together now. He’s loud. Turns out lost people like that, they can hear us coming. …Okay. Timing. Show me.'},
 damon:{name:'Damon',sprite:'damon',level:17,team:['flarepaw','lavyke','vivix-fire','duskhare'],intro:'You’re standing in my training spot. That’s fine. You can be the training.'},
 blackhawk:{name:'Blackhawk',sprite:'blackhawk',level:22,team:['gemora','voltigra','sparail','duskhare'],intro:'I work alone and I bill by the hour. You have my attention for about four minutes.'},
 nibbleguy:{name:'Riven',sprite:'nibbleguy',level:19,team:['nimbli','duskhare','prismaris','gemora'],intro:'You can’t hurt what you can’t touch. Go ahead, everybody tries. Nebul’s sitting this one out. You haven’t earned him yet.'},
 dwayne:{name:'Dwayne Holloway',sprite:'dwayne',level:45,team:['wispiki','shadynt','gemora','prismaris'],post:true,intro:'You were looking for me. You found one of me.'},
 'fen-scout':{name:'Obelisk Order scout',sprite:'obelisk_grunt',level:14,team:['duskhare','chipcub','lavyke','nimbli'],intro:'The transport may be gone, but the Order still has work here. Stay out of our way.'},
});
export function bonderWins(save,id){return Math.max(0,Math.floor(id==='amari'?save.amariWins||0:id==='erix'?save.erixWins||0:save.bonderWins?.[id]??(id==='sera'?save.trainerWins||0:0)));}
export function bonderEncounter(save,id){
 const b=BONDERS[id];if(!b)return null;const wins=bonderWins(save,id),size=Math.min(b.team.length,1+Math.floor(wins/2));
 const cap=60,level=Math.min(cap,b.level+wins*3),bondLevel=Math.min(9,4+Math.floor(wins/2));
 const team=b.team.slice(0,b.post?b.team.length:size).map((id,n)=>({id,level:Math.min(cap,level+n),bondLevel,...(b.post?{anchor:3}:{})}));
 return {...team[0],trainerId:id,trainerName:b.name,sprite:b.sprite,team,wins};
}
export function recordBonderWin(save,id){if(!Object.hasOwn(BONDERS,id))return;if(id==='amari'||id==='erix')save[id+'Wins']=(save[id+'Wins']||0)+1;else{save.bonderWins||={};save.bonderWins[id]=bonderWins(save,id)+1;if(id==='sera')save.trainerWins=save.bonderWins[id];}}
