// Evolution lines that joined after the first nineteen (Dec 29). One entry holds
// everything about a line: who it is, how it fights, what it grows into and which
// poses perform each move. The shared tables (survey-species, archetypes,
// abilities, choreo-tracks, mastery-moves, stages) read their rows from here, so
// adding a line is adding one entry plus its drawings. No imports: read-only data.
const run = (contacts, rest) => ({ clip: "strike", kind: "melee", category: "Physical", icon: "swords", motion: "combo", contacts, ...rest, profile: { range: "Close", reach: .16, travel: .58, ...rest.profile } });
const hold = (contacts, rest) => ({ clip: "heavy", kind: "melee", category: "Physical", icon: "shield", motion: "slam", contacts, ...rest, profile: { range: "Close", reach: .32, travel: 0, ...rest.profile } });
const shot = (shots, rest) => ({ clip: "cast", kind: "projectile", category: "Special", icon: "burst", motion: shots.length > 1 ? "twins" : "bolt", shots, ...rest, profile: { range: "Long", travel: 0, ...rest.profile } });
const quake = (at, rest) => ({ clip: "cast", kind: "area", category: "Special", icon: "burst", motion: "field", contacts: [at], ...rest, profile: { range: "Area", travel: 0, ...rest.profile } });
const focus = rest => ({ clip: "cast", kind: "support", category: "Status", icon: "burst", motion: "field", power: 0, heal: 0, contacts: [.52], duration: 1.15, accuracy: 1, ...rest, profile: { range: "Self", travel: 0 } });
const tune = (level, power, cost, cooldown, move) => ({ level, power, cost, cooldown, accuracy: 1, available: true, mastery: true, duration: 1.2, ...move });
const native = (name, element, power, cost, cooldown, move) => ({ name, element, power, cost, cooldown, accuracy: .94, ...move });

