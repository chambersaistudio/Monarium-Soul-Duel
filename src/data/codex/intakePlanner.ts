import { compatibleAbilities, learnsetFor, type CombatProfile } from './sharedBattleCatalog';

export interface IntakeSource {
  slug?: string; approved_name?: string; name?: string; element_1?: string; element_2?: string;
  taxonomy_primary?: string; taxonomy_secondary?: string; tags?: string; description?: string;
  role?: string; personality?: string; ability_name?: string; stage_number?: number; stage?: number;
  health?: number; hp?: number; aura?: number; attack?: number; special_attack?: number;
  defense?: number; special_defense?: number; speed?: number;
}
// Conservative metadata suggestions. This does not claim to see the uploaded image.
const TRAITS: Record<string, RegExp> = {
  Paws: /\bpaw(?:s|ed)?\b/i, Hands: /\bhand(?:s)?\b|\bpalm/i,
  Mouth: /\bmouth\b|\bbreath(?:es|ing)?\b|\bspit/i,
  Agile: /\bagile\b|\bspeed\b|\bfast\b|\bduelist\b/i,
  Precision: /\bprecis(?:e|ion)\b|\bfocused\b/i,
  Sturdy: /\bsturdy\b|\bstocky\b|\bbruiser\b|\btank\b/i,
  Armor: /\barmor(?:ed)?\b|\barmour(?:ed)?\b/i, Shell: /\bshell\b/i,
  Fluid: /\bfluid\b|\bflow\b/i, Frost: /\bfrost\b|\bice\b/i,
  Vines: /\bvine(?:s)?\b/i, Roots: /\broot(?:s|ed)?\b/i,
  Seeds: /\bseed(?:s)?\b/i, Leaves: /\bleaf\b|\bleaves\b|\bfoliage\b/i,
  Blade: /\bblade(?:s)?\b/i, Claws: /\bclaw(?:s)?\b/i,
  Caster: /\bcaster\b|\bspecial attacker\b/i, Aura: /\baura\b/i,
  Resilient: /\bresilien(?:t|ce)\b/i,
};
export function profileFromIntake(source: IntakeSource, reviewedCapabilities?: string[]): CombatProfile {
  const metadata = [source.tags, source.description, source.role, source.personality].filter(Boolean).join(' ');
  return {
    slug: source.slug ?? '',
    elements: [source.element_1, source.element_2].filter((v): v is string => Boolean(v)),
    taxonomies: [source.taxonomy_primary, source.taxonomy_secondary].filter((v): v is string => Boolean(v)),
    capabilities: reviewedCapabilities ?? Object.entries(TRAITS).filter(([, re]) => re.test(metadata)).map(([trait]) => trait),
  };
}
export function suggestStats(source: IntakeSource) {
  const stage = Math.max(1, Math.min(3, source.stage_number ?? source.stage ?? 1));
  const budget = [0, 420, 510, 600][stage];
  const fallback = [60, 60, 60, 60, 60, 60, 60];
  const keys = ['hp', 'aura', 'attack', 'special_attack', 'defense', 'special_defense', 'speed'] as const;
  const weights = keys.map((key, i) => {
    const value = key === 'hp' ? source.hp ?? source.health : source[key];
    return Number.isFinite(value) && Number(value) > 0 ? Number(value) : fallback[i];
  });
  const sum = weights.reduce((a, b) => a + b, 0);
  const values = weights.map(value => Math.floor(value * budget / sum));
  for (let i = 0; values.reduce((a, b) => a + b, 0) < budget; i++) values[i % values.length]++;
  return Object.fromEntries(keys.map((key, i) => [key, values[i]]));
}
export function planIntake(source: IntakeSource, reviewedCapabilities?: string[]) {
  const profile = profileFromIntake(source, reviewedCapabilities);
  const abilities = compatibleAbilities(profile);
  const previous = source.ability_name?.toLowerCase();
  const preferred = abilities.find(a => a.name.toLowerCase() === previous) ??
    abilities.find(a => /guard|tank/i.test(source.role ?? '') ? a.id === 'rooted-resolve' :
      /speed|duelist/i.test(source.role ?? '') ? a.id === 'flow-state' :
      /special|caster/i.test(source.role ?? '') ? a.id === 'aura-thrift' : a.id === 'steady-heart') ?? abilities[0];
  const learnset = learnsetFor(profile);
  return {
    schemaVersion: 1, profile, evidence: reviewedCapabilities ? 'artwork-reviewed' : 'metadata-suggestions',
    name: source.approved_name ?? source.name ?? '',
    role: source.role || 'Needs visual role review',
    proposedStats: suggestStats(source),
    ability: preferred, compatibleAbilities: abilities,
    learnset: learnset.map(m => ({ id: m.id, name: m.name, level: m.level, category: m.category, power: m.power, accuracy: m.accuracy, auraCost: m.auraCost })),
    animationBriefs: learnset.map(m => ({ moveId: m.id, choreography: m.choreography })),
    uniqueAbility: null,
    warnings: [
      ...(reviewedCapabilities ? [] : ['Confirm anatomy and role against the actual artwork before publishing.']),
      ...(previous && !abilities.some(a => a.name.toLowerCase() === previous) ? ['Source ability is preserved in intake; the shared replacement below is a proposal.'] : []),
      ...(learnset.length < 4 ? ['Fewer than four compatible techniques: expand the shared catalog or review capabilities; do not grant incompatible anatomy.'] : []),
      'A concept sheet is not a playable sprite. Verify separate transparent cels and battle effects before registering a new fighter.',
    ],
  };
}
