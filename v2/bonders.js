// Original First Rift field-bonder encounters. Rival teams only use partners
// established by the creator (no invented evolution or unknown team members).
export const BONDERS=Object.freeze({
 amari:{name:'Amari',sprite:'amari',level:10,team:['umbrelette','bloomfawn'],intro:'Umbrelet and I have been training. Let’s see how much your team has improved.'},
 erix:{name:'Erix',sprite:'erix',level:10,team:['uvee','voltkit'],intro:'You’ve gotten stronger. So have we. Uvee, get ready.'},
 sera:{name:'Field Bonder Sera',sprite:'sera',level:8,team:['pufflet','zapolotl','lambeau','sparail'],intro:'Hey! My team could use some practice. Do you have time for a duel?'},
 iris:{name:'Field Bonder Iris',sprite:'iris',level:10,team:['budzap','bloomfawn','glintcub','miko'],intro:'I take care of the Monari around here, and they take care of me. Want to duel?'},
 niko:{name:'Ridge Bonder Niko',sprite:'niko',level:13,team:['chipcub','lavyke','pangnor','sparail'],intro:'I train up here because the heat makes my team tougher. Think you can handle us?'},
 lea:{name:'Research Bonder Lea',sprite:'lea',level:15,team:['nimbli','zapolotl','duskhare','lambeau'],intro:'I study the Monari that live in the fen. A duel would really help my research. What do you say?'},
 'ridge-renzo':{name:'Renzo',sprite:'renzo',level:12,team:['sparail','glintcub','droplet','chipcub'],intro:'Hey, champ! Remember when I went easy on you in our first duel? I’m not doing that again.'},
 taren:{name:'Taren',sprite:'taren',level:40,team:['sproutodon','bloomfawn','chipcub','fernix'],post:true,intro:'Good to see you again. My team’s been resting all week, so we’re ready. Are you?'},
 marina:{name:'Marina Vale',sprite:'marina',level:44,team:['droplet','foamlet','zapolotl','pangnor'],post:true,intro:'It’s the lighthouse hero! I’ve been so bored. Please tell me you came here to duel!'},
 vaela:{name:'Vaela Soren',sprite:'vaela',level:42,team:['pufflet','sparail','nimbli','duskhare'],post:true,intro:'I’ve been studying our last duel. I made two mistakes. I won’t make them again.'},
 cade:{name:'Cade',sprite:'cade',level:43,team:['lavyke','flarepaw','glintcub','gemora'],post:true,intro:'My arm’s all better, so I’m using BOTH of them this time. You’re going DOWN!'},
 zyren:{name:'Zyren',sprite:'zyren',level:43,team:['voltkit','budzap','sparail','lambeau'],post:true,intro:'You’re right on time. I have exactly fifteen minutes for a duel. Shall we begin?'},
 caleb:{name:'Caleb',sprite:'caleb',level:7,team:['lambeau','droplet','foamlet','bloomfawn'],intro:'Hi! I’m Caleb, and this is Lambeau! We’ve been practicing all day. Will you duel us? Please?'},
 kai:{name:'Kai',sprite:'kai',level:9,team:['zapolotl','droplet','foamlet','lambeau'],intro:'Hey, I’m Kai. I was about to go surfing, but I’ve always got time for a quick duel. You in?'},
 windbro:{name:'Kit Soren',sprite:'windbro',level:11,team:['pufflet','sparail','nimbli','voltkit'],intro:'I’m Kit Soren! My big sister is Vaela, the Pillar of Wind. One day I’m going to be even stronger than her, and I’m starting with you!'},
 amir:{name:'Amir',sprite:'amir',level:14,team:['miko','glintcub','prismaris','voltkit'],intro:'I’m Amir. Miko’s quiet, but don’t let that fool you. Nobody’s faster. Want to see for yourself?',after:'Amari and I work together now. He’s loud, but he’s a good partner. Miko’s been wanting a rematch with you. Are you up for it?'},
 damon:{name:'Damon',sprite:'damon',level:17,team:['flarepaw','lavyke','vivix-dark','duskhare'],intro:'Hey, this is my training spot. If you want to use it, you’ll have to beat me first.'},
 blackhawk:{name:'Blackhawk',sprite:'blackhawk',level:22,team:['gemora','voltigra','sparail','duskhare'],intro:'I don’t usually duel for free, but I’ve heard good things about you. Let’s see if they’re true.'},
 nibbleguy:{name:'Riven',sprite:'nibbleguy',level:19,team:['nimbli','duskhare','prismaris','gemora'],intro:'I’m Riven. My team is really good at not getting hit. Go ahead, give it your best shot.'},
 dwayne:{name:'Dwayne Holloway',sprite:'dwayne',level:45,team:['wispiki','shadynt','gemora','prismaris'],post:true,intro:'I heard you were looking for me. Well, you found me. Let’s see if you’ve gotten any better.'},
 'fen-scout':{name:'Obelisk Order scout',sprite:'obelisk_grunt',level:14,team:['duskhare','chipcub','lavyke','nimbli'],intro:'Hey! This area belongs to the Obelisk Order. Turn around, or I’ll make you leave.'},
});
export function bonderWins(save,id){return Math.max(0,Math.floor(id==='amari'?save.amariWins||0:id==='erix'?save.erixWins||0:save.bonderWins?.[id]??(id==='sera'?save.trainerWins||0:0)));}
export function bonderEncounter(save,id){
 const b=BONDERS[id];if(!b)return null;const wins=bonderWins(save,id),size=Math.min(b.team.length,1+Math.floor(wins/2));
 const cap=60,level=Math.min(cap,b.level+wins*3),bondLevel=Math.min(9,4+Math.floor(wins/2));
 const team=b.team.slice(0,b.post?b.team.length:size).map((id,n)=>({id,level:Math.min(cap,level+n),bondLevel,...(b.post?{anchor:3}:{})}));
 return {...team[0],trainerId:id,trainerName:b.name,sprite:b.sprite,team,wins};
}
export function recordBonderWin(save,id){if(!Object.hasOwn(BONDERS,id))return;if(id==='amari'||id==='erix')save[id+'Wins']=(save[id+'Wins']||0)+1;else{save.bonderWins||={};save.bonderWins[id]=bonderWins(save,id)+1;if(id==='sera')save.trainerWins=save.bonderWins[id];}}
