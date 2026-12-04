/** Shared gameplay vocabulary for the First Rift and artwork intake.
 * Matching is AND across groups, OR within a group. Anatomy is never inferred
 * solely from an element or rarity. These are compatible choices, not grants.
 */
export interface CombatProfile {
  slug: string; elements: string[]; taxonomies: string[]; capabilities: string[];
}
export interface Compatibility {
  elements?: string[]; taxonomies?: string[]; requires?: string[][];
  exclusiveTo?: string[];
}
export interface SharedAbility {
  id: string; name: string; description: string; compatibility: Compatibility;
  modifiers: { cooldown?: number; auraCost?: number; syncLoss?: number; guardDamage?: number; critical?: number; syncRecovery?: number };
}
export interface SharedMove {
  id: string; name: string; element: string; category: 'Physical' | 'Special';
  level: number; power: number; accuracy: number; auraCost: number;
  compatibility: Compatibility; choreography: string;
}
export function compatible(profile: CombatProfile, rule: Compatibility): boolean {
  const lower = (items: string[]) => items.map(x => x.toLowerCase());
  const intersects = (a: string[], b: string[]) => lower(a).some(x => lower(b).includes(x));
  return (!rule.exclusiveTo || rule.exclusiveTo.includes(profile.slug)) &&
    (!rule.elements || intersects(profile.elements, rule.elements)) &&
    (!rule.taxonomies || intersects(profile.taxonomies, rule.taxonomies)) &&
    (!rule.requires || rule.requires.every(group => intersects(profile.capabilities, group)));
}
export const SHARED_ABILITIES: SharedAbility[] = [
  { id: 'flow-state', name: 'Flow State', description: 'Technique cooldowns are 8% shorter. Does not speed up the visible animation.', compatibility: { requires: [['Agile', 'Fluid']] }, modifiers: { cooldown: .92 } },
  { id: 'steady-heart', name: 'Steady Heart', description: 'Incoming Sync disruption is reduced by 15%.', compatibility: {}, modifiers: { syncLoss: .85 } },
  { id: 'rooted-resolve', name: 'Rooted Resolve', description: 'Guard takes 20% less chip damage. Guard still costs Aura.', compatibility: { requires: [['Roots', 'Armor', 'Sturdy']] }, modifiers: { guardDamage: .8 } },
  { id: 'aura-thrift', name: 'Aura Thrift', description: 'Techniques consume 8% less Aura, rounded up.', compatibility: { requires: [['Caster', 'Aura']] }, modifiers: { auraCost: .92 } },
  { id: 'clear-focus', name: 'Clear Focus', description: 'Critical chance increases by 3 percentage points, within the 20% cap.', compatibility: { requires: [['Precision']] }, modifiers: { critical: .03 } },
  { id: 'second-wind', name: 'Second Wind', description: 'Passive recovery toward starting Sync is 25% faster.', compatibility: { requires: [['Agile', 'Fluid', 'Resilient']] }, modifiers: { syncRecovery: 1.25 } },
  { id: 'lumen-focus', name: 'Lumen Focus', description: 'Light-aligned precision fighters gain 3 percentage points of critical chance, within the 20% cap.', compatibility: { elements: ['Light'], requires: [['Precision']] }, modifiers: { critical: .03 } },
  { id: 'shell-stance', name: 'Shell Stance', description: 'A shell or natural armor reduces guard chip damage by 20%.', compatibility: { requires: [['Shell', 'Armor']] }, modifiers: { guardDamage: .8 } },
];
const move = (id: string, name: string, element: string, category: SharedMove['category'], level: number, power: number, auraCost: number, compatibility: Compatibility, choreography: string, accuracy = .92): SharedMove =>
  ({ id, name, element, category, level, power, auraCost, accuracy, compatibility, choreography });
