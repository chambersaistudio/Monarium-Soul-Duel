import {monari} from '../data.js';
import {moveLibrary} from '../loadouts.js';
const phases={
 palm:['Open-paw ready stance.','Coil the striking shoulder; paw stays open.','Begin the first open-palm strike.','Extend the palm with short rounded fingers and thumb on the inner side.','Alternate into the second open-palm strike.','Finish the second palm contact.','Retract both open paws and recover.','Return to the ready stance.'],
 combo:['Ready fighting stance.','Coil for the opening strike.','Execute the first anatomically valid strike.','Execute the second strike with the opposite side.','Execute the strongest finishing strike.','Complete the finisher follow-through.','Recover planted balance.','Return to the ready stance.'],
 kick:['Ready stance.','Shift weight to the supporting leg.','Raise and chamber the kicking leg.','Extend the kick toward the right.','Maximum kick extension, balanced on the supporting leg.','Retract the kicking leg.','Plant and recover.','Return to the ready stance.'],
 peck:['Ready bird stance.','Draw the beak back.','Drive head and neck forward.','Begin the beak jab.','Fully extended beak-led contact.','Retract the head.','Recover both planted feet.','Return to the ready stance.'],
 paw:['Ready quadruped stance.','Shift weight to the hind legs.','Lift the striking forepaw.','Swing the forepaw forward.','Complete the paw contact.','Retract the paw.','Plant all feet and recover.','Return to the ready stance.'],
 twins:['Ready casting stance.','Gather at the established Aura origin.','First release pose.','Recoil and gather the second release.','Second release pose, distinct from the first.','Complete the second follow-through.','Recover balance.','Return to the ready stance.'],
 wave:['Ready stance.','Brace low.','Draw back the release limb or head.','Begin a broad forward sweep.','Fully extended wave-release pose.','Complete the sweep.','Relax and recover.','Return to the ready stance.'],
 feather:['Ready winged stance.','Draw a real wing backward.','Spread the wing feathers.','Sweep the wing forward.','Fully extended feather-release pose.','Fold the real wing back.','Recover the original wing position.','Return to the ready stance.'],
 field:['Ready stance.','Lower the body and concentrate.','Aim the casting origin toward the ground.','Begin the field-casting gesture.','Hold the strongest planted casting pose.','Release the gesture.','Recover body balance.','Return to the ready stance.'],
 rush:['Balanced ready stance, looking right.','Drop onto all fours; coil the rear legs and lower the shoulders.','Explode forward with a low four-legged gallop; hind legs extend.','Leading shoulder drives the charge; forelegs reach for the next plant.','Tackle contact: shoulder forward, forelegs braced and hind legs driving.','Absorb contact and decelerate, weight low on all fours.','Plant all four feet, then rise toward the original ready stance.','Return to the same balanced ready pose as frame 01 for a clean loop.'],
 claws:['Ready stance.','Coil back with claws open.','Begin the first crossing claw cut.','Follow through the first cut.','Reverse into the second crossing cut.','Complete the second cut.','Retract claws and recover balance.','Return to the ready stance.'],
 breath:['Ready stance.','Brace the legs and draw the head back.','Inhale; chest expands and neck coils.','Open the mouth and begin the exhale pose.','Strongest exhale pose, mouth aimed right.','Finish the exhale and begin closing the jaw.','Relax the neck and recover.','Return to the ready stance.'],
 bolt:['Ready stance.','Brace and gather at the established Aura origin.','Draw back the casting limb or mouth.','Begin the aimed release pose.','Complete the aimed release with clear follow-through.','Recoil from the release.','Retract to a balanced stance.','Return to the ready stance.'],
 ram:['Ready stance.','Crouch and coil the body.','Drive forward with the legs.','Lead with the shoulder, head or species-appropriate contact surface.','Brace through the body impact.','Recoil and decelerate.','Recover planted balance.','Return to the ready stance.'],
 ward:['Ready stance.','Lower the center of gravity.','Bring the guarding limbs into position.','Brace firmly behind the guard.','Hold the strongest defensive pose.','Relax the guard slightly.','Release the guarding limbs.','Return to the ready stance.'],
};
export function animationPhases(motion){return [...(phases[motion]||(/breath/.test(motion)?phases.breath:['bolt','twins','wave','feather','field'].includes(motion)?phases.bolt:phases.claws))];}
export function animationMoves(id){const root=id==='uvee-astral'?'uvee':id,m=monari[root];return [{...m.basic,id:'basic',name:'Basic · '+m.basic.name,clip:'strike',animationClip:'basic',level:1},...moveLibrary(root).filter(t=>t.available)];}
export function animationMove(id,clip){const moves=animationMoves(id);return moves.find(t=>t.animationClip===clip)||moves[0];}
export function animationFramePrompt({name,motion,prompt,phase,frame}){
 return (`Create frame ${frame} of an eight-frame ${name} animation. Whole-move direction: ${prompt.trim()}. Phase ${frame}/8: ${phase.trim()}. Motion family: ${motion}. Keep the same Monari anatomy, palette, facing right, body size and ground anchor throughout. Keep root motion in place; combat supplies travel. Previous frame, when attached, guides continuity, not a frozen pose. Draw the Monari alone: no opponent, background, text, fire trails, impact flashes or detached VFX; the game supplies move effects.`).slice(0,1200);
}
export function prepareAnimationFrame(item,record){
 if(item.frame<=1){delete item.body.reference;return;}
 const previous=record.items.find(i=>i.frame===item.frame-1);
 item.body.reference={frame:item.frame-1,source:previous?.proposal||previous.source};
}
export function animationSources(record){return record.items.map(i=>i.use&&i.proposal?i.proposal:i.source);}
