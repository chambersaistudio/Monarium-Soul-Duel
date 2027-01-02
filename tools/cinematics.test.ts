import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import test from "node:test";
// @ts-ignore JavaScript modules
import { MOVIES, CUES, hasMovie, movieArt, movieLength, movieOpens, movieSound } from "../v2/cinema/bursts.js";
// @ts-ignore
import { DEX } from "../v2/rpg.js";
// @ts-ignore
import { quickMovie } from "../v2/cinema/quick.js";
// @ts-ignore
import { FILMS, filmBox, filmLength, filmOpens, filmSound, filmUrl, focusAt } from "../v2/cinema/film.js";
// @ts-ignore
import { BEATS, FIRST, beatLength, summitArt } from "../v2/cinema/summit.js";
// @ts-ignore
import { SECONDS, MOUTHS } from "../v2/cinema/voices.js";
const file = (url: string) => assert.ok(existsSync("." + url) && statSync("." + url).size > 0, url);

test("every Soul Burst movie has its pictures, its sound and a readable timeline", () => {
  for (const id of Object.keys(MOVIES)) {
    for (const bonder of ["player", "amari", "erix"]) Object.values(movieArt(id, bonder)).forEach(url => file(url as string));
    file(`/v2/assets/cinema/sound/${id}.mp3`);
    assert.ok(CUES.call < CUES.hero && CUES.hero < CUES.finish && CUES.finish < movieOpens(id) && movieOpens(id) < movieLength(id), id);
    assert.ok(movieLength(id) < 5.6, id + " stays short");
  }
  file("/v2/assets/fonts/anton-caps.woff2");
});
test("everyone in the Monari list has a Soul Burst movie, and every grown stage plays its own", () => {
  for (const { key, id, stage } of DEX as any[]) {
    assert.ok(hasMovie(id), key); Object.values(movieArt(id, "player", key)).forEach(url => file(url as string)); file(`/v2/assets/cinema/sound/${movieSound(id, key)}.mp3`);
    if (stage > 1) assert.equal(quickMovie(id, key)?.quick, key); assert.ok(movieOpens(id, key) < movieLength(id, key) && movieLength(id, key) < (id === "wispiki" ? 6.1 : 5.6), key);
  }
});
// A line without a recording is read, and it has to be on the list of what is still to be recorded.
const toRecord = readFileSync("docs/gameplay/VOICES.md", "utf8");
test("the terrace scene reaches its end down every answer, the player answers out loud, and every line has a voice or waits for one", () => {
  Object.values(summitArt()).forEach(url => file(url as string));
  for (const pick of [0, 1, 2]) {
    let beat: string | null = FIRST, steps = 0;
    while (beat) { const b: any = BEATS[beat]; assert.ok(b, beat); assert.ok(beatLength(beat, SECONDS) > 0); if (b.voice && !SECONDS[b.voice]) assert.ok(toRecord.includes("`" + b.voice + "` " + b.line.text), b.voice); else if (b.voice) { file(`/v2/assets/cinema/voice/${b.voice}.mp3`); assert.ok(SECONDS[b.voice] > 0); assert.match(MOUTHS[b.voice], /^[012]+$/); } beat = b.answers ? b.next[Math.min(pick, b.next.length - 1)] : b.next; assert.ok(++steps < 30); }
  }
});

test("every filmed ultimate has its clip, its sound and a drawn stand-in, and fills any screen", () => {
  for (const id of Object.keys(FILMS)) {
    file(filmUrl(id)); file(`/v2/assets/cinema/sound/${filmSound(id)}.mp3`); assert.ok(id in MOVIES, id + " has a drawn movie to fall back on");
    assert.ok(statSync("." + filmUrl(id)).size < 4e6, id + " stays light enough for a phone"); assert.ok(FILMS[id].open < FILMS[id].seconds && filmOpens(id) < filmLength(id));
    for (const [w, h] of [[390, 844], [844, 390], [1440, 900]]) { const b = filmBox(w, h, 1920, 1080, focusAt(id, 2)); assert.ok(b.x <= 0 && b.y <= 0 && b.x + b.w >= w - .01 && b.y + b.h >= h - .01); }
  }
});

test('a movie is the only thing on the canvas while it plays',async()=>{
 const {whatShows}=await import('../v2/what-shows.js'),fs=await import('node:fs');const all={field:{},duel:{}};
 for(const mode of ['battle','field','title'])assert.equal(whatShows({...all,mode,movie:{}}),'movie');assert.equal(whatShows({...all,mode:'battle',movie:null}),'battle');assert.equal(whatShows({...all,mode:'field',movie:null}),'field');assert.equal(whatShows({mode:'title',movie:null,field:null,duel:null}),'');
 const loop=fs.readFileSync('v2/main.js','utf8');const tick=loop.slice(loop.lastIndexOf('function tick('));assert.equal(tick.match(/drawBattle\(\)/g)?.length,1);assert.match(tick,/else if \(shows === "battle"\) \{[^}]*\}?[\s\S]{0,160}drawBattle\(\)/);
});
