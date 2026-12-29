import {elementBadges} from './element-assets.js';
import {practiceSettings} from './practice.js';
import {practiceView,readPracticeView,matchupView} from './practice-view.js';
import {practiceSlots,practiceMovesView,practiceLoadout,practiceKnown,practiceTechniques,setPracticeMove,resetPracticeMoves,isDefault} from './practice-moves.js';
import {ARCHETYPE_LABEL} from './archetypes.js';
import {mountMonariPicker} from './monari-picker.js';
import './monari-picker.css';
import {conditionLabels} from './conditions.js';
import {SLOTS,slotStorage,readSlot,listSlots,lastSlot,rememberSlot,touchSlot,eraseSlot,copySlot,anySave} from './saves.js';
import {slotList,chapterOf as chapterLine} from './saves-view.js';
import {BONDERS,bonderEncounter,bonderWins} from './bonders.js';
import {loadPublishedFrames} from "./frame-settings.js";
import {loadPublishedAppearance} from "./art-settings.js";
import {loadNames} from "./monari-names.js";
import {protectDisplayVocabulary} from "./vocabulary.js";
import {moveBadge,moveClassification} from './move-badge.js';
import {MOVE_TYPES,moveType,slotType,typeIcon,typeTag} from './move-type.js';
import {equipTechnique} from "./loadouts.js";
import {teamView,partnerView,movePickerView,teachView,codexView,codexCards,codexEntryView,codexOrder,bagView,escapeHTML} from "./rpg-views.js";
import { learnsetFor } from "../src/data/codex/sharedBattleCatalog.ts";
import { partnerRecord, syncTier, levelXPNeeded, bondXPNeeded, MAX_LEVEL } from "./progression.js";
import {createCampaign,createCampaignWriter,decodeCampaign,selectStarter,joinPartner,toggleParty,maximumHP,healTeam,submitResearch,changeRegion,encounterOptions,applyBattleResult,fieldObjective,chooseAbility,reanchor,PARTY_LIMIT} from "./campaign.js";
import { abilitiesOf } from "./abilities.js";
import { equipTechnique as equip } from "./loadouts.js";
import { DEX, dexEntry } from "./rpg.js";
import { ASCENSION, anchorStage, stageName, stageOf, stageSkin, stepsAbove, whyNotAscend } from "./stages.js";
import { WEATHER } from "./weather.js";
import {REGIONS,region,rollEncounter,wildLevel} from "./regions.js";
import {DOING,SAY,WON,beatOf,chapterOf,goalOf,next as nextBeat,storyFight,storyOf,taskOf} from "./story/engine.js";
import {SONG,StoryTalk,chapterCard,note,sealRow} from "./story/view.js";
import "./style.css";
import {
  ids,
  starterIds,
  monari,
  rivalPick,
  portrait,
  avatar,
} from "./data.js";
import {
  chime,
  music,
  setSound,
  soundEnabled,
  tone,
  unlockAudio,
  warmCreature,
  warmWalker,
  warmDuel,
  warmStage,
} from "./media.js";
import { prepareArena } from "./world-art.js";
import { Field } from "./field.js";
import { COMBAT, moveProfile, basicLimit } from "./combat-rules.js";
import { Duel } from "./duel.js";
import { Thumbstick } from "./joystick.js";
import { creature, moviesEnabled, setMovies, voicesEnabled, setVoices } from "./media.js";
import { BurstMovie, SummitScene, prepareBurst, prepareSummit, prepareWholeBurst } from "./cinema/player.js";
import { MOVIES } from "./cinema/bursts.js";

const appearanceReady=Promise.all([loadPublishedAppearance(),loadPublishedFrames(),loadNames()]);
const stick = new Thumbstick();
protectDisplayVocabulary(document.querySelector("#app"));
let codexState={search:"",filter:"all"};

const canvas = document.querySelector("#scene"),
  ctx = canvas.getContext("2d");
const screen = document.querySelector("#screen"),
  overlay = document.querySelector("#overlay"),
  app = document.querySelector("#app"),
  notice = document.querySelector("#notice");
const BUILD = typeof __BUILD__ === "string" ? __BUILD__ : "VERSION 3.4";
const keys = new Set(),
  runPointers = new Set();
const paths = {
  up: '<path d="m5 13 7-9 7 9M5 20l7-9 7 9"/>',
  down: '<path d="m5 8 7 9 7-9"/>',
  crest: '<path d="m12 1 9 11-9 11L3 12Z M12 6l5 6-5 6-5-6Z"/>',
  play: '<path d="m8 5 11 7-11 7z" fill="currentColor" stroke-width="0"/>',
  book: '<path d="M3 4c4-1 7 0 9 2 2-2 5-3 9-2v14c-4-1-6 0-9 2-3-2-5-3-9-2z M12 6v14"/>',
  swords:
    '<path d="M3 3l4 1 11 12-2 2L4 7z M15 19l4-4 M17 17l4 4 M21 3l-4 1-4 5 M9 13l-3 3 2 2 3-3 M4 15l5 5 M7 17l-4 4"/>',
  sound: '<path d="M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14"/>',
  mute: '<path d="M3 9h4l5-4v14l-5-4H3z M16 9l6 6 M22 9l-6 6"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m16 8-3 5-5 3 3-5z"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  arrow: '<path d="M20 12H5 M11 5l-7 7 7 7"/>',
  back: '<path d="m14 5-7 7 7 7"/>',
  pause: '<path d="M8 5v14 M16 5v14" stroke-width="4"/>',
  close: '<path d="m5 5 14 14 M19 5 5 19"/>',
  shield: '<path d="m12 2 8 4v6c0 4-3 7-8 10-5-3-8-6-8-10V6z M8 12l3 3 5-6"/>',
  bolt: '<path d="m14 2-9 12h6l-1 8 9-13h-6z"/>',
  burst: '<path d="m12 1 2 7 7-3-4 7 6 2-8 2-3 7-2-7-8-2 6-3-3-6 6 3z"/>',
  paw: '<path d="M4 19c0-3 3-8 8-8s8 5 8 8c-1 3-4 1-8 1s-7 2-8-1z"/><circle cx="4" cy="9" r="2"/><circle cx="9" cy="5" r="2"/><circle cx="15" cy="5" r="2"/><circle cx="20" cy="9" r="2"/>',
  step: '<path d="m5 7 7 5-7 5 M12 7l7 5-7 5"/>',
  left: '<path d="m15 5-7 7 7 7"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  up: '<path d="m5 15 7-7 7 7"/>',
  down: '<path d="m5 9 7 7 7-7"/>',
  leaf: '<path d="M4 19C1 8 10 4 21 3c0 13-5 18-14 16z M5 19l11-11"/>',
  fire: '<path d="M12 2c2 5-1 7 1 9 2-1 3-3 3-5 6 5 7 14-2 16 2-3 1-6-1-8-1 4-4 4-3 8C1 19 2 12 7 7c-1 5 1 6 2 5 2-2 1-5 3-10z"/>',
  water:
    '<path d="M12 2C9 8 4 11 4 15a8 8 0 0 0 16 0c0-4-5-7-8-13z M8 15c0 2 2 4 4 4"/>',
  wings: '<path d="M2 3c1 6 4 10 8 12l2 6 2-6c4-2 7-6 8-12l-7 7-3 5-3-5z" fill="currentColor" stroke-width=".6"/><path d="M5.5 12.5c1.500 2.500 2.600 3.500 4 4.200M18.500 12.500c-1.500 2.500-2.600 3.500-4 4.200"/>',
  gem: '<path d="M12 2 16 8v8l-4 6-4-6V8zM12 2v20M8 8l4 3 4-3M4 11l2.500 2.500V18L4 20l-1.500-4zM20 11l-2.500 2.500V18l2.500 2 1.500-4z"/>',
  bag: '<path d="M6 9c0-2 2-3 6-3s6 1 6 3l1.500 9c0 2-1 3-3 3h-9c-2 0-3-1-3-3zM9 6V4.500C9 3 10 2 12 2s3 1 3 2.500V6M5.500 13h13M10 12h4v4h-4z"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16" stroke-width="2.600"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
};
const icon = (n) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  (paths[n] || "") +
  "</svg>";
const elIcon = (id) =>
  ({ flarepaw: "fire", droplet: "water", sproutodon: "leaf", umbrelette: "burst", miko: "burst", voltkit: "bolt", pangnor: "shield", pufflet: "step", uvee: "burst" })[id] || ({fire:"fire",water:"water",flora:"leaf",thunder:"bolt",steel:"shield",stone:"shield"})[monari[id]?.element] || "burst";
const button = (id, label, style = "secondary", glyph = "") =>
  '<button type="button" class="' +
  style +
  '" data-do="' +
  id +
  '">' +
  (glyph ? icon(glyph) : "") +
  "<span>" +
  label +
  "</span></button>";
const round = (id, label, glyph) =>
  '<button type="button" class="round" data-do="' +
  id +
  '" aria-label="' +
  label +
  '" title="' +
  label +
  '">' +
  icon(glyph) +
  "</button>";
function fresh() {return createCampaign();}
let slot = 1; try { slot = lastSlot(localStorage); } catch {}
function load() {try{return readSlot(localStorage, slot);}catch{return null;}}
let save = load(),
  field = null,
  duel = null,
  mode = "title",
  panel = "",
  onModal = null,
  guideIndex = 0,
  pickerKind = "bond",
  press = null,
  width = 1,
  height = 1,
  last = 0,
  lastHud = "",
  movie = null,
  metErix = false,
  noticeTimer;
