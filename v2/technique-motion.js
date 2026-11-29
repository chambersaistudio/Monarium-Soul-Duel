// These are separate, individually editable eight-frame actions. Shared VFX
// do not force different native techniques to share one body animation.
export const TECHNIQUE_CLIPS=['basic','tech-0','tech-1','tech-2','tech-3'];
export const LIBRARY_MOTIONS=['bolt','twins','wave','claws','palm','ram','feather','breath','field','ward'];
export const LIBRARY_CLIPS=LIBRARY_MOTIONS.map(m=>'move-'+m);
export const isTechniqueClip=c=>TECHNIQUE_CLIPS.includes(c)||LIBRARY_CLIPS.includes(c);
