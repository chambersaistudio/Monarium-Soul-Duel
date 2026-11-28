import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { frameSVG, CLIPS } from './model.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const out=path.join(root,'v2/assets/hd/sproutodon');
for(const clip of CLIPS){
  const dir=path.join(out,clip);
  await mkdir(dir,{recursive:true});
  for(let frame=0;frame<8;frame++){
    const file=path.join(dir,String(frame+1).padStart(2,'0')+'.webp');
    await sharp(Buffer.from(frameSVG(clip,frame)),{density:144}).resize(512,512)
      .webp({quality:89,alphaQuality:100,effort:5}).toFile(file);
  }
}
await sharp(Buffer.from(frameSVG('idle',0,true)),{density:144}).resize(512,512)
  .webp({quality:91,alphaQuality:100,effort:5}).toFile(path.join(out,'portrait.webp'));
if(process.argv.includes('--sheet')){
  const cells=await Promise.all(CLIPS.flatMap((clip,y)=>Array.from({length:8},async(_,x)=>({
    input:path.join(out,clip,String(x+1).padStart(2,'0')+'.webp'),
    left:x*512,top:y*512
  }))));
  const output=process.argv[process.argv.indexOf('--sheet')+1] || 'sproutodon-sheet.webp';
  await writeFile(output,await sharp({create:{width:4096,height:CLIPS.length*512,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite(cells).webp({quality:94,alphaQuality:100,effort:4}).toBuffer());
  await writeFile(output+'.json',JSON.stringify({cell:{width:512,height:512},anchor:[256,450],columns:8,rows:CLIPS},null,2)+'\n');
}
