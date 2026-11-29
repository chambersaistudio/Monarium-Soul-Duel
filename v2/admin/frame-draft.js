import {validateFrameSelection} from '../frame-policy.js';
export function rebaseFrameDraft(draft,latest){
 const old=draft.baseDisabled,legacy=!Array.isArray(old),disabled=new Set(latest.disabled);
 if(!legacy)for(let n=1;n<=8;n++)if(draft.disabled.includes(n)!==old.includes(n))draft.disabled.includes(n)?disabled.add(n):disabled.delete(n);
 const conflicts=Object.keys(draft.overrides).filter(n=>latest.edits[n]!==draft.baseEdits?.[n]);
 const next={...draft,revision:latest.revision,disabled:validateFrameSelection(draft.id,draft.clip,[...disabled]),baseDisabled:[...latest.disabled],baseEdits:{...latest.edits}};
 return {draft:next,conflicts,legacy};
}
