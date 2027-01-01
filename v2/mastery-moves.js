// Moves a Monari grows into. The four natives carry it through level ten; these
// are what it is still learning at 15, 28 and 45. Each row is the whole move:
// rules, words and the body poses that perform it (choreo-tracks.js notation).
// Read-only data. Adding a row here puts the move in the learnset, the battle,
// the move list screen, the admin move pool and the database.
import { fromLines } from "./new-lines.js";
const run = (contacts, rest) => ({ clip: "strike", kind: "melee", category: "Physical", icon: "swords", motion: "combo", contacts, ...rest, profile: { range: "Close", reach: .16, travel: .58, ...rest.profile } });
const hold = (contacts, rest) => ({ clip: "heavy", kind: "melee", category: "Physical", icon: "shield", motion: "slam", contacts, ...rest, profile: { range: "Close", reach: .32, travel: 0, ...rest.profile } });
const shot = (shots, rest) => ({ clip: "cast", kind: "projectile", category: "Special", icon: "burst", motion: shots.length > 1 ? "twins" : "bolt", shots, ...rest, profile: { range: "Long", travel: 0, ...rest.profile } });
const quake = (at, rest) => ({ clip: "cast", kind: "area", category: "Special", icon: "burst", motion: "field", contacts: [at], ...rest, profile: { range: "Area", travel: 0, ...rest.profile } });
const focus = rest => ({ clip: "cast", kind: "support", category: "Status", icon: "burst", motion: "field", power: 0, heal: 0, contacts: [.52], duration: 1.15, accuracy: 1, ...rest, profile: { range: "Self", travel: 0 } });

// level, power, Aura, cooldown
const tune = (level, power, cost, cooldown, move) => ({ level, power, cost, cooldown, accuracy: 1, available: true, mastery: true, duration: 1.2, ...move });

