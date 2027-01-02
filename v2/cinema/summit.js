// "The Observation Terrace" · the first meeting with Erix and Uvee.
// Painted sky, painted summit and drawn key frames; the camera, wind, light,
// turning, lip-sync and flight are code. drawSummit is a pure function of time
// inside a beat, so the player decides when each spoken line moves on.
import { TAU, clamp01, mix, phase, smooth, easeOut, easeIn, easeOutBack, pulse, rand } from "../fx/kit.js";
import { sway } from "./warp.js";
import { twos, shake, flat, glow, radial, streaks, pin, solid } from "./shots.js";
import { drawFace, mouthAt, blinking, FACE_ART } from "./face.js";
import { drawTalk } from "./talk.js";
import { drawCel, MONARI_FRAME } from "../cel-format.mjs";
import { MOUTHS } from "./voices.js";
const dir = "/v2/assets/cinema/summit/", two = n => String(n).padStart(2, "0"), eight = [1, 2, 3, 4, 5, 6, 7, 8];
// The player's own walk frames (walk0 to walk12) are added by whoever plays the scene.
export const summitArt = () => ({ sky: dir + "sky.webp", cliff: dir + "cliff.webp", ...Object.fromEntries(eight.map(i => ["erix" + i, dir + "erix/" + two(i) + ".webp"])), ...Object.fromEntries(eight.map(i => ["uvee" + i, dir + "uvee/" + two(i) + ".webp"])), ...Object.fromEntries([1, 2, 3, 4].map(i => ["beast" + i, dir + "beast/" + two(i) + ".webp"])), ...Object.fromEntries(Object.entries(FACE_ART).map(([k, v]) => ["face_" + k, v])), ...Object.fromEntries(["base", "half", "open", "blink"].map(k => ["you_" + k, dir + "player/" + k + ".webp"])) });
// Beats with a line wait for a tap once the line is over. A beat with answers offers
// them when its line is done; the answer is then spoken by the player, close up, and
// Erix replies to that.
// The player walks in on the end of a fight, asks about it, and hears why (creator, Jan 2): some are
// corrupt by nature, some are used and abused. Erix admits that one of them could turn back, and that
// he won't take the chance. That is what the two of them fight about.
// Written in one piece, from the first word to the last (creator, Jan 2: "You just got to do it all
// fresh so it sounds like congruent"). Change one line, and read the whole talk out loud again. The
// recordings are made in one piece too: docs/gameplay/VOICES.md.
const his = (voice, say, text, next, more) => ({ voice: "terrace-" + voice, say, line: { name: "Erix", text }, next, ...more }), mine = (voice, say, text, next, more) => ({ voice: "terrace-" + voice, say, line: { name: "You", text }, auto: true, next, ...more });
export const BEATS = {
  climb: { seconds: 3.1, next: "strike" },
  strike: { seconds: 3.0, next: "fallen" },
  fallen: { seconds: 3.5, next: "release" },
  release: his("go-home", 1.15, "Go home.", "turn", { seconds: 3.8, auto: true }),
  turn: { seconds: 1.75, next: "stare" },
  stare: his("stare", .25, "How long have you been standing there?", ["why", "sorry"], { answers: ["Why did you do that?", "Sorry. I didn’t mean to sneak up on you."] }),
  why: mine("why", .20, "Why did you do that? It was already down!", "minute"),
  minute: his("minute", .25, "It was down. It wasn’t done. Give it a minute, and it’s up again, and somebody gets hurt.", "corrupt"),
  sorry: mine("sorry", .20, "Sorry! I didn’t mean to sneak up on you.", "heard"),
  heard: his("heard", .25, "You didn’t. Uvee heard you ten minutes ago. You want to know what I did to it. So ask.", "what"),
  what: mine("what", .20, "Okay. What did you do to it?", "corrupt"),
  corrupt: his("corrupt", .30, "I sent it back to where it came from. It was corrupt.", "means"),
  means: mine("means", .15, "Corrupt? What does that mean?", "rotten"),
  rotten: his("rotten", .35, "Some of them are born that way.", "used"),
  used: his("used", .25, "Others were good, until somebody used them and hurt them.", "left"),
  left: his("left", .35, "Do that to them long enough, and there’s nothing good left.", "ask"),
  ask: { quick: .2, line: { name: "Erix", text: "…" }, answers: ["It could have healed.", "It was just under a bad influence!"], next: ["heal", "influence"] },
  heal: mine("heal", .15, "Then it could have healed! You didn’t even give it a chance.", "maybe"),
  influence: mine("influence", .15, "So it was just under a bad influence! It could have been good again!", "maybe"),
  maybe: his("maybe", .55, "…Maybe. With somebody better to look after it, maybe one in ten comes back.", "nine"),
  nine: his("nine", .35, "I’ve seen what the other nine do. I’m not taking that chance.", "door"),
  door: his("door", .35, "My brother would. He thinks that light is a door. I think it’s the way home.", "who"),
  who: mine("who", .15, "Your brother? Is he here?", "never"),
  never: his("never", .45, "No. And you don’t want to meet him.", "last"),
  last: { quick: .2, line: { name: "Erix", text: "…" }, answers: ["You don’t get to decide that.", "Is somebody waiting for them?", "Let me help the next one."], next: ["argue", "waiting", "help"] },
  argue: mine("argue", .15, "You don’t get to decide that for all of them!", "somebody"),
  somebody: his("somebody", .25, "Somebody has to. I don’t see anybody else up here.", "show"),
  waiting: mine("waiting", .20, "Is somebody waiting for them at home?", "home"),
  home: his("home", .45, "Everybody has somebody waiting for them. That’s the only reason I do this.", "show"),
  help: mine("help", .15, "Then let me help the next one. If I can’t do it, you can send it home.", "first"),
  first: his("first", .25, "You? You’d be the first one it hurts.", "show"),
  show: his("show", .40, "You really believe you can save them, don’t you? Fine. Beat me first, and then we’ll talk.", "position"),
  position: his("position", .10, "Uvee. Take position.", "ready", { seconds: 2.75, auto: true }),
  ready: mine("ready", .35, "All right, partner. Let’s show them what we’ve got!", null, { seconds: 3.75 }),
};
export const YOURS = new Set(Object.keys(BEATS).filter(id => BEATS[id].line?.name === "You"));
export const FIRST = "climb";
export const beatLength = (id, voiceSeconds = {}) => { const b = BEATS[id]; return b.seconds ?? (b.voice ? b.say + (voiceSeconds[b.voice] ?? b.line.text.length * .055) + .35 : .5); };

