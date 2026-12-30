// Stages, Ascension and the Soul Anchor.
//
//   Evolution    growing up. Reaching a level opens the next stage for good.
//   Ascension    stepping up to a higher open stage in the middle of a duel.
//                It burns Sync for as long as it lasts; fighting well feeds it.
//   Reversion    stepping back. When the Sync runs out it happens by
//                itself and leaves the Monari exhausted.
//   Soul Anchor  the stage a bonded Monari rests in, starts in and returns to.
//                Its bonder chooses it, and can choose again (Reanchor).
//
// A higher stage is stronger and also bigger, slower and hungrier. The numbers
// here are First Rift balance; names come from the creator's evolution sheets
// (data/monari-intake). `art: false` means the stage is known but has no battle
// drawings yet: it is listed, and it cannot be entered.
import { fromLines } from "./new-lines.js";
import { STAGE_WORDS } from "./words.js";
export const STAGE_LEVEL = Object.freeze({ 2: 20, 3: 40 });
const LINES = {
  miko: [["mirox", "Mirox", true, "Tall, calm and exact. The same kung fu with twice the reach."]],
  lavyke: [["volkrax", "Volkrax", true, "A lean young drake in cooling rock. His temper is a weather event."], ["volkarax", "Volkarax", true, "The volcano finally stood up. Slow, enormous and proud."]],
  pufflet: [["galefang", "Galefang", true, "All legs and no patience. The streamer on its back steers the wind."], ["tempestik", "Tempestik", true, "The storm with a face. It never seems to hurry and always arrives first."]],
  duskhare: [["noxvane", "Noxvane", true, "He stopped hiding in the dark and started wearing it."]],
  sparail: [["voltrike", "Voltrike", true, "Built like a railgun with legs. It is already past you."], ["railshrike", "Railshrike", true, "Every feather is a blade. It leaves thunder where it was standing."]], budzap: [["stormpetal", "Stormpetal", true, "The bud finally opened. It only blooms when the sky turns black."]],
  bloomfawn: [["bloomhart", "Bloomhart", true, "Spring in the shape of a deer. The antlers are for healing. Mostly."]], pangnor: [["aegarthund", "Aegarthund", true, "A fortress with two thunder towers. Nobody has found the door."]], chipcub: [["riftsnout", "Riftsnout", true, "It digs faster than most things run, and it steers with its tusks."], ["riftusk", "Riftusk", true, "The ground opens where it walks. It considers that polite."]],
  glintcub: [["gleamfang", "Gleamfang", true, "Sunlight with a heartbeat. You see the flash first and the claws second."]], nimbli: [["veilumi", "Veilumi", true, "It guides lost souls with a gentle light. It is less gentle with whoever lost them."]], zapolotl: [["reefflash", "Reefflash", true, "It outgrew its legs and never looked back. The storm swims behind it."]], lambeau: [["rambuoy", "Rambuoy", true, "The lamb stood up, found his fists and liked them."], ["tidaltor", "Tidaltor", true, "High tide with horns. He asks you once to move."]],
  ...fromLines(line => line.stages.map(([id, name, summary]) => [id, name, true, summary])),
};
export const STAGES = Object.freeze(Object.fromEntries(Object.entries(LINES).map(([base, forms]) =>
  [base, forms.map(([id, name, art, summary = ""], n) => ({ id, name, art, summary: STAGE_WORDS[name] || summary, base, stage: n + 2, level: STAGE_LEVEL[n + 2] }))])));
export const STAGE_BASE = Object.freeze(Object.fromEntries(Object.values(STAGES).flat().filter(s => s.art).map(s => [s.id, s.base])));
export const stagesOf = id => STAGES[id] || [];
const playable = id => { let n = 1; for (const s of stagesOf(id)) { if (!s.art) break; n = s.stage; } return n; };
// The highest stage a partner of this level can enter.
export const openStage = (id, level) => Math.min(playable(id), level >= STAGE_LEVEL[3] ? 3 : level >= STAGE_LEVEL[2] ? 2 : 1);
export const highestStage = playable;
export const anchorStage = (id, level, chosen) => Math.max(1, Math.min(openStage(id, level), Math.floor(Number(chosen)) || 1));
export const stageOf = (id, stage) => stagesOf(id).find(s => s.stage === stage) || null;
export const stageSkin = (id, stage) => stage > 1 && stageOf(id, stage)?.art ? stageOf(id, stage).id : id;
export const stageName = (monari, id, stage) => stageOf(id, stage)?.name || monari[id].name;

export const STAGE_RULES = Object.freeze({
  1: { power: 1, guard: 1, regen: 1, speed: 1, body: 1 },
  2: { power: 1.12, guard: .94, regen: .74, speed: .96, body: 1.12 },
  3: { power: 1.25, guard: .88, regen: .52, speed: .92, body: 1.24 },
});
export const ASCENSION = Object.freeze({
  cost: 12, minSync: 50,         // to step up one stage
  surge: 1.18,                   // fresh power, per stage above the anchor
  // Sync is the clock: it drains every second, per stage above the anchor, and
  // every clean hit, guard and dodge wins some back. Aura returns at a trickle.
  syncDrain: 1.9, auraTrickle: .45,
  breakSync: 28,                 // Soul Sync too thin to hold the form
  cooldown: 6, exhaustion: 3, exhaustedPower: .88,
  compression: 1.12,             // a grown Monari resting small recovers Aura faster
});
export const stageRule = actor => STAGE_RULES[actor.stage] || STAGE_RULES[1];
export const stepsAbove = actor => Math.max(0, (actor.stage || 1) - (actor.anchor || 1));
export function whyNotAscend(actor) {
  if (actor.stage >= actor.topStage) return "This is its highest open stage";
  if (actor.exhausted > 0) return "Exhausted";
  if (actor.stageLock > 0) return "Ready in " + Math.ceil(actor.stageLock) + "s";
  const free = actor.stage < actor.anchor;
  if (!free && actor.aura < ASCENSION.cost) return "Needs " + ASCENSION.cost + " Aura";
  if (!free && actor.rhythm < ASCENSION.minSync) return "Needs " + ASCENSION.minSync + " Sync";
  return "";
}
export const stagePower = actor => stageRule(actor).power * ASCENSION.surge ** stepsAbove(actor) * (actor.exhausted > 0 ? ASCENSION.exhaustedPower : 1);
// Aura recovery per second is multiplied by this.
export function stageRegen(actor) {
  if (actor.exhausted > 0) return 0;
  if (stepsAbove(actor)) return stageRule(actor).regen * ASCENSION.auraTrickle;
  return stageRule(actor).regen * (actor.stage === 1 && actor.topStage > 1 ? ASCENSION.compression : 1);
}
