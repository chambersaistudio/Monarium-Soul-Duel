// Moves that do no damage at all (the creator's list, Dec 31). They are for the small ones: a
// Common or a Rare with the right song is worth a place on any team. Nobody gets more than two
// of them, and nobody who already hits like a truck gets any.
//   zone  something that stays round the user (zones.js): run in, and it gets you
//   hex   a shot or a spot on the ground that leaves a condition behind. A guard stops it.
const cast = { category: "Status", power: 0, heal: 0, clip: "cast", accuracy: 1 };
const around = rest => ({ ...cast, kind: "support", motion: "field", contacts: [.40], duration: 1.05, profile: { range: "Self", travel: 0 }, ...rest });
const sent = rest => ({ ...cast, kind: "projectile", motion: "bolt", shots: [.42], duration: 1.05, hex: true, profile: { range: "Long", travel: 0 }, ...rest });
const under = rest => ({ ...cast, kind: "area", motion: "field", contacts: [.52], duration: 1.2, hex: true, profile: { range: "Area", travel: 0 }, ...rest });
export const STATUS_MOVES = Object.freeze({
  lullaby: around({ id: "lullaby", name: "Lullaby", element: "Neutral", cost: 20, cooldown: 11, icon: "burst", zone: { type: "song", radius: .36, time: 1.15 }, effect: { condition: "sleep", duration: 2.8 }, summary: "Sings one note, and for one second a ring of music lies on the ground around it. Whoever runs into it falls asleep, even behind a guard. An Aura Step gets out of it." }),
  shade: sent({ id: "dream-shade", name: "Dream Shade", element: "Dark", cost: 24, cooldown: 15, icon: "burst", shade: true, projectileSpeed: 1.25, effect: { condition: "sleep", duration: 2.2 }, summary: "Its shadow runs ahead without it. If the shadow gets a clean hit, the opponent falls asleep." }),
  flash: around({ id: "flash-burst", name: "Flash Burst", element: "Light", cost: 18, cooldown: 12, icon: "burst", contacts: [.30], duration: .8, zone: { type: "flash", radius: .33, time: .5 }, summary: "Everything around it turns white. Whoever stands close is Blinded. From far away it’s only pretty." }),
  snare: sent({ id: "thunder-snare", name: "Thunder Snare", element: "Thunder", cost: 18, cooldown: 11, icon: "bolt", projectileSpeed: 1.1, effect: { condition: "stun", duration: .6, then: { condition: "slow", duration: 5 } }, summary: "A crackling loop of static. It Stuns for a moment, and the tingling Slows the opponent afterwards." }),
  mist: sent({ id: "soaking-mist", name: "Soaking Mist", element: "Water", cost: 13, cooldown: 9, icon: "water", motion: "breath", effect: { condition: "slow", duration: 5 }, summary: "Breathes out a bank of cold fog. It rolls over the opponent and leaves it Soaked: slower, and a lot more afraid of Thunder." }),
  cloud: under({ motion: "breath", id: "toxic-cloud", name: "Toxic Cloud", element: "Flora", cost: 16, cooldown: 11, icon: "leaf", effect: { condition: "poison", duration: 5 }, summary: "A puff of bad air comes up under the opponent. It Poisons, and healing only does half." }),
  kindle: under({ id: "slow-burn", name: "Slow Burn", element: "Fire", cost: 14, cooldown: 10, icon: "fire", effect: { condition: "burn", duration: 4 }, summary: "Warms up the floor until somebody notices. It Burns, and a burning target takes more damage from everyone." }),
  eye: sent({ id: "evil-eye", name: "Evil Eye", element: "Dark", cost: 18, cooldown: 12, icon: "burst", projectileSpeed: 1.4, curse: 2, summary: "It just looks at you. That’s two curses, and every curse makes your attacks weaker." }),
});
// Who learns which. Luminox and the starters are left out on purpose.
export const STATUS_FOR = Object.freeze({
  reedstep: ["lullaby"], lambeau: ["lullaby"], celphin: ["lullaby"], mistowl: ["lullaby"],
  duskle: ["shade"], shadynt: ["shade"], noctyst: ["shade"], wispiki: ["shade"], nebul: ["shade"],
  glintcub: ["flash"], "vivix-light": ["flash"], chronibun: ["flash"], lumikid: ["flash"], lunaire: ["flash"],
  voltkit: ["snare"], boltling: ["snare"], budzap: ["snare"], stellison: ["snare"],
  foamlet: ["mist"], tidelet: ["mist"], zapolotl: ["mist"], corali: ["mist"], splashit: ["mist"],
  kryss: ["cloud"], fernix: ["cloud"], noctolin: ["cloud"],
  ashkin: ["kindle"], flareodon: ["kindle"], coalboar: ["kindle"], cindralis: ["kindle"],
  shadowkit: ["eye"], duskhare: ["eye"],
});
// Another colour for an element (battle-art.js, HUE_INK), and whose Soul Burst always wears it.
// A status move with `boost.hue` puts it on every attack of that element while it lasts.
export const HUES = Object.freeze({ violet: "thunder", black: "fire", ember: "fire", magma: "fire" });
export const BURST_HUE = Object.freeze({ arclaw: "violet", inferx: "black" });
