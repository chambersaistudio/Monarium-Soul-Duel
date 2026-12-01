import {TECHNIQUE_CLIPS,LIBRARY_CLIPS,speciesClips} from './technique-motion.js';
import {ART_IDS} from './art-settings.js';
import {combatClips,followerClips,walkingMonari} from './cel-format.mjs';
export const FRAME_COUNT=8;
export const frameKey=(id,clip)=>id+'/'+clip;
export const clipsFor=id=>ART_IDS.includes(id)?[...combatClips,...TECHNIQUE_CLIPS,...LIBRARY_CLIPS,...speciesClips(id),...(walkingMonari.includes(id)?followerClips:[])]:[];
export function validateFrameSelection(id,clip,disabled=[]){
 if(!clipsFor(id).includes(clip))throw Error('Choose a registered Monari action.');
 if(!Array.isArray(disabled)||disabled.length>=FRAME_COUNT||new Set(disabled).size!==disabled.length||disabled.some(n=>!Number.isInteger(n)||n<1||n>FRAME_COUNT))throw Error('Keep at least one frame. Frame numbers must be unique, from 1 to 8.');
 return [...disabled].sort((a,b)=>a-b);
}
export const retainedFrames=disabled=>Array.from({length:FRAME_COUNT},(_,i)=>i+1).filter(n=>!disabled.includes(n));
export const timelineFrame=(frame,count)=>Math.floor((((frame%FRAME_COUNT)+FRAME_COUNT)%FRAME_COUNT)/FRAME_COUNT*count);
export function emptyClip(id,clip){validateFrameSelection(id,clip);return {id,clip,revision:0,disabled:[],edits:{}};}
