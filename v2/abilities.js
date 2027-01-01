// Abilities: what a Monari is, rather than what it does. Every species has
// three and uses one at a time. The first is there from the start, the second
// wakes up at level 12, and the third only opens to a bonder it trusts (bond level 6).
//
// An ability is data, not code. Three kinds of effect, freely combined:
//   modifiers  always on (the same fields the duel has always read)
//   while      on only while something is true: { when: {...}, power, guard, ... }
//   on         happens when something happens: { event, do: {...}, once, every }
// The duel calls the functions at the bottom. effectLines() turns the same data
// into words, so a description can never promise something the rules don't do.
import { abilityWords } from './words.js';
import { shiftSync } from "./progression.js";
import { CURSE, fadeCurse } from "./curse.js";
import { NEW_LINES, fromLines } from "./new-lines.js";
import { SKYBORNE } from "./line-kit.js";

export const SECOND_ABILITY_LEVEL = 12;
export const BOND_ABILITY_LEVEL = 6;

// while.when: hpBelow, hpAbove, auraAbove, syncAbove, weather, ascended, foeHpBelow, foeCondition
// while.for (which attacks count): element, category, delivery ("rush"), heavy
// while bonuses: power, guard (damage taken), speed, regen (Aura), critical, mend (HP share per second)
// events: start, hit, critical, hurt, dodge, guard, perfectGuard, counter, ascend, faint
// do: heal, aura, sync, burst, boost{power,guard,speed,regen,critical,left,hits,element}, foe{condition,duration,aura,sync}, survive
const A = (id, name, description, rules) => ({ id, name, description, modifiers: {}, ...rules });
export const NEW_ABILITIES = [
  A("inner-ignition", "Inner Ignition", "The lower his health, the hotter he burns. Below 40% HP, Fire attacks hit 20% harder.",
    { while: [{ when: { hpBelow: .4 }, for: { element: "Fire" }, power: 1.2 }] }),
  A("flare-step", "Flare Step", "Slipping past an attack with Aura Step lights his heels: the next hit is 25% stronger and he moves 20% faster for 4 seconds.",
    { on: [{ event: "dodge", do: { boost: { power: 1.25, speed: 1.2, left: 4, hits: 1 } } }] }),
  A("riptide", "Riptide", "Water gives way. Physical hits hurt 10% less, and being hit makes the next Water attack 15% stronger.",
    { while: [{ against: { category: "Physical" }, guard: .9 }], on: [{ event: "hurt", do: { boost: { power: 1.15, left: 6, hits: 1, element: "Water" } } }] }),
  A("tidal-fury", "Tidal Fury", "Once per duel, dropping below a third of his health makes the next Water attack 80% stronger. It costs him 10% of the damage and leaves him 20% more open for 5 seconds.",
    { on: [{ event: "hurt", when: { hpBelow: .34 }, once: true, do: { boost: { power: 1.8, left: 12, hits: 1, element: "Water", recoil: .1 } , open: { guard: 1.2, left: 5 } } }] }),
  A("verdant-veins", "Verdant Veins", "Below a third of his health, bark closes over the wounds: he heals 5% HP once and takes 12% less damage.",
    { while: [{ when: { hpBelow: .34 }, guard: .88 }], on: [{ event: "hurt", when: { hpBelow: .34 }, once: true, do: { heal: .05 } }] }),
  A("solar-bloom", "Solar Bloom", "In sunlight, Physical attacks hit 10% harder, hits hurt 10% less and he slowly heals.",
    { while: [{ when: { weather: "sun" }, for: { category: "Physical" }, power: 1.1 }, { when: { weather: "sun" }, guard: .9, mend: .006 }] }),
  A("abyss-nerve", "Abyss Nerve", "Fear feeds his shadow. Below half health, Dark attacks hit 15% harder, and 30% harder below a quarter.",
    { while: [{ when: { hpBelow: .5 }, for: { element: "Dark" }, power: 1.15 }, { when: { hpBelow: .25 }, for: { element: "Dark" }, power: 1.13 }] }),
  A("night-feeder", "Night Feeder", "Every critical hit gives back 5% HP and 8 Aura.",
    { on: [{ event: "critical", do: { heal: .05, aura: 8 } }] }),
  A("counter-rhythm", "Counter Rhythm", "He fights on the off-beat. Landing a counter gives 12 Aura and makes the next hit 20% stronger.",
    { on: [{ event: "counter", do: { aura: 12, boost: { power: 1.2, left: 5, hits: 1 } } }] }),
  A("unwavering", "Unwavering", "While Sync is 80 or higher, every attack hits 10% harder.",
    { while: [{ when: { syncAbove: 80 }, power: 1.1 }] }),
  A("static-coat", "Static Coat", "Touching the fur is a mistake. A physical hit against it stuns the attacker for a moment, at most every 7 seconds.",
    { on: [{ event: "hurt", against: { category: "Physical", contact: true }, every: 7, do: { foe: { condition: "stun", duration: .25 } } }] }),
  A("storm-heart", "Storm Heart", "While Aura is 70 or higher, Thunder attacks hit 14% harder.",
    { while: [{ when: { auraAbove: 70 }, for: { element: "Thunder" }, power: 1.14 }] }),
  A("bulwark", "Bulwark", "A perfect guard stores the blow: the next hit is 35% stronger.",
    { on: [{ event: "perfectGuard", do: { boost: { power: 1.35, left: 6, hits: 1 } } }] }),
  A("last-wall", "Last Wall", "Below a third of its health the plates lock. It takes 25% less damage.",
    { while: [{ when: { hpBelow: .34 }, guard: .75 }] }),
  A("featherweight", "Featherweight", "Slipping past an attack with Aura Step gives back 12 Aura.",
    { on: [{ event: "dodge", do: { aura: 12 } }] }),
  A("updraft", "Updraft", "Above 70% HP it floats a little higher and moves 12% faster, and Wind attacks hit 8% harder.",
    { while: [{ when: { hpAbove: .7 }, speed: 1.12 }, { when: { hpAbove: .7 }, for: { element: "Wind" }, power: 1.08 }] }),
  A("gravity-well", "Gravity Well", "Everything leans toward it. Each attack that lands pulls 3 Aura out of the opponent.",
    { on: [{ event: "hit", do: { foe: { aura: 3 } } }] }),
  A("boundless-sky", "Boundless Sky", "During Astral Bloom his moves cost no Aura at all. He gives up the 15% extra damage for it.", { freeBloom: true }),
  A("momentum", "Momentum", "What starts moving keeps moving. Run-up attacks hit 12% harder.",
    { while: [{ for: { delivery: "rush" }, power: 1.12 }] }),
  A("conductor", "Conductor", "Landing a Thunder attack makes it 20% faster for 4 seconds.",
    { on: [{ event: "hit", for: { element: "Thunder" }, do: { boost: { speed: 1.2, left: 4 } } }] }),
  A("spore-socket", "Spore Socket", "A physical hit against it shakes loose poison spores, at most every 8 seconds.",
    { on: [{ event: "hurt", against: { category: "Physical", contact: true }, every: 8, do: { foe: { condition: "poison", duration: 4 } } }] }),
  A("quick-bloom", "Quick Bloom", "Wakes up ready. Starts every duel with 15 more Aura and 20 more Soul.",
    { on: [{ event: "start", do: { aura: 15, burst: 20 } }] }),
  A("healing-step", "Healing Step", "Slipping past an attack with Aura Step restores 4% HP.",
    { on: [{ event: "dodge", do: { heal: .04 } }] }),
  A("kind-soul", "Kind Soul", "Hard to rattle. Sync is lost 30% more slowly, and every guarded hit gives 5 Aura back.",
    { modifiers: { syncLoss: .7 }, on: [{ event: "guard", do: { aura: 5 } }] }),
  A("ambusher", "Ambusher", "The first attack it lands in a duel hits 50% harder.",
    { on: [{ event: "start", do: { boost: { power: 1.5, left: 999, hits: 1, name: "Ambush" } } }] }),
  A("hunters-moon", "Hunter’s Moon", "It smells weakness. Targets below 40% HP take 15% more damage.",
    { while: [{ when: { foeHpBelow: .4 }, power: 1.15 }] }),
  A("thick-hide", "Thick Hide", "Physical hits hurt 12% less.",
    { while: [{ against: { category: "Physical" }, guard: .88 }] }),
  A("stubborn", "Stubborn", "Once per duel, a hit that should have knocked it out leaves it standing with 1 HP.",
    { on: [{ event: "faint", when: { hpAbove: .15 }, once: true, do: { survive: true } }] }),
  A("solar-charge", "Solar Charge", "In sunlight, every attack hits 15% harder.",
    { while: [{ when: { weather: "sun" }, power: 1.15 }] }),
  A("bright-spirit", "Bright Spirit", "Every critical hit gives 8 Sync and 10 Soul.",
    { on: [{ event: "critical", do: { sync: 8, burst: 10 } }] }),
  A("molten-blood", "Molten Blood", "Biting a volcano has consequences. A physical hit against it burns the attacker, at most every 8 seconds.",
    { on: [{ event: "hurt", against: { category: "Physical", contact: true }, every: 8, do: { foe: { condition: "burn", duration: 4 } } }] }),
  A("dragon-pride", "Dragon Pride", "Above 60% HP it fights like the dragon it will be: every attack hits 8% harder. While ascended, 12% more.",
    { while: [{ when: { hpAbove: .6 }, power: 1.08 }, { when: { ascended: true }, power: 1.12 }] }),
  A("lucky-mote", "Lucky Mote", "A little star is always on its side. Critical hits are 5 percentage points more likely, within the 20% cap.",
    { modifiers: { critical: .05 } }),
  A("moonrest", "Moonrest", "Never really in a hurry. Aura returns 25% faster.",
    { while: [{ regen: 1.25 }] }),
  A("rain-dancer", "Rain Dancer", "In the rain it moves 25% faster and slowly heals.",
    { while: [{ when: { weather: "rain" }, speed: 1.25, mend: .006 }] }),
  A("wet-wire", "Wet Wire", "Water carries the charge. Thunder attacks hit 12% harder in the rain, and 20% harder against a Slowed target.",
    { while: [{ when: { weather: "rain" }, for: { element: "Thunder" }, power: 1.12 }, { when: { foeCondition: "slow" }, for: { element: "Thunder" }, power: 1.2 }] }),
  A("cushion", "Cushion", "All that wool. Charged attacks and Soul Bursts hurt 18% less.",
    { while: [{ against: { heavy: true }, guard: .82 }] }),
  A("rebound", "Rebound", "Guarding a hit stores the bounce: the next hit is 18% stronger.",
    { on: [{ event: "guard", do: { boost: { power: 1.18, left: 5, hits: 1 } } }] }),
  ...Object.values(NEW_LINES).flatMap(line => line.abilities.filter(row => row[0] !== "skyborne").map(row => A(...row))),
  A("skyborne", ...SKYBORNE),
];
const NEW = Object.fromEntries(NEW_ABILITIES.map(a => [a.id, a]));
// [at level 12, at bond level 6]
const GROWS_INTO = {
  flarepaw: ["inner-ignition", "flare-step"], droplet: ["riptide", "tidal-fury"], sproutodon: ["verdant-veins", "solar-bloom"],
  umbrelette: ["night-feeder", "abyss-nerve"], miko: ["counter-rhythm", "unwavering"], voltkit: ["static-coat", "storm-heart"],
  pangnor: ["bulwark", "last-wall"], pufflet: ["featherweight", "updraft"], uvee: ["boundless-sky", "gravity-well"],
  sparail: ["momentum", "conductor"], budzap: ["spore-socket", "quick-bloom"], bloomfawn: ["healing-step", "kind-soul"],
  duskhare: ["ambusher", "hunters-moon"], chipcub: ["thick-hide", "stubborn"], glintcub: ["solar-charge", "bright-spirit"],
  lavyke: ["molten-blood", "dragon-pride"], nimbli: ["lucky-mote", "moonrest"], zapolotl: ["rain-dancer", "wet-wire"], lambeau: ["cushion", "rebound"],
  ...fromLines(line => line.abilities.map(([key]) => key)),
};
// Every ability a species can use, with how it is earned.
export function abilitiesOf(monari, id) {
  const [second, bond] = GROWS_INTO[id] || [];
  return [{ ...abilityWords(monari[id].ability), unlock: { level: 1 } },
    ...(second ? [{ ...abilityWords(NEW[second]), unlock: { level: SECOND_ABILITY_LEVEL } }] : []),
    ...(bond ? [{ ...abilityWords(NEW[bond]), unlock: { bond: BOND_ABILITY_LEVEL } }] : [])];
}
export const abilityUnlocked = (ability, partner) => partner.level >= (ability.unlock.level || 1) && partner.bondLevel >= (ability.unlock.bond || 1);
export const unlockText = ability => ability.unlock.bond ? "Unlocks at bond level " + ability.unlock.bond : ability.unlock.level > 1 ? "Unlocks at Lv. " + ability.unlock.level : "From the start";
export function activeAbility(monari, id, partner, chosen) {
  const list = abilitiesOf(monari, id);
  return list.find(a => a.id === chosen && abilityUnlocked(a, partner)) || list[0];
}

