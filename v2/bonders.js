import { brings, teamsUp } from './teamwork.js';
// Original First Rift field-bonder encounters. Rival teams only use partners
// established by the creator (no invented evolution or unknown team members).
export const BONDERS=Object.freeze({
 amari:{name:'Amari',sprite:'amari',level:10,team:['umbrelette','bloomfawn','spinlet','corali'],intro:'Umbrelet and I have been training. Let’s see how much your team has improved.'},
 erix:{name:'Erix',sprite:'erix',level:10,team:['uvee','voltkit','fernling','lumikid'],intro:'You again. Every time you win, you look so proud of yourself. Uvee, let’s get this over with.'},
 sera:{name:'Sera',sprite:'sera',level:8,team:['pufflet','zapolotl','lambeau','sparail'],intro:'Hey! My team could use some practice. Do you have time for a duel?'},
 iris:{name:'Iris',sprite:'iris',level:10,team:['budzap','bloomfawn','glintcub','miko'],intro:'I take care of the Monari around here, and they take care of me. Want to duel?'},
 niko:{name:'Niko',sprite:'niko',level:13,team:['chipcub','ashkin','pangnor','sparail'],intro:'I train up here because the heat makes my team tougher. Think you can handle us?'},
 lea:{name:'Lea',sprite:'lea',level:15,team:['nimbli','zapolotl','duskhare','lambeau'],intro:'I study the Monari that live in the fen. A duel would really help my research. What do you say?'},
 'ridge-renzo':{name:'Renzo',sprite:'renzo',level:12,team:['flareodon','sparail','glintcub','chipcub'],intro:'Hey, champ! Remember when I went easy on you in our first duel? I’m not doing that again.'},
 taren:{name:'Taren',sprite:'taren',level:42,team:['verdantis','noctyst','vivix-flora','mosslet'],post:true,intro:'Good to see you again. Last time you only met my team half asleep. They’ve been resting all week, so now you get to see everything they’ve got.'},
 marina:{name:'Marina Vale',sprite:'marina',level:48,team:['serpentide','tidelet','celphin','aquari'],post:true,intro:'It’s the lighthouse hero! Last time was just for fun. Do you want to see what my team can really do? Cade still has nightmares about it!'},
 vaela:{name:'Vaela Soren',sprite:'vaela',level:43,team:['zephyroo','sylphox','halotus','puffri'],post:true,intro:'I’ve been studying our last duel. I made two mistakes, and you still haven’t seen my team at full power. Today you will.'},
 cade:{name:'Cade',sprite:'cade',level:46,team:['lavyke','kitserah','ignirith','pyrumew'],post:true,intro:'My arm’s all better, so I’m using BOTH of them this time! And nobody on my team is holding back. You’re going DOWN!'},
 zyren:{name:'Zyren',sprite:'zyren',level:44,team:['stellison','boltling','pangnor','voltiger'],post:true,intro:'You’re right on time. I don’t have any orders today, so my team can finally use its full strength. Shall we begin?'},
 caleb:{name:'Caleb',sprite:'caleb',level:7,team:['lambeau','droplet','foamlet','bloomfawn'],intro:'Hi! I’m Caleb, and this is Lambeau! We’ve been practicing all day. Will you duel us? Please?'},
 kai:{name:'Kai',sprite:'kai',level:9,team:['droplet','zapolotl','foamlet','lambeau'],intro:'Hey, I’m Kai. I was about to go surfing, but I’ve always got time for a quick duel. You in?'},
 windbro:{name:'Kit Soren',sprite:'windbro',level:11,team:['breezfur','pufflet','sparail','nimbli'],intro:'I’m Kit Soren! My big sister is Vaela, the Pillar of Wind. One day I’m going to be even stronger than her, and I’m starting with you!'},
 amir:{name:'Amir',sprite:'amir',level:14,team:['miko','lunyx','lunepi','aurelle'],intro:'I’m Amir. Miko’s quiet, but don’t let that fool you. Nobody’s faster. Want to see for yourself?',after:'Amari and I work together now. He’s loud, but he’s a good partner. Miko’s been wanting a rematch with you. Are you up for it?'},
 damon:{name:'Damon',sprite:'damon',level:17,team:['voltrix','smokub','ossiflare','vivix-dark'],intro:'Hey, this is my training spot. If you want to use it, you’ll have to beat me first.'},
 blackhawk:{name:'Blackhawk',sprite:'blackhawk',level:22,team:['lunaire','joltling','cindralis','mistowl'],intro:'I don’t usually duel for free, but I’ve heard good things about you. Let’s see if they’re true.'},
 nibbleguy:{name:'Riven',sprite:'nibbleguy',level:19,team:['nebul','nimbli','duskhare','prismaris'],intro:'I’m Riven. My team is really good at not getting hit. Go ahead, give it your best shot.'},
 rayne:{name:'Rayne',sprite:'rayne',level:20,team:['ragrin','shadynt','duskhare','spinlet'],intro:'Ooh, a new friend! I’m Rayne, and this is Ragrin. Isn’t it cute? Go on, punch it as hard as you like. It loves that.'},
 dwayne:{name:'Dwayne Holloway',sprite:'dwayne',level:45,team:['rhinkit','splashit','arclaw','wispiki'],post:true,intro:'I heard you were looking for me. Well, you found me. No tricks this time. Just my whole team, and nobody’s holding back.'},
 tamara:{name:'Tamara',sprite:'tamara',level:9,team:['vivix','flarepaw','miko','quartzen'],intro:'Gloves up! Vivix and I won’t go easy on you just because you’re new.'},
 liora:{name:'Liora',sprite:'liora',level:12,team:['solynx','monarum','bloomfawn','nimbli'],intro:'Hi! I’m Liora. Amari and Renzo are my best friends, so I’ve heard all about you. Solynx wants to show you what she can do. Are you ready?'},
 match:{name:'Match',sprite:'match',level:15,team:['flarepaw','kitserah','ashkin','flareodon'],intro:'Everybody calls me Match. My big brother is Damon, but I’m going to be better than him. Flarepaw and I haven’t lost all week. You’re next!'},
 moon:{name:'Moon',sprite:'moon',level:46,team:['mu','lunepi','lambeau','glintcub'],post:true,intro:'Oh. You came all this way to see me? Mu is awake, so we can duel. Just don’t blink.'},
 lucian:{name:'Lucian',sprite:'lucian',level:50,team:['quartzen','gemora','prismaris','luminox'],post:true,intro:'You came to visit. Luminox noticed you before I did. It’s been wanting a real duel, with nothing to lose this time. Will you?'},
 // InferX’s Bonder (the creator’s movie notes). He stands at the end of Ember Crown once the story is over. InferX
 // comes last, and it evolves in the middle of the duel: `grows` in duel.js.
 vaelor:{name:'Vaelor',sprite:'vaelor',level:54,team:['kryss','shadowkit','noctolin','inferx'],post:true,anchors:{inferx:1},grows:{inferx:{at:.5,stage:3,heal:.45,words:'InferX… evolve.'}},intro:'You came back. Good. InferX gets bored when nobody lasts.'},
 'fen-scout':{name:'Obelisk Order scout',sprite:'obelisk_grunt',level:14,team:['duskhare','chipcub','shadynt','nimbli'],intro:'Hey! This area belongs to the Obelisk Order. Turn around, or I’ll make you leave.'},
});
export function bonderWins(save,id){return Math.max(0,Math.floor(id==='amari'?save.amariWins||0:id==='erix'?save.erixWins||0:save.bonderWins?.[id]??(id==='sera'?save.trainerWins||0:0)));}
export function bonderEncounter(save,id){
 const b=BONDERS[id],who=id;if(!b)return null;const wins=bonderWins(save,id),size=Math.min(b.team.length,1+Math.floor(wins/2));
 const cap=60,level=Math.min(cap,b.level+wins*3),bondLevel=Math.min(9,4+Math.floor(wins/2));
 const team=b.team.slice(0,b.post?b.team.length:size).map((id,n)=>({id,level:Math.min(cap,level+n),bondLevel,...(b.post?{anchor:b.anchors?.[id]||3}:{}),...(b.grows?.[id]?{grows:b.grows[id]}:{}),...brings(who,id)}));
 return {...team[0],trainerId:id,trainerName:b.name,sprite:b.sprite,team,wins,...(b.post||wins>=4?{skill:3}:{}),...(teamsUp(who)?{teamwork:2}:{})};
}
export function recordBonderWin(save,id){if(!Object.hasOwn(BONDERS,id))return;if(id==='amari'||id==='erix')save[id+'Wins']=(save[id+'Wins']||0)+1;else{save.bonderWins||={};save.bonderWins[id]=bonderWins(save,id)+1;if(id==='sera')save.trainerWins=save.bonderWins[id];}}
