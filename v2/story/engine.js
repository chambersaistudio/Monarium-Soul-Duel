// Keeps the player's place in the story. No drawing here, so it runs in tests.
import { brings, teamsUp } from '../teamwork.js';
import { openStage } from "../stages.js";
import { giveItems } from '../items.js';
import { BEATS, CHAPTERS } from './chapters.js';
import { CAST, PILLARS } from './cast.js';
import { AFTER } from './after.js';
import { REGIONS } from '../regions.js';
import { bonderEncounter } from '../bonders.js';
export const SAY = 0, DOING = 1, WON = 2;
const ADDED = [{ v: 2, id: 'dwayne' }, { v: 3, id: 'amir' }], STORY = ADDED.at(-1).v;
export const createStory = () => ({ v: STORY, at: 0, step: SAY, got: [], flags: {}, light: '', seals: [], card: 0, heard: '', done: false });
export function migrateStory(source) { const next = createStory(); if (!source || typeof source !== 'object') return next; const n = v => Number.isFinite(Number(v)) ? Math.max(0, Math.floor(Number(v))) : 0; 
  // Beats added in the middle later on. A save from before one is moved along by
  // one, unless it is standing right where that beat waits.
  const from = Math.max(1, n(source.v)); let at = n(source.at);
  for (const added of ADDED) if (added.v > from) { const met = BEATS.filter(b => !ADDED.some(a => a.v > added.v && a.id === b.id)).findIndex(b => b.id === added.id); if (at > met || (at === met && n(source.step) > SAY)) at++; }
  return { v: STORY, at: Math.min(BEATS.length, at), step: Math.min(WON, n(source.step)), got: Array.isArray(source.got) ? source.got.map(n).slice(0, 12) : [], flags: Object.fromEntries(Object.entries(source.flags || {}).filter(([, v]) => v === true)), light: cleanName(source.light || ''), seals: Array.isArray(source.seals) ? source.seals.filter(s => Object.values(PILLARS).some(p => p.seal === s)) : [], card: n(source.card), heard: typeof source.heard === 'string' ? source.heard.slice(0, 24) : '', done: Boolean(source.done) }; }