/* ── The painted world ── */
const soft = new WeakMap();
// A tiny copy scaled back up reads as a lens blur, without canvas filters.
export function blurred(img) { if (!soft.has(img)) { let a = img; for (const n of [320, 90]) { const l = document.createElement("canvas"); l.width = n; l.height = Math.round(n * img.height / img.width); const p = l.getContext("2d"); p.imageSmoothingQuality = "high"; p.drawImage(a, 0, 0, l.width, l.height); a = l; } const up = document.createElement("canvas"); up.width = 360; up.height = Math.round(360 * img.height / img.width); const p = up.getContext("2d"); p.imageSmoothingQuality = "high"; p.drawImage(a, 0, 0, up.width, up.height); soft.set(img, up); } return soft.get(img); }
const RIFT = [.632, .36];
function sky(c, w, h, art, t, { fx = .5, fy = .5, zoom = 1, blur = false, live = true } = {}) {
  const img = art.sky, s = Math.max(w / img.width, h / img.height) * zoom, W = img.width * s, H = img.height * s, x = Math.min(0, Math.max(w - W, w / 2 - fx * W)), y = Math.min(0, Math.max(h - H, h / 2 - fy * H));
  c.drawImage(blur ? blurred(img) : live ? sway(img, t, { rigid: [.5, -.35, 1.2, .42], amount: .0034, speed: .9, size: 1800 }) : img, x, y, W, H);
  const point = ([px, py]) => [x + px * W, y + py * H]; 
  // The rift breathes.
  const [rx, ry] = point(RIFT), beat = .5 + .5 * Math.sin(t * 1.9) + .25 * Math.sin(t * 7.3); glow(c, rx, ry, H * .26, "150,200,255", .16 + .10 * beat); glow(c, rx, ry + H * .02, H * .11, "235,190,255", .20 + .14 * beat);
  return { point, W, H };
}
function motes(c, w, h, t, count = 26, color = "255,226,180") { c.save(); c.globalCompositeOperation = "lighter"; for (let i = 0; i < count; i++) { const k = (rand(i, 1) + t * mix(.03, .10, rand(i, 2))) % 1, x = (rand(i, 3) * 1.2 + t * .04 * mix(.4, 1, rand(i, 6))) % 1.2 - .1, y = 1.05 - k * 1.1, a = pulse(k) * mix(.25, .9, rand(i, 4)); c.fillStyle = `rgba(${color},${a})`; c.beginPath(); c.arc(x * w + Math.sin(t + i) * 9, y * h, Math.min(w, h) * mix(.0015, .006, rand(i, 5)), 0, TAU); c.fill(); } c.restore(); }
function wind(c, w, h, t, alpha = .3) { c.save(); c.strokeStyle = "#fff"; c.lineCap = "round"; for (let i = 0; i < 7; i++) { const k = (rand(i, 2) + t * mix(.25, .5, rand(i, 3))) % 1.5 - .25, y = h * mix(.08, .86, rand(i, 1)), len = w * mix(.18, .42, rand(i, 4)), x = k * w * 1.3 - len; c.globalAlpha = alpha * pulse(clamp01((k + .25) / 1.5)); c.lineWidth = Math.min(w, h) * .0024; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + len * .35, y - h * .012, x + len * .6, y + h * .016, x + len, y - h * .004); c.stroke(); } c.restore(); }
function bars(c, w, h, k = 1) { const b = h * (w > h ? .075 : .055) * k; c.fillStyle = "#05060f"; c.fillRect(0, 0, w, b); c.fillRect(0, h - b, w, b + 1); }
// The summit, with a named point of the painting pinned to the screen.
function cliff(c, art, px, py, x, y, W) { const H = W * art.cliff.height / art.cliff.width; c.drawImage(art.cliff, x - px * W, y - py * H, W, H); return ([a, b]) => [x + (a - px) * W, y + (b - py) * H]; }
const ERIX_LIVE = { rigid: [.42, .47, .13, .52], amount: .016, speed: 6 }, UVEE_LIVE = { rigid: [.42, .27, .16, .27], amount: .016, speed: 3.4 };
// Feet on (x, y). The drawings are 710 tall on a 760 frame.
function erix(c, art, n, x, y, tall, t, live = 1) { const s = tall / 710, img = art["erix" + n]; c.drawImage(live ? sway(img, t, { ...ERIX_LIVE, amount: ERIX_LIVE.amount * live }) : img, x - 270 * s, y - 750 * s, 640 * s, 760 * s); }
// Uvee's head is at (x, y).
function uvee(c, art, n, x, y, tall, t, { flip = false, rot = 0 } = {}) { const s = tall / 640, img = sway(art["uvee" + n], t, n === 8 ? { rigid: [.24, .28, .22, .2], amount: .014, speed: 7 } : UVEE_LIVE); c.save(); c.translate(x, y); c.rotate(rot); if (flip) c.scale(-1, 1); const [ax, ay] = n === 8 ? [190, 260] : [300, 130]; c.drawImage(img, -ax * s, -ay * s, 760 * s, 760 * s); c.restore(); }
// The corrupted one: 1 charging, 2 thrown back, 3 beaten, 4 itself again. 900 x 760 frames, feet at 740, looking left.
function beast(c, art, n, x, y, tall, t, { rot = 0, fill = "" } = {}) { const s = tall / 620, img = fill ? solid(art["beast" + n], fill) : art["beast" + n]; c.save(); c.translate(x, y); c.rotate(rot); if (!fill && n < 4) for (let i = 0; i < 9; i++) { const q = (rand(i, 1) + t * mix(.25, .5, rand(i, 2))) % 1; glow(c, (rand(i, 3) - .35) * tall * .8 + q * tall * .12, -tall * (.55 + q * .55), tall * mix(.07, .15, rand(i, 4)), n === 3 ? "70,40,110" : "60,10,80", .5 * pulse(q)); } c.drawImage(img, -450 * s, -740 * s, 900 * s, 760 * s); c.restore(); }
function shadow(c, x, y, r, a = .35) { c.save(); c.globalAlpha = a; c.fillStyle = "#1b1030"; c.beginPath(); c.ellipse(x, y, r, r * .22, 0, 0, TAU); c.fill(); c.restore(); }
// A freed SoulSprite: a small light with ears and a tail of itself behind it.
function soul(c, path, k, U, t, fade = 1) {
  if (k <= 0 || fade <= 0) return; const [x, y] = path(k), s = U * .022 * mix(1.25, .45, k); c.save(); c.globalAlpha = fade; c.globalCompositeOperation = "lighter";
  for (let i = 26; i > 0; i--) { const q = k - i * .011; if (q <= 0) continue; const [a, b] = path(q); c.fillStyle = `rgba(${i % 3 ? "150,215,255" : "255,200,250"},${.55 * (1 - i / 26)})`; c.beginPath(); c.arc(a + Math.sin(t * 9 + i) * s * .3, b, s * (1 - i / 28) * .8, 0, TAU); c.fill(); }
  glow(c, x, y, s * 7, "170,225,255", .9); c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); for (const side of [-1, 1]) { c.beginPath(); c.moveTo(x + side * s * .2, y - s * .7); c.quadraticCurveTo(x + side * s * 1.1, y - s * 2.3, x + side * s * .95, y - s * .3); c.fill(); } c.restore();
}

