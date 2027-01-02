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
export const summitArt = () => ({ sky: dir + "sky.webp", cliff: dir + "cliff.webp", ...Object.fromEntries(eight.map(i => ["erix" + i, dir + "erix/" + two(i) + ".webp"])), ...Object.fromEntries(eight.map(i => ["uvee" + i, dir + "uvee/" + two(i) + ".webp"])), ...Object.fromEntries(Object.entries(FACE_ART).map(([k, v]) => ["face_" + k, v])), ...Object.fromEntries(["base", "half", "open", "blink"].map(k => ["you_" + k, dir + "player/" + k + ".webp"])) });
// Beats with a line wait for a tap once the line is over. A beat with answers offers
// them when its line is done; the answer is then spoken by the player, close up, and
// Erix replies to that.
export const BEATS = {
  release: { seconds: 5.4, voice: "erix-1", say: 2.75, line: { name: "Erix", text: "Go home." }, auto: true, next: "climb" },
  climb: { seconds: 2.7, next: "turn" },
  turn: { seconds: 1.75, next: "stare" },
  stare: { voice: "erix-2", say: .25, line: { name: "Erix", text: "You climbed all this way… just to stare?" }, answers: ["What was that light you let go?", "Sorry. I didn’t mean to sneak up on you."], next: ["light", "sorry"] },
  light: { voice: "player-light", say: .20, line: { name: "You", text: "Hey… what was that light you just let go?" }, auto: true, next: "broken" },
  sorry: { voice: "player-sorry", say: .20, line: { name: "You", text: "Sorry! I didn’t mean to sneak up on you." }, auto: true, next: "heard" },
  heard: { voice: "erix-heard", say: .25, line: { name: "Erix", text: "You didn’t. Uvee heard you ten minutes ago. You want to know about the light. Everyone does." }, next: "broken" },
  broken: { voice: "erix-3", say: .30, line: { name: "Erix", text: "It was broken. So I released it." }, next: "door" },
  door: { voice: "erix-4", say: .35, line: { name: "Erix", text: "My brother says that light is a door. I say it’s the way home." }, next: "ask" },
  ask: { quick: .2, line: { name: "Erix", text: "…" }, answers: ["It could have healed.", "Is somebody waiting for it at home?", "Say nothing."], next: ["heal", "waiting", "silent"] },
  heal: { voice: "player-heal", say: .15, line: { name: "You", text: "But it could have healed. You didn’t even give it a chance." }, auto: true, next: "argue" },
  waiting: { voice: "player-home", say: .20, line: { name: "You", text: "Is somebody waiting for it at home?" }, auto: true, next: "home" },
  home: { voice: "erix-home", say: .45, line: { name: "Erix", text: "Everybody has somebody waiting for them. That’s why I do this. Hmph. Enough talk." }, next: "position" },
  argue: { voice: "erix-5", say: .20, line: { name: "Erix", text: "You think I’m cruel. Hmph. You’re not even worth the argument." }, next: "position" },
  silent: { voice: "erix-6", say: .20, line: { name: "Erix", text: "Nothing to say? Hmph. That’s the smartest thing I’ve heard all day." }, next: "position" },
  position: { seconds: 2.75, voice: "erix-7", say: .10, line: { name: "Erix", text: "Uvee. Take position." }, auto: true, next: "ready" },
  ready: { seconds: 3.75, voice: "player-ready", say: .35, line: { name: "You", text: "All right, partner. Let’s show them what we’ve got!" }, auto: true, next: null },
};
export const YOURS = new Set(["light", "sorry", "heal", "waiting", "ready"]);
export const FIRST = "release";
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
  release(c, w, h, u, t, art) {
    const look = smooth(phase(u, .3, 2.5)), s = wideShot(c, w, h, t, art, { look: mix(.24, w > h ? .56 : .60, look), settle: look, drop: (1 - look) * .95, x: 0, push: mix(1, 1.05, phase(u, 2.2, 5.4)) }), { ex, ey, tall, U, view } = s;
    motes(c, w, h, t); shadow(c, ex, ey, tall * .24); erix(c, art, 1, ex, ey, tall, t); uvee(c, art, 1, ex + tall * .62, ey - tall * .86 + Math.sin(t * 2) * tall * .03, tall * .66, t);
    const [rx, ry] = view.point([RIFT[0], RIFT[1] + .16]), sx = ex - tall * .22, sy = ey - tall * .62, rise = easeIn(phase(u, 3.05, 4.65)), path = k => { const q = k; return [mix(sx, rx, smooth(q)) - Math.sin(q * 5.2) * U * .10 * (1 - q), mix(sy, ry, q)]; };
    if (u > 1.9) { const held = easeOut(phase(u, 1.9, 2.4)); soul(c, k => rise > 0 ? path(k * rise) : [sx, sy + Math.sin(t * 4) * tall * .02], rise > 0 ? 1 : held, U, t, held * (1 - phase(u, 4.6, 4.8))); }
    const flash = phase(u, 4.62, 5.3); if (flash > 0 && flash < 1) { glow(c, rx, ry, h * mix(.08, .40, easeOut(flash)), "200,225,255", 1 - flash); c.save(); c.globalAlpha = 1 - flash; c.strokeStyle = "#e6f4ff"; c.lineWidth = U * .006 * (1 - flash); c.beginPath(); c.ellipse(rx, ry, U * .6 * easeOut(flash), U * .22 * easeOut(flash), 0, 0, TAU); c.stroke(); c.restore(); }
    wind(c, w, h, t); flat(c, w, h, "#05060f", 1 - phase(u, 0, .7)); bars(c, w, h);
  },
  climb(c, w, h, u, t, art) {
    const wide = w > h, q = smooth(phase(u, 0, 2.7)), { ex, ey, tall } = wideShot(c, w, h, t, art, { look: wide ? .58 : .62, settle: 1, drop: wide ? .06 : .02, x: wide ? mix(.05, .02, q) : mix(-.04, -.07, q), push: mix(1.34, 1.52, q) });
    motes(c, w, h, t); shadow(c, ex, ey, tall * .24); erix(c, art, 1, ex, ey, tall, t);
    const notice = Math.max(0, Math.floor((u - 1.35) * 12)), n = [1, 2, 3, 4, 5][Math.min(4, notice)]; uvee(c, art, n, ex + tall * .58, ey - tall * .84 + Math.sin(t * 2) * tall * .03, tall * .66, t);
    // The player comes up the steps, nearest the camera, and stops.
    const step = easeOut(phase(u, 0, 1.75)), walking = u < 1.6, frame = walking ? 1 + Math.floor(u * 11) % 12 : 0, img = art["walk" + frame], ph = h * (wide ? .74 : .44), x = w * mix(wide ? .05 : -.02, wide ? .19 : .20, step), y = h * mix(1.26, wide ? 1.10 : 1.02, step) + (walking ? Math.abs(Math.sin(u * 11 * Math.PI / 6)) * -h * .006 : 0);
    c.save(); c.globalAlpha = .55; c.drawImage(solid(img, "#ffcf9a"), x - ph / 3 + ph * .009, y - ph - ph * .004, ph * 2 / 3, ph); c.restore(); c.drawImage(img, x - ph / 3, y - ph, ph * 2 / 3, ph);
    if (notice > 0) { const k = phase(u, 1.38, 1.75); c.save(); c.strokeStyle = "#fff"; c.lineWidth = h * .003 * (1 - k); c.lineCap = "round"; for (const a of [-2.3, -1.85, -1.4]) { const r0 = tall * mix(.18, .30, k), r1 = tall * mix(.20, .42, easeOut(k)), X = ex + tall * .58, Y = ey - tall * .86; c.beginPath(); c.moveTo(X + Math.cos(a) * r0, Y + Math.sin(a) * r0); c.lineTo(X + Math.cos(a) * r1, Y + Math.sin(a) * r1); c.stroke(); } c.restore(); }
    wind(c, w, h, t); bars(c, w, h);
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
    const span = (wide ? h * 1.14 : h * .90) * 2720 / 1530 * mix(1, 1.06, q), bob = Math.sin(t * 1.3) * h * .002; drawFace(c, art.face, w * (wide ? .58 : .49) - (wide ? 0 : .025 * span) - w * .01 * q, h * (wide ? .45 : .415) + bob, span, t, state); wind(c, w, h, t, .35);
    if (!wide) { const g = c.createLinearGradient(0, h * .74, 0, h * .885); g.addColorStop(0, "rgba(8,10,26,0)"); g.addColorStop(1, "rgba(8,10,26,1)"); c.fillStyle = g; c.fillRect(0, h * .74, w, h * .26); }
  },
  uvee(c, w, h, u, t, art, state) {
    const wide = w > h, q = easeOut(phase(u, 0, 4.5)), view = sky(c, w, h, art, t, { fx: wide ? .5 : .50, fy: .44, zoom: mix(1.10, 1.18, q) }), U = Math.min(w, h), sad = u > 2.55 && u < 4.6;
    // The light goes on rising behind her.
    const [rx, ry] = view.point([RIFT[0], RIFT[1] + .1]); soul(c, k => [mix(w * .18, rx, smooth(k)), mix(h * .72, ry, k)], phase(u, .1, 2.9), U, t, 1 - phase(u, 2.7, 3));
    const tall = h * (wide ? .86 : .56), x = w * (wide ? .56 : .38), y = h * (wide ? .30 : .24) + Math.sin(t * 1.7) * h * .010; glow(c, x + tall * .05, y + tall * .25, tall * .62, "214,180,255", .42); uvee(c, art, sad || blinking(t, 2) ? 6 : 5, x, y, tall, t); motes(c, w, h, t, 22, "220,200,255"); wind(c, w, h, t, .25);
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
    you(c, w * (wide ? .43 : .48) - size * .52 + w * .012 * q, (wide ? h * 1.01 : h * .80) - size + Math.sin(t * 1.5) * h * .002, size, t, art, state); wind(c, w, h, t, .35);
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
const SHOT = { release: "release", climb: "climb", turn: "turn", stare: "close", broken: "uvee", door: "profile", ask: "close", argue: "close", silent: "close", heard: "close", home: "close", position: "position", light: "you", sorry: "you", heal: "you", waiting: "you", ready: "ready" };

// beat, u = seconds into it, t = seconds into the whole scene.
export function drawSummit(c, w, h, beat, u, t, { art, voice = true, seconds = {}, waiting = false, picked = -1 }) {
  const b = BEATS[beat], spoken = b.quick ?? (b.voice ? seconds[b.voice] ?? b.line.text.length * .055 : 1), said = u - (b.say ?? 0), mouth = voice || said > spoken ? mouthAt(MOUTHS[b.voice], said) : said > 0 ? [0, 1, 0, 1, 1, 0][Math.floor(said * 8) % 6] : 0;
  // His expression turns on the words.
  const hmph = beat === "argue" ? 1.83 : beat === "silent" ? 1.42 : beat === "home" ? 4.12 : Infinity, look = ["ask", "heard"].includes(beat) ? "keen" : u > hmph + (b.say ?? 0) ? "smirk" : beat === "stare" && u > 2.6 ? "keen" : "calm", state = { mouth, look, blink: blinking(t) || (Number.isFinite(hmph) && u > hmph - .08 && u < hmph + .28) };
  c.save(); shots[SHOT[beat]](c, w, h, u, t, art, state); c.restore();
  // Shots meet on a soft bright frame.
  if (["stare", "position", "ready"].includes(beat)) flat(c, w, h, "#fff6ea", .8 * (1 - phase(u, 0, .14)));
  if (b.line && u >= (b.say ?? 0) - .15 && !(beat === "position" && u > 2.25) && !(beat === "ready" && u > 3.35) && !(beat === "release" && u > 4.6)) {
    const showing = !["close", "you", "ready"].includes(SHOT[beat]), open = b.answers && (b.quick !== undefined || waiting); drawTalk(c, w, h, Math.max(0, said), { ...b.line, seconds: Math.max(.3, spoken * .92), voice, waiting, answers: open ? b.answers : [], picked, accent: YOURS.has(beat) ? "#ffd27a" : "#b9a4ff", appear: phase(u, (b.say ?? 0) - .15, (b.say ?? 0) + (["broken", "door", "ask", "argue", "silent", "heard", "home", ...YOURS].includes(beat) ? -.14 : .12)),
      face: showing ? (p, x, y, s) => drawFace(p, art.face, x + s * .50, y + s * .52, s * 2.35, t, { ...state, wind: 0 }) : null });
  }
}
// Loaded pictures come in flat; the face's patches are kept together.
export const gather = loaded => { const face = {}, you = {}; for (const [k, v] of Object.entries(loaded)) { if (k.startsWith("face_")) face[k.slice(5)] = v; if (k.startsWith("you_")) you[k.slice(4)] = v; } return { ...loaded, face, you }; };