const elemental = (element: string, requires?: string[][]): Compatibility => ({ elements: [element], ...(requires ? { requires } : {}) });
export const SHARED_MOVES: SharedMove[] = [
  move('pulse-drive', 'Pulse Drive', 'Neutral', 'Physical', 1, 16, 16, {}, 'Short whole-body impact; respect the species anatomy.', .96),
  move('pulse-paw', 'Pulse Paw', 'Neutral', 'Physical', 3, 18, 18, { requires: [['Paws', 'Hands']] }, 'Three alternating open-paw contacts; one damage resolution.', .96),
  move('flaming-paw-combo', 'Flaming Paw Combo', 'Fire', 'Physical', 1, 18, 18, elemental('Fire', [['Paws', 'Hands']]), 'Three burning palm strikes; clear recoil and grounded footwork.', .96),
  move('ember-shot', 'Ember Shot', 'Fire', 'Special', 3, 22, 22, elemental('Fire'), 'Project one compact ember from the established Aura origin.'),
  move('flame-vortex', 'Flame Vortex', 'Fire', 'Special', 5, 26, 28, elemental('Fire', [['Mouth']]), 'Exhale a horizontal flame spiral directly from the mouth.'),
  move('blazing-palm-chain', 'Blazing Palm Chain', 'Fire', 'Physical', 7, 30, 32, elemental('Fire', [['Paws', 'Hands']]), 'Alternating open-palm combination followed by a double-palm finisher.'),
  move('cinder-arc', 'Cinder Arc', 'Fire', 'Special', 18, 34, 36, elemental('Fire'), 'A curved fire projectile; distinct gather, release and recovery.', .88),
  move('aqua-splash', 'Aqua Bullet', 'Water', 'Physical', 1, 18, 18, elemental('Water'), 'Drive a punch and fire a fist-sized pressurized water bullet.', .96),
  move('breaker-ram', 'Breaker Ram', 'Water', 'Physical', 3, 22, 22, elemental('Water', [['Sturdy', 'Armor']]), 'Plant feet and drive a water-wrapped shoulder through the target.'),
  move('bubble-dance', 'Bubble Dance', 'Water', 'Special', 5, 26, 28, elemental('Water'), 'Orbiting bubbles converge in one readable impact.'),
  move('frost-pounce', 'Frost Pounce', 'Ice', 'Physical', 7, 30, 32, { elements: ['Water', 'Ice'], requires: [['Agile', 'Paws'], ['Frost']] }, 'Coat paws with frost then leap and land; requires explicit frost compatibility.'),
  move('undertow-wheel', 'Undertow Wheel', 'Water', 'Special', 18, 34, 36, elemental('Water', [['Fluid']]), 'A spinning wave rolls along the ground.', .88),
  move('vine-lash', 'Vine Lash', 'Flora', 'Physical', 1, 18, 18, elemental('Flora', [['Vines']]), 'A flexible vine whips forward then retracts.', .96),
  move('seed-shot', 'Seed Shot', 'Flora', 'Special', 3, 22, 22, elemental('Flora', [['Seeds']]), 'Launch an Aura-coated seed from a visible plant growth.'),
  move('vine-snare', 'Vine Snare', 'Flora', 'Special', 5, 26, 28, elemental('Flora', [['Vines']]), 'Coil vines around the contact point; damage only in First Rift.'),
  move('root-pulse', 'Root Pulse', 'Flora', 'Special', 7, 30, 32, elemental('Flora', [['Roots']]), 'Send a pulse through underground roots into a visible ground burst.'),
  move('canopy-burst', 'Canopy Burst', 'Flora', 'Special', 18, 34, 36, elemental('Flora', [['Leaves', 'Seeds']]), 'Spiral leaves and seeds converge into one burst.', .88),
  // Level 17 is adjustable First Rift balance, not an evolution threshold.
  move('lumen-edge', 'Light Sword', 'Light', 'Physical', 17, 32, 32, elemental('Light', [['Hands'], ['Precision']]), 'Savage creature cleaves with a Light Aura sword formed from a closed fist; no metal, hilt or formal swordsmanship.'),
  move('dark-blade', 'Dark Blade', 'Dark', 'Physical', 17, 32, 32, {exclusiveTo:['umbrelette'],requires:[['Hands']]}, 'Heavy creature cleaves with a black Aura blade edged in violet, formed directly from a closed fist.'),
  move('brightline-slash', 'Brightline Slash', 'Light', 'Physical', 20, 34, 36, elemental('Light', [['Hands'], ['Agile']]), 'A grounded slash with a held sword made entirely from Light Aura leaves a thin light trail; no metal, hilt or physical handle.', .88),
  move('gloom-pulse', 'Gloom Pulse', 'Dark', 'Special', 5, 22, 22, elemental('Dark'), 'Release a compact dark Aura ring.'),
  move('gale-shear', 'Gale Shear', 'Wind', 'Special', 8, 24, 24, elemental('Wind'), 'A crescent of compressed air cuts across the arena.'),
  move('spark-knuckle', 'Spark Knuckle', 'Thunder', 'Physical', 8, 24, 24, elemental('Thunder', [['Hands', 'Paws']]), 'A quick electrified contact with a short discharge.'),
  move('fault-crash', 'Fault Crash', 'Stone', 'Physical', 12, 28, 28, elemental('Stone', [['Sturdy', 'Armor']]), 'Heavy body impact cracks the ground.'),
  move('alloy-cleave', 'Alloy Cleave', 'Steel', 'Physical', 12, 28, 28, elemental('Steel', [['Blade', 'Claws']]), 'A metal edge makes one controlled cutting swing.'),
  move('prism-bolt', 'Prism Bolt', 'Aether', 'Special', 12, 28, 28, elemental('Aether'), 'A faceted Aura bolt with a clear charging point.'),
];
export const ABILITY_BY_ID = Object.fromEntries(SHARED_ABILITIES.map(a => [a.id, a]));
export const MOVE_BY_ID = Object.fromEntries(SHARED_MOVES.map(m => [m.id, m]));
export const compatibleAbilities = (profile: CombatProfile) => SHARED_ABILITIES.filter(a => compatible(profile, a.compatibility));
export const learnsetFor = (profile: CombatProfile) => SHARED_MOVES.filter(m => compatible(profile, m.compatibility)).sort((a, b) => a.level - b.level || a.id.localeCompare(b.id));
export const learnedMoves = (profile: CombatProfile, level: number) => learnsetFor(profile).filter(m => m.level <= level);
export const STARTER_PROFILES: Record<string, CombatProfile & { ability: string; techniques: string[] }> = {
  flarepaw: { slug: 'flarepaw', elements: ['Fire'], taxonomies: ['Feral'], capabilities: ['Paws', 'Hands', 'Mouth', 'Agile', 'Aura'], ability: 'flow-state', techniques: ['flaming-paw-combo', 'ember-shot', 'flame-vortex', 'blazing-palm-chain'] },
  droplet: { slug: 'droplet', elements: ['Water'], taxonomies: ['Feral'], capabilities: ['Paws', 'Hands', 'Mouth', 'Sturdy', 'Fluid', 'Frost'], ability: 'steady-heart', techniques: ['aqua-splash', 'breaker-ram', 'bubble-dance', 'frost-pounce'] },
  sproutodon: { slug: 'sproutodon', elements: ['Flora'], taxonomies: ['Chitin'], capabilities: ['Vines', 'Roots', 'Seeds', 'Leaves', 'Sturdy'], ability: 'rooted-resolve', techniques: ['vine-lash', 'seed-shot', 'vine-snare', 'root-pulse'] },
};