// Astral Bloom either hits harder (Cosmic Resonance) or makes every move free (Boundless Sky).
export const blooming = actor => actor.formTime > 0 && !actor.trait?.freeBloom;
// `costShare`: so big that it takes a share of everything the Monari has.
export const costOf = (actor, technique) => actor.formTime > 0 && actor.trait?.freeBloom ? 0 : technique.allIn ? Math.max(technique.cost, Math.floor(actor.aura)) : technique.costShare ? Math.max(technique.cost, Math.round((actor.auraMax || 100) * technique.costShare)) : technique.cost;

// ---- in battle ----------------------------------------------------------
export function wakeAbility(actor, ability) { actor.trait = ability; actor.ability = ability.modifiers || {}; actor.traitUsed = {}; actor.boosts = []; }
const fits = (rule = {}, action) => (!rule.element || rule.element.toLowerCase() === action.element) && (!rule.category || rule.category === action.category) &&
  (!rule.delivery || rule.delivery === action.delivery) && (!rule.heavy || action.heavy) && (!rule.contact || action.contact) && (!rule.far || !action.contact) && (!rule.hybrid || action.hybrid);
function holds(when = {}, actor, foe, weather) {
  const hp = actor.hp / actor.max;
  return (when.hpBelow === undefined || hp < when.hpBelow) && (when.hpAbove === undefined || hp > when.hpAbove) &&
    (when.auraAbove === undefined || actor.aura >= when.auraAbove) && (when.syncAbove === undefined || actor.rhythm >= when.syncAbove) &&
    (!when.weather || weather === when.weather) && (!when.ascended || actor.stage > actor.anchor) && (!when.doll || actor.stage === 1) &&
    (when.foeHpBelow === undefined || (foe && foe.hp / foe.max < when.foeHpBelow)) && (when.foeSyncBelow === undefined || (foe && foe.rhythm < when.foeSyncBelow)) &&
    (!when.foeCondition || [when.foeCondition].flat().some(c => foe?.conditions?.[c]?.left > 0 || c === "slow" && foe?.conditions?.soaked?.left > 0));
}
const boostFits = (boost, action) => !boost.element || boost.element.toLowerCase() === action?.element;
// How much harder this attack hits. `action` is { element, category, delivery, heavy, contact }.
export function attackBonus(actor, foe, action, weather) {
  let power = 1;
  for (const rule of actor.trait?.while || []) if (rule.power && !rule.against && fits(rule.for, action) && holds(rule.when, actor, foe, weather)) power *= rule.power;
  for (const boost of actor.boosts || []) if (boost.power && boostFits(boost, action)) power *= boost.power;
  return power;
}
export function damageTaken(target, foe, action, weather) {
  let guard = 1;
  for (const rule of target.trait?.while || []) if (rule.guard && fits(rule.against, action) && holds(rule.when, target, foe, weather)) guard *= rule.guard;
  for (const boost of target.boosts || []) if (boost.guard) guard *= boost.guard;
  return guard;
}
// Speed, Aura recovery and slow healing, read every tick.
export function steadyBonus(actor, field, weather) {
  let value = field === "mend" ? 0 : 1;
  for (const rule of actor.trait?.while || []) if (rule[field] && !rule.for && !rule.against && holds(rule.when, actor, null, weather)) value = field === "mend" ? value + rule[field] : value * rule[field];
  for (const boost of actor.boosts || []) if (boost[field]) value *= boost[field];
  return value;
}
// Transparent: Physical attacks go through it.
export const ghostly = actor => Boolean(actor.boosts?.some(b => b.ghost));
// Extra chance of a critical hit while something lasts.
export const sharp = actor => (actor.boosts || []).reduce((n, b) => n + (b.critical || 0), 0);
export function addBoost(actor, boost, name) {
  const key = boost.name || name;
  actor.boosts = [...(actor.boosts || []).filter(b => b.name !== key), { ...boost, name: key }];
}
// A single-use bonus is spent by the attack that carried it, not by each hit.
export function spendBoosts(actor, action) {
  let recoil = 0;
  actor.boosts = (actor.boosts || []).filter(boost => {
    if (!boost.hits || !boost.power || !boostFits(boost, action)) return true;
    recoil = Math.max(recoil, boost.recoil || 0);
    return --boost.hits > 0;
  });
  return recoil;
}
export function tickBoosts(actor, dt) {
  if (actor.boosts?.length) { for (const boost of actor.boosts) boost.left -= dt; actor.boosts = actor.boosts.map(fadeCurse).filter(boost => boost.left > 0); }
  for (const key of Object.keys(actor.traitUsed || {})) if (Number.isFinite(actor.traitUsed[key])) actor.traitUsed[key] = Math.max(0, actor.traitUsed[key] - dt);
}
// Something happened to `actor`. Returns the words to show, and whether it
// survived. `inflict(foe, effect)` is the duel's own way of applying conditions.
export function trigger(actor, event, { foe = null, action = {}, weather = "", inflict = () => {} } = {}) {
  const words = []; let survive = false;
  (actor.trait?.on || []).forEach((rule, n) => {
    if (rule.event !== event || actor.traitUsed[n] || !holds(rule.when, actor, foe, weather) || !fits(rule.for || rule.against, action)) return;
    if (rule.once) actor.traitUsed[n] = Infinity; else if (rule.every) actor.traitUsed[n] = rule.every;
    const give = rule.do;
    if (give.survive) survive = true;
    if (give.heal && actor.hp > 0) { const n = Math.min(actor.max - actor.hp, Math.round(actor.max * give.heal * (actor.conditions?.poison?.left > 0 ? .5 : 1))); actor.hp += n; }
    if (give.aura) actor.aura = Math.min(actor.auraMax ?? 100, actor.aura + give.aura);
    if (give.burst) actor.burst = Math.min(100, actor.burst + give.burst);
    if (give.sync) shiftSync(actor, give.sync);
    if (give.boost) addBoost(actor, { ...give.boost }, actor.trait.name);
    if (give.open) addBoost(actor, { ...give.open }, actor.trait.name + " (open)");
    if (give.foe && foe) {
      if (give.foe.aura) foe.aura = Math.max(0, foe.aura - give.foe.aura);
      if (give.foe.condition) inflict(foe, give.foe);
    }
    if (event !== "hit" && event !== "start") words.push(actor.trait.name.toUpperCase());
  });
  return { words, survive };
}

