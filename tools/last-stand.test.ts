import test from 'node:test';
import assert from 'node:assert/strict';
import './balance-dom.mjs';

// Luminox lies in the middle, Lucian stands right behind it and we stand in front, so that every look
// he has goes to it (creator, Jan 2).
test('Lucian stands behind Luminox and the player in front of it, in both scenes',async()=>{
 const {BEATS}=await import('../v2/story/chapters.js') as any,{BED}=await import('../v2/story/shows.js') as any;
 const both=['last','night'].map(id=>BEATS.find((b:any)=>b.id===id));
 for(const beat of both){
  const [,x,y]=beat.cast[0],[px,py]=beat.stand;
  assert.ok(Math.abs(x-BED[0])<6,'in one line');assert.ok(BED[1]-y>=30&&BED[1]-y<=44,'close behind, his face over its head');
  assert.ok(py>BED[1]+10&&Math.abs(px-BED[0])>30,'in front and never on top of it');assert.equal(beat.stand[2],px<BED[0]?'right':'left');
  for(const pose of beat.poses.lucian)if(pose)assert.equal(pose[1],'down','he looks down at it');
  for(const [who,,mood] of beat.say)if(who==='lucian'&&mood)assert.doesNotMatch(mood,/left|right|up/);}
 assert.deepEqual(both[0].cast,both[1].cast);assert.deepEqual(both[0].stand,both[1].stand);});