/* ── The shots ── */
function wideShot(c, w, h, t, art, cam) {
  const wide = w > h, U = Math.min(w, h), view = sky(c, w, h, art, t, { fx: mix(.62, .56, cam.settle), fy: cam.look, zoom: (wide ? 1 : 1.22) * cam.push });
  const W = (wide ? 1.16 : 2.25) * w * cam.push, at = cliff(c, art, .60, .50, w * (wide ? .56 : .56) + cam.x * w, h * (wide ? .64 : .725) + cam.drop * h, W), tall = (wide ? .27 : .165) * h * cam.push, [ex, ey] = at([.60, .515]);
  return { view, at, tall, ex, ey, U };
}
const shots = {
  release(c, w, h, now, t, art) {
    const u = now + 1.6, look = 1, s = wideShot(c, w, h, t, art, { look: mix(.24, w > h ? .56 : .60, look), settle: look, drop: (1 - look) * .95, x: 0, push: mix(1, 1.05, phase(u, 2.2, 5.4)) }), { ex, ey, tall, U, view } = s;
    motes(c, w, h, t); shadow(c, ex, ey, tall * .24); erix(c, art, 1, ex, ey, tall, t); uvee(c, art, 1, ex + tall * .62, ey - tall * .86 + Math.sin(t * 2) * tall * .03, tall * .66, t);
    const [rx, ry] = view.point([RIFT[0], RIFT[1] + .16]), sx = ex - tall * .22, sy = ey - tall * .62, rise = easeIn(phase(u, 3.05, 4.65)), path = k => { const q = k; return [mix(sx, rx, smooth(q)) - Math.sin(q * 5.2) * U * .10 * (1 - q), mix(sy, ry, q)]; };
    if (u > 1.9) { const held = easeOut(phase(u, 1.9, 2.4)); soul(c, k => rise > 0 ? path(k * rise) : [sx, sy + Math.sin(t * 4) * tall * .02], rise > 0 ? 1 : held, U, t, held * (1 - phase(u, 4.6, 4.8))); }
    const flash = phase(u, 4.62, 5.3); if (flash > 0 && flash < 1) { glow(c, rx, ry, h * mix(.08, .40, easeOut(flash)), "200,225,255", 1 - flash); c.save(); c.globalAlpha = 1 - flash; c.strokeStyle = "#e6f4ff"; c.lineWidth = U * .006 * (1 - flash); c.beginPath(); c.ellipse(rx, ry, U * .6 * easeOut(flash), U * .22 * easeOut(flash), 0, 0, TAU); c.stroke(); c.restore(); }
    wind(c, w, h, t); bars(c, w, h);
  },
  // Up the last steps, and into the end of somebody else's fight.
  climb(c, w, h, u, t, art) {
    const wide = w > h, q = smooth(phase(u, 0, 3.1)), { at, ex, ey, tall } = wideShot(c, w, h, t, art, { look: wide ? .58 : .62, settle: 1, drop: wide ? .06 : .02, x: wide ? mix(.03, -.02, q) : mix(-.10, -.16, q), push: mix(1.30, 1.50, q) });
    const size = tall * 1.05, [bx, by] = at([.735, .52]), angry = Math.sin(t * 13) * tall * .008; motes(c, w, h, t);
    shadow(c, bx, by, size * .5); beast(c, art, 1, bx + angry, by - Math.abs(Math.sin(u * 7)) * tall * .02, size, t); shadow(c, ex, ey, tall * .24); erix(c, art, 1, ex, ey, tall, t);
    // Uvee circles it, too fast to follow.
    const turn = u * 3.6, X = bx + Math.cos(turn) * size * .8, Y = by - size * .72 + Math.sin(turn) * size * .30, left = Math.sin(turn) > 0; for (let i = 4; i >= 0; i--) { const a = turn - i * .16; c.save(); c.globalAlpha = i ? .13 : 1; uvee(c, art, 8, i ? bx + Math.cos(a) * size * .8 : X, i ? by - size * .72 + Math.sin(a) * size * .30 : Y, tall * .62, t, { flip: !left }); c.restore(); }
    c.save(); c.strokeStyle = "#e9dcff"; c.lineCap = "round"; for (let i = 0; i < 3; i++) { const a = turn - .5 - i * .9; c.globalAlpha = .55 - i * .15; c.lineWidth = tall * .016; c.beginPath(); c.ellipse(bx, by - size * .66, size * .8, size * .30, 0, a - .7, a); c.stroke(); } c.restore();
    // The player comes up the steps, nearest the camera, and stops.
    const step = easeOut(phase(u, 0, 1.75)), walking = u < 1.6, frame = walking ? 1 + Math.floor(u * 11) % 12 : 0, img = art["walk" + frame], ph = h * (wide ? .74 : .44), x = w * mix(wide ? .05 : -.02, wide ? .19 : .20, step), y = h * mix(1.26, wide ? 1.10 : 1.02, step) + (walking ? Math.abs(Math.sin(u * 11 * Math.PI / 6)) * -h * .006 : 0);
    c.save(); c.globalAlpha = .55; c.drawImage(solid(img, "#ffcf9a"), x - ph / 3 + ph * .009, y - ph - ph * .004, ph * 2 / 3, ph); c.restore(); c.drawImage(img, x - ph / 3, y - ph, ph * 2 / 3, ph);
    wind(c, w, h, t); flat(c, w, h, "#05060f", 1 - phase(u, 0, .6)); bars(c, w, h);
  },
  // It charges at Erix. He doesn't move, because he doesn't have to.
  strike(c, w, h, u, t, art) {
    const wide = w > h, U = Math.min(w, h), HIT = 1.16, DOWN = 2.12, tall = h * (wide ? .79 : .54), ground = h * (wide ? .89 : .80), ex = w * (wide ? .15 : .14), size = tall * (wide ? .68 : .52), hold = u > HIT && u < HIT + .12, v = hold ? HIT : u > HIT ? u - .12 : u;
    const hit = phase(v, HIT, HIT + .55), fall = phase(v, HIT + .55, DOWN - .12), down = v >= DOWN - .12, [jx, jy] = u > HIT && u < HIT + .45 ? shake(t, U * .035 * (1 - phase(u, HIT, HIT + .45))) : down && u < DOWN + .4 ? shake(t, U * .025 * (1 - phase(u, DOWN, DOWN + .4))) : [0, 0];
    c.save(); c.translate(jx, jy); sky(c, w, h, art, t, { fx: .60, fy: .60, zoom: 1.5, blur: true }); cliff(c, art, .56, .515, ex, ground, tall * (wide ? 3.5 : 3.9)); glow(c, w * .7, h * .36, h * .4, "255,190,140", .28);
    const near = w * (wide ? .46 : .55), far = w * (wide ? .74 : .74), bx = v < HIT ? mix(w * 1.28, near, smooth(phase(v, .10, HIT))) : mix(near, far, easeOut(hit)), by = ground + h * .015 - (v < HIT ? Math.abs(Math.sin(v * 15)) * size * .07 : pulse(hit * .5 + fall * .5) * size * .26), n = v < HIT ? 1 : down ? 3 : 2;
    if (v < HIT) streaks(c, w, h, t, 0, 8, { alpha: .35, count: 30, speed: 4 }); shadow(c, bx, ground + h * .015, size * .55, .4); beast(c, art, n, bx, by, size, t, { rot: n === 2 ? .10 * easeOut(hit) : 0 });
    if (v < HIT) for (let i = 0; i < 7; i++) { const k = (v * 2.4 + i / 7) % 1; c.save(); c.globalAlpha = .5 * (1 - k); c.fillStyle = "#b9a08c"; c.beginPath(); c.arc(bx + size * (.35 + k * .7), ground - k * size * .16, size * .05 * (1 + k * 1.5), 0, TAU); c.fill(); c.restore(); }
    shadow(c, ex, ground, tall * .2, .4); erix(c, art, 1, ex, ground, tall, t, v > HIT - .1 ? 1.9 : 1.1);
    // Uvee comes over his shoulder and goes straight through it.
    const fly = phase(v, HIT - .34, HIT + .30), path = k => [mix(-w * .15, w * 1.2, k), h * mix(wide ? .18 : .30, wide ? .60 : .62, smooth(Math.min(1, k * 1.7)))]; if (fly > 0 && fly < 1) for (let i = 5; i >= 0; i--) { const k = fly - i * .045; if (k < 0) continue; const [X, Y] = path(k); c.save(); c.globalAlpha = i ? .14 : 1; uvee(c, art, 8, X, Y, tall * .58, t, { flip: true, rot: .16 }); c.restore(); }
    if (v >= HIT - .02) { const k = phase(u, HIT, HIT + .5), a = 1 - k; if (a > 0) { const X = near + size * .02, Y = ground - size * .5; glow(c, X, Y, size * mix(.5, 1.2, easeOut(k)), "225,205,255", a); c.save(); c.globalAlpha = a; c.globalCompositeOperation = "lighter"; c.strokeStyle = "#fff"; c.lineCap = "round"; for (let i = 0; i < 12; i++) { const g = i / 12 * TAU + .2, r0 = size * mix(.1, .55, easeOut(k)), r1 = r0 + size * mix(.5, .12, k) * mix(.5, 1, rand(i, 4)); c.lineWidth = size * .022 * a; c.beginPath(); c.moveTo(X + Math.cos(g) * r0, Y + Math.sin(g) * r0); c.lineTo(X + Math.cos(g) * r1, Y + Math.sin(g) * r1); c.stroke(); } c.restore(); }
      for (let i = 0; i < 16; i++) { const g = phase(v, HIT, HIT + mix(.5, 1.1, rand(i, 2))); if (g <= 0 || g >= 1) continue; const X = near + (rand(i, 1) * 1.5 - .2) * size * easeOut(g), Y = ground - size * .5 - pulse(g * .62) * size * mix(.3, .9, rand(i, 3)) + g * size * .4, r = size * mix(.012, .036, rand(i, 5)); c.save(); c.translate(X, Y); c.rotate(g * 9 + i); c.fillStyle = i % 3 ? "#8d877f" : "#8a4fd0"; c.beginPath(); c.moveTo(-r, -r * .6); c.lineTo(r, -r); c.lineTo(r * .7, r); c.lineTo(-r * .8, r * .7); c.fill(); c.restore(); } }
    if (down) for (let i = 0; i < 12; i++) { const k = phase(u, DOWN, DOWN + .8); if (k >= 1) break; const s = i % 2 ? 1 : -1; c.save(); c.globalAlpha = .55 * (1 - k); c.fillStyle = "#c9b09a"; c.beginPath(); c.arc(bx + s * size * (.25 + easeOut(k) * mix(.2, .8, rand(i, 7))), ground - k * size * .14 * rand(i, 8), size * .07 * (1 + k), 0, TAU); c.fill(); c.restore(); }
    wind(c, w, h, t, .5); c.restore(); if (hold) flat(c, w, h, "#fff", .55); bars(c, w, h);
  },
  // Beaten. The red goes out of its eyes, and then there is only light.
  fallen(c, w, h, u, t, art) {
    const wide = w > h, q = easeOut(phase(u, 0, 3.5)), size = h * (wide ? .60 : .265) * mix(1, 1.06, q), ground = h * (wide ? .86 : .70), bx = w * (wide ? .60 : .66), calm = smooth(phase(u, .55, 1.1)), light = smooth(phase(u, 1.25, 2.25)), gone = phase(u, 2.15, 3.05);
    sky(c, w, h, art, t, { fx: .60, fy: .56, zoom: mix(1.5, 1.56, q), blur: true }); cliff(c, art, .66, .512, bx, ground, size * (wide ? 6.2 : 7.6)); shadow(c, bx, ground, size * .52 * (1 - gone), .4); glow(c, bx, ground - size * .42, size * mix(.5, 1.15, light), "214,190,255", .15 + .7 * light * (1 - gone));
    const y = ground + Math.sin(t * 5) * size * .006 * (1 - calm); if (gone < 1) { c.save(); c.globalAlpha = 1 - gone; if (calm < 1 && light < 1) beast(c, art, 3, bx, y, size, t); if (calm > 0 && light < 1) { c.save(); c.globalAlpha *= calm; beast(c, art, 4, bx, y, size, t); c.restore(); } if (light > 0) { c.save(); c.globalAlpha *= light; beast(c, art, 4, bx, y, size, t, { fill: "#f6efff" }); c.restore(); } c.restore(); }
    // Flake by flake it rises and gathers into one small light.
    const home = [bx - size * .18, ground - size * .74]; c.save(); c.globalCompositeOperation = "lighter"; for (let i = 0; i < 70; i++) { const from = 1.35 + rand(i, 1) * 1.1, k = phase(u, from, from + .95); if (k <= 0 || k >= 1) continue; const x0 = bx + (rand(i, 2) - .5) * size * .95, y0 = ground - rand(i, 3) * size * .68, e = smooth(k), X = mix(x0, home[0], easeIn(k)) + Math.sin(k * 6 + i) * size * .05 * (1 - k), Y = mix(y0, home[1], e) - pulse(k) * size * .10; c.globalAlpha = pulse(Math.min(1, k * 1.15)); c.fillStyle = i % 3 ? "#dccbff" : "#ffffff"; c.beginPath(); c.arc(X, Y, size * mix(.006, .017, rand(i, 4)), 0, TAU); c.fill(); } c.restore();
    const born = phase(u, 2.0, 2.9); if (born > 0) soul(c, () => [home[0], home[1] + Math.sin(t * 4) * size * .012], 1, Math.min(w, h) * 1.6 * easeOut(born), t, easeOut(born));
    // Erix's back at the edge of the picture, and Uvee, who can't look.
    const tall = h * (wide ? 1.30 : .80); erix(c, art, 1, w * (wide ? .13 : .03), h * (wide ? 1.34 : 1.06), tall, t, 1.1); uvee(c, art, u > 1.2 ? 6 : 5, w * (wide ? .30 : .46), h * (wide ? .30 : .20) + Math.sin(t * 2) * h * .008, tall * (wide ? .34 : .28), t);
    motes(c, w, h, t, 20, "220,200,255"); wind(c, w, h, t, .3); bars(c, w, h);
  },
  // What he has seen: one that was born like this, and one that was made like this.
  rotten(c, w, h, u, t, art, state) {
    const wide = w > h, TURN = 0, second = state.second, k = second ? phase(u, 0, 5) : phase(u, 0, 3), size = h * (wide ? .66 : .285) * mix(1, 1.09, easeOut(k)), x = w * .5, y = h * (wide ? .64 : .60); flat(c, w, h, "#0d0616"); glow(c, x, y - size * .45, size * .95, second ? "92,52,140" : "150,24,44", .75); radial(c, w, h, x, y - size * .45, twos(t), { alpha: second ? .05 : .12, inner: .42, count: 50, color: second ? "#b79be8" : "#ff6b6b" });
    for (let i = 0; i < 16; i++) { const q = (rand(i, 1) + t * mix(.10, .22, rand(i, 2))) % 1; glow(c, x + (rand(i, 3) - .5) * size * 1.5, y - q * size * 1.1, size * mix(.12, .30, rand(i, 4)), "46,14,70", .5 * pulse(q)); }
    const [jx, jy] = second ? [0, 0] : shake(t, h * .008); beast(c, art, second ? 3 : 1, x + jx, y + jy, size, t);
    if (second) { c.save(); c.strokeStyle = "#1a0f26"; c.lineCap = "round"; for (const [a, b, r] of [[-.55, -.78, .10], [.62, -.70, -.12], [-.62, -.22, .05], [.66, -.18, -.06]]) { const pull = Math.sin(t * 3 + a * 9) * size * .012, X0 = x + a * size * 1.6, Y0 = y + b * size * 1.25, X1 = x + r * size, Y1 = y - size * .36; for (const [lw, col] of [[.040, "#120a1c"], [.022, "#6d5a8c"]]) { c.lineWidth = size * lw; c.strokeStyle = col; c.setLineDash([size * .055, size * .035]); c.beginPath(); c.moveTo(X0, Y0); c.quadraticCurveTo((X0 + X1) / 2 + pull, (Y0 + Y1) / 2 + pull * 2, X1, Y1); c.stroke(); } } c.restore(); }
    flat(c, w, h, "#fff", .7 * (1 - phase(u, TURN, TURN + .16)) * (second ? 1 : 0)); const g = c.createRadialGradient(w / 2, h * .45, Math.min(w, h) * .3, w / 2, h * .5, Math.max(w, h) * .68); g.addColorStop(0, "rgba(5,2,12,0)"); g.addColorStop(1, "rgba(5,2,12,.92)"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  },
  turn(c, w, h, u, t, art) {
    const wide = w > h, q = phase(u, 0, 1.75), go = u - .42, f = go < 0 ? 0 : Math.min(7, Math.floor(go * 11)), push = mix(1, 1.10, easeOut(q)) * (1 + .10 * easeIn(phase(u, 1.45, 1.75)));
    sky(c, w, h, art, t, { fx: .56 - .06 * easeOut(phase(u, .42, 1.1)), fy: .60, zoom: 1.5 * push, blur: true });
    const tall = h * (wide ? 1.18 : .70) * push, x = w * (wide ? .46 : .41), y = h * (wide ? 1.36 : .905) * mix(1, 1.02, push - 1); cliff(c, art, .56, .515, x, y, tall * (wide ? 4.0 : 4.4));
    glow(c, w * .62, h * .34, h * .40, "255,190,140", .35); shadow(c, x, y, tall * .22, .4);
    const n = go < .10 ? 1 : go < .22 ? 2 : go < .30 ? 3 : go < .38 ? 4 : go < .46 ? 5 : 5; uvee(c, art, n, wide ? x + tall * .34 : w * .80, y - tall * (wide ? .83 : .97) + Math.sin(t * 2) * tall * .015, tall * (wide ? .46 : .36), t);
    erix(c, art, f + 1, x, y, tall, t, go > 0 && go < .7 ? 1.9 : 1.1);
    // The coat cracks in the wind as he comes round.
    const whip = pulse(phase(u, .42, .95)); if (whip > 0) { c.save(); c.globalAlpha = whip * .8; c.strokeStyle = "#fff"; c.lineCap = "round"; for (let i = 0; i < 5; i++) { const r = tall * mix(.17, .34, rand(i, 2)), a = mix(2.7, -.4, phase(u, .42 + i * .02, .9 + i * .02)); c.lineWidth = tall * .004 * mix(.6, 1.6, rand(i, 3)); c.beginPath(); c.ellipse(x + tall * .03, y - tall * mix(.22, .52, rand(i, 1)), r, r * .24, -.08, a, a + 1.1); c.stroke(); } c.restore(); }
    wind(c, w, h, t, .5); motes(c, w, h, t, 18); bars(c, w, h);
  },
  close(c, w, h, u, t, art, state) {
    const wide = w > h, q = easeOut(phase(u, 0, 5)); sky(c, w, h, art, t, { fx: mix(.52, .56, q), fy: .52, zoom: 1.55, blur: true }); motes(c, w, h, t, 16);
    const span = (wide ? h * 1.14 : h * .90) * 2720 / 1530 * mix(1, 1.06, q), bob = Math.sin(t * 1.3) * h * .002; drawFace(c, art.face, w * (wide ? .73 : .49) - (wide ? 0 : .025 * span) - w * .01 * q, h * (wide ? .45 : .415) + bob, span, t, state); wind(c, w, h, t, .35);
    if (!wide) { const g = c.createLinearGradient(0, h * .74, 0, h * .885); g.addColorStop(0, "rgba(8,10,26,0)"); g.addColorStop(1, "rgba(8,10,26,1)"); c.fillStyle = g; c.fillRect(0, h * .74, w, h * .26); }
  },
  uvee(c, w, h, u, t, art, state) {
    const wide = w > h, q = easeOut(phase(u, 0, 4.5)), view = sky(c, w, h, art, t, { fx: wide ? .5 : .50, fy: .44, zoom: mix(1.10, 1.18, q) }), U = Math.min(w, h), sad = u > 2.55 && u < 4.6;
    // The light goes on rising behind her.
    const [rx, ry] = view.point([RIFT[0], RIFT[1] + .1]); soul(c, k => [mix(w * .18, rx, smooth(k)), mix(h * .72, ry, k)], phase(u, .1, 2.9), U, t, 1 - phase(u, 2.7, 3));
    const tall = h * (wide ? .86 : .56), x = w * (wide ? .68 : .38), y = h * (wide ? .30 : .24) + Math.sin(t * 1.7) * h * .010; glow(c, x + tall * .05, y + tall * .25, tall * .62, "214,180,255", .42); uvee(c, art, sad || blinking(t, 2) ? 6 : 5, x, y, tall, t); motes(c, w, h, t, 22, "220,200,255"); wind(c, w, h, t, .25);
  },
  profile(c, w, h, u, t, art) {
    const wide = w > h, q = easeOut(phase(u, 0, 6)); if (u > 2.50 && u < 3.62) { // the rift itself
      const k = phase(u, 2.50, 3.62); sky(c, w, h, art, t, { fx: RIFT[0], fy: RIFT[1] - .02, zoom: mix(2.0, 2.35, k) }); glow(c, w * .5, h * .42, h * .5, "190,215,255", .35 + .25 * Math.sin(t * 6)); radial(c, w, h, w * .5, h * .42, twos(t), { alpha: .14, inner: .34, count: 60 }); return; }
    sky(c, w, h, art, t, { fx: wide ? .72 : .74, fy: .40, zoom: mix(1.42, 1.50, q) }); const tall = h * (wide ? 2.0 : 1.32); c.save(); erix(c, art, 5, w * (wide ? .68 : .66), h * (wide ? 2.12 : 1.44) - h * .02 * q, tall, t, 1.2); c.restore(); motes(c, w, h, t, 20); wind(c, w, h, t);
  },
  position(c, w, h, u, t, art) {
    const wide = w > h, U = Math.min(w, h), fly = phase(u, .55, 1.02), here = u >= 1.02; sky(c, w, h, art, t, { fx: .56, fy: .60, zoom: 1.55, blur: true });
    const back = here ? easeOut(phase(u, 1.02, 1.4)) : 0, tall = h * (wide ? 1.16 : .66) * mix(1, .92, back), x = w * mix(.50, wide ? .72 : .70, back), y = h * (wide ? 1.24 : .90); cliff(c, art, .56, .515, x, y, tall * 4.3); if (here || fly) streaks(c, w, h, -t, -.06, 9, { alpha: .45, count: 40, speed: 4 }); shadow(c, x, y, tall * .22, .4); erix(c, art, 8, x, y, tall, t, 1.6);
    if (fly > 0 && !here) { const X = w * mix(1.55, -.75, fly), Y = h * mix(.30, .46, fly), s = h * (wide ? 1.0 : .52) * mix(1, 1.5, fly); for (let i = 3; i > 0; i--) { c.save(); c.globalAlpha = .16; uvee(c, art, 8, X + i * w * .13, Y - i * h * .010, s * (1 - i * .03), t); c.restore(); } uvee(c, art, 8, X, Y, s, t); }
    if (here) { const k = easeOutBack(phase(u, 1.02, 1.36)), s = h * (wide ? .92 : .47) * mix(1.9, 1, k), X = w * (wide ? .32 : .38) + (1 - k) * w * .1, Y = h * (wide ? .34 : .36) + Math.sin(t * 3) * h * .006; glow(c, X, Y + s * .3, s * .7, "205,165,255", .7); radialStars(c, X, Y + s * .28, s * .62, t); uvee(c, art, 7, X, Y, s, t); }
    wind(c, w, h, t, .6); const out = phase(u, 2.30, 2.75); if (out > 0) { radial(c, w, h, w * .5, h * .45, twos(t), { alpha: out, inner: mix(.5, .05, out), width: .06, count: 70 }); flat(c, w, h, "#fff", easeIn(out)); }
  },
};
// The player, close up: the same evening from the other side.
const YOU_MOUTH = [520, 450, 128, 120], YOU_EYES = [384, 336, 272, 126];
export function you(c, x, y, size, t, art, { mouth = 0, blink = false }) {
  const { you: a } = art, k = size / a.base.width; if (!a.half) { c.drawImage(a.base, x, y, size, size); return; }
  c.drawImage(sway(a.base, t, { rigid: [.50, .44, .19, .24], amount: .009, speed: 3.4, size: 1024 }), x, y, size, size); const patch = (img, [px, py, pw, ph]) => c.drawImage(img, x + px * k, y + py * k, pw * k, ph * k);
  if (mouth) patch(mouth === 2 ? a.open : a.half, YOU_MOUTH); if (blink) patch(a.blink, YOU_EYES);
}
Object.assign(shots, {
  you(c, w, h, u, t, art, state) {
    const wide = w > h, q = easeOut(phase(u, 0, 4)), size = (wide ? h * .98 : Math.max(h * .62, w * 1.25)) * mix(1, 1.05, q); sky(c, w, h, art, t, { fx: .24, fy: .46, zoom: mix(1.6, 1.66, q), blur: true }); glow(c, w * .86, h * .30, h * .5, "255,196,140", .30); motes(c, w, h, t, 18);
    you(c, w * (wide ? .70 : .48) - size * .52 + w * .012 * q, (wide ? h * 1.01 : h * .80) - size + Math.sin(t * 1.5) * h * .002, size, t, art, state); wind(c, w, h, t, .35);
    if (!wide) { const g = c.createLinearGradient(0, h * .66, 0, h * .80); g.addColorStop(0, "rgba(8,10,26,0)"); g.addColorStop(1, "rgba(8,10,26,1)"); c.fillStyle = g; c.fillRect(0, h * .66, w, h * .34); }
  },
  // The last word is the player's, with their partner landing beside them.
  ready(c, w, h, u, t, art, state) {
    const wide = w > h, q = easeOut(phase(u, 0, 3.4)), size = (wide ? h * .98 : Math.max(h * .60, w * 1.2)) * mix(1.04, 1.12, q); sky(c, w, h, art, t, { fx: .30, fy: .50, zoom: 1.6, blur: true }); if (u > 1.2) { streaks(c, w, h, t, -.05, 5, { alpha: .35, count: 34, speed: 3.4 }); } glow(c, w * .8, h * .32, h * .5, "255,206,150", .40);
    const beside = () => { if (!art.partner) return; const k = easeOutBack(phase(u, 1.02, 1.38)); if (k <= 0) return; const tall = h * (wide ? .74 : .42), x = w * (wide ? .76 : .72) + (1 - k) * w * .5, y = h * (wide ? .72 : .73) - pulse(phase(u, 1.02, 1.38)) * h * .09; glow(c, x, y - tall * .4, tall * .55, "255,240,210", .5); drawCel(c, art.partner, MONARI_FRAME, x, y, tall, 1); };
    you(c, w * (wide ? .34 : .34) - size * .52, (wide ? h * 1.03 : h * .80) - size, size, t, art, state); beside(); motes(c, w, h, t, 18); wind(c, w, h, t, .5);
    if (!wide) { const g = c.createLinearGradient(0, h * .66, 0, h * .80); g.addColorStop(0, "rgba(8,10,26,0)"); g.addColorStop(1, "rgba(8,10,26,1)"); c.fillStyle = g; c.fillRect(0, h * .66, w, h * .34); }
    const out = phase(u, 3.25, 3.75); if (out > 0) { radial(c, w, h, w * .5, h * .45, twos(t), { alpha: out, inner: mix(.5, .05, out), width: .06, count: 70 }); flat(c, w, h, "#fff", easeIn(out)); }
  },
});
function radialStars(c, x, y, r, t) { c.save(); c.translate(x, y); c.rotate(t * .5); c.globalCompositeOperation = "lighter"; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, s = r * .07 * (1 + .4 * Math.sin(t * 8 + i)), px = Math.cos(a) * r, py = Math.sin(a) * r * .8; c.fillStyle = i % 2 ? "#fff" : "#cdb0ff"; c.beginPath(); for (let j = 0; j < 8; j++) { const b = j / 8 * TAU, q = j % 2 ? s * .2 : s; c[j ? "lineTo" : "moveTo"](px + Math.cos(b) * q, py + Math.sin(b) * q); } c.fill(); } c.restore(); }
// Everybody who speaks is seen close up, except where there is something to look at.
const SHOT = { climb: "climb", strike: "strike", fallen: "fallen", release: "release", turn: "turn", corrupt: "uvee", rotten: "rotten", used: "rotten", door: "profile", position: "position", ready: "ready" }, shotOf = id => SHOT[id] || (YOURS.has(id) ? "you" : "close");
// How he looks while he says it: [from this second, look].
const LOOKS = { stare: [1.9, "keen"], minute: [0, "keen"], heard: [0, "keen"], ask: [0, "keen"], last: [0, "keen"], nine: [0, "keen"], maybe: [2.9, "keen"], first: [.6, "smirk"], show: [2.6, "smirk"] };
// A talk that runs on keeps its panel; only these start with a cut of their own.
const CUT_IN = new Set(["release", "stare", "position", "ready"]);

