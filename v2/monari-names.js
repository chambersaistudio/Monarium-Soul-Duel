// The creator can rename any Monari or stage in the Studio Database. A rename
// changes the name people read and nothing else: ids, saves and art stay put.
//   published  saved on the Monarium service, seen by every player
//   device     a name being tried out, seen only in this browser
import { ids, monari } from "./data.js";
import { STAGES } from "./stages.js";
import { DEX } from "./rpg.js";
import { ART_API, ART_SCOPE } from "./art-settings.js";
import { canonicalText } from "./vocabulary.js";

const CACHE = "monarium:published-names:" + ART_SCOPE, DEVICE = "monarium:name-preview:" + ART_SCOPE;
const forms = Object.values(STAGES).flat();
// The names in the code, before anything is applied.
export const ORIGINAL_NAMES = Object.freeze(Object.fromEntries([...ids.map(id => [id, monari[id].name]), ...forms.map(form => [form.id, form.name])]));
export const nameKeys = Object.keys(ORIGINAL_NAMES);
let published = {}, device = {};
// Two to 24 letters. Returns the clean name or throws a sentence that can be shown.
export function cleanName(value) {
  const name = canonicalText(String(value ?? "")).normalize("NFC").replace(/\s+/g, " ").trim();
  if (!/^\p{L}[\p{L}\p{M}'’ -]{1,23}$/u.test(name)) throw Error("A name is 2 to 24 letters.");
  return name;
}
const known = names => Object.fromEntries(Object.entries(names && typeof names === "object" ? names : {}).flatMap(([key, value]) => {
  if (!Object.hasOwn(ORIGINAL_NAMES, key)) return [];
  try { return [[key, cleanName(value)]]; } catch { return []; }
}));
export const nameOf = key => device[key] || published[key] || ORIGINAL_NAMES[key];
export const publishedName = key => published[key] || null;
export const deviceName = key => device[key] || null;
export const nameTaken = (name, key) => nameKeys.find(other => other !== key && nameOf(other).toLowerCase() === name.toLowerCase()) || null;
function apply() {
  for (const id of ids) monari[id].name = nameOf(id);
  for (const form of forms) form.name = nameOf(form.id);
  for (const entry of DEX) entry.name = nameOf(entry.key);
}
export function setPublishedNames(names) { published = known(names); apply(); }
const read = key => { try { return JSON.parse(localStorage.getItem(key) || "{}"); } catch { return {}; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };
// Try a name in this browser. null takes it back.
export function setDeviceName(key, name) {
  if (!Object.hasOwn(ORIGINAL_NAMES, key)) throw Error("Choose a Monari or one of its stages.");
  if (name === null) delete device[key]; else device[key] = cleanName(name);
  write(DEVICE, device); apply();
}
export async function loadNames({ fetcher = globalThis.fetch, timeout = 1800 } = {}) {
  device = known(read(DEVICE)); published = known(read(CACHE)); apply();
  if (!ART_API) return;
  const controller = new AbortController(), timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetcher(ART_API + "/api/game-art/monari/names", { signal: controller.signal, cache: "no-store", credentials: "omit" });
    if (!response.ok) return;
    const data = await response.json();
    if (data?.scope !== ART_SCOPE) return;
    setPublishedNames(data.names); write(CACHE, published);
  } catch {} finally { clearTimeout(timer); }
}

// Names made here, without the AI service: an opening that fits the element and
// an ending that fits how big the creature is.
const START = { Fire: "Pyr Cind Emb Blaz Scor Vulk Ign Char", Water: "Aqu Mar Tid Rill Nerr Brin Delu Splash", Flora: "Fern Bram Verd Thorn Moss Peta Syl Bloss", Wind: "Zeph Gal Aer Whirl Drift Sorr Bree Cirr", Thunder: "Volt Zapp Ful Bolt Stat Raik Jolt Tempe", Stone: "Grav Basal Rokk Quar Tect Bould Cragg Ore", Steel: "Ferr Rivv Chrom Anv Titan Allo Mag Plat", Light: "Lum Sol Aur Radi Hal Glim Daw Phos", Dark: "Umbr Noc Shad Vex Mur Tene Obsi Grim", Aether: "Aeth Astr Neb Lyr Prism Orb Cosm Eid", Ice: "Glac Frost Cryo Riml Bore Niv Pola Hail", Neutral: "Vel Mon Kor Tal Zen Ori Fen Rho" };
const END = { 1: "ling let i o ie ynt ip oo ette una", 2: "ix ara ion ira une yke aris olt orn iva", 3: "eron oros athar ultra ydra anthus arion ethor igar undra" };
export function makeNames(elements, stage = 1, count = 8, random = Math.random) {
  const starts = elements.flatMap(e => (START[e] || START.Neutral).split(" ")), ends = END[Math.min(3, Math.max(1, stage))].split(" "), out = [];
  for (let tries = 0; tries < 300 && out.length < count; tries++) {
    const a = starts[Math.floor(random() * starts.length)], b = ends[Math.floor(random() * ends.length)], name = /[aeiouy]$/.test(a) && /^[aeiouy]/.test(b) ? a + "n" + b : a + b;
    if (name.length >= 5 && name.length <= 11 && !out.includes(name) && !nameTaken(name)) out.push(name);
  }
  return out;
}
