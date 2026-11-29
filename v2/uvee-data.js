// First Rift balance proposal. Type/identity follow the creator's correction;
// Astral Bloom name and numerical values are beta design, not evolution canon.
export const ASTRAL_BLOOM = Object.freeze({duration:8, specialDamage:1.15, reflectStart:.08, reflectEnd:.30});
export const uvee = {
 id:'uvee', name:'Uvee', element:'aether', elementLabel:'Aether', color:'#c6abff', code:'Astral',
 className:'Cosmic ranged attacker', role:'Special attacker / controller', recovery:.91,
 profile:{slug:'uvee',elements:['Aether'],taxonomies:['Astral'],capabilities:['Floating','Tails','Hands','Aura','Barrier']},
 stats:{hp:92,attack:32,defense:35,specialAttack:78,specialDefense:58,speed:62,aura:58,soulSync:70,level:7},
 ability:{id:'cosmic-resonance',name:'Cosmic Resonance',description:'Soul Burst activates Astral Bloom for 8 seconds: special attacks deal 15% more damage. Remains Aether; no healing or invulnerability.',modifiers:{}},
 moves:['Twin-Tail Sweep','Halo Glide','Star Pulse','Astral Bloom'], affinity:'Aether control',
 notes:'Erix’s floating Aether partner. Open-palmed energy pulses, waves and timed reflective barriers control distance. Physical offense uses two ribbon tails or a shielded glide, never a boxing combo. Astral Bloom reveals galaxy eyes, starfield ears and constellation markings.',
 techniques:[
  {id:'uvee-star-pulse',name:'Star Pulse',clip:'cast',icon:'burst',category:'Special',element:'Aether',power:18,cost:18,cooldown:3,level:1},
  {id:'uvee-orbital-wave',name:'Orbital Wave',clip:'cast',icon:'burst',category:'Special',element:'Aether',power:26,cost:26,cooldown:4.5,level:3},
  {id:'uvee-mirror-veil',name:'Mirror Veil',clip:'guard',icon:'shield',category:'Status',element:'Aether',power:0,cost:20,cooldown:7,duration:.72,level:5},
  {id:'uvee-halo-glide',name:'Halo Glide',clip:'heavy',icon:'step',category:'Physical',element:'Aether',power:22,cost:24,cooldown:5.5,level:7},
 ],
};