// beat, u = seconds into it, t = seconds into the whole scene.
export function drawSummit(c, w, h, beat, u, t, { art, voice = true, seconds = {}, read = false, waiting = false, picked = -1 }) {
  const b = BEATS[beat], spoken = b.quick ?? (b.voice ? seconds[b.voice] ?? b.line.text.length * .055 : 1), said = u - (b.say ?? 0), mouth = voice && MOUTHS[b.voice] || said > spoken ? (MOUTHS[b.voice] ? mouthAt(MOUTHS[b.voice], said) : 0) : said > 0 ? [0, 1, 0, 1, 1, 0][Math.floor(said * 8) % 6] : 0;
  // His expression turns on the words.
  const [from, turned] = LOOKS[beat] || [Infinity], smirk = turned === "smirk" ? from + (b.say ?? 0) : Infinity, state = { second: beat === "used", mouth, look: u > smirk || turned === "keen" && u >= from ? turned : "calm", blink: blinking(t) || (u > smirk - .08 && u < smirk + .28) };
  c.save(); shots[shotOf(beat)](c, w, h, u, t, art, state); c.restore();
  // Shots meet on a soft bright frame.
  if (["stare", "position", "ready"].includes(beat)) flat(c, w, h, "#fff6ea", .8 * (1 - phase(u, 0, .14)));
  if (b.line && u >= (b.say ?? 0) - .15 && !(beat === "position" && u > 2.25) && !(beat === "ready" && u > 3.35) && !(beat === "release" && u > 3.0)) {
    const showing = !["close", "you", "ready"].includes(shotOf(beat)), open = b.answers && (b.quick !== undefined || waiting); drawTalk(c, w, h, Math.max(0, said), { read, ...b.line, seconds: Math.max(.3, spoken * .92), voice, waiting, answers: open ? b.answers : [], picked, accent: YOURS.has(beat) ? "#ffd27a" : "#b9a4ff", appear: phase(u, (b.say ?? 0) - .15, (b.say ?? 0) + (CUT_IN.has(beat) ? .12 : -.14)),
      face: showing ? (p, x, y, s) => drawFace(p, art.face, x + s * .50, y + s * .52, s * 2.35, t, { ...state, wind: 0 }) : null });
  }
}
// Loaded pictures come in flat; the face's patches are kept together.
export const gather = loaded => { const face = {}, you = {}; for (const [k, v] of Object.entries(loaded)) { if (k.startsWith("face_")) face[k.slice(5)] = v; if (k.startsWith("you_")) you[k.slice(4)] = v; } return { ...loaded, face, you }; };
