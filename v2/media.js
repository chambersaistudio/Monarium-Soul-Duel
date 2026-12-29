import {surveyMonari} from './survey-species.js';
import { rootArt } from "./data.js";
export {
  warmCreature,
  warmDuel,
  warmStage,
  warmWalker,
  creature,
  person,
  personStill,
} from "./frame-cache.js";
let enabled = true,
  track = null,
  trackMode = "",
  audioCtx = null,
  cue = null;
try {
  enabled = localStorage.getItem("monarium-v2-sound") !== "off";
} catch {}
export function soundEnabled() {
  return enabled;
}
export function unlockAudio() {
  try {
    audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
  } catch {}
  if (enabled && track && track.paused && !document.hidden)
    track.play().catch(() => {});
}
export function setSound(value) {
  enabled = value;
  try {
    localStorage.setItem("monarium-v2-sound", value ? "on" : "off");
  } catch {}
  if (enabled) unlockAudio();
  else {
    track?.pause();
    cue?.pause();
  }
}
export function music(mode) {
  if (mode === trackMode) return;
  trackMode = mode;
  track?.pause();
  cue?.pause();
  if (mode === "title") {
    track = null;
    return;
  }
  const url =
    mode === "battle" ? "battle/monari-battle.mp3" : "overworld/town_music.mp3";
  track = new Audio("/assets/audio/music/" + url);
  track.loop = true;
  track.volume = 0.23;
  if (enabled) track.play().catch(() => {});
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    track?.pause();
    cue?.pause();
  } else if (enabled) track?.play().catch(() => {});
});
// Recorded voices and movie sound, decoded ahead of time so they start on cue.
const flag = (key, value) => { try { if (value === undefined) return localStorage.getItem(key) !== "off"; localStorage.setItem(key, value ? "on" : "off"); } catch {} return value ?? true; };
let voices = flag("monarium-v2-voices"), movies = flag("monarium-v2-movies");
export const voicesEnabled = () => voices;
export const setVoices = value => { voices = flag("monarium-v2-voices", value); };
export const moviesEnabled = () => movies;
export const setMovies = value => { movies = flag("monarium-v2-movies", value); };
const clips = new Map();
export function loadClip(url) {
  if (!audioCtx) return Promise.resolve(null);
  if (!clips.has(url)) clips.set(url, fetch(url).then(r => { if (!r.ok) throw new Error(url); return r.arrayBuffer(); }).then(b => audioCtx.decodeAudioData(b)).catch(() => { clips.delete(url); return null; }));
  return clips.get(url);
}
// Returns a stop function. `from` starts part way through a clip.
export function playClip(buffer, { volume = 1, loop = false, from = 0 } = {}) {
  if (!enabled || !buffer || !audioCtx || audioCtx.state !== "running" || from >= buffer.duration) return () => {};
  const source = audioCtx.createBufferSource(), gain = audioCtx.createGain(); source.buffer = buffer; source.loop = loop; gain.gain.value = volume; source.connect(gain); gain.connect(audioCtx.destination); source.start(0, from);
  return (fade = .08) => { try { const now = audioCtx.currentTime; gain.gain.setValueAtTime(gain.gain.value, now); gain.gain.linearRampToValueAtTime(.0001, now + fade); source.stop(now + fade + .02); } catch {} };
}
export function duckMusic(level = 1) { if (track) track.volume = .23 * level; }
export function tone(
  start,
  end,
  length = 0.16,
  type = "sine",
  vol = 0.08,
  delay = 0,
) {
  if (!enabled || !audioCtx || audioCtx.state !== "running") return;
  const osc = audioCtx.createOscillator(),
    gain = audioCtx.createGain(),
    t = audioCtx.currentTime + delay;
  osc.type = type;
  osc.frequency.setValueAtTime(start, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(18, end), t + length);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(t);
  osc.stop(t + length + 0.015);
}
export function chime() {
  [392, 494, 587, 784].forEach((hz, i) =>
    tone(hz, hz * 1.03, 0.27, "sine", 0.075, i * 0.075),
  );
}
export function signatureSound(id) {
  if (!enabled) return;
  if(surveyMonari[id]){const base=surveyMonari[id].stats.speed<40?110:surveyMonari[id].element==="cosmic"?550:330;[1,1.5,2].forEach((v,i)=>tone(base*v,base*v*1.4,.3,"triangle",.07,i*.10));return;}
  const expansion = { umbrelette: [110, 165, 220], miko: [440, 660, 880], voltkit: [330, 660, 990], pangnor: [70, 105, 140], pufflet: [490, 730, 980] }[id];
  if (expansion) {
    expansion.forEach((n, i) => tone(n, n * 1.5, .35, "triangle", .08, i * .12));
    return;
  }
  if (id === "sproutodon") {
    [90, 135, 190, 270].forEach((n, i) =>
      tone(n, n * 1.9, 0.52, "triangle", 0.1, i * 0.18),
    );
    return;
  }
  cue?.pause();
  cue = new Audio(rootArt + "audio/" + id + ".mp3");
  cue.volume = 0.68;
  cue.play().catch(() => {});
}
