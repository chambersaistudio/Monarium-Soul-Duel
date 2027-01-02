import test from 'node:test';
import assert from 'node:assert/strict';
import './balance-dom.mjs';
import {talkLayout} from '../v2/cinema/talk.js';
import {BEATS} from '../v2/cinema/summit.js';
import {BEATS as GATE,COLUMN} from '../v2/cinema/gate.js';
// "The whole box is full width, and it's covering his face" (creator, Jan 2).
test('on a phone held sideways the words and the answers keep to the left and off the face',()=>{
 for(const [beats,column,edge] of [[BEATS,undefined,.50],[GATE,COLUMN,.46]] as any)for(const [id,b] of Object.entries(beats) as any){if(!b.line)continue;for(const [w,h] of [[852,393],[740,360],[932,430]]){
  const n=b.answers?.length||0,{box,answers}=talkLayout(w,h,n,b.line.text,false,column) as any;assert.ok(box.x+box.w<=w*edge,id);assert.ok(box.h<=h*.42,id+' '+box.h);
  for(const a of answers){assert.ok(a.x+a.w<=w*edge&&a.y>=h*.1&&a.y+a.h<=h,id);assert.ok(a.h>=40);assert.ok(!box.h||a.y+a.h<=box.y,id+' answers lie above the words');}}}});
