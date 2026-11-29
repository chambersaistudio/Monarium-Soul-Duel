import {surveyMonari} from './survey-species.js';
import { rootArt } from "./data.js";
export {
  warmCreature,
  warmDuel,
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
  if(surveyMonari[id]){const base=surveyMonari[id].stats.speed<40?110:surveyMonari[id].element==="aether"?550:330;[1,1.5,2].forEach((v,i)=>tone(base*v,base*v*1.4,.3,"triangle",.07,i*.10));return;}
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
