import { learnsetFor } from "../src/data/codex/sharedBattleCatalog.ts";
import { partnerRecord, migratePartners, awardExperience, syncTier, levelXPNeeded, bondXPNeeded } from "./progression.js";
import { bindAmariPartner } from "./bonder-partner.js";
import "./style.css";
import {
  ids,
  starterIds,
  monari,
  objectives,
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
} from "./media.js";
import { LANDMARKS, prepareArena, prepareWorld } from "./world-art.js";
import { Field, savedPosition } from "./field.js";
import { COMBAT, moveProfile, basicLimit } from "./combat-rules.js";
import { Duel } from "./duel.js";
import { Thumbstick } from "./joystick.js";

const stick = new Thumbstick();

const canvas = document.querySelector("#scene"),
  ctx = canvas.getContext("2d");
const screen = document.querySelector("#screen"),
  overlay = document.querySelector("#overlay"),
  app = document.querySelector("#app"),
  notice = document.querySelector("#notice");
const key = "monarium:first-rift:2",
  keys = new Set(),
  runPointers = new Set();
const paths = {
  crest: '<path d="m12 1 9 11-9 11L3 12Z M12 6l5 6-5 6-5-6Z"/>',
  play: '<path d="m8 5 11 7-11 7z" fill="currentColor" stroke-width="0"/>',
  book: '<path d="M3 4c4-1 7 0 9 2 2-2 5-3 9-2v14c-4-1-6 0-9 2-3-2-5-3-9-2z M12 6v14"/>',
  swords:
    '<path d="M3 3l4 1 11 12-2 2L4 7z M15 19l4-4 M17 17l4 4 M21 3l-4 1-4 5 M9 13l-3 3 2 2 3-3 M4 15l5 5 M7 17l-4 4"/>',
  sound: '<path d="M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14"/>',
  mute: '<path d="M3 9h4l5-4v14l-5-4H3z M16 9l6 6 M22 9l-6 6"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m16 8-3 5-5 3 3-5z"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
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
  check: '<path d="m4 12 5 5L20 6"/>',
};
const icon = (n) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  (paths[n] || "") +
  "</svg>";
const elIcon = (id) =>
  ({ flarepaw: "fire", droplet: "water", sproutodon: "leaf", umbrelette: "burst", miko: "burst", voltkit: "bolt", pangnor: "shield", pufflet: "step", uvee: "burst" })[id];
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
const single = (id) => ids.includes(id);
function read(k) {
  try {
    return JSON.parse(localStorage.getItem(k));
  } catch {
    return null;
  }
}
function fresh() {
  return {
    version: 2,
    worldRevision: 2,
    avatar: "amari",
    bonderRevision: 3,
    stage: 0,
    starter: null,
    active: null,
    team: [],
    partners: {},
    ...LANDMARKS.spawn,
    wins: 0, erixWins: 0,
  };
}
function load() {
  const s = read(key);
  if (!s || s.version !== 2) return null;
  const base = fresh();
  const team = Array.isArray(s.team) ? [...new Set(s.team.filter(single))] : [];
  const starter = single(s.starter) ? s.starter : null;
  if (starter && !team.includes(starter)) team.unshift(starter);
  return bindAmariPartner({
    ...base,
    avatar: s.bonderRevision === 3 && s.avatar === "player" ? "player" : "amari",
    stage: starter ? Math.max(1, Math.min(3, Number(s.stage) | 0)) : 0,
    starter,
    active: team.includes(s.active) ? s.active : starter,
    team,
    partners: migratePartners(team, starter, s.partners),
    ...savedPosition(s),
    wins: Math.max(0, Number(s.wins) | 0),
    erixWins: Math.max(0, Math.min(20, Number(s.erixWins) | 0)),
  });
}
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
  noticeTimer;
const oldChoice =
  read("monarium_story_save")?.starter ||
  read("monarium_overworld_save")?.starterMonariId;
