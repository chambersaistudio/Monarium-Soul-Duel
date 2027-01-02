import {givesText} from './gives.js';
import {NEW_LINES,fromLines} from './new-lines.js';
import {compatible} from '../src/data/codex/sharedBattleCatalog.ts';
import {applyArchetypes,learnableFor} from './archetypes.js';
export const MOVE_ELEMENTS=['Fire','Water','Flora','Wind','Thunder','Stone','Steel','Light','Dark','Cosmic','Ice','Neutral'];
const names={
 Fire:['Cinder Bolt','Cinder Twins','Heat Wave','Scorch Claw','Ember Palm','Magma Rush','Blazing Feather','Fire Breath','Scorched Ground','Ember Ward'],
 Water:['Tide Bolt','Twin Droplets','Tidal Push','Undertow Claw','Current Palm','Tidal Ram','Rain Feather','Pressure Spout','Undertow Field','Tide Ward'],
 Flora:['Seed Dart','Twin Seeds','Petal Gust','Bramble Claw','Bloom Palm','Timber Rush','Leaf Feather','Spore Breath','Spore Garden','Canopy Ward'],
 Wind:['Gust Bolt','Twin Gusts','Crosswind','Gale Claw','Air Palm','Slipstream Rush','Razor Feather','Gale Breath','Cyclone Field','Wind Ward'],
 Thunder:['Spark Bolt','Twin Sparks','Voltage Wave','Arc Claw','Thunder Palm','Volt Rush','Charged Feather','Static Breath','Static Field','Grounding Ward'],
 Stone:['Stone Dart','Twin Pebbles','Gravel Wave','Crag Claw','Granite Palm','Boulder Rush','Slate Feather','Gravel Breath','Fault Field','Stone Ward'],
 Steel:['Alloy Bolt','Twin Rivets','Shrapnel Wave','Alloy Claw','Iron Palm','Alloy Ram','Steel Quill','Metal Breath','Magnet Field','Alloy Ward'],
 Light:['Gleam Bolt','Twin Gleams','Radiant Wave','Prism Claw','Lumen Palm','Halo Rush','Sun Feather','Dawn Breath','Dazzle Field','Radiant Ward'],
 Dark:['Gloom Dart','Twin Shadows','Dread Wave','Crossing Talons','Dusk Palm','Night Rush','Night Feather','Dread Breath','Veil Field','Night Ward'],
 Cosmic:['Astral Dart','Binary Stars','Orbital Push','Rift Claw','Astral Palm','Comet Rush','Nebula Feather','Cosmic Breath','Gravity Field','Orbit Ward'],
 Ice:['Frost Dart','Twin Icicles','Sleet Wave','Rime Claw','Frost Palm','Glacier Rush','Rime Feather','Polar Breath','Frost Field','Ice Ward'],
 Neutral:['Aura Blast','Twin Pulses','Aura Wave','Raking Claw','Rising Palm','Body Rush','Aura Feather','Aura Breath','Pressure Field','Focus Ward'],
};
const conditions={Fire:{condition:'burn',duration:4},Water:{condition:'slow',duration:2.5},Flora:{condition:'poison',duration:5},Wind:{syncDrain:6},Thunder:{condition:'stun',duration:.25},Stone:{condition:'slow',duration:2.5},Steel:{auraDrain:8},Light:{syncDrain:7},Dark:{syncDrain:10},Cosmic:{auraDrain:10},Ice:{condition:'slow',duration:3},Neutral:{syncDrain:5}};
const rules=[[],[],[],[['Claws']],[['Hands']],[['Sturdy','Armor','Shell','Horn','Tusks']],[['Wings']],[['Mouth']],[['Aura','Caster','Roots']],[['Aura','Barrier','Armor','Shell','Roots']]];
const choreography=[
 'Gather at the species’ established Aura origin and release a single aimed bolt.',
 'Two separate releases aimed at their own release times; each carries half the damage budget.',
 'Brace low and sweep forward, releasing a broad pushing wave.',
 'Two crossing open-claw cuts, followed by a clear recoil. Requires claws.',
 'A rising open palm, followed by a planted recovery. Requires hands.',
 'Crouch, plant and drive the whole body forward; declared armor protects only the middle of the charge.',
 'Flare a real wing and shed a feather-shaped projectile. Requires wings.',
 'Rear the head, inhale and exhale from the mouth. Requires a mouth.',
 'Aim at the opponent’s ground position during startup; a visible field resolves only in that region.',
 'Brace within an elemental ward. Self guard, with ordinary Aura drain and no invulnerability.',
];
const stuff={Fire:'fire',Water:'water',Flora:'leaves',Wind:'wind',Thunder:'lightning',Stone:'stone',Steel:'steel',Light:'light',Dark:'shadow',Cosmic:'starlight',Ice:'frost',Neutral:'pure Aura'};
// The same ten shapes, told to a player.
const told=[
 e=>'One quick little shot of '+e+'. Cheap and fast: you can fire three in a row, then it needs a short rest.',
 e=>'Fires two quick shots of '+e+'. Each one does half the damage.',
 e=>'Sends out a wide wave of '+e+' that knocks the opponent back.',
 e=>'Two claw swipes powered by '+e+'.',
 e=>'A rising palm strike powered by '+e+'.',
 e=>'Lowers its body and charges, covered in '+e+'. Light hits can’t stop it.',
 e=>'Flicks a wing and throws one sharp feather of '+e+'.',
 e=>'Takes a deep breath and blows out a stream of '+e+'.',
 e=>'A blast of '+e+' comes up from the ground under the opponent.',
 e=>'Blocks with a shell of '+e+'.',
];
export const UNIVERSAL_MOVES=MOVE_ELEMENTS.flatMap(element=>names[element].map((name,i)=>{
 const physical=[3,4,5].includes(i),guard=i===9,area=i===8;
 const kind=guard?'defense':area?'area':physical?'melee':'projectile',clip=guard?'guard':i===5?'heavy':physical?'strike':'cast';
 const technique={id:'library-'+element.toLowerCase()+'-'+i,name,element,category:guard?'Status':physical?'Physical':'Special',level:[6,9,11,8,10,7,12,13,16,18][i],power:[11,22,24,22,24,27,24,28,26,0][i],cost:[12,22,26,22,24,28,24,28,30,20][i],cooldown:[.55,4.5,5,4,4.5,5.5,4.5,6,7,7][i],accuracy:1,clip,kind,icon:guard?'shield':element==='Fire'?'fire':element==='Water'?'water':element==='Flora'?'leaf':physical?'paw':'burst',motion:['bolt','twins','wave','claws','palm','ram','feather','breath','field','ward'][i],compatibility:{...(element==='Neutral'?{}:{elements:[element]}),...(rules[i].length?{requires:rules[i]}:{})},choreography:choreography[i],summary:told[i](stuff[element]),available:true,shared:true};
 // One small cheap shot. Three in a row, and then it rests (`quick` in combat-rules.js).
 if(i===0)Object.assign(technique,{quick:true,duration:.62,shots:[.22],projectileSpeed:1.05});
 // Slipstream Rush is carried by the wind, so it doesn't matter how fast the Monari itself is.
 if(i===5&&element==='Wind')Object.assign(technique,{power:23,cost:22,cooldown:6.5,shell:'wind',profile:{armor:1,swift:2.15},summary:'The wind does the running. It crosses the arena almost twice as fast as anyone else, no matter how slow the Monari is.'});
 if(i===1)Object.assign(technique,{shots:[.30,.54],duration:1.2});
 if(i===3)Object.assign(technique,{contacts:[.44,.62],duration:1.05});
 if(i===2)Object.assign(technique,{push:.07,...(element==='Neutral'?{girth:1.9}:{girth:1.35})});
 if(i===5&&element!=='Wind')Object.assign(technique,{profile:{armor:2}});
 if(guard)Object.assign(technique,{guardReduction:.65,duration:1.2});
 if(area||i===7)Object.assign(technique,{effect:conditions[element]});
 if(area)Object.assign(technique,{profile:{range:'Area',travel:0}});
 return technique;
}));
export const compatibleLibrary=profile=>UNIVERSAL_MOVES.filter(t=>learnableFor(profile.archetype,t)&&compatible(t.element==='Ice'&&profile.elements.includes('Water')&&profile.capabilities.includes('Frost')?{...profile,elements:[...profile.elements,'Ice']}:profile,t.compatibility));
export {CONDITION_RULES} from './gives.js';
// Everything a move does besides its damage, in plain words.
export function effectDescription(t){if(t.specialGuard)return 'Reduces Special damage while guarding.';const e=t.effect||{},pct=n=>Math.round(Math.abs(n)*100)+'%';const all=[
 t.heal?'Restores '+pct(t.heal)+' HP'+(t.sunHeal?' ('+pct(t.sunHeal)+' in sunlight)':''):'',t.cleanse?'Clears conditions':'',t.aura?'+'+t.aura+' Aura':'',t.sync?'+'+t.sync+' Sync':'',
 t.boost?.decoys?'Leaves '+t.boost.decoys+' illusions for '+t.boost.left+'s. Each takes one whole attack':t.boost?[t.boost.power?'Damage +'+pct(t.boost.power-1):'',t.boost.guard?'Damage taken −'+pct(1-t.boost.guard):'',t.boost.speed?'Speed +'+pct(t.boost.speed-1):'',t.boost.regen?'Aura recovery +'+pct(t.boost.regen-1):''].filter(Boolean).join(', ')+' for '+t.boost.left+'s':'',
 t.drain?'Heals for '+pct(t.drain)+' of the damage':'',e.weaken?'The opponent takes '+pct(e.weaken.guard-1)+' more damage for '+e.weaken.left+'s':'',t.weather?({rain:'Brings rain for 12s',sun:'Brings sunlight for 12s. Light attacks are 10% likelier to dazzle or blind, and it lasts 1s longer',snow:'Brings a snowstorm for 8s'})[t.weather]:'',t.push?(t.push<0?'Pulls closer on a clean hit':'Pushes back on a clean hit'):'',t.quick?'Quick shot: tap it again right away':'',t.profile?.swift?'Speed doesn’t matter: always this fast':'',t.costShare?'Takes '+pct(t.costShare)+' of its whole Aura':'',t.revs?'Up to '+t.revs.max+' times in a row, each one faster. Then it rests for '+t.revs.rest+'s':'',t.hex&&t.curse?t.curse+' curses':'',t.hex||t.zone&&t.zone.type!=='hole'?'A guard keeps it out':'',t.terrain?t.element+' attacks +25% for 15s, for everyone':'',t.gift?'The next partner to step in heals '+pct(t.gift):'',t.revive?'The user faints. A fainted partner returns with '+pct(t.revive)+' HP':'',t.rally?'Whole team: damage +'+pct(t.rally.power-1)+' for '+t.rally.left+'s':'',t.flight?'In the air for '+t.flight+'s':'',givesText(t),e.auraDrain?'Drains '+e.auraDrain+' Aura':'',e.syncDrain?'Disrupts '+e.syncDrain+' Sync':''].filter(Boolean);return all.length?all.join(' · '):t.kind==='defense'||t.clip==='guard'?'Blocks for as long as it holds.':'Damage only.';}
