import {ART_IDS} from './gameArtPolicy.js';
import {createHash} from 'node:crypto';
import {inflateSync} from 'node:zlib';
export const FRAME_COUNT=8;
export const MAX_PNG=1_100_000;
const combat=['idle','strike','heavy','cast','hurt','guard','signature','basic',...Array.from({length:4},(_,i)=>'tech-'+i),...['bolt','twins','wave','claws','palm','ram','feather','breath','field','ward'].map(m=>'move-'+m)],walking=['flarepaw','droplet','sproutodon','umbrelette'];
// Kept in parity with the frontend registry by the approved-art regression.
const authored:Record<string,string[]>={droplet:['move-combo'],miko:['move-sword','move-combo'],umbrelette:['move-sword','move-tentacles','move-claw-combo','move-coil-guard','move-grasp','move-lash','move-coil'],sproutodon:['move-reviewed-heavy','move-reviewed-cast'],duskhare:['move-reviewed-strike','move-reviewed-heavy','move-reviewed-cast']};
// Battle pose sheets: a and b for everyone, a few extras.
const sheets:Record<string,string>={miko:'abcs',flarepaw:'abc',droplet:'abc',sproutodon:'abcr',umbrelette:'abcst',lavyke:'abc'};
const poses=(id:string)=>[...(sheets[id]||'ab')].map(code=>'pose-'+code);
export function validFrameClip(id:string,clip:string):boolean{return ART_IDS.includes(id)&&[...combat,...(authored[id]||[]),...poses(id),...(walking.includes(id)?['walk','walk-up','walk-down']:[])].includes(clip);}
export function decodeFramePng(value:unknown):{png:Buffer;sha:string}{
 if(typeof value!=='string'||!value.startsWith('data:image/png;base64,')||value.length>1_500_000)throw Error('Frame edits must be transparent PNG images at 512 × 512.');
 const encoded=value.slice(22);if(!/^[A-Za-z0-9+/]+={0,2}$/.test(encoded))throw Error('Invalid PNG data.');
 const png=Buffer.from(encoded,'base64');if(png.length>MAX_PNG||png.length<45||!png.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))throw Error('Invalid PNG data.');
 if(png.toString('ascii',12,16)!=='IHDR'||png.readUInt32BE(8)!==13||png.readUInt32BE(16)!==512||png.readUInt32BE(20)!==512||png[24]!==8||png[25]!==6||png[26]!==0||png[27]!==0||png[28]!==0)throw Error('Keep the 512 × 512 RGBA canvas and original ground anchor.');
 const data:Buffer[]=[];let offset=8,ended=false;
 while(offset+12<=png.length){const n=png.readUInt32BE(offset);if(offset+12+n>png.length)throw Error('Incomplete PNG data.');const type=png.toString('ascii',offset+4,offset+8);if(type==='IDAT')data.push(png.subarray(offset+8,offset+8+n));if(type==='IEND'){ended=true;break;}offset+=12+n;}
 if(!ended||!data.length)throw Error('Incomplete PNG data.');
 let rows:Buffer;try{rows=inflateSync(Buffer.concat(data),{maxOutputLength:512*(512*4+1)});}catch{throw Error('Invalid PNG pixel data.');}
 if(rows.length!==512*(512*4+1))throw Error('Invalid PNG pixel dimensions.');
 for(let y=0;y<512;y++)if(rows[y*(512*4+1)]! > 4)throw Error('Invalid PNG row filter.');
 return {png,sha:createHash('sha256').update(png).digest('hex')};
}
export function validateFramePatch(id:string,clip:string,body:any){
 if(!validFrameClip(id,clip))throw Error('Choose a registered Monari action.');
 if(!body||Object.keys(body).some(k=>!['revision','disabled','pixels','restore'].includes(k))||!Number.isInteger(body.revision)||body.revision<0)throw Error('Supply the current frame revision.');
 if(!Array.isArray(body.disabled)||body.disabled.length>=8||new Set(body.disabled).size!==body.disabled.length||body.disabled.some((n:any)=>!Number.isInteger(n)||n<1||n>8))throw Error('Keep at least one frame. Frame numbers must be unique, from 1 to 8.');
 const restore=body.restore??[],pixels=body.pixels??{};
 if(!Array.isArray(restore)||new Set(restore).size!==restore.length||restore.some((n:any)=>!Number.isInteger(n)||n<1||n>8)||!pixels||typeof pixels!=='object'||Array.isArray(pixels)||Object.keys(pixels).some(n=>!/^[1-8]$/.test(n)||restore.includes(Number(n))))throw Error('Invalid frame edits.');
 return {revision:body.revision as number,disabled:[...body.disabled].sort((a,b)=>a-b) as number[],restore:restore as number[],pixels:Object.fromEntries(Object.entries(pixels).map(([n,value])=>[n,decodeFramePng(value)]))};
}
