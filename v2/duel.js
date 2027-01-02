import { hurtMate, lineUp } from './teamwork.js';
import {techniqueIdentity} from './technique-identity.js';
import {battleVisualScale,battleGroundY} from './battle-scale.js';
import {practiceSettings,configurePractice,maintainPractice} from './practice.js';
import {initializeConditions,tickConditions,movementScale,wadingScale,applyMoveEffect,cleanse,helpless,helplessFor,healShare,easyToCrit,soreness,wakeUp,caged} from './conditions.js';
import { soulElement } from "./soul-element.js";
import { GRAVITY, makeZones, pressed, tickZones, zoneAt } from "./zones.js";
import { drawZones, drawBelt, drawAsleep } from "./fx/zones.js";
import { ROCK_MOVE, awakeSkin, awakePower, awakeningOf, rockGuard, whyNotAwaken } from "./awaken.js";
import { BURST_HUE, HUES } from "./status-moves.js";
import { CURSE, addCurse, cursesOn, drawCurses, drawPin, isDoll, wokenStage } from "./curse.js";
import { abilitiesOf, activeAbility, wakeAbility, attackBonus, damageTaken, steadyBonus, spendBoosts, tickBoosts, trigger, addBoost, sharp, blooming, costOf, ghostly } from "./abilities.js";
import { glare, dazzle, drawDazed, drawGlare, strayOf } from "./blind.js";
import { drawShell, shellStrength } from "./fx/shell.js";
import { drawLavaRiver, drawLavaSea, soarOf } from "./fx/lava.js";
import { RIM, drawBlaze, drawLock, drawOvercharge, drawSignature } from "./fx/signature.js";
import { ASCENSION, asStage, elementsAt, isForm, statsAt, anchorStage, highestStage, openStage, needsStage, stageName, stagePower, stageLabel, stageRegen, stageRule, stageSkin, stepsAbove, whyNotAscend } from "./stages.js";
import { WEATHER, weatherBoost, drawWeather, chilled } from "./weather.js";
import { drawMorph, MORPH_TIME, MORPH_SWAP } from "./fx/ascend.js";
import { equippedTechniques, opponentLoadout } from "./loadouts.js";
import { ASTRAL_BLOOM } from "./uvee-data.js";
import { statAt, partnerRecord, encounterRecord, levelHealth, startingSync, combatOdds, damageScale, shiftSync, cooldownScale, speedRecovery } from "./progression.js";
import { solid } from "./cinema/shots.js";
import { drawClones } from "./fx/clones.js";
import { drawHellRiver, hellFlow } from "./fx/hellfire.js";
import { ambushView, drawGate, drawSlam, gatesOf } from "./fx/ambush.js";
import { ranOff, stalk } from "./ambush.js";
import { SWAT, nextShadow, swatNow } from "./swat.js";
import { drawTether, drawZap } from "./fx/lunar.js";
import { FLOW, opening, follows, chainOf, chainShare } from "./flow.js";
import { sideRoom, runSlow, flySlow, steadyPlace } from "./arena-space.js";
import { copiesOf, drawGhost } from "./illusions.js";
import { drawCel, MONARI_FRAME, BONDER_FRAME, STROLL_FRAME } from "./cel-format.mjs";
import { POSED } from "./story/walk-on.js";
import { monari } from "./data.js";
import { creature, personPose, personStill, tone, signatureSound } from "./media.js";
import { drawLiveActionFX, drawLiveBackFX, drawLiveImpact, drawLiveProjectile, inkFor, IMPACT_TIME, palmContacts, palmFrame } from "./battle-art.js";
import { drawBackdrop } from "./world-art.js";
import { poseFrame } from "./release-sync.js";
import { barrel, drawCannons } from "./cannons.js";
import { drawOrbBeam, drawOrbGuard, drawOrbs, drawOrbRay, drawOrbShot, orbPlace, rayTip } from "./orbs.js";
import { fire, holdHover, startHover, thinkHover } from "./hover.js";
import { drawStuckWeb } from "./fx/webs.js";
import { basicFor } from "./combos.js";
import { burstFor } from "./bursts.js";
import { drawWheels, wheelsOf } from "./wheels.js";
import { drawGrand, drawSoulStage } from "./fx/bursts.js";
import { muzzleAt, tipOf, mouthOf } from "./muzzle.js";
import { AURA_WINGS, drawAuraWings, drawDarkTwister, wingsOf } from "./fx/wings.js";
import { FLIGHT, SKY, TERRAIN, beatDown, comeDown, drawFlight, drawTerrain, fallenOn, flying, leapable, takeOff, terrainBoost, terrainName, tickFlight, tickSky } from "./support.js";
import { duelItem } from "./items.js";
import { drawCage, drawCageBeam, drawHall, drawSeasonArc, drawSeasonShot } from "./fx/staff.js";
import { seasonOf } from "./seasons.js";
import { follow, needOf, zoomFor } from "./camera.js";
import { drawBladeGale } from "./fx/gale.js";
import { drawTwinAura, drawRiders, drawTwinHit, drawTwinShot } from "./fx/twin.js";
import { actionPose, bodyId, restPose, choreographed, scrapesOf, trackFor, whirling } from "./choreo.js";
import { drawScrape } from "./fx/scrape.js";
import { auraRegen, auraPace, startingAura } from "./aura.js";
import { GATHER, gathering, startGather, stopGather, tickGather, whyNotGather } from "./gather.js";
import { drawGather } from "./fx/gather.js";
import { GUARD, canGuard, drawGuardBar, freshGuard, guardOf, guardWear, lowered, tickGuard } from "./guard.js";
import { length, roll } from "./exact.js";
import { drawPrison } from "./fx/quake.js";
import { lookOf } from "./fx/looks.js";
import { SKILL, keepsGuard, skillFor, think } from "./brain.js";
import { drawBlades, usesBlades } from "./fx/water-blades.js";
import { drawRigFX, rigAfterimage, rigGhost, rigHeld, rigImpactLife } from "./fx/index.js";
import { MOVE_TYPES, moveType, slotType } from "./move-type.js";
import { COMBAT, launchRate, moveProfile, approachSpeed, armorActive, canInterrupt, basicLimit, basicRecoveryFor, projectileRadiusFor, combatPose, holdsFirm, poiseOf, attackKind, attackElement, elementMatchup, landsAs, twinOf, meleeTouches, areaTouches, projectileTouches, shotSpeed, evading, planted, runningIn, bodyOf } from "./combat-rules.js";

