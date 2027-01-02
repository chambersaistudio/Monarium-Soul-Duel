import { keepStill } from "./hands-off.js";
import { sayName } from "./say-aloud.js";
import {elementBadges} from './element-assets.js';
import {practiceSettings} from './practice.js';
import {practiceView,readPracticeView,matchupView,levelStats,mountLevelStats} from './practice-view.js';
import {practiceSlots,practiceMovesView,practiceLoadout,practiceKnown,practiceTechniques,practiceAbility,setPracticeAbility,setPracticeMove,resetPracticeMoves,isDefault} from './practice-moves.js';
import {mountMonariPicker} from './monari-picker.js';
import './monari-picker.css';
import {glare} from './blind.js';import {whatShows} from './what-shows.js';import {conditionLabels,helpless,caged} from './conditions.js';import {awakeningFor,awakeningOf,whyNotAwaken} from './awaken.js';import {curseLabel,wokenStage} from './curse.js';import {beamsLeft} from './hover.js';import {terrainName} from './support.js';
import {account,accountsOn,sessionToken,startAccount,signIn,signOut,manageAccount,rename,refresh as refreshAccount,savedHere,erasedHere} from './account.js';import {accountChip,accountSheet,chooseSheet} from './account-view.js';import {loadRarities,rarityMark} from './rarity.js';import {NetDuel,readTeam,teamOf} from './net-duel.js';import {Online,dropInvite,dropSeat,inviteLink,keptInvite,keptSeat,readInvite} from './online.js';import {WHY,connecting,nameFirst,onlineHome,onlinePauseSheet,onlineResult,roomSheet,searchSheet,signFirst} from './online-view.js';
import {SLOTS,slotStorage,readSlot,listSlots,lastSlot,rememberSlot,touchSlot,eraseSlot,copySlot,anySave} from './saves.js';
import {slotList,chapterOf as chapterLine} from './saves-view.js';
import {BONDERS,bonderEncounter,bonderWins} from './bonders.js';
import {Coach,LESSON_GIFT,trainingConfig} from './training.js';
import {loadPublishedFrames} from "./frame-settings.js";
import {loadPublishedAppearance} from "./art-settings.js";
import {loadNames} from "./monari-names.js";
import {protectDisplayVocabulary} from "./vocabulary.js";
import {moveBadge,moveClassification} from './move-badge.js';
import {MOVE_TYPES,moveType,slotType,typeIcon,typeTag} from './move-type.js';
import {equipTechnique,knows,moveLibrary} from "./loadouts.js";
import {ITEMS,duelItems,giveItems,healedTo,held,itemName,itemSVG,pickUp,spoils,takeItem,whyNotUse} from "./items.js";
import {rollGender} from "./genders.js";
import {teamView,partnerView,movePickerView,moveDetailView,teachView,compareView,codexView,codexCards,codexEntryView,codexOrder,bagView,useItemView,evolveCompare,escapeHTML} from "./rpg-views.js";
import {menuView,ranksView,settingsView,journalView,mapView,recordsView,recordCards,personView,SPOTS} from "./menu-views.js";
import {goesOn,newVersion,reloadFor} from "./fresh.js";
import {fitSheet,keepFitting} from "./fit.js";
import {GATHER,whyNotGather} from "./gather.js";
import {ARRIVAL,NEWCOMERS,WELCOME,meetCard,playMeeting,warmMeeting} from "./meet-card.js";
import {isAdmin,launchView,meetMonari,practicePool,setLaunchView} from "./viewer.js";
import {chip,glyph,levelChip} from "./chips.js";
import {meet} from "./records.js";
import { partnerRecord, syncTier, levelXPNeeded, bondXPNeeded, MAX_LEVEL } from "./progression.js";
import {createCampaign,createCampaignWriter,decodeCampaign,selectStarter,joinPartner,toggleParty,maximumHP,healTeam,restFainted,submitResearch,changeRegion,encounterOptions,applyBattleResult,fieldObjective,chooseAbility,reanchor,PARTY_LIMIT} from "./campaign.js";
import { abilitiesOf, costOf } from "./abilities.js";
import { equipTechnique as equip } from "./loadouts.js";
import { DEX, dexEntry, orderedPartners } from "./rpg.js";
import { ASCENSION, anchorStage, asStage, formName, isForm, needsStage, stageLabel, stageName, stageOf, stageSkin, stepsAbove, whyNotAscend } from "./stages.js";
import { WEATHER } from "./weather.js";
import {REGIONS,inDeep,region,rollEncounter,wildLevel} from "./regions.js";
import {SECRETS,homeOf,isOpen} from "./secrets.js";import {asleep} from "./riddle.js";
import {rarityOf,tierOf} from "./rarity.js";
import {DOING,GATES,SAY,WON,beatOf,chapterOf,goalOf,next as nextBeat,storyFight,storyOf,taskOf} from "./story/engine.js";
import {AFTER} from "./story/after.js";
import {BOSSES} from "./story/bosses.js";
import {CAST} from "./story/cast.js";
import {SONG,StoryTalk,chapterCard,note} from "./story/view.js";
import "@fontsource/lilita-one/latin-400.css";
import "@fontsource-variable/nunito/wght.css";
import "./style.css";
import "./ui.css";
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
import { Field, partnerSkin } from "./field.js";
import { COMBAT, basicLimit } from "./combat-rules.js";
import { GUARD, canGuard, guardOf } from "./guard.js";
import { Duel } from "./duel.js";
import { Thumbstick } from "./joystick.js";
import { BattleLog, keep, logsEnabled, sendLogs, setLogs } from "./battle-log.js";
import { creature, fadeMusic, signatureSound, moviesEnabled, setMovies, voicesEnabled, setVoices } from "./media.js";
import { BurstMovie, GateScene, SummitScene, prepareBurst, prepareGate, prepareSummit, prepareWholeBurst } from "./cinema/player.js";
import { hasMovie, MOVIES } from "./cinema/bursts.js";
import { playerRank, rankBadge, standingRow } from "./standing.js";

const appearanceReady=Promise.all([loadPublishedAppearance(),loadPublishedFrames(),loadNames(),loadRarities()]);
const stick = new Thumbstick();
protectDisplayVocabulary(document.querySelector("#app"));
let codexState={search:"",filter:"all",element:"",rarity:""};

const canvas = document.querySelector("#scene"),
  ctx = canvas.getContext("2d");
const screen = document.querySelector("#screen"),
  overlay = document.querySelector("#overlay"),
  app = document.querySelector("#app"),
  notice = document.querySelector("#notice");
