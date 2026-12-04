import {defaultLoadout} from '../loadouts.js';
import {outlineCel} from '../cel-outline.js';
import {getOutlineWidth} from '../art-settings.js';
export function createMovePreview(){let serial=0;
 return {stop(){serial++;},async play({id,move,canvas,status,sources,spacing='normal',onDone=()=>{}}){
 const token=++serial,root=id==='uvee-astral'?'uvee':id;
 status.textContent='Loading body animation and move effects…';
 try{
 const [{Duel},{warmDuel,warmAction}]=await Promise.all([import('../duel.js'),import('../frame-cache.js')]);
 const clip=move.animationClip||move.clip||'basic';
 const images=sources?await Promise.all(sources.map(async src=>{const img=new Image();img.crossOrigin='anonymous';img.src=src;await img.decode();return outlineCel(img,getOutlineWidth(id));})):null;
 await Promise.all([warmDuel(root),warmDuel('droplet'),warmAction(id,clip)]);if(token!==serial||!canvas.isConnected)return;
 const chosen=move.id!=='basic'&&!move.input,loadout=chosen?[move.id,...defaultLoadout(root).filter(k=>k!==move.id)].slice(0,4):null;
 const d=new Duel(root,'droplet','practice',{hint(){},finish(){}},[],{random:()=>.5,partners:{[root]:{level:Math.max(10,move.level||1)}},loadouts:loadout?{[root]:loadout}:{},artFrames:images?{[clip]:images}:null});
 d.ai=Infinity;if(id==='uvee-astral')d.p.formTime=10;d.p.aura=100;d.e.max=d.e.hp=10000;if(spacing==='near')d.e.homeX=d.e.x=.50;
 const previewGuard = move.id==='umbrelet-coil-guard';
 if(previewGuard){
   d.e.homeX=d.e.x=.53;
   d.attack(d.e,'cast',{...d.e.techniques[1],clip:'cast',category:'Special',kind:'projectile',power:24,shots:[.55],duration:.8});
 }
 if(move.input==='signature')d.p.burst=100;d.move(move.input||(chosen?'tech0':'strike'));canvas.hidden=false;status.textContent='Preview only · body animation plus live move effects. No progress or published art changes.';
 const ctx=canvas.getContext('2d');let last=performance.now(),elapsed=0;
 const tick=now=>{if(token!==serial||!canvas.isConnected)return;const dt=Math.min(.05,(now-last)/1000);last=now;elapsed+=dt;d.update(dt);d.draw(ctx,900,480,480);if(elapsed<7&&(d.p.act||d.projectiles.length||elapsed<1.5))requestAnimationFrame(tick);else{status.textContent=previewGuard?'Eclipse Coil · '+(d.p.max-d.p.hp)+' damage taken from the incoming Special attack.':'Preview complete · '+(d.e.max-d.e.hp)+' damage. Body art, move effects and combat timing remain separate.';onDone();}};requestAnimationFrame(tick);
 }catch(e){if(token===serial){status.textContent=e.message;onDone();}}
 }};
}
