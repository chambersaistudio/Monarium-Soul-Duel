import './balance-dom.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {BEATS as STORY} from '../v2/story/chapters.js';
import {BEATS,FILM,FIRST,YOURS,gateArt} from '../v2/cinema/gate.js';
import {SECONDS,MOUTHS} from '../v2/cinema/voices.js';
import {PILLAR_POSTS} from '../v2/story/engine.js';
import {walkable} from '../v2/maps/build.js';
const gate=BEATS as any,line=(STORY as any[]).find(b=>b.id==='lucian').say[0];
const walk=(pick:number)=>{const out:string[]=[];let id=FIRST as string|null;for(let i=0;id&&i<40;i++){const b=gate[id];if(b.line)out.push(b.line.text);id=b.answers?b.next[pick]:b.next;}return out;};
test('the movie and the plain lines say the same words, for both answers',()=>{
 assert.equal(line[0],'scene');
 for(const pick of [0,1]){const plain=line[2].flatMap((l:any)=>l[0]==='show'?[]:l[0]==='ask'?[l[1][pick][0],...l[1][pick][1].map((a:any)=>a[1])]:[l[1]]);assert.deepEqual(walk(pick),plain);}
 const ask=line[2].find((l:any)=>l[0]==='ask')[1];assert.deepEqual(gate.kept.picks,ask.map((a:any)=>a[2]));assert.deepEqual(gate.kept.answers,ask.map((a:any)=>a[0]));});
test('every picture and every voice of the scene is there',()=>{
 for(const url of Object.values(gateArt()) as string[])assert.ok(existsSync('.'+url),url);
 const book=readFileSync('v2/assets/cinema/film/lucian.book'),n=book.readUInt32LE(0),head=JSON.parse(book.subarray(4,4+n).toString());assert.equal(head.at.length,head.size.length);assert.equal(4+n+head.size.reduce((a:number,b:number)=>a+b,0),book.length);assert.ok(Math.abs(head.seconds-FILM.seconds)<.05);assert.ok(book.length<9e6);const waiting=readFileSync('docs/gameplay/VOICES.md','utf8');
 for(const [id,b] of Object.entries(gate) as any){if(b.voice&&!(SECONDS as any)[b.voice])assert.ok(waiting.includes('`'+b.voice+'` '+b.line.text),b.voice);else if(b.voice){assert.ok((SECONDS as any)[b.voice]>.5,b.voice);assert.ok((MOUTHS as any)[b.voice],b.voice);assert.ok(existsSync('v2/assets/cinema/voice/'+b.voice+'.mp3'));}if(YOURS.has(id))assert.equal(b.line.name,'You');}});
test('after the story Lucian waits for a rematch at the Moonwell, on dry ground',()=>{
 const spots=(PILLAR_POSTS as any);assert.ok(!spots.verge);const [who,x,y]=spots.moonwell[0];assert.equal(who,'lucian');assert.ok(walkable('moonwell',x,y));assert.ok(walkable('moonwell',x,y+20));});
