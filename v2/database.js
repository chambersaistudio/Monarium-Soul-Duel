// One readable record of the whole game: every Monari, every move, every
// ability, every stage. It is computed from the same data the battles use, so
// it cannot fall out of date. The Studio page /admin/database shows it, and
// `npm run codex:database` writes it to docs/database for people and agents.
import { monari, ids } from "./data.js";
import { moveLibrary, defaultLoadout } from "./loadouts.js";
import { buildMovePool } from "./move-pool.js";
import { abilitiesOf, effectLines, unlockText } from "./abilities.js";
import { elementsAt, ASCENSION, STAGE_RULES, stagesOf } from "./stages.js";
import { CONDITION_RULES } from "./move-library.js";
import { WEATHER } from "./weather.js";
import { MOVE_TYPES, slotType } from "./move-type.js";

export function buildDatabase() {
  const moves = buildMovePool().map(m => ({ id: m.id, name: m.name, element: m.element, category: m.category, delivery: m.delivery || m.kind, power: m.power, aura: m.cost, cooldown: m.cooldown, hits: m.hits,
    effect: m.effect, description: m.summary, source: m.source, playable: m.available, learnedBy: m.learners.map(l => ({ id: l.id, name: l.name, level: l.level })) }));
  const byId = Object.fromEntries(moves.map(m => [m.id, m])), owners = new Map();
  const roster = ids.map(id => {
    const m = monari[id], abilities = abilitiesOf(monari, id);
    for (const a of abilities) { if (!owners.has(a.id)) owners.set(a.id, { id: a.id, name: a.name, description: a.description, rules: effectLines(a), usedBy: [] }); owners.get(a.id).usedBy.push({ id, name: m.name, unlock: unlockText(a) }); }
    const kit = defaultLoadout(id);
    return { id, name: m.name, elements: m.profile.elements, taxonomy: m.profile.taxonomies, role: m.className, fights: m.archetype, stats: Object.fromEntries(["hp", "attack", "defense", "specialAttack", "specialDefense", "speed", "aura"].map(k => [k, m.stats[k]])),
      abilities: abilities.map(a => ({ id: a.id, name: a.name, unlock: unlockText(a) })),
      stages: stagesOf(id).map(s => ({ id: s.id, name: s.name, stage: s.stage, level: s.level, playable: s.art, elements: elementsAt(monari, id, s.stage) })),
      always: [["Basic", "strike", "basic"], ["Charged", "heavy", "charged"], ["Soul Burst", "signature", "burst"]].map(([kind, slot, key]) => ({ kind, id: key + ":" + id, name: byId[key + ":" + id].name, delivery: MOVE_TYPES[slotType(m, slot)].label })),
      learnset: moveLibrary(id).filter(t => t.available).map(t => ({ level: t.level, id: t.id, name: t.name, start: kit.includes(t.id) })) };
  });
  return { monari: roster, moves, abilities: [...owners.values()].sort((a, b) => a.name.localeCompare(b.name)),
    rules: { stages: STAGE_RULES, ascension: ASCENSION, conditions: CONDITION_RULES, weather: Object.fromEntries(Object.entries(WEATHER).map(([k, w]) => [k, { name: w.name, seconds: w.time, effect: w.text }])) } };
}

