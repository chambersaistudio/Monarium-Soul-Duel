// Resolve a reference mention separately from target-frame selection.
export function mentionedReference(prompt,current){
 const match=String(prompt).match(/(?:match|like|from|reference|same\s+as)\s+(?:(?:the|corrected|fixed|edited)\s+)*(?:frame\s*)?0?([1-8])\b/i);
 return match&&Number(match[1])!==current?Number(match[1]):null;
}
