import './balance-dom.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createSync,plan,fingerprint} from '../v2/cloud-sync.js';
import {createCampaign,selectStarter,writeCampaign} from '../v2/campaign.js';
import {readSlot,slotStorage,eraseSlot} from '../v2/saves.js';
const phone=()=>{const m=new Map<string,string>();return {getItem:(k:string)=>m.get(k)??null,setItem:(k:string,v:string)=>void m.set(k,String(v)),removeItem:(k:string)=>void m.delete(k)};};
const play=(disk:any,slot:number,wins:number,starter='flarepaw')=>{const s:any=readSlot(disk,slot)||(()=>{const n:any=createCampaign();selectStarter(n,starter);return n;})();s.wins=wins;writeCampaign(slotStorage(disk,slot),s);};
// The same rules as server/src/routes/players.ts, in memory.
const cloud=()=>{const all=new Map<string,Map<number,any>>();return (who:string)=>async(method:string,path:string,body?:any)=>{const mine=all.get(who)??all.set(who,new Map()).get(who)!,n=Number(path.match(/saves\/(\d)/)?.[1]),has=mine.get(n),ok=(b:any)=>({ok:true,status:200,body:structuredClone(b)}),no=(status:number)=>({ok:false,status,body:{rev:has?.rev}});
 if(path==='/me')return ok({name:'x',saves:[...mine].map(([slot,s])=>({slot,rev:s.rev}))});if(method==='GET')return has?ok(has):no(404);if(method==='DELETE'){if(has?.rev!==Number(path.split('rev=')[1]))return no(409);mine.delete(n);return ok({});}
 if((has?.rev??0)!==body.base)return no(409);const at=JSON.parse(JSON.stringify(body.data));mine.set(n,{rev:body.base+1,data:Object.fromEntries(Object.entries(at).reverse()),played:body.played,at:1});return ok({rev:body.base+1});};};
test('a game started as a guest goes into the account and comes out on another phone, both ways',async()=>{
 const server=cloud(),a=phone(),b=phone(),A=createSync({storage:a,api:server('corn'),player:'corn'}),B=createSync({storage:b,api:server('corn'),player:'corn'});
 play(a,1,3);play(a,3,7,'droplet');assert.deepEqual((await A.sync()).questions,[]);assert.deepEqual((await B.sync()).questions,[]);assert.equal(readSlot(b,1).wins,3);assert.equal(readSlot(b,3).starter,'droplet');
 play(b,1,4);assert.equal(await B.push(1),'saved');assert.equal(await B.push(1),'none','nothing new');await A.sync();assert.equal(readSlot(a,1).wins,4);assert.ok(A.safe()&&B.safe());
});
test('two phones played the same game: nothing is overwritten until the player has chosen',async()=>{
 for(const keepHere of [true,false]){const server=cloud(),a=phone(),b=phone(),A=createSync({storage:a,api:server('corn'),player:'corn'}),B=createSync({storage:b,api:server('corn'),player:'corn'});
  play(a,1,1);await A.sync();await B.sync();play(a,1,5);play(b,1,9);await A.push(1);assert.equal(await B.push(1),'conflict');const {questions}=await B.sync();assert.equal(questions.length,1);assert.equal(questions[0].here.wins,9);assert.equal(questions[0].away.data.wins,5);assert.equal(readSlot(b,1).wins,9,'still here');assert.ok(!B.safe());
  await B.choose(questions[0],keepHere);await A.sync();const want=keepHere?9:5;assert.equal(readSlot(a,1).wins,want);assert.equal(readSlot(b,1).wins,want);assert.deepEqual((await B.sync()).questions,[]);}
});
test('a friend signing in on the same phone never gets the other one’s game, and a guest game is asked about',async()=>{
 const server=cloud(),disk=phone(),corn=createSync({storage:disk,api:server('corn'),player:'corn'}),friend=createSync({storage:disk,api:server('friend'),player:'friend'});
 play(disk,1,8);await corn.sync();assert.deepEqual((await friend.sync()).questions,[]);assert.equal(readSlot(disk,1),null,'it is safe in Corn’s account');assert.equal((await server('friend')('GET','/me')).body.saves.length,0);
 await corn.sync();assert.equal(readSlot(disk,1).wins,8);play(disk,1,10);const {questions}=await friend.sync();assert.equal(questions.length,1,'not saved anywhere yet, so ask');assert.equal(readSlot(disk,1).wins,10);
});
test('a game is never swapped while somebody is in it, deleting is deliberate, and leaving clears only what is safe',async()=>{
 const server=cloud(),a=phone(),b=phone(),A=createSync({storage:a,api:server('corn'),player:'corn'});let open=true;const B=createSync({storage:b,api:server('corn'),player:'corn',playing:()=>open});
 play(a,1,1);await A.sync();open=false;await B.sync();play(a,1,2);await A.push(1);open=true;const {questions}=await B.sync();assert.equal(readSlot(b,1).wins,1);assert.equal(questions.length,1);open=false;await B.sync();assert.equal(readSlot(b,1).wins,2);
 eraseSlot(a,1);await A.erase(1);assert.equal((await server('corn')('GET','/me')).body.saves.length,0);play(b,2,3);await B.sync();B.leave();assert.equal(readSlot(b,2),null);
 assert.equal(plan({player:'x',local:null,cloud:null,mark:null}),'');assert.equal(fingerprint({a:1,b:[1,{c:2,d:3}]}),fingerprint({b:[1,{d:3,c:2}],a:1}));assert.notEqual(fingerprint({a:1}),fingerprint({a:2}));
});
test('a broken cloud save changes nothing',async()=>{const disk=phone(),bad=createSync({storage:disk,player:'corn',api:async(_m:string,p:string)=>({ok:true,status:200,body:p==='/me'?{name:'',saves:[{slot:1,rev:4}]}:{rev:4,data:{version:2}}})});await assert.rejects(bad.sync());assert.equal(readSlot(disk,1),null);});
