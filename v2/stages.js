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
import { times } from "./exact.js";
import { NEW_LINES, fromLines } from "./new-lines.js";
import { STAGE_WORDS } from "./words.js";
export const STAGE_LEVEL = Object.freeze({ 2: 20, 3: 40 });
const LINES = {
  miko: [["mirox", "Mirox", true, "Tall, calm and exact. The same kung fu with twice the reach."]],
  lavyke: [["volkrax", "Volkrax", true, "A lean young drake in cooling rock. His temper is a weather event.", { elements: ["Fire", "Stone"] }], ["volkarax", "Volkarax", true, "The volcano finally stood up. Slow, enormous and proud.", { elements: ["Fire", "Stone"] }]],
  pufflet: [["galefang", "Galefang", true, "All legs and no patience. The streamer on its back steers the wind."], ["tempestik", "Tempestik", true, "The storm with a face. It never seems to hurry and always arrives first."]],
  duskhare: [["noxvane", "Noxvane", true, "He stopped hiding in the dark and started wearing it."]],
  sparail: [["voltrike", "Voltrike", true, "Built like a railgun with legs. It is already past you."], ["railshrike", "Railshrike", true, "Every feather is a blade. It leaves thunder where it was standing."]], budzap: [["stormpetal", "Stormpetal", true, "The bud finally opened. It only blooms when the sky turns black."]],
  bloomfawn: [["bloomhart", "Bloomhart", true, "Spring in the shape of a deer. The antlers are for healing. Mostly."]], pangnor: [["aegarthund", "Aegarthund", true, "A fortress with two thunder towers. Nobody has found the door."]], chipcub: [["riftusk", "Riftusk", true, "The ground opens where it walks. It considers that polite."]],
  glintcub: [["gleamfang", "Gleamfang", true, "Sunlight with a heartbeat. You see the flash first and the claws second."]], nimbli: [["veilumi", "Veilumi", true, "It guides lost souls with a gentle light. It is less gentle with whoever lost them."]], zapolotl: [["reefflash", "Reefflash", true, "It outgrew its legs and never looked back. The storm swims behind it."]], lambeau: [["rambuoy", "Rambuoy", true, "The lamb stood up, found his fists and liked them."], ["tidaltor", "Tidaltor", true, "High tide with horns. He asks you once to move."]],
  droplet: [["frostrend", "Frostrend", true, "He got taller, and so did his punches. Ice grows on his fists when he’s excited.", { elements: ["Water", "Ice"] }], ["glaciarion", "Glaciarion", true, "A calm giant of the snow. He only gets angry once, and once is enough.", { elements: ["Water", "Ice"] }]],
  flarepaw: [["pyrotorch", "Pyrotorch", true, "His palms burn all the time now. He has stopped shaking hands."], ["inferlore", "Inferlore", true, "A grandmaster of fire. Every strike is slow to start and impossible to stop."]],
  sproutodon: [["thornadon", "Thornadon", true, "The little sprout became a whole bush. He still says sorry after every hit."], ["sylvatitan", "Sylvatitan", true, "A walking forest. Birds build nests on him, and he lets them."]],
  umbrelette: [["umbrevane", "Umbrevane", true, "The shadows used to follow Umbrelet. Now they listen."], ["umbralord", "Umbralord", true, "Strong enough to scare anyone, and still Amari’s best friend."]],
  voltkit: [["lynxor", "Lynxor", true, "It hunts storms for fun. So far the storms are losing."], ["voltlynx", "Voltlynx", true, "The thunder isn’t behind it. The thunder is what it’s wearing."]],
  uvee: [["astriven", "Astriven", true, "It grew up between the stars, and it still comes when Erix calls."]],
  ...fromLines(line => line.stages.map(([id, name, summary, , extra]) => [id, name, true, summary, extra])),
};
export const STAGES = Object.freeze(Object.fromEntries(Object.entries(LINES).map(([base, forms]) =>
  [base, forms.map(([id, name, art, summary = "", extra = {}], n) => ({ id, name, art, summary: STAGE_WORDS[id] || STAGE_WORDS[name] || summary, base, stage: n + 2, level: STAGE_LEVEL[n + 2], ...extra }))])));
