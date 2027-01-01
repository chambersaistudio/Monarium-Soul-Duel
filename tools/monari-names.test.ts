import assert from 'node:assert/strict';
import test,{before} from 'node:test';
const memory=new Map<string,string>();
Object.assign(globalThis,{Image:class{},Audio:class{},document:{addEventListener(){}},localStorage:{getItem:(k:string)=>memory.get(k)??null,setItem:(k:string,v:string)=>void memory.set(k,v),removeItem:(k:string)=>void memory.delete(k)}});
let names:any,monari:any,DEX:any,rarityOf:any,stageOf:any,RECIPES:any,promptFor:any,recipeFor:any,lineOf:any,REGIONS:any,rollEncounter:any;
before(async()=>{names=await import('../v2/monari-names.js');({monari}=await import('../v2/data.js') as any);({DEX}=await import('../v2/rpg.js') as any);({rarityOf}=await import('../v2/rarity.js') as any);({stageOf}=await import('../v2/stages.js') as any);
 ({RECIPES,promptFor,recipeFor,lineOf}=await import('../v2/admin/evolution.js') as any);({REGIONS,rollEncounter}=await import('../v2/regions.js') as any);});
test('a rename changes what people read everywhere and never an id',()=>{
 names.setPublishedNames({shadynt:'Pocketwisp',shadrift:'Duskreach',nobody:'Ghost',glacia:'<b>'});
 assert.equal(monari.shadynt.name,'Pocketwisp');assert.equal(stageOf('shadynt',2).name,'Duskreach');assert.equal(stageOf('shadynt',2).id,'shadrift');
 assert.equal(DEX.find((d:any)=>d.key==='shadrift').name,'Duskreach');assert.equal(monari.glacia.name,'Glacia');
 names.setDeviceName('shadynt','Trickling');assert.equal(monari.shadynt.name,'Trickling');names.setDeviceName('shadynt',null);assert.equal(monari.shadynt.name,'Pocketwisp');
 names.setPublishedNames({});assert.equal(monari.shadynt.name,'Shadynt');assert.equal(stageOf('shadynt',2).name,'Shadrift');
});
test('names are letters only, unique, and suggestions follow the element',()=>{
 for(const bad of ['','x','R2D2','a'.repeat(30),'<i>Hi</i>'])assert.throws(()=>names.cleanName(bad));
 assert.equal(names.cleanName('  Volt   Tigra '),'Volt Tigra');assert.equal(names.nameTaken('glacia','shadynt'),'glacia');assert.equal(names.nameTaken('Glacia','glacia'),null);
 for(const stage of [1,2,3]){const list=names.makeNames(['Ice','Cosmic'],stage);assert.equal(new Set(list).size,8);for(const n of list){assert.equal(names.cleanName(n),n);assert.equal(names.nameTaken(n),null);}}
});
test('the evolution editor offers the next empty stage and a complete prompt for each job',()=>{
 assert.deepEqual(lineOf(monari.glacia).map((s:any)=>[s.key,s.stage]),[['glacia',1],[null,2]]);assert.equal(lineOf(monari.shadynt).length,3);
 assert.equal(recipeFor(2,false,1),'grow');assert.equal(recipeFor(1,false,2),'young');assert.equal(recipeFor(2,true,2),'redraw');
 for(const recipe of Object.keys(RECIPES)){const text=promptFor(recipe,monari.glacia,2,1);assert.match(text,/outline/);assert.match(text,/Transparent background/);assert.ok(text.length<3000);}
});
test('the rarest Monari are only met in the hidden places',()=>{
 for(const [map,hidden,id] of [['meadow','skyrise','vivix-light'],['fen','moonwell','glacia'],['fen','moonwell','mu']]){const seen=(at:string,deep:boolean)=>new Set(Array.from({length:4000},(_,i)=>rollEncounter(at,()=>i/4000,deep).id));assert.ok(!seen(map,false).has(id));assert.ok(seen(hidden,true).has(id));assert.equal(rarityOf(id),'Ultra Rare');}
 assert.ok(REGIONS.fen.encounters.some(([id]:any)=>id==='shadynt'));
});
