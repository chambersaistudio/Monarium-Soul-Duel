import test from 'node:test';
import assert from 'node:assert/strict';
import {drawLiveActionFX, drawLiveBackFX, drawLiveProjectile, drawLiveImpact} from '../v2/battle-art.js';
Object.assign(globalThis,{Image:class{},Audio:class{play(){return Promise.resolve()}pause(){}},document:{addEventListener(){}}});
function canvas(){
 const calls:any[]=[];const ctx:any=new Proxy({globalAlpha:1},{get(target:any,key:string){if(key in target)return target[key];return (...args:any[])=>{for(const arg of args)if(typeof arg==='number')assert.ok(Number.isFinite(arg),key+' must use finite geometry');calls.push([key,...args]);};},set(target:any,key:string,value:any){calls.push([key,value]);target[key]=value;return true;}});
 return {ctx,calls};
}
async function action(id:string,slot:number){
 const {Duel}=await import('../v2/duel.js');
 const d:any=new Duel(id,'miko','practice',{hint(){},finish(){}},[],{random:()=>.5});d.ai=Infinity;d.aura=100;d.move('tech'+slot);
 return {d,a:d.p.act};
}
function render(d:any,a:any,ctx:any){const args={actor:d.p,action:a,x:100,y:300,aimX:410,groundY:300,size:220,span:500,time:.73};drawLiveBackFX(ctx,args);drawLiveActionFX(ctx,args);}
test('each starter technique has a distinct effect, even when sharing a casting cel',async()=>{
 for(const id of ['flarepaw','droplet','sproutodon']){
  const motifs=[];
  for(let slot=0;slot<4;slot++){
   const {d,a}=await action(id,slot),{ctx,calls}=canvas();
   a.phase='attack';a.t=a.duration*.50;
   if(a.kind==='projectile')drawLiveProjectile(ctx,{actor:d.p,action:a,vx:.85},240,205,32,.73);else render(d,a,ctx);
   assert.ok(calls.length>10,id+'/'+slot+' needs a developed motif');motifs.push(JSON.stringify(calls));
  }
  assert.equal(new Set(motifs).size,4,id+' techniques must look different');
 }
});
test('ground vines stay at the aimed region after the opponent leaves; rendering cannot create damage',async()=>{
 const {d,a}=await action('sproutodon',2);a.t=a.duration*.62;
 d.e.x=.15;const before=JSON.stringify(d),{ctx,calls}=canvas();render(d,a,ctx);
 assert.deepEqual(calls.find(c=>c[0]==='translate'),['translate',410,300]);
 assert.ok(calls.filter(c=>c[0]==='quadraticCurveTo').length>=12,'vines carry painted leaf shapes rather than plain lines');
 assert.equal(JSON.stringify(d),before);
});
test('projectile artwork follows the supplied live location in either direction without mutating the shot',async()=>{
 const {d,a}=await action('flarepaw',2);
 for(const vx of [-.85,.85]){
  const shot={actor:d.p,action:a,vx},before=JSON.stringify(shot),{ctx,calls}=canvas();
  drawLiveProjectile(ctx,shot,317,149,28,1.2);
  assert.deepEqual(calls.find(c=>c[0]==='translate'),['translate',317,149]);
  assert.ok(calls.some(c=>c[0]==='scale'&&c[1]===Math.sign(vx)&&c[2]===1));
  assert.equal(JSON.stringify(shot),before);
 }
});
test('all live effects remain finite through startup, approach, release and recovery',async()=>{
 const {monari}=await import('../v2/data.js');
 for(const id of Object.keys(monari))for(let slot=0;slot<4;slot++){
  const {d,a}=await action(id,slot);
  for(const t of [0,.18,.3,.50,.62,.8,1]){
   const {ctx}=canvas();a.t=t*a.duration;a.phase=t<.3?'approach':'attack';a.released=t>=.3;render(d,a,ctx);
   if(a.kind==='projectile')drawLiveProjectile(ctx,{actor:d.p,action:a,vx:-.85},140,220,20,t);
   drawLiveImpact(ctx,{id,life:.2*(1-t)},140,220,500);
  }
 }
});
test('Vine Lash follows local reach while the body strike keeps its compact contact effect',async()=>{
 const {d,a}=await action('sproutodon',0);a.phase='attack';a.t=(a.contact+.02)*a.duration;
 const vine=canvas();render(d,a,vine.ctx);
 assert.ok(vine.calls.some(c=>c[0]==='bezierCurveTo'),'connected leafy lash');
 d.p.act=null;d.startAction(d.p,'strike');const basic=d.p.act;basic.phase='attack';basic.t=.52*basic.duration;
 const bump=canvas();render(d,basic,bump.ctx);
 assert.ok(!bump.calls.some(c=>c[0]==='bezierCurveTo'),'basic remains a compact body strike');
});
