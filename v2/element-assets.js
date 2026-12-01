export const ELEMENT_COLORS={"Fire": "#ff9b69", "Water": "#71dcff", "Flora": "#a3ee90", "Wind": "#b6f2df", "Thunder": "#ffe276", "Stone": "#d9bc8d", "Steel": "#d1deed", "Light": "#fff2b0", "Dark": "#cf9aff", "Aether": "#deb8ff", "Ice": "#bcf5ff", "Neutral": "#edf1ef"};
export function elementIcon(element){
 const name=Object.hasOwn(ELEMENT_COLORS,element)?element:'Neutral';
 return '<img class="element-icon" src="/v2/assets/elements/'+name.toLowerCase()+'.svg" alt="" width="18" height="18">';
}
export function elementBadges(monari,compact=false){
 const elements=[...new Set(monari.profile.elements)].filter(e=>Object.hasOwn(ELEMENT_COLORS,e));
 return '<span class="element-types'+(compact?' is-compact':'')+'" aria-label="'+elements.join(' / ')+'">'+elements.map(e=>'<span class="element-chip" title="'+e+'" style="--type-color:'+ELEMENT_COLORS[e]+'">'+elementIcon(e)+'<span class="element-label">'+e+'</span></span>').join('')+'</span>';
}