export const NEW_LINES = {
  foamlet: {
    name: "Foamlet", elements: ["Water", "Wind"], role: "Water bird chick", taxonomy: "Sylph", color: "#86d6ff", fx: "current", archetype: "Special",
    base: [92, 37, 36, 61, 47, 63], caps: ["Wings", "Beak", "Agile", "Fluid", "Aura"],
    notes: "A cheerful water-plumed chick. Its little wings scatter bubbles every time it hops, which is always.",
    ability: ["Sea Breeze", { syncRecovery: 1.25 }, "Passive recovery toward starting Sync is 25% faster."],
    abilities: [
      ["bubble-coat", "Bubble Coat", "A film of bubbles takes the sting out. Special hits hurt 12% less.", { while: [{ against: { category: "Special" }, guard: .88 }] }],
      ["following-wind", "Following Wind", "Every Wind attack that lands makes the next Water attack 20% stronger.", { on: [{ event: "hit", for: { element: "Wind" }, do: { boost: { power: 1.2, left: 6, hits: 1, element: "Water" } } }] }],
    ],
    basic: { name: "Splash Peck", contacts: [.54], motion: "peck", category: "Special", summary: "A wet little peck, a kick or a slap of the wing." },
    charged: "Wing Slap", burst: "Song of the Sea",
    burstSpec: { kind: "projectile", shots: [.30, .48, .68], motion: "wave", element: "Water", duration: 2.2, profile: { range: "Long", travel: 0 } },
    techniques: [
      native("Aqua Wing", "Water", 18, 18, 3.5, run([.44, .62], { category: "Special", icon: "water", motion: "wing", duration: 1.1, summary: "Darts in and slaps the target twice with dripping wings." })),
      native("Bubble Volley", "Water", 22, 22, 4.5, shot([.30, .54], { icon: "water", summary: "Two fat bubbles that burst much harder than they look." })),
      native("Torrent Glide", "Wind", 26, 28, 6, shot([.42], { icon: "step", motion: "wave", push: .07, summary: "Beats both wings forward and sends a wall of wet wind. Pushes back on a clean hit." })),
      native("Foam Burst", "Water", 25, 25, 7, hold([.42], { category: "Special", icon: "water", motion: "nova", duration: 1.05, effect: { condition: "slow", duration: 3 }, summary: "Spins on the spot in a burst of foam. Anyone running in is hit and Slowed." })),
    ],
    tracks: {
      ready: "b1", guard: "a7", hurt: "a8", win: "b8", dodge: "a4", charge: "a1", tempo: 4,
      basic: ["a1 | a3 glide | b1 | a2.jab.beak | b1", "a1 | a3 glide | a4.hop | b2.fly.kick | b1", "a1 | a3 glide | a5 | a6.lunge.wing | b1"],
      charged: "a1 a1 | a3 glide | a5 | a6.lunge.wing | b1",
      moves: ["a1 | a3 glide | a5 | a6.lunge.wing b4.lunge.wing | b1", "a1 | | | b6.recoil b6.recoil | b1", "a5 a4 | | | b4.recoil | b1", "a1 | | b5.twirl | b5.twirl.nova | b1"],
      burst: "a4 a4 b5.twirl | | | b6.recoil b4.recoil b6.recoil | b8 b1",
      shoot: "a1 | | | b6.recoil b6.recoil | b1", wave: "a5 | | | b4.recoil | b1", breath: "a1 | | | b6.brace | b1", field: "a4 | | | b8.rise | b1",
      strike: "a1 | a3 glide | a5 | a6.lunge.wing b2.fly.kick | b1", ram: "a1 | a3 glide | a3 | b3.fly.body | b1",
    },
    mastery: [
      ["rain-song", "Rain Song", "Water", "a1 a4 | | | b6.brace | b8 b1", tune(15, 0, 17, 14, focus({ icon: "water", weather: "rain", summary: "Sings until the sky answers. Rain for 12 seconds: Water moves hit 25% harder, Fire moves 30% softer." }))],
      ["whirlpool", "Whirlpool", "Water", "b5.twirl a4 | | | b4.recoil | b1", tune(28, 31, 25, 7, quake(.56, { icon: "water", effect: { condition: "slow", duration: 3 }, summary: "Stirs the air into water. A whirlpool opens where the target stands. Slows." }))],
      ["tidal-aria", "Tidal Aria", "Water", "a1 a4 a4 | | | b6.recoil | b8 b1", tune(45, 42, 33, 10, shot([.56], { icon: "water", motion: "wave", duration: 1.6, projectileSpeed: .8, push: .09, summary: "One long note, one enormous wave. Slow, and pushes back everything it touches." }))],
    ],
    look: { style: "water", muzzle: .27, home: "water" }, feet: 2,
    stages: [["crestwave", "Crestwave", "It stopped hopping and started riding the mist. The tail now hits before the beak does.", 3.6], ["aqualume", "Aqualume", "A river that decided to fly. When it sings, the sea goes quiet to listen.", 4.9]],
  },
  gemora: {
    name: "Gemora", elements: ["Aether"], role: "Crystal duelist", taxonomy: "Drake", color: "#b58cff", fx: "aether", archetype: "Special",
    base: [86, 43, 38, 62, 46, 57], caps: ["Claws", "Hands", "Agile", "Caster", "Aura"],
    notes: "A curious crystal drake. The shards on its tail store Aether, and it can’t resist finding out how much.",
    ability: ["Facet Eye", { critical: .03 }, "Adds 3 percentage points of critical chance, within the 20% cap."],
    abilities: [
      ["overcharge", "Overcharge", "While Aura is 70 or higher, Special attacks hit 12% harder.", { while: [{ when: { auraAbove: 70 }, for: { category: "Special" }, power: 1.12 }] }],
      ["shatterpoint", "Shatterpoint", "Every critical hit makes the next hit 30% stronger.", { on: [{ event: "critical", do: { boost: { power: 1.3, left: 6, hits: 1 } } }] }],
    ],
    basic: { name: "Shard Claws", contacts: [.42, .62], duration: 1, motion: "claws", category: "Special", summary: "Two quick swipes with claws lit from inside." },
    charged: "Crystal Lash", burst: "Geode Nova",
    burstSpec: { kind: "projectile", shots: [.32, .46, .60, .76], motion: "feather", element: "Aether", duration: 2.2, profile: { range: "Long", travel: 0 } },
    techniques: [
      native("Aether Claw", "Aether", 19, 18, 3.5, run([.40, .60], { category: "Special", icon: "paw", motion: "claws", duration: 1.1, summary: "Dashes in, swipes across and rips upward." })),
      native("Shard Pulse", "Aether", 22, 23, 4.5, shot([.52], { summary: "Cups Aether in both hands and thrusts it forward." })),
      native("Crystal Tail", "Aether", 25, 25, 6, hold([.40], { category: "Special", icon: "swords", motion: "tail", duration: 1.05, profile: { reach: .34 }, summary: "Turns on its heel and swings a tail full of shards at whoever is close." })),
      native("Shard Barrage", "Aether", 29, 31, 7.5, shot([.32, .48, .64], { motion: "feather", duration: 1.4, summary: "Aims its tail over its shoulder and fires three shards in a row." })),
    ],
    tracks: {
      ready: "b1", guard: "a7", hurt: "a8", win: "b8", dodge: "a4", charge: "a6", tempo: 3.6,
      basic: ["a1 | a3 dash | b1 | a2.jab.claw b2.rise.claw | b1", "a1 | a3 dash | b1 | b7.lunge.claw a2.jab.claw | b1", "a1 | a3 dash | b4.turn | a5.sweep.tail b2.rise.claw | b1"],
      charged: "a1 a1 | a3 dash | b4.twirl | a5.lunge.tail | b1",
      moves: ["a1 | a3 dash | a1 | a2.jab.claw b2.rise.claw | b1", "a6 a6 | | | b3.recoil | b1", "a1 | | b4.turn | a5.sweep.tail | b1", "a1 b4.turn | | | b5.recoil b5.recoil b5.recoil | b1"],
      burst: "a6 a6 b6 | | | b5.recoil b3.recoil b5.recoil b3.recoil | b8 b1",
      shoot: "a6 | | | b3.recoil b5.recoil | b1", breath: "a6 a6 | | | b3.brace | b1", field: "a6 | | | b6.rise | b1",
      strike: "a1 | a3 dash | b1 | a2.jab.claw b2.rise.claw | b1", ram: "a1 | a3 dash | a4.hop | b7.slam.claw | b1",
    },
    mastery: [
      ["prism-skin", "Prism Skin", "Aether", "a6 | | | b6.rise | b1", tune(15, 0, 15, 12, focus({ icon: "shield", boost: { guard: .8, left: 8 }, summary: "Crystal closes over its scales. Takes 20% less damage for 8 seconds." }))],
      ["geode-slam", "Geode Slam", "Stone", "a1 a4.hop | | | b7.slam.claw | b1", tune(28, 32, 26, 7, quake(.58, { icon: "shield", summary: "Jumps and drives a claw into the floor. A geode splits open under the target." }))],
      ["starcore-cannon", "Starcore Cannon", "Aether", "a6 b4.turn a1 | | | b5.recoil | b1", tune(45, 43, 34, 10, shot([.58], { duration: 1.6, projectileSpeed: .9, summary: "Everything the tail has stored, out of one shard, all at once." }))],
    ],
    look: { style: "aether", muzzle: .30, home: "aether" }, feet: 2.9, stages: [],
  },
  fernix: {
    name: "Fernix", elements: ["Flora", "Wind"], role: "Canopy striker", taxonomy: "Feral", color: "#96dd5f", fx: "flora", archetype: "Physical",
    base: [90, 60, 41, 38, 42, 66], caps: ["Hands", "Feet", "Agile", "Leaves", "Aura"],
    notes: "A bright leaf-crested sprinter. It steers with its fern tail and picks its fights by how fun they look.",
    ability: ["Canopy Runner", { cooldown: .93 }, "Techniques recover 7% faster."],
    abilities: [
      ["tailwind", "Tailwind", "Landing a run-up attack makes it 20% faster for 4 seconds.", { on: [{ event: "hit", for: { delivery: "rush" }, do: { boost: { speed: 1.2, left: 4 } } }] }],
      ["sunlit-heart", "Sunlit Heart", "In sunlight it moves 15% faster and slowly heals.", { while: [{ when: { weather: "sun" }, speed: 1.15, mend: .007 }] }],
    ],
    basic: { name: "Vine Jabs", contacts: [.36, .52, .70], duration: 1.05, motion: "combo", category: "Physical", summary: "Left, right and a side kick. Vines around the knuckles." },
    charged: "Frond Whirl", burst: "Emerald Cyclone",
    burstSpec: { contacts: [.34, .48, .62, .78], motion: "combo", duration: 2.2, profile: { range: "Mid", reach: .22, travel: .6 } },
    techniques: [
      native("Vine Rush", "Flora", 19, 18, 3.5, run([.36, .50, .68], { icon: "leaf", duration: 1.2, summary: "Punch, punch, kick, faster than it takes to say so." })),
      native("Razor Frond", "Wind", 22, 22, 4.5, shot([.46], { category: "Physical", icon: "leaf", motion: "wave", summary: "Swings its fern tail and lets a sharp green gust fly off the end." })),
      native("Frond Sweep", "Flora", 25, 24, 6, hold([.40], { icon: "leaf", motion: "tail", duration: 1.05, profile: { reach: .34 }, summary: "Spins on the spot with the tail out. Anyone running in runs into it." })),
      native("Canopy Kick", "Wind", 30, 29, 7, run([.54], { clip: "heavy", icon: "step", motion: "kick", duration: 1.1, profile: { travel: .62, approachSpeed: 1.3 }, summary: "A flying kick from one end of the arena to the other." })),
    ],
    tracks: {
      ready: "b1", guard: "a7", hurt: "a8", win: "b8", dodge: "a4", charge: "a1", tempo: 4.4,
      basic: ["a1 | a3 dash | b1 | a2.jab.punch b2.jab.punch a5.lunge.kick | b1", "a1 | a3 dash | b1 | b2.jab.punch a2.jab.punch b5.sweep.tail | b1", "a1 | a3 leap | b1 | b7.fly.kick a2.jab.punch b2.jab.punch | b1"],
      charged: "a1 a1 | a3 dash | b4.twirl | b5.lunge.tail | b1",
      moves: ["a1 | a3 dash | a1 | b2.jab.punch a2.lunge.punch a5.lunge.kick | b7 b1", "b4.turn | | | b5.recoil | b1", "a1 | | b4.turn | b5.sweep.tail | b1", "a1 | a3 leap | a4.hop | b7.fly.kick | b1"],
      burst: "a6 b4.twirl | a3 dash | b4.twirl | b5.sweep.tail a2.jab.punch a5.lunge.kick b7.fly.kick | b8 b1",
      shoot: "a6 | | | b3.recoil b5.recoil | b1", wave: "b4.turn | | | b5.recoil | b1", breath: "a6 a6 | | | b3.brace | b1", field: "a6 | | | b6.rise | b1",
      strike: "a1 | a3 dash | b1 | a2.jab.punch b2.jab.punch | b1", ram: "a1 | a3 leap | a4.hop | b7.fly.kick | b1",
    },
    mastery: [
      ["sun-greeting", "Sun Greeting", "Flora", "a6 | | | b6.rise | b8 b1", tune(15, 0, 16, 14, focus({ icon: "leaf", weather: "sun", heal: .06, summary: "Arms up, face to the sky. Restores 6% HP and brings sunlight for 12 seconds." }))],
      ["cyclone-frond", "Cyclone Frond", "Wind", "a1 | | b4.twirl | b5.twirl.tail b4.twirl.tail | b1", tune(28, 31, 25, 6.5, hold([.36, .56], { icon: "step", motion: "tail", push: .08, duration: 1.25, profile: { reach: .35 }, summary: "Two full turns with the tail out. The second one throws the target back." }))],
      ["forest-fury", "Forest Fury", "Flora", "a1 | a3 dash | b1 | a2.jab.punch b2.jab.punch b5.sweep.tail b7.fly.kick | b1", tune(45, 42, 33, 9.5, run([.28, .42, .58, .78], { icon: "leaf", duration: 1.6, summary: "Fist, fist, tail, kick. The whole forest, one after another." }))],
    ],
    look: { style: "leaf", muzzle: .30, home: "flora" }, feet: 3, stages: [],
  },
  prismaris: {
    name: "Prismaris", elements: ["Aether"], role: "Prism controller", taxonomy: "Astral", color: "#9fb4ff", fx: "aether", archetype: "Special",
    base: [80, 31, 43, 66, 57, 56], caps: ["Caster", "Aura", "Precision", "Fluid"],
    notes: "A floating crystal that bends incoming energy. It watches a fight the way others read a book.",
    ability: ["Refraction", { auraCost: .93 }, "Techniques consume 7% less Aura, rounded up."],
    abilities: [
      ["mirror-mind", "Mirror Mind", "A perfect guard gives back 10 Aura and makes the next Special attack 20% stronger.", { on: [{ event: "perfectGuard", do: { aura: 10, boost: { power: 1.2, left: 6, hits: 1 } } }] }],
      ["total-reflection", "Total Reflection", "Above 60% HP, Special hits hurt 18% less.", { while: [{ when: { hpAbove: .6 }, against: { category: "Special" }, guard: .82 }] }],
    ],
    basic: { name: "Shard Flick", shots: [.30, .56], duration: 1.2, motion: "twins", kind: "projectile", category: "Special", summary: "Points, and two small crystals go where it pointed." },
    charged: "Crown Strike", burst: "Infinite Facets",
    burstSpec: { kind: "projectile", shots: [.30, .44, .58, .72], motion: "feather", element: "Aether", duration: 2.3, profile: { range: "Long", travel: 0 } },
    techniques: [
      native("Crystal Rush", "Aether", 18, 18, 3.5, run([.54], { category: "Special", clip: "heavy", icon: "swords", motion: "rush", duration: 1.05, profile: { reach: .20 }, summary: "Glides in behind its own crystals and cuts straight through." })),
      native("Refraction Ray", "Aether", 23, 24, 4.5, shot([.50], { motion: "breath", duration: 1.35, summary: "Focuses light through the forehead gem into one long beam." })),
      native("Shard Orbit", "Aether", 25, 25, 6, hold([.36, .56], { category: "Special", icon: "burst", motion: "nova", duration: 1.15, profile: { reach: .34 }, summary: "Sets its crystals spinning. Anyone inside the ring is cut twice." })),
      native("Crystal Resonance", "Aether", 30, 32, 7.5, quake(.60, { icon: "burst", duration: 1.35, effect: { syncDrain: 8 }, summary: "One clear note. Crystals ring out of the ground under the target and shake its Sync." })),
    ],
    tracks: {
      ready: "b1", guard: "a7", hurt: "a8", win: "b8", dodge: "b1", charge: "a1", tempo: 1.8, floats: true,
      basic: ["a1 | | | b6.recoil a6.recoil | b1", "a1 | | | a2.recoil b6.recoil | b1", "b3.twirl | | | a6.recoil a2.recoil | b1"],
      charged: "a1 | a3 glide | a3 | b2.fly.horn | b1",
      moves: ["a1 | a3 glide | a3 | a2.lunge.blade | b1", "a5 a5 | | | b5.brace | b1", "a1 | | b3.twirl | b3.twirl.nova b2.rise.nova | b1", "a5 | | | b4.rise | b1"],
      burst: "a1 a5 a4 | | | a6.recoil b6.recoil a6.recoil b6.recoil | b8 b1",
      shoot: "a1 | | | b6.recoil a6.recoil | b1", wave: "a4 | | | a2.recoil | b1", breath: "a5 | | | b5.brace | b1", field: "a5 | | | b4.rise | b1",
      strike: "a1 | a3 glide | b3.twirl | a2.lunge.blade b7.sweep.tail | b1", ram: "a1 | a3 glide | a3 | b2.fly.horn | b1",
    },
    mastery: [
      ["prism-field", "Prism Field", "Aether", "a5 | | | a7.brace | b1", tune(15, 0, 15, 12, focus({ icon: "shield", boost: { guard: .78, left: 8 }, summary: "Raises a wall of mirrors around itself. Takes 22% less damage for 8 seconds." }))],
      ["mirror-storm", "Mirror Storm", "Aether", "a4 | | | a2.recoil a6.recoil b6.recoil | b1", tune(28, 32, 26, 7, shot([.30, .48, .66], { motion: "feather", duration: 1.4, summary: "Three crystals, three angles, one target." }))],
      ["spectrum-collapse", "Spectrum Collapse", "Light", "a5 a4 a4 | | | b5.recoil | b1", tune(45, 43, 34, 10, shot([.58], { duration: 1.7, projectileSpeed: .85, summary: "Gathers every color in the arena and gives it back as white." }))],
    ],
    look: { style: "aether", muzzle: .30, home: "aether" }, feet: 2.2,
    stages: [["prismaris-prime", "Prismaris Prime", "An ancient guardian behind walls of mirrored crystal. It has already seen how this ends.", 4.6]],
  },
  // The creator's own ghost-fire monkeys, partner line of Dwayne Holloway. "copies" is
  // the Playful Illusion: silhouettes that rush in with the real one (duel.js).
  wispiki: {
    name: "Wispiki", elements: ["Dark", "Fire"], role: "Ghost-fire trickster", taxonomy: "Wisp", color: "#ff2e84", fx: "ghost", archetype: "Balanced",
    base: [80, 48, 36, 62, 43, 65], caps: ["Hands", "Claws", "Agile", "Caster", "Aura"],
    notes: "WISS-pee-kee. A ghost-fire monkey who thinks everything is hilarious. The laugh comes from six directions. Only one of them is him.",
    ability: ["Ghost Fire", { critical: .03 }, "Adds 3 percentage points of critical chance, within the 20% cap."],
    abilities: [
      ["left-behind", "Left Behind", "Slipping past an attack leaves an illusion standing there. The next attack hits it instead.", { on: [{ event: "dodge", every: 10, do: { boost: { decoys: 1, left: 6 } } }] }],
      ["last-laugh", "Last Laugh", "Attacks hit 20% harder while the target is below a third of its HP.", { while: [{ when: { foeHpBelow: .34 }, power: 1.2 }] }],
    ],
    basic: { name: "Pickpocket Claws", contacts: [.42, .62], duration: 1, motion: "claws", category: "Physical", summary: "Two quick swipes, a tail or a kick. Whatever is funniest." },
    charged: "Ambush Drop", burst: "Playful Illusion",
    burstSpec: { contacts: [.62], motion: "claws", element: "Dark", duration: 2.2, copies: 5, profile: { range: "Mid", reach: .24, travel: .62 } },
    techniques: [
      native("Wisp Claw", "Dark", 19, 18, 3.5, run([.40, .60], { icon: "paw", motion: "claws", duration: 1.1, summary: "Skitters in, swipes across and rips upward, grinning the whole time." })),
      native("Ghost Flame", "Fire", 22, 22, 4.5, shot([.50], { icon: "fire", summary: "Cups a pink flame in both hands and tosses it. It laughs on the way over." })),
      native("Soul Snatch", "Dark", 24, 25, 6.5, hold([.42], { category: "Special", icon: "burst", motion: "claws", duration: 1.05, drain: .35, profile: { reach: .33 }, summary: "Waits for someone to come close, then grabs at the light inside them. He keeps 35% as health." })),
      native("Wisp Parade", "Fire", 28, 30, 7.5, shot([.32, .48, .64], { icon: "fire", duration: 1.4, summary: "Spins and lets three giggling wisps go, one after another." })),
    ],
    tracks: {
      ready: "b1", guard: "a7", hurt: "a8", win: "b8", dodge: "b4", charge: "a1", tempo: 4.2,
      basic: ["a1 | a3 dash | b1 | a2.jab.claw b2.rise.claw | b1", "a1 | a3 dash | b1 | b2.rise.claw a5.sweep.tail | b1", "a1 | a3 leap | a4.hop | b7.slam.claw a2.jab.claw | b1"],
      charged: "a1 a1 | a4 leap | a4.hop | b7.slam.claw | b1",
      moves: ["a1 | a3 dash | b4.twirl | b2.rise.claw a2.lunge.claw | b6 b1", "a6 a6 | | | b3.recoil | b1", "a1 a1 | | a1 | a2.lunge.claw | b6 b1", "b4.twirl | | | b3.recoil a2.recoil b3.recoil | b6 b1"],
      burst: "b6 b6 | a3 dash | a4.hop | b7.lunge.claw | b6 b8 b1",
      shoot: "a6 | | | b3.recoil a2.recoil | b1", breath: "a6 a6 | | | b5.brace | b1", field: "a6 | | | b6.rise | b1", wave: "b4.twirl | | | b3.recoil | b1",
      strike: "a1 | a3 dash | b1 | a2.jab.claw b2.rise.claw | b1", ram: "a1 | a4 leap | a4.hop | b7.slam.claw | b1",
    },
    mastery: [
      ["playful-copies", "Playful Copies", "Dark", "b4.twirl | | | b6.rise | b6 b1", tune(15, 0, 20, 14, focus({ icon: "step", boost: { decoys: 2, left: 9 }, summary: "Now there are three of him. The next two attacks hit an illusion and do nothing. Soul Bursts and attacks through the ground still find the real one." }))],
      ["creepy-chorus", "Creepy Chorus", "Dark", "b6 | | | b6.rise | b1", tune(28, 30, 26, 7, quake(.56, { icon: "burst", effect: { syncDrain: 10 }, summary: "One laugh, out of the floor, the walls and right behind the target. Shakes its Sync badly." }))],
      ["silent-inferno", "Silent Inferno", "Fire", "a1 a1 | a3 dash | b4.twirl | a2.jab.claw b2.rise.claw a5.sweep.tail b7.fly.claw | b1", tune(45, 42, 34, 10, run([.30, .44, .58, .76], { icon: "fire", category: "Special", motion: "claws", duration: 1.6, copies: 2, summary: "No laugh this time. Four hits from three shadows, and the fire arrives after." }))],
    ],
    look: { style: "wisp", muzzle: .28, home: "dark" }, feet: 2.5,
    stages: [["vexmaki", "Vexmaki", "VEKS-mah-kee. The jokes got meaner and the arms got longer. It still laughs before you do.", 3.5],
      ["malakuro", "Malakuro", "MAH-lah-koo-roh. Keeper of the pink flame. It has not needed to raise its voice in years.", 4.9]],
  },
};
export const newLineIds = Object.keys(NEW_LINES);
export const fromLines = pick => Object.fromEntries(Object.entries(NEW_LINES).map(([id, line]) => [id, pick(line, id)]));
export const lineMonari = (id, line) => {
  const [hp, attack, defense, specialAttack, specialDefense, speed] = line.base;
  const ability = { id: id + "-passive", name: line.ability[0], description: line.ability[2], modifiers: line.ability[1] };
  return { id, name: line.name, elements: line.elements, element: line.elements[0].toLowerCase(), elementLabel: line.elements.join(" / "), color: line.color, code: line.elements[0],
    className: line.role, role: line.role, fx: line.fx, moves: [line.basic.name, line.charged, line.techniques[1].name, line.burst], ability,
    recovery: speed >= 60 ? .88 : speed < 40 ? 1.05 : .97, affinity: ability.name, notes: line.notes, description: line.notes,
    profile: { slug: id, elements: line.elements, taxonomies: [line.taxonomy], capabilities: line.caps },
    stats: { hp, attack, defense, specialAttack, specialDefense, speed, aura: 60, soulSync: 70, level: 7 },
    techniques: line.techniques.map((t, slot) => ({ id: id + "-" + slot, level: [1, 3, 7, 10][slot], ...t, cost: Math.ceil(t.cost * (ability.modifiers.auraCost ?? 1)) })) };
};
export const lineTracks = (id, line) => ({ ...line.tracks, moves: Object.fromEntries(line.tracks.moves.map((track, slot) => [id + "-" + slot, track])) });