// ---- in words -----------------------------------------------------------
const percent = n => Math.round(Math.abs(n) * 100) + "%";
const WHEN = { hpBelow: n => "below " + percent(n) + " HP", hpAbove: n => "above " + percent(n) + " HP", auraAbove: n => "at " + n + "+ Aura", syncAbove: n => "at " + n + "+ Sync",
  weather: w => ({ sun: "in sunlight", rain: "in the rain", snow: "in the snow" })[w], ascended: () => "ascended", doll: () => "it is still a doll", foeHpBelow: n => "the opponent is below " + percent(n) + " HP", foeSyncBelow: n => "the opponent is below " + n + " Sync", foeCondition: list => "the opponent is " + [list].flat().map(c => ({ slow: "Slowed or Soaked", soaked: "Soaked", burn: "Burned", poison: "Poisoned", cut: "Cut", blind: "Dazzled or Blinded", sleep: "asleep" }[c] || c)).join(" or ") };
const EVENT = { start: "At the start of a duel", hit: "On landing an attack", critical: "On a critical hit", hurt: "When hit", dodge: "On slipping past an attack", guard: "On guarding a hit", perfectGuard: "On a perfect guard", counter: "On a counter", ascend: "On ascending", faint: "On a knockout blow" };
const which = f => !f ? "" : [f.element, f.category, f.delivery === "rush" ? "run-up" : "", f.hybrid ? "hybrid" : "", f.contact ? "close-up" : "", f.far ? "ranged and ground" : "", f.heavy ? "charged and Soul Burst" : ""].filter(Boolean).join(" ");
const whenText = (when = {}) => Object.entries(when).map(([k, v]) => WHEN[k](v)).join(" and ");
function bonusText(b, scope) {
  const out = [];
  if (b.power) out.push((scope ? scope + " attacks" : "damage") + " +" + percent(b.power - 1));
  if (b.guard) out.push((scope && !b.power ? scope + " " : "") + "damage taken " + (b.guard < 1 ? "−" : "+") + percent(b.guard - 1));
  if (b.ghost) out.push("Physical attacks go right through");
  if (b.decoys) out.push("an illusion takes the next " + (b.decoys > 1 ? b.decoys + " attacks" : "attack"));
  if (b.speed) out.push("speed +" + percent(b.speed - 1));
  if (b.critical) out.push("critical chance +" + Math.round(b.critical * 100) + " points"); if (b.lock) out.push("nothing misses");
  if (b.regen) out.push("Aura recovery +" + percent(b.regen - 1));
  if (b.mend) out.push("heals " + (b.mend * 100).toFixed(1) + "% HP a second");
  return out.join(", ");
}
export const boostText = b => bonusText(b, b.element) + (b.hits ? " (next hit)" : "") + (b.left < 100 ? " for " + b.left + "s" : "");
const MODIFIER = { sees: () => "illusions don’t fool it", cooldown: v => "technique cooldowns −" + percent(1 - v), auraCost: v => "technique Aura cost −" + percent(1 - v), critical: v => "critical chance +" + Math.round(v * 100) + " points", syncLoss: v => "Sync loss −" + percent(1 - v),
  syncRecovery: v => "Sync recovery +" + percent(v - 1), guardDamage: v => "guard chip damage −" + percent(1 - v), healing: v => "healing +" + percent(v - 1) };
