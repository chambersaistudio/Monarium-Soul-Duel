// Shared by the art exporter and the battle renderer.
// For each motion, the source cel (1–8) of the base clip shown in each eighth
// of a generated technique action.
export const TECHNIQUE_RECIPES=Object.freeze({rush:[1,2,3,4,5,6,7,8],bolt:[1,2,3,4,5,6,7,8],twins:[1,3,5,3,5,6,7,8],wave:[1,2,3,4,6,5,7,8],claws:[1,2,4,5,3,6,7,8],palm:[1,2,3,5,4,6,7,8],ram:[1,2,3,4,5,6,7,8],feather:[1,3,2,4,5,6,7,8],breath:[1,2,3,4,5,5,6,8],field:[1,2,3,4,4,5,6,8],ward:[1,2,3,4,5,6,7,8],combo:[1,3,4,3,5,6,5,8],kick:[1,2,3,4,5,6,7,8],roll:[1,2,3,4,5,6,7,8],tail:[1,2,3,4,5,6,7,8],wing:[1,2,4,5,3,6,7,8],dive:[1,2,3,4,5,6,7,8],bite:[1,2,3,4,5,6,7,8],swim:[1,2,3,4,5,6,7,8],stomp:[1,2,3,4,5,6,7,8]});
// Which stock clip a library motion is built from.
export const baseClip=motion=>({ward:'guard',field:'cast',ram:'heavy',rush:'heavy',kick:'heavy',roll:'heavy',tail:'heavy',dive:'heavy',bite:'heavy',swim:'heavy',wing:'strike',stomp:'cast',breath:'cast',bolt:'cast',twins:'cast',wave:'cast',feather:'cast',palm:'strike',claws:'strike',combo:'strike',peck:'strike',paw:'strike'})[motion]||'strike';
