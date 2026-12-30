import './balance-dom.mjs';import test from 'node:test';import assert from 'node:assert/strict';import {Duel} from '../v2/duel.js';import {Coach,STEPS,trainingConfig} from '../v2/training.js';
const box=()=>({className:'',innerHTML:'',setAttribute(){},remove(){},classList:{add(){},remove(){}}});
test('Tamara’s lesson can be finished with every starter, and nobody loses it',()=>{
 (globalThis as any).document.createElement=box;
 for(const id of ['flarepaw','droplet','sproutodon','umbrelette','mu','inferx']){
  let done=false;const d:any=new Duel(id,'vivix','practice',{hint(){},finish(){}} as any,[],{practice:trainingConfig({level:5,bondLevel:1})} as any),root:any={append(){},dataset:{}};d.coach=new Coach(d,root,()=>{done=true;});
  for(let t=0;t<120*90&&!done;t++){const s=STEPS[d.coach.step];if(t%30===0&&s&&!d.coach.wait){if(s.key==='strike')d.move(d.coach.step?'heavy':'strike');if(s.key==='tech')d.move('tech0');if(s.key==='signature')d.move('signature');}if(s?.key==='guard'&&d.e.act&&!d.p.act)d.move('guard');if(d.p.act?.move==='guard')d.guardHeld=true;else d.guardHeld=false;d.update(1/120);d.coach.tick(1/120);}
  assert.ok(done,id+' stuck on step '+(d.coach.step+1));assert.ok(d.p.hp>0);
 }
});
