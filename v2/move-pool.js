// One catalogue of every attack in the game: what it is, what it does, and
// which Monari can learn it. Built from the live move data, so it can never
// drift from what battles actually use. Read-only; it changes no balance.
import { monari } from "./data.js";
import { moveLibrary, defaultLoadout } from "./loadouts.js";
import { UNIVERSAL_MOVES, MOVE_ELEMENTS, effectDescription } from "./move-library.js";
import { moveProfile } from "./combat-rules.js";
import { MOVE_TYPES, moveType, slotType, deliveryOf } from "./move-type.js";
import { moveClassification } from "./move-badge.js";
import { SHARED_MOVES } from "../src/data/codex/sharedBattleCatalog.ts";

export const POOL_SOURCES = ["Basic", "Charged", "Native", "Signature", "Mastery", "Shared library", "Codex catalog", "Soul Burst"];
export const POOL_CATEGORIES = ["Physical", "Special", "Status"];
const BASIC_POWER = { strike: 11, heavy: 19, signature: 35 };
const elementName = value => MOVE_ELEMENTS.find(e => e.toLowerCase() === String(value || "").toLowerCase()) || "Neutral";
const hitCount = move => (move.shots || move.contacts)?.length || move.palms || 1;
const describeKind = move => ({ melee: "Contact", projectile: "Projectile", area: "Ground area", defense: "Guard", support: "Support" })[move.kind] || "Contact";

function entry(id, move, extra) {
  const { element, category } = moveClassification(move);
  return { id, name: move.name, element, category, kind: describeKind(move), power: move.power ?? 0, cost: move.cost ?? move.auraCost ?? 0,
    cooldown: move.cooldown ?? 0, level: move.level ?? 1, accuracy: move.accuracy ?? 1, hits: hitCount(move), duration: move.duration ?? null,
    effect: effectDescription(move), summary: move.summary || move.choreography || "", motion: move.motion || "", clip: move.animationClip || move.clip || "",
    requires: move.compatibility?.requires?.map(group => group.join(" or ")).join(" + ") || "", available: move.available !== false,
    range: "", delivery: "", reach: 0, armor: 0, learners: [], ...extra };
}
function addLearner(pool, key, build, learner, id, move, clip) {
  if (!pool.has(key)) pool.set(key, build());
  const item = pool.get(key);
  if (learner) item.learners.push(learner);
  if (id && !item.range) {
    const profile = moveProfile(id, clip, move);
    const slot = { basic: "strike", charged: "heavy", burst: "signature" }[String(item.id).split(":")[0]];
    const type = move ? moveType(monari[id], move) : slotType(monari[id], slot);
    Object.assign(item, { range: profile.range, type, delivery: MOVE_TYPES[type].label, reach: profile.reach, armor: profile.armor, weight: profile.weight });
  }
  return item;
}

export function buildMovePool() {
  const pool = new Map();
  for (const [id, m] of Object.entries(monari)) {
    const element = elementName(m.profile?.elements?.[0] ?? m.element), who = level => ({ id, name: m.name, level, equipped: true });
    const basic = { ...m.basic, element: elementName(m.basic.element || element), power: BASIC_POWER.strike + (id === "droplet" ? 3 : 0), cost: 0, cooldown: 0, level: 1, clip: "strike" };
    addLearner(pool, "basic:" + id, () => entry("basic:" + id, basic, { source: "Basic", category: basic.category || "Physical", clip: "basic", owner: id }), who(1), id, null, "strike");
    const charged = { ...m.charged, name: m.moves[1], element, power: BASIC_POWER.heavy + (id === "droplet" ? 3 : 0), cost: 0, cooldown: 0, level: 1, clip: "heavy", kind: "melee",
      summary: "Hold and release the basic button. A slower, heavier version of the basic attack." };
    addLearner(pool, "charged:" + id, () => entry("charged:" + id, charged, { source: "Charged", owner: id }), who(1), id, null, "heavy");
    const burst = { ...m.burst, name: m.moves[3], element: elementName(m.burst?.element || element), power: BASIC_POWER.signature, cost: 0, cooldown: 0, level: 1, clip: "signature",
      summary: "Soul Burst. Available when the Sync meter reaches 100, then the meter resets." };
    addLearner(pool, "burst:" + id, () => entry("burst:" + id, burst, { source: "Soul Burst", category: m.burstCategory, owner: id }), who(1), id, null, "signature");
    const natives = new Set(m.techniques.map(t => t.id)), equipped = new Set(defaultLoadout(id));
    for (const move of moveLibrary(id)) {
      const source = move.shared ? "Shared library" : natives.has(move.id) ? "Native" : move.mastery ? "Mastery" : move.compatibility ? "Codex catalog" : "Signature";
      addLearner(pool, move.id, () => entry(move.id, move, { source, owner: source === "Shared library" || source === "Codex catalog" ? null : id }),
        { id, name: m.name, level: move.level, cost: move.cost, equipped: equipped.has(move.id) }, id, move, move.clip);
    }
  }
  // Library and Codex moves that no current species qualifies for still exist.
  for (const move of UNIVERSAL_MOVES) addLearner(pool, move.id, () => entry(move.id, move, { source: "Shared library", owner: null, range: move.profile?.range || (move.kind === "projectile" ? "Long" : "Close"),
    type: deliveryOf(move.kind, { travel: .55, reach: .145, ...move.profile }), delivery: MOVE_TYPES[deliveryOf(move.kind, { travel: .55, reach: .145, ...move.profile })].label }));
  for (const move of SHARED_MOVES) addLearner(pool, move.id, () => entry(move.id, { ...move, available: false }, { source: "Codex catalog", owner: null, range: "—" }));
  return [...pool.values()].map(item => ({ ...item, learners: item.learners.sort((a, b) => a.name.localeCompare(b.name)) }));
}

const SORTS = {
  element: (a, b) => MOVE_ELEMENTS.indexOf(a.element) - MOVE_ELEMENTS.indexOf(b.element) || a.level - b.level || a.name.localeCompare(b.name),
  name: (a, b) => a.name.localeCompare(b.name),
  power: (a, b) => b.power - a.power || a.name.localeCompare(b.name),
  cost: (a, b) => a.cost - b.cost || a.name.localeCompare(b.name),
  cooldown: (a, b) => a.cooldown - b.cooldown || a.name.localeCompare(b.name),
  level: (a, b) => a.level - b.level || a.name.localeCompare(b.name),
};
export const POOL_SORTS = Object.keys(SORTS);
export function filterMovePool(pool, { element = "", category = "", source = "", learner = "", query = "", playable = false, sort = "element" } = {}) {
  const text = query.trim().toLowerCase();
  return pool.filter(m => (!element || m.element === element) && (!category || m.category === category) && (!source || m.source === source) &&
    (!learner || m.learners.some(l => l.id === learner)) && (!playable || (m.available && m.learners.length > 0)) &&
    (!text || [m.name, m.effect, m.summary, m.kind, ...m.learners.map(l => l.name)].join(" ").toLowerCase().includes(text)))
    .sort(SORTS[sort] || SORTS.element);
}
