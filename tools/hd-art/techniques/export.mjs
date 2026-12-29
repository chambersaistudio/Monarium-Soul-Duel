import sharp from 'sharp';
import {createHash} from 'node:crypto';
sharp.concurrency(1);
import {mkdir,readFile,writeFile,stat} from 'node:fs/promises';
import {monari,ids as everyone} from '../../../v2/data.js';
import {newLineIds} from '../../../v2/new-lines.js';
// The newest lines are battle poses only; they have no everyday clips to derive.
const ids=everyone.filter(id=>!newLineIds.includes(id));
import {LIBRARY_MOTIONS} from '../../../v2/technique-motion.js';
import {TECHNIQUE_RECIPES,baseClip} from '../../../v2/technique-recipes.js';
const keysRoot='tools/hd-art/techniques/keys';
let prepared;
const frame=(clip,n)=>({clip,n});

const recipes=TECHNIQUE_RECIPES;
// Every Monari ships all four native slots. A native move that waits in reserve
// keeps its slot, and moves with authored clips are never generated here.
const nativeSlots=m=>['tech-0','tech-1','tech-2','tech-3'].map((clip,i)=>{
 const t=[...m.techniques,...(m.reserve||[])].find(t=>t.animationClip===clip)||m.techniques[i];
 return {clip,motion:t.motion,base:t.clip};
});
export const produceTechniqueArt=()=>prepared??=(async()=>{
 const digest=createHash('sha256');for(const path of ['tools/hd-art/techniques/export.mjs','v2/technique-recipes.js','v2/move-library.js','v2/data.js','v2/expansion-data.js','v2/survey-species.js','v2/uvee-data.js'])digest.update(await readFile(path));
 for(const name of ['flarepaw-palm','duskhare-cross','duskhare-rise','duskhare-gather','miko-kick','uvee-orb','lavyke-rush','lavyke-bound'])digest.update(await readFile(keysRoot+'/'+name+'.webp'));
 // Changing a source action must invalidate the generated technique cels.
 for(const clip of ['strike','heavy','cast','guard'])for(let n=1;n<=8;n++)
  digest.update(await readFile('v2/assets/hd/umbrelette/'+clip+'/'+String(n).padStart(2,'0')+'.webp'));
 const buildVersion=digest.digest('hex'),stamp='v2/assets/hd/.techniques-version';
 try{if((await readFile(stamp,'utf8'))===buildVersion){await Promise.all([...ids,'uvee-astral'].flatMap(id=>['basic',...nativeSlots(monari[id==='uvee-astral'?'uvee':id]).map(t=>t.clip),...LIBRARY_MOTIONS.map(m=>'move-'+m)].flatMap(clip=>Array.from({length:8},(_,i)=>stat('v2/assets/hd/'+id+'/'+clip+'/'+String(i+1).padStart(2,'0')+'.webp')))));return;}}catch{}
 for(const root of [...ids,'uvee-astral']){
  const id=root==='uvee-astral'?'uvee':root,m=monari[id];
  const originals=new Map();for(const clip of ['idle','strike','heavy','cast','guard'])for(let n=1;n<=8;n++)originals.set(clip+'/'+n,await sharp(await readFile('v2/assets/hd/'+root+'/'+clip+'/'+String(n).padStart(2,'0')+'.webp')).png().toBuffer());
  const custom={};for(const name of root==='uvee-astral'?[]:id==='flarepaw'?['palm']:id==='duskhare'?['cross','rise','gather']:id==='miko'?['kick']:id==='uvee'?['orb']:id==='lavyke'?['rush','bound']:[]){custom[name]=await sharp(await readFile(keysRoot+'/'+id+'-'+name+'.webp')).png().toBuffer();}
  const motions=[{clip:'basic',motion:m.basic.motion,base:'strike'},...nativeSlots(m),...LIBRARY_MOTIONS.map(motion=>({clip:'move-'+motion,motion,base:baseClip(motion)}))];
  for(const spec of motions){const dest='v2/assets/hd/'+root+'/'+spec.clip;await mkdir(dest,{recursive:true});const seq=recipes[spec.motion]||recipes.claws;
   await Promise.all(Array.from({length:8},async(_,i)=>{
    const t=i/7,s=Math.sin(t*Math.PI),loop=Math.sin(t*Math.PI*2),active=i>=2&&i<=5;let base=originals.get(spec.base+'/'+seq[i])||originals.get('cast/'+seq[i]);
    if(id==='flarepaw'&&custom.palm&&active&&['palm','combo','claws'].includes(spec.motion))base=custom.palm;
    if(id==='duskhare'&&active){base=spec.motion==='bolt'?custom.gather:spec.motion==='palm'?custom.rise:spec.motion==='combo'?(i%2?custom.rise:custom.cross):custom.cross;}
    if(id==='miko'&&active&&(spec.motion==='kick'||spec.motion==='combo'&&i>=4))base=custom.kick;
    if(id==='uvee'&&custom.orb&&active&&['bolt','twins'].includes(spec.motion))base=i%2?originals.get('cast/4'):custom.orb;
    // Flame Rush uses authored crouch/contact and airborne gallop keys. It is
    // a physical, closed-mouth tackle; live fire VFX stay in the renderer.
    // Generated with built-in imagegen Nov 29 from Lavyke's two source keys.
    if(id==='lavyke'&&spec.motion==='rush'){
      base=i===0?originals.get('idle/1'):i===7?originals.get('idle/8'):i===2||i===3?custom.bound:i===6?originals.get('guard/6'):custom.rush;
    }
    let angle=0,dx=0,dy=0,sx=1,sy=1;
    if(spec.motion==='rush'){angle=[0,-2,-3,-1,2,4,1,0][i];dx=[0,-3,1,3,5,2,0,0][i];dy=[0,2,-3,-6,0,2,0,0][i];sx=[1,.98,1,1.015,1.02,.99,1,1][i];sy=[1,.98,1,1,.97,.99,1,1][i];}
    else if(spec.motion==='twins'){dx=-Math.abs(loop)*4;angle=loop*2;}
    else if(spec.motion==='wave'){angle=-s*5;dy=-s*3;}
    else if(spec.motion==='claws'){angle=loop*5;dx=s*3;}
    else if(spec.motion==='palm'){angle=-s*3;dx=s*5;}
    else if(spec.motion==='ram'){angle=s*4;sy=1-s*.025;}
    else if(spec.motion==='feather'){angle=-s*5;dy=-s*6;}
    else if(spec.motion==='breath'){angle=-s*3;sy=1+s*.012;}
    else if(spec.motion==='field'){sy=1-s*.035;dy=2*s;}
    else if(spec.motion==='ward'){sy=1-s*.025;sx=1+s*.01;}
    else if(spec.motion==='combo'){angle=loop*4;dx=Math.abs(loop)*3;}
    else if(spec.motion==='kick'){angle=-s*4;dy=-s*4;}
    // Native slots keep their own rhythm and editable cels even when sharing a
    // legitimate launch pose. Effects and collision remain separate systems.
    const slot=spec.clip.startsWith('tech-')?Number(spec.clip.at(-1)):-1;if(slot>=0){angle+=s*(slot-1.5)*.8;dx+=s*slot;}
    const svg='<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg"><g transform="translate('+dx+' '+dy+') translate(256 450) rotate('+angle+') scale('+sx+' '+sy+') translate(-256 -450)"><image href="data:image/png;base64,'+base.toString('base64')+'" width="512" height="512"/></g></svg>';
    await writeFile(dest+'/'+String(i+1).padStart(2,'0')+'.webp',await sharp(Buffer.from(svg)).webp({quality:94,alphaQuality:100}).toBuffer());
   }));
  }
 }
 await writeFile(stamp,buildVersion);
})();
