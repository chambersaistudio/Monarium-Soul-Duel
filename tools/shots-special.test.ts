// The creator's rule (Dec 30): whatever flies at the opponent is a Special attack. Droplet's
// Aqua Bullet is the one exception, because that is his own thing.
import './balance-dom.mjs';
import test from 'node:test';import assert from 'node:assert/strict';
test('every projectile is Special, except Aqua Bullet',async()=>{
 const {ids}=await import('../v2/data.js') as any,{practiceLibrary}=await import('../v2/practice-moves.js') as any,{Duel}=await import('../v2/duel.js') as any;let shots=0;
 for(const id of ids)for(const t of practiceLibrary(id)){const d:any=new Duel(id,'miko','wild2',{hint(){},finish(){}},[],{});d.attack(d.p,t.clip,t);if(d.p.act.kind!=='projectile'||t.hex)continue;shots++;
  assert.equal(t.category,t.id==='aqua-splash'?'Physical':'Special',id+' '+t.name);}
 assert.ok(shots>150);
});
