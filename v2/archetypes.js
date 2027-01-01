import { fromLines } from "./new-lines.js";
import { SPECIES_TECHNIQUES, NATIVE_KITS } from "./signature-techniques.js";
// Who fights how. Like the creator's rule: nobody carries both kinds of attack
// just to have them. A physical fighter's natural moves are physical, a special
// attacker's are special, and only a genuinely balanced body mixes the two.
// Off-type moves stay learnable, but there are only a few of them.
export const ARCHETYPE = Object.freeze({
  miko: "Physical", droplet: "Physical", sparail: "Physical", chipcub: "Physical", duskhare: "Physical", lambeau: "Physical", sproutodon: "Physical",
  pufflet: "Special", uvee: "Special", budzap: "Special", bloomfawn: "Special", nimbli: "Special", zapolotl: "Special", lavyke: "Special",
  flarepaw: "Balanced", umbrelette: "Balanced", voltkit: "Balanced", pangnor: "Balanced", glintcub: "Balanced",
  ...fromLines(line => line.archetype),
});
export const archetypeOf = id => ARCHETYPE[id] || "Balanced";
export const ARCHETYPE_LABEL = Object.freeze({ Physical: "Physical attacker", Special: "Special attacker", Balanced: "Balanced attacker" });

// Off-type shared moves a specialist can still pick up, by library motion.
const OFF_TYPE = { Physical: ["bolt"], Special: ["ram"] };
export function learnableFor(archetype, technique) {
  const off = archetype === "Physical" ? "Special" : archetype === "Special" ? "Physical" : null;
  return !off || technique.category !== off || OFF_TYPE[archetype].includes(technique.motion);
}

// Attack and Special Attack move toward the archetype; their total is kept, so
// nobody simply becomes stronger. HP, defenses and Speed are untouched.
const ATTACK = {
  miko: [68, 37], pangnor: [46, 43], sparail: [63, 37], lambeau: [57, 35],
  pufflet: [34, 67], budzap: [36, 64], bloomfawn: [32, 52], zapolotl: [35, 63],
  // The creator's call (Dec 30): the lava does the work, not the claws.
  lavyke: [42, 74],
};

