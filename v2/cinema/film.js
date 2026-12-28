// Ultimates filmed as animation: one clip per Monari, seen through the opponent's eyes.
// It takes over after the eyes and the bonder's call, and breaks open onto the battle.
// The drawn movie in bursts.js stays as the stand-in when a device will not play video.
import { CUES } from "./bursts.js";
import { mix } from "../fx/kit.js";
// `focus` is where the action sits across the picture (0 left, 1 right), as [second, place],
// so a tall phone screen follows it.
export const FILMS = Object.freeze({
  umbrelette: { seconds: 6.04, open: 5.6, focus: [[0, .5]] },
});
export const hasFilm = id => Object.hasOwn(FILMS, id);
export const filmUrl = id => `/v2/assets/cinema/film/${id}.mp4`;
export const filmSound = id => `film-${id}`;
export const FILM_LEAVE = .55;                       // breaking the last picture open
export const filmOpens = id => CUES.hero + FILMS[id].open;
export const filmLength = id => filmOpens(id) + FILM_LEAVE;
export const STALL = 1.2;                            // seconds without a new picture before the film is given up

// The whole clip is fetched first, so it cannot stop to load halfway through a duel.
export async function loadFilm(id) {
  const answer = await fetch(filmUrl(id)); if (!answer.ok) throw new Error("No film for " + id);
  const video = document.createElement("video"); video.muted = true; video.playsInline = true; video.setAttribute("playsinline", ""); video.preload = "auto"; video.src = URL.createObjectURL(await answer.blob());
  await new Promise((done, fail) => { video.addEventListener("loadeddata", done, { once: true }); video.addEventListener("error", () => fail(new Error("Film would not open")), { once: true }); setTimeout(() => fail(new Error("Film took too long")), 15000); video.load(); });
  return video;
}
export function focusAt(id, t) { const f = FILMS[id].focus; let i = 0; while (i < f.length - 1 && f[i + 1][0] <= t) i++; const a = f[i], b = f[i + 1]; return b ? mix(a[1], b[1], (t - a[0]) / (b[0] - a[0])) : a[1]; }
// Fill the screen, keeping the action in the middle.
export function filmBox(w, h, vw, vh, focus = .5) { const k = Math.max(w / vw, h / vh), pw = vw * k, ph = vh * k; return { x: Math.min(0, Math.max(w - pw, w / 2 - pw * focus)), y: (h - ph) / 2, w: pw, h: ph }; }
export function drawFilm(c, w, h, id, video, t) { const b = filmBox(w, h, video.videoWidth, video.videoHeight, focusAt(id, t)); c.drawImage(video, b.x, b.y, b.w, b.h); }