const ROWS = {
  ...fromLines(line => line.mastery),
  flarepaw: [
    ["ignition-kata", "Ignition Kata", "Fire", "a6 b4.twirl | | | b6.rise | b1",
      tune(15, 0, 16, 12, focus({ boost: { power: 1.2, left: 8 }, summary: "Breathes in, turns once and lights both palms. Everything hits 20% harder for 8 seconds." }))],
    ["phoenix-upper", "Phoenix Upper", "Fire", "c1 | | c7.turn | c5.rise.palm | c1",
      tune(28, 34, 27, 7, hold([.42], { icon: "paw", motion: "palm", effect: { condition: "burn", duration: 4 }, summary: "Waits, turns inside the attack and drives a burning palm straight up. Burns." }))],
    ["solar-furnace", "Solar Furnace", "Fire", "a6 a6 a6 | | | b5.recoil | b1",
      tune(45, 42, 33, 10, shot([.56], { icon: "fire", duration: 1.6, projectileSpeed: .8, effect: { condition: "burn", duration: 4 }, summary: "Packs a whole furnace between two palms and lets it go. Slow, huge and hard to stop." }))],
  ],
  droplet: [
    ["natures-cry", "Nature’s Cry", "Water", "b4.twirl b4.twirl | | | b8.rise | b1",
      tune(15, 0, 17, 14, focus({ icon: "water", weather: "rain", summary: "Calls the rain for 12 seconds. Water moves hit 25% harder, Fire moves 30% softer." }))],
    ["typhoon-kicks", "Typhoon Kicks", "Water", "a1 | a4 dash | c1 | a2.jab.claw c2.jab.punch b6.fly.kick a7.slam.fist | b1",
      tune(28, 32, 26, 6.5, run([.28, .42, .58, .76], { duration: 1.45, icon: "paw", summary: "Swipe, punch, dropkick, hammer. Four hits that share one big budget." }))],
    ["abyssal-hammer", "Abyssal Hammer", "Water", "a1 a1 | a6 wheel | a7.hop | a7.slam.fist | a1 b1",
      tune(45, 42, 33, 9.5, run([.56], { clip: "heavy", duration: 1.5, motion: "slam", push: .08, profile: { armor: 2 }, summary: "Cartwheels across the arena and brings both fists down with the weight of the deep sea. Throws the opponent back." }))],
  ],
  sproutodon: [
    ["photosynthesis", "Photosynthesis", "Flora", "a6 a6 | | | b6.rise | b1",
      tune(15, 0, 20, 14, focus({ icon: "leaf", heal: .14, sunHeal: .24, summary: "Turns light into health: restores 14% HP, or 24% in sunlight." }))],
    ["thorn-cage", "Thorn Cage", "Flora", "a6 b6 | | | b3.plant | b1",
      tune(29, 32, 26, 7, quake(.60, { category: "Physical", icon: "leaf", duration: 1.4, effect: { weaken: { guard: 1.18, left: 6 } }, summary: "Roots lock shut around the opponent. It takes 18% more damage for 6 seconds." }))],
    ["solar-core", "Sunfall", "Flora", "a6 b6 | | | b7.slam | b3 b1",
      tune(45, 42, 33, 10, quake(.60, { icon: "leaf", category: "Physical", motion: "stomp", duration: 1.6, weather: "sun", summary: "Soaks up the sun, jumps and lands with all of his weight. The sky stays bright for 12 seconds afterwards." }))],
  ],
  umbrelette: [
    ["soul-siphon", "Soul Siphon", "Dark", "b5 b5 | | | b4.recoil | b1",
      tune(24, 26, 21, 6.5, shot([.46], { drain: .4, summary: "A hungry orb of shadow. He gets back 40% of the damage it does as health." }))],
    ["eclipse-veil", "Eclipse Veil", "Dark", "b5 | | | b6.rise | b1",
      tune(31, 0, 17, 13, focus({ boost: { speed: 1.25, power: 1.12, left: 8 }, summary: "Pulls the dark in close. Moves 25% faster and hits 12% harder for 8 seconds." }))],
    ["thousand-talons", "Thousand Talons", "Dark", "a1 | b3 dash | a1 | a2.lunge.claw a3.sweep.claw a2.lunge.claw a3.sweep.claw a2.lunge.claw | b1",
      tune(46, 42, 33, 9.5, run([.24, .37, .50, .62, .78], { duration: 1.7, motion: "claws", icon: "paw", summary: "Five savage claw strikes in one breath, ending from the air." }))],
  ],
  miko: [
    ["inner-stillness", "Inner Stillness", "Neutral", "b2 b7 | | | b7.brace | b1",
      tune(15, 0, 14, 12, focus({ cleanse: true, sync: 15, boost: { power: 1.15, left: 8 }, summary: "Closes his eyes for one heartbeat. Shakes off conditions, restores 15 Sync and hits 15% harder for 8 seconds." }))],
    ["crescent-heel", "Crescent Heel", "Neutral", "a1 | a7 leap | a7.hop | b4.slam.kick | b1",
      tune(28, 33, 26, 7, run([.54], { clip: "heavy", icon: "step", motion: "kick", effect: { weaken: { guard: 1.15, left: 6 } }, summary: "Leaps in and drops a heel like an axe. The opponent takes 15% more damage for 6 seconds." }))],
    ["hundred-fists", "Hundred Fists", "Light", "b2 | a1 dash | b1 | a2.jab.punch a3.jab.punch b3.lunge.punch a2.jab.punch a3.jab.punch b3.lunge.punch a2.jab.punch a4.rise.punch | b1",
      tune(45, 46, 35, 10, run([.16, .25, .34, .43, .52, .61, .70, .84], { duration: 2.1, icon: "paw", summary: "Too fast to count. Eight glowing punches, the last one lifting off the ground." }))],
  ],
  voltkit: [
    ["overcharge", "Overcharge", "Thunder", "a6 a6 | | | b5.brace | b1",
      tune(15, 0, 14, 12, focus({ icon: "bolt", boost: { power: 1.15, speed: 1.15, left: 8 }, summary: "Every hair stands up. 15% faster and 15% stronger for 8 seconds." }))],
    ["thunder-dash", "Thunder Dash", "Thunder", "a1 a1 | a4 gallop | a4 | a2.lunge.claw | b3 b1",
      tune(22, 28, 23, 5.8, run([.50], { duration: 1, motion: "rush", icon: "step", since: 327, profile: { approachSpeed: 1.8 }, summary: "Runs so fast that the thunder has to catch up. The hit lands first, and the sound comes after." }))],
    ["storm-hunt", "Storm Hunt", "Thunder", "a1 | a4 gallop | b2.hop | a2.jab.claw a3.jab.claw a7.sweep.tail a5.slam.claw b6.flip.claw | b3 b1",
      tune(52, 46, 35, 10.5, run([.24, .36, .50, .64, .80], { duration: 1.9, motion: "claws", icon: "paw", since: 327, needs: 2, effect: { condition: "slow", duration: 3 }, summary: "The hunt of a grown lynx. It comes from every side, five times, and it never lets go of the storm. Slows." }))],
    ["chain-pounce", "Chain Pounce", "Thunder", "a1 | a4 gallop | b2.hop | a5.slam.claw a3.lunge.claw b6.flip.claw | b3 b1",
      tune(28, 32, 26, 6.5, run([.32, .52, .74], { duration: 1.4, motion: "claws", icon: "paw", summary: "Pounce, rake, flip and rake again, like lightning jumping between rods." }))],
    ["skybreaker", "Skybreaker", "Thunder", "a6 a6 | | | b5.brace | b1",
      tune(45, 41, 32, 10, quake(.60, { icon: "bolt", duration: 1.5, effect: { condition: "stun", duration: .25 }, summary: "Calls one enormous bolt down on the spot where the opponent stands. Stuns." }))],
  ],
  pangnor: [
    ["lightning-rod", "Lightning Rod", "Thunder", "b4 | | | b7.brace | b1",
      tune(15, 0, 12, 13, focus({ icon: "bolt", aura: 18, boost: { guard: .8, left: 8 }, summary: "Raises its horn to the sky. Takes 20% less damage for 8 seconds and recovers 18 Aura." }))],
    ["siege-charge", "Siege Charge", "Steel", "a1 a1 | b2 gallop | b2 | a2.lunge.horn b5.lunge.body | b1",
      tune(29, 33, 26, 7.5, run([.44, .66], { clip: "heavy", duration: 1.35, motion: "ram", profile: { armor: 2 }, summary: "Horn first, then the rest of the tank. Light hits cannot stop it." }))],
    ["world-breaker", "World Breaker", "Steel", "b4 a4.hop | | | a5.plant.stomp | b7 b1",
      tune(45, 42, 33, 10, quake(.58, { category: "Physical", motion: "stomp", duration: 1.5, effect: { condition: "slow", duration: 3 }, summary: "One stomp that the whole region feels. The ground breaks under the opponent. Slows." }))],
  ],
  pufflet: [
    ["tailwind", "Tailwind", "Wind", "a6 | | | b3.twirl | b1",
      tune(15, 0, 13, 12, focus({ icon: "step", boost: { speed: 1.35, regen: 1.3, left: 8 }, summary: "The wind picks a side. 35% faster with 30% quicker Aura recovery for 8 seconds." }))],
    ["vacuum-breath", "Vacuum Breath", "Wind", "a6 a6 | | | a7.brace | b1",
      tune(28, 30, 24, 7, shot([.48], { motion: "breath", effect: { syncDrain: 10 }, summary: "Steals the air right out of the arena. Shakes the opponent’s Sync by 10." }))],
    ["eye-of-the-storm", "Eye of the Storm", "Wind", "a6 b3.twirl | | b3.twirl | b3.twirl.nova b2.rise.nova b3.twirl.nova | b1",
      tune(45, 41, 32, 9.5, hold([.32, .50, .68], { category: "Special", icon: "step", motion: "nova", duration: 1.6, push: .08, profile: { reach: .36 }, summary: "Becomes the calm middle of a hurricane. Anyone close is hit three times and thrown back." }))],
  ],
  // The one that can learn a little of everything. It borrows other elements from the sky, so
  // none of these belong to anybody else. Blasts, storms, two real heals and two timed counters.
  uvee: [
    ["starlight-mend", "Starlight Mend", "Cosmic", "b3 | | | b4.rise | b1",
      tune(15, 0, 22, 14, focus({ cleanse: true, heal: .13, summary: "Folds starlight over the wound. Restores 13% HP and clears conditions." }))],
    ["borrowed-thunder", "Borrowed Thunder", "Thunder", "a6 a6 | | | b4.rise | b1",
      tune(18, 28, 24, 6, quake(.58, { grand: "bolt", grandScale: .74, duration: 1.4, effect: { syncDrain: 7 }, summary: "Asks a storm somewhere far away for one bolt, and points. Shakes the opponent’s Sync by 7." }))],
    ["moonfall", "Moonfall", "Stone", "b3 a6 | | | b4.rise | b1",
      tune(21, 31, 26, 7, quake(.58, { grand: "moon", grandScale: .74, motion: "stomp", duration: 1.5, summary: "Drops a very small moon. The arena does not enjoy it." }))],
    ["gravity-snap", "Gravity Snap", "Cosmic", "b3 | | a5.twirl | a5.twirl.nova | b1",
      tune(24, 40, 24, 8, hold([.34], { category: "Special", icon: "shield", motion: "nova", duration: 1.15, push: .12, profile: { reach: .30 }, summary: "Waits with open hands. Whoever runs in gets everything back at once, and flies. Timing is the whole trick." }))],
    ["new-moon", "New Moon", "Dark", "b7 b3 | | | b6.recoil | b1",
      tune(27, 31, 25, 6.5, shot([.50], { motion: "breath", duration: 1.35, effect: { auraDrain: 8 }, summary: "A beam from the side of the moon nobody sees. Pulls 8 Aura out of the opponent." }))],
    ["event-horizon", "Event Horizon", "Cosmic", "a6 | | | b4.rise | b1",
      tune(30, 32, 26, 7.5, quake(.58, { effect: { auraDrain: 12 }, duration: 1.4, summary: "Opens a tiny black hole under the opponent. Pulls away 12 Aura." }))],
    ["comet-tail", "Comet’s Tail", "Ice", "a5.twirl a6 | | | b6.recoil b2.recoil a2.recoil | b1",
      tune(33, 33, 26, 7, shot([.32, .50, .68], { motion: "feather", duration: 1.5, effect: { condition: "slow", duration: 3 }, summary: "Three pieces of a comet, straight from its tail. So cold that they slow." }))],
    ["solar-flare", "Solar Flare", "Fire", "a6 a6 | | | b4.rise | b1",
      tune(36, 36, 29, 8, quake(.58, { grand: "pillar", grandScale: .66, duration: 1.5, effect: { condition: "burn", duration: 4 }, summary: "Opens a window to the sun, right under the opponent. Burns." }))],
    ["petal-nebula", "Petal Nebula", "Flora", "b7 b3 | | | b4.rise | b1",
      tune(39, 36, 29, 8, quake(.58, { grand: "bloom", grandScale: .78, duration: 1.55, effect: { condition: "slow", duration: 2 }, summary: "Somewhere out there is a cloud made of flowers. For a moment it is here. Slows." }))],
    ["moon-tide", "Moon Tide", "Water", "b3 a6 | | | b4.rise | b1",
      tune(42, 39, 31, 9, quake(.60, { grand: "geyser", grandScale: .84, duration: 1.7, push: .08, summary: "The moon pulls the sea, and the user pulls the moon. Pushes back." }))],
    ["wishing-star", "Wishing Star", "Light", "b7 b7 b3 | | | b8.rise | b1",
      tune(45, 0, 34, 20, focus({ heal: .28, duration: 2.1, contacts: [.72], summary: "Closes his eyes and makes a wish. It takes two seconds, and it restores 28% HP. Don’t get hit while wishing." }))],
    ["celestial-judgment", "Celestial Judgment", "Cosmic", "b7 b7 b3 | | | b6.brace | b1",
      tune(75, 54, 54, 18, shot([.48], { motion: "breath", duration: 2.2, needs: 2, late: 75, spheres: true, patient: true, projectileSpeed: 1.5, effect: { syncDrain: 10 }, summary: "Two small stars over two open hands. They’re pressed together, and what comes out is a beam that doesn’t ask first." }))],
    ["supernova", "Supernova", "Cosmic", "b7 b3 | | | b6.recoil b2.recoil a2.recoil | b1",
      tune(48, 42, 33, 10, shot([.38, .56, .74], { duration: 1.8, summary: "Three stars, born and thrown one after another." }))],
  ],
  sparail: [
    ["magnet-stance", "Magnet Stance", "Steel", "b6 | | | b6.brace | b1",
      tune(13, 0, 13, 12, focus({ icon: "shield", boost: { guard: .85, speed: 1.15, left: 8 }, summary: "Magnetizes its feathers. 15% faster and takes 15% less damage for 8 seconds." }))],
    ["feather-rain", "Feather Rain", "Steel", "a5 | | | b4.recoil a6.recoil b4.recoil | b1",
      tune(21, 28, 22, 6, shot([.30, .48, .66], { category: "Special", duration: 1.35, summary: "Three fans of steel feathers, each a little lower than the last." }))],
    ["railgun", "Railgun", "Thunder", "a1 a1 | a3 dash | a3 | a2.fly.beak | b1",
      tune(33, 35, 28, 7.5, run([.54], { clip: "heavy", motion: "rush", icon: "bolt", profile: { armor: 1, travel: .62, approachSpeed: 1.75 }, summary: "Two rails of lightning, one bird. The fastest run-up in the game." }))],
    ["grand-express", "Grand Express", "Steel", "a1 | a3 dash | a5 | a6.lunge.wing b5.twirl.wing b7.sweep.tail b2.slam.claw | b1",
      tune(46, 42, 33, 9.5, run([.26, .42, .58, .78], { duration: 1.65, motion: "wing", summary: "Wing, wing, tail, talons. Every car of the train hits." }))],
  ],
  budzap: [
    ["pollen-cloud", "Pollen Cloud", "Flora", "b4.twirl | | | b6.rise | b1",
      tune(15, 24, 19, 6.5, quake(.56, { look: "cloud", icon: "leaf", effect: { condition: "poison", duration: 5 }, summary: "Shakes out a cloud that settles where the opponent stands. Poisons." }))],
    ["root-socket", "Root Socket", "Flora", "a6 a6 | | | b5.recoil | b1",
      tune(29, 29, 23, 7, shot([.46], { drain: .35, icon: "leaf", summary: "Plugs a root into the opponent and charges itself: recovers 35% of the damage." }))],
    ["thunder-garden", "Thunder Garden", "Thunder", "a1 b4.twirl a6 | | | b6.rise | b6 b1",
      tune(45, 41, 32, 10, quake(.60, { icon: "bolt", duration: 1.5, effect: { condition: "stun", duration: .25 }, summary: "A flowerbed of lightning blooms under the opponent all at once. Stuns." }))],
  ],
  bloomfawn: [
    ["dew-blessing", "Dew Blessing", "Flora", "b7 a5 | | | a6.rise | b1",
      tune(14, 0, 14, 12, focus({ icon: "leaf", cleanse: true, boost: { guard: .82, left: 8 }, summary: "Morning dew washes conditions away and softens every hit by 18% for 8 seconds." }))],
    ["thorn-waltz", "Thorn Waltz", "Flora", "b2.twirl | | b2.twirl | b2.twirl.nova a3.lunge.kick b2.twirl.nova | b1",
      tune(28, 32, 26, 7, hold([.32, .50, .68], { category: "Special", icon: "leaf", motion: "nova", duration: 1.5, profile: { reach: .34 }, summary: "A slow, pretty dance that nobody should walk into. Three hits up close." }))],
    ["eternal-spring", "Eternal Spring", "Flora", "b7 a5 a5 | | | a6.rise | b1",
      tune(46, 0, 33, 18, focus({ icon: "leaf", heal: .28, sync: 10, duration: 1.6, summary: "The whole meadow blooms for one friend. Restores 28% HP and 10 Sync." }))],
  ],
  duskhare: [
    ["shadow-step", "Shadow Step", "Dark", "b5 | | | b5.brace | b1",
      tune(15, 0, 13, 12, focus({ icon: "step", boost: { speed: 1.35, power: 1.08, left: 7 }, summary: "Half of him is already behind you. 35% faster for 7 seconds." }))],
    ["moonlit-reaper", "Moonlit Reaper", "Dark", "b6 | b4 dash | a4.hop | b7.slam.claw b3.lunge.claw | b1",
      tune(28, 29, 23, 7, run([.40, .64], { duration: 1.3, motion: "claws", icon: "paw", drain: .35, summary: "Two reaping cuts. He keeps 35% of the damage as health." }))],
    ["last-shadow", "Last Shadow", "Dark", "b5 b6 | b4 dash | a4.hop | b3.lunge.claw | b2 b1",
      tune(45, 43, 34, 10, run([.56], { clip: "heavy", duration: 1.45, motion: "claws", icon: "paw", effect: { syncDrain: 10 }, profile: { armor: 1, travel: .62, approachSpeed: 1.6 }, summary: "One cut, from nowhere. Shakes the opponent’s Sync by 10." }))],
  ],
  chipcub: [
    ["dig-in", "Dig In", "Stone", "b2 | | | b2.brace | b1",
      tune(13, 0, 13, 13, focus({ icon: "shield", heal: .05, boost: { guard: .78, left: 8 }, summary: "Plants itself in the ground. Takes 22% less damage for 8 seconds and recovers 5% HP." }))],
    ["boulder-toss", "Boulder Toss", "Stone", "b2 b2 | | | b3.recoil | b1",
      tune(21, 30, 24, 6.5, shot([.46], { category: "Special", projectileSpeed: .72, push: .06, summary: "Digs up a rock bigger than its own head and throws it. Slow, but it knocks you back." }))],
    ["tusk-riot", "Tusk Riot", "Stone", "a1 | a3 gallop | b1 | a2.lunge.horn b3.lunge.claw a2.lunge.horn b4.lunge.body | b1",
      tune(33, 34, 27, 7, run([.28, .43, .58, .76], { duration: 1.5, motion: "ram", summary: "Left tusk, claw, right tusk, everything else." }))],
    ["continental-crush", "Continental Crush", "Stone", "a4 a4.hop | | | a6.plant.stomp | b1",
      tune(46, 42, 33, 10, quake(.58, { category: "Physical", motion: "stomp", duration: 1.5, effect: { weaken: { guard: 1.18, left: 6 } }, summary: "Pushes the ground itself into the opponent. It takes 18% more damage for 6 seconds." }))],
  ],
  glintcub: [
    ["sunbathe", "Sunbathe", "Light", "a6 | | | b5.rise | b1",
      tune(15, 0, 17, 14, focus({ heal: .06, weather: "sun", summary: "Stretches, yawns and the clouds open. Recovers 6% HP and brings 12 seconds of sunlight." }))],
    ["flash-fang", "Flash Fang", "Light", "b5 | a3 gallop | a5 | a5.lunge.bite b4.lunge.bite | b1",
      tune(28, 32, 26, 6.5, run([.42, .66], { duration: 1.25, motion: "bite", icon: "paw", effect: { syncDrain: 8 }, flash: [.10, .25], summary: "Two bites as bright as the sun. Shakes the opponent’s Sync by 8." }))],
    ["high-noon", "High Noon", "Light", "a6 a6 | | | b3.recoil b7.recoil | b1",
      tune(45, 42, 33, 10, shot([.44, .66], { duration: 1.6, weather: "sun", summary: "Two pieces of the midday sun, one off the tail and one off the crown. Leaves the sky bright." }))],
  ],
  lavyke: [
    ["magma-skin", "Magma Skin", "Fire", "a1 a7 | | | a7.brace | b1",
      tune(15, 0, 14, 13, focus({ icon: "fire", boost: { guard: .82, power: 1.08, left: 8 }, summary: "Lets the lava rise to the surface. Takes 18% less damage and hits 8% harder for 8 seconds." }))],
    ["cinder-dive", "Cinder Dive", "Fire", "b4 | a4 glide | b4.hop | b7.fly.body | b1",
      tune(28, 33, 26, 7, run([.55], { clip: "heavy", category: "Special", motion: "dive", icon: "fire", duration: 1.3, effect: { condition: "burn", duration: 4 }, summary: "Takes off, folds both wings and comes down like a meteor. Burns." }))],
    ["phoenix-rush", "Phoenix Rush", "Fire", "b4 | b7 glide | b7 | b7.fly.body | b4 b1",
      tune(36, 41, 31, 9, run([.52], { clip: "heavy", since: 330, motion: "rush", icon: "fire", shell: "phoenix", duration: 1.3, effect: { condition: "burn", duration: 4 }, profile: { armor: 2, travel: .62, approachSpeed: 1.75 }, summary: "The fire round it grows a beak, and then two wings. For one second the user is a phoenix, flying right at the opponent. Burns." }))],
    ["caldera", "Caldera", "Fire", "a5 a5 | | | a6.brace | b1",
      tune(45, 42, 33, 10, quake(.58, { icon: "fire", duration: 1.6, effect: { condition: "burn", duration: 4 }, summary: "Breathes into the ground until it gives. A volcano opens under the opponent. Burns." }))],
  ],
  nimbli: [
    ["dream-dust", "Dream Dust", "Cosmic", "a5 | | | a4.rise | b1",
      tune(15, 23, 18, 6.5, quake(.56, { look: "cloud", effect: { condition: "slow", duration: 3 }, summary: "A pinch of sleep where the opponent stands. Slows." }))],
    ["wishing-star", "Wishing Star", "Cosmic", "a5 a5 | | | a4.rise | b1",
      tune(28, 0, 22, 14, focus({ heal: .10, boost: { power: 1.15, left: 8 }, summary: "Makes a wish and means it. Restores 10% HP and hits 15% harder for 8 seconds." }))],
    ["falling-constellation", "Falling Constellation", "Cosmic", "a1 b4 | | | b6.recoil b5.recoil a6.recoil b6.recoil | b1",
      tune(45, 41, 32, 9.5, shot([.32, .46, .60, .76], { duration: 1.8, summary: "Four stars come loose from the sky, one by one." }))],
  ],
  zapolotl: [
    ["slipskin", "Slipskin", "Water", "b6 | | | b4.rise | b1",
      tune(15, 0, 13, 12, focus({ icon: "water", cleanse: true, boost: { speed: 1.25, left: 8 }, summary: "Sheds everything that stuck. Clears conditions and moves 25% faster for 8 seconds." }))],
    ["live-current", "Live Current", "Thunder", "a1 | b3 corkscrew | b3.roll | a3.fly.body b5.slam.body | b1",
      tune(28, 31, 25, 7, run([.42, .68], { category: "Special", motion: "swim", icon: "bolt", duration: 1.3, effect: { condition: "stun", duration: .25 }, summary: "Drills through the air wrapped in its own voltage and flops down on top. Stuns." }))],
    ["monsoon-voltage", "Monsoon Voltage", "Thunder", "b6 b6 | | | b4.rise | b4 b1",
      tune(45, 41, 32, 10, quake(.60, { icon: "bolt", duration: 1.5, weather: "rain", summary: "First the thunder, then the rain. Strikes the opponent’s ground and opens the sky for 12 seconds." }))],
  ],
  lambeau: [
    ["fluff-up", "Fluff Up", "Water", "b2 | | | b2.brace | b1",
      tune(13, 0, 13, 13, focus({ icon: "shield", boost: { guard: .75, left: 8 }, summary: "Twice the wool, half the worry. Takes 25% less damage for 8 seconds." }))],
    ["foam-cannon", "Foam Cannon", "Water", "a6 a6 | | | a7.recoil | b1",
      tune(21, 28, 22, 6, shot([.46], { category: "Special", icon: "water", push: .07, summary: "Holds its breath, then doesn’t. A ball of packed foam that shoves the opponent back." }))],
    ["bounce-house", "Bounce House", "Water", "b2 | b3 roll | b2.hop | a5.slam.body b5.plant.stomp b6.fly.body | b1",
      tune(33, 34, 27, 7, run([.32, .52, .74], { clip: "heavy", duration: 1.5, motion: "roll", profile: { armor: 1 }, summary: "Lands on you. Lands on you again. Leaves by way of you." }))],
    ["tsunami-stampede", "Tsunami Stampede", "Water", "a1 a1 | a3 gallop | a3 | a2.lunge.body b4.lunge.body | b1",
      tune(46, 42, 33, 10, run([.46, .70], { clip: "heavy", duration: 1.5, motion: "ram", push: .08, profile: { armor: 2 }, summary: "One lamb, the whole ocean behind it. Light hits cannot stop it, and it throws the opponent back." }))],
  ],
};

export const MASTERY_MOVES = Object.freeze(Object.fromEntries(Object.entries(ROWS).map(([id, rows]) =>
  [id, rows.map(([key, name, element, , move]) => ({ id: id + "-" + key, name, element, ...move }))])));
export const MASTERY_TRACKS = Object.freeze(Object.fromEntries(Object.entries(ROWS).map(([id, rows]) =>
  [id, Object.fromEntries(rows.map(([key, , , track]) => [id + "-" + key, track]))])));
