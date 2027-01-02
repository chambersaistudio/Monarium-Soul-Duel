// Plays the movies inside the game: loads the pictures and sound, keeps the clock,
// and turns taps into "next", "skip", "voices off" and answers.
import { clamp01 } from "../fx/kit.js";
import { avatar as portraitOf } from "../data.js";
import { creature, person, warmCreature, warmWalker, loadClip, playClip, duckMusic, fadeMusic, voicesEnabled, setVoices, soundEnabled, setSound } from "../media.js";
import { CUES, hasMovie, movieArt, movieLength, movieOpens, movieSound, drawBurstMovie, forgetStill } from "./bursts.js";
import { loadBook } from "./flipbook.js";
import { FILM_LEAVE, STALL, drawFilm, filmLength, filmOpens, filmSound, hasFilm, loadFilm } from "./film.js";
import { BEATS, FIRST, YOURS, beatLength, drawSummit, gather, summitArt } from "./summit.js";
import * as GATE from "./gate.js";
import { drawSkip, setEdges, talkLayout } from "./talk.js";
import { SECONDS } from "./voices.js";
const SOUND = "/v2/assets/cinema/sound/", VOICE = "/v2/assets/cinema/voice/";
const pictures = new Map();
function picture(url) { if (!pictures.has(url)) { const img = new Image(); img.src = url; pictures.set(url, img.decode().then(() => img).catch(error => { pictures.delete(url); throw error; })); } return pictures.get(url); }
async function load(art) { return Object.fromEntries(await Promise.all(Object.entries(art).map(async ([k, url]) => [k, await picture(url)]))); }
let font = null;
const loadFont = () => font ||= typeof FontFace === "undefined" ? Promise.resolve() : new FontFace("MonariumTitle", "url(/v2/assets/fonts/anton-caps.woff2)").load().then(face => { document.fonts.add(face); }).catch(() => { font = null; });
// Only these bonders have a key frame for the call; other bursts cut straight to the Monari.
const CALLERS = new Set(["player", "amari", "erix"]);
const callClip = (bonder, id) => { const key = `call-${bonder}-${id}`; return SECONDS[key] ? VOICE + key + ".mp3" : null; };
const ready = new Map();
// Get a burst's pictures and sound in hand while the fight is still going.
export function prepareBurst(id, bonder, skin = id) {
  if (!hasMovie(id)) return Promise.resolve(); const who = CALLERS.has(bonder) ? bonder : null, key = id + ":" + who + ":" + skin;
  if (!ready.has(key)) ready.set(key, { id, who, skin, art: null }); const entry = ready.get(key); if (entry.pending) return entry.pending;
  const files = movieArt(id, who || "player", skin); if (!who) delete files.bonder;
  entry.pending = Promise.all([load(files), loadFont(), loadClip(SOUND + movieSound(id, skin) + ".mp3"), who && callClip(who, id) ? loadClip(callClip(who, id)) : null]).then(([art, , sound, voice]) => {
    Object.assign(entry, { art, sound, voice });
    // The film is bigger, so it comes after; until it is here the drawn movie plays.
    if (hasFilm(id) && skin === id) entry.filming = Promise.all([loadFilm(id), loadClip(SOUND + filmSound(id) + ".mp3")]).then(([film, filmClip]) => Object.assign(entry, { film, filmClip })).catch(() => {});
  }).catch(() => { ready.delete(key); });
  return entry.pending;
}
// The scene list can wait for the film; a fight never does.
export const prepareWholeBurst = (id, bonder, skin = id) => prepareBurst(id, bonder, skin).then(() => ready.get(id + ":" + (CALLERS.has(bonder) ? bonder : null) + ":" + skin)?.filming);
const burstReady = (id, bonder, skin = id) => { const entry = ready.get(id + ":" + (CALLERS.has(bonder) ? bonder : null) + ":" + skin); return entry?.art ? entry : null; };
// Another Bonder than the player's own has a portrait here and no recorded lines.
const myArt = who => { const art = summitArt(); return who === "player" ? art : { ...Object.fromEntries(Object.entries(art).filter(([k]) => !k.startsWith("you_"))), you_base: portraitOf(who) }; };
export const prepareSummit = (avatar, partner = null) => Promise.all([Promise.all([load(myArt(avatar)), warmWalker(avatar), partner ? warmCreature(partner).catch(() => {}) : null]).then(([art]) => gather({ ...art, mute: avatar !== "player", partner: partner && creature(partner), ...Object.fromEntries(Array.from({ length: 13 }, (_, i) => ["walk" + i, person(avatar, "up", i)])) })), loadFont(), ...Object.values(BEATS).filter(b => SECONDS[b.voice]).map(b => loadClip(VOICE + b.voice + ".mp3")), ...["summit", "soul", "coat", "uvee-fly", "roar", "struck", "unmade"].map(n => loadClip(SOUND + n + ".mp3"))]).then(([art]) => art);

