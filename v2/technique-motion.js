import {choreographed,sheetsFor} from './choreo.js';
// These are separate, individually editable eight-frame actions. Shared VFX
// do not force different native techniques to share one body animation.
export const TECHNIQUE_CLIPS=['basic','tech-0','tech-1','tech-2','tech-3'];
export const LIBRARY_MOTIONS=['bolt','twins','wave','claws','palm','ram','feather','breath','field','ward'];
export const LIBRARY_CLIPS=LIBRARY_MOTIONS.map(m=>'move-'+m);
// Authored species actions are never generated for unrelated Monari.
export const SPECIES_CLIPS={droplet:['move-combo'],miko:['move-sword','move-combo'],umbrelette:['move-sword','move-tentacles','move-claw-combo','move-coil-guard','move-grasp','move-lash','move-coil'],sproutodon:['move-reviewed-heavy','move-reviewed-cast'],duskhare:['move-reviewed-strike','move-reviewed-heavy','move-reviewed-cast']};
// Battle poses, played by choreo.js. Everyone has sheets a and b; some have more.
export const POSE_CLIPS=['pose-a','pose-b','pose-c','pose-r','pose-s','pose-t'];
export const poseClips=id=>choreographed(id)?[...sheetsFor(id)].map(code=>'pose-'+code):[];
export const speciesClips=id=>[...(SPECIES_CLIPS[id]||[]),...poseClips(id)];
export const isTechniqueClip=c=>TECHNIQUE_CLIPS.includes(c)||LIBRARY_CLIPS.includes(c)||POSE_CLIPS.includes(c)||Object.values(SPECIES_CLIPS).some(clips=>clips.includes(c));