// Bodies that only an awakening shows (awaken.js): drawings of a line, but never a stage of it.
const AWAKE_SKINS = [["astriven-divine", "uvee"]];
export const STAGE_BASE = Object.freeze(Object.fromEntries([...Object.values(STAGES).flat().filter(s => s.art).map(s => [s.id, s.base]), ...AWAKE_SKINS]));
export const stagesOf = id => STAGES[id] || [];
const playable = (id, level = Infinity) => { let n = 1; for (const s of stagesOf(id)) { if (!s.art || level < s.level) break; n = s.stage; } return n; };
// The highest stage a partner of this level can enter.
export const openStage = (id, level) => playable(id, level);
export const highestStage = id => playable(id);
export const anchorStage = (id, level, chosen) => Math.max(1, Math.min(openStage(id, level), Math.floor(Number(chosen)) || 1));
export const stageOf = (id, stage) => stagesOf(id).find(s => s.stage === stage) || null;
// Some lines gain an element as they grow: Lavyke is Fire, Volkrax is Fire and Stone.
export const elementsAt = (monari, id, stage = 1) => { for (let n = stage; n > 1; n--) { const own = stageOf(id, n)?.elements; if (own) return own; } return monari[id].profile.elements; };
// The same Monari with the elements of one stage, for anything that reads `profile.elements`.
export const asStage = (monari, id, stage = 1) => { const m = monari[id], elements = elementsAt(monari, id, stage); return elements === m.profile.elements ? m : { ...m, elements, profile: { ...m.profile, elements } }; };
// Some moves need a grown body: blades that only a standing one can swing, wings that only
// the last stage has. They can sit in a slot from the start and wait there.
export const needsStage = (actor, technique) => (technique?.needs || 1) > (actor.stage || 1);
export const stageSkin = (id, stage) => stage > 1 && stageOf(id, stage)?.art ? stageOf(id, stage).id : id;
export const stageName = (monari, id, stage) => stageOf(id, stage)?.name || monari[id].name;

export const STAGE_RULES = Object.freeze({
  1: { power: 1, guard: 1, regen: 1, speed: 1, body: 1 },
  2: { power: 1.12, guard: .94, regen: .74, speed: .96, body: 1.12 },
  3: { power: 1.25, guard: .88, regen: .52, speed: .92, body: 1.24 },
});
// A few Monari have battle forms: the same body fighting another way. Changing between
// forms is a Form Shift. It costs nothing and drains nothing, so `form` steps don't count
// as steps up. A form brings its own rule, and any stage can lean its line's stats another way.
export const ruleFor = (id, stage) => stageOf(id, stage)?.rule || STAGE_RULES[stage] || STAGE_RULES[1];
export const isForm = (id, stage) => Boolean(stageOf(id, stage)?.form);
export const formName = (id, stage) => stage > 1 ? stageOf(id, stage)?.short || "" : NEW_LINES[id]?.short || "";
export const stageLabel = (id, stage) => formName(id, stage) || "Stage " + stage;
export const statsAt = (id, stage, base) => { const lean = stageOf(id, stage)?.stats || (isForm(id, stage) ? stageOf(id, stage - 1)?.stats : null); return lean ? Object.fromEntries(Object.entries(base).map(([k, v]) => [k, lean[k] ? Math.round(v * lean[k]) : v])) : { ...base }; };
export const ASCENSION = Object.freeze({
  minSync: 50,                   // to step up one stage; it costs no Aura
  surge: 1.18,                   // fresh power, per stage above the anchor
  // Sync is the clock: it drains every second, per stage above the anchor, and
  // every clean hit, guard and dodge wins some back. Aura keeps coming back as fast as in
  // the stage the partner started in, so whoever climbs can use the moves up there (creator, Jan 2).
  syncDrain: 1.9,
  breakSync: 28,                 // Soul Sync too thin to hold the form
  cooldown: 6, exhaustion: 3, exhaustedPower: .88,
  compression: 1.12,             // a grown Monari resting small recovers Aura faster
});
export const stageRule = actor => ruleFor(actor.id, actor.stage);
export const stepsAbove = actor => { let n = 0; for (let s = (actor.anchor || 1) + 1; s <= (actor.stage || 1); s++) if (!isForm(actor.id, s)) n++; return n; };
export function whyNotAscend(actor) {
  if (actor.stage >= actor.topStage) return "This is its highest open stage";
  if (actor.exhausted > 0) return "Exhausted";
  if (actor.stageLock > 0) return "Ready in " + Math.ceil(actor.stageLock) + "s";
  const free = actor.stage < actor.anchor || isForm(actor.id, actor.stage + 1);
  if (!free && actor.rhythm < ASCENSION.minSync) return "Needs " + ASCENSION.minSync + " Sync";
  return "";
}
export const stagePower = actor => stageRule(actor).power * times(ASCENSION.surge, stepsAbove(actor)) * (actor.exhausted > 0 ? ASCENSION.exhaustedPower : 1);
// Aura recovery per second is multiplied by this.
export function stageRegen(actor) {
  if (actor.exhausted > 0) return 0;
  const stage = stepsAbove(actor) ? actor.anchor || 1 : actor.stage;
  return ruleFor(actor.id, stage).regen * (stage === 1 && actor.topStage > 1 ? ASCENSION.compression : 1);
}
