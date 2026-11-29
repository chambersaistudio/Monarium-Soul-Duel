import sharp from 'sharp';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {surveyIds} from '../../../v2/survey-species.js';
const root='tools/hd-art/survey-expansion/keys';
const names=['idle','strike','heavy','cast','hurt','guard','signature'];
let prepared;
export const produceSurveyArt=()=>prepared??=(async()=>{
 for(const id of surveyIds){
  const buffers=Object.fromEntries(await Promise.all(['neutral','attack'].map(async p=>[p,await sharp(await readFile(root+'/'+id+'-'+p+'.webp')).png().toBuffer()])));
  const dest='v2/assets/hd/'+id;await mkdir(dest,{recursive:true});
  await writeFile(dest+'/portrait.webp',await sharp(buffers.neutral).trim().resize(512,512,{fit:'contain',background:'#0000'}).webp({quality:95,alphaQuality:100}).toBuffer());
  for(const clip of names){await mkdir(dest+'/'+clip,{recursive:true});
   await Promise.all(Array.from({length:8},async(_,i)=>{
    const t=i/7,s=Math.sin(t*Math.PI),loop=Math.sin(i/8*Math.PI*2);let sx=1,sy=1,angle=0,dx=0,dy=0,key='neutral';
    if(clip==='idle'){sx=1+loop*.006;sy=1+loop*.009;if(id==='nimbli')dy=loop*4;}
    if(clip==='strike'){key=i>=2&&i<=5?'attack':'neutral';angle=[-2,-4,-1,5,7,3,-1,0][i];dx=[0,-3,0,5,7,3,1,0][i];}
    if(clip==='heavy'){key=i>=2&&i<=6?'attack':'neutral';sy=1-s*.035;angle=[-2,-6,-7,1,9,7,3,0][i];dy=-s*(id==='chipcub'||id==='lambeau'?1:7);}
    if(clip==='cast'){key=i>=2&&i<=6?'attack':'neutral';angle=-s*2;sy=1+s*.012;dx=-s*3;}
    if(clip==='hurt'){angle=[0,-7,-10,-7,-4,-2,-1,0][i];dx=-s*9;sy=1-s*.025;}
    if(clip==='guard'){sx=1+s*.015;sy=1-s*.055;angle=-s*3;}
    if(clip==='signature'){key=i>=1&&i<=6?'attack':'neutral';angle=Math.sin(t*Math.PI*2)*5;dy=-s*8;sx=1+s*.015;sy=1+s*.015;}
    // Render one individually addressable cel. No sprite-sheet slicing.
    const data=buffers[key].toString('base64');const svg='<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg"><g transform="translate('+dx+' '+dy+') translate(256 450) rotate('+angle+') scale('+sx+' '+sy+') translate(-256 -450)"><image href="data:image/png;base64,'+data+'" width="512" height="512"/></g></svg>';
    await writeFile(dest+'/'+clip+'/'+String(i+1).padStart(2,'0')+'.webp',await sharp(Buffer.from(svg)).webp({quality:94,alphaQuality:100}).toBuffer());
   }));
  }
 }
})();
if(process.argv[1]?.endsWith('/survey-expansion/export.mjs'))produceSurveyArt().catch(error=>{console.error(error);process.exitCode=1;});
