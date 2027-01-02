import './balance-dom.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {BEATS} from '../v2/story/chapters.js';
import {AFTER} from '../v2/story/after.js';
import {CAST,PILLARS} from '../v2/story/cast.js';
import {SHOWS} from '../v2/story/shows.js';
import {WalkOns} from '../v2/story/walk-on.js';
import {castOf,hasLight,lightSpot,otherHalf,stayersOf,storyFight,storyOf} from '../v2/story/engine.js';
import {createCampaign,selectStarter} from '../v2/campaign.js';
import {REGIONS} from '../v2/regions.js';
import {BONDERS,bonderEncounter} from '../v2/bonders.js';
import {highestStage} from '../v2/stages.js';
import {monari} from '../v2/data.js';
const beats=BEATS as any[],after=AFTER as any,cast=CAST as any,shows=SHOWS as any;
const at=(id:string,level=22)=>{const s:any=createCampaign();selectStarter(s,'droplet');s.renzoDone=s.rescued=true;const st:any=storyOf(s);st.at=beats.findIndex(b=>b.id===id);s.map=beats[st.at].map;s.partners.droplet.level=level;return s;};
const all=(b:any)=>JSON.stringify([b.say,b.won,b.done,b.seek?.each]);
test('everybody in every scene has an ending of their own, and it can be true',()=>{
 for(const [n,b] of beats.entries())for(const [who] of [...(b.cast||[]),...(b.late||[])]){const then=after[b.id]?.[who],where=b.id+'/'+who;assert.ok(then,where+' has no ending in after.js');
  const sprite=cast[who].sprite,next=beats[n+1];
  if(then==='home')assert.ok((REGIONS as any)[b.map].npcs.some(([id]:any)=>id===sprite),where+' does not live here');
  else if(then==='next')assert.ok(next.map===b.map&&next.cast.some(([id]:any)=>id===who),where);
  else if(then==='gone')assert.ok(Object.keys(shows).some(id=>shows[id].off&&shows[id].hide.includes(sprite)&&all(b).includes('"'+id+'"')),where+' has no scene that shows them leaving');
  else if(then==='travel')assert.ok(b.travel,where);
  else if(then!=='walk'&&then!=='run')assert.ok(then.stay?.length>10,where);}
});
test('whoever a scene showed leaving is not seen again when the talk closes, read or skipped',()=>{
 let folk:any[]=[{id:'dwayne',x:540,y:456}];const w:any=new WalkOns({map:'fen',view:()=>({x:300,y:300,w:500,h:300}),player:()=>({x:560,y:480}),buddy:()=>null,people:()=>folk} as any),before=folk;
 w.vanish(['dwayne']);w.settle();assert.ok(w.hidden.has('dwayne'),'the talk closes');folk=[];w.leave(before,folk);assert.equal(w.gone.length,0);assert.equal(w.hidden.size,0,'and the next scene starts clean');
 w.leave([{id:'marcel',x:540,y:456}],[]);assert.equal(w.gone.length,1,'somebody who was not shown leaving still walks away');
});
test('those who stay are there until the story has them somewhere else',()=>{
 const names=(s:any)=>stayersOf(s).map((p:any)=>p.spot);
 let s=at('amari');assert.deepEqual(names(s),['stay:taren']);assert.ok(castOf(s).some((p:any)=>p.id==='taren'));
 s=at('station');assert.deepEqual(names(s).sort(),['stay:amari','stay:erix','stay:renzo']);s=at('five');assert.deepEqual(names(s).sort(),['stay:ellis','stay:renzo']);
 s=at('siege');s.map='forest';assert.deepEqual(names(s),['stay:taren']);s=at('five');s.map='forest';assert.deepEqual(names(s),[]);
 (s=at('home'));s.story.done=true;assert.deepEqual(names(s),[]);
});
test('all five Pillars bring four, in the first stage, no higher than the player could be',()=>{
 for(const [who,p] of Object.entries(PILLARS) as any){assert.equal(new Set(p.team).size,4,who);const b=beats.find(b=>b.fight?.pillar===who),{record}=storyFight(at(b.id,b.fight.level),b) as any;assert.equal(record.team.length,4);for(const t of record.team){assert.equal(t.anchor,1);assert.ok(t.level<=b.fight.level+2,who+' '+t.level);}}
 assert.ok((PILLARS as any).cade.team.includes('ignirith'));assert.equal((PILLARS as any).cade.team.at(-1),'pyrumew');
 const dwayne=beats.find(b=>b.id==='dwayne');assert.equal(dwayne.fight.team.length,4);
});
test('after the story they hold nothing back, and Marina is the strongest, then Cade',()=>{
 const list:any=BONDERS,order=Object.keys(PILLARS).sort((a,b)=>list[b].level-list[a].level);assert.deepEqual(order,['marina','cade','zyren','vaela','taren']);
 for(const who of [...order,'dwayne']){const r:any=bonderEncounter(at('home'),who);assert.equal(r.team.length,4);assert.equal(r.skill,3);for(const t of r.team){assert.equal(t.anchor,3);assert.ok(t.level>=40);assert.ok((monari as any)[t.id]&&highestStage(t.id));}if((PILLARS as any)[who])assert.deepEqual([...list[who].team].sort(),[...(PILLARS as any)[who].team].sort(),who);}
});
test('whoever already stands there never walks in: only an entrance does, from the side they are on',()=>{
 let stood=0,came=0;const far=(a:any,b:any)=>Math.hypot(a.x-b.x,a.y-b.y);
 for(const b of beats)for(const [w,h] of [[334,154],[146,316]])for(const [dx,dy] of [[0,20],[-70,10],[70,20],[-50,-50],[40,60]]){
  const me={x:b.at[0]+dx,y:b.at[1]+dy},people=(b.cast||[]).filter(([who]:any)=>cast[who].sprite).map(([who,x,y]:any)=>({id:cast[who].sprite,x,y}));
  const walk:any=new WalkOns({map:b.map,view:()=>({x:me.x-w/2,y:me.y-16-h/2,w,h}),frame:(p:any)=>far(p,me)<=320,player:()=>me,buddy:()=>null,people:()=>people} as any),lines=b.say||[];
  const entering=new Set(lines.filter((l:any)=>l[0]==='enter').map((l:any)=>cast[l[1]].sprite));walk.hold([...entering]);
  for(const l of lines){const id=cast[l[0]==='enter'?l[1]:l[0]]?.sprite,p=people.find((q:any)=>q.id===id);if(!p)continue;const was=walk.where(p),hidden=walk.hidden.has(id),wait=walk.enter(id),now=walk.where(p);
   if(!hidden&&!was.path&&far(p,me)<=320){assert.equal(now,was,b.id+': '+id+' moved without a reason');assert.ok(wait<.6);stood++;}
   if(hidden)came++;
   for(let t=0;t<4;t+=1/30)walk.update(1/30);}
 }
 assert.ok(stood>200&&came>5,stood+' '+came);
});
test('somebody far away comes from where they really are',()=>{
 const me={x:560,y:540},people=[{id:'erix',x:1020,y:560}];const walk:any=new WalkOns({map:'town',view:()=>({x:393,y:447,w:334,h:154}),frame:()=>false,player:()=>me,buddy:()=>null,people:()=>people} as any);
 walk.enter('erix');const w=walk.where(people[0]);assert.ok(w.path&&w.x>me.x,'from the right, not from '+Math.round(w.x));
});
test('nobody talks without being there to see',()=>{
 const talkers=(lines:any[],out=new Set<string>())=>{for(const l of lines||[]){if(l[0]==='ask')for(const a of l[1])talkers(a[1],out);else if(l[0]==='if')talkers(l[2],out);else if(cast[l[0]]?.sprite)out.add(l[0]);}return out;};
 for(const b of beats){const here=new Set([...(b.cast||[]),...(b.late||[])].map((c:any)=>c[0]));if(b.friend){here.add('amari');here.add('erix');}if(b.chase)here.add(b.chase.who);
  for(const who of talkers([...(b.say||[]),...(b.won||[]),...(b.done||[]),...(b.seek?.each||[]).flat()]))assert.ok(here.has(who),b.id+': '+who+' talks from nowhere');
  if(b.late)assert.ok(Object.keys(shows).some(id=>shows[id].brings&&all(b).includes('"'+id+'"')),b.id+' never lets them in');}
});
test('the little light is in the picture whenever it speaks, and its other half lies next to Lucian',()=>{
 const said=(lines:any[]):boolean=>lines.some(l=>l[0]==='light'||l[0]==='if'&&said(l[2])||l[0]==='ask'&&l[1].some((a:any)=>said(a[1])));
 const on=(n:number,step=0)=>{const s:any=createCampaign(),st:any=storyOf(s);st.at=n;st.step=step;st.light='Nova';s.map=beats[n].map;return s;};
 for(const [n,b] of beats.entries())if(said([...(b.say||[]),...(b.won||[]),...(b.done||[])])&&b.id!=='gate')assert.ok(hasLight(on(n)),b.id+': the light speaks but is not there');
 const last=beats.findIndex(b=>b.id==='last');
 assert.ok(Array.isArray(lightSpot(on(last))));assert.equal(otherHalf(on(last)),'asleep');
 assert.equal(lightSpot(on(last+1)),null,'with the player again');assert.equal(otherHalf(on(last+1)),'asleep');assert.equal(otherHalf(on(last+1,1)),'awake');
 assert.equal(otherHalf(on(last+1,2)),null,'the scenes after the duel draw it');
 assert.equal(hasLight(on(last+2)),false,'it has gone home');});
