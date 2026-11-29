import sharp from 'sharp';
import {mkdir} from 'node:fs/promises';
const root='tools/hd-art/field-beta/sources',dest='v2/assets/hd';
for(const [source,name]of [['forest','soulwood'],['coast','prism-coast']])await sharp(root+'/'+source+'.webp').webp({quality:92}).toFile(dest+'/world/'+name+'.webp');
for(const id of ['sera','obelisk_grunt']){
 await mkdir(dest+'/bonders/'+id+'/down',{recursive:true});
 const image=await sharp(root+'/'+id+'.webp').trim().resize({height:430}).png().toBuffer(),meta=await sharp(image).metadata();
 await sharp({create:{width:320,height:480,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite([{input:image,left:Math.round((320-meta.width)/2),top:456-meta.height}]).webp({quality:95,alphaQuality:100}).toFile(dest+'/bonders/'+id+'/down/00.webp');
 await sharp(root+'/'+id+'.webp').extract({left:370,top:0,width:520,height:520}).resize(512,512).webp({quality:95,alphaQuality:100}).toFile(dest+'/bonders/'+id+'/portrait.webp');
}