export const cleanName = text => String(text).replace(/[^\p{L}\p{N} '’-]/gu, '').trim().slice(0, 12);
export const storyOf = save => (save.story ||= createStory());
// The beat the player is on. Things already done in an older save are passed over.
export function beatOf(save) { if (!save.starter) return null; const story = storyOf(save); while (story.at < BEATS.length && story.step === SAY && BEATS[story.at].skip?.(save)) story.at++; return BEATS[story.at] || null; }
export const chapterOf = save => { const beat = beatOf(save); return beat ? CHAPTERS[beat.chapter - 1] : null; };
export const spoken = (save, text) => text.replaceAll('{light}', storyOf(save).light || 'the light');
export const taskOf = beat => beat.seek || beat.echo || beat.chase || null;
// The lines to play, with choices made earlier already decided.
export const linesOf = (save, lines = []) => lines.flatMap(l => l[0] === 'if' ? storyOf(save).flags[l[1]] ? linesOf(save, l[2]) : [] : [l]);
export function goalOf(save) { const beat = beatOf(save); if (!beat) return null; const story = storyOf(save), task = taskOf(beat); return spoken(save, story.step === DOING && task ? task.goal + (beat.seek ? ` · ${story.got.length}/${beat.seek.spots.length}` : '') : beat.goal); }
// A story duel that was heard out and not won yet. It never starts by itself again: whoever
// lost goes back when they are ready (creator, Jan 1: Marcel's second duel was a loop).
export const lostTo = (save, beat = beatOf(save)) => { const story = storyOf(save); return Boolean(beat?.fight) && story.step === SAY && story.heard === beat.id; };
// Where to go next: the spot itself on this map, or the way out that leads there.
export function wayTo(from, to) { if (from === to) return null; const queue = [[from, null]], seen = new Set([from]); while (queue.length) { const [at, first] = queue.shift(); for (const name of Object.keys(REGIONS[at]?.exits || {})) { if (seen.has(name)) continue; const step = first || name; if (name === to) return step; seen.add(name); queue.push([name, step]); } } return null; }
export function spotOf(save, pos = null) {
  const beat = beatOf(save); if (!beat || beat.map !== save.map) return null; const story = storyOf(save), task = story.step === DOING && taskOf(beat);
  if (!task) return { x: beat.at[0], y: beat.at[1], reach: lostTo(save, beat) ? 0 : beat.auto || 0 };
  if (beat.chase) { const [x, y] = beat.chase.path[Math.min(story.got.length, beat.chase.path.length - 1)]; return { x, y }; }
  const left = task.spots.map(([x, y], i) => ({ x, y, pick: i })).filter(s => beat.echo || !story.got.includes(s.pick)); if (!left.length) return null;
  if (beat.seek?.lead) return left[0]; // the light shows the way, one after the other
  return pos ? left.sort((a, b) => Math.hypot(a.x - pos.x, a.y - pos.y) - Math.hypot(b.x - pos.x, b.y - pos.y))[0] : left[0];
}
export function next(save) { const story = storyOf(save); story.at++; story.step = SAY; story.got = []; if (story.at >= BEATS.length) story.done = true; return beatOf(save); }
// Something handed over in a talk. Once each, however often the talk is heard.
export const takeGift = (save, key, items) => { if ((save.gifts ||= []).includes(key)) return null; save.gifts.push(key); return giveItems(save, items); };
export const earnSeal = (save, seal) => { const story = storyOf(save); if (!story.seals.includes(seal)) story.seals.push(seal); };
// Everyone in the story keeps pace with the player, inside the range their chapter allows.
export function storyFight(save, beat = beatOf(save)) {
  const f = beat?.fight; if (!f) return null; if (f.kind === 'renzo') return { kind: 'renzo', record: null };
  const lead = save.partners[save.active]?.level || 5, pillar = f.pillar && PILLARS[f.pillar], level = base => Math.max(3, Math.min(60, Math.round(Math.max(base - 14, Math.min(base + 9, lead + (pillar || f.boss ? 1 : 0))))));
  const bond = Math.min(9, 2 + beat.chapter), row = ([id, base, stage = 1], n) => {
    // Nobody is above the rules, a Pillar least of all: a stage opens at the same level for everyone.
    const lv = level(base) + (n > 1 ? 1 : 0); return { id, level: lv, bondLevel: bond, anchor: Math.min(stage, openStage(id, lv)), ...brings(f.pillar, id) };
  };
  const who = CAST[f.pillar || f.who || (f.kind === 'grunt' ? 'order' : f.kind)], common = { story: beat.id, bondLevel: bond, noRest: Boolean(f.noRest) };
  if (f.kind === 'amari' || f.kind === 'erix') { const own = bonderEncounter(save, f.kind), team = [[own.team[0].id, beat.chapter * 5], [f.kind === 'amari' ? 'bloomfawn' : 'voltkit', beat.chapter * 5]].map(row); return { kind: f.kind, record: { ...own, ...team[0], ...common, team } }; }
  const team = (pillar ? pillar.team.map(id => [id, f.level]) : f.team).map(row);
  return { kind: f.wild ? f.boss ? 'story' : 'wild' : f.kind || 'story', record: { ...team[0], ...common, ...(pillar || f.boss ? { skill: 3 } : {}), ...(teamsUp(f.pillar) ? { teamwork: 1 } : {}), team, trainerName: f.wild ? '' : who.name, title: f.wild ? f.name : '', sprite: f.wild ? null : who.sprite } };
}
// After the credits the Pillars can be found again, and fought again.
export const PILLAR_POSTS = Object.freeze({ forest: [['taren', 330, 256]], coast: [['marina', 1104, 578]], meadow: [['vaela', 1000, 616]], ridge: [['cade', 900, 296]], fen: [['zyren', 880, 254], ['dwayne', 660, 330], ['moon', 640, 420]], moonwell: [['lucian', 492, 276]], crown: [['vaelor', 506, 218]] });
// Once the story is over the gate stays open: from the shrine in town to the Quiet Between and back.
// Is the old gate open when nobody is telling anything? It sings, lets the light out and closes again.
// Later it is forced open, slams shut, and the five seals open it for good. Scenes move it (`gate` in shows.js).
const placed = id => BEATS.findIndex(b => b.id === id);
export const gateOpen = save => { const s = save.story; if (!s) return 0; if (s.done || s.at > placed('five')) return 1; return s.at >= placed('siege') && s.at <= placed('lucian') ? 1 : 0; };
export const GATES = Object.freeze({ town: [900, 345, 'verge'], verge: [200, 640, 'town'] });
export function castOf(save) {
  const story = storyOf(save), beat = beatOf(save), out = [];
  if (beat && beat.map === save.map) { const busy = story.step === DOING && taskOf(beat); if (!(busy && beat.fight)) for (const [who, x, y] of beat.cast || []) if (CAST[who].sprite) out.push({ id: CAST[who].sprite, spot: 'story', x, y, ...(AFTER[beat.id]?.[who] === 'run' ? { run: true } : {}) }); if (beat.friend) out.push({ id: story.flags.withErix ? 'erix' : 'amari', spot: 'friend', x: beat.friend[0], y: beat.friend[1] }); }
  if (story.done) for (const [who, x, y] of PILLAR_POSTS[save.map] || []) out.push({ id: who, spot: who, x, y });
  return out.concat(stayersOf(save).filter(p => !out.some(o => o.id === p.id)));
}
// Whoever stays behind after their scene (after.js), until the story has them somewhere else.
export function stayersOf(save) {
  const story = storyOf(save), out = [], now = Math.min(story.at, BEATS.length - 1); if (story.done) return out;
  for (let i = 0; i < story.at; i++) { const beat = BEATS[i]; if (beat.map !== save.map) continue;
    for (const [who, x, y] of [...(beat.cast || []), ...(beat.late || [])]) { const then = AFTER[beat.id]?.[who]; if (!then?.stay) continue; let moved = false; for (let j = i + 1; j <= now && !moved; j++) moved = (BEATS[j].cast || []).some(([id]) => id === who); if (!moved) out.push({ id: CAST[who].sprite, spot: 'stay:' + who, x, y, ...(then.nap ? { nap: true } : {}) }); } }
  return out;
}
// The light stays with the player from the night it falls until it leaves with Lucian.
const FROM = BEATS.findIndex(b => b.id === 'scan'), UNTIL = BEATS.findIndex(b => b.id === 'five');
export const hasLight = save => { const s = storyOf(save); return Boolean(s.light) && (s.at >= FROM - 1 && s.at < UNTIL || !s.done && Boolean(BEATS[s.at]?.lightAt) && BEATS[s.at].map === save.map); };
// In the last chapter it waits next to the one it belongs to. A beat's `lightAt` says where; 'me' is
// with the player again.
export function lightSpot(save) { const story = storyOf(save), beat = BEATS[story.at]; return !story.done && Array.isArray(beat?.lightAt) && beat.map === save.map ? beat.lightAt : null; }
// Its other half next to Lucian: asleep, or standing once it has been woken up.
export const otherHalf = save => { const story = storyOf(save), beat = BEATS[story.at]; return story.done || !beat?.half || beat.map !== save.map || story.step === WON ? null : beat.id === 'night' && story.step === DOING ? 'awake' : 'asleep'; };
