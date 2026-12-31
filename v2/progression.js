// First Rift progression. Permanent partner growth is separate from live Sync
// and from the consumable Soul Burst meter. No wall-clock or offline XP.
export const MAX_LEVEL = 100;
export const MAX_BOND = 10;
const START_SYNC = [0, 70, 74, 77, 80, 83, 86, 89, 92, 96, 100];
const BOND_XP = [0, 100, 200, 350, 550, 800, 1100, 1500, 2000, 2700];
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const integer = (v, fallback, lo, hi) => Number.isFinite(v) ? clamp(Math.floor(v), lo, hi) : fallback;
export const levelXPNeeded = level => 60 + level * 20;
export const bondXPNeeded = bond => bond >= MAX_BOND ? 0 : BOND_XP[bond];
export const startingSync = bond => START_SYNC[integer(bond, 1, 1, 10)];
export function partnerRecord(id, source = {}, defaults = {}) {
  const level = integer(source.level, integer(defaults.level, 7, 1, MAX_LEVEL), 1, MAX_LEVEL);
  const bondLevel = integer(source.bondLevel, integer(defaults.bondLevel, 3, 1, MAX_BOND), 1, MAX_BOND);
  return {
    // The First Rift permits one owned partner per species. Keep identity explicit
    // so future duplicate catches can use independent instance IDs and bonds.
    instanceId: typeof source.instanceId === 'string' ? source.instanceId : `first-rift:${id}`,
    level, xp: level === MAX_LEVEL ? 0 : integer(source.xp, 0, 0, levelXPNeeded(level) - 1),
    ...(source.gender || defaults.gender ? { gender: String(source.gender || defaults.gender) } : {}),
    bondLevel, bondXP: bondLevel === MAX_BOND ? 0 : integer(source.bondXP, 0, 0, bondXPNeeded(bondLevel) - 1),
  };
}
export function migratePartners(team, starter, records = {}) {
  return Object.fromEntries(team.map(id => [id, partnerRecord(id, records?.[id] ?? {}, { bondLevel: id === starter ? 3 : 1 })]));
}
export function awardExperience(record, { won, enemyLevel, contribution, kind, opponents = 1, boost = 1 }) {
  const next = { ...record };
  if (kind === 'practice' || contribution <= 0) return { record: next, xp: 0, bondXP: 0 };
  // Losses teach, but idle/bench participation does not. Guard/dodge contributions
  // are counted only when they actually defend an incoming attack.
  // A win is worth roughly a third of a level against an equal, at any level.
  const xp = Math.round((28 + enemyLevel * 7) * (won ? 1 : .33) * (1+Math.min(3,Math.max(0,opponents-1))*.25) * clamp(enemyLevel / record.level, .5, 1.5) * boost);
  const bondXP = (won ? 24 : 10) + Math.min(16, contribution * 2);
  next.xp += xp;
  next.bondXP += bondXP;
  while (next.level < MAX_LEVEL && next.xp >= levelXPNeeded(next.level)) {
    next.xp -= levelXPNeeded(next.level++);
  }
  while (next.bondLevel < MAX_BOND && next.bondXP >= bondXPNeeded(next.bondLevel)) {
    next.bondXP -= bondXPNeeded(next.bondLevel++);
  }
  if (next.level === MAX_LEVEL) next.xp = 0;
  if (next.bondLevel === MAX_BOND) next.bondXP = 0;
  return { record: next, xp: record.level === MAX_LEVEL ? 0 : xp, bondXP: record.bondLevel === MAX_BOND ? 0 : bondXP };
}
export const syncTier = sync => sync >= 80 ? 'Locked in' : sync >= 50 ? 'Steady' : sync >= 25 ? 'Shaken' : 'Broken';
export const levelHealth = (hp, level) => Math.max(30, Math.round(hp + (level - 7) * 3));
// Everything about a Monari grows with its level (the creator, Dec 31): quickly at first, then
// slower, up to its full strength at level 100. HP and how hard it hits have always grown, by
// 3 and by 2.2% a level. These are the shares of the other stats it has at level 1.
export const YOUNG = Object.freeze({ defense: .4, specialDefense: .4, speed: .55, aura: .7 });
const growing = (level, from) => { const left = (MAX_LEVEL - clamp(level, 1, MAX_LEVEL)) / (MAX_LEVEL - 1); return 1 - (1 - from) * left * Math.sqrt(left); };
export const shareAt = (stat, level) => YOUNG[stat] ? growing(level, YOUNG[stat]) : 1;
export const statAt = (stat, full, level) => Math.round(full * shareAt(stat, level));
// How much better one side has grown than the other. Two of the same level are always even, so
// a level never makes an equal fight shorter or longer, only an unequal one.
export const levelGap = (attacker, defender) => Math.sqrt(shareAt('defense', attacker) / shareAt('defense', defender));
export const speedRecovery = speed => clamp(1 - (speed - 44) * .004, .88, 1.12);
export const cooldownScale = bond => 1 - (bond - 1) * .012;
export function shiftSync(fighter, amount) {
  const resistance = amount < 0 ? 1 - (fighter.bondLevel - 1) * .045 : 1;
  fighter.rhythm = clamp(fighter.rhythm + amount * resistance * (amount < 0 ? (fighter.ability?.syncLoss ?? 1) : 1), 0, 100);
}
export function combatOdds(actor, target, baseAccuracy = .92) {
  return {
    accuracy: clamp(baseAccuracy + (actor.bondLevel - 3) * .006 + (actor.rhythm - 77) * .0012
      - Math.max(0, target.rhythm - actor.rhythm) * .001, .72, .98),
    critical: clamp(.04 + (actor.bondLevel - 1) * .01 + (actor.rhythm >= 80 ? .06 : 0), .04, .20),
  };
}
export function damageScale(actor, target, attackStat, defenseStat) {
  const strength = (1 + (actor.level - 7) * .022);
  const matchup = clamp(Math.sqrt(attackStat / Math.max(1, defenseStat)), .8, 1.2);
  const connection = .88 + actor.bondLevel * .02 + actor.rhythm * .001;
  return strength * matchup * connection * levelGap(actor.level, target.level);
}
export function encounterRecord(kind, playerLevel) {
  return partnerRecord('opponent', {}, {
    level: kind === 'practice' ? 7 : kind === 'wild' ? 6 : kind === 'echo' ? 7 : clamp(playerLevel, 7, 12),
    bondLevel: kind === 'wild' || kind === 'echo' ? 1 : kind === 'practice' ? 3 : 6,
  });
}
