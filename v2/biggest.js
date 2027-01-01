// What a Soul Burst and an awakening do, in words, for the move lists (practice, the Codex,
// your own Monari). A Soul Burst's words are read from the burst itself, so they stay true.
import { monari } from "./data.js";
import { stageSkin, stagesOf, stageLabel } from "./stages.js";
import { burstFor } from "./bursts.js";
import { awakeningFor } from "./awaken.js";
import { ROCK } from "./awaken.js";
const MANY = ["", "one", "two", "three", "four", "five", "six", "seven", "eight"], count = n => MANY[n] || String(n), up = s => s.charAt(0).toUpperCase() + s.slice(1);
const END = {
  peak: "a mountain comes up right under the opponent", pillar: "a pillar of fire goes all the way up to the clouds", geyser: "the sea comes up through the floor", bolt: "the whole sky strikes the same spot", tornado: "a tornado takes the rest",
  ice: "a mountain of ice grows under the opponent", crystal: "crystals open like a fan under the opponent", beam: "a beam of light comes straight down", claws: "hands of shadow close on the opponent", hole: "a black hole pulls everything in",
  bloom: "a flower as big as a house opens", blades: "a ring of swords falls out of the sky", shock: "one dome of pure Aura goes off", slash: "three cuts go through everything", petals: "a storm of petals takes the rest", leafstorm: "a storm of leaves takes the rest",
  vines: "vines full of thorns whip at everything", crater: "the landing leaves a crater", tsunami: "a wave as high as the arena rolls in", typhoon: "a typhoon takes the rest", storm: "a thunderstorm opens over the opponent", thunderaxe: "an axe made of thunder comes down",
  eclipse: "the sun goes black and falls on the opponent", furnace: "pillars of fire come up, one after another", hellfire: "hell opens, and all the fire in it is black",
};
const SHOT = { breath: "breath", beam: "beam", wave: "wave", slash: "flying cut" };
export function burstWords(skin, id = skin) {
  const plan = burstFor(skin), own = monari[id].burst || {};
  if (skin === "uvee") return "Uvee blooms into its cosmic form for 8 seconds: everything it does is stronger, and then it changes back.";
  if (!plan) { const n = own.contacts?.length || own.shots?.length || 1, el = own.element ? own.element + " " : ""; return own.kind === "projectile" ? up(count(n)) + " huge " + el + (n > 1 ? "blasts" : "blast") + " in a row." : own.kind === "area" ? "One huge burst of " + (own.element || "Aura") + ", right where the opponent is standing." : n > 1 ? "A rush of " + count(n) + " hits, with everything it has." : "One hit, with everything it has."; }
  const el = plan.element || own.element || monari[id].profile.elements[0], shots = plan.kind === "projectile" ? plan.shots.length : plan.finale.filter(f => f.type === "shot").length, word = SHOT[plan.shotMotion] || "blast", parts = [];
  if (plan.kind === "melee") parts.push(count(plan.contacts.length) + (plan.contacts.length > 1 ? " hits" : " hit") + " up close");
  if (shots) parts.push((shots > 1 ? count(shots) : "one") + " " + el + " " + word + (shots > 1 ? "s" : ""));
  const end = plan.look ? END[plan.look] : ""; return up(parts.join(", then ")) + (end ? parts.length ? ". At the end, " + end : up(end) : "") + ".";
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const card = (sign, glyph, name, note, text) => '<section class="ability-card big-move"><header><i>' + glyph(sign) + '</i><h3>' + esc(name) + '</h3><small>' + esc(note) + '</small></header><p>' + esc(text) + '</p></section>';
// `stages`: which bodies to describe; the young one and every grown one it can already be.
export function biggestMoves(id, stages, glyph) {
  const m = monari[id], grown = stagesOf(id).filter(s => s.art && !s.form), out = [];
  for (const n of stages) { const skin = stageSkin(id, n), wake = awakeningFor(skin); if (n > 1 && !stagesOf(id).some(s => s.stage === n && s.art)) continue;
    out.push(card("exp", glyph, m.moves[3], "Soul Burst" + (grown.length && stages.length > 1 ? " · " + stageLabel(id, n) : ""), burstWords(skin, id) + (out.length ? "" : " Ready when the Soul meter is full.")));
    if (wake) out.push(card("level", glyph, wake.name, "Awakening · " + wake.hint, wake.summary + (wake.rocks ? " " + up(count(wake.rocks)) + " rocks, so at first it takes " + Math.round(wake.rocks * ROCK.guard * 100) + "% less damage. It also moves " + Math.round((wake.boost.speed - 1) * 100) + "% faster." : "") + " Once in a duel, with the Awaken button where others have Ascend."));
  }
  return out.join("");
}