const BUILD = typeof __BUILD__ === "string" ? __BUILD__ : "VERSION 3.65";
// Two phones can only play the same duel with exactly the same game.
const RULES = typeof __RULES__ === "string" ? __RULES__ : "dev";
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
  pickerKind = "practice",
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
  try{const moved=commitSave(save);if(moved)savedHere(slot);if(moved||playedSince>30){touchSlot(disk,slot,playedSince);playedSince=0;}rememberSlot(disk,slot);}catch{hint("Saving is unavailable. Export your save from the field journal before leaving.");}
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
  dropAscend();
  duel?.cancelCharge();
  duel?.holdGuard(false);
  document.querySelectorAll(".held").forEach((e) => e.classList.remove("held"));
  screen.querySelector("[data-run]")?.setAttribute("aria-pressed", "false");
}
// The movies flash and cut quickly, so a device set to reduced motion skips them.
const calm = matchMedia("(prefers-reduced-motion: reduce)");
function openMovie(make) {
  const next = make(() => { const told = ["summit", "gate"].includes(movie?.kind); movie = null; delete app.dataset.movie; last = performance.now(); if (told) unveil(); });
  if (!next) return false;
  cancelInput(); movie = next; app.dataset.movie = next.kind; veil.className = ""; return true;
}
// Into a told scene and out of it again the picture goes through a dark moment, and the music with it
// (creator, Jan 2: "It's like an abrupt, immediate cut").
const veil = document.createElement("div"); veil.id = "veil"; app.append(veil);
const darken = () => new Promise(done => { fadeMusic(0, .45); veil.className = "down"; setTimeout(done, 460); });
function unveil() { veil.className = "dark"; void veil.offsetWidth; veil.className = "up"; setTimeout(() => { if (veil.className === "up") veil.className = ""; }, 1300); }
function drawBattle() {
  // Measured from the game itself, not from the glass: after a turn iOS can leave the page scrolled.
  const top = app.getBoundingClientRect().top, topOf = (selector, other) => { const box = screen.querySelector(selector)?.getBoundingClientRect(); return box?.height ? box.top - top : other; };
  const cap = topOf(".battle-deck", height), groundCap = topOf(".dock-center .energy", cap);
  duel.draw(ctx, width, height, Math.min(height, cap + 12), Math.min(height, groundCap + 12));
  clearCards();
  const { level, k } = glare(duel.p); setHaze(Math.round(k * (level === 2 ? 9 : 2.4) * 10) / 10);
}
// Dazzled eyes: only the picture of the arena goes soft. Buttons and health bars are not in it.
let haze = 0;
function setHaze(blur) { if (blur !== haze) { haze = blur; document.getElementById("scene").style.filter = blur ? "blur(" + blur + "px)" : ""; } }
function burstMovie(actor) {
  if (!moviesEnabled() || calm.matches || movie || !duel) return false;
  const fight = duel, mine = actor === fight.p, foe = mine ? fight.e : fight.p;
  return openMovie(end => BurstMovie.start(app, { id: actor.id, skin: stageSkin(actor.id, actor.stage), bonder: mine ? fight.bonder : fight.enemyBonder, foe: creature(stageSkin(foe.id, foe.stage)), battle: drawBattle, done: end }));
}
// The first meeting on the terrace is a scene; after that he keeps it short.
async function meetErix(record) {
  const fight = () => startBattle(save.active, record?.id || "uvee", "erix", record);
  await darken(); app.dataset.loading = "The Observation Terrace…";
  let art = null; try { art = await prepareSummit(save.avatar, partnerSkin(save, save.active)); } catch {}
  delete app.dataset.loading; if (mode !== "field" || movie) { unveil(); return; }
  if (!art) { unveil(); fadeMusic(1); story("erix", "Erix", "That Monari of yours should have gone home a long time ago. Uvee. Take position.", fight, "Challenge Erix · Lv. " + record.level); return; }
  metErix = true; openMovie(end => new SummitScene(app, art, { done: () => { end(); fight(); } }));
}
// Lucian at the gate. The talk waits for it, and gets to know which answer was picked.
StoryTalk.cinema = async id => {
  if (id !== "lucian" || calm.matches || movie) return null;
  await darken(); app.dataset.loading = "The gate…"; let art = null; try { art = await prepareGate(save.avatar); } catch {}
  delete app.dataset.loading; if (!art || !talk || movie) { unveil(); fadeMusic(1); return null; }
  const { BEATS } = await import("./cinema/gate.js");
  return new Promise(seen => openMovie(end => new GateScene(app, art, { light: storyOf(save).light, done: choice => { end(); seen({ flag: BEATS.kept.picks[choice] || "" }); } })));
};
function scenes() {
  const shows = DEX.filter(e => hasMovie(e.id));
  modal("scenes", '<div class="sheet-head"><div><div class="kicker">Scene test</div><h2>Watch a scene</h2></div></div><div class="menu-stack">' + button("scene-summit", "Erix & Uvee · The Observation Terrace", "gold", "play") + button("scene-gate", "Lucian · The Gate", "gold", "play") + '</div><h3>Soul Bursts</h3><div class="codex-grid">' + shows.map(e => '<button type="button" class="codex-card" data-do="scene-' + e.key + '"><img src="' + portrait(e.key) + '" alt="" loading="lazy"><strong>' + e.name + '</strong><small>' + monari[e.id].moves[3] + '</small></button>').join("") + "</div>", async act => {
    const key = act.slice(6), entry = dexEntry(key), id = entry?.id || key, skin = entry?.key || key, back = end => () => { end(); if (mode === "title") scenes(); }; closePanel(); app.dataset.loading = "Loading the scene…";
    const bonder = id === "umbrelette" ? "amari" : id === "uvee" ? "erix" : "player", rival = id === "uvee" ? "flarepaw" : "uvee"; let art = null;
    try { if (id === "summit") art = await prepareSummit(save?.avatar || "player", save?.active ? partnerSkin(save, save.active) : "droplet"); else if (id === "gate") art = await prepareGate(save?.avatar || "player"); else await Promise.all([prepareWholeBurst(id, bonder, skin), warmCreature(rival)]); } catch {}
    delete app.dataset.loading; if (mode !== "title" || movie) return;
    const shown = openMovie(end => id === "summit" ? art && new SummitScene(app, art, { done: back(end) }) : id === "gate" ? art && new GateScene(app, art, { light: (save && storyOf(save).light) || "Wick", done: back(end) }) : BurstMovie.start(app, { id, skin, bonder, foe: creature(rival), battle: () => { ctx.fillStyle = "#0a1a22"; ctx.fillRect(0, 0, width, height); }, done: back(end) }));
    if (!shown) { hint("That scene could not load. Check your connection and try again."); scenes(); }
  }, {});
}
// Every menu carries the same two signs in its top left corner: an arrow back to
// the screen before, and an X that leaves the menus altogether.
let onNav = null;
const exitMenus = () => { closePanel(); if (mode === "field") renderFieldHUD(); };
// Back is always in the left corner, Close always in the right one, the title between.
const turnButton = (id, label, path) => '<button type="button" class="turn" data-do="' + id + '" aria-label="' + label + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
// A sideways swipe turns the page too. It has to be long, quick and clearly sideways, so
// scrolling, tapping and a slip of the thumb never do it.
let swipe = null;
overlay.addEventListener("touchstart", e => { const t = e.touches[0]; swipe = onNav?.turn && e.touches.length === 1 && !e.target.closest("input,textarea,select") ? { x: t.clientX, y: t.clientY, at: e.timeStamp } : null; }, { passive: true });
overlay.addEventListener("touchcancel", () => { swipe = null; }, { passive: true });
overlay.addEventListener("touchend", e => {
  const from = swipe; swipe = null; if (!from || !onNav?.turn || e.touches.length) return;
  const t = e.changedTouches[0], dx = t.clientX - from.x, dy = t.clientY - from.y;
  if (Math.abs(dx) >= 80 && Math.abs(dx) > Math.abs(dy) * 2.5 && e.timeStamp - from.at < 600) onNav.turn(dx < 0 ? 1 : -1);
}, { passive: true });
const navBar = (nav, title) => '<nav class="sheet-nav" aria-label="Menu navigation">' + (nav.back ? round("nav-back", nav.backLabel || "Back", "arrow") : "<span></span>") + (nav.turn && nav.arrows !== false ? '<div class="nav-turn">' + turnButton("nav-prev", "Previous partner", "m15 5-7 7 7 7") + "<h2>" + title + "</h2>" + turnButton("nav-next", "Next partner", "m9 5 7 7-7 7") + "</div>" : "<h2>" + title + "</h2>") + round("nav-close", nav.closeLabel || "Close", "close") + '</nav>';
const TITLE = /^<div class="sheet-head">(?:<div>)?(?:<div class="kicker">[^<]*<\/div>)?<h2>(.*?)<\/h2>(?:<\/div>)?<\/div>/;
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
      meeting: "Meet a Monari",
      "practice-settings": "Practice settings",
      "practice-moves": "Change practice moves",
      guide: "Battle field guide",
      codex: "Codex",
      settings: "Settings",
      map: "Map",
      records: "Battle records",
      journal: "Journal",
      partner: "Monari summary",
      moves: "Monari techniques",
      bag: "Bag",
      slots: "Save slots",
      account: "Your account",
      keep: "Choose a game",
      erase: "Are you sure?",
      menu: "Menu",
      ranks: "Your status",
      avatar: "Choose your Bonder",
      pause: "Pause menu",
      result: "Duel result",
      dialog: "Story dialogue",
      team: "Bonded team",
    }[name] || "Monarium") +
    '">' +
    (nav ? navBar(nav, TITLE.exec(html)?.[1] || "") + html.replace(TITLE, "") : html) +
    "</section>";
  overlay.querySelector("button")?.focus({ preventScroll: true });
  fitSheet(overlay);
}
keepFitting(overlay);
function useMode(next) {
  if (next !== "battle") { closeLog("left"); duel?.coach?.end(); if (duel?.coach) training = null; }
  mode = next; onward = null; strandedFor = 0;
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
let titleFor = null;
// A new version is out: it is loaded on the title screen or while somebody just walks around, never in a
// duel, a talk or a movie. The game is saved first and goes on where it was.
async function freshen() {
  const version = await newVersion(); if (!version || panel || talk || movie || online || !["title", "field"].includes(mode) || mode === "field" && (!field?.open || field.show)) return;
  if (mode === "field") persist(); if (reloadFor(version, mode === "field")) hint("A new version is ready. One moment");
}
function title() {
  setTimeout(freshen, 400);
  titleFor = launchView();
  useMode("title");
  field = null;
  duel = null;
  screen.innerHTML =
    '<div class="keyart"></div><div class="title-scrim"></div><div class="ember-dust" aria-hidden="true"></div>' +
    '<header class="cover-head"><div class="studio">' +
    icon("crest") +
    "<span>CHAMBERS<br><b>AI STUDIO</b></span></div>" +
    '<div class="head-tools" id="account-chip">' + accountChip(account) + soundButton() + '</div>' +
    "</header>" +
    '<main class="cover-menu"><div class="chapter"><i></i> FIELD BETA <i></i></div><h1>Monarium</h1><div class="subtitle"><i></i> SOUL DUEL <i></i></div>' +
    '<h2>The First Rift</h2><div class="cover-actions">' +
    button("start", save ? "Continue" : "Start game", "gold", "play") +
    (save ? '<p class="cover-slot">Slot ' + slot + ' · ' + escapeHTML(chapterLine(save)) + '</p>' : "") +
    '<div class="sub-actions">' +
    (anySave(disk) ? button("load-game", "Load game", "ghost", "book") + button("new-game", "New game", "ghost", "crest") : "") +
    (accountsOn ? button("online", "Play online", "ghost", "burst") : "") +
    button("practice", "Practice duel", "ghost", "swords") +
    button("codex", "Codex", "ghost", "book") +
    (launchView() ? "" : button("erix-test", "Challenge Erix", "ghost", "crest") + button("scenes", "Watch scenes", "ghost", "play")) +
    "</div></div></main>" +
    '<footer class="cover-foot"><span><b>◆</b> CHAMBERS AI STUDIO ORIGINAL</span><span>' + BUILD + '</span></footer>';
}
// The account: sign in, choose a name, and decide between two versions of a game.
function accountPanel(more = {}) {
  const close = () => { closePanel(); title(); };
  modal("account", accountSheet(account, more), async act => {
    if (act === "close" || act === "guest") close();
    else if (act === "sign-in") { closePanel(); signIn(); }
    else if (act === "retry") { startAccount(accountHooks); close(); }
    else if (act === "refresh") { await refreshAccount(); if (panel === "account") accountPanel(); }
    else if (act === "manage") manageAccount();
    else if (act === "choose") keepPanel();
    else if (act === "leave") { persist(); accountPanel({ leaving: true, safe: account.sync?.safe() }); }
    else if (act === "account-back") accountPanel();
    else if (act === "leave-yes") { const clear = Boolean(account.sync?.safe()); await signOut(clear); if (clear) reloadSlot(); close(); }
  }, { closeLabel: "Back to the title screen", close });
  overlay.querySelector(".account-name")?.addEventListener("submit", async event => { event.preventDefault(); const field = overlay.querySelector("#player-name"), error = field.value.trim().length < 2 ? "Use at least 2 letters." : await rename(field.value.trim()); if (panel === "account") accountPanel({ error }); if (!error) hint("Name saved"); });
}
function keepPanel(error = "") {
  const q = account.questions[0]; if (!q) { closePanel(); title(); return; }
  const free = listSlots(disk).find(s => !s.save && !account.questions.some(other => other.slot === s.slot))?.slot;
  modal("keep", chooseSheet(q, { room: Boolean(free), error }), async act => {
    if (act === "close" || act === "later") { closePanel(); title(); return; }
    if (!["keep-here", "keep-cloud", "keep-both"].includes(act)) return;
    try { if (act === "keep-both") copySlot(disk, q.slot, free, q.here); await account.sync.choose(q, act === "keep-here"); reloadSlot(); await refreshAccount(); keepPanel(); } catch (problem) { keepPanel(problem.message); }
  }, { closeLabel: "Decide later", close: () => { closePanel(); title(); } });
}
// The slot on the title screen changed underneath: show what is there now.
function reloadSlot() { slot = lastSlot(disk); save = load(); commitSave = writerFor(slot, save); playedSince = 0; }
const accountHooks = { disk, playing: n => n === slot && mode !== "title",
  // Signed in: straight on to the player name, when there is none yet.
  onDoor: inside => { if (!inside) wantOnline = false; if (inside && mode === "title" && !panel) wantOnline ? onlinePanel() : accountPanel(); }, onPlaced: n => { if (mode === "title") { if (n === slot || !save) reloadSlot(); if (!panel) title(); } },
  onChange: now => { if (mode === "title") { const box = document.getElementById("account-chip"); if (box) box.innerHTML = accountChip(now) + soundButton(); if (panel === "account" && !overlay.querySelector("#player-name:focus")) accountPanel(); if (now.questions.length && !panel) keepPanel(); else if (now.cloud !== "saving") onlineAtStart(); if (!panel && titleFor !== launchView()) title(); } else if (now.cloud === "ask" && !accountHooks.told) { accountHooks.told = true; hint("This game was also played on another device. The title screen lets you choose."); } } };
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
    eraseSlot(disk, n); erasedHere(n);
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
  }, { back: startMenu, backLabel: "Back to the menu" });
}
function beginAssignment() {
  save=fresh();Object.assign(save,ARRIVAL);persist();warmMeeting();greeting=()=>tell(WELCOME);beginField();field.dir="up";
}
// One of the three, whole and alive, and arrows to the other two (meet-card.js).
function meetNewcomer(id,joined=false){
  if(save.starter)return;const order=NEWCOMERS.map(([who])=>who);warmCreature(id);
  modal("meeting",meetCard(id,{monari,portrait,badges:elementBadges,icon,joined}),act=>{
    if(act==="close"){closePanel();return;}const [what,who]=act.split("-");if(!order.includes(who))return;
    if(what==="meet"){chime();meetNewcomer(who);}else if(what==="ask"){chime();meetNewcomer(who,true);}
    else if(what==="join"){if(!selectStarter(save,who))return;[523,659,784,1047].forEach((p,i)=>setTimeout(()=>note(p,.4,.05),i*110));closePanel();persist();renderFieldHUD();warmCreature(who);setTimeout(resumeStory,900);}
  },{turn:step=>{if(!joined)meetNewcomer(order[(order.indexOf(id)+step+order.length)%order.length]);},arrows:false});
  playMeeting(overlay,id,monari[id].color,joined);
}
// Nothing happens afterwards when there is no `done`, so there is nothing to put off either.
function story(id, speaker, text, done, cta = "Continue", extra = "", level = 1, must = false) {
  if (save) meet(save, id);
  modal(
    "dialog",
    '<div class="dialog-person"><img src="' +
      avatar(id) +
      '" alt=""></div><div class="dialog-body"><b class="speaker">' +
      speaker +
      "</b>" + standingRow(id, level) + "<p>" +
      text +
      "</p>" + extra +
      button("next", cta, "gold small", "chevron") +
      (cta === "Continue" || must || !done ? "" : button("later", "Not now", "secondary small")) +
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
// Who can be picked for practice: everybody for an admin, and for a player whoever they have met (viewer.js).
const practiceIds=()=>practicePool(listSlots(disk).map(s=>s.save).concat(save||[]));
const otherThan=id=>{const pool=practiceIds().filter(other=>other!==id);return pool[Math.floor(Math.random()*pool.length)];};
const practiceRival=id=>{const rival=rivalPick(id);return practiceIds().includes(rival)?rival:otherThan(id);};
const practiceChoice=id=>({loadouts:{[id]:practiceLoadout(id,localStorage)},known:{[id]:practiceKnown(id)},abilities:{[id]:practiceAbility(id,localStorage).id}});
// Swap moves before a practice duel, or in the middle of one without a restart.
function practiceMoves(id,slot=0,filter="All",back=closePanel,backLabel="Back to the duel",scroll=0){
 modal("practice-moves",'<div class="sheet-head"><div><div class="kicker">'+monari[id].name+'</div><h2>Moves and ability</h2></div></div>'+practiceMovesView(id,slot,filter,localStorage)+'<div class="menu-stack">'+(isDefault(id,localStorage)?"":button("reset-moves","Back to starting moves","secondary"))+button("done",backLabel,"gold")+'</div>',act=>{
  const at=overlay.querySelector(".sheet").scrollTop;
  if(act==="done"){back();return;}
  if(act==="reset-moves")resetPracticeMoves(id,localStorage);
  else if(act.startsWith("slot-")){practiceMoves(id,Number(act.slice(5)),filter,back,backLabel,at);return;}
  else if(act.startsWith("show-")){practiceMoves(id,slot,act.slice(5),back,backLabel,at);return;}
  else if(act.startsWith("use-"))setPracticeMove(id,slot,act.slice(4),localStorage);
  else if(act.startsWith("ability-"))setPracticeAbility(id,act.slice(8),localStorage);
  else return;
  if(mode==="battle"&&duel?.kind==="practice"&&duel.p.id===id){if(act.startsWith("ability-"))duel.setAbility(practiceAbility(id,localStorage));else duel.setMoves(practiceLoadout(id,localStorage),practiceKnown(id));warmFighter(duel.p);}
  else warmDuel(id,practiceTechniques(id,localStorage));
  practiceMoves(id,slot,filter,back,backLabel,at);
 },{back,backLabel});
 overlay.querySelector(".sheet").scrollTop=scroll;
}
function practiceSetup(player,enemy=practiceRival(player),during=false,open=false){
 const mine=practiceTechniques(player,localStorage);
 warmDuel(player,mine);warmDuel(enemy,monari[enemy].techniques);
 const view=matchupView(player,enemy);
 modal('practice-settings','<div class="sheet-head"><div><div class="kicker">Training field</div><h2>'+(during?'Practice duel':'Ready to fight?')+'</h2></div>'+'</div>'+view.versus+button('start',during?'Restart duel':'Fight!','gold fight-now','swords')+(during?button('finish-practice','Finish practice','secondary'):'')+levelStats(player,practiceConfig.player.level)+practiceSlots(player,localStorage)+'<div class="matchup-opponent"><div id="practice-opponent"></div>'+button('random','Random','secondary')+'</div><details class="practice-options"><summary>How ranges work</summary>'+view.legend+'</details><details class="practice-options"><summary>What conditions do</summary>'+view.conditions+'</details>'+view.moves+practiceView(player,enemy,practiceConfig)+(during?'':'<div class="menu-stack">'+button('pick','Pick another fighter')+'</div>'),act=>{
  if(act==='close'){closePanel();return;}
  if(act==='reset'){practiceConfig=practiceSettings();try{localStorage.removeItem(PRACTICE_KEY);}catch{}practiceSetup(player,enemy,during,true);return;}
  practiceConfig=readPracticeView(overlay);try{localStorage.setItem(PRACTICE_KEY,JSON.stringify(practiceConfig));}catch{}
  if(act.startsWith('slot-')){practiceMoves(player,Number(act.slice(5)),'All',()=>practiceSetup(player,enemy,during),during?'Back':'Back to the match');return;}
  if(act.startsWith('ability-')){setPracticeAbility(player,act.slice(8),localStorage);const at=overlay.querySelector('.sheet').scrollTop;practiceSetup(player,enemy,during);overlay.querySelector('.sheet').scrollTop=at;return;}
  if(act==='pick'){pick('practice');return;}
  if(act==='random'){practiceSetup(player,otherThan(player),during);return;}
  if(act==='finish-practice'){closePanel();finishBattle('practice');return;}
  if(act==='start'){closePanel();startBattle(player,enemy,'practice');}
 },{back:during?()=>{closePanel();pause();}:()=>pick('practice'),backLabel:during?'Back to pause':'Back to fighters'});
 if(open)overlay.querySelector('.practice-options').open=true;
 mountLevelStats(overlay,()=>{practiceConfig=readPracticeView(overlay);try{localStorage.setItem(PRACTICE_KEY,JSON.stringify(practiceConfig));}catch{}});
 mountMonariPicker(overlay.querySelector('#practice-opponent'),{ids:practiceIds(),value:enemy,label:'opponent Monari',onChange:next=>{practiceConfig=readPracticeView(overlay);practiceSetup(player,next,during);}});
}
function pick(kind) {
  pickerKind = kind;
  modal(
    "pick",
    '<div class="sheet-head"><div><div class="kicker">' +
      "Training field" +
      "</div><h2>" +
      "Choose your fighter" +
      "</h2></div>" +
      '</div><div class="pick-list">' +
      practiceIds()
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
            m.className +
            "</small></div>" +
            icon("chevron") +
            "</button>"
          );
        })
        .join("") +
      "</div>" + (kind === "practice" && launchView() ? '<p class="pick-more">Meet more Monari in the story and you can play as them here.</p>' : ""),
    (act) => {
      if (act === "close") return closePanel();
      if (!act.startsWith("select-")) return;
      const id = act.slice(7);
      warmCreature(id);
      chime();
      closePanel();
      practiceSetup(id, pickerKind === "erix-test" ? "uvee" : practiceRival(id));
    },
    {},
  );
}
function beginField() {
  if(wipedOut()){recover();return;}
  if(save?.starter)restFainted(save);
  duel = null;
  useMode("field");
  field = new Field(save, {
    save: persist,
    find: key => { const got = pickUp(save, key); if (got.full) { hint("You can’t carry any more " + itemName(got.id, 2).slice(2)); return false; } persist(); chime(); hint("You found " + (/^[AEIOU]/.test(itemName(got.id)) ? "an " : "a ") + itemName(got.id)); return true; },
    wild: () => rivalPick(rivalPick(save.starter)),
    interact,
    encounter:offerWild,
    riddle:hint,
    opened:map=>{persist();note(1047,.8,.05,"sine");hint("Somewhere close by, the old arch wakes up. "+REGIONS[SECRETS[map].to].name+" is open!");},
    task:()=>tell(beatOf(save)?.done,finishBeat),
  });
  const scene = field;
  app.dataset.loading = "Entering the field…";
  renderFieldHUD();
  const partners = save.active ? [save.active] : ids;
  Promise.all([
    warmField(scene),
    Promise.race([scene.warmFolk(), new Promise(done => setTimeout(done, 2500))]),
    warmWalker(save.avatar),
    appearanceReady.then(()=>Promise.all(partners.flatMap(id=>[...new Set([id,save.partners?.[id]?stageSkin(id,anchorStage(id,save.partners[id].level,save.anchors?.[id])):id])]).map(warmCreature))),
  ]).then(() => {
    if (mode === "field" && field === scene) { delete app.dataset.loading; const greet = greeting; greeting = null; greet ? greet() : resumeStory(); scene.open = true; warmFaces(); if (!greet) tiredHint(); }
  });
}
// Said once for every place, when somebody is close to fainting and a camp is near.
const toldTired = new Set();
function tiredHint() { if (panel || toldTired.has(save.map) || !field?.landmarks.rest || !save.team.some(id => save.health[id] < maximumHP(save, id) * .35)) return; toldTired.add(save.map); hint("Your team is tired. Look for the green light at the camp"); }
// The faces in the menus are fetched and decoded while the player walks, not when a list opens.
const faces = new Map();
function warmFaces() {
  for (const id of save?.collection || []) if (!faces.has(id)) { const img = new Image(); faces.set(id, img); img.src = portrait(id); img.decode?.().catch(() => faces.delete(id)); }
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
  const rank = '<span class="hud-rank">' + rankBadge(playerRank(save)) + '</span>', { level, xp } = save.partners[id], hp = Math.max(0, Math.round(save.health[id])), full = maximumHP(save, id), need = levelXPNeeded(level), name = monari[id].name;
  const bar = (key, label, now, all) => '<span class="hud-bar ' + key + (key === "life" && now < all * .3 ? " low" : "") + '"><b>' + label + '</b><i><em style="width:' + Math.min(100, now / all * 100) + '%"></em></i><small>' + now + "/" + all + "</small></span>";
  return '<button type="button" class="hud-card" data-do="team" aria-label="' + escapeHTML(name) + ", level " + level + ", " + hp + " of " + full + ' HP. Open your team">' + face + '<span class="hud-info"><span class="hud-name"><img src="' + portrait(id) + '" alt=""><strong>' + escapeHTML(name) + "</strong><small>Lv. " + level + "</small></span>" + bar("life", "HP", hp, full) + bar("exp", "EXP", level >= MAX_LEVEL ? need : xp, need) + "</span>" + rank + "</button>";
}
function renderFieldHUD() {
  cancelInput();
  const o = currentGoal();
  screen.innerHTML =
    '<header class="field-head">' + bonderCard() +
    '<div class="hud-place"><button type="button" class="hud-map" data-do="map" aria-label="Open the map"><canvas width="264" height="264" aria-hidden="true"></canvas></button><strong>' +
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
    button("pause", "Menu", "hud-round hud-menu", "menu") +
    '<button type="button" class="run-circle" data-run aria-label="Hold to run" aria-pressed="false" title="Hold Run, Shift or B">' +
    icon("step") + '<strong>Run</strong><small>HOLD</small></button>' +
    button("interact", "Interact", "action-circle", "wings") +
    "</div></div>";
}
function travel(map){
  if(save.map==="verge"&&!storyOf(save).done){hint("There is no way back from here yet");return;}
  if(!changeRegion(save,map)){hint("Beat Renzo at the training court first");return;}
  persist();beginField();
}
// Nobody left awake. Whoever lost everyone wakes up where they get healed, with a healed team, at
// once (creator, Jan 1): never back on the map with partners who can't fight.
const wipedOut=()=>Boolean(save?.starter)&&!save.team.some(id=>save.health[id]>0);
let greeting=null;
// A lost story duel ends at the last place to heal on this map: the camp, or Dr. Ellis in town.
function toCheckpoint(){
  const spots=REGIONS[save.map].landmarks,home=save.map==="town",at=home?spots.camp:spots.rest;
  if(at){save.x=at.x+(home?4:0);save.y=at.y+34;}
  healTeam(save);greeting=()=>{field?.glowHealed();tell([["",home?"You wake up at the field station. Dr. Ellis has healed your whole team.":"You wake up at the camp. Your whole team is healed."],["","Take your time. You can go back whenever you’re ready."]],resumeStory);};
}
function recover(){
  // Beyond the gate there is no way home before the story is over: you come to at the edge of it.
  const away=save.map==="verge"&&!storyOf(save).done;
  if(away)Object.assign(save,REGIONS.verge.landmarks.rest);else{const at=REGIONS.town.landmarks.camp;save.map="town";save.x=at.x+4;save.y=at.y+34;}
  healTeam(save);persist();greeting=away?()=>{field?.glowHealed();hint("You rest for a while. Your whole team is healed");resumeStory();}:()=>{field?.glowHealed();story("warren_ellis","Dr. Warren Ellis","You’re awake! Your whole team fainted out there, so I brought you back here and healed everyone. Next time, look for the green light at a camp. You can heal there, too.",resumeStory,"Thanks, Doc!","",1,true);};
  beginField();
}
function offerWild(){
  if(panel||!save.renzoDone||save.map==="town")return;
  const record=rollEncounter(save.map,Math.random,Boolean(field&&inDeep(save.map,field.pos.x,field.pos.y)));if(!record)return;
  record.level=wildLevel(save.map,record.level,save.partners[save.active].level);
  meetMonari(save,record.id);persist();
  const leave=()=>{if(field){field.encounterPending=false;field.encounterDistance=0;field.encounterGrace=4;}closePanel();};
  const tier=tierOf(record.id),rank=["Common","Rare","Super Rare","Ultra Rare","Legendary"].indexOf(rarityOf(record.id));
  if(rank>=2)(rank>2?[523,659,784,1047,1319,1568]:[659,784,988]).forEach((p,i)=>setTimeout(()=>note(p,.5,.05,"sine"),i*(rank>2?120:90)));
  modal("encounter",'<div class="result-art rare-'+rank+'" style="--tier:'+tier.color+'"><img src="'+portrait(record.id)+'" alt=""></div><h2>'+(rank>2?"Is that… "+monari[record.id].name+"?!":"A wild "+monari[record.id].name+"!")+'</h2><div class="chips"><span class="chip chip-rarity" style="--chip:'+tier.color+'"><i>'+icon("crest")+'</i><b>'+rarityOf(record.id)+'</b></span>'+levelChip(record.level)+elementBadges(monari[record.id])+'</div><p>'+(rank>2?"Hardly anybody has ever seen one. Win the duel, and you can ask it to join your team.":"Win the duel, and you can ask it to join your team.")+'</p><div class="result-actions">'+button("engage","Duel","gold","swords")+button("leave","Leave it alone")+'</div>',act=>{if(act==="engage")startBattle(save.active,record.id,"wild",record);else leave();});
}
function fieldStation(){
  const reported=submitResearch(save);healTeam(save);persist();renderFieldHUD();
  story("warren_ellis","Dr. Warren Ellis","Your whole team is healed up and ready to go. "+(reported?"Thanks for telling me about the "+(reported===1?"new Monari":reported+" new Monari")+" you found! ":"")+"You’ve met "+save.seen.length+" kind"+(save.seen.length===1?"":"s")+" of Monari so far. Keep it up!",null,"Thanks, Doc!");
}
/* ── The story: chapters.js says what happens, this makes it happen ── */
let talk=null,card=null;
function tell(lines,done,stand=null){
  if(!lines?.length){done?.();return;}
  cancelInput();panel="talk";onModal=null;onNav=null;overlay.replaceChildren();overlay.className="";
  if(mode==="field")field?.takeStand(stand);
  talk=new StoryTalk(app,save,lines,()=>{talk=null;if(panel==="talk")panel="";cancelInput();persist();done?.();},mode==="field"?field?.walkOns:null,mode==="field"?field:null);
}
// A new step on the ladder is a moment of its own (standing.js).
function promoted(){
  const rank=playerRank(save),flags=storyOf(save).flags;if(rank.tier<2||flags["rank"+rank.tier])return false;
  for(let n=2;n<=rank.tier;n++)flags["rank"+n]=true;persist();renderFieldHUD();
  modal("promotion",'<div class="promotion" style="--rank:'+rank.tone+'"><img src="'+avatar(save.avatar)+'" alt=""><small>Promoted</small>'+rankBadge(rank)+"<p>"+(rank.next?"Next: <b>"+rank.next+"</b>. You need "+rank.need+".":"The only step above you is Pillar. All five seats are taken.")+"</p>"+button("next","Let’s go","gold small","chevron")+"</div>",()=>{closePanel();resumeStory();});
  [523,659,784,1047].forEach((p,i)=>setTimeout(()=>note(p,.4,.05),i*110));return true;
}
// Called whenever the field is ready: picks the story up exactly where it was left.
function resumeStory(){
  if(mode!=="field"||panel||talk)return;
  if(promoted())return;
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
  tell(again?beat.say.filter(l=>!["fx","ask","name","seal","gift","if","enter"].includes(l[0])).slice(-1):beat.say,go);
}
function storyTask(beat,story){
  const pick=field?.spot?.pick;if(pick===undefined)return;
  if(beat.seek){if(field)field.touched=beat.seek.spots[pick];story.got.push(pick);note(660,.25,.05,"sine");note(990,.35,.03,"sine");persist();renderFieldHUD();const all=story.got.length>=beat.seek.spots.length;tell([...(beat.seek.each[Math.min(story.got.length-1,beat.seek.each.length-1)]||[]),...(all?beat.done||[]:[])],()=>{if(all)finishBeat();});return;}
  if(beat.echo){
    if(story.got.length>=beat.echo.order.length)return;
    const right=beat.echo.order[story.got.length]===pick;field.flash=pick;field.flashEnd=field.time+.7;
    if(!right){story.got=[];note(150,.4,.07,"sawtooth");hint("That wasn’t it. Listen to the light again");field.answering=false;renderFieldHUD();return;}
    note(SONG[pick],.6,.07,"sine");story.got.push(pick);field.answering=true;renderFieldHUD();
    if(story.got.length>=beat.echo.order.length)setTimeout(()=>{if(mode==="field")tell(beat.done,finishBeat);},650);
  }
}
const currentGoal=()=>{const goal=goalOf(save);return goal?[chapterOf(save).title,goal]:fieldObjective(save);};
// Who they will bring, as faces and levels instead of a sentence.
const teamStrip=team=>'<div class="team-strip">'+team.map(t=>'<span><img src="'+portrait(t.id)+'" alt="'+monari[t.id].name+'">'+levelChip(t.level)+'</span>').join("")+'</div>';
function interact(location){
  if(location==="story"){runStory();return;}
  if(location?.startsWith("stay:")){const who=location.slice(5),at=Object.values(AFTER).map(a=>a[who]).find(a=>a?.stay),words=at&&(at.awake&&field?.napper()?.id!==who?at.awake:at.stay);if(words)story(CAST[who].sprite,CAST[who].name,words);return;}
  if(!location){hint("There’s nobody close enough to talk to");return;}
  if(location.startsWith("meet:")){if(save.starter)return;meetNewcomer(location.slice(5));return;}
  if(location==="camp"){if(!save.starter)tell([["ellis","Go on, say hi to them! Walk up to Flarepaw, Droplet or Sproutodon."]]);else fieldStation();return;}
  if(!save.active){hint("Go see Dr. Ellis and choose a partner first");return;}
  if(Object.hasOwn(REGIONS,location)){travel(location);return;}
  if(location==="gate"){throughGate();return;}
  if(location==="secret"){oldArch();return;}
  if(location==="tamara"){visitTamara();return;}
  if(location==="rest"){if(!save.collection.some(id=>save.health[id]<maximumHP(save,id))){hint("Everyone is already at full health");return;}healTeam(save);persist();field?.glowHealed();hint("Your whole team is healed");renderFieldHUD();return;}
  if(location==="scout"){offerWild();return;}
  if(Object.hasOwn(BONDERS,location)&&!['amari','erix'].includes(location)){
    const b=BONDERS[location],record=bonderEncounter(save,location),boss=BOSSES[location],flags=boss&&storyOf(save).flags;
    if(boss&&!flags["met_"+location]){tell(boss.meets,()=>{flags["met_"+location]=true;persist();interact(location);},boss.stand);return;}
    story(b.sprite,b.name,boss&&!bonderWins(save,location)?boss.last:b.after&&storyOf(save).done?b.after:b.intro,()=>startBattle(save.active,record.id,'trainer',record),'Duel',teamStrip(record.team),record.level);return;
  }
  if(location==="arena"){
    const record=encounterOptions(save,"renzo");
    story("renzo","Renzo",save.renzoDone?"Back for more? Good! Let’s see what you’ve learned.":"Before you head out, I want to see how you handle a duel. Don’t worry, I’ll heal your team when we’re done.",()=>startBattle(save.active,record.id,"renzo",record),"Duel","",12);return;
  }
  if(location==="amari"){
    if(!save.renzoDone){story("amari","Amari","Hey. You should go see Renzo first. After that, come find me in Soulwood Glade.");return;}
    const record=encounterOptions(save,"amari");
    story("amari","Amari",save.amariWins?"Umbrelet’s been asking for a rematch. You ready to go again?":"Umbrelet and I are tracking the people with the cages. Want to duel first? I’d like to see what your team can do.",()=>startBattle(save.active,"umbrelette","amari",record),"Duel",teamStrip(record.team),record.team[0].level);return;
  }
  if(location==="erix"){
    const record=encounterOptions(save,"erix");
    if(!save.erixWins&&!metErix&&!calm.matches){meetErix(record);return;}
    story("erix","Erix",save.erixWins?"You again. Every time you win, you look so proud of yourself. Uvee, let’s get this over with.":"If you came to change my mind, don’t. If you came to duel, hurry up.",()=>startBattle(save.active,"uvee","erix",record),"Duel",teamStrip(record.team));return;
  }
  if(location==="grunt"){
    if(save.rescued){story("obelisk_grunt","The Order’s old camp","The cages are open and empty. The Soul Sprites are all back in the forest where they belong.");return;}
    const record=encounterOptions(save,"grunt");
    story("obelisk_grunt","Obelisk Order operative","These Soul Sprites belong to the Obelisk Order now. Walk away, kid.",()=>startBattle(save.active,record.id,"grunt",record),"Free the Soul Sprites");return;
  }
}
// The old arch of a region: its riddle, or the way to the hidden place behind it (secrets.js).
function oldArch(){
  const secret=SECRETS[save.map];if(!secret)return;
  if(!save.renzoDone){hint("It’s just an old arch. For now");return;}
  if(asleep(save,save.map)){hint(storyOf(save).step===DOING&&beatOf(save)?.map===save.map?"The arch is quiet. Finish what you’re doing first":"The arch is quiet. Maybe later");return;}
  const to=REGIONS[secret.to],open=isOpen(save,save.map),done=field?.riddle?.got.length||0,all=(secret.order||secret.spots).length;
  modal("arch",'<div class="arch-sheet'+(open?" is-open":"")+'"><i aria-hidden="true"></i><h2>'+(open?to.name:"An old arch")+'</h2>'+(open?'<div class="chips">'+levelChip(to.levels[0]+"+")+'</div><p>Rare and strong Monari live here. The rarest ones hide in the grass that shines, far inside.</p>':'<p>Something is written on the stone.</p><blockquote>'+secret.riddle+'</blockquote>'+(done&&secret.way!=="wisp"?'<small>'+done+' of '+all+' so far</small>':''))+'</div><div class="result-actions">'+(open?button("enter","Step through","gold","wings")+button("leave","Not now"):button("leave","Let me look around","gold"))+'</div>',act=>{closePanel();if(act==="enter")travel(secret.to);});
}
// After the ending the gate can be walked through both ways, whenever the player likes.
function throughGate(){
  const [,,to]=GATES[save.map],flags=storyOf(save).flags;
  tell([['',to==="verge"?'The gate is quiet now, but it isn’t closed. You can hear somebody humming on the other side.':'The gate back home is still open.'],['ask',[[to==="verge"?'Step through':'Go home',[],'throughGate'],['Not now',[]]]]],()=>{
    if(!flags.throughGate)return;delete flags.throughGate;save.map=to;Object.assign(save,to==="town"?{x:900,y:380}:region(to).spawn);healTeam(save);persist();beginField();});
}
// Tamara teaches, and duels anyone who feels ready.
let training=null;
function visitTamara(){
  meet(save,"tamara");const flags=storyOf(save).flags,first=!save.gifts?.includes("tamara");
  tell([['tamara',first?'Hey, you came! Vivix and I can show you how a duel works. It takes about a minute.':'Welcome back! Do you want to practice, or do you want a real duel?'],['ask',[[first?'Teach me':'Practice',[],'askLesson'],['Let’s duel',[],'askDuel'],['Maybe later',[['tamara','No problem. We’re always here!']]]]]],()=>{
    const lesson=flags.askLesson,real=flags.askDuel;delete flags.askLesson;delete flags.askDuel;
    if(lesson){training={config:trainingConfig(save.partners[save.active])};persist();startBattle(save.active,"vivix","practice");}
    else if(real){if(!save.renzoDone){tell([['tamara','I like the spirit! Go and beat Renzo first. After that, I’m all yours.']]);return;}const record=bonderEncounter(save,"tamara");story("tamara","Tamara",BONDERS.tamara.intro,()=>startBattle(save.active,record.id,"trainer",record),"Duel",teamStrip(record.team),record.level);}
  });
}
function endTraining(finished){
  duel?.coach?.end();training=null;closeLog(finished?"win":"left");duel=null;
  const thanks=[['tamara',save.gifts?.includes("tamara")?'Nice work! You’re getting quicker.':'That was great! You learn fast. Here, you earned this.'],['gift','tamara',LESSON_GIFT],['tamara','Oh, and one more thing. If somebody runs at you, try one of your counter moves. They hit extra hard when somebody is on their way in.']];
  beginField();if(!finished)return;const at=setInterval(()=>{if(mode!=="field"){clearInterval(at);return;}if(field?.open&&!panel&&!talk){clearInterval(at);tell(thanks);}},120);
}
function fieldJournal(){
  modal("journal",journalView(save),act=>{if(act==="follow"){closePanel();renderFieldHUD();field?.goto(field.target());}},{back:startMenu,backLabel:"Back to the menu"});
}
function worldMap(picked=save.map,back=startMenu){
  modal("map",mapView(save,picked),act=>{
    if(act.startsWith("spot-"))show(act.slice(5));
    else if(act.startsWith("travel-"))travel(act.slice(7));
  },{back,backLabel:"Back to the menu"});
  const map=overlay.querySelector(".world-map"),sheet=overlay.querySelector(".sheet");
  // Only what changed is drawn again, so the map never moves under a finger.
  const show=id=>{
    if(id===picked)return;picked=id;
    const next=document.createElement("div");next.innerHTML=mapView(save,id);
    for(const spot of map.querySelectorAll(".spot")){const on=spot.dataset.do==="spot-"+id;spot.classList.toggle("is-on",on);spot.setAttribute("aria-pressed",String(on));}
    overlay.querySelector(".world-info").replaceWith(next.querySelector(".world-info"));note(660,.07,.04);
  };
  // The whole map listens: a touch picks the closest place the moment the finger lifts,
  // even if it slid a little. A real drag scrolls the page instead.
  let touch=null;
  map.addEventListener("pointerdown",e=>{if(e.button)return;touch={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientY,drag:false};try{map.setPointerCapture(e.pointerId);}catch{}});
  map.addEventListener("pointermove",e=>{if(touch?.id!==e.pointerId)return;if(!touch.drag&&Math.abs(e.clientY-touch.y)>26)touch.drag=true;if(touch.drag)sheet.scrollTop-=e.clientY-touch.last;touch.last=e.clientY;});
  map.addEventListener("pointercancel",()=>{touch=null;});
  map.addEventListener("pointerup",e=>{
    if(touch?.id!==e.pointerId)return;const {x,y,drag}=touch,box=map.getBoundingClientRect();touch=null;if(drag)return;
    const near=Object.entries(SPOTS).map(([id,[left,top]])=>[id,Math.hypot(x-box.left-box.width*left/100,y-box.top-box.height*top/100)]).sort((a,b)=>a[1]-b[1])[0];
    if(near[1]<box.width*.24)show(near[0]);
  });
}
const recordState={search:"",filter:"All"};
function records(){
  modal("records",recordsView(save,recordState),act=>{
    if(act.startsWith("filter-")){recordState.filter=act.slice(7);records();return;}
    if(act.startsWith("person-"))modal("records",personView(save,act.slice(7)),()=>{},{back:records,backLabel:"Back to battle records"});
  },{back:startMenu,backLabel:"Back to the menu"});
  overlay.querySelector("#record-search").addEventListener("input",event=>{recordState.search=event.target.value;overlay.querySelector("#record-results").innerHTML=recordCards(save,recordState);});
}
function settings(){
  modal("settings",settingsView({sound:soundEnabled(),voices:voicesEnabled(),movies:moviesEnabled(),launch:launchView(),logs:logsEnabled()},BUILD),act=>{
    if(act==="sound")setSound(!soundEnabled());
    else if(act==="voices")setVoices(!voicesEnabled());
    else if(act==="movies")setMovies(!moviesEnabled());
    else if(act==="launch")setLaunchView(!launchView());
    else if(act==="logs")setLogs(!logsEnabled());
    else if(act==="export-save"){exportSave();return;}
    else if(act==="import-save"){importSave();return;}
    else return;
    settings();
  },{back:startMenu,backLabel:"Back to the menu"});
}
function exportSave(){const url=URL.createObjectURL(new Blob([JSON.stringify(save,null,2)],{type:"application/json"})),link=document.createElement("a");link.href=url;link.download="monarium-save.json";document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);hint("Save exported");}
function importSave(){
  const input=document.createElement("input");input.type="file";input.accept=".json,application/json";input.hidden=true;document.body.append(input);input.oncancel=()=>input.remove();
  input.onchange=async()=>{const file=input.files?.[0];input.remove();if(!file)return;try{const next=decodeCampaign(await file.text());modal("import",'<div class="sheet-head"><h2>Load this save?</h2></div><p>'+monari[next.starter].name+' · '+next.collection.length+' partners · '+region(next.map).name+'. It will replace the game you’re playing now.</p><div class="menu-stack">'+button("confirm-import","Load save","gold")+button("cancel","Cancel")+'</div>',choice=>{if(choice==="confirm-import"){save=next;persist();beginField();}else settings();},{back:settings,backLabel:"Back to settings"});}catch(error){hint(error.message);}};input.click();
}