const table = (head, rows) => ["| " + head.join(" | ") + " |", "|" + head.map(() => "---").join("|") + "|", ...rows.map(r => "| " + r.map(c => String(c ?? "").replaceAll("|", "/").replaceAll("\n", " ")).join(" | ") + " |")].join("\n");
const low = text => text[0].toLowerCase() + text.slice(1);
const NOTE = "\n\n> Written by `npm run codex:database` from the live game data. Do not edit by hand.\n";
export function databaseFiles(db = buildDatabase()) {
  const move = Object.fromEntries(db.moves.map(m => [m.id, m]));
  const line = m => [m.element, m.category, m.delivery, m.power || "—", m.aura || "—", m.cooldown ? m.cooldown + "s" : "—", m.effect];
  const monariPage = "# Monari" + NOTE + "\n" + db.monari.map(m => "## " + m.name + "\n\n`" + m.id + "` · " + m.elements.join(" / ") + " · " + m.role + " · " + m.fights + " · " + m.taxonomy.join(" / ") + "\n\n" +
    table(["HP", "Attack", "Defense", "Sp. Attack", "Sp. Defense", "Speed", "Aura"], [Object.values(m.stats)]) + "\n\n**Abilities:** " + m.abilities.map(a => a.name + " (" + low(a.unlock) + ")").join(", ") +
    (m.stages.length ? "\n\n**Stages:** " + [m.name, ...m.stages.map(s => s.name + " (Lv. " + s.level + (s.elements.join() === m.elements.join() ? "" : ", " + s.elements.join(" / ")) + (s.playable ? "" : ", art to come") + ")")].join(" → ") : "") +
    "\n\n**Always has:** " + m.always.map(a => a.kind + ": " + a.name + " (" + a.delivery + ")").join(" · ") + "\n\n" +
    table(["Lv.", "Move", "Element", "Kind", "Delivery", "Power", "Aura", "Cooldown", "Effect"], m.learnset.map(l => [l.level, l.name + (l.start ? " ★" : ""), ...line(move[l.id])]))).join("\n\n") + "\n\n★ part of the starting four.\n";
  const movePage = "# Moves" + NOTE + "\n" + db.moves.length + " entries. Basics, charged attacks and Soul Bursts belong to one Monari each.\n\n" + [...new Set(db.moves.map(m => m.element))].sort().map(e => "## " + e + "\n\n" +
    table(["Move", "Kind", "Delivery", "Power", "Aura", "Cooldown", "Effect", "What happens", "Learned by"], db.moves.filter(m => m.element === e).sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id)).map(m => [m.name + (m.playable ? "" : " (not playable yet)"), ...line(m).slice(1), m.description, m.learnedBy.map(l => l.name + (m.id.includes(":") ? "" : " " + l.level)).join(", ") || "—"]))).join("\n\n") + "\n";
  const abilityPage = "# Abilities" + NOTE + "\nEvery Monari has three and uses one at a time.\n\n" + table(["Ability", "What it does", "Exact rules", "Used by"], db.abilities.map(a => [a.name, a.description, a.rules.join("; ") || "See description", a.usedBy.map(u => u.name + " (" + low(u.unlock) + ")").join(", ")])) + "\n";
  const r = db.rules, pct = n => Math.round(n * 100) + "%";
  const stagePage = "# Stages, conditions and weather" + NOTE + "\n## Stages\n\n" + table(["Monari", "Stage 2", "Stage 3"], db.monari.filter(m => m.stages.length).map(m => [m.name, ...[2, 3].map(n => { const s = m.stages.find(x => x.stage === n); return s ? s.name + " · Lv. " + s.level + (s.playable ? "" : " · art to come") : "—"; })])) +
    "\n\n" + table(["Stage", "Damage dealt", "Damage taken", "Aura recovery", "Run-up speed", "Target size"], Object.entries(r.stages).map(([n, s]) => [n, pct(s.power), pct(s.guard), pct(s.regen), pct(s.speed), pct(s.body)])) +
    "\n\nAscending costs " + r.ascension.cost + " Aura and needs " + r.ascension.minSync + " Sync. Each stage above the Soul Anchor adds " + pct(r.ascension.surge - 1) + " damage, drains " + r.ascension.syncDrain + " Sync a second and cuts Aura recovery to " + pct(r.ascension.auraTrickle) + " of that stage's. Below " + r.ascension.breakSync + " Sync the form breaks: back to the anchor and exhausted for " + r.ascension.exhaustion + " seconds.\n\n## Conditions\n\n" +
    table(["Condition", "Lasts", "Effect"], Object.values(r.conditions).map(c => [c.name, c.duration + "s", c.dps ? pct(c.dps) + " of max HP a second" : c.speed ? "Run-up speed " + pct(c.speed) : "Cannot act"])) + "\n\n## Weather\n\n" + table(["Weather", "Lasts", "Effect"], Object.values(r.weather).map(w => [w.name, w.seconds + "s", w.effect])) + "\n";
  const readme = "# Game database" + NOTE + "\n" + db.monari.length + " Monari, " + db.moves.filter(m => m.playable && m.learnedBy.length).length + " playable moves, " + db.abilities.length + " abilities.\n\n- [Monari](MONARI.md): stats, abilities, stages and the full move list with levels\n- [Moves](MOVES.md): every move, what it does and who learns it\n- [Abilities](ABILITIES.md): every ability with its exact rules\n- [Stages, conditions and weather](STAGES.md)\n- [database.json](database.json): the same data for tools and agents\n\nWhere each part is written: natives `v2/archetypes.js` and species files, mastery moves `v2/mastery-moves.js`, shared moves `v2/move-library.js`, abilities `v2/abilities.js`, stages `v2/stages.js`, learn levels `v2/learnsets.js`.\n";
  return { "README.md": readme, "MONARI.md": monariPage, "MOVES.md": movePage, "ABILITIES.md": abilityPage, "STAGES.md": stagePage, "database.json": JSON.stringify(db, null, 1) + "\n" };
}
