import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import test from 'node:test';
import sharp from 'sharp';

async function bounds(path:string){
 const png=await readFile(path),{data,info}=await sharp(png).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 let left=512,top=512,right=0,bottom=0,clear=0,solid=0;
 for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++){
  if(data[(y*info.width+x)*4+3]!>32){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);solid++;}else clear++;
 }
 return {left,top,right,bottom,width:info.width,height:info.height,clear,solid,hash:createHash('sha256').update(png).digest('hex')};
}

test('Flame Rush keys retain alpha and a registered low body with distinct grounded and airborne limbs',async()=>{
 const poses=await Promise.all(['rush','bound'].map(n=>bounds('tools/hd-art/techniques/keys/lavyke-'+n+'.webp')));
 for(const p of poses){assert.equal(p.width,512);assert.equal(p.height,512);assert.ok(p.clear>512*512*.6);assert.ok(p.solid>8000);assert.ok(p.left>=40&&p.right<=470);assert.ok(p.top>230);assert.ok(p.bottom<=450);}
 assert.equal(poses[0].bottom,449);assert.ok(poses[1].bottom<poses[0].bottom-10);assert.notEqual(poses[0].hash,poses[1].hash);
});

test('the produced eight-cel rush uses low tackle phases and fits its original transparent canvas',async()=>{
 const frames=await Promise.all(Array.from({length:8},(_,i)=>bounds('v2/assets/hd/lavyke/tech-0/'+String(i+1).padStart(2,'0')+'.webp')));
 for(const p of frames){assert.equal(p.width,512);assert.equal(p.height,512);assert.ok(p.clear>512*512*.4);assert.ok(p.solid>1000);assert.ok(p.left>0&&p.right<511&&p.top>0&&p.bottom<511,'full silhouette has transparent boundary');}
 assert.equal(new Set(frames.map(f=>f.hash)).size,8);
 for(const i of [1,2,3,4,5])assert.ok(frames[i]!.top>220,'rush phase '+(i+1)+' is a low physical posture');
 assert.ok(frames[0]!.top<frames[2]!.top-40,'windup and bound have genuinely different silhouettes');
});