// The enemy's drawing, trimmed to its edges, for the shapes in the finisher.
export function cutout(img) {
  if (!img?.width) return null; const k = Math.min(1, 700 / Math.max(img.width, img.height)), w = Math.round(img.width * k), h = Math.round(img.height * k), a = document.createElement("canvas"); a.width = w; a.height = h; const p = a.getContext("2d", { willReadFrequently: true }); p.drawImage(img, 0, 0, w, h);
  const data = p.getImageData(0, 0, w, h).data; let x0 = w, x1 = 0, y0 = h, y1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (data[(y * w + x) * 4 + 3] > 60) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 <= x0 || y1 <= y0) return null; const cut = document.createElement("canvas"); cut.width = x1 - x0 + 1; cut.height = y1 - y0 + 1; cut.getContext("2d").drawImage(a, -x0, -y0); return cut;
}

// Real buttons lie over the painted ones, so taps, keys and screen readers all work.
class Controls {
  constructor(host, label, tap) { this.root = document.createElement("div"); this.root.className = "movie-controls"; this.root.setAttribute("role", "group"); this.root.setAttribute("aria-label", label); this.live = document.createElement("p"); this.live.className = "movie-words"; this.live.setAttribute("aria-live", "polite"); this.root.append(this.live); host.append(this.root); this.buttons = new Map(); this.root.addEventListener("click", tap); }
  button(key, label, box, press) {
    let b = this.buttons.get(key); if (!b) { b = document.createElement("button"); b.type = "button"; b.addEventListener("click", event => { event.stopPropagation(); b.press(); }); this.buttons.set(key, b); this.root.append(b); }
    b.press = press; if (b.getAttribute("aria-label") !== label) b.setAttribute("aria-label", label); b.hidden = !box; if (box) { const style = `left:${box.x}px;top:${box.y}px;width:${box.w}px;height:${box.h}px`; if (b.style.cssText.replace(/\s/g, "") !== style.replace(/\s/g, "") + ";") b.style.cssText = style; } return b;
  }
  say(text) { if (this.live.textContent !== text) this.live.textContent = text; }
  remove() { this.root.remove(); }
}
const measureEdges = () => { const probe = document.createElement("i"); probe.style.cssText = "position:fixed;visibility:hidden;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)"; document.body.append(probe); const look = getComputedStyle(probe); setEdges(parseFloat(look.paddingTop) || 0, parseFloat(look.paddingBottom) || 0); probe.remove(); };