const disk = { getItem: k => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v), removeItem: k => localStorage.removeItem(k) };
const writerFor = (n, first) => createCampaignWriter(slotStorage(disk, n), first);
let commitSave = writerFor(slot, save), playedSince = 0;
// Every slot is its own game. Changing slot first puts the current one away.
function openSlot(n, next = readSlot(disk, n)) {
  persist(); slot = n; save = next; commitSave = writerFor(n, null); playedSince = 0;
  if (next) commitSave = writerFor(n, next);
}
const hint = (msg) => {
  notice.textContent = msg;
  notice.classList.add("show");
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => notice.classList.remove("show"), 2100);
};
function persist() {
  if(!save||!commitSave)return;
  try{if(commitSave(save)||playedSince>30){touchSlot(disk,slot,playedSince);playedSince=0;}rememberSlot(disk,slot);}catch{hint("Saving is unavailable. Export your save from the field journal before leaving.");}
}
function paintStick() {
  const el = screen.querySelector("[data-joystick]");
  if (!el) return;
  el.style.setProperty("--stick-x", stick.offsetX + "px");
  el.style.setProperty("--stick-y", stick.offsetY + "px");
  el.classList.toggle("held", stick.id !== null);
}
function cancelInput() {
  keys.clear();
  runPointers.clear();
  stick.reset();
  paintStick();
  press = null;
  duel?.cancelCharge();
  if (duel) duel.guardHeld = false;
  document.querySelectorAll(".held").forEach((e) => e.classList.remove("held"));
  screen.querySelector("[data-run]")?.setAttribute("aria-pressed", "false");
}
// The movies flash and cut quickly, so a device set to reduced motion skips them.
const calm = matchMedia("(prefers-reduced-motion: reduce)");
function openMovie(make) {
  const next = make(() => { movie = null; delete app.dataset.movie; last = performance.now(); });
  if (!next) return false;
  cancelInput(); movie = next; app.dataset.movie = next.kind; return true;
}
function drawBattle() {
  // Measured from the game itself, not from the glass: after a turn iOS can leave the page scrolled.
  const top = app.getBoundingClientRect().top, topOf = (selector, other) => { const box = screen.querySelector(selector)?.getBoundingClientRect(); return box?.height ? box.top - top : other; };
  const cap = topOf(".battle-deck", height), groundCap = topOf(".dock-center .energy", cap);
  duel.draw(ctx, width, height, Math.min(height, cap + 12), Math.min(height, groundCap + 12));
}
function burstMovie(actor) {
  if (!moviesEnabled() || calm.matches || movie || !duel) return false;
  const fight = duel, mine = actor === fight.p, foe = mine ? fight.e : fight.p;
  return openMovie(end => BurstMovie.start(app, { id: actor.id, skin: stageSkin(actor.id, actor.stage), bonder: mine ? fight.bonder : fight.enemyBonder, foe: creature(stageSkin(foe.id, foe.stage)), battle: drawBattle, done: end }));
}
// The first meeting on the terrace is a scene; after that he keeps it short.
async function meetErix(record) {
  const fight = () => startBattle(save.active, record?.id || "uvee", "erix", record);
  app.dataset.loading = "The Observation Terrace…";
  let art = null; try { art = await prepareSummit(save.avatar); } catch {}
  delete app.dataset.loading; if (mode !== "field" || movie) return;
  if (!art) { story("erix", "Erix", "You climbed all this way just to stare? Uvee, take position.", fight, "Challenge Erix · Lv. " + record.level); return; }
  metErix = true; openMovie(end => new SummitScene(app, art, { done: () => { end(); fight(); } }));
}
function scenes() {
  const shows = DEX.filter(e => hasMovie(e.id));
  modal("scenes", '<div class="sheet-head"><div><div class="kicker">Scene test</div><h2>Watch a scene</h2></div></div><div class="menu-stack">' + button("scene-summit", "Erix & Uvee · The Observation Terrace", "gold", "play") + '</div><h3>Soul Bursts</h3><div class="codex-grid">' + shows.map(e => '<button type="button" class="codex-card" data-do="scene-' + e.key + '"><img src="' + portrait(e.key) + '" alt="" loading="lazy"><strong>' + e.name + '</strong><small>' + monari[e.id].moves[3] + '</small></button>').join("") + "</div>", async act => {
    const key = act.slice(6), entry = dexEntry(key), id = entry?.id || key, skin = entry?.key || key, back = end => () => { end(); if (mode === "title") scenes(); }; closePanel(); app.dataset.loading = "Loading the scene…";
    const bonder = id === "umbrelette" ? "amari" : id === "uvee" ? "erix" : "player", rival = id === "uvee" ? "flarepaw" : "uvee"; let art = null;
    try { if (id === "summit") art = await prepareSummit(save?.avatar || "player"); else await Promise.all([prepareWholeBurst(id, bonder, skin), warmCreature(rival)]); } catch {}
    delete app.dataset.loading; if (mode !== "title" || movie) return;
    const shown = openMovie(end => id === "summit" ? art && new SummitScene(app, art, { done: back(end) }) : BurstMovie.start(app, { id, skin, bonder, foe: creature(rival), battle: () => { ctx.fillStyle = "#0a1a22"; ctx.fillRect(0, 0, width, height); }, done: back(end) }));
    if (!shown) { hint("That scene could not load. Check your connection and try again."); scenes(); }
  }, {});
}
// Every menu carries the same two signs in its top left corner: an arrow back to
// the screen before, and an X that leaves the menus altogether.
let onNav = null;
const exitMenus = () => { closePanel(); if (mode === "field") renderFieldHUD(); };
const navBar = nav => '<nav class="sheet-nav" aria-label="Menu navigation">' + (nav.back ? round("nav-back", nav.backLabel || "Back", "arrow") : "") + round("nav-close", nav.closeLabel || "Close", "close") + '</nav>';
function closePanel() {
  panel = "";
  onModal = null;
  onNav = null;
  overlay.replaceChildren();
  overlay.className = "";
  cancelInput();
}
function modal(name, html, callback, nav = null) {
  cancelInput();
  onNav = nav;
  panel = name;
  onModal = callback;
  overlay.className = "open " + name;
  overlay.innerHTML =
    '<section class="sheet" role="dialog" aria-modal="true" aria-label="' +
    ({
      pick: "Choose a Monari",
      "practice-settings": "Practice settings",
      "practice-moves": "Change practice moves",
      guide: "Battle field guide",
      codex: "Monari list",
      partner: "Monari summary",
      moves: "Monari techniques",
      bag: "Bag",
      slots: "Save slots",
      erase: "Are you sure?",
      menu: "Start menu",
      avatar: "Choose your Bonder",
      pause: "Pause menu",
      result: "Duel result",
      dialog: "Story dialogue",
      team: "Bonded team",
    }[name] || "Monarium") +
    '">' +
    (nav ? navBar(nav) : "") +
    html +
    "</section>";
  overlay.querySelector("button")?.focus({ preventScroll: true });
}
function useMode(next) {
  mode = next;
  delete app.dataset.loading;
  app.dataset.mode = next;
  lastHud = "";
  const wanted = next === "field" ? mapSoftness : 1;
  if (softness !== wanted) { softness = wanted; resize(); }
  closePanel();
  music(next);
}
function soundButton() {
  return round(
    "sound",
    soundEnabled() ? "Mute sound" : "Enable sound",
    soundEnabled() ? "sound" : "mute",
  );
}
function title() {
  useMode("title");
  field = null;
  duel = null;
  screen.innerHTML =
    '<div class="keyart"></div><div class="title-scrim"></div><div class="ember-dust" aria-hidden="true"></div>' +
    '<header class="cover-head"><div class="studio">' +
    icon("crest") +
    "<span>CHAMBERS<br><b>AI STUDIO</b></span></div>" +
    soundButton() +
    "</header>" +
    '<main class="cover-menu"><div class="chapter"><i></i> FIELD BETA <i></i></div><h1>Monarium</h1><div class="subtitle"><i></i> SOUL DUEL <i></i></div>' +
    '<h2>The First Rift</h2><div class="cover-actions">' +
    button("start", save ? "Continue" : "Start game", "gold", "play") +
    (save ? '<p class="cover-slot">Slot ' + slot + ' · ' + escapeHTML(chapterLine(save)) + '</p>' : "") +
    '<div class="sub-actions">' +
    (anySave(disk) ? button("load-game", "Load game", "ghost", "book") + button("new-game", "New game", "ghost", "crest") : "") +
    button("practice", "Practice duel", "ghost", "swords") +
    button("codex", "Monari list", "ghost", "book") +
    button("erix-test", "Challenge Erix", "ghost", "crest") +
    button("scenes", "Watch scenes", "ghost", "play") +
    "</div></div></main>" +
    '<footer class="cover-foot"><span><b>◆</b> CHAMBERS AI STUDIO ORIGINAL</span><span>' + BUILD + '</span></footer>';
}
// Load, start and delete games. `fresh` lists the same slots with starting over in mind.
function slotScreen(starting = false) {
  const slots = listSlots(disk), full = slots.every(s => s.save);
  modal("slots", '<div class="sheet-head"><div><div class="kicker">' + (starting ? "New game" : "Your games") + '</div><h2>' + (starting ? "Where should it go?" : "Load game") + '</h2></div></div><p class="slot-tip">' + (starting ? full ? "All " + SLOTS + " slots are in use. Pick one to start over in, or go back and delete one." : "Pick an empty slot. Your other games stay as they are." : "Each slot is its own adventure. The game saves by itself while you play.") + '</p>' + slotList(slots, { current: slot }), act => {
    const n = Number(act.split("-")[1]), chosen = slots[n - 1]; if (!chosen) return;
    if (act.startsWith("erase-")) { confirmErase(n, () => slotScreen(starting)); return; }
    if (!chosen.save) { openSlot(n, null); beginAssignment(); return; }
    if (starting) { confirmErase(n, () => slotScreen(true), () => { openSlot(n, null); beginAssignment(); }); return; }
    openSlot(n); if (save) beginField(); else beginAssignment();
  }, { closeLabel: "Back to the title screen", close: () => { closePanel(); title(); } });
}
function confirmErase(n, back, then) {
  const s = listSlots(disk)[n - 1];
  modal("erase", '<div class="sheet-head"><h2>' + (then ? "Start over in slot " : "Delete slot ") + n + '?</h2></div><p>' + escapeHTML(chapterLine(s.save)) + ', ' + s.save.collection.length + ' partner' + (s.save.collection.length === 1 ? "" : "s") + '. This game will be gone for good.</p><div class="menu-stack">' + button("no", "Keep it", "gold") + button("yes", then ? "Erase it and start over" : "Delete it", "secondary danger") + '</div>', act => {
    if (act !== "yes") { back(); return; }
    if (n === slot) { save = null; commitSave = null; }
    eraseSlot(disk, n);
    if (then) { commitSave = writerFor(n, null); then(); return; }
    if (n === slot) { slot = lastSlot(disk); save = load(); commitSave = writerFor(slot, save); }
    back();
  }, { back });
}
// From the field: put a copy of this game into another slot and play on here.
function saveScreen() {
  persist(); touchSlot(disk, slot, playedSince); playedSince = 0;
  const slots = listSlots(disk);
  modal("slots", '<div class="sheet-head"><div><div class="kicker">Saved</div><h2>Save game</h2></div></div><p class="slot-tip">Slot ' + slot + ' is saved, and keeps saving by itself. Tap another slot to keep a copy of this moment there.</p>' + slotList(slots, { current: slot, mode: "save" }), act => {
    const n = Number(act.split("-")[1]); if (!n || n === slot) return;
    const put = () => { try { copySlot(disk, slot, n, save); hint("A copy is in slot " + n); } catch { hint("There was no room to save a copy"); } saveScreen(); };
    if (!slots[n - 1].save) { put(); return; }
    modal("erase", '<div class="sheet-head"><h2>Replace the game in slot ' + n + '?</h2></div><p>' + escapeHTML(chapterLine(slots[n - 1].save)) + ' is in there now. It will be gone for good.</p><div class="menu-stack">' + button("no", "Keep it", "gold") + button("yes", "Replace it", "secondary danger") + '</div>', choice => choice === "yes" ? put() : saveScreen(), { back: saveScreen });
  }, { back: startMenu, backLabel: "Back to Start menu" });
}
function beginAssignment() {
  save=fresh();persist();beginField();
  story("warren_ellis","Dr. Warren Ellis","Welcome to your first government-funded Field Bonder assignment. Research wild Monari, help those in danger, and investigate misuse of BondTech. First, meet the three partners here. The choice belongs to both of you.",()=>pick("bond"),"Meet the partners");
}
function confirmStarter(id){
  const introductions={flarepaw:"Flarepaw steps forward, sparks dancing around its paws. It watches your hand, then offers its own.",droplet:"Droplet circles you curiously, balancing a little bubble above its palm. It waits for you to reach back.",sproutodon:"Sproutodon stands quietly at your side. When a Soul Sprite drifts past, it shifts to shelter it, then looks up at you."};
  story("warren_ellis",monari[id].name,introductions[id]+" Government support starts the assignment; trust is something you will build together.",()=>{
    if(!selectStarter(save,id))return;persist();renderFieldHUD();warmCreature(id);resumeStory();
  },"Offer a partnership");
}
function story(id, speaker, text, done, cta = "Continue") {
  modal(
    "dialog",
    '<div class="dialog-person"><img src="' +
      avatar(id) +
      '" alt=""></div><div class="dialog-body"><div class="kicker">' +
      speaker +
      "</div><p>" +
      text +
      "</p>" +
      button("next", cta, "gold small", "chevron") +
      (cta === "Continue" ? "" : button("later", "Not now", "secondary small")) +
      "</div>",
    (act) => {
      if (act === "later") closePanel();
      if (act === "next") {
        closePanel();
        done?.();
      }
    },
  );
}
const PRACTICE_KEY='monarium:first-rift:practice-settings';
let practiceConfig;try{practiceConfig=practiceSettings(JSON.parse(localStorage.getItem(PRACTICE_KEY)||'{}'));}catch{practiceConfig=practiceSettings();}
let practiceMatch=null;
const otherThan=id=>{const pool=ids.filter(other=>other!==id);return pool[Math.floor(Math.random()*pool.length)];};
const practiceChoice=id=>({loadouts:{[id]:practiceLoadout(id,localStorage)},known:{[id]:practiceKnown(id)}});
// Swap moves before a practice duel, or in the middle of one without a restart.
function practiceMoves(id,slot=0,filter="All",back=closePanel,backLabel="Back to the duel",scroll=0){
 modal("practice-moves",'<div class="sheet-head"><div><div class="kicker">'+monari[id].name+'</div><h2>Change moves</h2></div></div>'+practiceMovesView(id,slot,filter,localStorage)+'<div class="menu-stack">'+(isDefault(id,localStorage)?"":button("reset-moves","Back to starting moves","secondary"))+button("done",backLabel,"gold")+'</div>',act=>{
  const at=overlay.querySelector(".sheet").scrollTop;
  if(act==="done"){back();return;}
  if(act==="reset-moves")resetPracticeMoves(id,localStorage);
  else if(act.startsWith("slot-")){practiceMoves(id,Number(act.slice(5)),filter,back,backLabel,at);return;}
  else if(act.startsWith("show-")){practiceMoves(id,slot,act.slice(5),back,backLabel,at);return;}
  else if(act.startsWith("use-"))setPracticeMove(id,slot,act.slice(4),localStorage);
  else return;
  if(mode==="battle"&&duel?.kind==="practice"&&duel.p.id===id){duel.setMoves(practiceLoadout(id,localStorage),practiceKnown(id));warmFighter(duel.p);}
  else warmDuel(id,practiceTechniques(id,localStorage));
  practiceMoves(id,slot,filter,back,backLabel,at);
 },{back,backLabel});
 overlay.querySelector(".sheet").scrollTop=scroll;
}
function practiceSetup(player,enemy=rivalPick(player),during=false,open=false){
 const mine=practiceTechniques(player,localStorage);
 warmDuel(player,mine);warmDuel(enemy,monari[enemy].techniques);
 const view=matchupView(player,enemy,mine);
 modal('practice-settings','<div class="sheet-head"><div><div class="kicker">Training field</div><h2>'+(during?'Practice duel':'Ready to fight?')+'</h2></div>'+'</div>'+view.versus+button('start',during?'Restart duel':'Fight!','gold fight-now','swords')+(during?button('finish-practice','Finish practice','secondary'):'')+practiceSlots(player,localStorage)+'<div class="matchup-opponent"><div id="practice-opponent"></div>'+button('random','Random','secondary')+'</div><details class="practice-options"><summary>How ranges work</summary>'+view.legend+'</details>'+view.moves+practiceView(player,enemy,practiceConfig)+(during?'':'<div class="menu-stack">'+button('pick','Pick another fighter')+'</div>'),act=>{
  if(act==='close'){closePanel();return;}
  if(act==='reset'){practiceConfig=practiceSettings();try{localStorage.removeItem(PRACTICE_KEY);}catch{}practiceSetup(player,enemy,during,true);return;}
  practiceConfig=readPracticeView(overlay);try{localStorage.setItem(PRACTICE_KEY,JSON.stringify(practiceConfig));}catch{}
  if(act.startsWith('slot-')){practiceMoves(player,Number(act.slice(5)),'All',()=>practiceSetup(player,enemy,during),during?'Back':'Back to the match');return;}
  if(act==='pick'){pick('practice');return;}
  if(act==='random'){practiceSetup(player,otherThan(player),during);return;}
  if(act==='finish-practice'){closePanel();finishBattle('practice');return;}
  if(act==='start'){closePanel();startBattle(player,enemy,'practice');}
 },{back:during?()=>{closePanel();pause();}:()=>pick('practice'),backLabel:during?'Back to pause':'Back to fighters'});
 if(open)overlay.querySelector('.practice-options').open=true;
 mountMonariPicker(overlay.querySelector('#practice-opponent'),{ids,value:enemy,label:'opponent Monari',onChange:next=>{practiceConfig=readPracticeView(overlay);practiceSetup(player,next,during);}});
}
function pick(kind) {
  pickerKind = kind;
  modal(
    "pick",
    '<div class="sheet-head"><div><div class="kicker">' +
      (kind === "bond" ? "First Soul Bond" : "Training field") +
      "</div><h2>" +
      (kind === "bond" ? "Choose your partner" : "Choose your fighter") +
      "</h2></div>" +
      '</div><div class="pick-list">' +
      (kind === "bond" ? starterIds : ids)
        .map((id) => {
          const m = monari[id];
          return (
            '<button class="pick-card" data-do="select-' +
            id +
            '" style="--element:' +
            m.color +
            '"><img src="' +
            portrait(id) +
            '" alt=""><div>' + elementBadges(m) + '<strong>' +
            m.name +
            "</strong><small>" +
            m.className + " · " + ARCHETYPE_LABEL[m.archetype] +
            "</small></div>" +
            icon("chevron") +
            "</button>"
          );
        })
        .join("") +
      "</div>",
    (act) => {
      if (act === "close") return closePanel();
      if (!act.startsWith("select-")) return;
      const id = act.slice(7);
      warmCreature(id);
      chime();
      if (pickerKind === "practice" || pickerKind === "erix-test") {
        closePanel();
        practiceSetup(id, pickerKind === "erix-test" ? "uvee" : rivalPick(id));
        return;
      }
      closePanel();confirmStarter(id);
    },
    {},
  );
}
function guide() {
  const id = ids[guideIndex],
    m = monari[id];
  modal(
    "guide",
    '<div class="sheet-head"><div><div class="kicker">Monari collection</div><h2>Field guide</h2></div>' +
      '</div><div class="specimen" style="--element:' +
      m.color +
      '"><img src="' +
      portrait(id) +
      '" alt="' +
      m.name +
      '"><div>' + elementBadges(m) + '<h3>' +
      m.name +
      "</h3><p>" +
      m.notes +
      '</p><p><b>' + m.ability.name + '</b> · ' + m.ability.description + '</p></div></div><dl class="species-stats" aria-label="Species stats at level 7">' +
      [["HP", "hp"], ["Attack", "attack"], ["Defense", "defense"], ["Sp. Attack", "specialAttack"], ["Sp. Defense", "specialDefense"], ["Speed", "speed"], ["Aura", "aura"]]
        .map(([label, key]) => '<div><dt>' + label + '</dt><dd>' + m.stats[key] + '</dd></div>').join("") +
      '</dl><p class="progression-help">Species baseline at level 7. Attack and Sp. Attack scale physical and special damage against the matching defense. Speed affects approach movement, startup, cooldowns and recovery. Aura is how much it can hold: a deeper reserve pays for more moves and refills faster.</p><div class="move-list">' +
      [["Basic", m.moves[0]], ...m.techniques.map(t => { const p = moveProfile(id, t.clip, t); return [t.element + " · " + t.cost + " Aura · " + p.weight + " / " + p.range + (p.armor ? " · Timed armor" : ""), t.name]; }), ["Soul Burst", m.moves[3]]]
        .map(([label, name]) => "<div><small>" + label + "</small><b>" + name + "</b></div>")
        .join("") +
      '</div><p class="progression-help">Level grows strength. Bond (1–10) grows trust. Live Sync improves strength and critical chances; hits, guards and dodges restore it. The Soul meter below charges your Burst separately.</p><p class="progression-help"><b>What stops what:</b> any clean hit stops a tapped basic. Charged attacks and moves only stop for a charged attack, a heavy move or a timed counter. Nothing stops a Soul Burst: guard it or step away.</p><details class="learnset"><summary>Compatible move pool</summary><p>' + [...m.techniques, ...learnsetFor(m.profile)].filter((t, i, all) => all.findIndex(other => other.name === t.name) === i).sort((a, b) => a.level - b.level).map(t => 'Lv. ' + t.level + ' · ' + t.name).join('<br>') + '</p><small>Open Start → Your Monari → Summary → Techniques to manage your partner’s four slots. Learned battle techniques can be equipped; later Codex records remain documented until available.</small></details><details class="learnset"><summary>Battle rules &amp; elements</summary><p>Basic attacks cost no Aura. Fast fighters can chain four; sturdy fighters three, then basics recover briefly. Pause for 0.9 seconds to reset the chain. Each attack must finish before another starts. Techniques have individual cooldowns and can follow a finished move immediately, with enough Aura. Hold Basic for a charged strike. Hits require contact; attacks can miss a moving target.</p><p>Guard costs 8 Aura plus 14 per second, lasts up to 2 seconds plus its release, and can break. A guard timed in the first 0.16 seconds takes less chip damage. Aura Step costs no Aura and has its own cooldown: evade during its middle, not its startup or landing. Both sides follow the same rules.</p><p>Close attacks approach using Speed. Mid-range Vine Lash stays planted and can miss distant targets. Long projectiles have limited travel. Light hits can interrupt wind-up; simultaneous contacts trade. A gold glow marks a move’s active armor window: light hits still deal damage but cannot stop it. Heavy hits can break armor. Startup and recovery remain vulnerable.</p><p>Fire beats Flora. Flora beats Water. Water beats Fire. Super-effective moves deal 1.75× damage; resisted moves deal 0.75×. Dual-type defenses average the two matchups. Each move uses its listed element.</p></details><div class="page-nav">' +
      round("prev", "Previous Monari", "left") +
      "<span>" +
      (guideIndex + 1) +
      " / " + ids.length + "</span>" +
      round("next", "Next Monari", "right") +
      '</div><a class="classic-link" href="/classic.html">Classic game modes</a>',
    (act) => {
      if (act === "close") {
        closePanel();
        return;
      }
      if (act === "prev" || act === "next") {
        guideIndex = (guideIndex + (act === "prev" ? ids.length - 1 : 1)) % ids.length;
        guide();
      }
    },
    {},
  );
}
function beginField() {
  duel = null;
  useMode("field");
  field = new Field(save, {
    save: persist,
    wild: () => rivalPick(rivalPick(save.starter)),
    interact,
    encounter:offerWild,
    task:()=>tell(beatOf(save)?.done,finishBeat),
  });
  const scene = field;
  app.dataset.loading = "Entering the field…";
  renderFieldHUD();
  const partners = save.active ? [save.active] : ids;
  Promise.all([
    warmField(scene),
    warmWalker(save.avatar),
    appearanceReady.then(()=>Promise.all(partners.flatMap(id=>[...new Set([id,save.partners?.[id]?stageSkin(id,anchorStage(id,save.partners[id].level,save.anchors?.[id])):id])]).map(warmCreature))),
  ]).then(() => {
    if (mode === "field" && field === scene) { delete app.dataset.loading; resumeStory(); scene.open = true; }
  });
}
// The ground is painted a square at a time, so the page never locks up.
async function warmField(scene) {
  await new Promise(done => setTimeout(done, 30));
  while (field === scene && scene.warm(width, height) > 0) await new Promise(done => setTimeout(done, 0));
  if (field === scene) scene.readMap();
  scene.ready = true;
}
// Who is walking, and how their lead partner is doing.
function bonderCard() {
  const id = save.active, face = '<span class="hud-face"><img src="' + avatar(save.avatar) + '" alt=""></span>';
  if (!id) return '<button type="button" class="hud-card" data-do="pause" aria-label="Field Bonder. Open the menu">' + face + '<span class="hud-info"><span class="hud-name"><strong>Field Bonder</strong></span><small>No partner yet</small></span></button>';
  const { level, xp } = save.partners[id], hp = Math.max(0, Math.round(save.health[id])), full = maximumHP(save, id), need = levelXPNeeded(level), name = monari[id].name;
  const bar = (key, label, now, all) => '<span class="hud-bar ' + key + (key === "life" && now < all * .3 ? " low" : "") + '"><b>' + label + '</b><i><em style="width:' + Math.min(100, now / all * 100) + '%"></em></i><small>' + now + "/" + all + "</small></span>";
  return '<button type="button" class="hud-card" data-do="team" aria-label="' + escapeHTML(name) + ", level " + level + ", " + hp + " of " + full + ' HP. Open your team">' + face + '<span class="hud-info"><span class="hud-name"><img src="' + portrait(id) + '" alt=""><strong>' + escapeHTML(name) + "</strong><small>Lv. " + level + "</small></span>" + bar("life", "HP", hp, full) + bar("exp", "EXP", level >= MAX_LEVEL ? need : xp, need) + "</span></button>";
}
function renderFieldHUD() {
  cancelInput();
  const o = currentGoal();
  screen.innerHTML =
    '<header class="field-head">' + bonderCard() +
    '<div class="hud-place"><button type="button" class="hud-map" data-do="journal" aria-label="Map. Open the journal and routes"><canvas width="264" height="264" aria-hidden="true"></canvas></button><strong>' +
    escapeHTML(region(save.map).name) + "</strong></div></header>" +
    '<button class="objective" data-do="follow" aria-label="Follow trail to ' +
    o[0] +
    '"><i>◆</i><span>' +
    escapeHTML(o[1]) +
    "</span>" +
    icon("chevron") +
    "</button>" +
    '<div class="field-controls"><div class="joystick" data-joystick role="group" tabindex="0" aria-label="Movement joystick. Drag to walk; release to stop. Keyboard: arrows or WASD.">' +
    '<span class="joystick-ring" aria-hidden="true"></span><span class="joystick-thumb" aria-hidden="true"><i></i></span></div><div class="field-actions">' +
    button("codex", "Monarium", "hud-round hud-codex", "gem") + button("bag", "Items", "hud-round hud-bag", "bag") + button("pause", "Menu", "hud-round hud-menu", "menu") +
    '<button type="button" class="run-circle" data-run aria-label="Hold to run" aria-pressed="false" title="Hold Run, Shift or B">' +
    icon("step") + '<strong>Run</strong><small>HOLD</small></button>' +
    button("interact", "Interact", "action-circle", "wings") +
    "</div></div>";
}
function travel(map){
  if(save.map==="verge"){hint("There is no way back from here yet");return;}
  if(!changeRegion(save,map)){hint("Complete Renzo’s field-readiness spar first");return;}
  persist();beginField();
}
function recover(){save.map="town";Object.assign(save,REGIONS.town.landmarks.camp);healTeam(save);persist();beginField();hint("Field station · every partner fully restored");}
function offerWild(){
  if(panel||!save.renzoDone||save.map==="town")return;
  const record=rollEncounter(save.map,Math.random,!beatOf(save));if(!record)return;
  record.level=wildLevel(save.map,record.level,save.partners[save.active].level);
  if(!save.seen.includes(record.id))save.seen.push(record.id);persist();
  const leave=()=>{if(field){field.encounterPending=false;field.encounterDistance=0;field.encounterGrace=4;}closePanel();};
  modal("encounter",'<div class="result-art"><img src="'+portrait(record.id)+'" alt=""></div><div class="kicker">'+region(save.map).name+' · Wild encounter</div><h2>'+monari[record.id].name+'</h2>'+elementBadges(monari[record.id])+'<p>Level '+record.level+'. Approach carefully. A settled Monari may accept your offer of partnership.</p><div class="result-actions">'+button("engage","Approach","gold","paw")+button("leave","Leave it in peace")+'</div>',act=>{if(act==="engage")startBattle(save.active,record.id,"wild",record);else leave();});
}
function fieldStation(){
  const reported=submitResearch(save);healTeam(save);persist();
  story("warren_ellis","Dr. Warren Ellis","Your partners are fully restored. "+(reported?reported+" new species reports submitted. ":"")+"Your journal holds "+save.seen.length+" observed species and "+save.collection.length+" registered partners. "+(save.rescued&&save.amariWins&&save.erixWins?"Both rival assessments are complete. Continue surveying, train your team, and return for stronger rematches.":save.renzoDone?"Investigate the Obelisk supply post in Soulwood Glade, then test your team against Amari and Erix. Research begins with watching how Monari live.":"Renzo’s field-readiness spar is the next step. Follow your assignment marker east."),null,"Return to fieldwork");
}
/* ── The story: chapters.js says what happens, this makes it happen ── */
let talk=null,card=null;
function tell(lines,done){
  if(!lines?.length){done?.();return;}
  cancelInput();panel="talk";onModal=null;onNav=null;overlay.replaceChildren();overlay.className="";
  talk=new StoryTalk(app,save,lines,()=>{talk=null;if(panel==="talk")panel="";cancelInput();persist();done?.();});
}
// Called whenever the field is ready: picks the story up exactly where it was left.
function resumeStory(){
  if(mode!=="field"||panel||talk)return;
  const beat=beatOf(save),story=storyOf(save);if(!beat)return;
  if(story.card<beat.chapter){story.card=beat.chapter;persist();panel="talk";card=chapterCard(app,chapterOf(save),()=>{card=null;if(panel==="talk")panel="";resumeStory();});return;}
  if(story.step===WON)tell(beat.won,finishBeat);
}
function finishBeat(){
  const travelTo=beatOf(save)?.travel;nextBeat(save);
  if(travelTo){save.map=travelTo;Object.assign(save,region(travelTo).spawn);healTeam(save);persist();beginField();return;}
  persist();if(field)field.waitingStory=false;renderFieldHUD();resumeStory();
}
function runStory(){
  const beat=beatOf(save),story=storyOf(save);if(!beat||beat.map!==save.map){hint("Follow the trail at the top of the screen");return;}
  if(story.step===DOING)return storyTask(beat,story);
  if(story.step===WON){resumeStory();return;}
  // After a lost duel the talk isn't played again from the top.
  const again=story.heard===beat.id&&beat.fight,go=()=>{
    story.heard=beat.id;
    if(beat.fight){const {kind,record}=storyFight(save,beat);persist();if(beat.scene==="summit"&&!again&&!calm.matches){meetErix(record);return;}startBattle(save.active,record?.id||"flarepaw",kind,record);if(duel)duel.storyBeat=beat.id;return;}
    if(taskOf(beat)){story.step=DOING;story.got=[];persist();if(field)field.waitingStory=false;renderFieldHUD();if(beat.echo)hint("Watch the light, then touch the crystals in the same order");return;}
    finishBeat();
  };
  tell(again?beat.say.filter(l=>!["fx","ask","name","seal","if"].includes(l[0])).slice(-1):beat.say,go);
}
function storyTask(beat,story){
  const pick=field?.spot?.pick;if(pick===undefined)return;
  if(beat.seek){story.got.push(pick);note(660,.25,.05,"sine");note(990,.35,.03,"sine");persist();renderFieldHUD();const all=story.got.length>=beat.seek.spots.length;tell([...(beat.seek.each[Math.min(story.got.length-1,beat.seek.each.length-1)]||[]),...(all?beat.done||[]:[])],()=>{if(all)finishBeat();});return;}
  if(beat.echo){
    if(story.got.length>=beat.echo.order.length)return;
    const right=beat.echo.order[story.got.length]===pick;field.flash=pick;field.flashEnd=field.time+.7;
    if(!right){story.got=[];note(150,.4,.07,"sawtooth");hint("That wasn’t it. Listen to the light again");field.answering=false;renderFieldHUD();return;}
    note(SONG[pick],.6,.07,"sine");story.got.push(pick);field.answering=true;renderFieldHUD();
    if(story.got.length>=beat.echo.order.length)setTimeout(()=>{if(mode==="field")tell(beat.done,finishBeat);},650);
  }
}
const currentGoal=()=>{const goal=goalOf(save);return goal?[chapterOf(save).title,goal]:fieldObjective(save);};
function interact(location){
  if(location==="story"){runStory();return;}
  if(!location){hint("Approach a character, or open your journal for routes");return;}
  if(location==="camp"){if(!save.starter)pick("bond");else fieldStation();return;}
  if(!save.active){hint("Meet Dr. Ellis and your first partner");return;}
  if(Object.hasOwn(REGIONS,location)){travel(location);return;}
  if(location==="rest"){healTeam(save);persist();hint("Field rest · every partner fully restored");renderFieldHUD();return;}
  if(location==="scout"){offerWild();return;}
  if(Object.hasOwn(BONDERS,location)&&!['amari','erix'].includes(location)){
    const b=BONDERS[location],record=bonderEncounter(save,location);
    story(b.sprite,b.name,(b.after&&storyOf(save).done?b.after:b.intro)+' '+(record.wins?'Rematch '+(record.wins+1)+'. ':'')+'Team: '+record.team.map(r=>monari[r.id].name+' Lv. '+r.level).join(', ')+'.',()=>startBattle(save.active,record.id,'trainer',record),'Challenge · '+record.team.length+' Monari');return;
  }
  if(location==="arena"){
    const record=encounterOptions(save,"renzo");
    story("renzo","Renzo",save.renzoDone?"Another spar? Read the wind-up, manage your Aura, and protect your partner.":"Before your first assignment, show me you can respond under pressure. Guard, step, and use the space. I’ll restore your team after the spar.",()=>startBattle(save.active,record.id,"renzo",record),"Spar with Renzo");return;
  }
  if(location==="amari"){
    if(!save.renzoDone){story("amari","Amari","Umbrelet and I are checking the rift trail. Meet Renzo first—then come find us in Soulwood Glade.");return;}
    const record=encounterOptions(save,"amari");
    story("amari","Amari",save.amariWins?"Umbrelet remembers your timing. We’ve been training too. Ready for another round?":"Umbrelet and I found traces of forced SoulSprite transport. Help the wild Monari first. When you’re ready, let’s see what your team has learned.",()=>startBattle(save.active,"umbrelette","amari",record),"Challenge Amari · Lv. "+record.level+" · "+record.team.length+" Monari");return;
  }
  if(location==="erix"){
    const record=encounterOptions(save,"erix");
    if(!save.erixWins&&!metErix&&!calm.matches){meetErix(record);return;}
    story("erix","Erix",save.erixWins?"You adapted. So have we. Uvee, let’s measure the difference.":"Back again. I don’t work for anyone, and I don’t need an audience. Uvee, take position.",()=>startBattle(save.active,"uvee","erix",record),"Challenge Erix · Lv. "+record.level+" · "+record.team.length+" Monari");return;
  }
  if(location==="grunt"){
    if(save.rescued){story("obelisk_grunt","Abandoned supply post","The transport cages are open. The freed SoulSprites have returned to the glade. Amari is waiting by the old stone terrace.");return;}
    const record=encounterOptions(save,"grunt");
    story("obelisk_grunt","Obelisk Order operative","These SoulSprites are scheduled for transport. Your field badge doesn’t give you authority over our cargo.",()=>startBattle(save.active,record.id,"grunt",record),"Stop the transport");return;
  }
  if(location==="sera"){
    const record=encounterOptions(save,"trainer");
    story("sera","Field Bonder Sera","The coast’s wild partners fight differently from the forest’s. I can help you test your team before you face Erix. He trains alone up on the terrace.",()=>startBattle(save.active,record.id,"trainer",record),"Spar with Sera · Lv. "+record.level);
  }
}
function fieldJournal(){
  const o=currentGoal();
  modal("journal",'<div class="sheet-head"><div><div class="kicker">Field Bonder assignment</div><h2>Field journal</h2></div></div>'+(goalOf(save)?'<h3>Chapter '+beatOf(save).chapter+' · '+escapeHTML(o[0])+'</h3>':'')+'<p>'+escapeHTML(o[1])+'.</p>'+sealRow(save)+'<div class="mission-checks"><span>'+ (save.renzoDone?'✓':'○')+' Renzo’s assessment</span><span>'+(save.rescued?'✓':'○')+' Free the SoulSprites</span><span>'+(save.amariWins?'✓':'○')+' Amari · '+save.amariWins+' wins</span><span>'+(save.erixWins?'✓':'○')+' Erix · '+save.erixWins+' wins</span></div><h3>Routes</h3><div class="menu-stack">'+Object.entries(REGIONS).filter(([id])=>id!=="verge").map(([id,r])=>button("travel-"+id,(save.map===id?"You are here · ":"")+r.name,"secondary","compass")).join("")+'</div><h3>Bonder rematches</h3><div class="bonder-records">'+Object.entries(BONDERS).filter(([,b])=>!b.post||storyOf(save).done).map(([id,b])=>{const r=bonderEncounter(save,id);return '<div><img src="'+avatar(b.sprite)+'" alt=""><b>'+b.name+'</b><small>'+r.wins+' wins · Lv. '+r.level+' · '+r.team.length+' Monari</small><span>'+r.team.map(p=>monari[p.id].name).join(' · ')+'</span></div>';}).join('')+'</div><h3>Research · '+save.seen.length+' observed / '+save.researched.length+' reported</h3><div class="research-grid">'+ids.map(id=>'<div><img src="'+portrait(id)+'" alt=""><b>'+monari[id].name+'</b><small>'+(save.collection.includes(id)?"Registered partner":save.seen.includes(id)?"Observed":"Not observed")+'</small></div>').join("")+'</div><p class="progression-help">Your progress saves on this browser and device. Export a backup to move it to another browser or preview.</p><div class="result-actions">'+button("export-save","Export save","secondary","book")+button("import-save","Import save","secondary","book")+'</div>',act=>{
    if(act==="close"){startMenu();return;}
    if(act.startsWith("travel-")){if(act.slice(7)===save.map){closePanel();return;}travel(act.slice(7));return;}
    if(act==="export-save"){const url=URL.createObjectURL(new Blob([JSON.stringify(save,null,2)],{type:"application/json"})),link=document.createElement("a");link.href=url;link.download="monarium-field-save.json";document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);hint("Save backup exported");}
    if(act==="import-save"){
      const input=document.createElement("input");input.type="file";input.accept=".json,application/json";input.hidden=true;document.body.append(input);input.oncancel=()=>input.remove();
      input.onchange=async()=>{const file=input.files?.[0];input.remove();if(!file)return;try{const next=decodeCampaign(await file.text());modal("import",'<div class="sheet-head"><h2>Load this field save?</h2></div><p>'+monari[next.starter].name+' · '+next.collection.length+' partners · '+region(next.map).name+'. Your current local save will be backed up.</p>'+button("confirm-import","Load save","gold")+button("cancel","Cancel"),choice=>{if(choice==="confirm-import"){save=next;persist();beginField();}else fieldJournal();},{back:fieldJournal,backLabel:"Back to the journal"});}catch(error){hint(error.message);}};input.click();
    }
  },{back:startMenu,backLabel:"Back to Start menu"});
}
function partnerSummary(id) {
  const p = partnerRecord(id, save.partners?.[id], { bondLevel: id === save.starter ? 3 : 1 });
  return "Lv. " + p.level + " · Bond " + p.bondLevel + "/10<br>" +
    (p.level < 100 ? p.xp + "/" + levelXPNeeded(p.level) + " XP" : "Max level") + " · " +
    (p.bondLevel < 10 ? p.bondXP + "/" + bondXPNeeded(p.bondLevel) + " Bond XP" : "Max bond");
}
function team(){
  modal("team",teamView(save),act=>{
    if(act==="menu"){startMenu();return;}
    if(act==="close"){closePanel();renderFieldHUD();return;}
    if(act.startsWith("inspect-")){partnerPanel(act.slice(8));return;}
    if(act.startsWith("lead-")&&save.team.includes(act.slice(5))){save.active=act.slice(5);warmCreature(save.active);persist();team();return;}
    if(act.startsWith("party-")){const error=toggleParty(save,act.slice(6));if(error)hint(error);else{persist();team();}}
  },{back:startMenu,backLabel:"Back to Start menu"});
}
function partnerPanel(id,tab="stats"){
  if(!save?.collection.includes(id))return;
  modal("partner",partnerView(save,id,tab),act=>{
    if(act==="team"){team();return;}
    if(act==="stats"||act==="moves"||act==="stages"){partnerPanel(id,act);return;}
    if(act.startsWith("teach-")){teach(id,act.slice(6));return;}
    if(act.startsWith("ability-")){const error=chooseAbility(save,id,act.slice(8));if(error)hint(error);else{persist();partnerPanel(id,"stats");overlay.querySelector(".ability-card.is-active")?.scrollIntoView({block:"center"});}return;}
    if(act.startsWith("anchor-")){const stage=Number(act.slice(7)),error=reanchor(save,id,stage);if(error)hint(error);else{persist();chime();hint("Soul Anchor · "+stageName(monari,id,stage));partnerPanel(id,"stages");}return;}
    if(act.startsWith("slot-")){movePicker(id,Number(act.slice(5)));return;}
    if(act.startsWith("codex-"))codexEntry(id,"stats",()=>partnerPanel(id,tab));
  },{back:team,backLabel:"Back to your Monari"});
}
function teach(id,key,{fresh=false,done=()=>partnerPanel(id,"moves")}={}){
  modal("moves",teachView(save,id,key,{fresh}),act=>{
    if(act==="moves-back"||act==="keep"){done();return;}
    if(act.startsWith("into-")){const error=equip(save,id,Number(act.slice(5)),key);if(error)hint(error);else{persist();chime();}done();}
  },fresh?null:{back:done,backLabel:"Back to moves"});
}
// What a level brought: new moves to teach, a new ability, a new stage. One at a
// time, then back to the field.
function growthMoments(rewards,done){
  const steps=rewards.flatMap(r=>[...(r.stage?[{r,kind:"stage"}]:[]),...(r.ability?[{r,kind:"ability"}]:[]),...(r.lessons||[]).map(key=>({r,kind:"move",key}))]);
  const next=()=>{
    const step=steps.shift();if(!step){done();return;}
    const {r,kind,key}=step,name=monari[r.id].name;
    if(kind==="move"){teach(r.id,key,{fresh:true,done:next});return;}
    if(kind==="stage"){
      const form=stageOf(r.id,r.stage);chime();
      modal("result",'<div class="result-art evolve"><img class="evolve-from" src="'+portrait(stageSkin(r.id,r.stage-1))+'" alt=""><img class="evolve-to" src="'+portrait(form.id)+'" alt=""></div><div class="kicker">Stage '+r.stage+' is open</div><h2>'+name+' can become '+form.name+'</h2><p>'+form.summary+' '+name+' chooses when: press <b>Ascend</b> in a duel to step up, for as long as Sync lasts.</p><p>Or make '+form.name+' the Soul Anchor, and that is who starts every duel.</p><div class="result-actions">'+button("ascend-ok","Stay "+(r.stage>2?"as now":name),"gold","crest")+button("anchor","Anchor as "+form.name)+'</div>',act=>{if(act==="anchor"){reanchor(save,r.id,r.stage);persist();}next();});return;
    }
    const ability=abilitiesOf(monari,r.id).find(a=>a.id===r.ability);
    modal("result",'<div class="result-art"><img src="'+portrait(r.id)+'" alt=""></div><div class="kicker">New ability</div><h2>'+name+': '+ability.name+'</h2><p>'+ability.description+'</p><p class="progression-help">One ability is active at a time. You can change it on the summary screen.</p><div class="result-actions">'+button("use","Use "+ability.name,"gold","crest")+button("keep","Keep the current one")+'</div>',act=>{if(act==="use"){chooseAbility(save,r.id,r.ability);persist();}next();});
  };
  next();
}
function movePicker(id,slot){
  modal("moves",movePickerView(save,id,slot),act=>{
    if(act==="moves-back"){partnerPanel(id,"moves");return;}
    if(act.startsWith("equip-")){const error=equipTechnique(save,id,slot,act.slice(6));if(error)hint(error);else{persist();hint("Technique equipped");partnerPanel(id,"moves");}}
  },{back:()=>partnerPanel(id,"moves"),backLabel:"Back to moves"});
}
function codex(){
  modal("codex",codexView(save,codexState,mode==="field"),act=>{
    if(act==="menu"){startMenu();return;}
    if(act==="close"){closePanel();return;}
    if(act.startsWith("entry-")){codexEntry(act.slice(6));return;}
    if(act.startsWith("filter-")){codexState.filter=act.slice(7);codex();}
  },mode==="field"?{back:startMenu,backLabel:"Back to Start menu"}:{});
  overlay.querySelector("#codex-search").addEventListener("input",event=>{
    codexState.search=event.target.value;
    overlay.querySelector("#codex-results").innerHTML=codexCards(save,codexState);
  });
}
function codexEntry(key,tab="stats",back=null){
  const entry=dexEntry(key);if(!entry)return;
  const {id,stage}=entry,order=codexOrder(save,codexState,id),at=order.indexOf(id),go=(next,view=tab)=>{codexEntry(next,view,back);};
  const keep=view=>{const sheet=overlay.querySelector(".sheet"),top=sheet.scrollTop;go(key,view);overlay.querySelector(".sheet").scrollTop=Math.min(top,overlay.querySelector(".rpg-tabs").offsetTop-70);};
  modal("codex",codexEntryView(save,id,{tab,stage,manage:mode==="field",place:order.length>1}),act=>{
    if(act.startsWith("tab-"))keep(act.slice(4));
    else if(act.startsWith("stage-"))go(DEX.find(e=>e.id===id&&e.stage===Number(act.slice(6))).key);
    else if(act==="entry-prev")go(order[(at+order.length-1)%order.length]);
    else if(act==="entry-next")go(order[(at+1)%order.length]);
    else if(act.startsWith("partner-"))partnerPanel(id);
  },{back:back||codex,backLabel:back?"Back to the summary":"Back to the list"});
}
function bag(){modal("bag",bagView(),()=>{},{back:startMenu,backLabel:"Back to Start menu"});}
function startMenu(){
  if(mode!=="field")return;
  const lead=save.active;
  modal("menu",'<div class="sheet-head"><div><div class="kicker">Field Bonder · '+escapeHTML(region(save.map).name)+'</div><h2>Start menu</h2></div></div>'+(lead?'<div class="menu-lead"><img src="'+portrait(lead)+'" alt=""><div><span class="lead-badge">◆ LEAD MONARI</span><strong>'+monari[lead].name+'</strong><small>Lv. '+save.partners[lead].level+' · '+save.health[lead]+'/'+maximumHP(save,lead)+' HP</small></div></div>':'')+'<div class="start-grid">'+button("team","Your Monari","secondary","paw")+button("codex","Monari list","secondary","book")+button("bag","Bag","secondary","crest")+button("journal","Journal & routes","secondary","compass")+'</div><div class="menu-stack">'+button("resume","Return to field","gold","play")+button("sound",soundEnabled()?"Turn sound off":"Turn sound on","secondary",soundEnabled()?"sound":"mute")+button("voices",voicesEnabled()?"Story voices · On":"Story voices · Off","secondary",voicesEnabled()?"sound":"mute")+button("movies",moviesEnabled()?"Soul Burst movies · On":"Soul Burst movies · Off","secondary","burst")+button("save","Save game","secondary","book")+button("title","Title screen","secondary","back")+'</div><p class="build-tag">'+BUILD+'</p>',act=>{
    if(act==="team"){team();return;}
    if(act==="codex"){codex();return;}
    if(act==="bag"){bag();return;}
    if(act==="journal"){fieldJournal();return;}
    if(act==="sound"){setSound(!soundEnabled());startMenu();return;}
    if(act==="voices"){setVoices(!voicesEnabled());startMenu();return;}
    if(act==="movies"){setMovies(!moviesEnabled());startMenu();return;}
    if(act==="save"){saveScreen();return;}
    if(act==="title"){persist();title();return;}
    closePanel();renderFieldHUD();
  },{closeLabel:"Return to field"});
}
function startBattle(id, enemy, kind, record=null) {
  if(kind!=="practice"){
    const ready=save.team.filter(partner=>save.health[partner]>0);
    if(!ready.length){recover();return;}
    if(!ready.includes(id))id=save.active=ready[0];
    record=encounterOptions(save,kind,record);enemy=record?.id||enemy;
    if(!save.seen.includes(enemy))save.seen.push(enemy);persist();
  }
  if(kind==="practice")practiceMatch={player:id,enemy,settings:structuredClone(practiceConfig)};
  useMode("battle");
  duel = new Duel(
    id,
    enemy,
    kind,
    { hint, finish: finishBattle, burst: burstMovie },
    kind === "practice" ? [] : save.team,
    {partners:kind==="practice"?{}:save.partners,
      ...(kind==="practice"?{practice:practiceConfig,...practiceChoice(id)}:{}),
      ...(kind!=="practice"?{health:save.health,loadouts:save.loadouts,known:save.known,abilities:save.abilities,anchors:save.anchors}:{}),
      ...(record?{enemy:partnerRecord(enemy,{},record),enemyTeam:record.team||[]}:{})},
  );
  duel.encounterRecord=record;
  if(kind!=="practice"){const beat=record?.story&&beatOf(save);duel.scenery=beat?.mood||({ridge:"ridge",fen:"fen",verge:"verge"})[save.map]||"";}
  if(record?.title)duel.e.title=record.title;if(record?.story)duel.storyBeat=record.story;
  const encounter = duel;
  encounter.bonder = kind === "practice" && id === "uvee" ? "erix" : save?.avatar || "amari";
  encounter.trainerName=record?.trainerName;
  encounter.enemyBonder = record?.story&&!record.sprite ? null : record?.sprite|| (kind==="amari"?"amari":kind==="grunt"?"obelisk_grunt":kind==="trainer"?"sera":enemy==="uvee"?"erix":["wild","echo"].includes(kind)?null:"renzo");

  encounter.loading = true;
  app.dataset.loading = "Entering the arena…";
  renderBattleHUD();
  const deck = screen.querySelector(".battle-deck");
  const viewHeight = Math.min(
    height,
    (deck?.getBoundingClientRect().top || height) + 12,
  );
  Promise.all([
    appearanceReady.then(()=>Promise.all([warmFighter(encounter.p),warmFighter(encounter.e),...(record?.team||[]).slice(1).map(r=>warmDuel(r.id))])),
    prepareArena(width < viewHeight),
  ]).then(() => {
    if (duel !== encounter) return;
    readyMovies();
    encounter.loading = false;
    delete app.dataset.loading;
    lastHud = "";
    screen.querySelector(".battle-deck")?.removeAttribute("inert");
  });
}
function statusBar(f, name, side) {
  return (
    '<div class="fighter-status ' +
    side +
    '" style="--element:' +
    monari[f.id].color +
    '"><img class="fighter-portrait" id="face-' + side + '" src="' +
    portrait(stageSkin(f.id, f.stage)) +
    '" alt=""><div class="fighter-readout"><span class="owner">' +
    name +
    "</span><strong>" +
    '<span id="name-' + side + '">' + (f.title || stageName(monari, f.id, f.stage)) + '</span>' +
    elementBadges(monari[f.id],true) +
    '</strong><div class="partner-levels">Lv. ' + f.level + ' · ' +
    (["wild", "echo"].includes(duel.kind) && side === "foe" ? 'Unbonded' : 'Bond ' + f.bondLevel + '/10') +
    '</div><div class="hp"><i id="hp-' +
    side +
    '"></i></div><small id="health-' +
    side +
    '">HP</small><div class="live-sync" id="rhythm-' + side + '">Sync</div></div></div>'
  );
}
function renderBattleHUD() {
  const m = monari[duel.p.id];
  screen.dataset.rosterRevision=String(duel.rosterRevision||0);
  screen.innerHTML =
    '<div class="battle-head' + (duel.kind === "practice" ? " training" : "") + '">' +
    statusBar(duel.p, "YOUR PARTNER", "you") +
    '<div class="head-buttons">' + round("pause", "Pause duel", "pause") + (duel.kind === "practice" ? '<button class="moves-pill" data-do="practice-moves">' + icon("swords") + "Moves</button>" : "") + "</div>" +
    statusBar(
      duel.e,
      duel.trainerName ? duel.trainerName.toUpperCase()+" · "+(duel.defeatedEnemies.length+1)+"/"+duel.enemyTeamSize : duel.enemyBonder === "erix"
        ? "ERIX"
        : duel.enemyBonder === "amari" ? "AMARI"
        : duel.enemyBonder === "obelisk_grunt" ? "OBELISK ORDER"
        : duel.enemyBonder === "sera" ? "SERA"
        : duel.kind === "rival"
        ? "RENZO"
        : duel.kind === "wild"
          ? "WILD MONARI"
          : "SPARRING",
      "foe",
    ) +
    '</div><div id="callout" aria-live="polite"></div>' +
    '<div class="battle-deck"' +
    (duel.loading ? " inert" : "") +
    ' style="--fighter-color:' + m.color + '">' +
    '<div class="utility-controls"><button class="battle-circle basic" data-attack="strike" aria-label="Basic attack: ' + m.moves[0] + '. Hold to charge">' + icon("bolt") + '<strong>Basic</strong><small>Ready</small><span class="hold-hint">Hold to charge</span></button>' +
    '<button class="battle-circle guard" data-attack="guard">' + icon("shield") + '<strong>Guard</strong><small>8 Aura</small></button>' +
    '<button class="battle-circle step" data-attack="step">' + icon("step") + '<strong>Aura Step</strong><small>Free</small></button></div>' +
    '<div class="dock-center"><div class="energy"><div class="aura-meter">' + icon(elIcon(m.id)) + '<span>AURA</span><i><b id="aura"></b></i><small id="aura-number">85 / 100</small></div>' +
    '<button class="soul-meter" data-attack="signature" aria-label="Soul Burst" aria-disabled="true">' + icon("burst") + '<span id="soul-label">SOUL</span><i><b id="sync"></b></i><small id="sync-number">38 / 100</small></button></div>' +
    '<div class="techs">' + duel.p.techniques.map((t, i) =>
      '<button class="attack-key technique" data-attack="tech' + i + '" aria-label="' + t.name + ', '+moveClassification(t).element+', '+moveClassification(t).category+', ' + MOVE_TYPES[moveType(m, t)].label + ', ' + t.cost + ' Aura"><span class="slot-number">' + (i + 1) + '</span>' + moveBadge(t) + '<strong>' + t.name + '</strong><span class="key-type">' + typeIcon(moveType(m, t)) + '<small data-cost="' + i + '">' + t.cost + ' Aura</small></span></button>'
    ).join("") + '</div></div>' +
    '<div class="relay-controls">' + (duel.p.topStage > 1 ? '<div class="stage-controls"><button class="battle-circle ascend" data-do="ascend" aria-label="Ascend to the next stage">' + icon("up") + icon("down") + '<strong>Ascend</strong><small>' + ASCENSION.cost + ' Aura</small></button><button class="stage-back" data-do="revert" aria-label="Step back a stage" hidden>' + icon("down") + '</button></div>' : '') +
    '<button class="battle-circle relay"' + (duel.bench.length ? '' : (duel.p.topStage > 1 ? ' style="display:none"' : ' style="visibility:hidden"')) + ' data-do="relay" aria-label="Relay: switch partner" ' + (duel.bench.length ? '' : 'disabled') + '>' + icon("crest") + '<strong>Relay</strong><small>' + (duel.bench.length ? monari[duel.bench[0].id].name : 'Solo') + '</small></button></div></div>';

}
// The tell says what is coming and what beats it, so timing can be learned.
function tellAdvice(d) {
  const foe = monari[d.e.id], type = d.tell.startsWith("tech") ? moveType(foe, d.e.techniques[Number(d.tell.slice(4))]) : slotType(foe, d.tell);
  return MOVE_TYPES[type].label + ({ rush: " · Counter, guard or step", long: " · Guard or step", ground: " · Step away", mid: " · Guard or step", stand: " · Don’t run in", guard: "", heal: " · Attack now" })[type];
}
// Fetch a Soul Burst movie while the meter is still filling.
function readyMovies() {
  if (!moviesEnabled() || calm.matches) return;
  for (const [f, bonder] of [[duel.p, duel.bonder], [duel.e, duel.enemyBonder]]) prepareBurst(f.id, bonder, stageSkin(f.id, f.stage));
}
// Bonuses a move or an ability has put on a fighter, short enough for the bar.
const boostLabels = f => (f.boosts || []).map(b => b.name + (b.hits ? "" : " " + Math.ceil(b.left) + "s"));
// The sheets for the stages this fighter can step into, so a change never waits.
const warmFighter = f => Promise.all([warmDuel(f.id, f.techniques), ...Array.from({ length: f.topStage - 1 }, (_, i) => warmStage(stageSkin(f.id, i + 2), f.techniques))]);
function updateBattleHUD() {
  if(screen.dataset.rosterRevision!==String(duel.rosterRevision||0)){cancelInput();renderBattleHUD();lastHud="";readyMovies();}
  const d = duel,
    values = [
      d.p.hp,
      d.e.hp,
      Math.floor(d.aura), Math.floor(d.e.aura), Math.ceil(d.p.lock * 10), Math.ceil(d.stepLock * 10), Math.ceil(d.p.basicLock * 10), d.p.basicCount,
      Math.ceil(d.p.formTime), Math.ceil(d.e.formTime), Math.floor(d.sync), Math.floor(d.p.rhythm), Math.floor(d.e.rhythm),
      conditionLabels(d.p).join(),conditionLabels(d.e).join(),
      d.tell,
      d.labelLeft > 0 ? d.label : "",
      d.started,
      d.charging && d.charge >= 0.43,
      d.p.cooldowns.map(x => Math.ceil(x * 10)).join(","),
      d.p.stage, d.e.stage, Math.ceil(d.p.stageLock), Math.ceil(d.p.exhausted), d.sky ? d.sky.type + Math.ceil(d.sky.left) : "", boostLabels(d.p).join(), boostLabels(d.e).join(),
      !!d.p.act, d.p.lock > 0, d.stepLock > 0, d.swapLock > 0, d.loading, d.over,
    ];
  const sig = values.join("|");
  if (sig === lastHud) return;
  lastHud = sig;
  for (const [side, f] of [
    ["you", d.p],
    ["foe", d.e],
  ]) {
    document.getElementById("hp-" + side).style.width =
      (100 * f.hp) / f.max + "%";
    document.getElementById("health-" + side).textContent =
      f.hp + " / " + f.max + " HP";
    const rhythm = document.getElementById("rhythm-" + side);
    const conditions=[...conditionLabels(f),...boostLabels(f),...(f.exhausted>0?["Exhausted"]:[]),...(side==="you"&&d.sky?[WEATHER[d.sky.type].name+" "+Math.ceil(d.sky.left)+"s"]:[])];
    rhythm.textContent = f.formTime > 0 ? "Astral Bloom · " + Math.ceil(f.formTime) + "s" : "Sync " + Math.round(f.rhythm) + "%" + (conditions.length ? "" : " · " + Math.floor(f.aura) + " Aura");
    if(conditions.length)rhythm.textContent+=" · "+conditions.join(" · ");
    rhythm.dataset.tier = f.rhythm >= 80 ? "high" : f.rhythm < 50 ? "low" : "steady";
  }
  document.getElementById("aura").style.width = d.aura / d.p.auraMax * 100 + "%";
  document.getElementById("aura-number").textContent = Math.floor(d.aura) + " / " + d.p.auraMax;
  document.getElementById("sync").style.width = d.sync + "%";
  document.getElementById("sync-number").textContent =
    d.sync >= 100 ? "READY" : Math.floor(d.sync) + " / 100";
  screen
    .querySelector('[data-attack="signature"]')
    .classList.toggle("charged", d.sync >= 100);
  const busy = d.loading || !!d.over || !!d.p.act || d.p.lock > 0 || d.p.conditions.stun?.left>0;
  for (const move of ["strike", "guard", "step"]) {
    const el = screen.querySelector('[data-attack="' + move + '"]');
    const unavailable = busy || (move === "strike" && d.p.basicLock > 0) || (move === "guard" && d.aura < COMBAT.guardCost) ||
      (move === "step" && (d.stepLock > 0 || d.aura < COMBAT.stepCost));
    // aria-disabled retains pointer capture when a held guard starts.
    el.setAttribute("aria-disabled", String(unavailable));
    el.querySelector("small").textContent = move === "strike"
      ? d.p.basicLock > 0 ? d.p.basicLock.toFixed(1) + "s" : d.p.act ? "Acting" : d.charging ? "Charge" : (basicLimit(d.p.id) - d.p.basicCount) + "/" + basicLimit(d.p.id)
      : move === "step" && d.stepLock > 0 ? d.stepLock.toFixed(1) + "s" : (move === "guard" ? "8 Aura" : "Free");
  }
  const burst = screen.querySelector('[data-attack="signature"]');
  burst.setAttribute("aria-disabled", String(busy || d.sync < 100));
  document.getElementById("soul-label").textContent = d.sync >= 100 ? "SOUL BURST" : "SOUL";
  d.p.techniques.forEach((t, i) => {
    const el = screen.querySelector('[data-attack="tech' + i + '"]');
    const left = d.p.cooldowns[i];
    el.disabled = busy || left > 0 || d.aura < t.cost || d.p.level < t.level;
    el.querySelector("small").textContent = d.p.level < t.level ? "Lv. " + t.level : left > 0 ? left.toFixed(1) + "s" : t.cost + " Aura";
  });
  const up = screen.querySelector('[data-do="ascend"]');
  if (up) {
    const why = whyNotAscend(d.p), above = stepsAbove(d.p), next = Math.min(d.p.stage + 1, d.p.topStage), back = screen.querySelector('[data-do="revert"]');
    const top = d.p.stage >= d.p.topStage, wait = Math.ceil(Math.max(d.p.stageLock, d.p.exhausted));
    up.disabled = busy || (top ? d.p.stageLock > 0 : Boolean(why)); up.classList.toggle("ready", !top && !why && !busy); up.classList.toggle("holding", above > 0); up.classList.toggle("down", top);
    up.querySelector("strong").textContent = top ? "Step back" : stageName(monari, d.p.id, next);
    up.querySelector("small").textContent = d.p.exhausted > 0 ? "Tired " + wait + "s" : wait > 0 && d.p.stageLock > 0 ? wait + "s" : top ? (above ? "Holding" : "Stage " + d.p.stage) : d.p.rhythm < ASCENSION.minSync ? "Low Sync" : ASCENSION.cost + " Aura";
    up.setAttribute("aria-label", top ? "Step back to a lower stage" : "Ascend to " + stageName(monari, d.p.id, next));
    back.hidden = d.p.stage <= 1 || top; back.disabled = busy || d.p.stageLock > 0;
  }
  for (const [side, f] of [["you", d.p], ["foe", d.e]]) {
    const face = portrait(stageSkin(f.id, f.stage)), image = document.getElementById("face-" + side);
    if (image.getAttribute("src") !== face) { image.src = face; document.getElementById("name-" + side).textContent = f.title || stageName(monari, f.id, f.stage); }
  }
  screen.querySelector('[data-do="relay"]').disabled = busy || !d.bench.length || d.swapLock > 0;
  const c = document.getElementById("callout");
  c.className = d.tell ? "warning" : "";
  c.textContent = d.loading
    ? "Entering the arena…"
    : d.tell
      ? "Incoming " +
        (d.tell.startsWith("tech") ? d.e.techniques[Number(d.tell.slice(4))].name : monari[d.e.id].moves[{ strike: 0, heavy: 1, cast: 2, signature: 3 }[d.tell]]) +
        " · " + tellAdvice(d)
      : d.charging && d.charge >= 0.43
        ? "Charged · release!"
        : d.labelLeft > 0
          ? d.label
          : !d.started
            ? "Tap an attack to engage"
            : "";
}
function finishBattle(outcome){
  const finished=duel,{kind,p,e}=finished,won=outcome==="win";
  if(won)chime();
  const rewards=kind==="practice"?[]:applyBattleResult(save,finished,outcome);
  const chapter=finished.storyBeat;if(chapter){const story=storyOf(save);if(won){story.step=WON;}else{healTeam(save);}}persist();
  const wild=kind==="wild",unowned=wild&&!save.collection.includes(e.id);
  const copy=kind==="practice"?"Keep testing timing, spacing, and your equipped techniques. Practice does not change your field team or saved progress.":chapter?won?"Your team pulled through.":"Your team is rested and ready. Take another look at your moves, then try again.":!won?"Your partners need a rest. Return to a field station, restore your team, and try another approach.":wild?unowned?monari[e.id].name+" settles and watches you. Offer a partnership, or let it remain in its habitat.":"You recorded another encounter with this species. Your existing partner keeps its own level and trust.":kind==="renzo"?"Field-readiness assessment complete. Your team is restored. Five field regions are open through Journal & routes. Visit Sunpetal Meadow, Cinder Ridge and Aether Fen for new partners and bonder rematches.":kind==="grunt"?"The SoulSprite cages open. The freed Monari return to the forest. Amari is waiting at the old stone terrace.":kind==="amari"||kind==="erix"?"Assessment passed. The next rematch will be stronger. Continue researching and training before you return.":"Your team learned from the spar. Rest at the nearby field camp before heading back out.";
  modal("result",'<div class="result-art"><img src="'+portrait(wild?e.id:p.id)+'" alt=""></div><div class="kicker">'+(kind==="practice"?"Practice duel":wild?region(save.map).name:"Field assignment")+'</div><h2>'+(outcome==="practice"?"Practice complete":!won?"Catch your breath":wild?"A partnership offered":"Duel won")+'</h2><p>'+copy+'</p><p class="growth-reward">'+rewards.map(r=>monari[r.id].name+": +"+r.xp+" XP · +"+r.bondXP+" Bond XP"+(r.leveled?" · Level up!":"")+"").join("<br>")+'</p><div class="result-actions">'+(won&&unowned?button("bond","Offer partnership","gold","crest"):"")+(kind==="practice"?button("next","Next opponent","gold","swords")+button("again","Fight again")+button("pick","Pick another fighter")+button("return","Title screen"):button("return",won&&unowned?"Let it stay wild":"Return to field","gold","compass")+(!won&&!chapter?button("recover","Rest at field station"):""))+'</div>',act=>{
    if(kind==="practice"){if(act==="again"){closePanel();practiceConfig=structuredClone(practiceMatch.settings);startBattle(practiceMatch.player,practiceMatch.enemy,"practice");}else if(act==="next"){practiceConfig=structuredClone(practiceMatch.settings);practiceSetup(practiceMatch.player,otherThan(practiceMatch.player));}else{title();if(act==="pick")pick("practice");}return;}
    if(act==="bond"&&won&&wild){joinPartner(save,e.id,e.level);persist();chime();}
    growthMoments(rewards,()=>act==="recover"?recover():beginField());
  });
}
function pause() {
  if (panel) return;
  if(mode==="field"){startMenu();return;}
  const inField = mode === "field";
  modal(
    "pause",
    '<div class="sheet-head"><div><div class="kicker">Monarium · Soul Duel</div><h2>Paused</h2></div>' +
      '</div><div class="menu-stack">' +
      button("resume", "Resume", "gold", "play") +
      (duel?.kind==="practice"?button("practice-moves","Change moves","secondary","swords")+button("practice-settings","Practice settings")+button("finish-practice","Finish practice"):"") +
      (inField && save.active
        ? button("team", "Your partners", "secondary", "paw")
        : "") +
      (inField ? button("journal", "Field journal and routes", "secondary", "book") : "") +
      button(
        "sound",
        soundEnabled() ? "Turn sound off" : "Turn sound on",
        "secondary",
        soundEnabled() ? "sound" : "mute",
      ) +
      button("title", "Title screen", "secondary", "back") +
      "</div>",
    (act) => {
      if(act==="practice-moves"){practiceMoves(duel.p.id);return;}
      if(act==="practice-settings"){practiceSetup(practiceMatch.player,practiceMatch.enemy,true);return;}
      if(act==="finish-practice"){closePanel();finishBattle("practice");return;}
      if (act === "sound") {
        setSound(!soundEnabled());
        closePanel();
        pause();
        return;
      }
      if (act === "journal") {
        fieldJournal();
        return;
      }
      if (act === "team") {
        team();
        return;
      }
      if (act === "title") {
        persist();
        title();
        return;
      }
      closePanel();
    },
    { closeLabel: "Resume" },
  );
}
function doAction(act) {
  unlockAudio();
  if (panel) {
    if (onNav && act === "nav-back") (onNav.back || onNav.close || exitMenus)();
    else if (onNav && act === "nav-close") (onNav.close || exitMenus)();
    else onModal?.(act);
    return;
  }
  if (act === "sound") {
    setSound(!soundEnabled());
    if (mode === "field") renderFieldHUD();
    else if (mode === "title") title();
    return;
  }
  if (act === "load-game" || act === "new-game") { slotScreen(act === "new-game"); return; }
  if (act === "start") {
    if (save) beginField();
    else beginAssignment();
    return;
  }
  if ((act === "ascend" || act === "revert") && duel) {
    // At the top there is only one way to go, so the same button steps back.
    const down = act === "revert" || duel.p.stage >= duel.p.topStage;
    if (down ? duel.revert() : duel.ascend()) lastHud = "";
    else hint(duel.p.act ? "Finish the current action first" : down ? "Ready in " + Math.ceil(duel.p.stageLock) + "s" : whyNotAscend(duel.p));
    return;
  }
  if (act === "relay" && duel) {
    if (duel.relay()) {
      warmFighter(duel.p);
      lastHud = "";
      renderBattleHUD();
    } else hint("Finish the current action before relaying");
    return;
  }
  if (act === "practice") pick("practice");
  else if (act === "erix-test") pick("erix-test");
  else if (act === "scenes") scenes();
  else if (act === "guide") guide();
  else if (act === "codex") codex();
  else if (act === "pause") pause();
  else if (act === "practice-moves" && duel?.kind === "practice" && !duel.over) practiceMoves(duel.p.id);
  else if (act === "team") team();
  else if (act === "bag") bag();
  else if (act === "journal") fieldJournal();
  else if (act === "journal") fieldJournal();
  else if (act === "follow") field.goto(field.target());
  else if (act === "interact") interact(field.near);
}
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-do]");
  if (el) doAction(el.dataset.do);
});
screen.addEventListener("pointerdown", (e) => {
  if (movie || panel || e.button !== 0) return;
  const el = e.target.closest("[data-joystick],[data-attack],[data-run]");
  if (!el) return;
  e.preventDefault();
  unlockAudio();
  if (el.hasAttribute("data-joystick")) {
    if (mode !== "field" || !stick.begin(e.pointerId, e.clientX, e.clientY, el.getBoundingClientRect())) return;
    field.cancelRoute();
    el.setPointerCapture(e.pointerId);
    paintStick();
    return;
  }
  el.setPointerCapture(e.pointerId);
  el.classList.add("held");
  if (el.hasAttribute("data-run")) {
    runPointers.add(e.pointerId);
    return;
  }
  if (!duel) return;
  if (el.dataset.attack === "strike") {
    if (duel.beginCharge()) press = e.pointerId;
  } else {
    const accepted = duel.move(el.dataset.attack);
    if (accepted && el.dataset.attack === "guard") duel.guardHeld = true;
  }
});
screen.addEventListener("pointermove", (e) => {
  if (panel || !stick.move(e.pointerId, e.clientX, e.clientY)) return;
  e.preventDefault();
  paintStick();
});
function lift(e, cancel = false) {
  const el = e.target.closest("[data-joystick],[data-attack],[data-run]");
  runPointers.delete(e.pointerId);
  el?.classList.remove("held");
  if (el?.dataset.attack === "guard" && duel) duel.guardHeld = false;
  if (stick.end(e.pointerId)) paintStick();
  if (press === e.pointerId) {
    press = null;
    if (cancel) duel?.cancelCharge();
    else duel?.release();
  }
}
screen.addEventListener("pointerup", lift);
screen.addEventListener("pointercancel", (e) => lift(e, true));
screen.addEventListener("lostpointercapture", (e) => lift(e, true));
screen.addEventListener("click", (e) => {
  const el = e.target.closest("[data-attack]");
  if (el && e.detail === 0 && !panel) duel?.move(el.dataset.attack);
});
const keyboard = {
  ArrowUp: "up",
  w: "up",
  ArrowLeft: "left",
  a: "left",
  ArrowDown: "down",
  s: "down",
  ArrowRight: "right",
  d: "right",
};
window.addEventListener("keydown", (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.target.matches("input,textarea"))
    return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (talk || card) { e.preventDefault(); if (!e.repeat) { if (talk) talk.key(k); else card(); } return; }
  if (movie) {
    if (e.repeat || (e.target.closest?.(".movie-controls button") && (k === "Enter" || k === " "))) return;
    e.preventDefault(); unlockAudio();
    if (k === "Escape") movie.finish(); else if (k === "m") movie.toggleVoice?.(); else if (k === "1" || k === "2") movie.answer?.(Number(k) - 1); else if (["Enter", " ", "e", "a", "j"].includes(k)) movie.tap();
    return;
  }
  if (k === "Escape") {
    if (e.repeat) return;
    if (panel) {
      if (["guide", "avatar", "pick", "team", "pause", "journal", "encounter", "menu", "partner", "moves", "codex", "bag"].includes(panel)) {
        if(panel==="encounter"&&field){field.encounterPending=false;field.encounterDistance=0;field.encounterGrace=4;}
        closePanel();
        if(mode==="field")renderFieldHUD();
      } else if (onNav) (onNav.close || exitMenus)();
    } else if (mode !== "title") pause();
    return;
  }
  if (panel) return;
  if(mode==="field"&&k==="Enter"){e.preventDefault();startMenu();return;}
  if (mode === "field" && (k === "Shift" || k === "b")) {
    e.preventDefault();
    keys.add(k);
    return;
  }
  if (mode === "field" && keyboard[k]) {
    e.preventDefault();
    keys.add(keyboard[k]);
    return;
  }
  if (e.repeat) return;
  if (mode === "title" && k === "Enter" && !e.target.closest("button")) {
    doAction("start");
    return;
  }
  if (mode === "field" && (k === "e" || k === " ")) {
    e.preventDefault();
    interact(field.near);
    return;
  }
  if (mode === "battle") {
    const move = {
      "1": "tech0", "2": "tech1", "3": "tech2", "4": "tech3",
      j: "strike",
      k: "tech2",
      l: "guard",
      u: "signature",
      i: "step",
      " ": "strike",
    }[k];
    if (k === "o") { e.preventDefault(); duel.ascend(); return; }
    if (k === "p") { e.preventDefault(); duel.revert(); return; }
    if (!move) return;
    e.preventDefault();
    unlockAudio();
    if (move === "strike") duel.beginCharge();
    else {
      const accepted = duel.move(move);
      if (accepted && move === "guard") duel.guardHeld = true;
    }
  }
});
window.addEventListener("keyup", (e) => {
  const k = e.key.toLowerCase();
  if (k === "shift") keys.delete("Shift");
  if (k === "b") keys.delete("b");
  if (k === "l" && duel) duel.guardHeld = false;
  keys.delete(keyboard[e.key] || keyboard[k]);
  if (mode === "battle" && !panel && (k === "j" || k === " ")) duel.release();
});
window.addEventListener("blur", () => {
  cancelInput();
  if (mode === "battle" && !panel && !movie && !duel?.over) pause();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    persist();
    cancelInput();
    if (mode === "battle" && !panel && !movie && !duel?.over) pause();
  }
});
window.addEventListener("pagehide", persist);
window.addEventListener("contextmenu", (e) => {
  if (e.target.closest("#app")) e.preventDefault();
});
function resize() {
  if (width !== app.clientWidth || height !== app.clientHeight) cancelInput();
  width = app.clientWidth;
  height = app.clientHeight;
  // Match a phone's native pixel density, with a budget for large tablets.
  const dpr = softness * Math.min(
    window.devicePixelRatio || 1,
    3,
    2880 / Math.max(width, height),
    Math.sqrt(4_000_000 / (width * height)),
  );
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
}
new ResizeObserver(resize).observe(app);
// Turning an iPhone can leave the page pushed up by the height of the notch, and
// it settles over the next moment. Put it back until it stays there. While a name
// is being typed the page belongs to the keyboard.
const typing = () => /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || "");
function settle() {
  if (typing()) return;
  if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
  for (const el of [document.documentElement, document.body]) if (el.scrollTop) el.scrollTop = 0;
  if (width !== app.clientWidth || height !== app.clientHeight) resize();
}
const settleSoon = () => { settle(); for (const wait of [60, 200, 450, 900, 1600]) setTimeout(settle, wait); };
for (const name of ["orientationchange", "resize", "pageshow", "focusout"]) window.addEventListener(name, settleSoon);
window.addEventListener("scroll", settle, { passive: true });
window.visualViewport?.addEventListener("resize", settleSoon);
document.addEventListener("visibilitychange", () => { if (!document.hidden) settleSoon(); });
// A slower phone gets a slightly softer map before it gets a jerky one. A phone saving
// its battery runs at a steady 30 frames a second: that is a limit, not a struggle.
let fieldFrames = 0, softness = 1, mapSoftness = 1, pace = 16, paceAt = 0;
function keepPace(t) {
  if (paceAt && t - paceAt < 250) pace += (t - paceAt - pace) * .04;
  paceAt = t;
  if (fieldFrames > 150 && pace > 41 && softness > .8) { softness = mapSoftness -= .12; pace = 33; fieldFrames = 0; resize(); }
}
function tick(t) {
  // Asked for first, so one bad frame can never stop the game.
  requestAnimationFrame(tick);
  const elapsed = document.hidden
    ? 0
    : Math.max(0, Math.min(0.25, (t - last) / 1000));
  const steps = Math.max(1, Math.ceil(elapsed * 60));
  const dt = elapsed / steps;
  last = t;
  if (mode === "field" || mode === "battle") playedSince += elapsed;
  if (movie) {
    movie.update(elapsed);
    if (movie) movie.draw(ctx, width, height);
  } else if (mode === "field" && field) {
    if (!panel) {
      const dx = stick.id !== null ? stick.x : Number(keys.has("right")) - Number(keys.has("left"));
      const dy = stick.id !== null ? stick.y : Number(keys.has("down")) - Number(keys.has("up"));
      const running = runPointers.size > 0 || keys.has("Shift") || keys.has("b");
      const runButton = screen.querySelector("[data-run]");
      runButton?.classList.toggle("held", running);
      runButton?.setAttribute("aria-pressed", String(running));
      for (let i = 0; i < steps && !panel; i++)
        field.update(
          dt,
          dx,
          dy,
          running,
        );
      const near = field.near;
      const where = screen.querySelector(".hud-place strong");
      const area = Object.hasOwn(REGIONS,near)?"→ "+region(near).name:Object.hasOwn(BONDERS,near)?BONDERS[near].name:region(save.map).name;
      if (where && where.textContent !== area) where.textContent = area;
      const btn = screen.querySelector(".action-circle span");
      if (btn)
        btn.textContent = near==="story"?(storyOf(save).step===DOING?"Touch":"Talk"):(["arena","amari","erix","sera","grunt"].includes(near)||Object.hasOwn(BONDERS,near))?"Talk":Object.hasOwn(REGIONS,near)?"Travel":near==="scout"?"Scout":near==="rest"?"Rest":near==="camp"?"Talk":"Interact";
    }
    if (field.ready) { field.draw(ctx, width, height); if (++fieldFrames % 4 === 0) field.warm(width, height); if (fieldFrames % 3 === 1) { const mini = screen.querySelector(".hud-map canvas"); if (mini) field.drawMini(mini); } keepPace(t); }
  } else if (mode === "battle" && duel) {
    for (let i = 0; i < steps && !panel && !movie; i++) duel.update(dt);
    drawBattle();
    updateBattleHUD();
  }
}
resize();
title();
requestAnimationFrame(tick);