const melee = (contact, rest) => ({ kind: "melee", clip: "heavy", category: "Physical", shots: undefined, contacts: contact, ...rest });
// Where a move is fought from. "stand" plants the feet and only reaches someone
// who comes close, so it is a timing move; "mid" plants the feet but reaches
// right across the arena.
const STAND = { range: "Close", reach: .30, travel: 0 };
const stand = (contact, rest) => melee(contact, { ...rest, profile: { ...STAND, ...rest.profile } });
const ground = (at, rest) => ({ kind: "area", clip: "cast", category: "Physical", shots: undefined, contacts: [at], ...rest, profile: { range: "Area", travel: 0, ...rest.profile } });
// Saved move IDs never change; only what the slot does and what it is called.
// Every kit mixes ranges: something that runs in, something that holds its
// ground, and something that works from afar (move-type.js, combat-kits.test.ts).
const KITS = {
  miko: {
    moves: { 1: "Rising Uppercut", 2: "Low Sweep", 3: "Light Sword Barrage" },
    1: stand([.40], { name: "Low Sweep", icon: "step", motion: "kick", duration: .95, cost: 18, effect: { condition: "slow", duration: 2.5 }, summary: "Drops where he stands and sweeps the ground around him. Anyone running in is tripped and Slowed." }),
    3: melee([.5], { name: "Comet Kick", element: "Light", icon: "step", motion: "kick", duration: 1.1, profile: { range: "Close", reach: .16, travel: .62, approachSpeed: 1.35 }, summary: "A long flying kick that crosses the arena feet first, with light streaming off the heel." }),
  },
  droplet: {
    3: stand([.42], { name: "Frost Punch", element: "Ice", icon: "paw", motion: "punch", duration: 1.1, cost: 27, profile: { reach: .32 }, effect: { condition: "slow", duration: 3 }, summary: "Freezes his fist solid, plants his feet and throws one straight punch. A clean hit leaves the opponent Slowed." }),
  },
  sproutodon: {
    0: stand([.40], { name: "Vine Lash", cost: 14, profile: { range: "Mid", reach: .34 }, summary: "Whips his head and cracks a vine across the space in front of him." }),
    2: ground(.62, { name: "Vine Snare", clip: "cast", motion: "field", summary: "Stomps one foot. Vines burst up under the opponent and hold on." }),
    3: melee([.46], { name: "Timber Ram", icon: "leaf", motion: "ram", duration: 1.25, power: 32, cost: 24, push: .08, profile: { range: "Close", reach: .16, travel: .56, approachSpeed: .8, armor: 2 }, summary: "Lowers his head and walks straight through the opponent’s attack. It’s slow, and it’s very hard to stop. Pushes back on a clean hit." }),
  },
  umbrelette: {
    moves: { 1: "Rising Crescent" },
    0: { summary: "Two savage claw rakes on the run." },
    2: melee([.52], { name: "Midnight Rend", icon: "paw", motion: "claws", duration: 1.1, summary: "Crosses the gap in one stride and tears down with a full set of talons." }),
  },
  flarepaw: { moves: { 1: "Furnace Breath" } },
  voltkit: {
    0: { name: "Thunder Claws", summary: "Rears up and drags two charged claws across the opponent." },
    3: stand([.40, .58], { name: "Arc Discharge", category: "Special", icon: "bolt", motion: "nova", duration: 1.15, cost: 25, profile: { reach: .33 }, summary: "Arches his back and lets everything go at once. Lightning fills the space around him, twice." }),
  },
  pangnor: {
    0: { name: "Horn Hook", summary: "Gallops in and hooks upward with its horn." },
    // He plants his feet, loads up and fires. Grown up, from both cannons (cannons.js).
    1: { name: "Thunder Cannon", kind: "projectile", clip: "cast", category: "Special", element: "Thunder", icon: "bolt", motion: "bolt", cannon: true, contacts: undefined, shots: [.50, .64], duration: 1.55, power: 25, cost: 24, push: .05, profile: { range: "Long", travel: 0, armor: 1, armorStart: .10, armorEnd: .50 }, summary: "Digs in and charges until the air hums, then fires twice. Light hits can’t stop the charge. Pushes back on a clean hit." },
    2: melee([.56], { name: "Iron Roll", icon: "shield", motion: "roll", duration: 1.15, profile: { armor: 2, reach: .15, travel: .6, approachSpeed: 1.25 }, summary: "Curls into a ball of steel plates and rolls straight through." }),
    3: stand([.42], { name: "Tail Hammer", element: "Thunder", icon: "swords", motion: "tail", duration: 1.15, cost: 25, profile: { reach: .34, armor: 2 }, summary: "Turns its armored back and swings the plated tail like a hammer. Thunder goes off where it lands." }),
  },
  sparail: {
    1: { category: "Special", summary: "Snaps both wings forward and throws hardened steel feathers." },
    2: stand([.36, .56], { name: "Thunder Slicer", clip: "strike", icon: "swords", motion: "wing", duration: 1.1, cost: 23, profile: { reach: .33 }, summary: "Holds its ground and cuts twice with lightning along both wings, the second out of a full spin." }),
    3: melee([.54], { name: "Talon Dive", icon: "step", motion: "dive", duration: 1.15, summary: "Climbs, folds its wings and drops onto the opponent in a bolt of lightning, talons first." }),
  },
  lambeau: {
    moves: { 2: "Wool Roller" },
    1: melee([.54], { name: "Wool Roller", icon: "paw", motion: "roll", duration: 1.1, profile: { armor: 1, reach: .15, travel: .6 }, summary: "Tucks in its legs and bowls forward as one big ball of wool." }),
    2: stand([.37], { name: "Tidal Crash", icon: "paw", motion: "slam", duration: 1.2, cost: 23, push: .07, profile: { reach: .32, armor: 2 }, summary: "Puffs up huge, bounces on the spot and belly-flops on anyone who came too close." }),
    3: ground(.58, { name: "Foam Quake", icon: "burst", motion: "stomp", summary: "Rears up and stamps both hooves. Foam erupts from the ground where the opponent stood." }),
  },
  glintcub: {
    2: melee([.54], { icon: "paw", motion: "bite", duration: 1.05, summary: "A pounce that ends in a sun-bright bite." }),
    3: stand([.42], { name: "Prism Flare", category: "Special", icon: "burst", motion: "nova", duration: 1.05, cost: 26, effect: { syncDrain: 8 }, profile: { reach: .33 }, summary: "Rears up and flashes like a small sun. Blinds anyone close enough and shakes their Sync." }),
  },
  lavyke: {
    0: { category: "Special", summary: "Drops to all fours, sets itself on fire and bursts forward. It’s the flames that hurt." },
    2: melee([.44, .64], { clip: "strike", category: "Special", icon: "fire", motion: "wing", duration: 1.2, profile: { range: "Mid", reach: .22, travel: .55 }, summary: "Beats the opponent with both molten wings. Power is shared across the two hits." }),
  },
  pufflet: {
    0: { name: "Tail Fan", clip: "cast", kind: "projectile", category: "Special", icon: "step", motion: "wave", push: .07, summary: "Whirls around and fans a wall of wind off its tail. Pushes back on a clean hit." },
    2: { name: "Cyclone Tumble", category: "Special", motion: "roll", summary: "Somersaults inside its own spinning gale and tumbles into the opponent." },
    3: stand([.36, .56], { name: "Whirlwind", category: "Special", icon: "step", motion: "nova", duration: 1.1, cost: 25, push: .08, profile: { reach: .32 }, summary: "Spins on the spot until the air around it becomes a whirlwind. Throws back anyone who ran in." }),
  },
  budzap: { 1: { category: "Special", motion: "tail", cost: 18, summary: "Cracks its flower-bud tail like a whip and discharges on contact." } },
  chipcub: {
    0: stand([.36], { name: "Stone Crush", icon: "shield", motion: "slam", duration: 1.1, cost: 14, profile: { reach: .32, armor: 2 }, summary: "Rears up on its hind legs and falls on whoever is in front with its whole body." }),
    1: { category: "Special" },
    3: ground(.58, { name: "Crag Burst", icon: "burst", motion: "stomp", summary: "Slams both paws down. The ground cracks open under the opponent." }),
  },
  zapolotl: { 1: { category: "Special", motion: "swim", summary: "Corkscrews forward through an electrified current." } },
  nimbli: {
    3: stand([.36, .56], { name: "Moon Orbit", category: "Special", icon: "burst", motion: "nova", duration: 1.1, cost: 24, profile: { reach: .34 }, summary: "Twirls while two little moons circle it. Anyone inside the orbit is hit twice." }),
  },
  uvee: { 3: { category: "Special", summary: "Spins inside a ring of its own ribbons and glides through the opponent as pure Aether." } },
};
// The held attack and the Soul Burst, where they are not a plain run-in.
export const CHARGED_SPEC = {
  miko: { contacts: [.40], duration: .95, profile: { ...STAND, reach: .31 } },
  // Claw held low while it charges. Let go, and three slashes of shadow fly off the talons (fx/edges.js).
  umbrelette: { kind: "projectile", shots: [.40], motion: "talons", element: "Dark", duration: .95, category: "Special", profile: { range: "Long", travel: 0 } },
  // Hold it, and the fire comes out of his mouth: bigger with every stage (battle-art.js, blaze).
  flarepaw: { kind: "projectile", shots: [.40], motion: "breath", duration: 1.15, category: "Special", profile: { range: "Long", travel: 0 } },
  uvee: { contacts: [.40, .56], duration: 1.1, profile: { ...STAND, reach: .33, armor: 0 } },
  bloomfawn: { contacts: [.42], duration: 1.0, profile: { ...STAND } },
  lavyke: { contacts: [.42], duration: 1.05, profile: { ...STAND, reach: .34 } },
  zapolotl: { contacts: [.40], duration: 1.05, profile: { ...STAND } },
};
export const BURST_SPEC = {
  // Miko draws the Light Sword and throws its edge: three flying crescents.
  miko: { kind: "projectile", shots: [.30, .47, .66], motion: "slash", element: "Light", duration: 2.2, profile: { range: "Long", travel: 0 } },
  // Pangnor digs in and fires everything he has stored.
  pangnor: { kind: "projectile", cannon: true, shots: [.44, .54, .68], motion: "bolt", element: "Thunder", duration: 2.2, push: .08, profile: { range: "Long", travel: 0, armor: 2, armorStart: .08, armorEnd: .60 } },
  // Umbrelet runs in behind the Dark Blade.
  umbrelette: { contacts: [.36, .52, .70], motion: "sword", duration: 2.2, profile: { range: "Mid", reach: .29, travel: .6 } },
  ...fromLines(line => line.burstSpec),
};
// A quick tap is what the body does by itself, with no Aura behind it: a bite,
// a claw, a horn. It is Neutral. The exceptions are bodies whose nature is
// their element: flaming palms, shadow talons, and spirits with no fists.
export const NATURAL_BASIC = ["droplet", "sproutodon", "voltkit", "pangnor", "sparail", "duskhare", "chipcub", "glintcub", "lavyke", "lambeau"];
const BASIC = {
  sparail: { name: "Beak Jab", summary: "A quick beak-first dash, then talons, wing or tail. Pure bird, no Aura." },
  lavyke: { name: "Drake Claws", summary: "A headbutt at full speed, and the tail right behind it. Claws and teeth when you least like it." },
  sproutodon: { name: "Snap and Swipe", summary: "A bite, a tail swipe or a headbutt." },
  droplet: { name: "Monkey Fists", summary: "Swipe, straight punch, dropkick." },
  voltkit: { name: "Lynx Claws", summary: "Quick claws and a pounce." },
  glintcub: { name: "Cub Swipe", summary: "Quick paws and a sharp little bite." },
};
// What each remaining move actually looks like, for the move list.
const SUMMARY = {
  miko: { 0: "Jab, cross, double punch, then a spinning roundhouse. Power is shared across four hits.", 2: "Turns its back, then whips a high roundhouse kick through the opponent." },
  flarepaw: { 0: "Four burning paw strikes, one after another: high, left, right, low.", 1: "Cups fire at the hip and pushes it out with one paw.", 2: "Takes a deep breath and roars out a spiral of flame.", 3: "Spins in and lands three heavy flaming paw strikes, one after another." },
  droplet: { 1: "Lowers a shoulder and charges behind a spinning water wheel.", 2: "Twirls on one foot and flicks a cluster of bubbles." },
  sproutodon: { 1: "Fills his cheeks and spits one heavy seed. It hits like a rock." },
  voltkit: { 1: "Arches its back, then fires a bolt off its tail.", 2: "Leaps straight up and drops on the opponent claws first." },
  pufflet: { 1: "One huge breath in, one hard gust out." },
  uvee: { 0: "Gathers starlight at the chest and pushes it out.", 1: "Sweeps an arm and sends a tall crescent. Pushes back on a clean hit.", 2: "Raises both hands behind a ribbon mirror. Well-timed, it sends a blast back." },
  sparail: { 0: "Drops flat and streaks along the ground into a beak jab." },
  budzap: { 0: "Aims its tail flower like a cannon and fires a charged seed.", 2: "Spins, blooms and releases a wall of static petals.", 3: "Two charged leaf wheels, one from the tail and one from a whip crack." },
  bloomfawn: { 0: "Folds its ears into a leafy shield.", 1: "Kneels, prays and restores its own health.", 2: "Calls up a wave of blossoms and sweeps it forward.", 3: "Twirls and blows two spirals of petals." },
  chipcub: { 1: "Digs up stones and flings them.", 2: "Dives underground and bursts out tusks first." },
  glintcub: { 0: "Sprints in, flips and lands a shining swipe.", 1: "Soaks up sunlight and flicks a star off its tail." },
  lavyke: { 1: "Swells its chest and breathes a stream of lava fire.", 3: "Spits two chunks of burning rock." },
  nimbli: { 0: "Whispers to the Aether and restores its own health.", 1: "Wraps itself in its ear-wings.", 2: "Sweeps both ear-wings down and sends a tall wave of starlight." },
  zapolotl: { 0: "Puffs its cheeks and spits electric water.", 2: "Whips its tail and throws a charged wave.", 3: "Two crackling orbs, from the tail and then the mouth." },
  lambeau: { 0: "Gallops in for a square headbutt." },
};
// Light contact basics that carry the element rather than muscle.
const SPECIAL_BASICS = ["pufflet", "budzap", "bloomfawn", "zapolotl"];