const DURATION = { strike: .725, heavy: 1.175, cast: 1.475, signature: 2.5625, guard: .92, step: .40 };
// Long enough to see the fall and the winner celebrate.
const KNOCKOUT_HOLD = 1.5;
const INDEX = { strike: 0, heavy: 1, cast: 2, signature: 3 };
// Tips that were already given since the game was opened.
const TOLD = new Set();
// 0 while an attack is still fresh, then up to 3: one step for every full run of it.
export const staleness = actor => actor.habit?.key ? Math.min(COMBAT.stale.length - 1, Math.floor((actor.habit.n - 1) / (actor.habit.key === "heavy" ? 2 : basicLimit(actor.id)))) : 0;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// The stats of the stage it is in, with the Speed of its level. Attack against Defense is one
// Monari's nature against another's; what the levels do to it is in levelGap (progression.js).
function bodyStats(actor) { const stats = statsAt(actor.id, actor.stage, monari[actor.id].stats); return { ...stats, speed: statAt("speed", stats.speed, actor.level) }; }
function fighter(id, hp, x, record, extra = {}) {
  hp = levelHealth(hp, record.level);
  const actor={ stats:{...monari[id].stats}, ...record, rhythm: startingSync(record.bondLevel), ability: monari[id].ability.modifiers,
    basicCount: 0, basicRest: 0, basicLock: 0, contribution: 0, open: 0, habit: { key: "", n: 0 }, id, hp, max: hp, x, homeX: x, auraMax: statAt("aura", monari[id].stats.aura, record.level), aura: startingAura(statAt("aura", monari[id].stats.aura, record.level)), burst: 38,
    formTime: 0, act: null, returning: null, hurt: 0, lock: 0, flash: 0, stepLock: 0, stepCount: 0, stepIdle: 0,
    staggerImmune: 0, cooldowns: [0, 0, 0, 0] };
  initializeConditions(actor);
  wakeAbility(actor, extra.anyAbility && abilitiesOf(monari, id).find(a => a.id === extra.ability) || activeAbility(monari, id, actor, extra.ability));
  actor.topStage = extra.allStages ? highestStage(id) : openStage(id, actor.level);
  actor.stage = actor.anchor = Math.min(actor.topStage, extra.allStages ? Math.max(1, extra.anchor || 1) : anchorStage(id, actor.level, extra.anchor));
  actor.stats = bodyStats(actor); actor.body = stageRule(actor).body; actor.stageLock = 0; actor.exhausted = 0; actor.mend = 0;
  return actor;
}
export const skinOf = actor => awakeSkin(actor) || (actor.id === "uvee" && actor.formTime > 0 && (actor.stage || 1) === 1 ? "uvee-astral" : stageSkin(actor.id, actor.stage));
// What a player's fingers are doing. Each side has its own; the computer never uses its pair.
const freshHands = () => ({ charging: false, charge: 0, queued: null, guardHeld: false, guardWanted: false, swapLock: 0, basicChain: 0, itemUsed: "" });
export class Duel {
  constructor(player, enemy, kind, events, team = [], options = {}) {
    this.artFrames=options.artFrames??null;
    this.hands = { p: freshHands(), e: freshHands() };
    // Two people (net-duel.js): nobody on the other side is a computer, and `view` is the side this screen plays.
    this.versus = Boolean(options.versus); this.view = options.view ?? "p"; this.quiet = false; this.fixedRoom = options.room;
    this.kind = kind; this.events = events; this.random = options.random ?? Math.random;
    if (options.seed !== undefined) { this.seed = options.seed >>> 0; this.random = roll; }
    this.practice=kind==='practice'&&options.practice?practiceSettings(options.practice):null;
    const records = this.practice?{[player]:this.practice.player}:options.partners ?? {};
    const practiceDefault=kind==="practice"?{level:10}:{};
    const extra=id=>({ability:options.abilities?.[id],anchor:options.anchors?.[id],allStages:kind==="practice",anyAbility:kind==="practice"});
    this.p = fighter(player, monari[player].stats.hp, .23, partnerRecord(player, records[player],practiceDefault),extra(player));
    this.e = fighter(enemy, kind === "wild" ? Math.round(monari[enemy].stats.hp*.85) : monari[enemy].stats.hp, .77,
      (this.practice?partnerRecord(enemy,this.practice.enemy):options.enemy) ?? (kind==="practice"?partnerRecord("opponent",{level:10,bondLevel:3}):encounterRecord(kind, this.p.level)),{ability:options.enemy?.ability,anchor:this.practice?.enemy.stage??options.enemy?.anchor??options.enemyTeam?.[0]?.anchor,allStages:kind==="practice"});
    this.bench = team.filter(id => id !== player).map(id => fighter(id, monari[id].stats.hp, .23, partnerRecord(id, records[id],practiceDefault),extra(id)));
    for(const actor of [this.p,...this.bench])actor.techniques=equippedTechniques(actor.id,options.loadouts?.[actor.id],actor.level,options.known?.[actor.id]);
    this.e.techniques=equippedTechniques(this.e.id,options.enemy?.loadout??options.enemyTeam?.[0]?.loadout??opponentLoadout(this.e.id,this.e.level,this.e.anchor),this.e.level,options.enemy?.known??options.enemyTeam?.[0]?.known);
    this.teamwork=Number(options.teamwork)||0;
    if(this.practice){configurePractice(this.p,this.practice.player);configurePractice(this.e,this.practice.enemy);}
    if(options.health)for(const actor of [this.p,...this.bench]){const hp=options.health[actor.id];if(Number.isFinite(hp))actor.hp=clamp(Math.floor(hp),0,actor.max);}
    this.enemyBench=(options.enemyTeam||[]).slice(1).filter(r=>monari[r.id]).slice(0,3).map(r=>{const a=fighter(r.id,monari[r.id].stats.hp,.77,partnerRecord(r.id,{},r),{ability:r.ability,anchor:r.anchor});a.techniques=equippedTechniques(a.id,r.loadout??opponentLoadout(a.id,a.level,a.anchor),a.level,r.known);return a;});
    // Somebody who evolves in the middle of the duel (`grows` in bonders.js). Until then that stage is out of reach.
    const roster=options.enemyTeam?.length?options.enemyTeam:options.enemy?[options.enemy]:[];for(const a of [this.e,...this.enemyBench]){const g=this.versus||this.practice?null:roster.find(r=>r.id===a.id)?.grows;if(g&&openStage(a.id,a.level)>=g.stage){a.grows=g;a.topStage=Math.min(a.topStage,g.stage-1);}}
    this.enemyTeamSize=1+this.enemyBench.length;this.defeatedEnemies=[];this.rosterRevision=0;
    this.beat = 0; this.clock = 0;
    this.skill = this.practice ? 2 : options.skill ?? skillFor(kind, options.enemy, this.p.level); this.brain = {};
    this.ai = 1; this.started = false; this.tell = ""; this.tellLeft = 0;
    this.label = ""; this.labelLeft = 0; this.shake = 0; this.stop = 0;
    this.over = ""; this.endDelay = 0; this.pop = [];
    this.projectiles = []; this.impacts = []; this.accumulator = 0;
    if (this.versus) this.started = true;
    this.sky = null; // { type, left } while a move has changed the weather
    for(const actor of [this.p,this.e,...this.bench,...this.enemyBench])trigger(actor,"start");
  }
  // The battle log listens here (battle-log.js). It can't break or change a duel.
  watch(what, ...facts) { this.coach?.heard(what, ...facts); if (!this.log) return; try { this.log[what](...facts); } catch (error) { console.warn("battle log", error); this.log = null; } }
  // How much ground lies between the two. Two screens of different shapes have to agree on it.
  get far() { return this.fixedRoom ?? this.room ?? 0; }
  sideOf(actor) { return actor === this.p ? "p" : "e"; }
  // Is this fighter the one the person in front of this screen plays?
  mine(actor) { return actor === this[this.view]; }
  tone(...sound) { if (!this.quiet) this.hear ? this.hear(sound) : tone(...sound); }
  get aura() { return this.p.aura; }
  set aura(value) { this.p.aura = value; }
  get sync() { return this.p.burst; }
  set sync(value) { this.p.burst = value; }
  get stepLock() { return this.p.stepLock; }
  set stepLock(value) { this.p.stepLock = value; }
  ready(actor) { return !this.loading && !this.over && actor.hp > 0 && !actor.act && !actor.gather && actor.lock <= 0 && !helpless(actor); }
  // Ready, or able to go straight on from what it is doing (flow.js).
  free(actor, input) { if (actor.gather || caged(actor) && input !== "guard") return false; return this.ready(actor) || !this.loading && !this.over && actor.hp > 0 && actor.lock <= 0 && !helpless(actor) && Boolean(follows(actor.act, input, actor.techniques[/^tech[0-3]$/.test(input) ? Number(input.slice(4)) : -1])); }
  // A tap that comes a moment too early is kept, not lost.
  waits(actor, input) { const act = actor.act; return !(caged(actor) && input !== "guard") && !this.loading && !this.over && actor.hp > 0 && !helpless(actor) && Boolean(act ? !act.hover && act.move !== "signature" : actor.lock > 0 && actor.lock <= FLOW.hold) && this.affords(actor, input); }
  affords(actor, input) {
    const slot = /^tech[0-3]$/.test(input) ? Number(input.slice(4)) : -1, t = actor.techniques[slot];
    if (slot >= 0) return Boolean(t) && actor.cooldowns[slot] <= 0 && actor.level >= t.level && !needsStage(actor, t) && actor.aura >= costOf(actor, t);
    return input === "guard" ? canGuard(actor) : input === "step" ? actor.stepLock <= 0 : input === "signature" ? actor.burst >= 100 : actor.basicLock <= 0;
  }
  chilled(actor) { return chilled(this.sky, actor, elementsAt(monari, actor.id, actor.stage).includes("Ice") ? "ice" : ""); }
  cannonOf(actor, act) { return act?.kind === "projectile" && (act.technique ? act.technique.cannon : act.move === "signature" && monari[actor.id].burst?.cannon) ? skinOf(actor) : ""; }
  // How many crystal orbs this move calls up (orbs.js).
  orbsOf(actor, act) { return act ? act.technique ? act.technique.orbs || 0 : act.move === "signature" ? monari[actor.id].burst?.orbs || 0 : 0 : 0; }
  skyOf(actor, act) { return act.technique ? act.technique.weather : act.move === "signature" ? monari[actor.id].burst?.weather : ""; }
  get skyType() { return this.sky?.type || ""; }
  setSky(type, by = null) { this.watch("word", "sky", by, type); this.sky = { type, left: WEATHER[type].time, by }; this.label = WEATHER[type].name; this.labelLeft = 1.2; }
  // What a target feels besides the hit itself: burns, stuns, drained Sync.
  inflict(actor, target, effect, technique = null) {
    if (this.practice?.noConditions || target.hp <= 0) return;
    for (const text of applyMoveEffect(actor, target, { technique: { effect, element: technique?.element || actor.trait?.element } })) this.pop.push({ x: combatPose(target).x, text, life: .9, color: "#e5b9ff" });
    this.floor(target);
  }
  // Stunned, stuck or asleep: whatever it was doing is over.
  floor(target) { if (caged(target) && !target.conditions.cage.shut) { target.conditions.cage.shut = true; this.interrupt(target, .12); } if (helpless(target)) this.interrupt(target, target.conditions?.sleep?.left > 0 ? .3 : helplessFor(target)); }
  // Something happened to this fighter; its ability may answer.
  react(actor, event, foe, action = null) {
    const hp = actor.hp, answer = trigger(actor, event, { foe, action: action ? this.attackFacts(foe && event === "hurt" ? foe : actor, action) : {}, weather: this.skyType, inflict: (target, effect) => this.inflict(actor, target, effect) });
    this.watch("hp", actor, actor.hp - hp, "ability"); if (answer.words.length || answer.survive) this.watch("word", "ability", actor, actor.trait.id, event);
    for (const text of answer.words) this.pop.push({ x: combatPose(actor).x, text, life: 1, color: "#ffe9b8", low: true });
    return answer;
  }
  attackFacts(actor, action) {
    const technique = action.technique, m = monari[actor.id];
    const special = action.basic?.category === "Special" || technique?.category === "Special" || (!technique && action.move === "heavy" && m.charged?.category === "Special") || (!technique && (action.move === "cast" || (action.move === "signature" && m.burstCategory !== "Physical")));
    return { element: action.element ?? attackElement(m, action), category: special ? "Special" : "Physical", contact: action.kind === "melee", hybrid: Boolean(twinOf(actor.id, action)),
      heavy: !technique && ["heavy", "signature"].includes(action.move), delivery: technique ? moveType(m, technique) : slotType(m, action.move === "cast" ? "signature" : action.move) };
  }
  // New moves in the middle of a practice duel: ready at once, no restart.
  setMoves(loadout, known) {
    this.p.techniques = equippedTechniques(this.p.id, loadout, this.p.level, known); this.p.cooldowns = [0, 0, 0, 0]; this.rosterRevision++;
  }
  setAbility(ability) { wakeAbility(this.p, ability); trigger(this.p, "start"); this.rosterRevision++; }
  // Ascension (stages.js): step up a stage, or back down, whenever it is ready.
  ascend(actor = this.p) {
    if (actor.stage >= actor.topStage && awakeningOf(actor)) return this.awaken(actor);
    if (!this.ready(actor) || whyNotAscend(actor)) return false;
    this.changeStage(actor, actor.stage + 1); return true;
  }
  // Awakenings (awaken.js): once a duel, when the moment has come.
  awaken(actor = this.p) {
    if (!this.ready(actor) || whyNotAwaken(actor)) return false;
    const a = awakeningOf(actor), from = skinOf(actor); actor.awake = { left: a.time, rocks: a.rocks || 0, full: a.time }; actor.awakened = true;
    if (actor === this.p || this.versus) { this.cancelCharge(this.sideOf(actor)); this.started = true; }
    addBoost(actor, { ...a.boost, left: a.time }, a.name); this.keepHabit(actor, "");
    this.label = a.name; this.labelLeft = 1.6; this.watch("word", "awake", actor, a.id);
    actor.morph = { t: 0, from, to: skinOf(actor), up: true }; this.stop = Math.max(this.stop, MORPH_TIME * .8); this.shake = 6;
    this.tone(160, 1100, .6, "triangle", .1); this.events.stage?.(actor, true); return true;
  }
  tickAwake(actor, dt) {
    const w = actor.awake; if (!w) return; const a = awakeningOf(actor); w.left -= dt;
    if (a?.drain && !actor.practice?.infiniteAura) { actor.aura = Math.max(0, actor.aura - a.drain * dt); if (actor.aura <= 0) w.left = 0; }
    if (a?.rocks && w.rocks <= 0) w.left = Math.min(w.left, .2);
    if (w.left > 0 && a && actor.hp > 0) return;
    const from = skinOf(actor); actor.awake = null; actor.boosts = (actor.boosts || []).filter(b => b.name !== a?.name);
    if (a?.skin && actor.hp > 0) actor.morph = { t: 0, from, to: skinOf(actor), up: false };
    if (a?.after && actor.hp > 0) { actor.drained = a.after.rest; actor.spent = { left: a.after.left, special: a.after.weak }; this.pop.push({ x: combatPose(actor).x, text: "WORN OUT", life: 1.1, color: "#d6c8ff", low: true }); }
  }
  // One stone of the belt leaves with every attack.
  looseRock(actor) {
    if (!(actor.awake?.rocks > 0)) return; actor.awake.rocks--;
    const foe = actor === this.p ? this.e : this.p, dir = actor.homeX < foe.homeX ? 1 : -1, pos = combatPose(actor), aim = combatPose(foe), x = pos.x + dir * .10, y = pos.y + COMBAT.bodyCenter + .06, speed = ROCK_MOVE.projectileSpeed, travel = Math.max(.12, Math.abs(aim.x - x) / speed);
    const act = { move: "cast", technique: ROCK_MOVE, t: 0, duration: ROCK_MOVE.duration, kind: "projectile", element: "cosmic", motion: "bolt", shots: [.1], shotIndex: 1, contacts: [.1], contact: .1, contactIndex: 1, dir, aimX: aim.x, originX: pos.x, positionX: pos.x, landed: false, released: true, profile: moveProfile(actor.id, "cast", ROCK_MOVE), chain: 0, clean: true };
    this.projectiles.push({ actor, side: actor === this.p ? "player" : "enemy", action: act, x, y, vx: dir * speed, vy: (aim.y + COMBAT.bodyCenter - y) / travel, radius: .05, distance: 0, reach: Math.abs(aim.x - x), muzzle: null, maxDistance: .8, life: 1.5, weight: 1, n: 0, cannon: "", orb: "" });
  }
  // Somebody walked into a song, a flash or a black hole (zones.js). True when that was it.
  zoneReach(zone, foe) {
    const { owner, technique } = zone, x = combatPose(foe).x;
    if (zone.type === "flash" && foe.act?.move === "guard") { this.pop.push({ x, text: "KEPT OUT", life: .8, color: "#bff3cd", low: true }); return true; }
    if (zone.type === "hole") {
      const act = { move: "cast", technique, t: 0, duration: 1, kind: "area", element: "cosmic", motion: "field", contacts: [.5], contact: .5, contactIndex: 1, dir: zone.dir, aimX: zoneAt(zone), landed: false, clean: true, opened: true, profile: moveProfile(owner.id, "cast", technique), chain: 0 };
      act.technique = { ...technique, power: technique.hurts, zone: null }; this.damage(owner, foe, "cast", act, 1 / (technique.zone.count || 3));
      if (foe.hp > 0 && foe.act?.move !== "guard" && !armorActive(foe.act)) { this.haul(foe, clamp(zoneAt(zone), .06, .94), .14, .12, .20); }
      return true;
    }
    this.inflict(owner, foe, zone.type === "flash" ? {} : technique.effect, technique);
    if (zone.type === "flash" && !(foe.conditions.blind?.left > 0) && !(foe.conditionImmunity.blind > 0) && !this.practice?.noConditions) { foe.conditions.blind = { left: 2.5, full: 2.5, level: 2 }; this.pop.push({ x, text: "BLINDED", life: 1.1, color: "#fff3a8" }); this.interrupt(foe, .3); }
    owner.contribution++; owner.burst = clamp(owner.burst + 8, 0, 100); return true;
  }
  revert(actor = this.p) {
    if (!this.ready(actor) || actor.stage <= 1 || actor.stageLock > 0) return false;
    this.changeStage(actor, isForm(actor.id, actor.stage) ? actor.stage - 1 : actor.stage > actor.anchor ? actor.anchor : actor.stage - 1); return true;
  }
  // Curses (curse.js). The fifth one on somebody wakes the doll that put them there.
  curse(by, target, count) {
    if (this.practice?.noConditions || target.hp <= 0 || by.hp <= 0) return 0;
    const n = addCurse(target, count); this.watch("word", "curse", target, n);
    if (!TOLD.has("curse")) { TOLD.add("curse"); this.events.hint?.(this.mine(target) ? "You’re cursed, so your attacks are weaker! Don’t touch the doll. Attack it from far away, or switch partners." : "That’s a curse! It makes the opponent’s attacks weaker. Five curses wake your doll up."); }
    if (n >= CURSE.max && isDoll(by)) by.waking = true;
    return n;
  }
  wake(actor) {
    actor.waking = false; const stage = wokenStage(actor);
    actor.topStage = Math.max(actor.topStage, stage); actor.anchor = stage; actor.act = null; actor.lock = 0;
    this.changeStage(actor, stage); addBoost(actor, { ...CURSE.rush }, "Awake");
    this.label = stageName(monari, actor.id, stage) + " is awake"; this.labelLeft = 1.8;
    if (actor === this.p || this.versus) this.rosterRevision++;
    else { this.tell = ""; this.tellLeft = 0; if (this.ai < 10) this.ai = .15; }
  }
  // Its Bonder says the word, everybody holds still, and then it isn't the same Monari any more. It can't
  // be knocked out before that, and it gets part of its health back.
  callOut(actor) {
    actor.growing = true; actor.hp = Math.max(1, actor.hp); actor.act = null; actor.lock = 0; this.tell = ""; this.tellLeft = 0; if (this.ai < 10) this.ai = 1.2;
    this.label = "“" + actor.grows.words + "”"; this.labelLeft = 2; this.stop = Math.max(this.stop, 1.15); this.shake = 4; this.orders = this.clock + 1.7; this.tone(70, 46, 1.2, "sawtooth", .07); this.tone(140, 92, 1.1, "triangle", .06);
  }
  grow(actor) {
    const { stage, heal } = actor.grows, was = actor.hp; actor.grows = null; actor.growing = false; this.tell = ""; this.tellLeft = 0; initializeConditions(actor);
    actor.topStage = Math.max(actor.topStage, stage); actor.anchor = stage; this.changeStage(actor, stage); actor.hp = Math.min(actor.max, Math.round(actor.hp + actor.max * heal)); this.watch("hp", actor, actor.hp - was, "mend");
    actor.techniques = equippedTechniques(actor.id, opponentLoadout(actor.id, actor.level, stage), actor.level); actor.cooldowns = [0, 0, 0, 0]; actor.aura = actor.auraMax;
    this.label = monari[actor.id].name + " evolved into " + stageName(monari, actor.id, stage); this.labelLeft = 2; if (this.ai < 10) this.ai = .8; this.rosterRevision++;
  }
  changeStage(actor, stage, broken = false) {
    const from = skinOf(actor), up = stage > actor.stage, shift = isForm(actor.id, Math.max(stage, actor.stage)) && Math.abs(stage - actor.stage) === 1;
    if (actor === this.p || this.versus) { this.cancelCharge(this.sideOf(actor)); this.started = true; }
    this.keepHabit(actor, ""); actor.stage = stage; actor.stats = bodyStats(actor); actor.body = stageRule(actor).body; actor.returning = null;
    actor.stageLock = shift ? 2 : up ? 1.2 : ASCENSION.cooldown;
    if (broken) { actor.exhausted = ASCENSION.exhaustion; actor.lock = Math.max(actor.lock, .4); }
    this.watch("word", "stage", actor, stage, skinOf(actor), broken ? 1 : 0);
    const name = stageName(monari, actor.id, stage);
    this.label = broken ? monari[actor.id].name + " is exhausted" : (shift ? "Form Shift · " + stageLabel(actor.id, stage) : (up && stage > actor.anchor ? "Ascension · " : up ? "" : "Reversion · ") + name); this.labelLeft = 1.4;
    actor.morph = { t: 0, from, to: skinOf(actor), up };
    // Everyone holds still for the change; it can never be a free hit.
    if (up) { this.stop = Math.max(this.stop, MORPH_TIME * .8); this.shake = 5; }
    if (up && !shift) this.react(actor, "ascend", actor === this.p ? this.e : this.p);
    this.tone(up ? 180 : 420, up ? 920 : 150, up ? .5 : .28, "triangle", .1);
    this.events.stage?.(actor, up);
  }
  // One item a duel. The Monari stops to use it, and a clean hit in that moment
  // means it never got to: the item stays in the bag and can be tried again.
  useItem(id) {
    const technique = duelItem(id);
    if (!technique || this.itemUsed || !this.ready(this.p)) return false;
    this.cancelCharge(); this.guardHeld = false; this.started = true;
    this.attack(this.p, "cast", technique); this.label = technique.name; this.labelLeft = 1.1;
    this.tone(520, 780, .16, "sine"); return true;
  }
  // Moves that do something for the team, or for the ground everybody stands on (support.js).
  helpTeam(a, help, say) {
    const mine = a === this.p;
    if (help.terrain) { this.ground = { type: help.terrain, left: TERRAIN.time }; this.label = terrainName(help.terrain); this.labelLeft = 1.4; this.watch("word", "ground", a, help.terrain); }
    if (help.gift) { (this.gifts ||= {})[mine ? "p" : "e"] = help.gift; say("GIFT READY", 1); }
    if (help.rally) { for (const f of mine ? [a, ...this.bench] : [a, ...this.enemyBench]) if (f.hp > 0) addBoost(f, { ...help.rally }, help.name); say("TEAM +" + Math.round((help.rally.power - 1) * 100) + "%", 1); }
    if (help.flight) takeOff(a, help.flight);
    if (help.zone) { this.zones = [...(this.zones || []).filter(z => z.owner !== a || z.type !== help.zone.type), ...makeZones(a, help, mine ? 1 : -1)]; if (help.zone.type === "flash") this.shake = 3; }
    if (help.revive) {
      const back = fallenOn(this, a); if (!back) return;
      const gave = Math.round(back.max * help.revive), had = a.hp; (this.revived ||= {})[mine ? "p" : "e"] = true;
      back.hp = gave; back.act = null; back.conditions = {}; back.boosts = []; back.aloft = null; this.watch("hp", back, gave, "revive"); a.hp = 0; this.watch("hp", a, -had, "revive");
      if (mine) this.bench = [back, ...this.bench.filter(f => f !== back)]; else { this.defeatedEnemies = this.defeatedEnemies.filter(f => f !== back); this.enemyBench.unshift(back); }
    }
  }
  canRevive(a) { return Boolean(!this.revived?.[a === this.p ? "p" : "e"] && fallenOn(this, a)); }
  // Somebody new steps in, and finds what the last one left for them.
  openGift(actor) {
    const side = actor === this.p ? "p" : "e", share = this.gifts?.[side]; if (!share) return;
    const n = Math.min(actor.max - actor.hp, Math.round(actor.max * share)); if (n <= 0) return;
    this.gifts[side] = 0; actor.hp += n; this.watch("hp", actor, n, "gift"); this.pop.push({ x: actor.homeX, text: "GIFT +" + n + " HP", life: 1.3, color: "#fff0a8" });
  }
  // Everything a player can press. `side` is "p" everywhere except in a duel between two people.
  relay(side = "p") {
    const bench = side === "p" ? this.bench : this.enemyBench, hands = this.hands[side], out = this[side];
    if (!this.ready(out) || caged(out) || !bench.some(f => f.hp > 0) || hands.swapLock > 0) return false;
    this.cancelCharge(side); hands.guardHeld = false;
    const index = bench.findIndex(f => f.hp > 0);
    const [incoming] = bench.splice(index, 1);
    out.aloft = null; out.gather = null; if (out.awake) out.awake.left = 0, this.tickAwake(out, 0), out.morph = null; bench.push(out); this[side] = incoming; this.openGift(incoming);
    this.watch("word", "relay", incoming, incoming.id);
    hands.swapLock = 4; incoming.lock = .4; this.started = true; if (this.versus) this.rosterRevision++;
    this.label = "Soul Relay · " + monari[incoming.id].name; this.labelLeft = .9;
    this.tone(370, 670, .25, "sine"); return true;
  }
  // Holding Ascend draws Aura in, letting go stops it (gather.js). Says why when it can't.
  gather(on, side = "p") {
    const actor = this[side], hands = this.hands[side]; if (!on) return stopGather(actor);
    if (!this.gathers || this.versus || !this.ready(actor) || caged(actor) || hands.charging) return false; const why = whyNotGather(actor); if (why) { if (this.mine(actor)) this.events.hint?.(why); return false; }
    this.cancelCharge(side); hands.guardHeld = false; hands.queued = null; this.started = true; this.keepHabit(actor, ""); startGather(actor); this.label = monari[actor.id].name + " charges its Aura"; this.labelLeft = 1; return true;
  }
  beginCharge(side = "p") {
    const actor = this[side], hands = this.hands[side];
    if (actor.act?.hover) { this.move("fire", side); return false; }
    // A swat has to be quick: it goes when the finger comes down.
    if (this.shadows(side)) { if (side === "p") this.watch("remember"); this.swat(this[side]); return false; }
    if (caged(actor) || !this.ready(actor) && !this.waits(actor, "strike") || actor.basicLock > 0 || hands.charging) return false;
    hands.charging = true; hands.charge = 0; return true;
  }
  release(side = "p") {
    const hands = this.hands[side]; if (!hands.charging) return false;
    const heavy = hands.charge >= .43;
    hands.charging = false; return this.move(heavy ? "heavy" : "strike", side);
  }
  cancelCharge(side = "p") { const hands = this.hands[side]; hands.charging = false; hands.charge = 0; }
  move(input, side = "p") {
    const actor = this[side], hands = this.hands[side], own = side === "p";
    // Up in the air there is only one thing to decide: when the next beam goes.
    if (actor.act?.hover) { const went = !this.stop && fire(actor.act); if (went) this.tone(880, 1320, .07, "sine", .05); return went; }
    if (own) this.watch("remember");
    if (!this.free(actor, input)) {
      hands.queued = this.waits(actor, input) ? { input, left: FLOW.hold } : null;
      if (!hands.queued && own) this.watch("input", input, false); return false;
    }
    hands.queued = null;
    const accepted = this.startAction(actor, input); if (own) this.watch("input", input, accepted);
    if (accepted) {
      this.cancelCharge(side); this.started = true;
      if (/^tech/.test(input) && !this.practice && !this.quiet && this.mine(actor) && !TOLD.has("flow")) { TOLD.add("flow"); this.events.hint?.("You don’t have to wait. Tap another move right after this one, as long as you have Aura."); }
      hands.basicChain = input === "strike" ? hands.basicChain + 1 : 0;
    }
    return accepted;
  }
  // Nebul's shadows are on their way: a tap goes at them, and not across the arena (swat.js).
  swat(actor) {
    const foe = actor === this.p ? this.e : this.p, act = foe.act, way = this.free(actor, "strike") && foe.hp > 0 ? swatNow(act) : ""; if (!way) return false;
    const { n } = nextShadow(act); (act.tried ??= {})[n] = true;
    this.attack(actor, "strike"); this.label = ""; this.labelLeft = 0;
    const own = actor.act, hit = way === "hit", time = hit ? SWAT.time : SWAT.whiff;
    Object.assign(own, { swat: way, kind: "melee", phase: "attack", duration: time, contacts: [.30], contact: .30, contactIndex: 1, hit: true, landed: true, clean: true, liveUntil: 0, leap: false });
    own.profile = { ...own.profile, travel: 0 }; own.positionX = own.originX; this.started = true;
    if (!hit) { this.pop.push({ x: combatPose(actor).x, text: "TOO EARLY", life: .6, color: "#d8e2ed" }); return true; }
    (act.popped ??= {})[n] = act.t;
    const was = foe.hp; foe.hp = Math.max(1, foe.hp - Math.max(1, Math.round(foe.max * SWAT.cost))); this.watch("hp", foe, foe.hp - was, "recoil");
    foe.flash = .12; this.pop.push({ x: combatPose(foe).x, text: "−" + (was - foe.hp), life: .85, color: this.mine(foe) ? "#ffa29d" : "#ffe6a5" });
    this.pop.push({ x: combatPose(actor).x, text: "SWATTED!", life: .7, color: "#bcf1ff" });
    actor.burst = clamp(actor.burst + 4, 0, 100); actor.contribution++; shiftSync(actor, 2);
    this.shake = 3; this.stop = Math.max(this.stop, .03); this.tone(420, 140, .10, "triangle", .07);
    return true;
  }
  // Shadows still on their way to this side. Until the last one is through, Basic only goes at them.
  shadows(side = "p") { return Boolean(nextShadow(this[side === "p" ? "e" : "p"].act)); }
  // Is one close enough to go for right now? The Basic button says so (main.js).
  shadowNear(side = "p") { const next = nextShadow(this[side === "p" ? "e" : "p"].act); return Boolean(next && next.wait <= SWAT.see); }
  startAction(actor, input) {
    maintainPractice(actor,actor.practice);
    if (input === "strike" && nextShadow((actor === this.p ? this.e : this.p).act)) return this.swat(actor);
    if (!this.free(actor, input)) return false;
    const slot = /^tech[0-3]$/.test(input) ? Number(input.slice(4)) : -1;
    const technique = slot >= 0 ? actor.techniques[slot] : null;
    const move = technique?.clip ?? input;
    if (!Object.hasOwn(DURATION, move)) return false;
    if (technique && (actor.level < technique.level || actor.cooldowns[slot] > 0)) return false;
    if (needsStage(actor, technique)) { if (this.mine(actor)) this.events.hint?.(technique.name + " needs " + stageName(monari, actor.id, technique.needs)); return false; }
    if (technique?.revive && !this.canRevive(actor)) { if (this.mine(actor)) this.events.hint?.(this.revived?.[this.sideOf(actor)] ? "That only works once in a duel" : "Nobody on your team has fainted"); return false; }
    const basic = !technique && ["strike", "heavy"].includes(move);
    if (basic && actor.basicLock > 0) return false;
    const cost = technique ? costOf(actor, technique) : (move === "cast" ? 28 : move === "step" ? COMBAT.stepCost : 0);
    // Changing its mind in the middle of a run gives half of that run's Aura back.
    const was = actor.act, way = was ? follows(was, input) : "", back = way === "run" && was.technique ? Math.round((was.paid ?? 0) * FLOW.refund) : 0;
    if (actor.aura + back < cost) {
      if (this.mine(actor)) this.events.hint?.((technique?.name ?? move) + " needs " + cost + " Aura");
      return false;
    }
    if (move === "guard" && !canGuard(actor)) return false;
    if (move === "signature" && actor.burst < 100) return false;
    if (move === "step" && actor.stepLock > 0) return false;
    if (was) {
      actor.aura = Math.min(actor.auraMax, actor.aura + back);
      const slot = back ? actor.techniques.indexOf(was.technique) : -1; if (slot >= 0) actor.cooldowns[slot] = Math.min(actor.cooldowns[slot], FLOW.dropped);
      this.restBasic(actor, was);
      // What it already set off finishes by itself.
      if (way === "after" && ["area", "support"].includes(was.kind)) (actor.echoes ??= []).push({ act: was, x: combatPose(actor).x });
    }
    const chain = was ? chainOf(was, way) : 0;
    if (basic) { actor.basicCount++; actor.basicRest = 0; }
    this.keepHabit(actor, basic ? move : "");
    const had = actor.aura; actor.aura -= cost;
    // A top that isn't done yet comes straight back, faster (technique.revs). Then it has to rest.
    const rev = technique?.revs ? (actor.revs || 0) + 1 : 0; if (rev) { actor.revs = rev >= technique.revs.max ? 0 : rev; actor.revLeft = technique.revs.keep; }
    const taps = technique?.quick ? (actor.quickShots || 0) + 1 : 0; if (taps) { actor.quickShots = taps; actor.quickLeft = COMBAT.quick.keep; }
    if (technique) actor.cooldowns[slot] = (rev >= (technique.revs?.max || 99) ? technique.revs.rest : taps >= COMBAT.quick.shots ? COMBAT.quick.rest : technique.cooldown) * speedRecovery(actor.stats.speed) * cooldownScale(actor.bondLevel) * (actor.ability.cooldown ?? 1);
    if (move === "step") { actor.stepCount++; actor.stepIdle = 0; actor.stepLock = actor.stepCount >= COMBAT.stepLimit ? COMBAT.stepRest * speedRecovery(actor.stats.speed) : COMBAT.stepLand; }
    // A Soul Burst can open with its movie; the fight waits until it is over.
    if (move === "signature") { actor.burst = 0; if (!this.events.burst?.(actor) && !this.quiet) this.hear ? this.hear([actor.id]) : signatureSound(actor.id); }
    if (taps >= COMBAT.quick.shots) { actor.quickShots = 0; actor.techniques.forEach((t, i) => { if (t?.quick) actor.cooldowns[i] = Math.max(actor.cooldowns[i], actor.cooldowns[slot]); }); }
    this.attack(actor, move, technique); actor.act.paid = cost; actor.act.chain = chain;
    if (rev) { actor.act.rev = rev; actor.act.speedUp = 1 + technique.revs.power * (rev - 1); actor.act.profile.approachSpeed = (actor.act.profile.approachSpeed ?? 1) * (1 + technique.revs.speed * (rev - 1)); if (rev > 1) this.pop.push({ x: combatPose(actor).x, text: "FASTER ×" + rev, life: .9, color: "#9feaff", low: true }); }
    if (technique?.clones && !this.mine(actor) && !TOLD.has("swat")) { TOLD.add("swat"); this.events.hint?.("Shadows! When the ring turns gold, tap Basic to swat it away. It hurts Nebul too."); }
    if (["melee", "projectile", "area"].includes(actor.act.kind)) this.looseRock(actor);
    if (chain && chain > (was.chain || 0) && actor.act.kind !== "defense" && actor.act.kind !== "support" && move !== "step") this.pop.push({ x: combatPose(actor).x, text: "CHAIN ×" + (chain + 1), life: .8, color: "#ffe08a", low: true });
    if (basic) actor.act.habit = staleness(actor); this.watch("start", actor, actor.act, had);
    maintainPractice(actor,actor.practice);
    if (move === "guard") { this.tone(210, 295, .16, "triangle"); if (!technique && !freshGuard(actor)) actor.act.t = COMBAT.perfectGuard + .01; }
    return true;
  }
  // Three or four plain attacks, and then the arms need a moment.
  restBasic(actor, act) {
    if (act.technique || !["strike", "heavy"].includes(act.move)) return;
    actor.basicRest = 0; if (actor.basicCount >= basicLimit(actor.id)) actor.basicLock = basicRecoveryFor(actor.id, speedRecovery(actor.stats.speed));
  }
  // The same plain attack over and over is easy to read, so it does less and less. Any
  // other choice (a move, a guard, a dodge, a different attack) starts the count again.
  keepHabit(actor, key) {
    const h = actor.habit, before = staleness(actor);
    if (h.key === key) h.n++; else actor.habit = { key, n: key ? 1 : 0 };
    if (this.mine(actor) && staleness(actor) > before) {
      this.pop.push({ x: combatPose(actor).x, text: "PREDICTABLE", life: 1, color: "#ffc08a", low: true });
      if (!TOLD.has("stale")) { TOLD.add("stale"); this.events.hint?.("The same attack again and again does less damage. Use a move, a guard or a dodge in between."); }
    }
  }
  // A big attack that missed or was guarded leaves its owner open for a moment.
  leaveOpen(actor, action, extra = 0) {
    if (action.opened || action.clean || !(action.technique || ["heavy", "signature"].includes(action.move))) return;
    action.opened = true; actor.open = Math.max(0, action.duration - action.t) + COMBAT.openAfter + extra;
    this.watch("word", "open", actor, action.technique?.id || action.move); this.pop.push({ x: combatPose(actor).x, text: "OPEN!", life: .8, color: "#9fe8ff", low: true });
    if (!this.mine(actor) && !TOLD.has("open")) { TOLD.add("open"); this.events.hint?.("It missed! Hit it while it’s OPEN for 25% more damage."); }
  }
  attack(actor, move, technique = null) {
    // Internal action constructor; gameplay inputs (including AI) use startAction.
    const opponent = actor === this.p ? this.e : this.p;
    const origin = combatPose(actor), aim = combatPose(opponent), stray = technique?.kind === "support" || move === "guard" || move === "step" || actor.boosts?.some(b => b.lock) ? 0 : strayOf(actor, () => this.random());
    const basic = !technique && move==="strike" ? basicFor(skinOf(actor), actor.basicCount) : null;
    const plan = !technique && move === "signature" ? burstFor(skinOf(actor)) : null;
    const spec = technique ? null : move === "heavy" ? monari[actor.id].charged : move === "signature" ? plan ? { ...monari[actor.id].burst, ...plan } : monari[actor.id].burst : null;
    const duration = technique?.duration ?? basic?.duration ?? spec?.duration ?? DURATION[move] * (move === "strike" ? monari[actor.id].recovery : 1);
    const combo = actor.id === "flarepaw" ? palmContacts(move, technique) :
      actor.id === "miko" && (technique?.id === "miko-0" || technique?.id === "pulse-paw" || move === "signature") ? [.32, .43, .54, .65] : [];
    const contacts = plan?.contacts ?? technique?.contacts ?? basic?.contacts ?? spec?.contacts ?? (combo.length > 1 ? combo : [IMPACT_TIME[move] ?? .5]);
    actor.act = { move, technique, t: 0, duration, hit: false, contactIndex: 0,
      basic, animationClip:technique?.animationClip??(basic?"basic":null), shots:technique?.shots??basic?.shots??spec?.shots??[.3],shotIndex:0,
      originX: origin.x, aimX: aim.x - stray * (actor.homeX < opponent.homeX ? 1 : -1), stray, dir: actor.homeX < opponent.homeX ? 1 : -1,
      contact: contacts[0], contacts, landed: false, released: false,
      astral: blooming(actor), profile: moveProfile(actor.id, move, technique), phase: "startup", positionX: origin.x, travelled: 0, approachTime: 0 };
    actor.act.kind = basic?.kind ?? (Object.hasOwn(INDEX, move) ? attackKind(actor, actor.act) : "defense");
    if (plan) { actor.act.kind = plan.kind; actor.act.plan = plan; actor.act.finale = plan.finale; actor.act.finaleIndex = 0; Object.assign(actor.act.profile, plan.profile); }
    if(basic?.kind==="projectile")Object.assign(actor.act.profile,{range:"Long",travel:0});
    // From the air it flies over; from the ground it can jump up at somebody floating.
    if (actor.act.kind === "melee" && actor.act.profile.travel > 0) { Object.defineProperty(actor.act, "foe", { value: opponent, enumerable: false }); actor.act.air = flying(actor); actor.act.leap = !actor.act.air && leapable(opponent); }
    actor.act.element = attackElement(monari[actor.id], actor.act);
    // Destroyer Thunder and its kind: while it lasts, Basic and Charged attacks carry the element as well.
    const glow = actor.boosts?.find(b => b.hue)?.hue; if (glow && ["strike", "heavy"].includes(move)) actor.act.element = HUES[glow];
    const hue = technique?.hue || move === "signature" && BURST_HUE[actor.id] || glow || technique?.boost?.hue; if (hue && HUES[hue] === actor.act.element) actor.act.hue = hue;
    actor.act.motion = technique?.motion ?? basic?.motion ?? spec?.motion ?? null;
    if (spec?.hover) startHover(actor.act, spec.hover);
    actor.act.web = Boolean(spec?.web);
    // Planted strikes own their contact times, because one may land late when
    // the opponent runs into it.
    if (planted(actor.act)) { actor.act.contacts = [...contacts]; actor.act.liveUntil = Math.min(.9, contacts[0] + (technique?.window ?? COMBAT.counterWindow) / duration); actor.act.throwAt = technique?.throwAt; }
    else if (technique?.throwAt) actor.act.throwAt = technique.throwAt;

    actor.drag = null;
    // Out in front of the opponent and not running: it does this from there and drops back.
    actor.returning = actor.act.kind !== "melee" && Math.abs(origin.x - actor.homeX) > .01 ? { from: origin.x, t: -.12 } : null;
    if (Object.hasOwn(INDEX, move)) {
      this.label = (technique?.name ?? monari[actor.id].moves[INDEX[move]]) + (plan ? "" : " · " + (technique?.above ? { label: "From the sky" } : technique?.behind ? { label: "From behind" } : technique?.clones ? { label: "Four shadows" } : MOVE_TYPES[technique ? moveType(monari[actor.id], technique) : slotType(monari[actor.id], move)]).label);
      this.labelLeft = duration;
    }
  }
  miss(actor, x, action = actor.act) {
    this.watch("word", "miss", actor, action?.technique?.id || action?.move || "?");
    shiftSync(actor, -3);
    this.pop.push({ x, text: "MISS", life: .65, color: "#d8e2ed" });
  }
  interrupt(target, duration) {
    if(target.act&&!target.act.technique&&["strike","heavy"].includes(target.act.move)&&target.basicCount>=basicLimit(target.id))target.basicLock=Math.max(target.basicLock,basicRecoveryFor(target.id,speedRecovery(target.stats.speed)));
    const pos = combatPose(target);
    if (flying(target) && !target.aloft.sky && target.aloft.left > .3) { comeDown(target); this.pop.push({ x: pos.x, text: "KNOCKED DOWN", life: .9, color: "#ffe6a5" }); }
    target.act = null; if (!target.drag) target.returning = { from: pos.x, t: 0 };
    target.lock = Math.max(target.lock, duration);
    target.staggerImmune = 1.25;
    if (target === this.p || this.versus) { const side = this.sideOf(target), hands = this.hands[side]; this.cancelCharge(side); hands.guardHeld = false; hands.queued = null; }
    else { this.tell = ""; this.tellLeft = 0; if (this.ai < 10) this.ai = .5; }
  }
  // Somebody is moved across the floor, all the way and in one go: `time` to get there, `hold` at
  // the other end before it can jump home, `daze` of that without being able to act.
  haul(target, to, time, hold, daze) {
    const from = combatPose(target).x; target.drag = null; this.interrupt(target, time + daze);
    target.returning = null; target.drag = { from, to: clamp(to, .04, .96), t: 0, time, hold };
  }
  // The guard is worn through: a moment without any defence.
  breakGuard(target) {
    target.guard = 0; target.guardRest = GUARD.broken; this.interrupt(target, GUARD.broken); target.open = Math.max(target.open, GUARD.broken);
    this.hands[this.sideOf(target)].guardHeld = false;
    this.watch("word", "guardbreak", target);
    if (!this.pop.some(x => x.text === "GUARD BROKEN")) this.pop.push({ x: combatPose(target).x, text: "GUARD BROKEN", life: 1, color: "#ffb2ad", low: true });
  }
  // The button is still down: the guard comes back up as soon as the body is free again. It
  // is a wall and not a parry, so it never counts as perfect.
  holdGuard(on, side = "p") { const hands = this.hands[side]; hands.guardWanted = on; if (!on) hands.guardHeld = false; }
  // A move that hurts nobody and only leaves something behind (status-moves.js). A guard stops
  // it, and a move already under way shrugs off everything that would put somebody to sleep.
  hex(actor, target, action) {
    const x = combatPose(target).x, t = action.technique, say = (text, color) => this.pop.push({ x, text, life: 1, color });
    if (!action.landed) { actor.contribution++; actor.burst = clamp(actor.burst + 8, 0, 100); shiftSync(actor, 2); } action.landed = true;
    if (target.act?.move === "guard") { if (!action.guardRewarded) { action.guardRewarded = true; target.contribution++; shiftSync(target, 3); target.burst = clamp(target.burst + 5, 0, 100); say("KEPT OUT", "#bff3cd"); this.react(target, "guard", actor, action); } return true; }
    action.clean = true; const told = this.practice?.noConditions ? [] : applyMoveEffect(actor, target, action); this.watch("effect", actor, target, action, told, true);
    const dark = t.lightsOut && !this.practice?.noConditions && !(target.conditions.blind?.left > 0) && !(target.conditionImmunity.blind > 0);
    if (dark) { target.conditions.blind = { left: t.lightsOut, full: t.lightsOut, level: 2, dark: true }; told.push("LIGHTS OUT"); this.interrupt(target, .22); }
    for (const text of told) say(text, "#e5b9ff"); if (!told.length && !t.curse) say("NOTHING HAPPENED", "#d8e2ed");
    if (t.curse && !action.cursed) { action.cursed = true; if (this.curse(actor, target, t.curse)) say("CURSED", "#d6a8ff"); }
    this.floor(target); target.flash = .12; this.tone(520, 260, .22, "sine", .06); return true;
  }
  damage(actor, target, move, action = actor.act, weight = 1) {
    if (target.hp <= 0 || !action) return false;
    if (evading(target)) {
      this.pop.push({ x: combatPose(target).x, text: "EVADED", life: .72, color: "#bcf1ff" });
      // One defensive reward per attack, including a multi-contact combination.
      if (!action.evadeRewarded) {
        this.watch("word", "dodge", actor, action.technique?.id || move);
        action.evadeRewarded = true; shiftSync(target, 5); shiftSync(actor, -3);
        target.contribution++; target.burst = clamp(target.burst + 8, 0, 100);
        this.react(target, "dodge", actor);
      }
      return false;
    }
    // An illusion takes the whole attack. The ground is everywhere at once and a
    // Soul Burst feels for the Soul, so neither is ever fooled.
    const fake = action.fooled || actor.ability.sees ? null : target.boosts?.find(b => b.decoys > 0);
    if (action.fooled) return false;
    if (fake && target.act?.move !== "guard" && move !== "signature" && this.attackFacts(actor, action).delivery !== "ground") {
      action.fooled = true; this.watch("word", "illusion", target, action.technique?.id || move); fake.decoys--; if (!fake.decoys) target.boosts = target.boosts.filter(b => b !== fake);
      target.vanish = .45; this.pop.push({ x: combatPose(target).x, text: "ILLUSION!", life: .9, color: "#ff8fc0" });
      target.burst = clamp(target.burst + 6, 0, 100); target.contribution++;
      return false;
    }
    // Transparent: whatever needs a body to hit goes right through. A Soul Burst feels for the Soul.
    if (move !== "signature" && ghostly(target) && this.attackFacts(actor, action).category === "Physical") {
      if (!action.through) { action.through = true; this.pop.push({ x: combatPose(target).x, text: "WENT THROUGH", life: .8, color: "#d9c4ff" }); this.tone(520, 260, .18, "sine", .04); }
      return false;
    }
    if (action.technique?.hex) return this.hex(actor, target, action);
    const counter = planted(action) && !action.throwing && runningIn(target.act);
    // A doll has nothing to flinch with.
    const rag = isDoll(target) && action.kind === "melee";
    // A punch that weighs nothing and a hand that weighs as much as a moon: whoever is being
    // crushed can't stop the one who does the crushing.
    const firm = rag || holdsFirm(target, action, counter) || Boolean(actor.heavy && target.act);
    const interruptible = !firm && (canInterrupt(target, action) || counter);
    const armored = firm || armorActive(target.act);
    const mine = this.mine(actor);
    let blocked = target.act?.move === "guard";
    const perfect = blocked && target.act.t <= COMBAT.perfectGuard;
    const odds = combatOdds(actor, target);
    // Spatial contact is authoritative. Sync affects strength/crit, never makes
    // an on-screen collision mysteriously miss or guarantees a spatial miss hits.
    const closing = action.basic && action.contactIndex >= action.contacts.length && action.kind === "melee" || action.basic && action.kind === "projectile" && action.shotIndex >= action.shots.length;
    const sore = easyToCrit(target), critical = !blocked && this.random() < Math.min(.20 + sore + sharp(actor), sore + odds.critical + (actor.ability.critical ?? 0) + sharp(actor) + (closing ? action.basic.gift?.critical ?? 0 : 0));
    let value = action.technique?.power ?? { strike: 11, heavy: 19, cast: 22, signature: 35 }[move];
    if (!Number.isFinite(value)) return false;
    if (action.basic?.worth) value *= action.basic.worth;
    // Heavy hands: his basic and charged attacks only. A move does what its card says.
    if (actor.id === "droplet" && !action.technique && ["heavy", "strike"].includes(move)) value += 3;
    const facts = this.attackFacts(actor, action), special = facts.category === "Special", foeForm = asStage(monari, target.id, target.stage);
    if (facts.hybrid) facts.element = landsAs(facts.element, twinOf(actor.id, action), foeForm);
    const attackStat = actor.stats[special ? "specialAttack" : "attack"];
    const defenseStat = target.stats[special ? "specialDefense" : "defense"];
    const modifier = elementMatchup(facts.element, foeForm);
    // Ability and move bonuses are read once, when the attack first connects, so
    // a combination carries one bonus through all of its hits.
    if (action.bonus === undefined) { action.bonus = attackBonus(actor, target, facts, this.skyType); this.watch("bonus", actor, target, action, facts, this.skyType, action.bonus); action.recoil = spendBoosts(actor, facts); }
    const growth = stagePower(actor) * stageRule(target).guard;
    // What has nothing to do with who is hitting whom: its own element or a borrowed one, open
    // wounds, stones in the way, an awakening, a top that keeps getting faster.
    if (action.share === undefined) action.share = (action.technique ? soulElement(elementsAt(monari, actor.id, actor.stage || 1), action.technique.element) : 1) * (action.speedUp ?? 1) * awakePower(actor, special) * (special && actor.spent?.left > 0 ? actor.spent.special : 1);
    const taken = damageTaken(target, actor, facts, this.skyType) * action.share * soreness(target, facts.element) * rockGuard(target), extras = action.bonus * growth * weatherBoost(this.skyType, facts.element) * terrainBoost(this.ground, facts.element) * taken;
    // Read once per attack, so every hit of a combination counts the same.
    if (action.punish === undefined) { action.punish = !blocked && target.open > 0; if (action.punish) target.open = 0; }
    const stale = COMBAT.stale[action.habit || 0], punish = action.punish ? COMBAT.punish : 1;
    // Carry fractional combo damage, rather than rounding every tap upward.
    const total = value * extras * damageScale(actor, target, attackStat, defenseStat) * COMBAT.pace * modifier * (critical ? 1.4 : 1) * (action.leap ? SKY.leap : 1) * (counter ? COMBAT.counterDamage : 1) * stale * punish * chainShare(action) * (special && action.astral ? ASTRAL_BLOOM.specialDamage : 1);
    const caught = gathering(target); action.damageRemainder = (action.damageRemainder ?? 0) + total * weight * (caught ? GATHER.hurt : 1);
    value = Math.floor(action.damageRemainder);
    action.damageRemainder -= value;
    const seen = { element: facts.element, category: facts.category, sky: this.skyType, ground: this.ground?.type || "", bonus: action.bonus, taken, critical, counter, weight, raw: total * weight, carried: value, sync: actor.rhythm, blocked: false, perfect, guardBonus: 1, habit: action.habit || 0, punish: action.punish };
    let guardBreak = false;
    if (blocked) {
      const wear = guardWear(value, target.act.technique, perfect);
      if (guardOf(target) <= wear) { blocked = false; guardBreak = true; this.breakGuard(target); }
      else {
        target.guard = guardOf(target) - wear;
        // Somebody who just keeps going loses the beat against a guard.
        if (action.chain && !action.outOfStep) { action.outOfStep = true; shiftSync(actor, -COMBAT.chainedIntoGuard * Math.min(3, action.chain)); }
        const guard = target.act.technique;
        const window = guard?.specialGuard;
        const phase = target.act.t / target.act.duration;
        const coiled = special && window && phase >= window.start && phase < window.end;
        const guardMultiplier = (guard?.guardReduction ?? 1) * (coiled ? window.multiplier : 1);
        seen.blocked = true; seen.guardBonus = (target.ability.guardDamage ?? 1) * guardMultiplier;
        value = Math.max(1, Math.round(value * (perfect ? .1 : .35) * (target.ability.guardDamage ?? 1) * guardMultiplier));
        if (!action.guardRewarded) {
          action.guardRewarded = true; target.contribution++; shiftSync(target, perfect ? 7 : 3);
          target.burst = clamp(target.burst + (perfect ? 12 : 5), 0, 100);
          if (perfect) target.aura = clamp(target.aura + 4, 0, target.auraMax);
          this.react(target, perfect ? "perfectGuard" : "guard", actor, action);
          if (perfect) this.react(target, "guard", actor, action);
        }
      }
    }
    if (counter) { actor.burst = clamp(actor.burst + 6, 0, 100); shiftSync(actor, 3); }
    if (!action.landed) {
      actor.contribution++; shiftSync(actor, blocked ? 1 : modifier > 1 ? 6 : 4);
      actor.burst = clamp(actor.burst + (move === "signature" ? 0 : blocked ? 2 : move === "strike" && !action.technique ? Math.round(8 * stale) : 14), 0, 100);
      if (!blocked) shiftSync(target, critical ? -14 : move === "heavy" || move === "signature" ? -8 : -3);
    }
    action.landed = true;
    // A clean (unguarded) contact is what lets a grab keep hold of its target.
    if (!blocked && !guardBreak) action.clean = true;
    // A training dummy shows what the hit would have done, and loses nothing.
    const shown=value;
    if(target.practice?.infiniteHP)value=0;
    if (value >= target.hp && target.hp > 0 && this.react(target, "faint", actor, action).survive) value = target.hp - 1;
    if (caught) { stopGather(target, { hit: true }); this.pop.push({ x: combatPose(target).x, text: "CAUGHT!", life: 1, color: "#ffe6a5", low: true }); }
    const hpBefore = target.hp; target.hp = Math.max(target.grows ? 1 : 0, target.hp - value);
    if (!blocked && beatDown(target, shown)) { this.watch("word", "landed", target); this.pop.push({ x: combatPose(target).x, text: "LANDED!", life: 1.1, color: "#ffe6a5" }); target.open = Math.max(target.open, .9); }
    this.watch("hp", target, target.hp - hpBefore, "hit"); this.watch("hit", actor, target, action, { ...seen, shown });
    if (value > 0 && action.technique?.drain && actor.hp > 0) {
      action.drained = (action.drained || 0) + value * action.technique.drain * healShare(actor); const gain = Math.min(actor.max - actor.hp, Math.floor(action.drained)); action.drained -= Math.floor(action.drained);
      if (gain > 0) { actor.hp += gain; this.watch("hp", actor, gain, "drain"); this.pop.push({ x: combatPose(actor).x, text: "+" + gain + " HP", life: .8, color: "#b9f5be" }); }
    }
    if (value > 0 && action.recoil && actor.hp > 0) { const was = actor.hp; actor.hp = Math.max(1, actor.hp - Math.round(value * action.recoil)); this.watch("hp", actor, actor.hp - was, "recoil"); }
    if (!blocked && !guardBreak && target.hp > 0 && action.technique?.curse && !action.cursed) { action.cursed = true; this.curse(actor, target, action.technique.curse); }
    if (!blocked && target.hp > 0 && (action.technique?.web || action.web)) target.webbed = 1.8;
    // Touching the doll: one curse for each attack, however many hits it has.
    if (rag && !blocked && !action.touched) { action.touched = true; this.curse(target, actor, 1); }
    if (value > 0 && !blocked && wakeUp(target)) this.pop.push({ x: combatPose(target).x, text: "WOKE UP", life: .9, color: "#cfe0ff", low: true });
    if (value > 0 && !blocked) {
      if (!action.told) { action.told = true; this.react(actor, "hit", target, action); if (target.hp > 0) this.react(target, "hurt", actor, action); }
      if (critical && !action.criticalTold) { action.criticalTold = true; this.react(actor, "critical", target, action); }
      if (counter && !action.counterTold) { action.counterTold = true; this.react(actor, "counter", target, action); }
    }
    // What a grown Monari's combination can leave behind (combos.js), on its last hit.
    const gift = !blocked && shown > 0 && closing && !action.gifted && action.basic.gift?.effect;
    if (gift) { action.gifted = true; if (this.random() < action.basic.gift.chance) this.inflict(actor, target, gift); }
    if(!blocked&&shown>0){const told=this.practice?.noConditions?[]:applyMoveEffect(actor,target,action,firm);this.watch("effect",actor,target,action,told,firm);for(const text of told)this.pop.push({x:combatPose(target).x,text,life:.9,color:"#e5b9ff"});
      const flash=this.practice?.noConditions?"":dazzle(target,action,()=>this.random(),this.skyType==="sun");if(flash)this.pop.push({x:combatPose(target).x,text:flash,life:1.1,color:"#fff3a8"});
      this.floor(target);
      if(action.technique?.push&&!action.pushApplied&&(!armored||interruptible)){action.pushApplied=true;this.haul(target,combatPose(target).x+action.dir*Math.min(.08,action.technique.push),.12,0,.10);}
      if(action.technique?.reel&&!action.pushApplied&&target.hp>0&&poiseOf(target.act)<3){action.pushApplied=true;action.pulledAt=action.t;const stop=combatPose(actor).x+action.dir*(.10+bodyOf(target)),far=Math.abs(combatPose(target).x-stop);this.haul(target,stop,Math.max(.16,far/1.5),.75,.42);target.drag.reel=true;}
    } target.hurt = blocked ? 0 : .25; target.flash = .12;
    const pos = combatPose(target);
    const text = guardBreak ? "GUARD BREAK" : !blocked && armored ? (interruptible ? "ARMOR BREAK" : rag ? "" : armorActive(target.act) ? "ARMORED" : "HELD FIRM") : perfect && blocked ? "PERFECT GUARD" : blocked ? "GUARD" : counter ? "COUNTER!" : action.punish ? "PUNISH!" : critical ? "CRITICAL" : "";
    this.pop.push({ x: pos.x, text: (text ? text + " " : "") + "−" + shown, detail: modifier > 1 ? "Super effective!" : modifier < 1 ? "Resisted" : "", life: .85,
      color: blocked ? "#bff3cd" : mine ? "#ffe6a5" : "#ffa29d" });
    const impactLife = rigImpactLife(actor.id, action);
    if (!action.technique?.slam || blocked) this.impacts.push({ id:actor.id, move, technique:techniqueIdentity(action.technique), x: pos.x, y: pos.y + COMBAT.bodyCenter, color: monari[actor.id].color, element: action.element, hue: action.hue,
      life: impactLife, duration: impactLife, kind: action.kind, n: action.contactIndex, dir: action.dir, blocked, twin: !blocked && twinOf(actor.id, action) ? [action.technique?.element || action.element, twinOf(actor.id, action)] : null });
    this.shake = move === "signature" ? 6 : move === "strike" ? 2 : 4;
    this.stop = Math.max(this.stop, weight < 1 ? .018 : .035);
    // One that should be felt: the whole picture stops for a moment.
    if (action.technique?.slam && !blocked) { this.stop = Math.max(this.stop, .11); this.shake = 9; action.slammed = action.t; }
    // First clean contact interrupts startup. Armor protects only its declared
    // window; earned contacts this tick still resolve as trades.
    if (!blocked && !guardBreak && interruptible) {
      this.interrupt(target, counter ? .5 : action.profile?.impact >= 2 ? .36 : .22);
      if (!counter) this.pop.push({ x: pos.x, text: "INTERRUPTED", life: .55, color: "#e4eafa" });
    }
    // A grab holds an unarmored target in place until its follow-up lands.
    if (action.technique?.hold && action.clean && !armored && !action.holding && target.hp > 0) {
      action.holding = true; this.interrupt(target, action.technique.hold);
      // A throw pins the target where it was caught until it is let go; it then
      // flies back to its own side and the landing is the last contact.
      if (action.technique.throwAt) {
        const release = Math.max(0, (action.throwAt - action.t / action.duration) * action.duration);
        target.pinned = release; target.returning = { from: pos.x, t: 0 }; target.lock = Math.max(target.lock, release + .45);
      }
    }
    this.tone(blocked ? 270 : 150, blocked ? 170 : 48, .15, "triangle", .08);
    return true;
  }
  update(dt) {
    if (this.loading || !Number.isFinite(dt) || dt <= 0) return;
    // Fixed step; stalls do not fast-forward a whole backgrounded match.
    this.accumulator += Math.min(dt, .25)*(this.practice?.speed??1);
    while (this.accumulator + 1e-10 >= COMBAT.tick) {
      this.accumulator -= COMBAT.tick; this.stepSimulation(COMBAT.tick);
    }
  }
  workHands(side, dt) {
    const hands = this.hands[side], actor = this[side];
    if (hands.charging) hands.charge = Math.min(1.3, hands.charge + dt);
    if (hands.queued) { const q = hands.queued; if (this.free(actor, q.input)) this.move(q.input, side); else if ((q.left -= dt) <= 0) hands.queued = null; }
    if (hands.guardWanted && !hands.guardHeld && !hands.queued && !hands.charging && !actor.act && this.free(actor, "guard") && canGuard(actor) && this.move("guard", side)) { hands.guardHeld = true; actor.act.t = Math.max(actor.act.t, COMBAT.perfectGuard + .01); }
    hands.swapLock = Math.max(0, hands.swapLock - dt);
  }
  // For the people who make the game (creator, Jan 2): the duel is won right here, and pays like one that
  // was fought. Nobody else ever gets the button (main.js), and a duel online has none.
  winNow() {
    if (this.over || this.loading || this.versus || this.kind === "online") return false; for (const a of [this.p, ...this.bench]) if (a.hp > 0) a.contribution = Math.max(a.contribution, a === this.p ? 10 : 4);
    while (this.enemyBench.length) { this.defeatedEnemies.push(this.e); this.e = this.enemyBench.shift(); this.rosterRevision++; }
    if (this.p.hp <= 0) return false; this.projectiles = []; this.p.act = this.e.act = null; this.e.hp = 0; this.tell = ""; this.tellLeft = this.stop = 0; this.started = this.skipped = true; this.over = "win"; this.endDelay = .45; return true;
  }
  stepSimulation(dt) {
    for(const a of [this.p,this.e]){maintainPractice(a,a.practice);if(a.morph){a.morph.t+=dt;if(a.morph.t>=MORPH_TIME)a.morph=null;}}
    if (this.stop > 0) { this.stop = Math.max(0, this.stop - dt); return; }
    this.clock += dt; this.shake = Math.max(0, this.shake - dt * 16); this.labelLeft -= dt;
    // It wakes between attacks, never in the middle of one.
    if (!this.over) for (const a of [this.p, this.e]) if (a.waking && a.hp > 0 && !a.act && !helpless(a)) this.wake(a);
    if (!this.over) { if (this.e.growing) this.grow(this.e); else if (this.e.grows && this.e.hp <= this.e.max * this.e.grows.at) this.callOut(this.e); }
    this.pop.forEach(x => x.life -= dt); this.pop = this.pop.filter(x => x.life > 0);
    this.impacts.forEach(x => x.life -= dt); this.impacts = this.impacts.filter(x => x.life > 0);
    if (this.over) {
      this.endDelay -= dt;
      // Two blades drawn along each other ring out.
      const won = KNOCKOUT_HOLD - this.endDelay - .3, victor = this.p.hp > 0 ? this.p : this.e;
      if (victor.hp > 0) for (const at of scrapesOf(bodyId(victor))) if (won >= at && won - dt < at) { this.tone(2100, 4600, .20, "sawtooth", .035); this.tone(3300, 6900, .34, "triangle", .06); this.tone(5200, 5000, .40, "sine", .03, .05); }
      for (const a of [this.p, this.e]) { tickFlight(a, dt); a.vanish = Math.max(0, (a.vanish || 0) - dt); a.flash = Math.max(0, a.flash - dt); a.hurt = Math.max(0, a.hurt - dt); }
      if (this.endDelay <= 0 && !this.reported) { this.reported = true; this.events.finish(this.over); }
      return;
    }
    for (const side of ["p", "e"]) this.workHands(side, dt);
    if (this.sky && (this.sky.left -= dt) <= 0) this.sky = null;
    if (this.ground && (this.ground.left -= dt) <= 0) this.ground = null;
    // The cold holds on for as long as the snow falls.
    for (const a of [this.p, this.e]) if (this.chilled(a) && a.hp > 0 && !this.practice?.noConditions && !(a.conditions.soaked?.left > 0)) a.conditions.slow = { ...a.conditions.slow, left: Math.max(a.conditions.slow?.left || 0, .25) };
    const before = new Map([this.p, this.e].map(a => [a, combatPose(a)]));
    for (const a of [this.p, this.e, ...this.bench,...this.enemyBench]) {
      const hurt=a.hp;if(!this.practice?.noConditions)tickConditions(a,dt,a===this.p||a===this.e);this.watch("hp",a,a.hp-hurt,"burn");
      maintainPractice(a,a.practice);
      a.formTime = Math.max(0, a.formTime - dt); if (a === this.p || a === this.e) this.tickAwake(a, dt);
      if (a.drained > 0) a.drained -= dt; if (a.spent) { a.spent.left -= dt; if (a.spent.left <= 0) a.spent = null; }
      if (a.revLeft > 0 && !a.act && (a.revLeft -= dt) <= 0) a.revs = 0;
      if (a.quickLeft > 0 && !a.act && (a.quickLeft -= dt) <= 0) a.quickShots = 0;
      a.cooldowns = a.cooldowns.map(t => Math.max(0, t - dt));
      const wasExhausted = a.basicLock > 0;
      a.basicLock = Math.max(0, a.basicLock - dt);
      if (wasExhausted && a.basicLock === 0) a.basicCount = 0;
      const basicActive = a.act && !a.act.technique && ["strike", "heavy"].includes(a.act.move);
      if (!basicActive) a.basicRest += dt;
      if (a.basicLock <= 0 && a.basicRest >= COMBAT.basicReset) a.basicCount = 0;
      a.stepLock = Math.max(0, a.stepLock - dt); if (a.act?.move !== "step" && a.stepLock <= 0 && a.stepCount && (a.stepIdle += dt) >= (a.stepCount >= COMBAT.stepLimit ? 0 : COMBAT.stepReset)) a.stepCount = 0; a.lock = Math.max(0, a.lock - dt);
      a.staggerImmune = Math.max(0, a.staggerImmune - dt);
      a.open = Math.max(0, a.open - dt); tickFlight(a, dt);
      if (a.echoes?.length) { for (const e of a.echoes) e.act.t += dt; a.echoes = a.echoes.filter(e => e.act.t < e.act.duration); }
      if ((a === this.p || a === this.e) && tickSky(a, dt) && this.clock > 1) this.pop.push({ x: combatPose(a).x, text: "IN THE AIR", life: .9, color: "#cfeaff", low: true });
      a.vanish = Math.max(0, (a.vanish || 0) - dt); a.hurt = Math.max(0, a.hurt - dt); a.flash = Math.max(0, a.flash - dt);
      a.pinned = Math.max(0, (a.pinned || 0) - dt); a.webbed = Math.max(0, (a.webbed || 0) - dt);
      if (a.drag && (a.drag.t += dt) >= a.drag.time + a.drag.hold) { a.returning = { from: a.drag.to, t: 0, back: a.drag.reel === true }; a.drag = null; }
      a.heavy = (a === this.p || a === this.e) && pressed(this.zones, a);
      if (a.returning && !a.pinned) { a.returning.t += dt; if (a.returning.t >= .3) a.returning = null; }
      tickBoosts(a, dt); a.stageLock = Math.max(0, a.stageLock - dt); a.exhausted = Math.max(0, a.exhausted - dt);
      tickGuard(a, dt);
      if (a.gather && a.hp > 0 && Math.floor(a.gather.t * 5) !== Math.floor((a.gather.t - dt) * 5)) this.tone(150 + 260 * a.aura / a.auraMax, 210 + 380 * a.aura / a.auraMax, .24, "triangle", .035);
      if (tickGather(a, dt)) { this.tone(520, 1040, .22, "sine", .07); this.pop.push({ x: combatPose(a).x, text: "AURA CHARGED", life: .9, color: "#bfe0ff", low: true }); }
      a.aura = Math.min(a.auraMax, a.aura + dt * auraRegen(monari[a.id].stats.aura) * auraPace(a, dt) * (a.drained > 0 ? 0 : 1) * stageRegen(a) * steadyBonus(a, "regen", this.skyType) * (this.chilled(a) ? WEATHER.snow.chill.regen : 1));
      const mending = a.hp > 0 && (a === this.p || a === this.e) ? steadyBonus(a, "mend", this.skyType) : 0;
      if (mending) { a.mend += a.max * mending * healShare(a) * dt; const n = Math.floor(a.mend); a.mend -= n; const was = a.hp; a.hp = Math.min(a.max, a.hp + n); this.watch("hp", a, a.hp - was, "mend"); }
      const above = stepsAbove(a);
      if (above && this.started && !a.practice?.lockSync) {
        a.rhythm = Math.max(0, a.rhythm - ASCENSION.syncDrain * above * dt);
        if (!a.act && a.hp > 0 && a.rhythm < ASCENSION.breakSync) this.changeStage(a, a.anchor, true);
      }
      if (this.started && !above && a.rhythm < startingSync(a.bondLevel)) a.rhythm = Math.min(startingSync(a.bondLevel), a.rhythm + dt * (.3 + a.bondLevel * .12) * (a.ability.syncRecovery ?? 1));
    }
    if (this.zones?.length) this.zones = tickZones(this.zones, dt, owner => owner === this.p ? this.e : owner === this.e ? this.p : null, (z, foe) => this.zoneReach(z, foe)).filter(z => z.owner === this.p || z.owner === this.e);
    const pending = [], finished = [];
    // Advance BOTH poses before evaluating contact; array order cannot teleport targets.
    for (const a of [this.p, this.e]) {
      if (!a.act||a.hp<=0) continue;
      const act = a.act;
      const speed = a.stats.speed;
      if (act.kind === "melee" && act.phase === "startup" && act.t / act.duration >= .18) act.phase = "approach";
      const pace = act.move === "signature" ? "signature" : act.technique ? "technique" : act.move === "heavy" ? "heavy" : "";
      if (act.kind === "melee" && act.phase === "approach" && act.technique?.behind) {
        // It isn't running at anybody: it leaves, and comes back in on the other side.
        const foe = a === this.p ? this.e : this.p;
        if (stalk(act, foe.homeX, dt * (pressed(this.zones, a) ? GRAVITY.pace : 1))) { act.phase = "attack"; act.t = Math.max(act.t, act.contact * act.duration - COMBAT.arrival.technique); }
      } else if (act.kind === "melee" && act.phase === "approach") {
        const opponent = a === this.p ? this.e : this.p;
        const target = before.get(opponent), desiredGap = act.profile.reach + bodyOf(opponent) - .008;
        const gap = (target.x - act.positionX) * act.dir - (act.stray || 0);
        const remaining = Math.max(0, act.profile.travel - act.travelled);
        const travel = Math.min(Math.max(0, gap - desiredGap), remaining, (act.profile.swift ? act.profile.swift * wadingScale(a) : Math.max(approachSpeed(speed) * (act.profile.approachSpeed??1), act.profile.pace ?? 0) * movementScale(a, this.skyType)) * (pressed(this.zones, a) ? GRAVITY.speed : 1) * dt / runSlow(this.far, Math.max(0, (act.positionX - a.homeX) * act.dir) + Math.max(0, (opponent.homeX - target.x) * act.dir)));
        act.positionX += act.dir * travel; act.travelled += travel; act.approachTime += dt;
        if (gap <= desiredGap + .003 || remaining <= .001 || act.approachTime >= 1.1 + this.far * 4) {
          act.phase = "attack";
          // It is there, so it strikes: no pause on the doorstep.
          if (pace) act.t = Math.max(act.t, act.contact * act.duration - COMBAT.arrival[pace]);
        }
      } else {
        // Speed gives bounded startup advantage. Contact/recovery cels retain
        // their authored cadence; move startup still matters independently.
        // Nobody stands there thinking: whatever it is, it launches (combat-rules.js).
        const rush = launchRate(act), starting = act.kind === "melee" && act.phase === "startup" && !planted(act);
        act.t += dt * (pressed(this.zones, a) ? GRAVITY.pace : 1) * (this.chilled(a) ? WEATHER.snow.chill.pace : 1) * (act.contactIndex === 0 && act.t / act.duration < act.contact ? 1 / speedRecovery(speed) : 1) * rush;
        // How long ago it did what it came to do (flow.js).
        if (act.kind === "projectile" ? act.shotIndex >= act.shots.length : act.hit && act.contactIndex >= act.contacts.length) act.after = (act.after ?? 0) + dt;
        // The start of a run never steps over the run itself, however fast it goes.
        if (starting) act.t = Math.min(act.t, .18 * act.duration + 1e-6);
        if (act.hover && holdHover(act, dt) === "end") this.pop.push({ x: combatPose(a).x, text: "TIME’S UP", life: .9, color: "#cfe0ff" });
      }
      if (act.move === "guard") {
        act.heldTime = (act.heldTime ?? 0) + dt;
        if (guardOf(a) <= 0) { this.breakGuard(a); continue; }
        // A person's guard is up exactly as long as the button is down. An opponent has no button.
        if ((a === this.p || this.versus) && !act.technique) { if (lowered(a, this.hands[this.sideOf(a)].guardHeld)) { a.act = null; a.lock = 0; a.x = a.homeX; continue; } act.t = Math.min(act.t, act.duration * .75); }
        else if (!act.technique?.specialGuard && (a === this.p || this.versus ? this.hands[this.sideOf(a)].guardHeld : keepsGuard(this))) act.t = Math.min(act.t, act.duration * .75);
      }
    }
    const pPos = combatPose(this.p), ePos = combatPose(this.e);
    if (pPos.x > ePos.x - .15 && ![this.p, this.e].some(a => a.act?.technique?.behind)) {
      const middle = (pPos.x + ePos.x) / 2;
      for (const [actor, x] of [[this.p, middle - .075], [this.e, middle + .075]]) {
        if (actor.act?.kind === "melee" && actor.act.phase === "approach") {
          actor.act.positionX = x; actor.act.phase = "attack";
          const a = actor.act, lead = a.move === "signature" ? COMBAT.arrival.signature : a.technique ? COMBAT.arrival.technique : a.move === "heavy" ? COMBAT.arrival.heavy : 0;
          if (lead) a.t = Math.max(a.t, a.contact * a.duration - lead);
        }
      }
    }
    for (const [a, b] of [[this.p, this.e], [this.e, this.p]]) {
      const act = a.act; if (!act||a.hp<=0) continue;
      const t = act.t / act.duration;
      if(act.kind==='support'&&!act.hit&&t>=act.contact){
        act.hit=true;act.contactIndex=1;const was={hp:a.hp,aura:a.aura,share:act.technique?.item?1:healShare(a)},skyWas=this.skyType;const help=act.technique,share=(this.skyType==='sun'&&help.sunHeal)||help.heal||0,heal=Math.min(a.max-a.hp,Math.round(a.max*share*(a.ability.healing??1)*was.share));
        const say=(text,n)=>this.pop.push({x:combatPose(a).x,text,life:.9-n*.1,color:'#b9f5be'});
        a.hp+=heal;this.watch("hp",a,heal,"heal");if(heal>0){a.contribution++;say('+'+heal+' HP',0);}else if(share&&!help.boost&&!help.weather&&!help.cleanse)say('HP FULL',2);
        if(help.cleanse&&cleanse(a))say('CLEANSED',1);
        if(help.aura)a.aura=Math.min(a.auraMax,a.aura+help.aura);
        if(help.sync)shiftSync(a,help.sync);
        if(help.boost){addBoost(a,{...help.boost},help.name);say(help.name.toUpperCase(),1);}
        if(help.weather)this.setSky(help.weather,a);
        this.helpTeam(a,help,say);
        if(help.item){this.itemUsed=help.item;this.events.item?.(help.item);}
        this.watch("support",a,act,was,skyWas);
      }
      if (act.kind === "projectile") {
       while(act.shotIndex<act.shots.length&&t>=act.shots[act.shotIndex]){
        act.shotIndex++;
        if(this.skyOf(a,act)&&act.shotIndex===act.shots.length)this.setSky(this.skyOf(a,act),a);
        act.released = true; if (act.hover) act.hover.go = false;
        if (a.id === "uvee" && act.move === "signature" && (a.stage || 1) === 1) {
          a.formTime = ASTRAL_BLOOM.duration; act.astral = blooming(a);
          this.label = "Astral Bloom · 8 seconds"; this.labelLeft = 1.5;
        }
        const pos = combatPose(a), aim = combatPose(b);
        const dir = act.dir;
        // Aim once on release. No invisible homing after the target moves.
        const x = pos.x + dir * .10, y = pos.y + COMBAT.bodyCenter;
        const speed = act.hover ? 1.05 : shotSpeed(act.technique);
        const travel = Math.max(.12, Math.abs(aim.x - x) / speed);
        this.projectiles.push({ actor: a, side: a === this.p ? "player" : "enemy", action: act.technique?.seasons ? seasonOf(act, act.shotIndex - 1) : act, x, y, vx: dir * speed,
          vy: (aim.y + COMBAT.bodyCenter + (act.stray ? .30 : 0) - y) / travel, stray: Boolean(act.stray), radius: projectileRadiusFor(a.id, act.technique), distance: 0, reach: Math.abs(aim.x - x), muzzle: muzzleAt(skinOf(a), act, a.basicCount, act.shotIndex - 1), maxDistance: act.hover ? 1.3 : .78, life: 1.5,weight: act.hover?.weight ?? act.plan?.hitWeight ?? 1/act.shots.length, n: (act.fired = (act.fired ?? -1) + 1), cannon: this.cannonOf(a, act), orb: act.hover ? "beam" : this.orbsOf(a, act) ? act.motion === "breath" ? "ray" : "ball" : "" });
       }
      } else if (act.kind === "melee" || act.kind === "area") {
        while (act.contactIndex < act.contacts.length && t >= act.contacts[act.contactIndex]) {
          // A shadow that was swatted out of the air doesn't arrive.
          if (act.popped?.[act.contactIndex] !== undefined) { act.contactIndex++; act.hit = true; if (act.contactIndex === act.contacts.length && !act.landed) this.leaveOpen(a, act); continue; }
          const thrown = act.holding && act.throwAt && act.contactIndex > 0;
          const gone = act.technique?.behind && ranOff(b, combatPose(b).x, act.from ?? act.dir); if (gone) act.aimX = b.homeX;
          const touches = !gone && (thrown || (act.kind === "melee" ? meleeTouches(a, b, act) : areaTouches(b, act)));
          // A planted strike that finds nobody yet stays live for a moment.
          if (!touches && act.liveUntil && !act.landed && t < act.liveUntil && t < 1) break;
          if (touches && act.liveUntil && !act.landed && t > act.contacts[act.contactIndex] + .02) {
            const late = t - act.contacts[act.contactIndex];
            act.contacts = act.contacts.map((at, i) => i < act.contactIndex ? at : Math.min(.96, at + late)); act.contact = act.contacts[0];
            if (act.throwAt) act.throwAt += late;
          }
          if (thrown) act.throwing = true;
          act.contactIndex++; act.hit = true;
          if (act.basic?.last && act.contactIndex === act.contacts.length) act.element = act.basic.last;
          if(this.skyOf(a,act)&&act.contactIndex===act.contacts.length)this.setSky(this.skyOf(a,act),a);
          if (touches) pending.push([a, b, act.move, act, act.plan ? act.plan.kind === "area" ? 1 : act.plan.hitWeight : 1 / act.contacts.length]);
          else if (act.contactIndex === act.contacts.length && !act.landed && !act.finale?.length) { this.miss(a, act.aimX); this.leaveOpen(a, act); }
        }
      }
      if (act.finale) this.closeBurst(a, b, act, t, pending);
      if (t >= 1) finished.push([a, act]);
    }
    for (const shot of this.projectiles) {
      const old = { x: shot.x, y: shot.y }, target = shot.side === "player" ? this.e : this.p;
      const speed = length(shot.vx, shot.vy);
      const slow = flySlow(this.far), flightTime = Math.min(dt / slow, Math.max(0, shot.maxDistance - shot.distance) / speed);
      shot.x += shot.vx * flightTime; shot.y += shot.vy * flightTime; shot.life -= dt / slow;
      shot.distance += speed * flightTime;
      if (projectileTouches(old, shot, before.get(target) ?? combatPose(target), combatPose(target), shot.radius, bodyOf(target))) {
        const mirror = target.act?.technique?.id === "uvee-mirror-veil";
        const guardTime = target.act?.t ?? 0;
        if (mirror && !shot.reflected && guardTime >= ASTRAL_BLOOM.reflectStart && guardTime <= ASTRAL_BLOOM.reflectEnd) {
          shot.reflected = true; shot.actor = target; shot.side = target === this.p ? "player" : "enemy";
          shot.action = {...shot.action, landed:false, damageRemainder:0, astral:blooming(target),
            technique:{...shot.action.technique, category:"Special", power:(shot.action.technique?.power ?? 22) * .75}};
          shot.vx *= -1; shot.vy *= -1; shot.distance = 0; shot.life = 1.5;
          const pos = combatPose(target); shot.x = pos.x + Math.sign(shot.vx) * .12;
          shot.y = pos.y + COMBAT.bodyCenter;
          this.pop.push({x:pos.x,text:"REFLECT",life:.8,color:"#e5c9ff"});
          target.burst = Math.min(100, target.burst + 8); target.contribution++;
          continue;
        }
        pending.push([shot.actor, target, shot.action.move, shot.action, shot.weight??1]); shot.life = 0; shot.resolved = true;
      } else if (shot.x < -.06 || shot.x > 1.06 || shot.orb === "beam" && shot.y < -.02 || shot.life <= 0 || shot.distance >= shot.maxDistance) { shot.life = 0; this.miss(shot.actor, clamp(shot.x, .1, .9), shot.action); }
    }
    this.beams = [...(this.beams || []).filter(b => (b.left -= dt) > 0), ...this.projectiles.filter(s => s.life <= 0 && (["beam", "ray"].includes(s.orb) || s.zapTo)).map(shot => ({ shot, left: .22 }))];
    this.projectiles = this.projectiles.filter(s => s.life > 0);
    // Contacts already earned in this tick can trade, even when the first is lethal.
    for (const args of pending) this.damage(...args);
    for (const [a, , , act] of pending) if (a.act === act && act.kind !== "projectile" && act.contactIndex >= act.contacts.length && act.landed && (act.finaleIndex ?? 0) >= (act.finale?.length ?? 0)) this.leaveOpen(a, act);
    this.watch("tick");
    for (const [a, act] of finished) if (a.act === act) {
      a.act = null;
      const basic = !act.technique && ["strike", "heavy"].includes(act.move);
      // Techniques have their own slot cooldown; no extra global cooldown.
      a.lock = act.opened ? COMBAT.openLock : act.technique || basic ? 0 : COMBAT.recovery[act.move] * speedRecovery(a.stats.speed);
      this.restBasic(a, act);
      a.x = a.homeX;
    }
    if(this.e.grows&&this.e.hp<=0)this.e.hp=1;
    if(this.p.hp<=0||this.e.hp<=0){
      // Nobody is left hanging in the air with a Soul Burst that has no target anymore.
      for(const a of [this.p,this.e])if(a.act?.hover&&a.hp>0){a.aloft={left:FLIGHT.rise,time:9,height:a.act.hover.height};a.act=null;}
      const playerAlive=this.p.hp>0||this.bench.some(a=>a.hp>0),enemyAlive=this.e.hp>0||this.enemyBench.some(a=>a.hp>0);
      if(!playerAlive||!enemyAlive){
        this.over=playerAlive&&!enemyAlive?'win':this.versus&&!enemyAlive?'draw':'lose';this.endDelay=KNOCKOUT_HOLD;this.tell='';this.tellLeft=0;
        if(!playerAlive&&!enemyAlive){this.label='Double knockout · rematch';this.labelLeft=2;}return;
      }
      const names=[],fresh=[];
      if(this.p.hp<=0){const incoming=this.bench.splice(this.bench.findIndex(a=>a.hp>0),1)[0];this.bench.push(this.p);this.p=incoming;names.push((this.view==='p'?'Your ':'')+monari[incoming.id].name);fresh.push(this.p);}
      if(this.e.hp<=0){this.defeatedEnemies.push(this.e);lineUp(this);this.e=this.enemyBench.shift();names.push((this.view==='e'?'Your ':'')+monari[this.e.id].name);fresh.push(this.e);}
      for(const a of [this.p,this.e]){a.act=null;a.returning=null;a.drag=null;a.x=a.homeX;a.lock=.65;}for(const f of fresh)this.openGift(f);
      for(const side of this.versus?["p","e"]:["p"]){this.cancelCharge(side);this.hands[side].guardHeld=false;}this.projectiles=[];this.tell='';this.tellLeft=0;this.ai=.85;this.brain={};this.stop=.35;this.rosterRevision++;
      this.watch("word","next",null,this.p.id,this.e.id);
      this.label=names.join(' / ')+' takes the field';this.labelLeft=1.4;return;
    }
    if (!this.started || this.versus) return;
    if(this.practice?.behavior==='idle')return;
    if(this.practice?.behavior==='guard'){if(this.ready(this.e))this.startAction(this.e,'guard');return;}
    if (this.e.act?.hover) thinkHover(this.e.act, this.p, this.random, dt, SKILL[this.skill]?.smart ?? .5);
    think(this, dt);
  }
  // The later acts of a Soul Burst (bursts.js): blasts after the rush, and the grand ending
  // under whoever is standing on the mark. They are attacks of their own, so each one can be
  // dodged or guarded.
  closeBurst(a, b, act, t, pending) {
    const next = act.finale[act.finaleIndex];
    if (next?.type === "end" && !act.marked && t >= next.at - .62 / act.duration) { act.marked = true; act.markX = combatPose(b).x; act.endAt = next.at; }
    while (act.finaleIndex < act.finale.length && t >= act.finale[act.finaleIndex].at) {
      const part = act.finale[act.finaleIndex++], again = { ...act, plan: null, finale: null, basic: null, landed: false, clean: false, opened: true, evadeRewarded: false, fooled: false, damageRemainder: 0, contactIndex: 1, contacts: [part.at] };
      if (part.type === "shot") {
        const pos = combatPose(a), aim = combatPose(b), x = pos.x + act.dir * .10, y = pos.y + COMBAT.bodyCenter, speed = COMBAT.projectileSpeed * 1.15, travel = Math.max(.12, Math.abs(aim.x - x) / speed);
        Object.assign(again, { kind: "projectile", motion: act.plan.shotMotion, released: true, shots: [part.at], shotIndex: 1 });
        this.projectiles.push({ actor: a, side: a === this.p ? "player" : "enemy", action: again, x, y, vx: act.dir * speed, vy: (aim.y + COMBAT.bodyCenter - y) / travel, radius: projectileRadiusFor(a.id, null), distance: 0, reach: Math.abs(aim.x - x), muzzle: muzzleAt(skinOf(a), act, 1, act.contacts.length + part.n), maxDistance: .95, life: 1.6, weight: part.weight, n: part.n, cannon: "", orb: "" });
        this.tone(300, 120, .16, "sawtooth", .05);
      } else {
        Object.assign(again, { kind: "area", aimX: act.markX ?? combatPose(b).x }); act.ended = this.clock; this.shake = 9;
        if (areaTouches(b, again)) pending.push([a, b, "signature", again, part.weight]);
        else if (!act.landed) { this.miss(a, again.aimX, act); this.leaveOpen(a, act); }
      }
    }
  }
  // Is a move that helps itself worth an opponent's turn right now?
  worthIt(actor, t) {
    if (needsStage(actor, t)) return false;
    if (t.kind !== "support") return true;
    const team = actor === this.p ? this.bench : this.enemyBench;
    if (t.revive) return this.canRevive(actor) && actor.hp < actor.max * .3;
    if (t.gift) return !this.gifts?.[actor === this.p ? "p" : "e"] && team.some(a => a.hp > 0) && (actor.hp < actor.max * .6 || Boolean(this.teamwork && actor === this.e && hurtMate(team)));
    if (t.terrain) return this.ground?.type !== t.terrain && [actor, ...team].some(a => a.hp > 0 && a.techniques.some(m => m.power && m.element.toLowerCase() === t.terrain));
    if (t.zone) return !this.zones?.some(z => z.owner === actor && z.type === t.zone.type) && actor.hp > actor.max * .15 && (t.zone.type !== "flash" || Math.abs(combatPose(this.p).x - combatPose(this.e).x) < t.zone.radius);
    if (t.flight) return !flying(actor) && this.beat % 2 === 0;
    if (t.rally) return !actor.boosts.some(b => b.name === t.name);
    if (t.heal >= .1) return actor.hp < actor.max * .72;
    if (t.weather) return this.skyType !== t.weather && this.beat % 2 === 0;
    return !actor.boosts.some(b => b.name === t.name) && actor.hp > actor.max * .25;
  }
  // Which body pose a choreographed fighter shows right now; null keeps the
  // authored clip. Astral Bloom has its own drawings of the same poses.
  chargeOf(actor) { const hands = this.hands[this.sideOf(actor)]; return hands.charging ? hands.charge : -1; }
  bodyPose(actor, enemy, skin) {
    if (!choreographed(skin)) return null;
    const who = bodyId(actor);
    const side = actor === this.p ? 0 : 1;
    if (this.over) {
      const since = KNOCKOUT_HOLD - this.endDelay;
      if (actor.hp <= 0) return restPose(who, { clock: this.clock, down: since, side });
      if (enemy.hp <= 0 && since > .3) return restPose(who, { clock: this.clock, won: since - .3, side });
    }
    if (actor.act) return actionPose(who, actor.act, actor.basicCount);
    return restPose(who, { clock: this.clock, side, air: flying(actor), hurt: actor.conditions?.stun?.prison ? .2 : actor.conditions?.sleep?.left > 0 ? Math.max(.12, actor.hurt) : actor.hurt, reeling: actor.returning && !actor.returning.back ? actor.returning.t : -1, hopping: actor.returning?.back ? actor.returning.t / .3 : -1,
      charging: this.chargeOf(actor), gathering: actor.gather?.t ?? -1 });
  }
  // What the eye sees of a shot: a straight line out of the mouth, the palm or the tail that
  // threw it, to the body it is aimed at. A big Monari aims down at a small one. What it can
  // touch is still decided by the simulation; both arrive together.
  flightOf(shot, x, y, r, { screenX, inward, rise, horizon, size, enemy }) {
    if (shot.reflected || !shot.muzzle) return { x, y };
    const side = Math.sign(shot.vx) || 1, skin = skinOf(shot.actor), cel = size * battleVisualScale(skin);
    const from = shot.seen ||= { x: screenX(combatPose(shot.actor).x) + inward(shot.actor) + side * shot.muzzle.x * cel, y: horizon - rise(shot.actor) - shot.muzzle.up * cel };
    const goal = horizon - (shot.stray ? size * .62 : 0) - rise(enemy) - size * battleVisualScale(skinOf(enemy)) * .33, k = clamp(shot.distance / Math.max(.12, shot.reach || .45), 0, 1.25), motion = shot.action.technique?.motion || shot.action.motion;
    const near = clamp(shot.distance / .12, 0, 1), px = side > 0 ? Math.max(from.x, from.x + (x - from.x) * near) : Math.min(from.x, from.x + (x - from.x) * near);
    // Waves roll along the ground instead of flying at somebody.
    if (motion === "wave") { const s = clamp(shot.distance / .20, 0, 1); return { x: px, y: from.y + (y - from.y) * s * s * (3 - 2 * s), flown: Math.abs(px - from.x) / r, k, size, span: Math.abs(goal - from.y) + Math.abs(px - from.x) + size }; }
    const py = from.y + (goal - from.y) * k, tx = screenX(combatPose(enemy).x) + inward(enemy);
    return { x: px, y: py, k, size, span: Math.max(size * .5, Math.abs(tx - from.x)), flown: Math.hypot(px - from.x, py - from.y) / r + .4, angle: clamp(Math.atan2(goal - from.y, Math.max(size * .3, Math.abs(tx - from.x))), -.9, .9) * side };
  }
  drawPose(ctx, image, pose, { actor, x, y, dir, tilt, size, ground }) {
    // A leap stays on the screen, however tall the one leaping is.
    const height = pose.dy > .06 ? Math.min(pose.dy * size, Math.max(size * .08, y - size * .84)) : pose.dy * size;
    // Where the drawing is, for whatever else is on the screen (main.js moves the cards out of its way).
    const head = tipOf(skinOf(actor), pose.clip?.slice(-1) + (pose.frame + 1), "up"); actor.box = { left: x + (dir * pose.dx - .30) * size, right: x + (dir * pose.dx + .30) * size, top: y - height - (head?.up ?? .8) * size * pose.sy };
    const body = size * .27, lift = Math.max(0, (ground - y + height) / size);
    ctx.save();
    ctx.translate(x + dir * pose.dx * size, ground + size * .009);
    const spread = Math.max(.45, 1 - lift * 1.2);
    ctx.scale(size * .28 * spread, size * .045 * spread);
    const shade = ctx.createRadialGradient(0, 0, .05, 0, 0, 1);
    shade.addColorStop(0, "rgba(31,21,54,.52)"); shade.addColorStop(.55, "rgba(39,31,56,.28)"); shade.addColorStop(1, "rgba(38,23,52,0)");
    ctx.fillStyle = shade; ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
    ctx.save();
    // A digger disappears into the ground instead of sliding over it.
    if (pose.dy < -.08) { ctx.beginPath(); ctx.rect(x - size, ground - size * 2, size * 2, size * 2); ctx.clip(); }
    if (actor.formTime > 0) { ctx.shadowColor = "#d29aff"; ctx.shadowBlur = Math.max(7, size * .03); }
    if (stepsAbove(actor)) { ctx.shadowColor = monari[actor.id].color; ctx.shadowBlur = Math.max(6, size * (.022 + .008 * Math.sin(this.clock * 5))); }
    if (armorActive(actor.act)) { ctx.shadowColor = "#ffe5a0"; ctx.shadowBlur = Math.max(5, size * .025); }
    const shell = shellStrength(actor.act), wrap = front => { ctx.save(); ctx.scale(dir * size, size); drawShell(ctx, actor.act.technique.shell, Math.min(.62, head?.up ?? .5), this.clock, shell, front, skinOf(actor), pose.clip?.slice(-1) + (pose.frame + 1)); ctx.restore(); };
    const gale = actor.act?.technique?.gale ? whirling(bodyId(actor), actor.act) : null, blow = front => { ctx.save(); ctx.scale(dir * size, size); drawBladeGale(ctx, this.clock, gale.age, gale.left, front); ctx.restore(); };
    const wings = AURA_WINGS[skinOf(actor)] ? wingsOf(skinOf(actor), actor, this.clock) : null;
    const stamp = (back, alpha) => {
      ctx.save();
      ctx.globalAlpha *= alpha * (pose.fade ?? 1);
      ctx.translate(x + dir * (pose.dx - back) * size, y - height);
      if (tilt || pose.rot) { ctx.translate(0, -body); ctx.rotate(tilt + dir * pose.rot); ctx.translate(0, body); }
      ctx.scale(pose.sx, pose.sy);
      const armed = alpha === 1 && usesBlades(actor, actor.act), blades = layer => { ctx.save(); ctx.scale(dir * size, size); drawBlades(ctx, actor, pose, this.clock, layer); ctx.restore(); };
      const skates = wheelsOf(skinOf(actor), pose), roll = skates && (actor.act?.phase === "approach" || pose.clip === "pose-r" ? 1 : actor.act ? .5 : 0), wheels = layer => { ctx.save(); ctx.scale(dir * size, size); drawWheels(ctx, skinOf(actor), pose, this.clock, roll, layer); ctx.restore(); };
      if (skates && alpha === 1) wheels(0);
      if (armed) blades(0);
      if (alpha === 1 && wings) { ctx.save(); ctx.scale(dir * size, size); drawAuraWings(ctx, wings, pose, this.clock, (n, grow) => { const wing = creature(skinOf(actor), "pose-t", n - 1); if (wing) drawCel(ctx, wing, MONARI_FRAME, 0, grow * (MONARI_FRAME.footY / 512 - 440 / 768), grow, 1); }); ctx.restore(); }
      if (gale && alpha === 1) blow(false);
      if (alpha === 1 && shell > .02) wrap(false);
      drawCel(ctx, image, MONARI_FRAME, 0, 0, size, dir);
      if (skates && alpha === 1) wheels(1);
      if (armed) blades(1);
      if (gale && alpha === 1) blow(true);
      if (alpha === 1 && shell > .02) wrap(true);
      ctx.restore();
    };
    for (const g of copiesOf(actor, this.clock)) {
      ctx.save(); ctx.globalAlpha *= g.alpha;
      if (drawGhost(ctx, skinOf(actor), g, x + dir * (pose.dx + g.x) * size, y - Math.max(0, height) * .5 - g.y * size, size, dir)) { ctx.restore(); continue; }
      drawCel(ctx, solid(image, actor.id === "wispiki" ? "#ff2e84" : "#8b3dff"), MONARI_FRAME, x + dir * (pose.dx + g.x) * size, y - height - g.y * size, size * g.scale * 1.05, dir * g.face);
      drawCel(ctx, solid(image, "#1d0b2c"), MONARI_FRAME, x + dir * (pose.dx + g.x) * size, y - height - g.y * size - size * .004, size * g.scale, dir * g.face);
      ctx.restore();
    }
    // A shadow on the floor with two eyes in it, until it comes back up behind you.
    if (actor.act?.technique?.blink && !actor.act.technique.behind && actor.act.phase === "approach") {
      ctx.translate(x + dir * pose.dx * size, ground); ctx.scale(dir * size, size); const wob = Math.sin(this.clock * 21) * .02;
      for (const [grow, tint, alpha] of [[1.16, "#8b3dff", .8], [1, "#12061f", 1]]) { ctx.globalAlpha = alpha; ctx.fillStyle = tint; ctx.beginPath(); ctx.moveTo(-.62 * grow, .01); ctx.quadraticCurveTo(-.30, -.05 * grow + wob, -.12, -.13 * grow); ctx.quadraticCurveTo(.06, -.25 * grow - wob, .24 * grow, -.10 * grow); ctx.quadraticCurveTo(.34 * grow, -.02, .30 * grow, .03); ctx.quadraticCurveTo(-.1, .07 * grow, -.62 * grow, .01); ctx.fill(); }
      ctx.globalAlpha = 1; ctx.fillStyle = "#f4d6ff"; for (const ex of [.03, .14]) { ctx.beginPath(); ctx.ellipse(ex, -.10, .030, .014, .35, 0, Math.PI * 2); ctx.fill(); }
      for (let i = 0; i < 6; i++) { const q = (this.clock * 2.4 + i / 6) % 1; ctx.globalAlpha = .7 * (1 - q); ctx.fillStyle = i % 2 ? "#8b3dff" : "#12061f"; ctx.beginPath(); ctx.arc(-.2 - q * .6, -.03 - q * .14 * (i % 3), .045 * (1 - q * .6), 0, Math.PI * 2); ctx.fill(); }
      ctx.restore(); return;
    }
    // Burning in its own colour: the shape of the body, twice, a little bigger and never still.
    const rim = RIM[actor.boosts?.find(b => RIM[b.hue])?.hue];
    if (rim) for (const [tint, wide, high] of rim) {
      const shape = solid(image, tint), spin = tilt + dir * pose.rot;
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * Math.PI * 2 + .3, lick = .5 + .5 * Math.sin(this.clock * 15 + i * 2.3), ox = Math.cos(a) * wide * size, oy = Math.sin(a) * wide * size * .8 - (Math.sin(a) < .2 ? high * size * lick * .6 : 0);
        ctx.save(); ctx.translate(x + dir * pose.dx * size + ox, y - height + Math.min(oy, size * .012)); if (spin) { ctx.translate(0, -body); ctx.rotate(spin); ctx.translate(0, body); } ctx.scale(pose.sx, pose.sy * (1 + high * .5 * lick)); drawCel(ctx, shape, MONARI_FRAME, 0, 0, size, dir); ctx.restore();
      }
    }
    // Transparent: pale smoke with the shape of its owner, and one soft line around it.
    if (ghostly(actor)) { const mist = solid(image, "#c79bff"); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.save(); ctx.globalAlpha *= .30 * (pose.fade ?? 1) / .40; ctx.translate(x + dir * pose.dx * size + dx * size * .012, y - height + dy * size * .012); if (tilt || pose.rot) { ctx.translate(0, -body); ctx.rotate(tilt + dir * pose.rot); ctx.translate(0, body); } ctx.scale(pose.sx, pose.sy); drawCel(ctx, mist, MONARI_FRAME, 0, 0, size, dir); ctx.restore(); } }
    if (pose.ghosts > .05) { stamp(.20, .16 * pose.ghosts); stamp(.10, .28 * pose.ghosts); }
    stamp(0, 1);
    if (actor.flash > 0) { ctx.globalCompositeOperation = "lighter"; stamp(0, Math.min(.55, actor.flash * 5)); }
    ctx.restore();
    // The earth it pushes up on the way.
    if (pose.dy < -.2) { ctx.save(); ctx.translate(x + dir * pose.dx * size, ground + size * .012); for (const [px, w, h, tone] of [[-.10, .26, .055, "#6d5236"], [.06, .24, .085, "#8a6a45"], [.02, .14, .055, "#a98659"]]) { ctx.fillStyle = tone; ctx.beginPath(); ctx.moveTo((px * dir - w / 2) * size, 0); ctx.quadraticCurveTo(px * dir * size, -h * 2.3 * size * (1 + .08 * Math.sin(this.clock * 24 + px * 9)), (px * dir + w / 2) * size, 0); ctx.fill(); } ctx.restore(); }
  }
  drawCharge(ctx, x, y, size, charge) {
    ctx.strokeStyle = charge > 0.43 ? "#ffe59a" : "#cfe8ef";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y - size * 0.45, size * 0.46, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(charge / 0.43, 0, 1));
    ctx.stroke();
  }
  draw(ctx, w, h, arenaHeight = h, groundHeight = arenaHeight) {
    // Everything is measured on the real screen first. Then the camera moves back as far as it has to,
    // and the picture is laid out on a screen that is that much bigger.
    const glass = { w, h, ground: battleGroundY(w, h, groundHeight), span: Math.min(w, arenaHeight * 1.65, 580 / .44) };
    const zoom = follow(ctx.canvas || ctx, w > h ? zoomFor([this.p, this.e].map(a => needOf(a, skinOf(a), glass.span * .44)), glass.ground, h) : 1, this.clock);
    drawBackdrop(ctx, w, h, this.clock, "battle", this.scenery, { z: zoom, y: glass.ground });
    ctx.save(); ctx.scale(zoom, zoom); w /= zoom; h /= zoom;
    // The one who plays the right-hand side sees the same duel mirrored: you are always on the left.
    const mirrored = this.view === "e"; ctx.save(); if (mirrored) { ctx.translate(w, 0); ctx.scale(-1, 1); }
    const horizon = glass.ground / zoom;
    const span = glass.span;
    const left = (w - span) / 2, size = span * .44;
    drawTerrain(ctx, w, h, this.ground, this.clock, horizon);
    { const dark = Math.max(...[this.p, this.e].map(a => a.conditions?.blind?.dark ? glare(a).k : 0)); if (dark > 0) { ctx.fillStyle = `rgba(8,3,20,${.66 * dark})`; ctx.fillRect(0, 0, w, h); } }
    this.room = sideRoom(glass.w, glass.h, span); this.screen = { horizon: glass.ground, size: size * zoom, span: span * zoom, h: glass.h, zoom };
    const place = steadyPlace(ctx.canvas || ctx, this.p, this.e, this.room, this.clock), screenX = x => left + place(x) * span;
    // A grown body stands a little further in, so its wings and tail stay on a phone screen.
    const inward = actor => (actor.stage || 1) > 1 && !this.room ? (actor === this.p ? 1 : -1) * size * .075 * (actor.stage - 1) : 0;
    for (const a of [this.p, this.e]) { const act = a.act; if (act?.move !== "signature" || a.hp <= 0) continue; const sec = act.t, left = act.duration - act.t; drawSoulStage(ctx, { w, h, x: screenX(combatPose(a).x) + inward(a), ground: horizon, size: size * battleVisualScale(skinOf(a)), ink: inkFor(a.id, act.element, act.hue), k: Math.min(1, sec / .22, left / .35), time: this.clock }); }
    ctx.save();
    if (this.shake > 0)
      ctx.translate(
        Math.sin(this.clock * 142) * this.shake,
        Math.cos(this.clock * 106) * this.shake * 0.44,
      );
    // Bonders stand behind the battle line. The combatants always share one scale.
    if (w / h > 1.13 && this.bonder) {
      const coachH = Math.min(size * 0.82, glass.h * 0.54);
      const behind = horizon - coachH * 0.23;
      for (const [id, px] of [
        [this.bonder, 0.088],
        [this.kind === "wild" || this.kind === "echo" ? null : (this.enemyBonder || (this.kind === "story" ? null : "renzo")), 0.912],
      ]) {
        if (!id) continue;
        const img = personStill(id);
        if (!img) continue;
        // A health card that stands at the edge (main.js, clearCards) gets its place beside them.
        const seat = px < .5 ? this.p : this.e, cx = w * px + (seat.cardUp ? (px < .5 ? 1 : -1) * (Math.min(34, glass.w * .042) + (1 - zoom) * 130) / zoom : 0);
        ctx.fillStyle = "rgba(38,32,61,.22)";
        ctx.beginPath();
        ctx.ellipse(
          cx,
          behind,
          coachH * 0.13,
          coachH * 0.024,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
        // The one who gives the order holds out an arm.
        const order = px > .5 && POSED.includes(id) && this.orders > this.clock && personPose(id, "command"); drawCel(ctx, order || img, order ? STROLL_FRAME : BONDER_FRAME, cx, behind, coachH);
      }
    }
    // How far up somebody is drawn. A small screen has less sky, so the climb is shorter there.
    const rise = actor => { if (actor.act?.technique?.soar) return Math.max(size * .10, Math.min(actor.act.technique.soar * span, horizon - h * .05 - size * battleVisualScale(skinOf(actor)) * .74)) * soarOf(actor.act); const y = combatPose(actor).y, air = actor.act?.hover ? actor.act.hover.height : actor.aloft ? actor.aloft.height ?? FLIGHT.height : actor.act?.leap ? FLIGHT.height : 0; if (!air || y <= .06) return y * span; const tall = size * battleVisualScale(skinOf(actor)), room = (w > h ? horizon - h * .03 - tall * .86 : horizon - h * .16 - tall * .98) / air; return y * Math.min(span, Math.max(span * (w > h ? .05 : .3), room)); };
    const visualSize = actor => size * battleVisualScale(skinOf(actor));
    // Choreographed contact moves bring their own leaps, so the simulation's
    // generic arc is not added on top of a roll, a stomp or a sweep.
    const grounded = actor => actor.act?.kind === "melee" && !actor.aloft && !actor.act.leap && Boolean(trackFor(bodyId(actor), actor.act, actor.basicCount));
    const fxArgs = (actor, enemy) => {
      const pos = combatPose(actor), aim = combatPose(enemy);
      return { actor, action: actor.act, x: screenX(pos.x) + inward(actor), y: horizon - (actor.aloft || actor.act?.hover || actor.act?.leap ? rise(actor) : grounded(actor) ? 0 : pos.y * span) - (ambushView(actor.act)?.lift || 0) * visualSize(actor), aimX: screenX(actor.act.aimX),
        targetX: screenX(aim.x) + inward(enemy), targetY: horizon - rise(enemy), targetSize: visualSize(enemy),
        groundY: horizon, size: visualSize(actor), span, across: 2 * (this.room || 0), time: this.clock };
    };
    // Authored rigs may draw behind both fighters (limbs that wrap, ground shadow).
    for (const [actor, enemy] of [[this.p, this.e], [this.e, this.p]]) {
      if (actor.act) { drawRigFX(ctx, fxArgs(actor, enemy), "back"); drawLiveBackFX(ctx, fxArgs(actor, enemy)); }
    }
    // Hybrid attacks burn on one side and crackle on the other.
    const twins = front => { for (const a of [this.p, this.e]) { const act = a.act, twin = a.hp > 0 && act && twinOf(a.id, act); if (!twin || act.kind === "projectile" && act.phase === "startup") continue; const t = act.t / act.duration, end = act.contacts?.at(-1) ?? .6, k = act.phase === "approach" ? clamp(act.approachTime * 6, 0, 1) : act.phase === "startup" ? .5 : 1 - clamp((t - end - .05) * 5, 0, 1); drawTwinAura(ctx, screenX(combatPose(a).x) + inward(a), horizon - rise(a), visualSize(a), act.dir, this.clock, k, [act.technique?.element || act.element, twin], front); } };
    twins(false);
    for (const a of [this.p, this.e]) { const glow = a.hp > 0 && a.boosts?.find(b => b.hue && b.hue !== "violet"); if (glow) drawBlaze(ctx, glow, screenX(combatPose(a).x) + inward(a), horizon - rise(a), size * battleVisualScale(skinOf(a)), this.clock, false); }
    const cage = (actor, front) => { const held = actor.conditions.cage, s = visualSize(actor); ctx.save(); ctx.translate(screenX(combatPose(actor).x) + inward(actor), horizon - rise(actor)); ctx.scale(s, s); drawCage(ctx, held.left, held.full, this.clock, actor.box ? (horizon - rise(actor) - actor.box.top) / s : .75, front); ctx.restore(); };
    const hall = layer => { for (const [actor, enemy] of [[this.p, this.e], [this.e, this.p]]) if (actor.act?.technique?.hall && actor.hp > 0) { const skin = skinOf(actor), own = visualSize(actor), tip = muzzleAt(skin, { ...actor.act, kind: "projectile", shots: actor.act.contacts }, 1, 0) || { x: .30, up: .36 };
      drawHall(ctx, { layer, act: actor.act, x: screenX(actor.act.aimX) + inward(enemy), ground: horizon, size: own, foe: visualSize(enemy), dir: actor.act.dir, time: this.clock, reach: [tip.x, tip.up], stamp: (px, py, tall, side, alpha) => { const cel = creature(skin, "pose-c", 0); if (!cel || alpha <= 0) return; for (const [tint, grow, a] of [["#ff3d92", 1.03, .9], ["#2b0618", 1, .92]]) { ctx.save(); ctx.globalAlpha *= a * alpha; drawCel(ctx, solid(cel, tint), MONARI_FRAME, px, py + (grow - 1) * tall * .5, tall * grow, side); ctx.restore(); } ctx.save(); ctx.globalAlpha *= .30 * alpha; drawCel(ctx, cel, MONARI_FRAME, px, py, tall, side); ctx.restore(); } }); } };
    hall(0); for (const actor of [this.p, this.e]) if (caged(actor) && actor.hp > 0) cage(actor, false);
    // Whoever is striking stands in front, so a fist or a blade is never hidden
    // behind the body it lands on.
    const striking = a => Boolean(a.act && a.act.kind !== "defense" && a.act.move !== "step");
    const sides = [[this.p, this.e, 1], [this.e, this.p, -1]], gates = new Map();
    for (const [actor, enemy] of sides) {
      const shape = actor.hp > 0 ? gatesOf(actor.act) : null; if (!shape) continue; const own = actor.act.from ?? actor.act.dir, tall = visualSize(actor), stay = at => clamp(at, w * .055, w * .945);
      const at = { home: stay(screenX(actor.homeX) + inward(actor) - own * tall * .82), back: stay(screenX(enemy.homeX) + inward(enemy) + own * (visualSize(enemy) * .20 + tall * .74)), high: Math.max(0, visualSize(enemy) * .56 - tall * .60) }; gates.set(actor, at);
      drawGate(ctx, at.home, horizon, tall, shape.home, this.clock, 1); drawGate(ctx, at.back, horizon - at.high, tall, shape.back, this.clock, 4);
    }
    if (striking(this.p) && !striking(this.e)) sides.reverse();
    for (const [actor, enemy, ahead] of sides) {
      const pos = combatPose(actor), away = ambushView(actor.act), dir = away?.side ?? ahead; if (away && away.alpha <= .01) { actor.box = null; continue; }
      let x = screenX(pos.x) + inward(actor), y = horizon - rise(actor), tilt = 0;
      // On its way through a gate: what is past the middle of it is not in this world anymore.
      const gateX = away ? gates.get(actor)?.[away.at] : undefined; if (gateX !== undefined) { const out = Math.sign(gateX - x) || 1; x += (gateX - x) * away.k; if (away.at === "back") y -= gates.get(actor).high; ctx.save(); ctx.beginPath(); ctx.rect(out > 0 ? -w : gateX, -h, out > 0 ? gateX + w : w * 2, h * 3); ctx.clip(); }
      if (actor.aloft) drawFlight(ctx, x, horizon, visualSize(actor), rise(actor), this.clock);
      // Presentation-only: a held target is lifted by the opponent's grab.
      const grip = enemy.act ? rigHeld(enemy) : null;
      if (grip?.to !== undefined) { const unit = visualSize(enemy), hold = screenX(combatPose(enemy).x) + inward(enemy) - dir * grip.to * unit; x = hold + (x - hold) * grip.home; y = horizon - grip.up * unit; tilt = grip.tilt * dir; }
      else if (grip) { const unit = visualSize(enemy); x += dir * grip.x * unit; y -= grip.y * unit; tilt = (grip.tilt || 0) * dir; }
      let clip = "idle", f = Math.floor(this.clock * 6) % 8;
      const a = actor.act, t = a ? clamp(a.t / a.duration, 0, 1) : 0;
      if (a) {
        clip = a.move === "step" ? "guard" : a.move;
        f = poseFrame(actor.id, a, t);
        if (!a.animationClip && actor.id === "flarepaw" && a.kind === "melee" && a.phase !== "approach" && a.contacts.length > 1) {
          clip = "strike"; f = palmFrame(t, a.contacts);
        }
        if (actor.id === "flarepaw" && a.move === "cast" && t >= .3 && t < .78) f = 4;
        if(a.animationClip)clip=a.animationClip;
      } else if (this.chargeOf(actor) >= 0) {
        clip = "heavy"; f = Math.min(2, Math.floor(this.chargeOf(actor) * 6));
      } else if (actor.hurt > 0) {
        clip = "hurt"; f = Math.min(7, Math.floor((.25 - actor.hurt) * 30));
      }
      const skin = skinOf(actor);
      const actorSize=size*battleVisualScale(skin);
      actor.gap = Math.abs(screenX(combatPose(enemy).x) + inward(enemy) - x) / actorSize;
      const act = this.bodyPose(actor, enemy, skin);
      if (act && away) { if (away.pose) { act.clip = "pose-" + away.pose[0]; act.frame = Number(away.pose[1]) - 1; act.rot = 0; } act.dx = 0; act.dy = away.lift; act.ghosts = away.ghosts || 0; act.fade = away.alpha; }
      if (act && ghostly(actor)) act.fade = (act.fade ?? 1) * (.40 + .08 * Math.sin(this.clock * 5));
      if (act && grip?.squeeze) { act.sx *= grip.squeeze; act.sy *= 2 - grip.squeeze; }
      const posed = act && !this.artFrames?.[clip] ? creature(skin, act.clip, act.frame) : null;
      if (actor.gather && !away) drawGather(ctx, x, horizon, actorSize, monari[actor.id].color, actor.gather.t, this.clock, false);
      if (posed) {
        const at = { actor, x, y: grounded(actor) && !grip && !away ? horizon : y, dir, tilt, size: actorSize, ground: horizon };
        if (actor.morph) {
          const old = actor.morph.t < MORPH_SWAP && creature(actor.morph.from, act.clip, act.frame), shown = old ? size * battleVisualScale(actor.morph.from) : actorSize;
          drawMorph(ctx, { morph: actor.morph, color: monari[actor.id].color, x, ground: horizon, size: shown, height: h, paint: (c, grow) => this.drawPose(c, old || posed, act, { ...at, size: shown * grow }) });
        } else this.drawPose(ctx, posed, act, at);
        if (gateX !== undefined) ctx.restore();
        if (actor.gather && !away) drawGather(ctx, x, horizon, actorSize, monari[actor.id].color, actor.gather.t, this.clock, true);
        if (this.chargeOf(actor) >= 0) this.drawCharge(ctx, x, y, size, this.chargeOf(actor));
        continue;
      }
      const actionImage = (actor===this.p?this.artFrames?.[clip]?.[f]:null) || (actor.stage>1?null:creature(skin, clip, f));
      // A grown form is only ever drawn as itself.
      const img = actionImage || creature(skin, "idle", 0) || (actor.stage>1?null:creature(actor.id, clip, f));
      ctx.save();
      ctx.translate(x, horizon + actorSize * 0.009);
      ctx.scale(actorSize * 0.28, actorSize * 0.045);
      const shade = ctx.createRadialGradient(0, 0, 0.05, 0, 0, 1);
      shade.addColorStop(0, "rgba(31,21,54,.52)");
      shade.addColorStop(0.55, "rgba(39,31,56,.28)");
      shade.addColorStop(1, "rgba(38,23,52,0)");
      ctx.fillStyle = shade;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
      if (img) {
        ctx.save();
        ctx.globalAlpha = actor.hp === 0 ? 0.48 : 1;
        if (actor.formTime > 0) { ctx.shadowColor = "#d29aff"; ctx.shadowBlur = Math.max(7, size * .03); }
        if (armorActive(a)) { ctx.shadowColor = "#ffe5a0"; ctx.shadowBlur = Math.max(5, size * .025); }
        // Wide sword/tentacle silhouettes are packed smaller with a matching
        // authored scale. The shared foot anchor keeps body size/grounding stable.
        const celHeight = actorSize*(actionImage?(a?.technique?.artScale??1):1);
        const ghosts = a ? rigAfterimage(actor) : 0;
        if (ghosts > 0) {
          const alpha = ctx.globalAlpha;
          const ghost = rigGhost(actor, img);
          for (let n = 2; n >= 1; n--) {
            ctx.globalAlpha = alpha * ghosts * .42 / n;
            drawCel(ctx, ghost, MONARI_FRAME, x - dir * actorSize * .2 * n, y, celHeight, dir);
          }
          ctx.globalAlpha = alpha;
        }
        if (tilt) { ctx.translate(x, y - actorSize * .28); ctx.rotate(tilt); ctx.translate(-x, -(y - actorSize * .28)); }
        drawCel(ctx, img, MONARI_FRAME, x, y, celHeight, dir);
        ctx.restore();
      }
      if (gateX !== undefined) ctx.restore();
      if (this.chargeOf(actor) >= 0) this.drawCharge(ctx, x, y, size, this.chargeOf(actor));
    }
    for (const actor of [this.p, this.e]) if (caged(actor) && actor.hp > 0) cage(actor, true);
    hall(1);
    drawWeather(ctx, w, h, this.sky, this.clock, horizon);
    for (const actor of [this.p, this.e]) if (actor.box) drawGuardBar(ctx, actor, screenX(combatPose(actor).x) + inward(actor), Math.max(h * .17, actor.box.top - size * .035), size, this.clock);
    // Detailed motifs decorate actual reach, aimed regions and live projectiles.
    for (const [actor, enemy] of [[this.p, this.e], [this.e, this.p]]) {
      if (this.over && actor.hp > 0 && enemy.hp <= 0) for (const at of scrapesOf(bodyId(actor))) { const own = visualSize(actor); drawScrape(ctx, screenX(combatPose(actor).x) + inward(actor) + (actor === this.p ? 1 : -1) * own * .05, horizon - own * .56, own, KNOCKOUT_HOLD - this.endDelay - .3 - at); }
      if (actor.act && !actor.act.technique?.sea && !(this.over && this.endDelay < KNOCKOUT_HOLD - .22)) drawLiveActionFX(ctx, fxArgs(actor, enemy));
      if (actor.act?.technique?.clones && actor.hp > 0) {
        const own = visualSize(actor), skin = skinOf(actor);
        drawClones(ctx, { act: actor.act, home: screenX(combatPose(actor).x) + inward(actor), x: screenX(actor.act.aimX) + inward(enemy), ground: horizon, size: own, foe: visualSize(enemy), dir: actor.act.dir, time: this.clock, cue: this.mine(enemy) && this.free(enemy, "strike") ? (next => next && next.wait <= SWAT.see && !actor.act.tried?.[next.n] ? { ...SWAT, wait: next.wait } : null)(nextShadow(actor.act)) : null, cel: n => creature(skin, "pose-c", n - 1),
          stamp: (image, x, y, tall, side, rot) => { ctx.save(); ctx.translate(x, y - tall * .3); ctx.rotate(rot * side); ctx.translate(0, tall * .3); drawCel(ctx, image, MONARI_FRAME, 0, 0, tall, side); ctx.restore(); } });
      }
      if (actor.act?.slammed !== undefined) { const own = actor.act.from ?? actor.act.dir; drawSlam(ctx, screenX(combatPose(enemy).x) + inward(enemy) + own * visualSize(enemy) * .10, horizon - (gates.get(actor)?.high || 0) - visualSize(actor) * .52, visualSize(actor) * .55 + visualSize(enemy) * .20, -own, actor.act.t - actor.act.slammed); }
      if (actor.act?.technique?.seasons && actor.hp > 0) drawSeasonArc(ctx, actor.act, screenX(combatPose(actor).x) + inward(actor), (actor.box?.top ?? horizon - size) , visualSize(actor), actor.act.dir, this.clock);
      for (const e of actor.echoes || []) drawLiveActionFX(ctx, fxArgs({ ...actor, act: e.act }, enemy));
    }
    for (const [actor, enemy] of [[this.p, this.e], [this.e, this.p]]) {
      // The biggest moves borrow the same stage, at a smaller size.
      const act = actor.act, own = act?.kind === "area" ? act.technique?.grand : "", plan = own ? { look: own, kind: "area" } : act?.plan; if (!plan?.look) continue;
      const scale = own ? act.technique.grandScale ?? .66 : 1, end = plan.kind === "area" ? act.contacts[0] : plan.finale.at(-1).at, s = act.t - end * act.duration, unit = Math.min(span * .40, horizon * .46) * scale;
      const grand = { look: plan.look, scale, ink: inkFor(actor.id, plan.element || act.element, act.hue), at: plan.kind === "area" ? act.aimX : act.markX ?? combatPose(enemy).x, side: enemy === this.p ? 1 : -1, home: combatPose(actor).x, since: this.clock - s };
      if (s < 0) drawGrand(ctx, { ...grand, x: screenX(grand.at) + inward(enemy), from: screenX(grand.home) + inward(actor), ground: horizon, unit, s, time: this.clock });
      else if (!act.shownGrand) { act.shownGrand = true; (this.grands ||= []).push({ ...grand, inward: inward(enemy) }); }
    }
    for (const [actor, enemy] of [[this.p, this.e], [this.e, this.p]]) if (actor.act?.technique?.sea && actor.hp > 0) {
      const cel = visualSize(actor), shown = this.bodyPose(actor, enemy, skinOf(actor)), from = shown && mouthOf(skinOf(actor), shown.clip.slice(-1) + (shown.frame + 1), true) || muzzleAt(skinOf(actor), actor.act, 1, 0) || { x: .2, up: .45 }, side = actor.act.dir, lean = shown?.rot || 0, reach = from.x * Math.cos(lean) + (from.up - .27) * Math.sin(lean), high = .27 - from.x * Math.sin(lean) + (from.up - .27) * Math.cos(lean);
      const x = screenX(combatPose(actor).x) + inward(actor) + side * reach * cel, y = horizon - rise(actor) - high * cel;
      drawLavaSea(ctx, { act: actor.act, w, h, ground: horizon, size, time: this.clock }); drawLavaRiver(ctx, { act: actor.act, x, y, landX: x + (screenX(combatPose(enemy).x) + inward(enemy) - x) * .72, ground: horizon, size, time: this.clock });
    }
    // The ending outlives the move: the last stones are still falling when its owner is back on guard.
    this.grands = (this.grands || []).filter(g => this.clock - g.since < 1);
    for (const g of this.grands) drawGrand(ctx, { ...g, x: screenX(g.at) + g.inward, from: screenX(g.home), ground: horizon, unit: Math.min(span * .40, horizon * .46) * g.scale, s: this.clock - g.since, time: this.clock });
    for (const actor of [this.p, this.e]) {
      const held = actor.conditions?.stun; if (!held?.prison || actor.hp <= 0) continue;
      const tall = size * battleVisualScale(skinOf(actor));
      ctx.save(); ctx.translate(screenX(combatPose(actor).x) + inward(actor), horizon); ctx.scale(tall, tall); drawPrison(ctx, held.prison, held.left, held.full, this.clock); ctx.restore();
    }
    for (const actor of [this.p, this.e]) { const cursed = actor.boosts?.find(b => b.curse); if (cursed && actor.hp > 0) drawCurses(ctx, cursed, screenX(combatPose(actor).x) + inward(actor), Math.max(h * .19, horizon - size * battleVisualScale(skinOf(actor)) * 1.01), size, this.clock); }
    for (const actor of [this.p, this.e]) if (actor.act?.technique && actor.hp > 0) { drawSignature(ctx, actor.act, screenX(combatPose(actor).x) + inward(actor), horizon - rise(actor), size * battleVisualScale(skinOf(actor)), actor.act.dir || (actor === this.p ? 1 : -1), this.clock); }
    for (const [actor, enemy] of [[this.p, this.e], [this.e, this.p]]) { if (actor.hp <= 0) continue; const over = actor.boosts?.find(b => b.hue), lock = actor.boosts?.find(b => b.lock);
      if (over) drawOvercharge(ctx, over, screenX(combatPose(actor).x) + inward(actor), horizon - rise(actor), size * battleVisualScale(skinOf(actor)), this.clock);
      if (lock && enemy.hp > 0) drawLock(ctx, lock, screenX(combatPose(enemy).x) + inward(enemy), enemy.box ? (enemy.box.top + horizon - rise(enemy)) / 2 : horizon - rise(enemy) - size * .4, size, this.clock); }
    drawZones(ctx, this.zones, { screenX, horizon, span, size, time: this.clock, sizeOf: visualSize, inward, rise });
    twins(true);
    for (const actor of [this.p, this.e]) if (actor.hp > 0) { const at = [screenX(combatPose(actor).x) + inward(actor), horizon - rise(actor), size * battleVisualScale(skinOf(actor))]; if (actor.awake?.rocks > 0) for (const front of [false, true]) drawBelt(ctx, actor.awake, ...at, this.clock, front); if (actor.conditions?.sleep?.left > 0) drawAsleep(ctx, ...at, this.clock, actor.box, h); }
    // The six stones of the shield stay out for as long as it protects him. While another move is using them, they do that.
    for (const actor of [this.p, this.e]) { const shield = actor.boosts?.find(b => b.stones && b.left > 0); if (shield && actor.hp > 0 && !this.orbsOf(actor, actor.act)) for (const front of [false, true]) drawOrbGuard(ctx, shield, screenX(combatPose(actor).x) + inward(actor), horizon - rise(actor), size * battleVisualScale(skinOf(actor)), actor === this.p ? 1 : -1, this.clock, front, actor.flash > 0); }
    for (const actor of [this.p, this.e]) { const count = this.orbsOf(actor, actor.act); if (count && actor.hp > 0) for (const front of [false, true]) drawOrbs(ctx, actor.act, count, screenX(combatPose(actor).x) + inward(actor), horizon - (actor.act.hover ? rise(actor) : 0), size * battleVisualScale(skinOf(actor)), actor.act.dir, this.clock, front); }
    for (const actor of [this.p, this.e]) {
      const skin = this.cannonOf(actor, actor.act); if (!skin || actor.hp <= 0) continue;
      drawCannons(ctx, skin, actor.act, screenX(combatPose(actor).x) + inward(actor), horizon, size * battleVisualScale(skin), actor.act.dir, this.clock);
    }
    for (const actor of [this.p, this.e]) if (actor.webbed > 0 && actor.hp > 0) drawStuckWeb(ctx, screenX(combatPose(actor).x) + inward(actor), horizon - rise(actor), size * battleVisualScale(skinOf(actor)), Math.min(1, actor.webbed * 3), this.clock);
    // A beam leaves the orb that fired it and goes straight for the spot it was aimed at. Its
    // front is as far along that line as the shot is along its own (orbs.js, rayTip).
    const beam = (shot, alpha) => {
      if (shot.zapTo && shot.action.technique.motion === "cage") return drawCageBeam(ctx, shot.seen.x, shot.seen.y, shot.zapTo.x, shot.zapTo.y, size, this.clock, alpha);
      if (shot.zapTo) return drawZap(ctx, shot.seen.x, shot.seen.y, shot.zapTo.x, shot.zapTo.y, size, this.clock, alpha, shot.n);
      const cel = size * battleVisualScale(skinOf(shot.actor)), side = Math.sign(shot.vx), ray = shot.orb === "ray", from = ray ? [.34, .44] : shot.seat ||= orbPlace("judge", shot.n, 6, 0, shot.action, this.clock, shot.n);
      if (shot.reflected && !shot.turned) { shot.turned = true; shot.origin = null; }
      const at = shot.origin ||= { x: screenX(combatPose(shot.actor).x) + inward(shot.actor) + side * cel * from[0], y: horizon - (ray ? 0 : rise(shot.actor)) - cel * from[1] };
      const end = rayTip(shot, at, side, cel, { screenX, screenY: y => horizon - Math.max(0, y) * span }), c = ctx;
      if (ray) { c.save(); c.globalAlpha *= Math.min(1, alpha * 1.3); drawOrbRay(c, at.x, at.y, end.x, end.y, span * shot.radius * (.4 + .6 * alpha), this.clock, lookOf(shot.action.technique) !== "plain"); c.restore(); }
      else drawOrbBeam(c, at.x, at.y, end.x, end.y, span * shot.radius, this.clock, shot.n, alpha);
    };
    for (const b of this.beams || []) beam(b.shot, b.left / .22);
    // Caught: the rope stays tight until they are standing in front of each other.
    for (const [actor, enemy] of [[this.p, this.e], [this.e, this.p]]) if (enemy.drag?.reel && enemy.drag.t < enemy.drag.time + .10 && actor.hp > 0) {
      const act = this.bodyPose(actor, enemy, skinOf(actor)), code = act && act.clip.slice(-1) + (act.frame + 1), tip = act && (mouthOf(skinOf(actor), code) || tipOf(skinOf(actor), code)), cel = visualSize(actor), side = actor === this.p ? 1 : -1;
      drawTether(ctx, screenX(combatPose(actor).x) + inward(actor) + side * (tip?.x ?? .25) * cel, horizon - (tip?.up ?? .45) * cel, screenX(combatPose(enemy).x) + inward(enemy), horizon - rise(enemy) - visualSize(enemy) * .36, size, this.clock, true);
    }
    // Black fire is one river, however many times it hits (fx/hellfire.js).
    const rivers = this.rivers ||= new Map(), black = act => act?.hue === "black" && act.kind === "projectile" && (act.technique?.motion || act.motion) === "breath";
    for (const actor of [this.p, this.e]) if (black(actor.act) && !rivers.has(actor.act) && actor.act.shotIndex > 0) rivers.set(actor.act, { actor });
    for (const shot of this.projectiles) if (black(shot.action) && !shot.reflected && !rivers.has(shot.action)) rivers.set(shot.action, { actor: shot.actor });
    for (const [act, river] of rivers) {
      const mine = this.projectiles.filter(s => s.action === act && !s.reflected), foe = river.actor === this.p ? this.e : this.p, tools = { screenX, inward, rise, horizon, size, enemy: foe };
      const seen = mine.map(s => this.flightOf(s, screenX(s.x), horizon - s.y * span, span * s.radius, tools)), from = mine.find(s => s.seen)?.seen; if (from) river.from = from;
      river.state = hellFlow(river.state, { shots: seen.map(f => f.k ?? 1), more: river.actor.act === act && act.shotIndex < act.shots.length, landed: act.landed || act.contactLost, dt: Math.min(.05, Math.max(0, this.clock - (river.at ?? this.clock))) }); river.at = this.clock;
      if (river.state.over || !river.from) { if (river.state.over || river.actor.act !== act && !mine.length) rivers.delete(act); continue; }
      const own = visualSize(river.actor);
      drawHellRiver(ctx, { ...river.from, tx: screenX(combatPose(foe).x) + inward(foe), ty: horizon - rise(foe) - visualSize(foe) * .36, ...river.state, size: Math.max(size * .62, own * .60), time: this.clock, girth: act.technique?.girth ? act.technique.girth * 1.5 : .8 });
      if (act.technique?.rides) drawRiders(ctx, river.from, screenX(combatPose(foe).x) + inward(foe), horizon - rise(foe) - visualSize(foe) * .36, Math.max(size * .62, own * .60), this.clock, act.technique.rides, river.state);
    }
    for (const shot of this.projectiles) {
      if (black(shot.action) && !shot.reflected) continue;
      if (shot.orb === "beam" || shot.orb === "ray") { beam(shot, 1); continue; }
      const x = screenX(shot.x), y = horizon - shot.y * span, r = span * shot.radius;
      const flight = this.flightOf(shot, x, y, r, { screenX, inward, rise, horizon, size, enemy: shot.actor === this.p ? this.e : this.p });
      if (shot.action?.season && !shot.reflected) { drawSeasonShot(ctx, shot.action.season, flight.x, flight.y, horizon + size * .01, size * .165, Math.sign(shot.vx) || 1, this.clock, shot.distance * 22); continue; }
      if (shot.action?.technique?.motion === "cage" && shot.seen && !shot.reflected) { shot.zapTo = { x: flight.x, y: flight.y }; drawCageBeam(ctx, shot.seen.x, shot.seen.y, flight.x, flight.y, size, this.clock); continue; }
      if (shot.action?.technique?.motion === "zap" && shot.seen && !shot.reflected) { shot.zapTo = { x: flight.x, y: flight.y }; drawZap(ctx, shot.seen.x, shot.seen.y, flight.x, flight.y, size, this.clock, 1, shot.n); continue; }
      if (shot.action?.technique?.wings && !shot.reflected) { const body = visualSize(shot.actor); drawDarkTwister(ctx, flight.x, horizon + size * .01, Math.max(size, body) * [.80, .95, 1.30][shot.n % 3], Math.sign(shot.vx) || 1, shot.n, this.clock, shot.distance * 2.4); continue; }
      if (shot.action?.technique?.reel && shot.seen && !shot.reflected) drawTether(ctx, shot.seen.x, shot.seen.y, flight.x, flight.y, size, this.clock);
      const from = shot.cannon && !shot.reflected ? barrel(shot.cannon, shot.n) : null;
      if (from) {
        // Out of its own barrel, then down onto the line it can hit along.
        const cel = size * battleVisualScale(shot.cannon), late = clamp(shot.distance / .30, 0, 1), k = 1 - late * late * (3 - 2 * late), side = Math.sign(shot.vx);
        const bx = screenX(combatPose(shot.actor).x) + inward(shot.actor) + side * from.x * cel, by = horizon - from.up * cel;
        drawLiveProjectile(ctx, shot, x + (bx - x) * k * k, y + (by - y) * k, r, this.clock);
      }
      else if (shot.action?.technique?.pin) drawPin(ctx, flight.x, flight.y, size * .15, Math.sign(shot.vx), this.clock);
      else if (shot.action?.technique?.shade && !shot.reflected) {
        // Its own shadow, running ahead of it along the ground.
        const skin = skinOf(shot.actor), cel = creature(skin, "pose-a", 2) || creature(skin, "idle", 0), tall = size * battleVisualScale(skin) * .96, side = Math.sign(shot.vx), bob = Math.abs(Math.sin(this.clock * 13)) * size * .025;
        if (cel) for (const [back, alpha, tint, grow] of [[.34, .20, "#5b21a8", 1], [.18, .35, "#5b21a8", 1], [0, .95, "#a45cff", 1.05], [0, .97, "#130720", 1]]) { ctx.save(); ctx.globalAlpha *= alpha; drawCel(ctx, solid(cel, tint), MONARI_FRAME, flight.x - side * back * tall, horizon - bob + (grow > 1 ? size * .006 : 0), tall * grow, side); ctx.restore(); }
        else drawLiveProjectile(ctx, shot, flight.x, flight.y, r, this.clock, flight);
      }
      else if (shot.orb) drawOrbShot(ctx, flight.x, flight.y, r * .5, Math.sign(shot.vx), shot.n, this.clock);
      else drawLiveProjectile(ctx, shot, flight.x, flight.y, r, this.clock, flight);
      if (shot.action?.technique?.twin) drawTwinShot(ctx, flight.x, flight.y, Math.max(r * 1.5, size * .24), this.clock, Math.sign(shot.vx) || 1, shot.action.technique.twin);
    }
    for (const hit of this.impacts) {
      drawLiveImpact(ctx, hit, screenX(hit.x), horizon-hit.y*span, span);
      if (hit.twin) { const on = Math.abs(hit.x - combatPose(this.p).x) < Math.abs(hit.x - combatPose(this.e).x) ? this.p : this.e; drawTwinHit(ctx, screenX(hit.x), horizon - hit.y * span, visualSize(on) * .82, hit.duration - hit.life, hit.twin, hit.n || 1); }
    }
    if (mirrored) { ctx.translate(w, 0); ctx.scale(-1, 1); } // words are written the right way round
    const seenX = x => mirrored ? w - screenX(x) : screenX(x), written = [];
    for (const item of [...this.pop].reverse()) {
      // Two words in the same place are stacked, newest at the bottom and three
      // at most. A repeated "Super effective!" is said once.
      const line = Math.max(14, size * .075) * 1.15, at = seenX(item.x);
      const near = written.filter(other => Math.abs(other.at - at) < size * .5);
      if (near.length > 2) continue;
      const detail = near.some(other => other.detail === item.detail) ? "" : item.detail;
      let y = horizon - size * 0.87 - (0.76 - item.life) * 38;
      for (const other of near) y = Math.min(y, other.y - line - (detail ? 22 : 0));
      written.push({ at, y, detail });
      ctx.save();
      ctx.globalAlpha = Math.min(1, item.life * 4);
      ctx.textAlign = "center";
      ctx.font = "900 " + Math.max(14, size * .075) + "px system-ui";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#152127";
      ctx.strokeText(item.text, clamp(seenX(item.x), 78, w - 78), y);
      ctx.fillStyle = item.color;
      ctx.fillText(item.text, clamp(seenX(item.x), 78, w - 78), y);
      if (detail) {
        ctx.font = "700 " + Math.max(11, size * .045) + "px system-ui";
        ctx.strokeText(detail, clamp(seenX(item.x), 78, w - 78), y + 20);
        ctx.fillText(detail, clamp(seenX(item.x), 78, w - 78), y + 20);
      }
      ctx.restore();
    }
    // From here on `box` is where somebody is on the glass.
    if (mirrored) for (const a of [this.p, this.e]) if (a.box) a.box = { ...a.box, left: w - a.box.right, right: w - a.box.left, ...(a.box.x === undefined ? {} : { x: w - a.box.x }) };
    drawDazed(ctx, this.p, this.clock, size); drawDazed(ctx, this.e, this.clock, size);
    for (const a of [this.p, this.e]) if (a.box) a.box = Object.fromEntries(Object.entries(a.box).map(([k, v]) => [k, typeof v === "number" ? v * zoom : v]));
    ctx.restore(); ctx.restore(); ctx.restore();
    // What a blinded player sees. The cards and buttons are not part of this picture.
    drawGlare(ctx, glass.w, glass.h, this[this.view], seenX(combatPose(this[mirrored ? "p" : "e"]).x) * zoom, (horizon - size * .4) * zoom);
  }
}
// The left player's hands under their short names, as everything that is not online knows them.
for (const key of Object.keys(freshHands())) Object.defineProperty(Duel.prototype, key, { get() { return this.hands.p[key]; }, set(value) { this.hands.p[key] = value; } });
