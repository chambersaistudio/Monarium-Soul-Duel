import test,{before} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {TRACKS} from '../v2/choreo-tracks.js';
import {sheetsFor,sheetsUsed,actionPose,restPose,trackFor,parseTrack,posesUsed,hitTimes,choreographed,MOTIONS,GAITS} from '../v2/choreo.js';
import {ARCHETYPE} from '../v2/archetypes.js';
Object.assign(globalThis,{Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{addEventListener(){}}});
let moveType:any,kitTypes:any,Duel:any,monari:any,moveLibrary:any,defaultLoadout:any;
before(async()=>{({Duel}=await import('../v2/duel.js'));({monari}=await import('../v2/data.js'));({moveType,kitTypes}=await import('../v2/move-type.js'));({moveLibrary,defaultLoadout}=await import('../v2/loadouts.js'));});
const events={hint(){},finish(){}};
function duel(id:string,key?:string){
 const loadouts=key?{[id]:[key,...defaultLoadout(id).filter((k:string)=>k!==key)].slice(0,4)}:{};
 const d:any=new Duel(id,'droplet','practice',events,[],{random:()=>.5,partners:{[id]:{level:30}},loadouts});
 d.ai=Infinity;d.p.aura=100;d.p.burst=100;d.e.max=d.e.hp=1e6;return d;
}
const finite=(p:any,label:string)=>{for(const k of ['dx','dy','rot','sx','sy','ghosts','frame'])assert.ok(Number.isFinite(p[k]),label+' '+k);assert.ok(p.frame>=0&&p.frame<8);assert.ok(Math.abs(p.dx)<.4&&Math.abs(p.dy)<.4&&Math.abs(p.sx)>.2&&p.sy>.5,label+' stays readable');};
// The visible sequence: the poses shown from start to finish.
function sequence(d:any){const a=d.p.act,seen:string[]=[];while(d.p.act===a&&seen.length<60){const p:any=actionPose(d.p.id,a,d.p.basicCount);if(p){finite(p,d.p.id);const k=p.clip.slice(-1)+(p.frame+1);if(p.clip!=='pose-r'&&seen.at(-1)!==k)seen.push(k);}d.update(1/120);}return seen;}