export function effectLines(ability) {
  const lines = Object.entries(ability.modifiers || {}).map(([k, v]) => "Always: " + (MODIFIER[k] ? MODIFIER[k](v) : k + " " + v));
  for (const rule of ability.while || []) lines.push((rule.when ? "While " + whenText(rule.when) : "Always") + ": " + bonusText(rule, which(rule.for || rule.against)));
  if (ability.freeBloom) lines.push("In Astral Bloom: moves cost 0 Aura, no extra damage");
  if (ability.skyborne) lines.push("In the air: ground attacks miss, run-up attacks do 75% damage. Lands for 9s after 4 hits or 20% HP");
  if (ability.curse) lines.push("When touched as a doll: the attacker is " + CURSE.name.toLowerCase() + ", damage −" + percent(CURSE.weaken) + " for each, up to " + CURSE.max + ". At " + CURSE.max + " it transforms");
  for (const rule of ability.on || []) {
    const give = rule.do, out = [];
    if (give.survive) out.push("stays up with 1 HP"); if (give.heal) out.push("heals " + percent(give.heal) + " HP"); if (give.aura) out.push("+" + give.aura + " Aura"); if (give.sync) out.push("+" + give.sync + " Sync"); if (give.burst) out.push("+" + give.burst + " Soul");
    if (give.boost) out.push(boostText(give.boost) + (give.boost.recoil ? ", " + percent(give.boost.recoil) + " recoil" : "")); if (give.open) out.push(boostText(give.open));
    if (give.foe?.condition) out.push("attacker gets " + give.foe.condition); if (give.foe?.aura) out.push("target loses " + give.foe.aura + " Aura");
    const scope = which(rule.for || rule.against);
    lines.push(EVENT[rule.event] + (scope ? " (" + scope + ")" : "") + (rule.when ? " " + whenText(rule.when) : "") + ": " + out.join(", ") + (rule.once ? ", once per duel" : rule.every ? ", at most every " + rule.every + "s" : ""));
  }
  return lines;
}