function team(){
  modal("team",teamView(save),act=>{
    if(act==="menu"){startMenu();return;}
    if(act==="close"){closePanel();renderFieldHUD();return;}
    if(act.startsWith("inspect-")){partnerPanel(act.slice(8));return;}
    if(act.startsWith("lead-")&&save.team.includes(act.slice(5))){if(!(save.health[act.slice(5)]>0)){hint(monari[act.slice(5)].name+" has fainted. Heal it first.");return;}save.active=act.slice(5);warmCreature(save.active);persist();team();return;}
    if(act.startsWith("party-")){const error=toggleParty(save,act.slice(6));if(error)hint(error);else{restFainted(save);persist();team();}}
  },{back:startMenu,backLabel:"Back to the menu"});
}
function partnerPanel(id,tab="stats"){
  if(!save?.collection.includes(id))return;
  // The same order as the list: the team first, then the reserve.
  const all=orderedPartners(save),order=[...all.filter(p=>save.team.includes(p)),...all.filter(p=>!save.team.includes(p))],at=order.indexOf(id);
  const turn=order.length>1?way=>{partnerPanel(order[(at+way+order.length)%order.length],tab);overlay.querySelector(".sheet").classList.add(way>0?"turned-next":"turned-prev");}:null;
  modal("partner",partnerView(save,id,tab),act=>{
    if(act==="team"){team();return;}
    if(["stats","moves","ability","stages"].includes(act)){partnerPanel(id,act);return;}
    if(act==="change-moves"){movePicker(id,0);return;}
    if(act.startsWith("move-")){const at=save.loadouts[id].indexOf(act.slice(5));if(at>=0)movePicker(id,at);else moveDetail(id,act.slice(5),()=>partnerPanel(id,"moves"));return;}
    if(act.startsWith("ability-")){const error=chooseAbility(save,id,act.slice(8));if(error)hint(error);else{persist();chime();partnerPanel(id,"ability");}return;}
    if(act.startsWith("anchor-")){const stage=Number(act.slice(7)),error=reanchor(save,id,stage);if(error)hint(error);else{persist();chime();hint("Soul Anchor · "+stageName(monari,id,stage));partnerPanel(id,"stages");}return;}
    if(act.startsWith("codex-"))codexEntry(id,"stats",()=>partnerPanel(id,tab));
  },{back:team,backLabel:"Back to your Monari",turn});
}
function teach(id,key,{fresh=false,done=()=>partnerPanel(id,"moves")}={}){
  const again=()=>teach(id,key,{fresh,done});
  modal("moves",teachView(save,id,key,{fresh}),act=>{
    if(act==="keep"){done();return;}
    if(!act.startsWith("into-"))return;
    const slot=Number(act.slice(5));
    modal("moves",compareView(save,id,key,slot),choice=>{
      if(choice!=="swap"){again();return;}
      const error=equip(save,id,slot,key);if(error)hint(error);else{persist();chime();}done();
    // Right after a duel the X keeps the four moves and goes on to whatever comes next.
    },{back:again,backLabel:"Back",...(fresh?{close:done,closeLabel:"Keep my four moves"}:{})});
  },fresh?null:{back:done,backLabel:"Back to moves"});
}
// One move in full, with whatever can be done with it from here.
function moveDetail(id,key,back,{manage=true}={}){
  const t=moveLibrary(id).find(m=>m.id===key),p=save?.partners?.[id],known=save?.known?.[id]||[],loadout=p&&manage?save.loadouts[id]:[],slot=loadout.indexOf(key),can=p&&manage&&knows(t,p.level,known);
  const actions=slot>=0?button("change","Change this move","gold","step"):can?button("use","Use this move","gold","check"):"";
  modal("moves",moveDetailView(id,t,{level:p?p.level:100,known,loadout,actions}),act=>{
    if(act==="change")movePicker(id,slot);
    if(act==="use")teach(id,key);
  },{back,backLabel:"Back"});
}
// What a level brought: new moves to teach, a new ability, a new stage. One at a
// time, then back to the field.
// A duel that is over always has a next step. If its last screen was closed some other way,
// this is where it goes on; tick() looks after it.
let onward=null,strandedFor=0;
function neverStranded(elapsed){
  strandedFor=duel?.over&&!panel&&!movie&&!talk&&!card&&(duel.reported||duel.ended)?strandedFor+elapsed:0;if(strandedFor<.25)return;strandedFor=0;
  if(duel.kind==="online"){if(duel.outcome)showOnlineResult(duel);else{endOnline();title();}return;}
  if(onward){onward();return;}
  if(duel.kind==="practice")title();else beginField();
}
function growthMoments(rewards,done){
  const steps=rewards.flatMap(r=>[...(r.stage?[{r,kind:"stage"}]:[]),...(r.ability?[{r,kind:"ability"}]:[]),...(r.lessons||[]).map(key=>({r,kind:"move",key}))]);
  const next=()=>{
    onward=next;const step=steps.shift();if(!step){onward=null;done();return;}
    const {r,kind,key}=step,name=monari[r.id].name;
    if(kind==="move"){teach(r.id,key,{fresh:true,done:next});return;}
    if(kind==="stage"){
      const form=stageOf(r.id,r.stage);chime();
      modal("result",'<div class="result-art evolve"><img class="evolve-from" src="'+portrait(stageSkin(r.id,r.stage-1))+'" alt=""><img class="evolve-to" src="'+portrait(form.id)+'" alt=""></div><h2>'+name+' can evolve into '+form.name+'!</h2>'+evolveCompare(r.stage,r.id)+'<p class="hush">You can switch any time in '+name+'’s Stages tab.</p><div class="result-actions">'+button("ascend-ok","Stay as "+stageName(monari,r.id,anchorStage(r.id,save.partners[r.id].level,save.anchors?.[r.id])),"gold","crest")+button("anchor","Start as "+form.name)+'</div>',act=>{if(act==="anchor"){reanchor(save,r.id,r.stage);persist();}next();});return;
    }
    const ability=abilitiesOf(monari,r.id).find(a=>a.id===r.ability);
    modal("result",'<div class="result-art"><img src="'+portrait(r.id)+'" alt=""></div><h2>New ability: '+ability.name+'</h2><p>'+ability.description+'</p><p class="hush">'+name+' can only use one ability at a time. You can change it later.</p><div class="result-actions">'+button("use","Use "+ability.name,"gold","crest")+button("keep","Keep the current one")+'</div>',act=>{if(act==="use"){chooseAbility(save,r.id,r.ability);persist();}next();});
  };
  next();
}
function movePicker(id,slot,{kind="all",fresh=-1,scroll=0}={}){
  const keep=(more={})=>movePicker(id,slot,{kind,scroll:overlay.querySelector(".sheet")?.scrollTop||0,...more});
  const put=key=>{const error=equipTechnique(save,id,slot,key);if(error){hint(error);return;}persist();chime();movePicker(id,slot,{kind,fresh:slot});};
  const look=(key,actions="")=>{const at=overlay.querySelector(".sheet")?.scrollTop||0;modal("moves",moveDetailView(id,moveLibrary(id).find(m=>m.id===key),{level:save.partners[id].level,known:save.known?.[id]||[],loadout:save.loadouts[id],actions}),choice=>{if(choice==="put")put(key);},{back:()=>movePicker(id,slot,{kind,scroll:at}),backLabel:"Back to the moves"});};
  modal("moves",movePickerView(save,id,slot,{kind,fresh}),act=>{
    if(act.startsWith("slot-")){const n=Number(act.slice(5));if(n===slot)look(save.loadouts[id][slot]);else movePicker(id,n,{kind,scroll:overlay.querySelector(".sheet")?.scrollTop||0});}
    else if(act.startsWith("kind-"))keep({kind:act.slice(5),scroll:0});
    else if(act.startsWith("view-"))look(act.slice(5),button("put","Use in slot "+(slot+1),"gold","check"));
    else if(act.startsWith("equip-"))put(act.slice(6));
  },{back:()=>partnerPanel(id,"moves"),backLabel:"Back to your partner"});
  overlay.querySelector(".sheet").scrollTop=scroll;
}
function codex(){
  modal("codex",codexView(save,codexState),act=>{
    if(act==="menu"){startMenu();return;}
    if(act==="close"){closePanel();return;}
    if(act.startsWith("entry-")){codexEntry(act.slice(6));return;}
    if(act.startsWith("filter-")){codexState.filter=act.slice(7);codex();}
    if(act.startsWith("element-")){const pick=act.slice(8);codexState.element=pick===codexState.element?"":pick;codex();}
    if(act.startsWith("rarity-")){const pick=act.slice(7);codexState.rarity=pick===codexState.rarity?"":pick;codex();}
  },mode==="field"?{back:startMenu,backLabel:"Back to the menu"}:{});
  overlay.querySelector("#codex-search")?.addEventListener("input",event=>{
    codexState.search=event.target.value;
    overlay.querySelector("#codex-results").innerHTML=codexCards(save,codexState);
  });
}
// The speaker next to a name. It lights up for as long as the name is being said.
async function hearName(key){
  const button=overlay.querySelector('[data-do="say-'+key+'"]'),took=await sayName(key);
  if(took==="muted"){hint("Sound is off. Turn it on in Settings to hear the name.");return;}
  if(took&&button){button.classList.add("is-on");setTimeout(()=>button.classList.remove("is-on"),took*1000);}
}
function codexEntry(key,tab="stats",back=null){
  const entry=dexEntry(key);if(!entry)return;
  const {id,stage}=entry,order=codexOrder(save,codexState,id),at=order.indexOf(id),go=(next,view=tab)=>{codexEntry(next,view,back);};
  const keep=view=>{const sheet=overlay.querySelector(".sheet"),top=sheet.scrollTop;go(key,view);overlay.querySelector(".sheet").scrollTop=Math.min(top,overlay.querySelector(".tabs").offsetTop-70);};
  modal("codex",codexEntryView(save,id,{tab,stage,manage:mode==="field",place:order.length>1}),act=>{
    if(act.startsWith("tab-"))keep(act.slice(4));
    else if(act.startsWith("say-"))hearName(act.slice(4));
    else if(act.startsWith("stage-"))go(DEX.find(e=>e.id===id&&e.stage===Number(act.slice(6))).key);
    else if(act==="entry-prev")go(order[(at+order.length-1)%order.length]);
    else if(act==="entry-next")go(order[(at+1)%order.length]);
    else if(act.startsWith("move-"))moveDetail(id,act.slice(5),()=>codexEntry(key,"moves",back),{manage:false});
    else if(act.startsWith("partner-"))partnerPanel(id);
  },{back:back||codex,backLabel:back?"Back to the summary":"Back to the Codex",arrows:false,turn:order.length>1?way=>go(order[(at+way+order.length)%order.length]):null});
}
function bag(){modal("bag",bagView(save),act=>{if(act.startsWith("item-"))bagItem(act.slice(5));},{back:startMenu,backLabel:"Back to the menu"});}
function bagItem(id){
  modal("bag",useItemView(save,id),act=>{
    if(!act.startsWith("give-"))return;
    const mate=act.slice(5),max=maximumHP(save,mate),hp=save.health[mate];
    if(!save.collection.includes(mate)||whyNotUse(id,hp,max)||!takeItem(save,id))return;
    save.health[mate]=healedTo(id,hp,max);restFainted(save);persist();chime();renderFieldHUD();hint(monari[mate].name+(hp<=0?" is awake again":" feels better"));
    if(held(save,id))bagItem(id);else bag();
  },{back:bag,backLabel:"Back to your bag"});
}
// The bag during a duel. Time stops while you look, and one item is all you get.
function duelBag(){
  const mine=duelItems.filter(id=>held(save,id));
  modal("duel-bag",'<div class="sheet-head"><h2>Use an item</h2></div><p class="hush">One item per duel. If you get hit while using it, it stays in your bag.</p>'+(mine.length?'<div class="bag-list">'+mine.map(id=>'<button type="button" class="bag-row" style="--tile:'+ITEMS[id].color+'" data-do="use-'+id+'"><i>'+itemSVG(id)+'</i><span><b>'+ITEMS[id].name+'</b><small>'+ITEMS[id].text+'</small></span><strong>×'+held(save,id)+'</strong></button>').join("")+'</div>':'<p>You don’t have anything that works in a duel. Look for things that shine on the ground.</p>'),act=>{
    if(!act.startsWith("use-"))return;closePanel();
    if(!duel.useItem(act.slice(4)))hint("Finish the current action first");lastHud="";
  },{closeLabel:"Back to the duel"});
}
function startMenu(){
  if(mode!=="field")return;
  const go={team,codex,bag,map:()=>worldMap(),records,journal:fieldJournal,settings,save:saveScreen,title:()=>{persist();title();}};
  modal("menu",menuView(save),act=>{if(go[act])go[act]();else if(act==="ranks")ranks();else{closePanel();renderFieldHUD();}},{closeLabel:"Back to the game"});
}
// Every step from Rookie to Pillar, and how far up the player is.
function ranks(){modal("ranks",ranksView(save),()=>{},{back:startMenu,backLabel:"Back to the menu"});}
/* ── Playing online: online.js is the way to the other player, net-duel.js the duel itself ── */
let online = null, wantOnline = false, onlineEven = true, onlineState = "", onlineScore = { key: "", mine: 0, theirs: 0 };
const LOAN = ["droplet", "flarepaw", "sproutodon"].map(id => ({ id, level: 12, bond: 3, loadout: null, known: [], ability: "", anchor: 0 }));
const onlineTeam = () => { const own = save?.active && save.team?.length ? teamOf(save) : []; return own.length ? own : LOAN; };
readInvite(location.href, sessionStorage); if (/[?&]duel=/.test(location.search)) history.replaceState(history.state, "", location.pathname + location.hash);
function endOnline() { const link = online; online = null; onlineState = ""; link?.close(); dropSeat(sessionStorage); }
function onlinePanel(note = "") {
  if (mode !== "title") title(); wantOnline = true;
  const close = () => { wantOnline = false; closePanel(); title(); }, nav = { closeLabel: "Back to the title screen", close }, invite = keptInvite(sessionStorage);
  if (account.state === "loading") { modal("online", connecting(), close, nav); return; }
  if (account.state !== "in") { modal("online", signFirst(Boolean(invite)), act => { if (act === "sign-in") { closePanel(); if (account.state === "error") startAccount(accountHooks); else signIn(); } }, nav); return; }
  if (!account.name && account.cloud !== "offline") {
    if (account.cloud === "saving") { modal("online", connecting(), close, nav); return; }
    const ask = error => { modal("online", nameFirst(error), () => {}, nav); overlay.querySelector("form").addEventListener("submit", async event => { event.preventDefault(); const name = overlay.querySelector("#player-name").value.trim(), wrong = name.length < 2 ? "Use at least 2 letters." : await rename(name); if (panel === "online") wrong ? ask(wrong) : onlinePanel(); }); };
    ask(""); return;
  }
  const team = onlineTeam();
  modal("online", onlineHome({ team, borrowed: team === LOAN, code: invite, note }), act => {
    if (act === "invite") reach({ t: "make", even: onlineEven });
    else if (act === "find") reach({ t: "find" });
    else if (act === "join-invite") { dropInvite(sessionStorage); reach({ t: "join", code: invite }); }
    else if (act === "no-invite") { dropInvite(sessionStorage); onlinePanel(); }
  }, nav);
  overlay.querySelector(".online-code")?.addEventListener("submit", event => { event.preventDefault(); const code = overlay.querySelector("#duel-code").value.toUpperCase().replace(/[^A-Z]/g, ""); if (code.length === 4) reach({ t: "join", code }); else onlinePanel("A code has four letters."); });
}
// One connection for one visit. `first` is what to say once the server knows who we are.
function reach(first, seat = null) {
  online?.close(); onlineState = "";
  const stop = why => { if (online !== link) return; const fight = duel?.kind === "online" ? duel : null; if (fight && !fight.ended && !["sign in", "slow", "late"].includes(why) && !fight.loading) { fight.finish("lost"); return; } endOnline(); onlinePanel(WHY[why] || WHY.offline); };
  const link = online = new Online({ token: sessionToken, storage: sessionStorage, hello: () => ({ v: RULES + (rarityMark() && " " + rarityMark()), team: onlineTeam(), avatar: save?.avatar || "player" }), on: {
    room: m => { if (m.open) { modal("online", searchSheet(), cancelRoom, { closeLabel: "Cancel", close: cancelRoom }); return; } onlineEven = m.even; roomPanel(m); },
    no: m => stop(m.why), lost: stop, match: m => beginOnline(m), resume: m => comeBack(m),
    go: () => { if (duel?.kind === "online") goOnline(duel); }, press: m => { if (duel?.kind === "online") duel.take(m); },
    away: () => { if (duel?.kind === "online") duel.away = true; }, here: () => { if (duel?.kind === "online") duel.away = false; }, trying: () => { if (duel?.kind === "online") duel.offline = true; },
    left: m => { const fight = duel?.kind === "online" ? duel : null; if (!fight) stop(m.why); else if (fight.ended) { onlineState = "gone"; showOnlineResult(fight); } else if (fight.loading) stop(m.why); else fight.finish("left"); },
    again: () => { if (onlineState !== "sent") onlineState = "asked"; if (duel?.ended) showOnlineResult(duel); },
  } });
  if (seat) link.seat = seat; else modal("online", connecting(), cancelRoom, { closeLabel: "Cancel", close: cancelRoom });
  link.open(first);
}
const cancelRoom = act => { if (act && act !== "cancel") return; endOnline(); onlinePanel(); };
function roomPanel(room) {
  modal("online", roomSheet(room), async act => {
    if (act === "cancel") cancelRoom();
    else if (act === "even" || act === "real") { onlineEven = act === "even"; online?.send({ t: "even", even: onlineEven }); }
    else if (act === "share") { const words = { title: "Monarium", text: "Duel me in Monarium! The code is " + room.code + ".", url: inviteLink(room.code) }; try { if (navigator.share) await navigator.share(words); else { await navigator.clipboard.writeText(words.text + " " + words.url); hint("Invite copied"); } } catch {} }
  }, { closeLabel: "Cancel", close: cancelRoom });
}
// Both teams are known: build the duel, fetch the drawings, and tell the server when it can start.
function beginOnline(m, wait = false) {
  const teams = (m.teams || []).map(readTeam), seat = m.seat ? 1 : 0; if (teams.length !== 2 || teams.some(t => !t.length)) { endOnline(); onlinePanel(WHY.offline); return null; }
  training = null; onlineState = ""; useMode("battle"); wantOnline = false;
  const fight = new NetDuel({ match: { teams, seed: m.seed, even: m.even }, seat, send: x => { if (duel === fight) online?.send(x); }, events: { hint }, sound: what => what.length === 1 ? signatureSound(what[0]) : tone(...what),
    onEnd: (result, mark) => finishOnline(fight, result, mark), onApart: k => online?.send({ t: "apart", k }) });
  const people = ["player", "player"], name = String(m.names[1 - seat] || "Bonder").slice(0, 18);
  duel = fight; fight.code = m.code; fight.seed = m.seed; fight.trainerName = escapeHTML(name); fight.bonder = people[0]; fight.enemyBonder = people[1];
  // One record of the duel is enough, and the one who invited writes it.
  if (!seat) { openLog(fight.sure, null); }
  const key = m.names.join("|") + m.code; if (onlineScore.key !== key) onlineScore = { key, mine: 0, theirs: 0 };
  app.dataset.loading = String(m.names[seat] || "You") + " vs " + name; renderBattleHUD();
  const all = [fight.shown.p, fight.shown.e, ...fight.shown.bench, ...fight.shown.enemyBench], deck = screen.querySelector(".battle-deck"), viewHeight = Math.min(height, (deck?.getBoundingClientRect().top || height) + 12);
  Promise.all([appearanceReady.then(() => Promise.all([...new Set(all)].map(f => warmFighter(f)))), prepareArena(width < viewHeight)]).catch(() => {}).then(() => { if (duel !== fight) return; fight.warm = true; if (fight.rejoined) goOnline(fight); else if (!wait) online?.send({ t: "ready" }); });
  return fight;
}
function goOnline(fight) { fight.loading = false; fight.away = false; delete app.dataset.loading; lastHud = ""; screen.querySelector(".battle-deck")?.removeAttribute("inert"); }
// The connection is back. Either the duel is still here, or the whole page was new.
function comeBack(m) {
  let fight = duel?.kind === "online" && duel.code === m.code && duel.seed === m.seed ? duel : null;
  // First what the other side missed, then everything new (`flow` in online.js).
  if (fight && m.stage === "duel") { online.flow = true; for (const x of fight.mine.slice(m.mine.length)) online.send({ t: "i", ...x }); }
  online.flow = true;
  if (m.stage === "after") { if (!fight) { endOnline(); if (mode === "title") onlinePanel(WHY.gone); } else fight.offline = false; return; }
  if (!fight) { fight = beginOnline(m, m.stage === "duel"); if (!fight) return; if (m.stage === "duel") { fight.catchUp(m); fight.loading = true; fight.rejoined = true; if (fight.warm) goOnline(fight); } fight.away = m.away; return; }
  fight.offline = false; fight.away = m.away;
  if (m.stage === "loading") { if (fight.warm) online.send({ t: "ready" }); return; }
  for (const x of m.theirs.slice(fight.theirs.length)) fight.take({ t: "i", ...x }); fight.theirThrough = Math.max(fight.theirThrough, m.theirThrough);
  if (fight.loading && fight.warm) goOnline(fight);
  if (fight.ended && fight.ending) { online.send({ t: "h", k: fight.at + 1200, at: fight.at, lag: 0 }); online.send(fight.ending); }
}
// What the banner says about the connection, or nothing.
function onlineWord(d) { return d.loading || d.over ? "" : d.count > 0 ? (d.count > 2 ? "3" : d.count > 1 ? "2" : "1") : d.offline ? "Reconnecting…" : d.away || d.waiting > .5 ? "Waiting for " + d.trainerName.replace(/&[^;]+;/g, "’") + "…" : ""; }
function onlinePause() {
  modal("pause", onlinePauseSheet(duel.trainerName, soundEnabled()), act => {
    if (act === "sound") { setSound(!soundEnabled()); closePanel(); onlinePause(); return; }
    if (act === "give-up") { closeLog("left"); endOnline(); title(); return; }
    closePanel();
  }, { closeLabel: "Keep fighting", close: closePanel });
}
function finishOnline(fight, result, mark) {
  if (duel !== fight) return; closeLog(result === "left" || result === "lost" ? "left" : result);
  if (result === "lost") { endOnline(); title(); onlinePanel(WHY.offline); return; }
  if (result !== "left") { fight.ending = { t: "end", result, mark }; online?.send(fight.ending); }
  if (result === "win" || result === "left") { onlineScore.mine++; chime(); } else if (result === "lose") onlineScore.theirs++;
  fight.outcome = result; showOnlineResult(fight);
}
function showOnlineResult(fight) {
  modal("result", onlineResult({ result: fight.outcome, name: fight.trainerName, id: fight.p.id, stage: fight.p.stage, score: [onlineScore.mine, onlineScore.theirs], state: onlineState }), act => {
    if (act === "again") { online?.send({ t: "again" }); if (onlineState !== "asked") { onlineState = "sent"; showOnlineResult(fight); } }
    else if (act === "leave") { endOnline(); title(); }
  });
}
// Signed in and back on the title screen: is there a duel, or an invitation, still open?
let lookedForDuel = false;
function onlineAtStart() {
  if (lookedForDuel || account.state !== "in" || panel || mode !== "title") return; lookedForDuel = true;
  const seat = keptSeat(sessionStorage); if (seat) { reach(null, seat); return; } if (keptInvite(sessionStorage) || wantOnline) onlinePanel();
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) online?.wake(); });
addEventListener("online", () => online?.wake()); addEventListener("pageshow", () => online?.wake());
// Every duel is written down for whoever checks the game (battle-log.js).
let battleLog=null;
function openLog(match,record){closeLog("left");if(!logsEnabled())return;battleLog=match.log=new BattleLog(match,{app:BUILD,beat:record?.story||"",trainer:record?.trainerName||"",screen:[width,height]});}
function closeLog(result){if(!battleLog)return;const log=battleLog;battleLog=null;if(log.duel.started)keep(log.close(result));sendLogs();}
addEventListener("pagehide",()=>{if(battleLog?.duel.started&&!battleLog.duel.over)keep(battleLog.close("closed"));battleLog=null;});
addEventListener("error",event=>battleLog?.flag("page-error",{message:String(event.message).slice(0,200),at:String(event.filename||"").split("/").pop()+":"+event.lineno}));
function startBattle(id, enemy, kind, record=null) {
  if(kind!=="practice"){
    const ready=save.team.filter(partner=>save.health[partner]>0);
    if(!ready.length){recover();return;}
    if(!ready.includes(id))id=save.active=ready[0];
    record=encounterOptions(save,kind,record);enemy=record?.id||enemy;if(record)record.gender||=rollGender(enemy);
    meetMonari(save,enemy);persist();
  }
  const setup=training?.config||practiceConfig;if(kind==="practice"&&!training)practiceMatch={player:id,enemy,settings:structuredClone(practiceConfig)};
  useMode("battle");
  duel = new Duel(
    id,
    enemy,
    kind,
    { hint, finish: finishBattle, burst: burstMovie, item: id => { takeItem(save, id); persist(); } },
    kind === "practice" ? [] : save.team,
    {partners:kind==="practice"?{}:save.partners,
      ...(kind==="practice"?{practice:setup,...(training?{loadouts:save.loadouts,known:save.known,abilities:save.abilities}:practiceChoice(id))}:{}),
      ...(kind!=="practice"?{health:save.health,loadouts:save.loadouts,known:save.known,abilities:save.abilities,anchors:save.anchors}:{}),
      ...(record?{enemy:partnerRecord(enemy,{},record),enemyTeam:record.team||[],...(record.skill?{skill:record.skill}:{}),teamwork:record.teamwork||0}:{})},
  );
  openLog(duel,record);
  duel.encounterRecord=record;
  // Charging Aura is being tried out by the people who make the game first (creator, Jan 2).
  duel.gathers=mayGather()&&kind!=="online"&&!training;
  if(training){const lesson=duel;lesson.coach=new Coach(lesson,app,()=>setTimeout(()=>{if(duel===lesson)endTraining(true);},700));}
  if(kind!=="practice"){const beat=record?.story&&beatOf(save);duel.scenery=beat?.mood||(save.map==="crown"?"crown":"")||({ridge:"ridge",fen:"fen",verge:"verge"})[homeOf(save.map)]||"";}
  if(record?.title)duel.e.title=record.title;if(record?.story)duel.storyBeat=record.story;
  const encounter = duel;
  encounter.bonder = kind === "practice" && id === "uvee" ? "erix" : save?.avatar || "amari";
  encounter.trainerName=record?.trainerName;
  encounter.enemyBonder = training ? "tamara" : record?.story&&!record.sprite ? null : record?.sprite|| (kind==="amari"?"amari":kind==="grunt"?"obelisk_grunt":kind==="trainer"?"sera":enemy==="uvee"?"erix":["wild","echo"].includes(kind)?null:"renzo");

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
// Nobody fights with a card in front of their face: a card that covers a head turns to
// glass, and almost disappears while somebody is attacking there.
function clearCards() {
  const cards = screen.querySelectorAll(".battle-head .fighter-status"); if (!cards.length) return;
  const at = canvas.getBoundingClientRect(), k = at.width / width || 1;
  // On a phone held sideways a giant's head is where its card is. Then the card stands up at
  // the edge: face and level on top, the health bar straight down beside the Bonder.
  for (const [card, a] of [[cards[0], duel.p], [cards[1], duel.e]]) if (card) {
    const key = [stageSkin(a.id, a.stage), width, height].join(); if (a.cardFor !== key && a.box && !a.act && !a.morph && !a.aloft && !(a.y > 0) && a.hurt <= 0) { a.cardFor = key; a.cardUp = width > height * 1.13 && height < 560 && a.box.top * k < 62; }
    if (card.classList.contains("stands") !== Boolean(a.cardUp)) card.classList.toggle("stands", Boolean(a.cardUp));
  }
  // The standing card is narrow: only a body that really reaches it counts, not the air beside its arms.
  const slim = (card, a) => card.classList.contains("stands") ? (a.box.right - a.box.left) * k * .30 : 0;
  for (const card of cards) {
    const r = card.getBoundingClientRect(), under = [duel.p, duel.e].filter(a => a.box && a.hp > 0 && at.top + a.box.top * k < r.bottom - 3 && at.left + a.box.right * k - slim(card, a) > r.left + 6 && at.left + a.box.left * k + slim(card, a) < r.right - 6);
    const state = !under.length ? "" : under.some(a => a.act && a.act.kind !== "defense") ? "act" : "rest";
    if ((card.dataset.behind || "") !== state) card.dataset.behind = state;
  }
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
    '<span class="fighter-elements" id="elements-' + side + '">' + elementBadges(asStage(monari, f.id, f.stage),true) + "</span>" +
    '</strong><div class="partner-levels">' + levelChip(f.level) +
    '</div><div class="hp"><i id="hp-' +
    side +
    '"></i></div><small id="health-' +
    side +
    '">HP</small>' +
    // What the other side has left and what it is about to have: your own two are in the dock.
    (side === "foe" ? '<div class="foe-meters"><div class="foe-meter foe-aura" id="foe-aura" role="img">' + icon(elIcon(f.id)) + '<i><b></b></i><em></em></div><div class="foe-meter foe-burst" id="foe-burst" role="img">' + icon("burst") + '<i><b></b></i><em></em></div></div>' : "") +
    '<div class="live-sync" id="rhythm-' + side + '">Sync</div><div class="live-marks" id="marks-' + side + '"></div></div></div>'
  );
}
// An admin can play the whole story without fighting: up to somebody, into the duel, and "Win".
const mayWinNow = () => isAdmin() && duel && duel.kind !== "online" && (duel.kind !== "practice" || Boolean(training));
function winNow() { if (!mayWinNow()) return; if (training) { endTraining(true); return; } if (duel.winNow()) { lastHud = ""; renderBattleHUD(); } }
function renderBattleHUD() {
  const m = monari[duel.p.id];
  screen.dataset.rosterRevision=String(duel.rosterRevision||0);
  screen.innerHTML =
    '<div class="battle-head training' + (duel.kind === "online" ? ' online' : '') + '">' +
    statusBar(duel.p, "YOUR PARTNER", "you") +
    '<div class="head-buttons">' + round("pause", "Pause duel", "pause") + (duel.kind === "practice" ? '<button class="moves-pill" data-do="practice-moves">' + icon("swords") + "Moves</button>" : duel.kind === "online" ? '<button class="moves-pill no-pill" disabled aria-hidden="true">–</button>' : '<button class="moves-pill bag-pill" data-do="duel-bag">' + icon("bag") + "Items</button>") + (mayWinNow() ? '<button class="moves-pill win-pill" data-do="win-now" aria-label="Win this duel right now. Only admins see this">' + icon("play") + "Win</button>" : "") + "</div>" +
    statusBar(
      duel.e,
      duel.kind === "online" ? duel.trainerName + (duel.foeSize > 1 ? " · " + Math.min(duel.foeSize, duel.faintedFoes + (duel.e.hp > 0 ? 1 : 0)) + "/" + duel.foeSize : "") : duel.trainerName ? duel.trainerName.toUpperCase()+" · "+(duel.defeatedEnemies.length+1)+"/"+duel.enemyTeamSize : duel.enemyBonder === "erix"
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
    '<button class="battle-circle guard" data-attack="guard">' + icon("shield") + '<strong>Guard</strong><small>100%</small></button>' +
    '<button class="battle-circle step" data-attack="step" aria-label="Aura Step">' + icon("step") + '<strong>Step</strong><small>Free</small></button></div>' +
    '<div class="dock-center"><div class="energy"><div class="aura-meter">' + icon(elIcon(m.id)) + '<span>AURA</span><i><b id="aura"></b></i><small id="aura-number">85 / 100</small></div>' +
    '<button class="soul-meter" data-attack="signature" aria-label="Soul Burst" aria-disabled="true">' + icon("burst") + '<span id="soul-label">SOUL</span><i><b id="sync"></b></i><small id="sync-number">38 / 100</small></button></div>' +
    '<div class="techs">' + duel.p.techniques.map((t, i) =>
      '<button class="attack-key technique" data-attack="tech' + i + '" aria-label="' + t.name + ', '+moveClassification(t).element+', '+moveClassification(t).category+', ' + MOVE_TYPES[moveType(m, t)].label + ', ' + t.cost + ' Aura"><span class="slot-number">' + (i + 1) + '</span>' + moveBadge(t) + '<strong' + (t.name.length > 16 ? ' class="long"' : '') + '>' + t.name + '</strong><span class="key-type">' + typeIcon(moveType(m, t)) + '<small data-cost="' + i + '">' + t.cost + ' Aura</small></span></button>'
    ).join("") + '</div></div>' +
    '<div class="relay-controls">' + (climbs(duel.p) || duel.gathers ? '<div class="stage-controls"><button class="battle-circle ascend" data-do="ascend" aria-label="Ascend to the next stage">' + icon("up") + icon("down") + '<strong>Ascend</strong><small>Ready</small></button><button class="stage-back" data-do="revert" aria-label="Step back a stage" hidden>' + icon("down") + '</button></div>' : '') +
    '<button class="orb-fire" data-attack="fire" hidden><span class="orb-row"></span><strong>Tap to fire!</strong><small></small><i><b></b></i></button>' +
    '<button class="battle-circle relay"' + (duel.bench.length ? '' : (climbs(duel.p) || duel.gathers ? ' style="display:none"' : ' style="visibility:hidden"')) + ' data-do="relay" aria-label="Relay: switch to ' + (duel.bench.length ? monari[duel.bench[0].id].name : 'another partner') + '" ' + (duel.bench.length ? '' : 'disabled') + '>' + (duel.bench.length ? '<img class="next-face" src="' + portrait(stageSkin(duel.bench[0].id, duel.bench[0].stage)) + '" alt="">' : icon("crest")) + '<strong>Relay</strong></button></div></div>';

}
// The tell says what is coming and what beats it, so timing can be learned.
function tellAdvice(d) {
  const foe = monari[d.e.id], type = d.tell.startsWith("tech") ? moveType(foe, d.e.techniques[Number(d.tell.slice(4))]) : slotType(foe, d.tell);
  return MOVE_TYPES[type].label + ({ rush: " · Counter, guard or step", long: " · Guard or step", ground: " · Step away", mid: " · Guard or step", stand: " · Don’t run in", guard: "", heal: " · Attack now" })[type];
}
// Fetch a Soul Burst movie while the meter is still filling.
function readyMovies() {
  if (duel.kind === "online" || !moviesEnabled() || calm.matches) return;
  for (const [f, bonder] of [[duel.p, duel.bonder], [duel.e, duel.enemyBonder]]) prepareBurst(f.id, bonder, stageSkin(f.id, f.stage));
}
// Bonuses a move or an ability has put on a fighter, short enough for the bar.
// Hold Ascend to charge Aura (gather.js). Players don't have it yet.
const mayGather = () => isAdmin() && !launchView();
var gatherHold = null;
function holdAscend(id) { dropAscend(); gatherHold = { id, went: false, timer: setTimeout(() => { if (gatherHold?.id === id && duel && mode === "battle" && !panel) { gatherHold.went = true; duel.gather(true); lastHud = ""; } }, GATHER.hold * 1000) }; }
// True when that press was a hold, so the tap that follows it does nothing.
function dropAscend() { const was = gatherHold; if (!was) return false; clearTimeout(was.timer); gatherHold = null; if (was.went) { duel?.gather(false); lastHud = ""; } return was.went; }
const wakesUp = f => f.stage >= f.topStage && (!f.awakened || f.awake) ? awakeningOf(f) : null, climbs = f => f.topStage > 1 || Boolean(awakeningOf(f));
// The seconds in the air are already said by conditionLabels.
const boostLabels = f => (f.boosts || []).filter(b => b.name !== "Flying").map(b => b.curse ? curseLabel(b) : b.name + (b.hits ? "" : " " + Math.ceil(b.left) + "s"));
// The sheets for the stages this fighter can step into, so a change never waits.
const warmFighter = f => Promise.all([...[...Array(f.topStage)].map((_, i) => awakeningFor(stageSkin(f.id, i + 1))?.skin).filter(Boolean).map(skin => warmStage(skin, f.techniques)), warmDuel(f.id, f.techniques), ...Array.from({ length: (f.trait?.curse ? wokenStage(f) : f.topStage) - 1 }, (_, i) => warmStage(stageSkin(f.id, i + 2), f.techniques))]);
function updateBattleHUD() {
  if(screen.dataset.rosterRevision!==String(duel.rosterRevision||0)){cancelInput();renderBattleHUD();lastHud="";readyMovies();}
  const d = duel,
    values = [
      d.p.hp,
      d.e.hp,
      Math.floor(d.aura), Math.floor(d.e.aura), Math.floor(d.e.burst), Math.ceil(d.p.lock * 10), Math.ceil(d.stepLock * 10), d.p.stepCount, Math.ceil(d.p.basicLock * 10), d.p.basicCount,
      Math.ceil(d.p.formTime), Math.ceil(d.e.formTime), Math.floor(d.sync), Math.floor(d.p.rhythm), Math.floor(d.e.rhythm),
      conditionLabels(d.p).join(),conditionLabels(d.e).join(),
      d.tell,
      d.labelLeft > 0 ? d.label : "",
      d.started,
      d.charging && d.charge >= 0.43,
      d.p.cooldowns.map(x => Math.ceil(x * 10)).join(","), d.p.quickShots || 0,
      Math.round(guardOf(d.p)), d.p.stage, d.e.stage, Math.ceil(d.p.stageLock), Math.ceil(d.p.exhausted), d.sky ? d.sky.type + Math.ceil(d.sky.left) : "", d.ground ? d.ground.type + Math.ceil(d.ground.left) : "", d.gifts?.p, d.gifts?.e, boostLabels(d.p).join(), boostLabels(d.e).join(),
      !!d.p.act, d.p.act?.move, d.queued?.input, d.p.act?.hover ? d.p.act.shotIndex + ":" + Math.ceil(d.p.act.hover.left * 5) : "", d.itemUsed, d.p.lock > 0, d.stepLock > 0, d.swapLock > 0, d.loading, d.over, d.kind === "online" ? onlineWord(d) : "",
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
      f.hp + "/" + f.max;
    const rhythm = document.getElementById("rhythm-" + side);
    const conditions=[...conditionLabels(f),...boostLabels(f),...(f.exhausted>0?["Exhausted"]:[]),...(d.gifts?.[side==="you"?"p":"e"]?["Gift ready"]:[]),...(side==="you"&&d.ground?[terrainName(d.ground.type)+" "+Math.ceil(d.ground.left)+"s"]:[]),...(side==="you"&&d.sky?[WEATHER[d.sky.type].name+" "+Math.ceil(d.sky.left)+"s"]:[])];
    if (f.formTime > 0) conditions.unshift("Astral Bloom " + Math.ceil(f.formTime) + "s");
    const marks = document.getElementById("marks-" + side); marks.textContent = conditions.join(", ");
    rhythm.textContent = "Sync " + Math.round(f.rhythm) + "%";
    marks.dataset.cursed = String(f.boosts?.some(b => b.curse) || false);
    rhythm.dataset.tier = f.rhythm >= 80 ? "high" : f.rhythm < 50 ? "low" : "steady";
  }
  const foeAura = document.getElementById("foe-aura"), foeBurst = document.getElementById("foe-burst"), left = Math.floor(d.e.aura), full = d.e.burst >= 100;
  foeAura.querySelector("b").style.width = Math.min(100, left / d.e.auraMax * 100) + "%"; foeAura.querySelector("em").textContent = left + "/" + d.e.auraMax;
  // Low means it can't pay for any of its moves: the opening to look for.
  foeAura.dataset.low = String(!d.e.techniques.some(t => costOf(d.e, t) <= left)); foeAura.setAttribute("aria-label", "Opponent’s Aura " + left + " of " + d.e.auraMax);
  foeBurst.querySelector("b").style.width = Math.min(100, d.e.burst) + "%"; foeBurst.querySelector("em").textContent = full ? "Burst ready" : ""; foeBurst.dataset.ready = String(full);
  foeBurst.setAttribute("aria-label", full ? "Opponent’s Soul Burst is ready" : "Opponent’s Soul Burst " + Math.floor(d.e.burst) + "%");
  document.getElementById("aura").style.width = d.aura / d.p.auraMax * 100 + "%";
  document.getElementById("aura-number").textContent = Math.floor(d.aura) + " / " + d.p.auraMax;
  document.getElementById("sync").style.width = d.sync + "%";
  document.getElementById("sync-number").textContent =
    d.sync >= 100 ? "READY" : Math.floor(d.sync) + " / 100";
  screen
    .querySelector('[data-attack="signature"]')
    .classList.toggle("charged", d.sync >= 100);
  const busy = d.loading || !!d.over || !!d.p.act || !!d.p.gather || d.p.lock > 0 || helpless(d.p);
  // Attacks flow into each other (flow.js), so a move under way only closes the buttons
  // when nothing can come out of it.
  const locked = caged(d.p), held = d.loading || !!d.over || helpless(d.p) || Boolean(d.p.act && (d.p.act.hover || d.p.act.move === "signature"));
  for (const move of ["strike", "guard", "step"]) {
    const el = screen.querySelector('[data-attack="' + move + '"]');
    const near = move === "strike" && d.shadowNear?.();
    if (move === "strike" && el.classList.contains("swat") !== Boolean(near)) { el.classList.toggle("swat", near); el.querySelector("strong").textContent = near ? "Swat!" : "Basic"; }
    const unavailable = held || (locked && move !== "guard") || (move === "strike" && d.p.basicLock > 0 && !near) || (move === "guard" && !canGuard(d.p)) ||
      (move === "step" && (d.stepLock > COMBAT.stepLand || d.aura < COMBAT.stepCost));
    // aria-disabled retains pointer capture when a held guard starts.
    el.setAttribute("aria-disabled", String(unavailable));
    el.querySelector("small").textContent = move === "strike"
      ? d.p.basicLock > 0 ? d.p.basicLock.toFixed(1) + "s" : d.charging ? "Charge" : (basicLimit(d.p.id) - d.p.basicCount) + "/" + basicLimit(d.p.id)
      : move === "step" ? d.stepLock > COMBAT.stepLand ? d.stepLock.toFixed(1) + "s" : COMBAT.stepLimit - (d.p.stepCount % COMBAT.stepLimit) + "/" + COMBAT.stepLimit : Math.round(guardOf(d.p)) + "%";
  }
  const wall = screen.querySelector('[data-attack="guard"]'), strength = Math.round(guardOf(d.p)); wall.style.setProperty("--left", strength + "%"); wall.dataset.low = String(strength < GUARD.hint);
  const burst = screen.querySelector('[data-attack="signature"]');
  burst.setAttribute("aria-disabled", String(held || locked || d.sync < 100));
  document.getElementById("soul-label").textContent = d.sync >= 100 ? "SOUL BURST" : "SOUL";
  const air = d.p.act?.hover, orbs = screen.querySelector(".orb-fire"); orbs.hidden = !air || Boolean(d.over) || !beamsLeft(d.p.act); screen.classList.toggle("is-firing", !orbs.hidden);
  if (air) {
    const n = beamsLeft(d.p.act), row = orbs.querySelector(".orb-row"); if (row.childElementCount !== d.p.act.shots.length) row.innerHTML = d.p.act.shots.map(() => "<u></u>").join("");
    [...row.children].forEach((el, i) => el.classList.toggle("gone", i < d.p.act.shotIndex)); orbs.querySelector("strong").textContent = n ? "Tap to fire!" : "Coming down";
    orbs.querySelector("small").textContent = n ? n + (n === 1 ? " beam" : " beams") + " · " + Math.ceil(air.left) + "s" : ""; orbs.querySelector("b").style.width = air.left / air.time * 100 + "%";
  }
  d.p.techniques.forEach((t, i) => {
    const el = screen.querySelector('[data-attack="tech' + i + '"]');
    const left = d.p.cooldowns[i];
    el.classList.toggle("is-next", d.queued?.input === "tech" + i); if (t.quick) { const n = left > 1 ? 0 : COMBAT.quick.shots - (d.p.quickShots || 0); el.dataset.shots = n + "/" + COMBAT.quick.shots; }
    el.disabled = held || left > 0 || d.aura < costOf(d.p, t) || d.p.level < t.level || needsStage(d.p, t) || Boolean(t.revive && !d.canRevive(d.p));
    el.querySelector("small").textContent = d.p.level < t.level ? "Lv. " + t.level : needsStage(d.p, t) ? "Stage " + t.needs : left > 0 ? left.toFixed(1) + "s" : costOf(d.p, t) ? t.cost + " Aura" : "Free";
  });
  const pocket = screen.querySelector('[data-do="duel-bag"]');
  if (pocket) { pocket.disabled = busy || Boolean(d.itemUsed); pocket.lastChild.textContent = d.itemUsed ? "Used" : "Items"; }
  const up = screen.querySelector('[data-do="ascend"]');
  if (up) {
    // An awakening takes the button over when there is nothing left to climb, until it has been used.
    const wake = wakesUp(d.p), sleepy = wake && whyNotAwaken(d.p);
    const why = whyNotAscend(d.p), above = stepsAbove(d.p), next = Math.min(d.p.stage + 1, d.p.topStage), back = screen.querySelector('[data-do="revert"]');
    const top = d.p.stage >= d.p.topStage, wait = Math.ceil(Math.max(d.p.stageLock, d.p.exhausted));
    up.disabled = busy || (top ? d.p.stageLock > 0 : Boolean(why)); up.classList.toggle("ready", !top && !why && !busy); up.classList.toggle("holding", above > 0); up.classList.toggle("down", top);
    up.querySelector("strong").textContent = top ? (isForm(d.p.id, d.p.stage) ? formName(d.p.id, d.p.stage - 1) || "Shift back" : "Step back") : isForm(d.p.id, next) ? formName(d.p.id, next) : stageName(monari, d.p.id, next);
    up.querySelector("small").textContent = d.p.exhausted > 0 ? "Tired " + wait + "s" : wait > 0 && d.p.stageLock > 0 ? wait + "s" : top ? (above ? "Holding" : isForm(d.p.id, d.p.stage) ? "Form Shift" : stageLabel(d.p.id, d.p.stage)) : isForm(d.p.id, next) ? "Form Shift" : d.p.rhythm < ASCENSION.minSync ? "Low Sync" : "Ready";
    up.setAttribute("aria-label", top ? "Step back to a lower stage" : (isForm(d.p.id, next) ? "Shift to " + formName(d.p.id, next) : "Ascend to " + stageName(monari, d.p.id, next)));
    back.hidden = d.p.stage <= 1 || top && !wake; back.disabled = busy || d.p.stageLock > 0;
    up.classList.toggle("wake", Boolean(wake));
    if (wake) { const on = d.p.awake; up.disabled = busy || Boolean(sleepy); up.classList.toggle("ready", !sleepy && !busy); up.classList.toggle("holding", Boolean(on)); up.classList.remove("down"); up.querySelector("strong").textContent = wake.name; up.querySelector("small").textContent = on ? (on.rocks ? on.rocks + " rocks" : Math.ceil(on.left) + "s") : sleepy || "Now!"; up.setAttribute("aria-label", wake.name + ". " + wake.summary); }
    // The same button charges Aura when it is held, so it is never switched off, only dimmed.
    if (d.gathers) {
      const g = d.p.gather, off = up.disabled, can = !whyNotGather(d.p), name = up.querySelector("strong"), sub = up.querySelector("small"); up.disabled = false; up.classList.toggle("off", off && !g && (busy || !can)); up.classList.toggle("gathering", Boolean(g)); if (g) up.classList.remove("ready");
      if (g) { name.textContent = "Charging"; sub.textContent = Math.round(d.aura / d.p.auraMax * 100) + "%"; } else if (!climbs(d.p)) { name.textContent = "Charge"; up.classList.remove("down"); sub.textContent = can ? "Hold" : d.p.gatherRest > 0 ? Math.ceil(d.p.gatherRest) + "s" : "Aura"; up.setAttribute("aria-label", "Hold to charge Aura"); } else if (can && d.aura < d.p.auraMax * .4) sub.textContent = "Hold: Aura";
    }
    // One long word has to fit the round button: “Umbrevane”.
    up.classList.toggle("wordy", up.querySelector("strong").textContent.split(" ").some(w => w.length > 8));
  }
  for (const [side, f] of [["you", d.p], ["foe", d.e]]) {
    const face = portrait(stageSkin(f.id, f.stage)), image = document.getElementById("face-" + side);
    if (image.getAttribute("src") !== face) { image.src = face; document.getElementById("name-" + side).textContent = f.title || stageName(monari, f.id, f.stage); document.getElementById("elements-" + side).innerHTML = elementBadges(asStage(monari, f.id, f.stage), true); }
  }
  screen.querySelector('[data-do="relay"]').disabled = busy || !d.bench.length || d.swapLock > 0;
  const c = document.getElementById("callout");
  c.className = d.tell ? "warning" : d.labelLeft > 0 && d.label.startsWith("“") ? "said" : "";
  c.textContent = d.loading
    ? "Entering the arena…"
    : d.kind === "online" && onlineWord(d) ? onlineWord(d)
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
// What everyone earned, a level reached, and a move that just woke up in its slot.
const rewardRows=rewards=>rewards.length?'<div class="rewards">'+rewards.map(r=>'<div><img src="'+portrait(r.id)+'" alt=""><strong>'+monari[r.id].name+'</strong><span class="chips">'+(r.xp?chip("exp","+"+r.xp,r.xp+" experience"):"")+(r.bondXP?chip("bond","+"+r.bondXP,r.bondXP+" bond"):"")+(r.leveled?chip("level","Level up! "+r.record.level):"")+'</span>'+(r.ready||[]).map(m=>'<em>'+glyph("check")+m.name+' is ready in slot '+m.slot+'</em>').join("")+'</div>').join("")+'</div>':"";
const gotRow=got=>Object.keys(got).length?'<div class="got-row">'+Object.entries(got).map(([id,n])=>'<span><i>'+itemSVG(id)+'</i>'+itemName(id,n)+'</span>').join("")+'<small>Added to your bag</small></div>':"";
function finishBattle(outcome){
  if(training){endTraining(false);return;}
  closeLog(outcome);
  const finished=duel,{kind,p,e}=finished,won=outcome==="win";
  if(won)chime();
  const ledBefore=save?.active,rewards=kind==="practice"?[]:applyBattleResult(save,finished,outcome);
  const found=won&&kind!=="practice"?giveItems(save,spoils(finished.storyBeat?"story":kind,save.wins)):{};
  const chapter=finished.storyBeat;if(chapter){const story=storyOf(save);if(won){story.step=WON;}else if(kind==="renzo")healTeam(save);else toCheckpoint();}else if(!won&&kind==="renzo")healTeam(save);persist();
  const boss=won&&finished.encounterRecord?.trainerId;if(BOSSES[boss]&&bonderWins(save,boss)===1)greeting=()=>tell(BOSSES[boss].beaten,resumeStory,BOSSES[boss].stand);
  const wild=kind==="wild",unowned=wild&&!save.collection.includes(e.id);
  const resting=kind!=="practice"&&save.active!==ledBefore?" "+monari[ledBefore].name+" has fainted, so "+monari[save.active].name+" leads and walks with you now.":"";
  const copy=(kind==="practice"?"Practice duels don’t change your team or your saved game, so try anything you like.":chapter?won?"Your team pulled through.":kind==="renzo"?"Your team is healed and ready to try again. You could change your moves first.":"Your whole team fainted. You’ll wake up "+(save.map==="town"?"with Dr. Ellis":"at the camp in "+REGIONS[save.map].name)+", and everyone will be healed.":!won?kind==="renzo"?"Renzo heals your team right away, like he promised. Ready to try again?":wipedOut()?"Your whole team fainted. Dr. Ellis is taking you back to heal everyone.":"Your team needs a rest. Heal them at a camp with a green light, or with Dr. Ellis.":wild?unowned?monari[e.id].name+" calms down and looks at you. Do you want to ask it to be your partner?":"You already have one of these on your team, so you let it go home.":kind==="renzo"?"Renzo says you’re ready! You can now travel to other places from the Map.":kind==="grunt"?"The cages open, and the Soul Sprites fly back into the forest.":kind==="amari"||kind==="erix"?"You won! They’ll be stronger the next time you duel.":"Good duel! You can heal your team at any camp.")+resting;
  modal("result",'<div class="result-say"><div class="result-art"><img src="'+portrait(wild?e.id:p.id)+'" alt=""></div><h2>'+(outcome==="practice"?"Practice over":!won?"You lost this one":wild?unowned?"It wants to be friends":"You won!":"You won!")+'</h2><p>'+copy+'</p></div>'+rewardRows(rewards)+gotRow(found)+'<div class="result-actions">'+(won&&unowned?button("bond","Ask it to join you","gold","crest"):"")+(kind==="practice"?button("next","Next opponent","gold","swords")+button("again","Fight again")+button("pick","Pick another fighter")+button("return","Title screen"):button("return",won&&unowned?"Let it go":"Continue",won&&unowned?"secondary":"gold","compass")+(!won&&!chapter&&kind!=="renzo"&&!wipedOut()?button("recover","Go back to Dr. Ellis"):""))+'</div>',act=>{
    if(kind==="practice"){if(act==="again"){closePanel();practiceConfig=structuredClone(practiceMatch.settings);startBattle(practiceMatch.player,practiceMatch.enemy,"practice");}else if(act==="next"){practiceConfig=structuredClone(practiceMatch.settings);practiceSetup(practiceMatch.player,otherThan(practiceMatch.player));}else{title();if(act==="pick")pick("practice");}return;}
    if(act==="bond"&&won&&wild){joinPartner(save,e.id,e.level,e.gender);persist();chime();}
    if(finished.skipped){beginField();return;}
    growthMoments(rewards,()=>act==="recover"?recover():beginField());
  });
}
function pause() {
  if (panel) return;
  if(duel?.kind==="online"){onlinePause();return;}
  if(mode==="field"){startMenu();return;}
  const inField = mode === "field";
  modal(
    "pause",
    '<div class="sheet-head"><div><div class="kicker">Monarium · Soul Duel</div><h2>Paused</h2></div>' +
      '</div><div class="menu-stack">' +
      button("resume", "Resume", "gold", "play") +
      (!inField && mayWinNow() ? button("win-now", "Win this duel now (admin)", "secondary", "swords") : "") +
      (training?button("finish-practice","Leave the lesson"):duel?.kind==="practice"?button("practice-moves","Change moves or ability","secondary","swords")+button("practice-settings","Practice settings")+button("finish-practice","Finish practice"):"") +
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
      if (act === "win-now") { closePanel(); winNow(); return; }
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
    else if (onNav?.turn && (act === "nav-prev" || act === "nav-next")) onNav.turn(act === "nav-next" ? 1 : -1);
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
  if (act === "account") { accountPanel(); return; }
  if (act === "online") { onlinePanel(); return; }
  if (act === "load-game" || act === "new-game") { slotScreen(act === "new-game"); return; }
  if (act === "start") {
    if (save) beginField();
    else beginAssignment();
    return;
  }
  if (act === "ascend" && duel?.gathers && (performance.now() - heldAscend < 400 || duel.p.gather)) return;
  if (act === "ascend" && duel?.gathers && !climbs(duel.p)) { hint("Hold the button to charge your Aura"); return; }
  if (act === "ascend" && duel && wakesUp(duel.p)) { if (duel.awaken()) lastHud = ""; else hint(duel.p.act ? "Finish the current action first" : whyNotAwaken(duel.p)); return; }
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
  else if (act === "codex") codex();
  else if (act === "pause") pause();
  else if (act === "practice-moves" && duel?.kind === "practice" && !duel.over) practiceMoves(duel.p.id);
  else if (act === "win-now") winNow();
  else if (act === "team") team();
  else if (act === "bag") bag();
  else if (act === "duel-bag" && duel && !duel.over && !duel.loading) duelBag();
  else if (act === "map") worldMap();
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
  const climb = duel?.gathers && mode === "battle" && e.target.closest('[data-do="ascend"]'); if (climb) { unlockAudio(); climb.setPointerCapture(e.pointerId); holdAscend(e.pointerId); return; }
  const el = e.target.closest("[data-joystick],[data-attack],[data-run]");
  // Anywhere on the arena fires the next orb while he floats.
  if (!el) { if (mode === "battle" && duel?.p.act?.hover && !e.target.closest("[data-do]")) duel.move("fire"); return; }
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
    const accepted = duel.move(el.dataset.attack) || duel.queued?.input === "guard";
    if (el.dataset.attack === "guard") { duel.holdGuard(true); if (accepted) duel.guardHeld = true; }
  }
});
screen.addEventListener("pointermove", (e) => {
  if (panel || !stick.move(e.pointerId, e.clientX, e.clientY)) return;
  e.preventDefault();
  paintStick();
});
let heldAscend = 0;
function lift(e, cancel = false) {
  if (gatherHold?.id === e.pointerId && dropAscend()) heldAscend = performance.now();
  const el = e.target.closest("[data-joystick],[data-attack],[data-run]");
  runPointers.delete(e.pointerId);
  el?.classList.remove("held");
  if (el?.dataset.attack === "guard") duel?.holdGuard(false);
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
      if (["avatar", "pick", "team", "pause", "journal", "encounter", "menu", "partner", "moves", "codex", "bag", "map", "records", "settings"].includes(panel)) {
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
    if (k === "c" && duel.gathers) { e.preventDefault(); if (!e.repeat) duel.gather(true); return; }
    if (k === "p") { e.preventDefault(); duel.revert(); return; }
    if (!move) return;
    e.preventDefault();
    unlockAudio();
    if (move === "strike") duel.beginCharge();
    else {
      const accepted = duel.move(move) || duel.queued?.input === "guard";
      if (move === "guard") { duel.holdGuard(true); if (accepted) duel.guardHeld = true; }
    }
  }
});
window.addEventListener("keyup", (e) => {
  const k = e.key.toLowerCase();
  if (k === "shift") keys.delete("Shift");
  if (k === "b") keys.delete("b");
  if (k === "l") duel?.holdGuard(false);
  if (k === "c") duel?.gather(false);
  keys.delete(keyboard[e.key] || keyboard[k]);
  if (mode === "battle" && !panel && (k === "j" || k === " ")) duel.release();
});
window.addEventListener("blur", () => {
  cancelInput();
  if (mode === "battle" && duel?.kind !== "online" && !panel && !movie && !duel?.over) pause();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    persist();
    cancelInput();
    if (mode === "battle" && duel?.kind !== "online" && !panel && !movie && !duel?.over) pause();
  }
});
window.addEventListener("pagehide", persist);
keepStill();
window.addEventListener("contextmenu", (e) => {
  if (e.target.closest("#app")) e.preventDefault();
});
let sideways = null;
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
  // Turned over in the middle of a duel: the buttons are made again, so none of them keeps its old size.
  const way = width > height; if (way !== sideways) { sideways = way; if (mode === "battle" && duel && !movie && screen.querySelector(".battle-deck")) { renderBattleHUD(); lastHud = ""; } }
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
document.addEventListener("visibilitychange", () => { if (!document.hidden) { settleSoon(); setTimeout(freshen, 600); } });
setInterval(() => { if (!document.hidden) freshen(); }, 90000);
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
  // One thing owns the picture at a time (what-shows.js); a movie always wins.
  const shows = whatShows({ movie, mode, field, duel });
  if (shows !== "battle") setHaze(0);
  if (shows === "movie") {
    movie.update(elapsed);
    if (movie) movie.draw(ctx, width, height);
  } else if (shows === "field") {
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
      const area = near?.startsWith("meet:")?monari[near.slice(5)].name:near==="secret"?(isOpen(save,save.map)?"→ "+REGIONS[SECRETS[save.map].to].name:"An old arch"):Object.hasOwn(REGIONS,near)?"→ "+region(near).name:Object.hasOwn(BONDERS,near)?BONDERS[near].name:region(save.map).name;
      if (where && where.textContent !== area) where.textContent = area;
      const btn = screen.querySelector(".action-circle span");
      if (btn)
        btn.textContent = near==="story"?(storyOf(save).step===DOING?"Touch":"Talk"):(["arena","amari","erix","sera","grunt"].includes(near)||Object.hasOwn(BONDERS,near))?"Talk":Object.hasOwn(REGIONS,near)?"Travel":near==="scout"?"Scout":near==="rest"?"Heal":near==="camp"?"Talk":near==="secret"?"Look":"Interact";
    }
    else if (panel === "talk") field.linger(elapsed);
    else field.idle(elapsed);
    if (field.ready) { field.draw(ctx, width, height); if (++fieldFrames % 4 === 0) field.warm(width, height); if (fieldFrames % 3 === 1) { const mini = screen.querySelector(".hud-map canvas"); if (mini) field.drawMini(mini); } keepPace(t); }
  } else if (shows === "battle") {
    for (let i = 0; i < steps && (!panel || duel.kind === "online") && !movie; i++) { duel.update(dt); duel?.coach?.tick(dt); if (!duel) break; }
    drawBattle();
    updateBattleHUD();
    neverStranded(elapsed);
  }
}
resize();
title();
// Loaded again for a new version in the middle of a walk: straight back to where they were.
if (goesOn() && save?.starter) beginField();
if (accountsOn) startAccount(accountHooks);
requestAnimationFrame(tick);
