// "The Gate" · the first meeting with Lucian: one filmed shot from his boots up to his eyes (cut by the
// creator, Jan 2), which holds and lives on in the wind and the rain, then the talk from that same picture. The camera, wind, mist, lips and blinking are code. drawGate is a pure function of time inside
// a beat. The same words stand in v2/story/chapters.js for a device that skips movies.
import { TAU, clamp01, mix, phase, easeOut, smooth, pulse, rand } from "../fx/kit.js";
import { sway } from "./warp.js";
import { flat, glow } from "./shots.js";
import { blinking, mouthAt } from "./face.js";
import { drawTalk } from "./talk.js";
import { MOUTHS } from "./voices.js";
import { blurred, summitArt, you } from "./summit.js";
const dir = "/v2/assets/cinema/gate/";
export const gateArt = () => ({ ...Object.fromEntries(["first", "last", "behind", "half", "open", "blink"].map(k => [k, dir + k + ".webp"])), ...Object.fromEntries(Object.entries(summitArt()).filter(([k]) => k.startsWith("you_"))) });
// The film is v2/assets/cinema/film/lucian.book (flipbook.js), its sound goes on for five seconds longer. `last` is its
// last picture, so nothing jumps where it ends. Where no film will play, two drawings tell it.
export const FILM = { seconds: 7.375, still: 6.4 };
const L = "Lucian", Y = "You";
// `picks` names the choice each answer stands for in the save.
export const BEATS = {
  film: { film: true, next: "hold" },
  hold: { seconds: 2.9, next: "tired" },
  tired: { voice: "lucian-tired", say: .5, line: { name: L, text: "You must be exhausted. I’m sorry. I told my people to be careful with you." }, next: "named" },
  named: { voice: "lucian-named", say: .2, line: { name: L, text: "I heard you gave it a name." }, next: "light" },
  light: { seconds: 2.6, say: .5, line: { name: "{light}", text: "I’m {light}." }, next: "used" },
  used: { voice: "lucian-used", say: .3, line: { name: L, text: "That’s a good name. I used to call you something else." }, next: "behind" },
  behind: { seconds: 3.6, next: "what" },
  what: { voice: "player-what", say: .2, line: { name: Y, text: "You can barely stand. And… what is that, behind you?" }, next: "fault" },
  fault: { voice: "lucian-fault", say: .3, line: { name: L, text: "This is my fault. I was fourteen, and I opened this gate before it was ready." }, next: "torn" },
  torn: { voice: "lucian-torn", say: .4, line: { name: L, text: "My partner Luminox saved my life, and it was torn in half." }, next: "kept" },
  kept: { voice: "lucian-kept", say: .3, line: { name: L, text: "I’ve kept the other half alive with the energy I stole. I remember every Monari I took it from." }, answers: ["You hurt so many of them.", "You should have asked for help."], picks: ["blamedLucian", "askedLucian"], next: ["blame", "help"] },
  blame: { voice: "player-blame", say: .15, line: { name: Y, text: "You hurt so many of them." }, auto: true, next: "know" },
  know: { voice: "lucian-know", say: .6, line: { name: L, text: "I know." }, next: "couldnt" },
  couldnt: { voice: "lucian-couldnt", say: .3, line: { name: L, text: "I wish I could say I’d do it differently. But I couldn’t let Luminox die." }, next: null },
  help: { voice: "player-help", say: .15, line: { name: Y, text: "You should have asked for help." }, auto: true, next: "who" },
  who: { voice: "lucian-who", say: .5, line: { name: L, text: "Who was I supposed to ask?" }, next: "serious" },
  serious: { voice: "lucian-serious", say: .7, line: { name: L, text: "…I’m serious. I really didn’t know who to ask." }, next: null },
};
export const FIRST = "film", YOURS = new Set(["what", "blame", "help"]);
const SHOT = { film: "film", hold: "hold", light: "light", behind: "behind", torn: "behind", what: "you", blame: "you", help: "you" };
export const beatLength = (id, voiceSeconds = {}, filmed = false) => { const b = BEATS[id]; return b.film ? filmed ? FILM.seconds : FILM.still : b.seconds ?? b.say + (voiceSeconds[b.voice] ?? b.line.text.length * .055) + .35; };

