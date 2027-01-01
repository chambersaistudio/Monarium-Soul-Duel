import {ELEMENT_COLORS as colors,elementIcon} from './element-assets.js';
const categories={
 Physical:'<path d="M5 12V8a2 2 0 0 1 4 0V6a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v2a2 2 0 0 1 3 1v5l-4 6H9l-5-7a2 2 0 0 1 1-2Z"/>',
 Special:'<path d="m12 2 2 6 6-2-3 6 5 3-7 1-3 6-2-6-7-2 6-3-2-6 5 3Z"/>',
 Status:'<path d="m12 2 9 10-9 10L3 12Z M8 12h8 M12 8v8"/>',
};
export function moveClassification(move){
 const element=Object.hasOwn(colors,move.element)?move.element:'Neutral';
 const category=Object.hasOwn(categories,move.category)?move.category:['guard','step'].includes(move.clip)||['support','defense'].includes(move.kind)?'Status':move.clip==='cast'?'Special':'Physical';
 return {element,category};
}
export function moveBadge(move){
 const {element,category}=moveClassification(move);
 return '<span class="move-badge" style="--move-color:'+colors[element]+'"><span class="move-element">'+elementIcon(element)+(move.twin?elementIcon(move.twin)+'<i>Hybrid</i>':element)+'</span><svg role="img" aria-label="'+category+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><title>'+category+'</title>'+categories[category]+'</svg></span>';
}