const basicDefinitions={
 flarepaw:{name:'Flare Palm',contacts:[.42,.62],duration:1.0,motion:'palm',summary:'Two alternating open-palm strikes. One basic damage budget.'},
 miko:{name:'Aura Three-Piece',contacts:[.30,.47,.66],duration:1.05,motion:'combo',summary:'Jab, cross and roundhouse, carrying white Neutral Aura.'},
 duskhare:{name:'Raking Pair',contacts:[.40,.62],duration:.95,motion:'claws',summary:'Two crossing claw cuts; quick entry and a readable recovery.'},
 uvee:{name:'Binary Pulse',shots:[.28,.51],duration:1.15,motion:'twins',kind:'projectile',category:'Special',summary:'Two small Aether blasts. Each has its own flight and half the total basic power.'},
 sparail:{name:'Beak Tap',contacts:[.52],motion:'peck',summary:'A short beak-led jab. No fist or palm attack.'},
 chipcub:{name:'Tusk Bump',contacts:[.56],motion:'ram',summary:'A planted low tusk/body bump with no automatic armor.'},
 pangnor:{name:'Horn Jab',contacts:[.56],motion:'ram',summary:'A deliberate horn-first impact. Armor remains a heavy-technique property.'},
 lambeau:{name:'Wool Bump',contacts:[.54],motion:'ram',summary:'A compact shoulder/body bump, with a slow recovery.'},
 ...fromLines(line=>line.basic),
 nimbli:{name:'Mote Pair',shots:[.30,.56],duration:1.2,motion:'twins',kind:'projectile',category:'Special',summary:'Two drifting Aether motes instead of imaginary punches.'},
};
export function refineRoster(roster){for(const [id,m]of Object.entries(roster)){
 if(id==='miko')m.profile.capabilities.push('Feet');
 m.basic=basicDefinitions[id]||{name:m.moves[0],contacts:[.54],motion:m.profile.capabilities.includes('Claws')?'claws':m.profile.capabilities.includes('Paws')?'paw':'ram',summary:m.profile.capabilities.includes('Claws')?'A quick claw swipe.':'A compact species-specific contact.'};m.moves[0]=m.basic.name;
 m.techniques=m.techniques.map((t,i)=>({...t,level:[1,3,7,10][i],animationClip:'tech-'+i,summary:t.summary||t.name+' · '+(t.kind==='support'?'A restorative stance.':t.clip==='guard'?'A braced defensive stance.':t.clip==='cast'?'Gather, release and recover.':'Approach, make contact, then recover.'),motion:NEW_LINES[id]&&t.motion?t.motion:t.clip==='guard'?'ward':t.kind==='support'?'field':t.clip==='heavy'?'ram':t.clip==='cast'?(i===3?'twins':i===2?'wave':'bolt'):'claws'}));
 }
 for(const m of Object.values(roster))for(const t of m.techniques){if(t.motion==='twins'&&t.clip==='cast')Object.assign(t,{shots:t.shots||[.30,.54]});}
 const d=roster.duskhare;d.moves[3]='Eclipse Pursuit';d.techniques=[
 {...d.techniques[0],name:'Crescent Cross',clip:'strike',kind:'melee',category:'Physical',contacts:[.40,.62],duration:1.1,motion:'claws',summary:'Two crossing claw cuts; total power is split across both hits.'},
 {...d.techniques[1],name:'Shadow Pulse',clip:'cast',kind:'projectile',motion:'bolt',summary:'Gather Dark Aura at the hip, then release one aimed pulse.'},
 {...d.techniques[2],name:'Nightfall Rake',clip:'heavy',kind:'melee',category:'Physical',contacts:[.32,.45,.58,.72],duration:1.5,motion:'combo',summary:'Four claw contacts alternating cross and rising cuts. No free armor.',effect:{syncDrain:8}},
 {...d.techniques[3],name:'Dusk Reversal',clip:'strike',kind:'melee',category:'Physical',contacts:[.46,.64],duration:1.05,motion:'palm',profile:{range:'Mid',reach:.32,travel:0},push:.075,summary:'A planted rising countercut and backhand. Intercepts nearby approaches and misses at long range.'},
 ];
 for(const id of ['flarepaw','droplet','sproutodon']){const m=roster[id];for(const t of m.techniques){if(t.id==='flame-vortex')t.motion='breath';if(t.id==='blazing-palm-chain')t.motion='combo';if(t.id==='flaming-paw-combo')t.motion='palm';if(t.id==='bubble-dance')t.motion='twins';if(t.id==='frost-pounce')t.motion='claws';if(t.id==='vine-snare')Object.assign(t,{motion:'field',effect:{condition:'slow',duration:2.5}});if(t.id==='root-pulse')t.motion='ram';}}
 roster.uvee.techniques[0].motion='bolt';roster.uvee.techniques[1].motion='wave';roster.uvee.techniques[1].push=.07;
 const l=roster.lavyke;
 l.techniques[0]={...l.techniques[0],name:'Flame Rush',clip:'heavy',kind:'melee',category:'Physical',motion:'rush',duration:.95,contacts:[.52],power:23,cost:18,cooldown:5,shell:'fire',power:20,cost:16,cooldown:4.2,profile:{range:'Close',reach:.16,travel:.58,armor:1,approachSpeed:1.55},summary:'Sets itself on fire from nose to tail and runs straight at you.'};
 l.moves[1]='Flame Rush';
 roster.lavyke.techniques[1].motion='breath';roster.lavyke.techniques[2].motion='feather';roster.sparail.techniques[1].motion='feather';
 roster.miko.techniques[0].motion='combo';roster.miko.techniques[2].motion='kick';
 // Keep the saved move ID stable while adopting the creator's named signature.
 Object.assign(roster.droplet.techniques[0],{name:'Aqua Bullet',category:'Physical',element:'Water',kind:'projectile',motion:'bolt',duration:.95,shots:[.42],projectileSpeed:1.3,summary:'A committed punch fires one fist-sized pressurized water bullet. Uses Attack against Defense.'});
 return applyArchetypes(roster);
}
