// Who somebody is in the world of Bonders (the creator's idea, Dec 31).
//
// The ladder belongs to the government. Everybody it employs climbs the same one, and how
// far they are says how strong they are. The top step has five seats and all five are taken.
// People who don't play by those rules have a status of their own instead: contractors are
// hired one job at a time, and a freelancer answers to nobody.
// `tier` 0 to 5 is what the little marks on the badge count; people outside the ladder have none.
import { storyOf } from "./story/engine.js";
import { BONDERS } from "./bonders.js";
export const LADDER = Object.freeze([
  { name: "Rookie", from: 1, about: "Where everybody starts.", tone: "#9fb0c8" },
  { name: "Field Bonder", from: 8, about: "Trusted to go out and meet Monari in the wild.", tone: "#6fd28a" },
  { name: "Ranger", from: 12, about: "Watches over the wild places and keeps the paths safe.", tone: "#5fb8ff" },
  { name: "Vanguard", from: 25, about: "First one there when something goes wrong.", tone: "#b78bff" },
  { name: "Guardian", from: 40, about: "Chosen to protect people, and the secret places nobody talks about.", tone: "#ff9c4a" },
  { name: "Pillar", from: Infinity, about: "The five strongest Bonders there are. Every seat is taken.", tone: "#ffd45e" },
]);
const OUTSIDE = { contractor: ["Contractor", "#c9b27a"], state: ["Government Contractor", "#8fb7e8"], freelancer: ["Freelancer", "#ff6fa8"], none: ["Unregistered", "#a9a4c4"], order: ["Obelisk Order", "#a48cff"] };
// By their art folder, like PEOPLE in records.js. `is` says what they are, `title` is their own.
const WHO = Object.freeze({
  warren_ellis: { title: "Head of the Field Station" }, lea: { title: "Rift Researcher" },
  marina: { title: "Pillar of Water", tier: 5 }, cade: { title: "Pillar of Fire", tier: 5 }, zyren: { title: "Pillar of Thunder", tier: 5 }, taren: { title: "Pillar of Terrain", tier: 5 }, vaela: { title: "Pillar of Wind", tier: 5 },
  dwayne: { title: "The Silent Inferno", is: "freelancer" }, blackhawk: { title: "King of the Skies", is: "state" }, damon: { is: "contractor" },
  erix: { is: "none" }, nibbleguy: { is: "none" }, rayne: { is: "none" }, moon: { is: "none" }, lucian: { is: "order" }, vaelor: { is: "order" }, marcel: { is: "contractor" }, obelisk_grunt: { is: "order" },
});
const stepAt = level => LADDER.reduce((n, s, i) => level >= s.from ? i : n, 0);
// The strength of the team somebody brings decides their step, so people climb as they train.
export function standingOf(key, level = 1) {
  const who = WHO[key] || {}, out = OUTSIDE[who.is], tier = who.tier ?? (out || key === "warren_ellis" ? null : stepAt(level));
  return { title: who.title || "", status: tier === 5 || key === "warren_ellis" ? "" : out ? out[0] : LADDER[tier].name, tone: out ? out[1] : LADDER[tier ?? 5].tone, tier };
}
// The player climbs with the seals. A Pillar's seat isn't free, and won't be in this game.
export const STEPS = Object.freeze([null, { seals: 0, level: 1 }, { seals: 1, level: 10 }, { seals: 3, level: 25 }, { seals: 5, level: 40 }]);
export const climbed = save => ({ seals: storyOf(save).seals.length, level: Math.max(1, ...Object.values(save.partners || {}).map(p => p?.level || 1)) });
export function playerRank(save) {
  const { seals, level } = climbed(save);
  let tier = 1; while (STEPS[tier + 1] && seals >= STEPS[tier + 1].seals && level >= STEPS[tier + 1].level) tier++;
  const next = STEPS[tier + 1], need = next ? [seals < next.seals ? next.seals + (next.seals === 1 ? " Pillar seal" : " Pillar seals") : "", level < next.level ? "a partner at Lv. " + next.level : ""].filter(Boolean).join(" and ") : "";
  return { tier, ...LADDER[tier], next: next ? LADDER[tier + 1].name : "", need };
}
// ── Badges ──
const marks = tier => tier === null || tier === undefined ? "" : '<i aria-hidden="true">' + (tier === 5 ? "<b></b>" : "<u></u>".repeat(Math.max(1, tier))) + "</i>";
export const rankBadge = ({ name, tone, tier }) => '<span class="rank' + (tier === 5 ? " is-pillar" : "") + '" style="--rank:' + tone + '">' + marks(tier) + name + "</span>";
export function standingRow(key, level) {
  const s = standingOf(key, level); if (!s.title && !s.status) return "";
  return '<span class="standing">' + (s.title ? s.tier === 5 ? rankBadge({ name: s.title, tone: s.tone, tier: 5 }) : '<em style="--rank:' + s.tone + '">' + s.title + "</em>" : "") + (s.status ? rankBadge({ name: s.status, tone: s.tone, tier: s.tier }) : "") + "</span>";
}
// How strong somebody is when the story meets them, and the one line on their name plate.
export const levelOf = key => key === "renzo" ? 12 : Object.values(BONDERS).find(b => b.sprite === key)?.level || 1;
export const plateOf = key => { if (!key) return ""; const s = standingOf(key, levelOf(key)); return s.title || s.status; };
