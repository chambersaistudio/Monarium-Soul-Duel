import { bonderWalkSequence, bonderWalkDistance, celNumber, combatClips, bonderClips, followerClips, playableBonders, combatMonari, walkingMonari } from "./cel-format.mjs";
import { monari } from "./data.js";

const byId = id => document.getElementById(id);
const actor = byId("actor"), clip = byId("clip"), strip = byId("frames");
const names = { amari: "Amari", player: "Field Bonder", ...Object.fromEntries(combatMonari.map(id => [id, monari[id].name])) };
const labels = { idle: "Idle", hurt: "Hit reaction", guard: "Guard", walk: "Walk · side", "walk-up": "Walk · back", "walk-down": "Walk · front" };
const attacks = ["strike", "heavy", "cast", "signature"];
const duration = { idle: 8 / 6, strike: .725, heavy: 1.175, cast: 1.475, signature: 2.5625, guard: .92, hurt: .25 };
const path = () => actor.value + "/" + clip.value;
const key = () => path() + (actor.value === "amari" ? "@seedance-locomotion-v4" : "");
const human = () => playableBonders.includes(actor.value);
const storageKey = "monarium-frame-review-v1";
let cuts = {};
try { cuts = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch {}
let sequence = [], frame = 1, playing = true, timer;
const rejected = () => Array.isArray(cuts[key()]) ? cuts[key()] : [];
const kept = () => sequence.filter(i => !rejected().includes(i));

function url(number) {
  return "/v2/assets/hd/" + (human() ? "bonders/" : "") + path() + "/" + celNumber(number) + ".webp";
}
function title(id) {
  const move = attacks.indexOf(id);
  if (move >= 0) return monari[actor.value].moves[move];
  return labels[id] || (id.startsWith("run-") ? "Run · " + id.slice(4) : "Walk · " + id);
}
function present() {
  byId("cel").src = url(frame);
  byId("cel").alt = names[actor.value] + ", " + title(clip.value) + ", frame " + celNumber(frame);
  byId("counter").textContent = "Frame " + celNumber(frame);
  byId("toggle").textContent = playing ? "Pause" : "Play";
  for (const item of strip.children) {
    const n = Number(item.dataset.number), cut = rejected().includes(n);
    item.classList.toggle("current", n === frame);
    item.classList.toggle("cut", cut);
    const button = item.querySelector(".cut-toggle");
    button.textContent = cut ? "Restore" : "Cut";
    button.setAttribute("aria-label", (cut ? "Restore" : "Cut") + " frame " + celNumber(n));
    button.setAttribute("aria-pressed", String(cut));
    button.disabled = !cut && kept().length <= 1;
  }
  byId("reset").disabled = !rejected().length;
}
function chooseFrame(n) {
  frame = n;
  playing = false;
  reschedule();
}
function advance(direction, available) {
  const options = direction > 0 ? available.filter(n => n > frame) : available.filter(n => n < frame);
  frame = direction > 0 ? (options[0] ?? available[0]) : (options.at(-1) ?? available.at(-1));
}
function delay() {
  const run = clip.value.startsWith("run-");
  const seconds = human() ? (bonderWalkDistance(actor.value, clip.value.replace(/^run-/, ""), run ? "run" : "walk") / (run ? 128 : 74)) : clip.value.startsWith("walk") ? (8 * 3.8 / 74) : duration[clip.value];
  const modifier = clip.value === "strike" ? monari[actor.value].recovery : 1;
  return 1000 * seconds * modifier / sequence.length / Number(byId("speed").value);
}
function reschedule() {
  clearInterval(timer);
  present();
  if (playing && !document.hidden)
    timer = setInterval(() => { advance(1, kept()); present(); }, delay());
}
function persist() {
  try { localStorage.setItem(storageKey, JSON.stringify(cuts)); } catch {}
  byId("notes").hidden = true;
  byId("notice").textContent = "";
}
function toggleCut(n) {
  const next = new Set(rejected());
  if (next.has(n)) next.delete(n);
  else if (kept().length > 1) next.add(n);
  cuts[key()] = [...next].sort((a, b) => a - b);
  if (playing && next.has(frame)) advance(1, kept());
  persist();
  reschedule();
}
function selectClip() {
  sequence = human() ? [...bonderWalkSequence(actor.value, clip.value)] : Array.from({ length: 8 }, (_, i) => i + 1);
  if (!kept().length) delete cuts[key()];
  frame = kept()[0];
  strip.replaceChildren();
  for (const n of sequence) {
    const item = document.createElement("div");
    item.className = "frame";
    item.dataset.number = n;
    const select = document.createElement("button"), image = new Image(), cut = document.createElement("button");
    select.className = "select";
    select.setAttribute("aria-label", "Inspect frame " + celNumber(n));
    image.src = url(n);
    image.alt = "";
    select.append(image, celNumber(n));
    select.onclick = () => chooseFrame(n);
    cut.className = "cut-toggle";
    cut.onclick = () => toggleCut(n);
    item.append(select, cut);
    strip.append(item);
  }
  byId("notes").hidden = true;
  byId("notice").textContent = "";
  reschedule();
}
function selectActor() {
  const clips = human() ? bonderClips(actor.value) : [...combatClips, ...(walkingMonari.includes(actor.value) ? followerClips : [])];
  clip.replaceChildren(...clips.map(id => new Option(title(id), id)));
  selectClip();
}
actor.replaceChildren(...["sproutodon", "flarepaw", "droplet", ...playableBonders].map(id => new Option(names[id], id)));
actor.onchange = selectActor;
clip.onchange = selectClip;
byId("back").onclick = () => { advance(-1, sequence); chooseFrame(frame); };
byId("next").onclick = () => { advance(1, sequence); chooseFrame(frame); };
byId("toggle").onclick = () => {
  playing = !playing;
  if (playing && rejected().includes(frame)) advance(1, kept());
  reschedule();
};
byId("speed").onchange = reschedule;
byId("reset").onclick = () => { delete cuts[key()]; persist(); reschedule(); };
byId("copy").onclick = async () => {
  const notes = Object.entries(cuts).filter(([, numbers]) => Array.isArray(numbers) && numbers.length)
    .map(([path, numbers]) => path + " — cut " + numbers.map(celNumber).join(", "));
  const summary = notes.join("\n") || (key() + " — review frame " + celNumber(frame));
  try {
    await navigator.clipboard.writeText(summary);
    byId("notice").textContent = "Frame notes copied.";
  } catch {
    const box = byId("notes");
    box.hidden = false;
    box.value = summary;
    box.select();
    byId("notice").textContent = "Select and copy your frame notes.";
  }
};
document.addEventListener("visibilitychange", reschedule);
selectActor();

const requested = new URLSearchParams(location.search);
if (requested.get("actor") in names) {
  actor.value = requested.get("actor");
  selectActor();
  if ([...clip.options].some(option => option.value === requested.get("clip"))) {
    clip.value = requested.get("clip");
    selectClip();
  }
}