export class BurstMovie {
  // Returns null when there is nothing to play, so the fight simply carries on.
  static start(host, { id, skin = id, bonder, foe, battle, done }) { const entry = burstReady(id, bonder, skin); if (!entry) { prepareBurst(id, bonder, skin); return null; } return new BurstMovie(host, entry, { foe, battle, done }); }
  constructor(host, entry, { foe, battle, done }) {
    Object.assign(this, { host, entry, battle, done, foe: cutout(foe), t: 0, stops: [] }); this.kind = "burst"; measureEdges(); this.cut = entry.who ? 0 : CUES.hero - CUES.call; this.end = movieLength(entry.id, entry.skin); this.opens = movieOpens(entry.id, entry.skin);
    if (entry.film) this.startFilm();
    this.controls = new Controls(host, "Soul Burst", () => this.tap()); this.controls.button("skip", "Skip the Soul Burst movie", { x: 0, y: 0, w: 1, h: 1 }, () => this.finish()); duckMusic(.35); this.play(entry.sound, .75);
  }
  // Ask for playback now, while the tap that fired the burst still counts, and hold the first picture until its cue.
  startFilm() {
    const film = this.film = this.entry.film; this.end = filmLength(this.entry.id); this.opens = filmOpens(this.entry.id); this.filming = false; film.currentTime = 0;
    film.play().then(() => { if (this.over) return; if (!this.filming) { film.pause(); film.currentTime = 0; } }).catch(() => this.dropFilm());
  }
  // The device refused or the film stuck: before its cue the drawn movie takes over, after it the fight does.
  dropFilm() { if (!this.film || this.over) return; this.film.pause(); this.film = null; if (this.filming) return this.finish(); this.end = movieLength(this.entry.id, this.entry.skin); this.opens = movieOpens(this.entry.id, this.entry.skin); }
  updateFilm(before, dt) {
    const film = this.film, id = this.entry.id; if (this.t < CUES.hero) return;
    if (!this.filming) { this.filming = true; this.seen = -1; this.stuck = 0; this.stops.forEach(stop => stop(.12)); this.play(this.entry.filmClip, .9); film.play().catch(() => this.dropFilm()); }
    if (this.t >= this.opens && before >= this.opens) return;
    // The picture leads and the clock follows it.
    const now = film.currentTime; if (now > this.seen + .001) { this.seen = now; this.stuck = 0; this.t = CUES.hero + now; } else { this.stuck += dt; this.t = Math.min(this.t, CUES.hero + Math.max(0, now) + .05); if (film.ended) this.t = this.opens; else if (this.stuck > STALL) return this.dropFilm(); }
    if (this.t >= this.opens || film.ended) { this.t = Math.max(this.t, this.opens); film.pause(); }
  }
  play(clip, volume) { this.stops.push(playClip(clip, { volume })); }
  update(dt) {
    const before = this.t; this.t += dt;
    // Without a bonder the call shot is left out; the sound jumps with the picture.
    if (this.cut && before < CUES.call && this.t >= CUES.call) { this.t += this.cut; this.stops.forEach(stop => stop(.03)); this.stops = [playClip(this.entry.sound, { volume: .75, from: this.t })]; }
    if (before < CUES.voice && this.t >= CUES.voice && this.entry.voice && voicesEnabled()) this.play(this.entry.voice, 1);
    if (this.film) this.updateFilm(before, dt);
    if (this.t >= this.end) this.finish();
  }
  finish() { if (this.over) return; this.over = true; this.film?.pause(); if (this.t < this.opens) this.stops.forEach(stop => stop(.12)); forgetStill(); duckMusic(1); this.controls.remove(); this.done?.(); }
  tap() { if (this.t > .35) this.finish(); }
  draw(c, w, h) {
    drawBurstMovie(c, w, h, Math.min(this.t, this.end), { id: this.entry.id, skin: this.entry.skin, bonder: this.entry.who, art: this.entry.art, foe: this.foe, battle: this.battle, film: this.film && { draw: (p, pw, ph) => drawFilm(p, pw, ph, this.entry.id, this.film, this.film.currentTime), opens: this.opens, leave: FILM_LEAVE } });
    if (this.t < this.opens) { drawSkip(c, w, h, this.t, clamp01((this.t - .3) / .3) * .8); this.controls.button("skip", "Skip the Soul Burst movie", talkLayout(w, h).skip, () => this.finish()); } else this.controls.button("skip", "Skip the Soul Burst movie", null, () => {});
  }
}