const ROSTER=()=>Object.keys(TRACKS).filter(id=>id!=='uvee-astral');
test('every Monari is choreographed with its own drawn poses, and so is Astral Bloom',()=>{
 for(const id of [...Object.keys(monari),'uvee-astral']){assert.ok(choreographed(id),id);
  for(const sheet of [...sheetsFor(id)].map(code=>'pose-'+code))for(let n=1;n<=8;n++)assert.ok(existsSync(`tools/hd-art/battle-poses/keys/${id}/${sheet}/0${n}.webp`),id+' '+sheet+' '+n);
  assert.ok(posesUsed(id).length>=13,id+' uses most of its sixteen poses, got '+posesUsed(id).length);}
});
test('tracks only name poses, motions and gaits that exist',()=>{
 for(const [id,s] of Object.entries(TRACKS) as any){for(const text of [...s.basic,s.charged,s.burst,...Object.values(s.moves),s.shoot,s.strike,s.ram,s.breath,s.field,s.wave].filter(Boolean)){
  const t:any=parseTrack(text);assert.ok(t.wind.length&&t.hits.length&&t.end.length,id+' '+text);
  for(const b of [...t.wind,...t.pre,...t.hits,...t.end]){for(const pose of [b.pose,b.lead?.pose].filter(Boolean))assert.match(pose,new RegExp('^['+sheetsFor(id)+'][1-8]$'),id+' '+text);assert.ok(Object.hasOwn(MOTIONS,b.motion),id+' motion '+b.motion);}
  if(t.run?.pose==='r')assert.ok(sheetsFor(id).includes('r'),id+' has a run cycle');else if(t.run)assert.ok(Object.hasOwn(GAITS,t.run.gait),id+' gait '+t.run.gait);}}
});
test('the basic attack, charged attack, four techniques and Soul Burst all look different on every Monari',()=>{
 for(const id of ROSTER()){const shown=new Map<string,string>();
  for(const input of ['strike','heavy','tech0','tech1','tech2','tech3','signature']){const d=duel(id);assert.ok(d.move(input),id+' '+input);const seq=sequence(d).join(' ');assert.ok(seq,id+' '+input);assert.ok(!shown.has(seq),id+': '+input+' repeats '+shown.get(seq));shown.set(seq,input);}
 }
});
test('repeated basic attacks change from one to the next',()=>{
 for(const id of ROSTER()){const d=duel(id),texts=new Set();for(let n=1;n<=3;n++){d.attack(d.p,'strike');texts.add(trackFor(id,d.p.act,n));d.p.act=null;}assert.equal(texts.size,3,id);}
});
test('each blow is showing its hit pose on its own contact, and each blast on its own release',()=>{
 for(const id of ROSTER())for(const input of ['strike','tech0','tech1','tech2','tech3','signature']){
  const d=duel(id);d.move(input);const a=d.p.act,text=trackFor(id,a,d.p.basicCount);if(!text||a.throwAt)continue;
  const hits=parseTrack(text).hits,marks=a.kind==='projectile'?a.shots:a.contacts;a.phase='attack';
  assert.deepEqual(hitTimes(a).map((t:number,i:number)=>t<marks[i]&&marks[i]-t<=.046),marks.map(()=>true));
  marks.forEach((at:number,i:number)=>{a.t=(at+.001)*a.duration;const p:any=actionPose(id,a,d.p.basicCount),want=hits[i%hits.length].pose;assert.equal(p.clip.slice(-1)+(p.frame+1),want,id+' '+input+' hit '+i);});
 }
});
test('choreography never touches the simulation',()=>{
 for(const id of ['miko','pangnor','uvee']){const a=duel(id),b=duel(id);for(const d of [a,b])d.move('tech2');for(let n=0;n<360;n++){a.update(1/120);b.update(1/120);const before=JSON.stringify(b.p.act);actionPose(id,b.p.act,1);restPose(id,{clock:b.clock});assert.equal(JSON.stringify(b.p.act),before);}assert.equal(a.e.hp,b.e.hp);assert.equal(a.p.aura,b.p.aura);}
});
test('every learnable technique has a body animation, and resting, hurt and knockout poses stay finite',()=>{
 for(const id of ROSTER()){
  for(const t of moveLibrary(id).filter((t:any)=>t.available)){const d=duel(id,t.id);if(!d.move('tech0'))continue;const seq=sequence(d);if(!/^move-(sword|reviewed)/.test(t.animationClip||''))assert.ok(seq.length>=1,id+' '+t.id);}
  for(let n=0;n<40;n++){const k=n/20;for(const state of [{clock:k},{clock:k,charging:k},{clock:k,hurt:.25-k/8},{clock:k,reeling:k/6},{clock:k,down:k},{clock:k,won:k}])finite(restPose(id,state as any),id);}
 }
});
test('physical attackers fight physically and special attackers specially',()=>{
 for(const [id,type] of Object.entries(ARCHETYPE)){const m=monari[id],count=(c:string)=>m.techniques.filter((t:any)=>t.category===c).length;assert.equal(m.archetype,type);
  if(type==='Physical'){assert.ok(m.stats.attack>m.stats.specialAttack+9,id);assert.ok(count('Physical')>=3,id+' natural kit is physical');assert.equal(m.burstCategory,'Physical');}
  if(type==='Special'){assert.ok(m.stats.specialAttack>m.stats.attack,id);assert.ok(count('Physical')<=1,id+' natural kit is special');assert.equal(m.burstCategory,'Special');}
  if(type==='Balanced'){assert.ok(count('Physical')>=1&&count('Special')>=1,id+' mixes both');}
 }
 assert.equal(monari.miko.techniques.filter((t:any)=>t.category==='Special').length,0,'Miko has no natural special attack');
 assert.ok(moveLibrary('miko').filter((t:any)=>t.available&&t.category==='Special').length<=3,'and can only pick up a couple');
 assert.deepEqual(monari.flarepaw.techniques.map((t:any)=>t.category).sort(),['Physical','Physical','Special','Special']);
});
test('Miko never opens his hand: every blow is a fist, a kick or his sword',()=>{
 const s:any=TRACKS.miko;for(const text of [...s.basic,s.charged,s.burst,...Object.entries(s.moves).filter(([k])=>k!=='miko-inner-stillness').map(([,v])=>v),s.strike,s.ram] as string[])for(const h of parseTrack(text).hits)assert.ok(['punch','kick','blade'].includes(h.effect),text);
});
test('one retired move no longer wipes the rest of a saved loadout',async()=>{
 const {normalizeLoadout}=await import('../v2/loadouts.js');const kept=['miko-0','miko-2','miko-3'];
 const fixed=normalizeLoadout('miko',[...kept,'library-light-2'],30);assert.deepEqual(fixed.slice(0,3),kept);assert.equal(fixed[3],'miko-1');
});
const run=(d:any,seconds:number)=>{for(let n=0;n<seconds*120;n++)d.update(1/120);};
test('every natural move lands the way its label says',()=>{
 for(const id of Object.keys(monari))for(let i=0;i<4;i++){
  const probe=duel(id),t=probe.p.techniques[i],type=moveType(monari[id],t);if(!t.power||['guard','heal'].includes(type))continue;
  const still=duel(id);still.move('tech'+i);run(still,5);
  if(type==='stand'){assert.equal(still.e.hp,still.e.max,id+' '+t.name+' stays home');
   // Pressed as the opponent sets off, it catches them on the way in.
   const d=duel(id);d.e.aura=100;d.startAction(d.e,'strike');run(d,.12);assert.ok(d.move('tech'+i),id);run(d,1.2);assert.ok(d.e.hp<d.e.max,id+' '+t.name+' catches a runner');assert.equal(d.p.hp,d.p.max,id+' '+t.name+' beats the run-up');
  }else assert.ok(still.e.hp<still.e.max,id+' '+t.name+' lands');
 }
});
test('every kit mixes a run-up, a counter and something from range',()=>{
 for(const [id,m] of Object.entries(monari) as any){const types=kitTypes(m);for(const want of [['rush'],['stand'],['long','ground','mid']])assert.ok(want.some(t=>types.includes(t)),id+' lacks '+want.join('/')+': '+types.join(' '));}
});
test('a counter only counts against someone still running in, and hits harder for it',()=>{
 const hit=(setup:(d:any)=>void)=>{const d=duel('miko');setup(d);const hp=d.e.hp;d.move('tech1');run(d,2);return {lost:hp-d.e.hp,said:said(d)};},said=(d:any)=>d.said;
 const watch=(d:any)=>{const push=d.pop.push.bind(d.pop);d.said=[];const damage=d.damage.bind(d);d.damage=(...a:any[])=>{const r=damage(...a);d.said.push(...d.pop.map((p:any)=>p.text));return r;};void push;};
 const standing=hit(d=>{watch(d);d.e.x=d.e.homeX=.46;}),running=hit(d=>{watch(d);d.startAction(d.e,'strike');run(d,.12);});
 assert.ok(standing.lost>0&&running.lost>standing.lost);assert.ok(running.said.some((s:string)=>s.startsWith('COUNTER')));assert.ok(!standing.said.some((s:string)=>s.startsWith('COUNTER')));
});
test('a quick tap is Neutral unless the body itself is its element',()=>{
 for(const id of ['sparail','lavyke','droplet','pangnor']){const d=duel(id);d.move('strike');assert.equal(d.p.act.element,'neutral',id);}
 for(const [id,element] of [['flarepaw','fire'],['uvee','cosmic'],['umbrelette','dark']]){const d=duel(id);d.move('strike');assert.equal(d.p.act.element,element,id);}
 const s=duel('sparail');s.move('tech2');assert.equal(s.p.act.element,'thunder');
});
test('Astral Bloom never falls back to the everyday Uvee',()=>{
 const d=duel('uvee');d.p.formTime=8;for(const input of ['strike','heavy','tech0','tech1','tech3']){d.p.act=null;d.p.cooldowns=[0,0,0,0];d.p.aura=100;d.attack(d.p,input.startsWith('tech')?d.p.techniques[Number(input[4])].clip:input,input.startsWith('tech')?d.p.techniques[Number(input[4])]:null);for(let n=0;n<200&&d.p.act;n++){assert.ok(d.bodyPose(d.p,d.e,'uvee-astral'),input);d.update(1/120);}}
 assert.deepEqual(sheetsUsed('uvee-astral'),['pose-a','pose-b']);
});
test('Move animator edits play in place of the shipped poses, and broken ones never do',async()=>{
 const {savePoseEdit}=await import('../v2/pose-edits.js');const {trackFor,drawnTrack,validTrack}=await import('../v2/choreo.js');
 const d=duel('sproutodon');d.move('tech2');const act=d.p.act,shipped=drawnTrack('sproutodon',act);assert.equal(trackFor('sproutodon',act),shipped);
 const mine=shipped.replace(/^\S+/,'c2');savePoseEdit('sproutodon','vine-snare',mine);assert.equal(trackFor('sproutodon',act),mine);
 for(const broken of ['| | | c3 | b1','c1 | | | | b1','x9 | | | c3 | b1','c1 | | | c3.nope | b1','t1 | | | c3 | b1','c1 | c3 | b1']){assert.ok(!validTrack('sproutodon',broken),broken);savePoseEdit('sproutodon','vine-snare',broken);assert.equal(trackFor('sproutodon',act),shipped);}
 savePoseEdit('sproutodon','vine-snare','');assert.equal(trackFor('sproutodon',act),shipped);
 for(const [id,s] of Object.entries(TRACKS) as any)for(const text of [...s.basic,s.charged,s.burst,...Object.values(s.moves)])assert.ok(validTrack(id,text),id+' '+text);
});
test('only the ground smash shows Sproutodon’s mean face',()=>{
 const s=TRACKS.sproutodon,smash=/c[1-5]/;for(const [key,text] of Object.entries({...s.moves,charged:s.charged,basic:s.basic.join(' '),rest:[s.ready,s.guard,s.hurt,s.win,s.dodge,s.charge].join(' ')}) as any)assert.equal(smash.test(text),key==='vine-snare',key);
});
