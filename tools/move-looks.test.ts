// The creator's rule (Dec 30): two moves with different names never look the same.
import './balance-dom.mjs';
import test from 'node:test';import assert from 'node:assert/strict';
const load=async()=>{const {trackFor,choreographed}=await import('../v2/choreo.js'),{practiceLibrary}=await import('../v2/practice-moves.js'),{monari}=await import('../v2/data.js') as any,shots=await import('../v2/fx/shots.js') as any,{lookOf,LOOKS}=await import('../v2/fx/looks.js') as any,{STAGES}=await import('../v2/stages.js') as any,{techniqueIdentity}=await import('../v2/technique-identity.js') as any; return {trackFor,choreographed,practiceLibrary,monari,shots,lookOf,LOOKS,STAGES,techniqueIdentity,ids:Object.keys(monari)};};
const kindOf=(t:any)=>t.kind||(t.shots||['bolt','twins','wave','breath','feather','beam','slash'].includes(t.motion)?'projectile':'melee');
// Which drawing a shot really gets: a feather or beam without its own art is drawn as a bolt.
const shotArt=(shots:any,id:string,act:any)=>{const m=shots.motionOf(id,act),style=shots.styleOf(id,act);if(m==='twins'&&(style==='shadow'||!style))return 'bolt';return ['twins','wave','breath','slash'].includes(m)?m:m==='feather'&&shots.commonShot(id,act)?'quill':'bolt';};
test('no two moves share an effect: same drawing and same pattern',async()=>{const {practiceLibrary,shots,lookOf,techniqueIdentity,ids}=await load();
 const seen=new Map<string,Map<string,string>>();
 for(const id of ids)for(const t of practiceLibrary(id) as any[]){const kind=kindOf(t);if(kind==='melee')continue;const act={technique:t,element:t.element,move:'tech0',kind},gem=kind==='area'&&shots.GEM.has(id)&&['Stone','Cosmic'].includes(t.element)?'crystal':'';
  const key=[kind,t.web?'web':t.shade?'shade':t.zone?'zone '+t.zone.type:t.pin?'pin':t.orbs?'orbs':t.blast?JSON.stringify(t.blast):'',t.grand||'',kind==='projectile'?(shots.styleOf(id,act)||id)+' '+shotArt(shots,id,act):t.element+' '+(t.look||gem),lookOf(t)].join(' / ');
  if(!seen.has(key))seen.set(key,new Map());seen.get(key)!.set(techniqueIdentity(t),t.name);}
 for(const [key,moves] of seen)assert.equal(moves.size,1,[...moves.values()].join(' and ')+' look the same ('+key+'). Give one its own pattern in v2/fx/looks.js.');
});
test('no two attacks of one Monari share a body: every form has its own way for each',async()=>{const {trackFor,choreographed,practiceLibrary,STAGES,ids}=await load();
 for(const id of ids)for(const body of new Set([id,...(STAGES[id]||[]).map((s:any)=>s.id)].filter(b=>b&&choreographed(b)))){const seen=new Map<string,string>();
  for(const t of practiceLibrary(id) as any[]){const kind=kindOf(t);if(!['melee','area'].includes(kind)||/umbrel/.test(t.id))continue;const track=kind+trackFor(body,{technique:t,move:'tech0',kind} as any);assert.ok(!seen.has(track),`${body}: ${t.name} and ${seen.get(track)} are the same animation`);seen.set(track,t.name);}}
});
test('every pattern in the table belongs to a real move',async()=>{const {practiceLibrary,LOOKS,ids}=await load();
 const real=new Set(ids.flatMap(id=>(practiceLibrary(id) as any[]).flatMap(t=>[t.id,t.variantOf])));for(const key of Object.keys(LOOKS))assert.ok(real.has(key),key+' is not a move');
});