// A told scene: its beats, and a picture drawn from the beat and the time inside it.
const SUMMIT = { kind: "summit", air: "summit", beats: BEATS, first: FIRST, yours: YOURS, length: id => beatLength(id, SECONDS), draw: drawSummit, cues: { climb: [["roar", .35], ["uvee-fly", 1.25]], strike: [["roar", .05], ["struck", .72]], fallen: [["unmade", 1.15]], release: [["soul", 1.45]], turn: [["coat", .38]], position: [["uvee-fly", .45]] } };
export class SummitScene {
  // `auto` moves on by itself, for filming.
  constructor(host, art, { done, auto = false } = {}, script = SUMMIT) {
    Object.assign(this, { host, art, done, auto, script, t: 0, stops: [], picked: -1, choice: -1 }); this.kind = script.kind; measureEdges(); this.controls = new Controls(host, "Story scene", () => this.tap()); duckMusic(0); this.air = () => {}; if (script.air) loadClip(SOUND + script.air + ".mp3").then(b => { if (!this.over) this.air = playClip(b, { volume: .5, loop: true }); }).catch(() => {}); this.enter(script.first);
  }
  enter(id) { this.stopVoice?.(); this.beat = id; this.u = 0; this.spoken = false; this.picked = -1; this.cues = this.script.cues[id]?.slice() || []; this.controls.say(""); }
  // Nobody has a voice in this scene yet (docs/gameplay/VOICES.md): then there is none to switch off.
  get read() { return !Object.values(this.script.beats).some(b => SECONDS[b.voice]); }
  get asking() { const b = this.script.beats[this.beat]; return Boolean(b.answers) && (b.quick !== undefined || this.waiting); }
  get waiting() { const b = this.script.beats[this.beat]; return Boolean(b.line) && !b.auto && this.u >= this.script.length(this.beat, this.art); }
  sound(name, volume = .7) { loadClip(SOUND + name + ".mp3").then(b => { if (!this.over) this.stops.push(playClip(b, { volume })); }); }
  update(dt) {
    this.t += dt; if (this.leaving >= 0) { this.leaving += dt; if (this.leaving >= this.away) this.close(); return; } this.u += dt; const b = this.script.beats[this.beat];
    while (this.cues.length && this.u >= this.cues[0][1]) this.sound(this.cues.shift()[0]);
    if (b.line && !this.spoken && this.u >= (b.say ?? 0)) { this.spoken = true; this.controls.say(b.line.name + ": " + b.line.text); if (b.voice && SECONDS[b.voice] && voicesEnabled() && !(this.art.mute && this.script.yours.has(this.beat))) { const asked = this.beat; loadClip(VOICE + b.voice + ".mp3").then(clip => { if (!this.over && this.beat === asked && voicesEnabled()) this.stopVoice = playClip(clip, { volume: 1 }); }); } }
    if (this.picked >= 0 && this.t >= this.pickedAt + .32) { this.enter(b.next[this.picked]); return; }
    const over = this.u >= this.script.length(this.beat, this.art); if (over && (!b.line || b.auto)) this.next(); else if (this.auto && over && this.u >= this.script.length(this.beat, this.art) + (b.answers ? 1.1 : .25)) b.answers ? this.answer(0) : this.next();
  }
  next() { const b = this.script.beats[this.beat]; if (b.answers) return; if (b.next) this.enter(b.next); else this.finish(); }
  answer(i) { if (this.picked < 0 && this.asking) { this.picked = this.choice = i; this.pickedAt = this.t; } }
  // One tap shows the whole line; the next one moves on.
  tap() { const b = this.script.beats[this.beat]; if (this.t < .4 || !b.line) return; if (this.script.yours.has(this.beat) && this.u > .5) return this.next(); if (b.auto || b.answers && (this.waiting || b.quick !== undefined)) return; if (this.waiting) this.next(); else if (this.u > (b.say ?? 0) + .15) { this.stopVoice?.(); this.u = this.script.length(this.beat, this.art); } }
  toggleVoice() { const on = !voicesEnabled() || !soundEnabled(); setVoices(on); if (on && !soundEnabled()) setSound(true); if (!on) this.stopVoice?.(); }
  // Out of a scene the picture goes dark while its sound dies away. The world then comes back out of that
  // dark (`unveil`, main.js) with its own music. Skipping does the same, only quicker.
  finish(quick = this.t < this.away + 1) { if (this.over) return; this.over = true; this.away = quick ? .35 : .95; this.leaving = 0; this.stopVoice?.(.15); this.air(this.away + .5); this.stops.forEach(stop => stop(this.away + .2)); this.controls.remove(); }
  close() { if (this.closed) return; this.closed = true; fadeMusic(1, 1.6); this.done?.(this.choice); }
  draw(c, w, h) {
    const b = this.script.beats[this.beat], voice = voicesEnabled() && soundEnabled(), answers = this.asking ? b.answers : [], place = talkLayout(w, h, answers.length, b.line?.text || "", false, this.script.column), talking = b.line && !this.read && this.u >= (b.say ?? 0) - .15;
    this.script.draw(c, w, h, this.beat, this.u, this.t, { art: this.art, voice, seconds: SECONDS, read: this.read, waiting: this.waiting, picked: this.picked, ...this.extra }); drawSkip(c, w, h, this.t, clamp01((this.t - .8) / .5));
    const dark = Math.max(1 - clamp01(this.t / .45), this.leaving >= 0 ? clamp01(this.leaving / (this.away * .9)) : 0); if (dark > 0) { c.fillStyle = `rgba(5,5,16,${dark})`; c.fillRect(0, 0, w, h); } if (this.over) return;
    this.controls.button("skip", "Skip the scene", place.skip, () => this.finish(true)); const m = place.mic, r = Math.max(m.r, 22);
    this.controls.button("voice", voice ? "Turn voices off" : "Turn voices on", talking ? { x: m.x - r, y: m.y - r, w: r * 2, h: r * 2 } : null, () => this.toggleVoice());
    for (let i = 0; i < 3; i++) this.controls.button("answer" + i, answers[i] || "Answer", answers[i] ? place.answers[i] : null, () => this.answer(i));
  }
}
// The first meeting with Lucian. Its opening is a film; where that can't play, two drawings tell it.
const LUCIAN = { kind: "gate", air: "gate", beats: GATE.BEATS, first: GATE.FIRST, yours: GATE.YOURS, length: (id, art) => GATE.beatLength(id, SECONDS, Boolean(art.film)), draw: GATE.drawGate, column: GATE.COLUMN, cues: {} };
export const prepareGate = avatar => Promise.all([load(avatar === "player" ? GATE.gateArt() : { ...Object.fromEntries(Object.entries(GATE.gateArt()).filter(([k]) => !k.startsWith("you_"))), you_base: portraitOf(avatar) }), loadBook("/v2/assets/cinema/film/lucian.book").catch(() => null), loadFont(), ...Object.values(GATE.BEATS).map(b => SECONDS[b.voice] ? loadClip(VOICE + b.voice + ".mp3").catch(() => null) : null)]).then(([art, film]) => ({ ...gather(art), mute: avatar !== "player", film }));
export class GateScene extends SummitScene {
  constructor(host, art, { done, auto = false, light = "" } = {}) { super(host, art, { done, auto }, LUCIAN); this.extra = { light, film: art.film }; if (art.film) this.sound(filmSound("lucian"), .9); }
  tap() { if (this.beat === "film" || this.beat === "hold") return; super.tap(); }
  close() { super.close(); this.art.film?.close(); }
}
