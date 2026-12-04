import {readFile, writeFile, mkdir} from 'node:fs/promises';
import sharp from 'sharp';

// Apply reviewed individual cels after procedural legacy/technique generation.
// Sources and move assignments are explicit, so rebuilds cannot erase the work.
// `cels` names a cleaned copy of a take; the approved masters stay under `source`.
async function umbreletNeutral(height) {
  const figure=await sharp('tools/hd-art/umbrelet/base.png').trim({threshold:3}).resize({height:Math.round(height)}).png().toBuffer();
  const size=await sharp(figure).metadata();
  return sharp({create:{width:512,height:512,channels:4,background:'#0000'}})
    .composite([{input:figure,left:Math.round(256-size.width/2),top:450-size.height}]).png().toBuffer();
}

export async function applyMagiArt() {
  const root='tools/hd-art/magi-dec01';
  const selections=JSON.parse(await readFile(root+'/selection.json','utf8'));
  for(const take of selections) {
    for(const [clip,action] of Object.entries(take.clips)) {
      for(const target of action.targets) {
        const dest='v2/assets/hd/'+(take.human?'bonders/':'')+take.character+'/'+target;
        await mkdir(dest,{recursive:true});
        for(let i=0;i<action.frames.length;i++) {
          const n=String(i+(action.first??1)).padStart(2,'0');
          // Zero returns the authored pose to the supplied unarmed starting design.
          const selected=action.frameOrderByTarget?.[target]?.[i];
          const source=selected===0
            ? await umbreletNeutral(take.height)
            : await readFile(root+'/cels/'+(take.cels??take.source)+'/'+clip+'/'+(selected?String(selected).padStart(2,'0'):n)+'.png');
          await writeFile(dest+'/'+n+'.webp',await sharp(source).webp({quality:94,alphaQuality:100}).toBuffer());
        }
      }
    }
    if(take.human){
      const path='v2/assets/hd/bonders/'+take.character+'/locomotion.json';
      let record={clips:{}};
      try{record=JSON.parse(await readFile(path,'utf8'));}catch{}
      for(const [clip,action] of Object.entries(take.clips))record.clips[clip]={source:'Director OS MAGI-2 / '+take.source,source_frames:action.frames.slice(1),idle:action.frames[0],frames:action.frames.length-1,mirror:!!action.mirror};
      await writeFile(path,JSON.stringify(record,null,2)+'\n');
    }
  }
}
