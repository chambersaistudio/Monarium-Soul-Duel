// Register AI-painted individual pose keys, then expose timed cels using small
// floating/lean transforms. This is the existing simple-sprite workflow;
// no sheet is sliced and neither body nor camera is resized between frames.
import sharp from 'sharp';
import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
const root='tools/hd-art/uvee', dest='v2/assets/hd';
const clear={r:0,g:0,b:0,alpha:0};
const registers={idle:[850,260,270,130],cast:[740,300,270,140],strike:[610,330,270,140],heavy:[995,385,285,200],guard:[850,270,270,130],hurt:[820,290,270,135]};
// All painted keys use the same 1280px reference model; registrations use head
// landmarks, not tail bounds (tail swings must not shrink the character).
async function keyImage(source,clip){
 const [sx,sy,tx,ty]=registers[clip];
 const size=461; const scale=size/1280;
 const img=await sharp(source).resize(size,size).png().toBuffer();
 return sharp({create:{width:512,height:512,channels:4,background:clear}})
 .composite([{input:img,left:Math.round(tx-sx*scale),top:Math.round(ty-sy*scale)}]).png().toBuffer();
}
const sources={};
for(const cosmic of [false,true]){
 const id=cosmic?'uvee-astral':'uvee';sources[id]={};
 for(const clip of Object.keys(registers)){
  const name=clip==='idle'?(cosmic?'uvee_cosmic':'uveeBase'):'uvee_'+(cosmic?'cosmic_':'')+clip;
  sources[id][clip]=await keyImage(join(root,'keys',name+'.webp'),clip);
 }
 for(const clip of ['idle','strike','heavy','cast','guard','hurt','signature']){
  await mkdir(join(dest,id,clip),{recursive:true});
  for(let n=0;n<8;n++){
   const phase=n/8*Math.PI*2;
   const key=clip==='signature'?'cast':clip;
   const pose=clip==='idle'||clip==='guard'||clip==='hurt'?key:n<2?'idle':n>6?'idle':key;
   const dx=clip==='hurt'?-Math.sin(n/7*Math.PI)*4:Math.sin(phase)*1.5;
   const dy=Math.sin(phase)*3;
   const angle=clip==='heavy'?Math.sin(n/7*Math.PI)*3:Math.sin(phase)*.7;
   const png=sources[id][pose];
   const svg=`<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><image width="512" height="512" transform="translate(${dx},${dy}) rotate(${angle},270,300)" xlink:href="data:image/png;base64,${png.toString('base64')}"/></svg>`;
   await sharp(Buffer.from(svg)).webp({quality:92,alphaQuality:100}).toFile(join(dest,id,clip,String(n+1).padStart(2,'0')+'.webp'));
  }
 }
 const portraitSource=cosmic?'uvee_cosmic':'uveeBase';
 await sharp(join(root,'keys',portraitSource+'.webp')).extract({left:590,top:40,width:480,height:530}).resize(512,512,{fit:'contain',background:clear}).webp({quality:94,alphaQuality:100}).toFile(join(dest,id,'portrait.webp'));
}
await mkdir(join(dest,'bonders/erix/down'),{recursive:true});
const erix=await sharp(join(root,'keys/erixBase.webp')).trim().resize({height:430}).png().toBuffer();
const meta=await sharp(erix).metadata();
await sharp({create:{width:320,height:480,channels:4,background:clear}}).composite([{input:erix,left:Math.round((320-meta.width)/2),top:456-meta.height}]).webp({quality:95,alphaQuality:100}).toFile(join(dest,'bonders/erix/down/00.webp'));
await sharp(join(root,'keys/erixBase.webp')).extract({left:240,top:0,width:550,height:640}).resize(512,512,{fit:'contain',background:clear}).webp({quality:95,alphaQuality:100}).toFile(join(dest,'bonders/erix/portrait.webp'));
await writeFile(join(root,'registration.json'),JSON.stringify({canvas:[512,512],anchor:[256,450],scale:.36,headLandmarks:registers,clips:8,method:'AI-painted individual keys; small floating/lean transforms; no sheet slicing'},null,2)+'\n');
console.log('Exported 112 Uvee cels, two portraits, and Erix with Bontech.');