// A wide picture fills a phone held sideways. Upright it stands in the upper part, wide enough for a
// whole face, and melts into the dark where the words are.
const UP = .78;
export function frameOf(w, h, zoom = 1, fx = .5, fy = .5) { const wide = w > h, H = (wide ? Math.max(h, w * 9 / 16) : h * UP) * zoom, W = H * 16 / 9, room = wide ? h : h * UP; return { x: Math.min(0, Math.max(w - W, w / 2 - fx * W)), y: wide || zoom > 1 ? Math.min(0, Math.max(room - H, room / 2 - fy * H)) : 0, w: W, h: H, k: H / 864 }; }
function dusk(c, w, h) { if (w > h) return; const g = c.createLinearGradient(0, h * .62, 0, h * UP); g.addColorStop(0, "rgba(8,7,24,0)"); g.addColorStop(1, "rgba(8,7,24,1)"); c.fillStyle = g; c.fillRect(0, h * .62, w, h * .38 + 1); }
function petals(c, w, h, t, count = 9) { c.save(); for (let i = 0; i < count; i++) { const k = (rand(i, 1) + t * mix(.05, .11, rand(i, 2))) % 1, x = (1.1 - k * 1.25 + rand(i, 3) * .5 - .25) * w, y = (rand(i, 4) * .7 + k * .45) * h * (w > h ? 1 : UP), s = Math.min(w, h) * mix(.008, .02, rand(i, 5)); c.save(); c.translate(x, y); c.rotate(t * mix(.6, 1.8, rand(i, 6)) + i); c.globalAlpha = .8 * pulse(k); c.fillStyle = "#e7b3ea"; c.beginPath(); c.ellipse(0, 0, s, s * .42, 0, 0, TAU); c.fill(); c.restore(); } c.restore(); }
function sparks(c, w, h, t) { c.save(); c.globalCompositeOperation = "lighter"; for (let i = 0; i < 16; i++) { const k = (rand(i, 1) + t * mix(.05, .14, rand(i, 2))) % 1; c.globalAlpha = .8 * pulse(k); c.fillStyle = i % 3 ? "#c9a5ff" : "#9fd6ff"; c.beginPath(); c.arc((rand(i, 3) + Math.sin(t + i) * .02) * w, (1 - k) * h * (w > h ? 1 : UP), Math.min(w, h) * mix(.002, .005, rand(i, 4)), 0, TAU); c.fill(); } c.restore(); }
// The gate behind him breathes light.
const hum = t => .5 + .5 * Math.sin(t * 1.9);
function still(c, w, h, img, zoom, fx, fy) { const f = frameOf(w, h, zoom, fx, fy); c.drawImage(img, f.x, f.y, f.w, f.h); return f; }
// Where his mouth is in the picture, and where the drawings of his mouth and closed eyes go on it.
const MOUTH = .702, PATCH = { mouth: [660, 560], eyes: [520, 310] };
const HELD = .035; // how far the camera has come in by the time he speaks
function face(c, w, h, u, t, art, { mouth = 0, blink = false, high = 0, calm = 1 }, near = 1) {
  // Held sideways, the picture moves up for the talk, a little further than it reaches, so that the
  // words never cover his mouth. What is under it is dark.
  const wide = w > h, q = easeOut(phase(u, 0, 7)), f = frameOf(w, h, near + .03 * q, .5, wide ? .5 : .42); if (wide && high) f.y = mix(f.y, h * .575 - f.h * MOUTH, high);
  const at = (img, [x, y]) => c.drawImage(img, f.x + x * f.k, f.y + y * f.k, img.width * f.k, img.height * f.k);
  c.drawImage(calm > 0 ? sway(art.last, t, { rigid: [.50, .50, .21, .36], amount: .0046 * calm, speed: 2.6, size: 1536 }) : art.last, f.x, f.y, f.w, f.h);
  if (mouth) at(mouth === 2 ? art.open : art.half, PATCH.mouth); if (blink) at(art.blink, PATCH.eyes);
  glow(c, f.x + f.w * .5, f.y + f.h * .1, f.h * .7, "150,90,255", (.05 + .07 * hum(t)) * calm); c.save(); c.globalAlpha = calm; sparks(c, w, h, t); c.restore();
  if (wide && high) { const end = f.y + f.h, g = c.createLinearGradient(0, h * .60, 0, Math.min(h, end)); g.addColorStop(0, "rgba(8,7,24,0)"); g.addColorStop(1, "rgba(8,7,24,1)"); c.save(); c.globalAlpha = high; c.fillStyle = g; c.fillRect(0, h * .60, w, h * .40 + 1); c.restore(); }
}
let pad = null;
// The player, turned to the gate: their own close-up in violet light.
function night(c, w, h, u, t, art, state, orb) {
  const wide = w > h, q = easeOut(phase(u, 0, 4)), size = Math.round((wide ? h * .98 : Math.max(h * .62, w * 1.25)) * mix(1, 1.05, q)), f = frameOf(w, h, 1.5, .18, .3);
  c.fillStyle = "#0b0920"; c.fillRect(0, 0, w, h); c.drawImage(blurred(art.first), f.x, f.y, f.w, f.h); flat(c, w, h, "#120c34", .35);
  pad ||= document.createElement("canvas"); if (pad.width !== size) pad.width = pad.height = size; const p = pad.getContext("2d"); p.globalCompositeOperation = "source-over"; p.clearRect(0, 0, size, size); you(p, 0, 0, size, t, art, state); p.globalCompositeOperation = "source-atop"; p.fillStyle = "rgba(58,36,150,.34)"; p.fillRect(0, 0, size, size);
  const g = p.createLinearGradient(size, 0, size * .45, 0); g.addColorStop(0, "rgba(196,140,255,.42)"); g.addColorStop(1, "rgba(196,140,255,0)"); p.fillStyle = g; p.fillRect(0, 0, size, size);
  const x = w * (wide ? .43 : .48) - size * .52, y = (wide ? h * .93 : h * .86) - size + Math.sin(t * 1.5) * h * .002; c.drawImage(pad, x, y);
  if (orb) { const r = size * mix(.05, .062, Math.sin(t * 2.2) * .5 + .5), k = easeOut(phase(u, 0, .7)), ox = mix(x + size * .22, x + size * .80, k), oy = y + size * (.34 + Math.sin(t * 2) * .012); glow(c, ox, oy, r * 6, "255,222,140", .75); glow(c, ox, oy, r * 2.6, "255,246,214", .9); c.fillStyle = "#fffaf0"; c.beginPath(); c.arc(ox, oy, r, 0, TAU); c.fill(); c.lineWidth = r * .22; c.strokeStyle = "#ffdf97"; c.stroke(); }
  petals(c, w, h, t, 6); dusk(c, w, h);
}
// Rain in the air between him and the camera.
function rain(c, w, h, t, a = 1) { c.save(); c.strokeStyle = "#c9c4ff"; c.lineCap = "round"; const room = w > h ? h : h * UP; for (let i = 0; i < 46; i++) { const near = rand(i, 3), k = (rand(i, 1) + t * mix(1.5, 2.9, near)) % 1, long = room * mix(.03, .10, near), x = (rand(i, 2) * 1.1 - .05) * w - k * long * .5, y = (k * 1.2 - .1) * room; c.globalAlpha = a * mix(.10, .30, near) * (1 - phase(y, room * .8, room)); c.lineWidth = Math.min(w, h) * mix(.0012, .0028, near); c.beginPath(); c.moveTo(x, y); c.lineTo(x - long * .07, y + long); c.stroke(); } c.restore(); }
const shots = {
  // The film's last picture: it doesn't stop, the wind takes it over.
  hold(c, w, h, u, t, art) { c.fillStyle = "#080718"; c.fillRect(0, 0, w, h); face(c, w, h, 0, u, art, { calm: smooth(phase(u, 0, 1.4)) }, 1 + HELD * smooth(phase(u, 0, 2.9))); rain(c, w, h, t, phase(u, 0, .5)); petals(c, w, h, t, Math.round(7 * phase(u, .3, 1.2))); dusk(c, w, h); },
  film(c, w, h, u, t, art, state) {
    c.fillStyle = "#080718"; c.fillRect(0, 0, w, h);
    if (state.film) { const f = frameOf(w, h); c.drawImage(state.film.show(u), f.x, f.y, f.w, f.h); dusk(c, w, h); return; }
    // No film: the same way up, from his boots to his eyes, in two drawings.
    const up = smooth(phase(u, 1.1, 3.6)), on = phase(u, 2.9, 3.6), near = easeOut(phase(u, 3, 6.4));
    still(c, w, h, art.first, mix(1.30, 1.55, up), .5, mix(.62, .0, up)); petals(c, w, h, t);
    if (on > 0) { c.save(); c.globalAlpha = on; c.translate(0, (1 - easeOut(on)) * -h * .18); face(c, w, h, 0, t, art, { mouth: 0, blink: u < 4.5 }, mix(1.25, 1, near)); c.restore(); }
    dusk(c, w, h); flat(c, w, h, "#080718", 1 - phase(u, 0, .7));
  },
  face(c, w, h, u, t, art, state) { c.fillStyle = "#080718"; c.fillRect(0, 0, w, h); face(c, w, h, u, t, art, state, 1 + HELD); rain(c, w, h, t); dusk(c, w, h); },
  behind(c, w, h, u, t, art) {
    // Upright, the camera goes from him to what he is looking at.
    const q = smooth(phase(u, .5, 3.2)), b = hum(t); c.fillStyle = "#080718"; c.fillRect(0, 0, w, h); const f = still(c, w, h, art.behind, mix(1.04, 1.12, q) + .006 * b, w > h ? .5 : mix(.24, .60, q), .42);
    const eyes = Math.max(0, Math.sin(t * .9)) * .5 + .3; for (const x of [.566, .634]) glow(c, f.x + f.w * x, f.y + f.h * .303, f.h * .07, "150,205,255", .55 * eyes); glow(c, f.x + f.w * .6, f.y + f.h * .5, f.h * .7, "120,70,230", .06 + .10 * b); petals(c, w, h, t, 7); dusk(c, w, h);
  },
  you(c, w, h, u, t, art, state) { night(c, w, h, u, t, art, state, false); },
  light(c, w, h, u, t, art, state) { night(c, w, h, u, t, art, { ...state, mouth: 0 }, true); },
};
// beat, u = seconds into it, t = seconds into the scene. `light`: the name the player gave it.
export function drawGate(c, w, h, beat, u, t, { art, voice = true, seconds = {}, read = false, waiting = false, picked = -1, light = "", film = null }) {
  const b = BEATS[beat], spoken = b.voice ? seconds[b.voice] ?? b.line.text.length * .055 : .8, said = u - (b.say ?? 0), mouth = !b.line || beat === "light" ? 0 : voice && seconds[b.voice] || said > spoken ? mouthAt(MOUTHS[b.voice], said) : said > 0 ? [0, 1, 1, 0, 1, 2, 1, 0][Math.floor(said * 7) % 8] : 0;
  c.save(); shots[SHOT[beat] || "face"](c, w, h, u, t, art, { mouth, blink: blinking(t, 2), film, high: beat === "tired" ? smooth(phase(u, 0, .8)) : 1 }); c.restore();
  if (["used", "what", "fault", "torn", "kept", "behind", "light"].includes(beat)) flat(c, w, h, "#0a0820", .7 * (1 - phase(u, 0, .22)));
  if (b.line && u >= b.say - .15) { const fill = s => s.replace("{light}", light); drawTalk(c, w, h, Math.max(0, said), { read, name: fill(b.line.name), text: fill(b.line.text), seconds: Math.max(.3, spoken * .92), voice, waiting, answers: waiting && b.answers ? b.answers : [], picked, accent: YOURS.has(beat) ? "#ffd27a" : beat === "light" ? "#ffe7a8" : "#9fe4ff", appear: clamp01((u - b.say + .15) / .27) }); }
}
