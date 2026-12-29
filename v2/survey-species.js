// First-stage designs from the Batch 001 Codex drafts, selected by creator
// authorization. These are First Rift balance kits, not a change to approval
// status, evolution canon, or the original Codex source statistics.
import {NEW_LINES,lineMonari} from './new-lines.js';
const rows=[
 ['sparail','Sparail',['Steel','Thunder'],'Rail chick','Sylph','#c7d7ef',[88,54,38,46,41,65],'Rail Charge',{cooldown:.92},'Techniques recover 8% faster.','blade',['Beak Tap','Rail Dash','Steel Feather','Thunder Slicer']],
 ['budzap','Budzap',['Flora','Thunder'],'Static sprinter','Feral','#e6ef85',[86,43,35,57,42,67],'Static Bloom',{critical:.03},'Adds 3 percentage points of critical chance, within the 20% cap.','petal',['Leaf Nip','Petal Volt','Bud Lash','Storm Bloom']],
 ['bloomfawn','Bloomfawn',['Flora'],'Floral support','Feral','#b8e48c',[100,36,48,48,59,40],'Forest Heart',{healing:1.15},'Restorative techniques heal 15% more HP, capped at maximum health.','flora',['Petal Tap','Leaf Guard','Forest Blessing','Blooming Sanctuary']],
 ['duskhare','Duskhare',['Dark'],'Ambush duelist','Feral','#a996dc',[91,60,37,49,45,62],'Night Veil',{syncLoss:.85},'Incoming Sync disruption is reduced by 15%.','shadow',['Dusk Swipe','Crescent Claw','Shadow Pulse','Nightfall Rend']],
 ['chipcub','Chipcub',['Stone'],'Stone bruiser','Brute','#d7b58c',[109,58,60,33,43,34],'Rift Runner',{guardDamage:.8},'Braced guard takes 20% less chip damage. Armor belongs to declared heavy moves.','stone',['Tusk Tap','Stone Crush','Pebble Volley','Rift Upheaval']],
 ['glintcub','Glintcub',['Light'],'Light scout','Feral','#ffe797',[87,50,35,51,44,66],'Sunlit Step',{cooldown:.92},'Techniques recover 8% faster.','solar',['Gleam Paw','Gleam Dash','Sun Spark','Solar Fang']],
 ['lavyke','Lavyke',['Fire'],'Volcanic drake','Drake','#ff9b59',[102,61,48,55,42,43],'Magma Core',{guardDamage:.85},'Guard takes 15% less chip damage.','lava',['Ember Claw','Eruption Claw','Lava Breath','Lava Wing']],
 ['nimbli','Nimbli',['Aether'],'Spirit support','Wisp','#cfb7ff',[87,32,39,62,60,61],'Aether Flow',{auraCost:.92},'Techniques consume 8% less Aura, rounded up.','aether',['Mote Tap','Aether Whisper','Luminos Veil','Nebula Cascade']],
 ['zapolotl','Zapolotl',['Water','Thunder'],'Current caster','Feral','#7be3f2',[94,43,40,55,45,60],'Current Surge',{syncRecovery:1.25},'Passive recovery toward starting Sync is 25% faster.','current',['Gill Tap','Reef Bolt','Flash Current','Reef Storm']],
 ['lambeau','Lambeau',['Water'],'Wool defender','Brute','#aedfff',[108,51,56,41,49,35],'Tidal Wool',{guardDamage:.8},'Guard takes 20% less chip damage.','wool',['Wool Bump','Water Ram','Foam Spout','Tidal Crash']],
];
const descriptions={sparail:'A curious rail chick that scampers along metal tracks, carrying sparks in its silver feathers.',budzap:'An energetic Flora–Thunder partner with leaf ears and a statically charged flower-bud tail.',bloomfawn:'A kind-hearted floral partner whose soothing energy restores a wounded companion.',duskhare:'A quiet shadow hare that hides its gaze beneath its fur and strikes in sudden clawed bursts.',chipcub:'A playful stone-tusked cub that roots through soft earth for minerals.',glintcub:'A quick-footed Light cub with a bright star at the tip of its tail.',lavyke:'A volcanic baby dragon with molten scales, small wings, and a burning tail flame.',nimbli:'A curious little Aether spirit that drifts on breezes and gathers tiny motes.',zapolotl:'A playful axolotl whose external gills carry the energy of flashing currents.',lambeau:'A calm sheep-like Water partner with soft white wool and a water-drop tail.'};
const caps={sparail:['Wings','Beak','Agile','Precision','Aura'],budzap:['Paws','Mouth','Leaves','Agile','Aura'],bloomfawn:['Paws','Leaves','Resilient','Aura','Caster'],duskhare:['Hands','Claws','Agile','Aura'],chipcub:['Tusks','Armor','Sturdy','Aura'],glintcub:['Paws','Claws','Agile','Precision','Aura'],lavyke:['Claws','Mouth','Wings','Sturdy','Aura'],nimbli:['Caster','Aura','Agile','Fluid'],zapolotl:['Paws','Mouth','Fluid','Aura'],lambeau:['Sturdy','Fluid','Mouth','Aura']};
function native(id,m,n,slot){
 const primary=m.elements[0],secondary=m.elements[1]||primary;
 const type={sparail:[['heavy','Physical',primary],['cast','Special',primary],['cast','Special',secondary]],budzap:[['cast','Special',secondary],['strike','Physical',primary],['cast','Special',primary]],bloomfawn:[['guard','Special',primary],['cast','Special',primary],['cast','Special',primary]],duskhare:[['strike','Physical',primary],['cast','Special',primary],['heavy','Physical',primary]],chipcub:[['heavy','Physical',primary],['cast','Physical',primary],['heavy','Physical',primary]],glintcub:[['heavy','Physical',primary],['cast','Special',primary],['cast','Special',primary]],lavyke:[['heavy','Physical',primary],['cast','Special',primary],['cast','Special',primary]],nimbli:[['cast','Special',primary],['guard','Special',primary],['cast','Special',primary]],zapolotl:[['cast','Special',secondary],['heavy','Physical',primary],['cast','Special',primary]],lambeau:[['heavy','Physical',primary],['cast','Special',primary],['heavy','Physical',primary]]}[id];
 const [clip,category,element]=type[Math.min(slot,2)];
 const t={id:id+'-'+slot,name:n,clip,category,element,icon:clip==='guard'?'shield':m.fx==='flora'||m.fx==='petal'?'leaf':m.fx==='wool'||m.fx==='current'?'water':m.fx==='lava'?'fire':'burst',level:[1,3,5,7][slot],cost:Math.ceil([18,24,30,34][slot]*(m.ability.modifiers.auraCost??1)),power:[18,23,26,30][slot],accuracy:.94,cooldown:[3.5,4.5,6,8][slot]};
 // Both elements are in the starting four of a dual type, half and half.
 if((id==='budzap'||id==='zapolotl')&&slot===3)t.element=secondary;
 if(['chipcub','lambeau','lavyke'].includes(id)&&clip==='heavy')t.profile={armor:2};
 if(clip==='guard')Object.assign(t,{guardReduction:.65,duration:1.2});
 if(id==='budzap'&&slot===1)t.profile={range:'Mid',reach:.30,travel:0};
 if((id==='bloomfawn'&&slot===1)||(id==='nimbli'&&slot===0))Object.assign(t,{kind:'support',heal:id==='bloomfawn'?.20:.15,power:0,cost:id==='bloomfawn'?32:26,cooldown:10,profile:{range:'Self',travel:0}});
 return t;
}
// The ten with generated everyday clips. The newer lines are poses only.
export const surveyIds=rows.map(r=>r[0]);
export const surveyMonari=Object.fromEntries([...rows.map(([id,name,elements,role,taxonomy,color,base,abilityName,modifiers,abilityDescription,fx,moves])=>{
 const [hp,attack,defense,specialAttack,specialDefense,speed]=base;
 const ability={id:id+'-passive',name:abilityName,description:abilityDescription,modifiers};
 const m={id,name,elements,element:elements[0].toLowerCase(),elementLabel:elements.join(' / '),color,code:elements[0],className:role,role,fx,moves,ability,recovery:speed>=60?.88:speed<40?1.05:.97,affinity:abilityName,notes:descriptions[id],description:descriptions[id],profile:{slug:id,elements,taxonomies:[taxonomy],capabilities:caps[id]},stats:{hp,attack,defense,specialAttack,specialDefense,speed,aura:60,soulSync:70,level:7}};
 m.techniques=[moves[1],moves[2],moves[3],({sparail:'Needle Arc',budzap:'Static Petal',bloomfawn:'Petal Spiral',duskhare:'Gloom Disc',chipcub:'Crag Burst',glintcub:'Prism Flare',lavyke:'Molten Shard',nimbli:'Astral Mote',zapolotl:'Surge Orb',lambeau:'Foam Guardbreak'})[id]].map((n,i)=>native(id,m,n,i));
 return [id,m];
}),...Object.entries(NEW_LINES).map(([id,line])=>[id,lineMonari(id,line)])]);