// A charged attack is its own attack, so it never borrows a technique's name.
const CHARGED = {
  droplet: "Hammer Smash", voltkit: "Lynx Rush", uvee: "Ribbon Whip", sparail: "Beak Lance", budzap: "Tail Crack", bloomfawn: "Blossom Kick", duskhare: "Falling Talons",
  chipcub: "Shoulder Quake", glintcub: "Daybreak Pounce", lavyke: "Ember Tail", nimbli: "Ribbon Flick", zapolotl: "Belly Splash", lambeau: "Leaping Headbutt",
  ...fromLines(line => line.charged),
};

export function applyArchetypes(roster) {
  for (const [id, m] of Object.entries(roster)) {
    m.archetype = m.profile.archetype = archetypeOf(id);
    if (ATTACK[id]) [m.stats.attack, m.stats.specialAttack] = ATTACK[id];
    if (SPECIAL_BASICS.includes(id)) m.basic.category = "Special";
    if (CHARGED[id]) m.moves[1] = CHARGED[id];
    if (NATURAL_BASIC.includes(id)) m.basic.element = "Neutral";
    if (BASIC[id]) { Object.assign(m.basic, BASIC[id]); m.moves[0] = m.basic.name; }
    m.charged = CHARGED_SPEC[id] || null; m.burst = BURST_SPEC[id] || null;
    const kit = KITS[id] || {};
    for (const [slot, name] of Object.entries(kit.moves || {})) m.moves[slot] = name;
    m.techniques = m.techniques.map((t, slot) => {
      const next = { ...t, ...(SUMMARY[id]?.[slot] ? { summary: SUMMARY[id][slot] } : {}), ...kit[slot] };
      for (const key of ["shots", "contacts"]) if (next[key] === undefined) delete next[key];
      return next;
    });
    // Some fighters arrive with authored moves; the natives they replace can
    // still be learned and equipped.
    if (NATIVE_KITS[id]) {
      const authored = SPECIES_TECHNIQUES[id].map(t => ({ ...t, cost: Math.ceil(t.cost * (m.ability.modifiers.auraCost ?? 1)) }));
      const chosen = NATIVE_KITS[id].map((key, i) => ({ ...[...m.techniques, ...authored].find(t => t.id === key), level: [1, 3, 7, 10][i] }));
      m.reserve = m.techniques.filter(t => !NATIVE_KITS[id].includes(t.id));
      m.techniques = chosen;
    }
    // A Soul Burst hits with whichever strength the fighter is built on.
    m.burstCategory = m.archetype === "Special" || ["glintcub", "lavyke"].includes(id) ? "Special" : "Physical";
  }
  return roster;
}