const hint = (msg) => {
  notice.textContent = msg;
  notice.classList.add("show");
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => notice.classList.remove("show"), 2100);
};
function persist() {
  if (save)
    try {
      localStorage.setItem(key, JSON.stringify(save));
    } catch {}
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
function closePanel() {
  panel = "";
  onModal = null;
  overlay.replaceChildren();
  overlay.className = "";
  cancelInput();
}
function modal(name, html, callback) {
  cancelInput();
  panel = name;
  onModal = callback;
  overlay.className = "open " + name;
  overlay.innerHTML =
    '<section class="sheet" role="dialog" aria-modal="true" aria-label="' +
    ({
      pick: "Choose a Monari",
      guide: "Field guide",
      avatar: "Choose your Bonder",
      pause: "Pause menu",
      result: "Duel result",
      dialog: "Story dialogue",
      team: "Bonded team",
    }[name] || "Monarium") +
    '">' +
    html +
    "</section>";
  overlay.querySelector("button")?.focus({ preventScroll: true });
}
function useMode(next) {
  mode = next;
  delete app.dataset.loading;
  app.dataset.mode = next;
  lastHud = "";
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
    '<main class="cover-menu"><div class="chapter"><i></i> CHAPTER I <i></i></div><h1>Monarium</h1><div class="subtitle"><i></i> SOUL DUEL <i></i></div>' +
    '<h2>The First Rift</h2><div class="cover-actions">' +
    button("start", save ? "Continue game" : "Start game", "gold", "play") +
    '<div class="sub-actions">' +
    button("practice", "Practice duel", "ghost", "swords") +
    button("guide", "Field guide", "ghost", "book") +
    button("erix-test", "Challenge Erix", "ghost", "crest") +
    "</div></div></main>" +
    '<footer class="cover-foot"><span><b>◆</b> CHAMBERS AI STUDIO ORIGINAL</span><span>VERSION 2.1</span></footer>';
}
function chooseAvatar(changing = false) {
  const choices = [
    ["amari", "Amari"],
    ["player", "Field Bonder"],
  ];
  modal(
    "avatar",
    '<div class="sheet-head"><div><div class="kicker">The First Rift</div><h2>Choose your Bonder</h2></div>' +
      round("close", "Back", "close") +
      '</div><div class="avatars">' +
      choices
        .map(
          ([id, name]) =>
            '<button data-do="avatar-' +
            id +
            '"><img src="' +
            avatar(id) +
            '" alt=""><strong>' +
            name +
            "</strong></button>",
        )
        .join("") +
      '</div><p class="progression-help">Amari begins with Umbrelette. Field Bonders choose Flarepaw, Droplet, or Sproutodon.</p>' +
      (!changing && single(oldChoice)
        ? button(
            "legacy",
            "Bring my " + monari[oldChoice].name + " from Classic",
            "secondary",
            "paw",
          )
        : ""),
    (act) => {
      if (act === "close") return closePanel();
      if (!act.startsWith("avatar-") && act !== "legacy") return;
      if (changing) {
        save.avatar = act === "avatar-player" ? "player" : "amari";
        save.bonderRevision = 3;
        bindAmariPartner(save);
        persist();
        beginField();
        return;
      }
      save = fresh();
      save.avatar = act === "avatar-player" ? "player" : "amari";
      if (act === "legacy") {
        save.avatar = "player";
        save.starter = save.active = oldChoice;
        save.team = [oldChoice];
        save.partners = migratePartners(save.team, oldChoice);
        save.stage = 1;
      }
      bindAmariPartner(save);
      persist();
      beginField();
      story(
        "warren_ellis",
        "Dr. Warren Ellis",
        save.stage
          ? "Your partner remembers you. A Soul Sprite is calling from the old shrine."
          : "Quiet. See those three in the plaza? Hold out your hand. Let one of them come to you.",
        () => {
          if (!save.stage) pick("bond");
        },
      );
    },
  );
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
      "</div>",
    (act) => {
      if (act === "next") {
        closePanel();
        done?.();
      }
    },
  );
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
      round("close", "Back", "close") +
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
            '" alt=""><div><span class="element">' +
            icon(elIcon(id)) +
            m.elementLabel +
            "</span><strong>" +
            m.name +
            "</strong><small>" +
            m.className +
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
        startBattle(id, pickerKind === "erix-test" ? "uvee" : rivalPick(id), "practice");
        return;
      }
      save.active = save.starter = id;
      save.team = [id];
      save.partners = migratePartners(save.team, id);
      save.stage = 1;
      persist();
      closePanel();
      renderFieldHUD();
      story(
        "warren_ellis",
        "Dr. Warren Ellis",
        monari[id].name +
          " chose you. That light beyond the bridge is a frightened Soul Sprite. Follow it to the shrine.",
        null,
        "Explore",
      );
    },
  );
}
function guide() {
  const id = ids[guideIndex],
    m = monari[id];
  modal(
    "guide",
    '<div class="sheet-head"><div><div class="kicker">Monari collection</div><h2>Field guide</h2></div>' +
      round("close", "Close field guide", "close") +
      '</div><div class="specimen" style="--element:' +
      m.color +
      '"><img src="' +
      portrait(id) +
      '" alt="' +
      m.name +
      '"><div><span class="element">' +
      icon(elIcon(id)) +
      m.elementLabel +
      "</span><h3>" +
      m.name +
      "</h3><p>" +
      m.notes +
      '</p><p><b>' + m.ability.name + '</b> · ' + m.ability.description + '</p></div></div><dl class="species-stats" aria-label="Species stats at level 7">' +
      [["HP", "hp"], ["Attack", "attack"], ["Defense", "defense"], ["Sp. Attack", "specialAttack"], ["Sp. Defense", "specialDefense"], ["Speed", "speed"]]
        .map(([label, key]) => '<div><dt>' + label + '</dt><dd>' + m.stats[key] + '</dd></div>').join("") +
      '</dl><p class="progression-help">Species baseline at level 7. Attack and Sp. Attack scale physical and special damage against the matching defense. Speed affects approach movement, startup, cooldowns and recovery.</p><div class="move-list">' +
      [["Basic", m.moves[0]], ...m.techniques.map(t => { const p = moveProfile(id, t.clip, t); return [t.element + " · " + t.cost + " Aura · " + p.weight + " / " + p.range + (p.armor ? " · Timed armor" : ""), t.name]; }), ["Soul Burst", m.moves[3]]]
        .map(([label, name]) => "<div><small>" + label + "</small><b>" + name + "</b></div>")
        .join("") +
      '</div><p class="progression-help">Level grows strength. Bond (1–10) grows trust. Live Sync improves strength and critical chances; hits, guards and dodges restore it. The Soul meter below charges your Burst separately.</p><details class="learnset"><summary>Compatible move pool</summary><p>' + [...m.techniques, ...learnsetFor(m.profile)].filter((t, i, all) => all.findIndex(other => other.name === t.name) === i).sort((a, b) => a.level - b.level).map(t => 'Lv. ' + t.level + ' · ' + t.name).join('<br>') + '</p><small>The four battle techniques above are equipped in this chapter. Later moves are Codex learnset plans.</small></details><details class="learnset"><summary>Battle rules &amp; elements</summary><p>Basic attacks cost no Aura. Fast fighters can chain four; sturdy fighters three, then basics recover briefly. Pause for 0.9 seconds to reset the chain. Each attack must finish before another starts. Techniques have individual cooldowns and can follow a finished move immediately, with enough Aura. Hold Basic for a charged strike. Hits require contact; attacks can miss a moving target.</p><p>Guard costs 8 Aura plus 14 per second, lasts up to 2 seconds plus its release, and can break. A guard timed in the first 0.16 seconds takes less chip damage. Aura Step costs no Aura and has its own cooldown: evade during its middle, not its startup or landing. Both sides follow the same rules.</p><p>Close attacks approach using Speed. Mid-range Vine Lash stays planted and can miss distant targets. Long projectiles have limited travel. Light hits can interrupt wind-up; simultaneous contacts trade. A gold glow marks a move’s active armor window: light hits still deal damage but cannot stop it. Heavy hits can break armor. Startup and recovery remain vulnerable.</p><p>Fire beats Flora. Flora beats Water. Water beats Fire. Super-effective moves deal 1.75× damage; resisted moves deal 0.75×. Dual-type defenses average the two matchups. Each move uses its listed element.</p></details><div class="page-nav">' +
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
  );
}
function beginField() {
  duel = null;
  useMode("field");
  field = new Field(save, {
    save: persist,
    wild: () => rivalPick(rivalPick(save.starter)),
    interact,
  });
  const scene = field;
  app.dataset.loading = "Entering the field…";
  renderFieldHUD();
  const partners = save.active ? [save.active] : ids;
  Promise.all([
    prepareWorld(),
    warmWalker(save.avatar),
    ...partners.map(warmCreature),
  ]).then(() => {
    if (mode === "field" && field === scene) delete app.dataset.loading;
  });
}
function renderFieldHUD() {
  cancelInput();
  const o = objectives[save.stage];
  screen.innerHTML =
    '<header class="field-head"><div class="location">' +
    '<img class="field-avatar" src="' +
    avatar(save.avatar) +
    '" alt=""><div><small>' +
    (save.avatar === "amari" ? "Amari" : "Field Bonder") +
    "</small><strong>" +
    o[0] +
    "</strong></div></div><div>" +
    soundButton() +
    round("pause", "Pause game", "pause") +
    "</div></header>" +
    '<button class="objective" data-do="follow" aria-label="Follow trail to ' +
    o[0] +
    '"><i>◆</i><span>' +
    o[1] +
    "</span>" +
    icon("chevron") +
    "</button>" +
    '<div class="field-controls"><div class="joystick" data-joystick role="group" tabindex="0" aria-label="Movement joystick. Drag to walk; release to stop. Keyboard: arrows or WASD.">' +
    '<span class="joystick-ring" aria-hidden="true"></span><span class="joystick-thumb" aria-hidden="true"><i></i></span></div><div class="field-actions">' +
    (save.active
      ? '<button class="team-chip" data-do="team"><img src="' +
        portrait(save.active) +
        '" alt="">' +
        monari[save.active].name +
        "</button>"
      : "") +
    '<div class="field-action-row"><button type="button" class="run-circle" data-run aria-label="Hold to run" aria-pressed="false" title="Hold Run, Shift or B">' +
    icon("step") + '<strong>Run</strong><small>HOLD</small></button>' +
    button("interact", "Interact", "action-circle", "crest") + '</div>' +
    "</div></div>";
}
function interact(location) {
  if (!location) {
    hint("Approach a character or tap the trail objective");
    return;
  }
  if (location === "camp") {
    if (save.stage === 0) {
      pick("bond");
      return;
    }
    story(
      "warren_ellis",
      "Dr. Warren Ellis",
      save.stage === 1
        ? "The Soul Sprite is northeast, across the bridge. A frightened Monari needs to see you can keep it safe."
        : "I felt that pulse all the way back here. Your partners are learning your rhythm.",
    );
    return;
  }
  if (!save.active) {
    hint("Meet Dr. Ellis in Starter Town to form a Soul Bond");
    return;
  }
  if (location === "shrine") {
    const enemy = rivalPick(rivalPick(save.starter));
    story(
      "warren_ellis",
      "Dr. Ellis · radio",
      save.stage === 1
        ? "The shrine is amplifying its fear. Guard when it winds up. Once it settles, offer a Soul Bond."
        : "There’s still an echo in the shrine. You can practice against it.",
      () => startBattle(save.active, enemy, save.stage === 1 ? "wild" : "echo"),
      "Enter duel",
    );
    return;
  }
  if (location === "erix") {
    story("erix", "Erix", "A bond is a variable. Control is measurable. Uvee, take position.",
      () => startBattle(save.active, "uvee", "erix"), "Duel Erix");
    return;
  }
  if (location === "arena") {
    if (save.stage === 1) {
      story(
        "renzo",
        "Renzo",
        "Hear that cry across the water? Go help it. I’ll keep the trail clear.",
      );
      return;
    }
    story(
      "renzo",
      "Renzo",
      save.stage === 2
        ? "You crossed a live rift with a brand-new bond? All right. Show me what the two of you can do."
        : "One more round? This time I know how you move.",
      () => startBattle(save.active, rivalPick(save.starter), "rival"),
      "Duel Renzo",
    );
  }
}
function partnerSummary(id) {
  const p = partnerRecord(id, save.partners?.[id], { bondLevel: id === save.starter ? 3 : 1 });
  return "Lv. " + p.level + " · Bond " + p.bondLevel + "/10<br>" +
    (p.level < 100 ? p.xp + "/" + levelXPNeeded(p.level) + " XP" : "Max level") + " · " +
    (p.bondLevel < 10 ? p.bondXP + "/" + bondXPNeeded(p.bondLevel) + " Bond XP" : "Max bond");
}
function team() {
  modal(
    "team",
    '<div class="sheet-head"><div><div class="kicker">Soul Bond</div><h2>Your partners</h2></div>' +
      round("close", "Close", "close") +
      '</div><div class="pick-list">' +
      save.team
        .map(
          (id) =>
            '<button class="pick-card" data-do="lead-' +
            id +
            '" style="--element:' +
            monari[id].color +
            '"><img src="' +
            portrait(id) +
            '" alt=""><div><strong>' +
            monari[id].name +
            "</strong><small>" +
            partnerSummary(id) +
            "</small></div></button>",
        )
        .join("") +
      "</div>",
    (act) => {
      if (act.startsWith("lead-") && save.team.includes(act.slice(5))) {
        save.active = act.slice(5);
        warmCreature(save.active);
        persist();
        renderFieldHUD();
      }
      closePanel();
    },
  );
}
function startBattle(id, enemy, kind) {
  useMode("battle");
  duel = new Duel(
    id,
    enemy,
    kind,
    { hint, finish: finishBattle },
    kind === "practice" ? [] : save.team,
    { partners: kind === "practice" ? {} : (save.partners = migratePartners(save.team, save.starter, save.partners)),
      ...(kind === "erix" ? {enemy:partnerRecord("uvee", {}, {level:Math.min(30,10+(save.erixWins||0)*3),bondLevel:5})} : {}) },
  );
  const encounter = duel;
  encounter.bonder = kind === "practice" && id === "uvee" ? "erix" : save?.avatar || "amari";
  encounter.enemyBonder = enemy === "uvee" ? "erix" : "renzo";
  if (kind === "practice" && id === "uvee") encounter.sync = 100;
  encounter.loading = true;
  app.dataset.loading = "Entering the arena…";
  renderBattleHUD();
  const deck = screen.querySelector(".battle-deck");
  const viewHeight = Math.min(
    height,
    (deck?.getBoundingClientRect().top || height) + 12,
  );
  Promise.all([
    warmDuel(id),
    warmDuel(enemy),
    prepareArena(width < viewHeight),
  ]).then(() => {
    if (duel !== encounter) return;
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
    '"><img class="fighter-portrait" src="' +
    portrait(f.id) +
    '" alt=""><div class="fighter-readout"><span class="owner">' +
    name +
    "</span><strong>" +
    monari[f.id].name +
    '<span class="element-mark" role="img" aria-label="' + monari[f.id].element + '">' + icon(elIcon(f.id)) + '</span>' +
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
  screen.innerHTML =
    '<div class="battle-head">' +
    statusBar(duel.p, "YOUR PARTNER", "you") +
    round("pause", "Pause duel", "pause") +
    statusBar(
      duel.e,
      duel.enemyBonder === "erix"
        ? "ERIX"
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
    '<div class="utility-controls"><button class="battle-circle basic" data-attack="strike" aria-label="Basic attack: ' + m.moves[0] + '. Hold to charge">' + icon("bolt") + '<strong>Basic</strong><small>Ready</small></button>' +
    '<button class="battle-circle guard" data-attack="guard">' + icon("shield") + '<strong>Guard</strong><small>8 Aura</small></button>' +
    '<button class="battle-circle step" data-attack="step">' + icon("step") + '<strong>Aura Step</strong><small>Free</small></button></div>' +
    '<div class="dock-center"><div class="energy"><div class="aura-meter">' + icon(elIcon(m.id)) + '<span>AURA</span><i><b id="aura"></b></i><small id="aura-number">85 / 100</small></div>' +
    '<button class="soul-meter" data-attack="signature" aria-label="Soul Burst" aria-disabled="true">' + icon("burst") + '<span id="soul-label">SOUL</span><i><b id="sync"></b></i><small id="sync-number">38 / 100</small></button></div>' +
    '<div class="techs">' + m.techniques.map((t, i) =>
      '<button class="attack-key technique" data-attack="tech' + i + '" aria-label="' + t.name + ', ' + t.cost + ' Aura"><span class="slot-number">' + (i + 1) + '</span>' + icon(t.icon) + '<strong>' + t.name + '</strong><small data-cost="' + i + '">' + t.cost + ' Aura</small></button>'
    ).join("") + '</div></div>' +
    '<div class="relay-controls"><button class="battle-circle relay" data-do="relay" aria-label="Relay: switch partner" ' + (duel.bench.length ? '' : 'disabled') + '>' + icon("crest") + '<strong>Relay</strong><small>' + (duel.bench.length ? monari[duel.bench[0].id].name : 'Solo') + '</small></button></div></div>';

}
function updateBattleHUD() {
  const d = duel,
    values = [
      d.p.hp,
      d.e.hp,
      Math.floor(d.aura), Math.floor(d.e.aura), Math.ceil(d.p.lock * 10), Math.ceil(d.stepLock * 10), Math.ceil(d.p.basicLock * 10), d.p.basicCount,
      Math.ceil(d.p.formTime), Math.ceil(d.e.formTime), Math.floor(d.sync), Math.floor(d.p.rhythm), Math.floor(d.e.rhythm),
      d.tell,
      d.labelLeft > 0 ? d.label : "",
      d.started,
      d.charging && d.charge >= 0.43,
      d.p.cooldowns.map(x => Math.ceil(x * 10)).join(","),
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
    rhythm.textContent = f.formTime > 0 ? "Astral Bloom · " + Math.ceil(f.formTime) + "s" : "Sync " + Math.round(f.rhythm) + "% · " + Math.floor(f.aura) + " Aura";
    rhythm.dataset.tier = f.rhythm >= 80 ? "high" : f.rhythm < 50 ? "low" : "steady";
  }
  document.getElementById("aura").style.width = d.aura + "%";
  document.getElementById("aura-number").textContent = Math.floor(d.aura) + " / 100";
  document.getElementById("sync").style.width = d.sync + "%";
  document.getElementById("sync-number").textContent =
    d.sync >= 100 ? "READY" : Math.floor(d.sync) + " / 100";
  screen
    .querySelector('[data-attack="signature"]')
    .classList.toggle("charged", d.sync >= 100);
  const busy = d.loading || !!d.over || !!d.p.act || d.p.lock > 0;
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
  monari[d.p.id].techniques.forEach((t, i) => {
    const el = screen.querySelector('[data-attack="tech' + i + '"]');
    const left = d.p.cooldowns[i];
    el.disabled = busy || left > 0 || d.aura < t.cost || d.p.level < t.level;
    el.querySelector("small").textContent = d.p.level < t.level ? "Lv. " + t.level : left > 0 ? left.toFixed(1) + "s" : t.cost + " Aura";
  });
  screen.querySelector('[data-do="relay"]').disabled = busy || !d.bench.length || d.swapLock > 0;
  const c = document.getElementById("callout");
  c.className = d.tell ? "warning" : "";
  c.textContent = d.loading
    ? "Entering the arena…"
    : d.tell
      ? "Incoming " +
        (d.tell.startsWith("tech") ? monari[d.e.id].techniques[Number(d.tell.slice(4))].name : monari[d.e.id].moves[{ strike: 0, heavy: 1, cast: 2, signature: 3 }[d.tell]]) +
        " · Guard or step"
      : d.charging && d.charge >= 0.43
        ? "Charged · release!"
        : d.labelLeft > 0
          ? d.label
          : !d.started
            ? "Tap an attack to engage"
            : "";
}
function finishBattle(outcome) {
  const { kind, p, e } = duel,
    won = outcome === "win";
  if (won) chime();
  const rewards = [];
  if (kind !== "practice") {
    for (const f of [p, ...duel.bench]) {
      const prior = save.partners[f.id];
      const reward = awardExperience(prior, { won, enemyLevel: e.level, contribution: f.contribution, kind });
      save.partners[f.id] = reward.record;
      if (reward.xp || reward.bondXP) rewards.push(monari[f.id].name + ": +" + reward.xp + " XP · +" + reward.bondXP + " Bond XP" +
        (reward.record.level > prior.level ? " · Level up!" : "") + (reward.record.bondLevel > prior.bondLevel ? " · Bond deepened!" : ""));
    }
    persist();
  }
  const chapter = won && kind === "rival" && save?.stage === 2;
  if (won && kind !== "practice" && kind !== "wild") {
    save.wins++;
    if (kind === "erix") save.erixWins = (save.erixWins || 0) + 1;
    if (chapter) save.stage = 3;
    persist();
  }
  const titleText = !won
    ? "Catch your breath"
    : chapter
      ? "The rift is quiet"
      : kind === "wild"
        ? "A bond offered"
        : "Duel won";
  const copy = !won
    ? "Your partner returns to you. Read the wind-up and guard just before the hit."
    : chapter
      ? "Renzo lowers his guard. Two Soul Sprites circle the shrine, then settle into the grass. For tonight, the trail is safe."
      : kind === "wild"
        ? monari[e.id].name +
          " lowers its guard and reaches toward you. Will you answer?"
        : monari[p.id].name +
          " stands beside you as the last trace of Aura fades.";
  modal(
    "result",
    '<div class="result-art ' +
      (chapter ? "chapter-vista" : "") +
      '"><img src="' +
      portrait(won && kind === "wild" ? e.id : p.id) +
      '" alt=""></div><div class="kicker">' +
      (chapter
        ? "Chapter I complete"
        : kind === "wild"
          ? "Echo Ridge"
          : "Soul Duel") +
      "</div><h2>" +
      titleText +
      "</h2><p>" +
      copy +
      '</p><p class="growth-reward">' + rewards.join('<br>') + '</p><div class="result-actions">' +
      (won && kind === "wild"
        ? button("bond", "Form Soul Bond", "gold", "crest") +
          button("return", "Let it go")
        : kind === "practice"
          ? button("again", "Choose another fighter", "gold", "swords") +
            button("return", "Title screen")
          : !won
            ? button("retry", "Try again", "gold", "swords") +
              button("return", "Return to trail")
            : button("return", "Return to trail", "gold", "compass")) +
      "</div>",
    (act) => {
      if (act === "retry") {
        startBattle(p.id, e.id, kind);
        return;
      }
      if (act === "again") {
        title();
        pick("practice");
        return;
      }
      if (won && kind === "wild") {
        save.wins++;
        save.stage = 2;
        persist();
      }
      if (act === "bond" && !save.team.includes(e.id)) {
        save.team.push(e.id);
        save.partners[e.id] = partnerRecord(e.id, {}, { level: e.level, bondLevel: 1 });
        persist();
        chime();
      }
      if (kind === "practice") title();
      else beginField();
    },
  );
}
function pause() {
  if (panel) return;
  const inField = mode === "field";
  modal(
    "pause",
    '<div class="sheet-head"><div><div class="kicker">Monarium · Soul Duel</div><h2>Paused</h2></div>' +
      round("close", "Resume", "close") +
      '</div><div class="menu-stack">' +
      button("resume", "Resume", "gold", "play") +
      (inField && save.active
        ? button("team", "Your partners", "secondary", "paw")
        : "") +
      (inField ? button("bonder", "Change Bonder", "secondary", "crest") : "") +
      button(
        "sound",
        soundEnabled() ? "Turn sound off" : "Turn sound on",
        "secondary",
        soundEnabled() ? "sound" : "mute",
      ) +
      button("title", "Title screen", "secondary", "back") +
      "</div>",
    (act) => {
      if (act === "sound") {
        setSound(!soundEnabled());
        closePanel();
        pause();
        return;
      }
      if (act === "bonder") {
        chooseAvatar(true);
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
  );
}
function doAction(act) {
  unlockAudio();
  if (panel) {
    onModal?.(act);
    return;
  }
  if (act === "sound") {
    setSound(!soundEnabled());
    if (mode === "field") renderFieldHUD();
    else if (mode === "title") title();
    return;
  }
  if (act === "start") {
    if (save) beginField();
    else chooseAvatar();
    return;
  }
  if (act === "relay" && duel) {
    if (duel.relay()) {
      warmDuel(duel.p.id);
      lastHud = "";
      renderBattleHUD();
    } else hint("Finish the current action before relaying");
    return;
  }
  if (act === "practice") pick("practice");
  else if (act === "erix-test") pick("erix-test");
  else if (act === "guide") guide();
  else if (act === "pause") pause();
  else if (act === "team") team();
  else if (act === "follow") field.goto(field.target());
  else if (act === "interact") interact(field.near);
}
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-do]");
  if (el) doAction(el.dataset.do);
});
screen.addEventListener("pointerdown", (e) => {
  if (panel || e.button !== 0) return;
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
  if (k === "Escape") {
    if (e.repeat) return;
    if (panel) {
      if (["guide", "avatar", "pick", "team", "pause"].includes(panel))
        closePanel();
    } else if (mode !== "title") pause();
    return;
  }
  if (panel) return;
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
  if (mode === "battle" && !panel && !duel?.over) pause();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    persist();
    cancelInput();
    if (mode === "battle" && !panel && !duel?.over) pause();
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
  const dpr = Math.min(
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
function tick(t) {
  const elapsed = document.hidden
    ? 0
    : Math.max(0, Math.min(0.25, (t - last) / 1000));
  const steps = Math.max(1, Math.ceil(elapsed * 60));
  const dt = elapsed / steps;
  last = t;
  if (mode === "field" && field) {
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
      const where = screen.querySelector(".location strong");
      const area =
        near === "camp"
          ? "Starter Town"
          : near === "shrine"
            ? "Echo Ridge"
            : near === "erix"
              ? "River crossing · Erix"
              : near === "arena"
              ? "Training field"
              : field.pos.x < 325
                ? "West trail"
                : field.pos.x < 415
                  ? "River crossing"
                  : "East trail";
      if (where && where.textContent !== area) where.textContent = area;
      const btn = screen.querySelector(".action-circle span");
      if (btn)
        btn.textContent =
          near === "camp"
            ? "Talk"
            : near === "arena" || near === "erix"
              ? "Duel"
              : near === "shrine"
                ? "Inspect"
                : "Interact";
    }
    field.draw(ctx, width, height);
  } else if (mode === "battle" && duel) {
    for (let i = 0; i < steps && !panel; i++) duel.update(dt);
    const cap =
      screen.querySelector(".battle-deck")?.getBoundingClientRect().top ||
      height;
    duel.draw(ctx, width, height, Math.min(height, cap + 12));
    updateBattleHUD();
  }
  requestAnimationFrame(tick);
}
resize();
title();
requestAnimationFrame(tick);
