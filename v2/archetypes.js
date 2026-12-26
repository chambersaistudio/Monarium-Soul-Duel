// Who fights how. Like the creator's rule: nobody carries both kinds of attack
// just to have them. A physical fighter's natural moves are physical, a special
// attacker's are special, and only a genuinely balanced body mixes the two.
// Off-type moves stay learnable, but there are only a few of them.
export const ARCHETYPE = Object.freeze({
  miko: "Physical", droplet: "Physical", pangnor: "Physical", sparail: "Physical", chipcub: "Physical", duskhare: "Physical", lambeau: "Physical",
  sproutodon: "Special", pufflet: "Special", uvee: "Special", budzap: "Special", bloomfawn: "Special", nimbli: "Special", zapolotl: "Special",
  flarepaw: "Balanced", umbrelette: "Balanced", voltkit: "Balanced", glintcub: "Balanced", lavyke: "Balanced",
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
  miko: [68, 37], pangnor: [57, 32], sparail: [63, 37], lambeau: [57, 35],
  pufflet: [34, 67], budzap: [36, 64], bloomfawn: [32, 52], zapolotl: [35, 63],
};

const melee = (contact, rest) => ({ kind: "melee", clip: "heavy", category: "Physical", shots: undefined, contacts: contact, ...rest });
// Saved move IDs never change; only what the slot does and what it is called.
const KITS = {
  miko: {
    moves: { 1: "Rising Uppercut", 2: "Low Sweep" },
    1: melee([.52], { name: "Low Sweep", icon: "step", motion: "kick", duration: 1.05, effect: { condition: "slow", duration: 2 }, summary: "Drops low and cuts the legs out with a sweeping kick. A clean hit leaves the target Slowed." }),
    3: melee([.5], { name: "Comet Kick", icon: "step", motion: "kick", duration: 1.1, profile: { range: "Close", reach: .16, travel: .62, approachSpeed: 1.35 }, summary: "A long flying kick that crosses the arena feet first." }),
  },
  voltkit: { 0: { name: "Thunder Claws", summary: "Rears up and drags two charged claws across the target." } },
  pangnor: {
    0: { name: "Horn Hook", summary: "Gallops in and hooks upward with its horn." },
    1: { name: "Shock Stomp", category: "Physical", motion: "stomp", summary: "Rears up and brings both front feet down. The shock runs through the ground to where the target stood." },
    2: melee([.56], { name: "Iron Roll", icon: "shield", motion: "roll", duration: 1.15, profile: { armor: 2, reach: .15, travel: .6, approachSpeed: 1.25 }, summary: "Curls into a ball of steel plates and rolls straight through." }),
    3: melee([.55], { name: "Tail Hammer", element: "Steel", icon: "swords", motion: "tail", duration: 1.2, profile: { range: "Mid", reach: .24, travel: .5 }, summary: "Turns its armored back and swings the plated tail like a hammer." }),
  },
  sparail: {
    1: { category: "Physical", summary: "Snaps both wings forward and throws hardened steel feathers." },
    2: melee([.42, .62], { clip: "strike", icon: "swords", motion: "wing", duration: 1.15, profile: { range: "Mid", reach: .22, travel: .55 }, summary: "Two charged wing cuts, the second out of a full spin. Power is shared across both." }),
    3: melee([.54], { name: "Talon Dive", icon: "step", motion: "dive", duration: 1.15, summary: "Climbs, folds its wings and drops onto the target talons first." }),
  },
  lambeau: {
    moves: { 2: "Wool Roller" },
    1: melee([.54], { name: "Wool Roller", icon: "paw", motion: "roll", duration: 1.1, profile: { armor: 1, reach: .15, travel: .6 }, summary: "Tucks in its legs and bowls forward as one big ball of wool." }),
  },
  glintcub: {
    2: melee([.54], { icon: "paw", motion: "bite", duration: 1.05, summary: "A pounce that ends in a sun-bright bite." }),
  },
  lavyke: {
    2: melee([.44, .64], { clip: "strike", icon: "fire", motion: "wing", duration: 1.2, profile: { range: "Mid", reach: .22, travel: .55 }, summary: "Beats the target with both molten wings. Power is shared across the two hits." }),
  },
  pufflet: {
    0: { name: "Tail Fan", clip: "cast", kind: "projectile", category: "Special", icon: "step", motion: "wave", push: .07, summary: "Whirls around and fans a wall of wind off its tail. Pushes back on a clean hit." },
    2: { name: "Cyclone Tumble", category: "Special", motion: "roll", summary: "Somersaults inside its own spinning gale and tumbles into the target." },
  },
  budzap: { 1: { category: "Special", motion: "tail", summary: "Cracks its flower-bud tail like a whip and discharges on contact. A counter: use it as the opponent comes in." } },
  zapolotl: { 1: { category: "Special", motion: "swim", summary: "Corkscrews forward through an electrified current." } },
  uvee: { 3: { category: "Special", summary: "Spins inside a ring of its own ribbons and glides through the target as pure Aether." } },
};
// What each remaining move actually looks like, for the move list.
const SUMMARY = {
  miko: { 0: "Jab, cross, double punch, then a spinning roundhouse. Power is shared across four hits.", 2: "Turns its back, then whips a high roundhouse kick through the target." },
  flarepaw: { 0: "Three burning palm strikes in the rhythm of a gentle-fist form.", 1: "Cups fire at the hip and pushes it out with both palms.", 2: "Takes a deep breath and roars out a spiral of flame.", 3: "Spins in and lands three heavy flaming palms, the last from the air." },
  droplet: { 1: "Lowers a shoulder and charges behind a spinning water wheel.", 2: "Twirls on one foot and flicks a cluster of bubbles.", 3: "Leaps and comes down with both frozen hands." },
  sproutodon: { 0: "Whips its head forward so the sprout lashes out as a vine. A counter: use it as the opponent comes in.", 1: "Fills its cheeks and spits one heavy seed.", 2: "Presses its hands to the ground; vines grab whoever is standing there.", 3: "Jumps and stomps, and roots burst up under the target." },
  voltkit: { 1: "Arches its back, then fires a bolt off its tail.", 2: "Leaps straight up and drops on the target claws first.", 3: "Two discharges: one from the roar, one from the tail." },
  pufflet: { 1: "One huge breath in, one hard gust out.", 3: "A puff and a tail flick send two little twisters." },
  uvee: { 0: "Gathers starlight at the chest and pushes it out.", 1: "Sweeps an arm and sends a tall crescent. Pushes back on a clean hit.", 2: "Raises both hands behind a ribbon mirror. Well-timed, it sends a blast back." },
  sparail: { 0: "Drops flat and streaks along the ground into a beak jab." },
  budzap: { 0: "Aims its tail flower like a cannon and fires a charged seed.", 2: "Spins, blooms and releases a wall of static petals.", 3: "Two charged leaf wheels, one from the tail and one from a whip crack." },
  bloomfawn: { 0: "Folds its ears into a leafy shield.", 1: "Kneels, prays and restores its own health.", 2: "Calls up a wave of blossoms and sweeps it forward.", 3: "Twirls and blows two spirals of petals." },
  chipcub: { 0: "Rears up and falls on the target with its whole body.", 1: "Digs up stones and flings them.", 2: "Dives underground and bursts out tusks first.", 3: "Slams both paws down hard enough to crack the ground." },
  glintcub: { 0: "Sprints in, flips and lands a shining swipe.", 1: "Soaks up sunlight and flicks a star off its tail.", 3: "A tail star, then a roar of light." },
  lavyke: { 1: "Swells its chest and breathes a stream of lava fire.", 3: "Spits two chunks of burning rock." },
  nimbli: { 0: "Whispers to the Aether and restores its own health.", 1: "Wraps itself in its ear-wings.", 2: "Sweeps both ear-wings down and sends a tall wave of starlight.", 3: "Claps out two little moons." },
  zapolotl: { 0: "Puffs its cheeks and spits electric water.", 2: "Whips its tail and throws a charged wave.", 3: "Two crackling orbs, from the tail and then the mouth." },
  lambeau: { 0: "Gallops in for a square headbutt.", 2: "Puffs up, bounces high and belly-flops.", 3: "Rears up and stamps both hooves down." },
};
// Light contact basics that carry the element rather than muscle.
const SPECIAL_BASICS = ["pufflet", "budzap", "bloomfawn", "zapolotl"];

// A charged attack is its own attack, so it never borrows a technique's name.
const CHARGED = {
  droplet: "Hammer Smash", voltkit: "Lynx Rush", uvee: "Comet Drift", sparail: "Beak Lance", budzap: "Tail Crack", bloomfawn: "Blossom Kick", duskhare: "Falling Talons",
  chipcub: "Shoulder Quake", glintcub: "Daybreak Pounce", lavyke: "Ember Tail", nimbli: "Ribbon Flick", zapolotl: "Belly Splash", lambeau: "Leaping Headbutt",
};

export function applyArchetypes(roster) {
  for (const [id, m] of Object.entries(roster)) {
    m.archetype = m.profile.archetype = archetypeOf(id);
    if (ATTACK[id]) [m.stats.attack, m.stats.specialAttack] = ATTACK[id];
    if (SPECIAL_BASICS.includes(id)) m.basic.category = "Special";
    if (CHARGED[id]) m.moves[1] = CHARGED[id];
    const kit = KITS[id] || {};
    for (const [slot, name] of Object.entries(kit.moves || {})) m.moves[slot] = name;
    m.techniques = m.techniques.map((t, slot) => {
      const next = { ...t, ...(SUMMARY[id]?.[slot] ? { summary: SUMMARY[id][slot] } : {}), ...kit[slot] };
      if (next.shots === undefined) delete next.shots;
      return next;
    });
    // A Soul Burst hits with whichever strength the fighter is built on.
    m.burstCategory = m.archetype === "Special" || ["glintcub", "lavyke"].includes(id) ? "Special" : "Physical";
  }
  return roster;
}
