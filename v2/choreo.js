// Turns the simulation's action clock into a body pose: which battle cel to
// show and how it leans, leaps, spins or squashes. Presentation only — nothing
// here is read back by collision, damage or AI, and the same action time always
// gives the same picture, so pausing, hitstop and slow motion stay in step.
import { TRACKS } from "./choreo-tracks.js";
import { STAGE_TRACKS, TEAM_LINES } from "./team-lines.js";
import { STAGE_BASE, stageSkin } from "./stages.js";
import { techniqueIdentity } from "./technique-identity.js";
import { poseEdits } from "./pose-edits.js";
import { COMBOS, hits } from "./combos.js";
import { burstFor } from "./bursts.js";
import { COMBAT, launchRate } from "./combat-rules.js";

export const POUR = .24, SOAR = Object.freeze({ crouch: .30, rise: .62 });
const TAU = Math.PI * 2;
const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
const phase = (t, a, b) => clamp((t - a) / (b - a || 1));
const smooth = n => n * n * (3 - 2 * n);
const easeOut = n => 1 - (1 - n) ** 3;
// The short draw-back on the way to a launch, a different one for each kind of shot.
const DRAW = { "": p => ({ dx: -.06 * easeOut(p), sx: 1 - .04 * p, sy: 1 + .04 * p }), hop: p => ({ dy: .07 * Math.sin(Math.PI * p), dx: -.03 * p, sy: 1.04 }), turn: p => ({ sx: .55 + .45 * p, dy: .03 * Math.sin(Math.PI * p) }), coil: p => ({ dx: -.05 * p, sx: 1 + .07 * Math.sin(Math.PI * p), sy: 1 - .09 * Math.sin(Math.PI * p) }) };
const AIRBORNE = new Set(["soar", "twirl", "hop", "turn", "lift", "hang", "flip"]);
const STARTUP = .18; // melee commits to its approach here (duel.js)

// A grown stage fights with its own drawings of its young form's poses.
export const choreographed = id => Object.hasOwn(TRACKS, id) || Object.hasOwn(STAGE_BASE, id);
export const poseCel = code => ({ clip: "pose-" + code[0], frame: Number(code[1]) - 1 });
// Approved art that already shows its own full action keeps playing as drawn.
const AUTHORED = /^move-reviewed/;
const drawnFrom = id => STAGE_TRACKS[id] || TRACKS[id] || TRACKS[STAGE_BASE[id]];
// Everybody's tracks with their own combinations (combos.js) and Soul Burst (bursts.js) in them.
const mixed = new Map();
function tracksOf(id) {
  if (!mixed.has(id)) mixed.set(id, mix(id));
  return mixed.get(id);
}
function mix(id) {
  const from = drawnFrom(id); if (!from) return null;
  const s = { ...from, moves: { ...from.moves } }, rows = COMBOS[id], plan = burstFor(id);
  const [, run, pre, , end] = from.strike.split("|").map(p => p.trim()), sprint = run && run !== "r run" ? run : from.basic[0].split("|")[1].trim() || run;
  // A run-up starts from the stance it is already in, not from a crouch first.
  const chain = (list, lead = from.ready) => `${from.ready} | ${sprint} | ${lead} | ${list.join(" ")} | ${end}`;
  if (rows) {
    const [first, second] = rows.map(hits), poses = list => list.map(h => h.split(".")[0]);
    s.basic = rows.map(r => chain(hits(r)));
    const three = first.length > 2 ? first.slice(0, 3) : [...first, ...second.filter(h => !poses(first).includes(h.split(".")[0]))].slice(0, 3), two = first.length > 1 ? first.slice(0, 2) : second.slice(0, 2);
    s.strike = chain(three);
    for (const [key, shape, byHand] of TEAM_LINES[STAGE_BASE[id] || id]?.shapes || []) if (!byHand && (shape === "combo" || shape === "flurry")) s.moves[(STAGE_BASE[id] || id) + "-" + key] = shape === "combo" ? chain(two, "a4.hop") : chain(three, "b4.turn");
  }
  if (plan) s.burst = plan.track.replace("RUN", sprint).replace(/^b1/, from.ready);
  // Scorchodon keeps his head up. He never looks at the floor before he attacks.
  if (id === "scorchodon") { const up = t => t && t.replace(/\ba1\b/g, "b1").replace(/\ba6\b/g, "b6"); for (const key of Object.keys(s.moves)) s.moves[key] = up(s.moves[key]); for (const key of ["charged", "burst", "shoot", "breath", "field", "wave", "strike", "ram"]) s[key] = up(s[key]); }
  if (RESTAGE[id]) { const re = t => t && RESTAGE[id].reduce((text, [from, to]) => text.replace(from, to), t); for (const key of Object.keys(s.moves)) s.moves[key] = re(s.moves[key]); for (const key of ["charged", "burst", "shoot", "breath", "field", "wave", "strike", "ram"]) s[key] = re(s[key]); s.basic = s.basic.map(re); s.ready = re(s.ready); }
  const own = BY_HAND[id]; if (own) { const { moves, ...rest } = own; Object.assign(s, rest); Object.assign(s.moves, moves); }
  // Down on the target: straight up into the air and down again, with nothing before it.
  for (const key of Object.keys(s.moves)) s.moves[key] = straightUp(s.moves[key]);
  for (const key of ["field", "charged", "strike", "ram"]) if (s[key]) s[key] = straightUp(s[key]);
  return s;
}
// A slam or a stomp with a jump in it opens with the jump: no crouch, no gathering first.
export function straightUp(text) {
  const parts = text.split("|").map(p => p.trim()), first = parts[3].split(/\s+/)[0];
  if (!/\.(slam|plant)\b/.test(first) || first.includes(">")) return text;
  const [wind, run, pre] = parts, hop = /\b([a-z]\d)\.hop\b/.exec(wind + " " + pre)?.[1] || (/ leap$/.test(run) ? run.split(" ")[0] : "");
  if (!hop) return text;
  const down = parts[3].replace(".plant", ".slam");
  if (!run) return [hop + ".soar", "", "", down, parts[4]].join(" | ");
  return [hop + ".lift", run.split(" ")[0] + " soar", hop + ".hang", down, parts[4]].join(" | ");
}
// Bodies that got poses of their own later on: the palms and kicks of Flarepaw's line, the
// fire skates (sheet r is a run cycle), and the sea serpent's tail.
const EXTRA = { umbrevane: "abcs", umbralord: "abcst", ignirith: "abc", flarepaw: "abc", pyrotorch: "abc", inferlore: "abc", voltrikane: "abr", voltraze: "abc", serpentide: "abc", ferrimantis: "abc", noctfel: "abc", peblune: "abc", thundrax: "abc", lunaire: "abc", lavyke: "abc", volkrax: "abc", volkarax: "abc", nebul: "abct", malakuro: "abc", mu: "abc", mueclis: "abc" };
// Staged by hand for one body, over everything its tracks would say (sheet c, 3.32).
const POINTING = { moves: { "mu-0": "a6 | | | c1.recoil | b1", "mu-3": "c1 | | | c1.point c2.point c1.point | c1 b1", "mu-gravity-pull": "c3 | | | c3.point | c4 c4 b1" } };
// The shared moves too: nothing leaps, and no claw comes down out of the charging pose.
const SLASH = { umbrevane: "c1", umbralord: "c7" };
const standing = (text, slash) => text.replace(/\ba3 leap\b/g, "a3 dash").replace(/\bb7\.(\w+)\.(\w+)/g, slash + ".$1.$2");
// Umbrelet's line stands on its feet, always. The old pouncing drawing (b7) is gone: b7 is now
// the claw held low while it charges, and the slash that lets go of it is on sheet c.
const TALONS = slash => ({ charge: "b7", charged: `b7 b7 | | | ${slash}.sweep | b1`, moves: {
  "umbrelette-thousand-talons": `a1 | a3 dash | a1 | a2.lunge.claw b5.sweep.claw a2.jab.claw b5.lunge.claw ${slash}.sweep.claw | b1`,
  "umbrelet-claw-combo": `b1 | a3 dash | b1 | b5.jab.claw a2.lunge.claw a5.sweep.tail ${slash}.rise.claw | b1`,
  "umbrelette-2": `b6 | a3 dash | b6 | b6>${slash}.slam.claw | b1`,
  // The tails do the work. He conducts them with his arms out, the way Umbrelet does.
  "umbrelet-six-tentacles": `b6 | | b6 | b5.sweep.tails a2.sweep.tails b6>${slash}.lunge.tails | b6 b1`,
  "umbrelet-umbral-grasp": `b5 | | b5 | b5.lunge.tails b6.brace.tails b6>${slash}.slam.tails | b1`,
} });
const BY_HAND = {
  // Fire out of the mouth, with the arms thrown back: how the whole line uses its held attack.
  flarepaw: { charged: "a6 | | | b5.brace | c1" },
  pyrotorch: { charged: "a6 | | | c5.brace | b1", breath: "a6 | | | c5.brace | b1", moves: { "flame-vortex": "a6 | | | c5.brace | b1" } },
  inferlore: { charged: "c6 | | | c7.brace | b1", breath: "c6 | | | c7.brace | b1", moves: { "flame-vortex": "c6 | | | c7.brace | b1" } },
  // Thousand Talons is claws and nothing else: no jump, no fist on the floor, no pounce at the end.
  umbrevane: TALONS("c1"), umbralord: { ...TALONS("c7"), air: "c1", moves: { ...TALONS("c7").moves, "demon-king-storm": "c3 | | | c3>c4.brace c3>c4.brace c3>c4.brace | c6 b1" } },
  // The staff moves of the third form, in the drawings of sheet c: point, lift, plant, sweep, twirl, chop, grip, sit.
  malakuro: { moves: { "wispiki-phantom-cage": "c5 | | | c1.brace | c7 b1", "wispiki-keepers-trance": "c8 | | | c8.brace | b1", "wispiki-hall-of-masks": "c2 | | | c7.brace | b1", "wispiki-five-seasons": "c5 | | | c4.recoil c5>c4.recoil c2.brace c2>c3.slam c2>c1.recoil | b1" } },
  mu: POINTING, mueclis: POINTING,
};
// A move that is one motion over and over: a spinning top, two blades going up and down. The
// poses take turns for as long as it lasts, on the way in and while it waits.
const whirlOf = (id, action) => { const w = action.technique?.whirl; return w && sheetsFor(id).includes(w.poses[0][0]) ? w : null; };
const spinning = (action, whirl, t, track, marks) => t < Math.max(action.landed ? 0 : action.liveUntil || 0, marks.at(-1)) + .10 && (action.phase !== "startup" || !track.run && t > .04);
// How long a body has been turning and has left to turn, for what it throws up around it (fx/gale.js).
export function whirling(id, action) {
  const w = action?.technique ? whirlOf(id, action) : null, text = w && trackFor(id, action); if (!text) return null;
  const marks = marksOf(action), t = action.t / action.duration, met = w.when !== "met" || action.landed;
  return met && spinning(action, w, t, parseTrack(text), marks) ? { age: action.phase === "approach" ? action.approachTime || 0 : w.when === "met" ? Math.max(0, t - (action.contacts?.[0] ?? 0)) * action.duration : action.t + (track_(text) ? .3 : 0), left: (Math.max(action.landed ? 0 : action.liveUntil || 0, marks.at(-1)) + .10 - t) * action.duration } : null;
}
const track_ = text => Boolean(parseTrack(text).run);
// And where those poses go in the shared tracks.
const STANDS = slash => [[/\bb2\.hop>b7\.slam\.claw/g, slash + ".sweep.claw"], [/\ba4 leap \| a4\.hop\b/g, "a3 dash | b1"], [/\bb7\.slam\.(claw|punch)/g, "b6>" + slash + ".slam.claw"], [/\ba3 leap\b/g, "a3 dash"]];
const RESTAGE = {
  umbrevane: STANDS("c1"), umbralord: STANDS("c7"),
  // Real paws: the first drawings had human hands, so the new ones stand in for them.
  // c2 and c3 are his two paws, c4 is low and c5 high. b5 is his open mouth: only breath uses it.
  flarepaw: [[/\bb5\.recoil a2\.recoil/g, "c3.recoil c2.recoil"], [/\bb5\b(?!\.brace)/g, "c2"], [/\bb2\b/g, "c3"]],
  pyrotorch: [[/\bb2\.\w+\.\w+/g, "c2.lunge.kick"]], 
  // Fists and kicks only. c1 and c2 are his two straights, c3 the uppercut, c4 the kick. b5 is his open mouth: only breath uses it.
  inferlore: [[/\bb2\.\w+\.\w+/g, "c3.rise.fist"], [/\ba2\.jab\.palm/g, "c1.lunge.fist"], [/\bb5\b(?!\.brace)/g, "c2"], [/\ba2\b/g, "c1"], [/\.palm\b/g, ".fist"]],
  voltrikane: [[/\ba3 \w+/g, "r run"]], serpentide: [[/\ba3 \w+/g, "c1 slither"]],
  // He never touches the ground: a1 is his flying kick, not a crouch.
  arachnixor: [[/\ba1\b(?!\.\w+\.kick)/g, "b1"]],
};
export const sheetsFor = id => EXTRA[id] || drawnFrom(id)?.sheets || "ab";
// Whose tracks a fighter plays right now: always the body it is in.
export const bodyId = actor => { const skin = stageSkin(actor.id, actor.stage || 1); return drawnFrom(skin) ? skin : actor.id; };
// The creator's own edits (Move animator) belong to the young form's drawings, and to the grown bodies that copy it.
const editsFor = id => poseEdits(STAGE_TRACKS[id] ? id : STAGE_BASE[id] || id);

const parsed = new Map();
const words = part => part.trim().split(/\s+/).filter(Boolean);
const beat = word => { const [lead, main] = word.includes(">") ? word.split(">") : [null, word], [pose, motion = "", effect = ""] = main.split("."); return { pose, motion, effect, lead: lead ? beat(lead) : null }; };
export function parseTrack(text) {
  if (!parsed.has(text)) {
    const [wind, run, pre, hits, end] = text.split("|").map(words);
    parsed.set(text, { text, wind: wind.map(beat), run: run.length ? { pose: run[0], gait: run[1] } : null, pre: pre.map(beat), hits: hits.map(beat), end: end.map(beat) });
  }
  return parsed.get(text);
}

// Two moves of one Monari with the same staging: the second one does it another way.
const TWIST = { "library-flora-4": 1, "library-neutral-4": 2, "library-light-5": 2, "pulse-paw": 3, "library-steel-3": 3, "flarepaw-phoenix-upper": 1, "droplet-typhoon-kicks": 2, "droplet-abyssal-hammer": 3, "sparail-railgun": 2, "duskhare-moonlit-reaper": 1, "duskhare-last-shadow": 2, "duskhare-0-variant": 4, "duskhare-3-variant": 1, "spinlet-skyfall-talon": 1, "tidelet-breaker-dive": 1, "zephyroo-thunderhead-dive": 1, "voltrix-black-comet": 1 };
// The same for attacks on the ground: another way to gather before the floor answers.
const GATHER = { "sproutodon-thorn-cage": 1, "uvee-solar-flare": 1, "uvee-moon-tide": 2, "chipcub-continental-crush": 5, "mu-moonfall-nova": 1, "spinlet-cinder-cyclone": 2, "gravlet-heart-of-stone": 5, "aquari-trench-pressure": 2, "serpentide-whirlpool-grave": 1, "serpentide-thunderhead": 2, "serpentide-royal-typhoon": 3, "serpentide-drowned-kingdom": 4, "mosslet-old-growth": 5, "noctyst-hanging-mountain": 1, "blossom-tornado": 3 };
function twist(id, technique, text) {
  const area = text && GATHER[technique.id];
  if (area) { const [wind, run, , hits, end] = text.split("|").map(p => p.trim()), stance = words(end).at(-1).split(".")[0], coil = words(wind)[0].split(".")[0], out = [area === 5 ? wind : wind + " " + coil, run, ["", stance + ".hop", stance + ".turn", stance + ".hop " + coil + ".coil", coil + ".coil " + stance + ".turn", coil + ".flip"][area], hits, end].join(" | "); return validTrack(id, out) ? out : text; }
  const n = TWIST[technique.id] || TWIST[techniqueIdentity(technique)]; if (!n || !text) return text;
  const [wind, run, pre, hits, end] = text.split("|").map(p => p.trim()), stance = words(end).at(-1).split(".")[0];
  let out;
  if (/\.hang\b/.test(pre)) out = [wind, run, pre.replace(/\.hang\b/, ".flip"), hits, end]; // over once in the air, then down
  else { const list = words(hits), last = list.at(-1).split("."); if (n > 1 && list.length > 1) list.reverse(); else if (!list.at(-1).includes(">")) list[list.length - 1] = [last[0], last[1] === "rise" ? "twirl" : /^(claw|punch|paw|palm|fist)$/.test(last[2]) ? "slam" : "rise", last[2]].filter(Boolean).join("."); out = [wind, run, stance + ["", ".turn", ".hop", ".flip", ".coil"][n], list.join(" "), end]; }
  out = out.join(" | "); return validTrack(id, out) ? out : text;
}
// A track is playable when all five parts are there, the parts that must show
// something do, and every pose exists for this Monari.
export function validTrack(id, text) {
  if (typeof text !== "string" || text.split("|").length !== 5) return false;
  const t = parseTrack(text), known = new RegExp("^[" + sheetsFor(id) + "][1-8]$");
  const beats = [...t.wind, ...t.pre, ...t.hits, ...t.end];
  return Boolean(t.wind.length && t.hits.length && t.end.length)
    && [...beats, ...beats.map(b => b.lead).filter(Boolean)].every(b => known.test(b.pose) && (!b.motion || Object.hasOwn(MOTIONS, b.motion)))
    && (!t.run || (t.run.pose === "r" ? sheetsFor(id).includes("r") : known.test(t.run.pose) && Object.hasOwn(GAITS, t.run.gait)));
}
// The name a move's track is kept under, for the Move animator.
export function trackSlot(id, action, count = 1) {
  if (action.technique) return techniqueIdentity(action.technique);
  if (action.move === "strike") return "basic-" + (Math.max(1, count) - 1) % tracksOf(id).basic.length;
  return { heavy: "charged", signature: "burst" }[action.move] || null;
}
// Moves every body can learn share its strike, its charge and its throw. Each of them does it
// another way: another of the body's own combinations, another way in, another last hit. The
// drawings and the order of the arms stay the body's own.
const TWELVE = ["Fire", "Water", "Flora", "Wind", "Thunder", "Stone", "Steel", "Light", "Dark", "Cosmic", "Ice", "Neutral"];
// Hands go forward or come down, never up past the face: no open-palm uppercuts on anybody.
const HAND = /^(claw|punch|paw|palm|fist)$/;
const varied = new Map();
function another(id, role, technique, text) {
  if (!text || !["strike", "ram", "shoot", "wave", "field"].includes(role)) return text;
  const key = [id, technique.id, text].join("/"); if (varied.has(key)) return varied.get(key);
  const [wind, run, pre, hits, end] = text.split("|").map(p => p.trim()), el = Math.max(0, TWELVE.indexOf(technique.element)), stance = words(end).at(-1).split(".")[0], coil = words(wind)[0].split(".")[0];
  const native = !technique.shared, form = { claws: 0, palm: 1, combo: 2, paw: 3 }[technique.motion] ?? 3;
  const way = [pre, stance + ".hop", stance + ".turn", coil + ".coil"];
  let out = text;
  if (role === "strike") {
    const rows = (COMBOS[id] ? COMBOS[id].map(hits_) : tracksOf(id).basic.map(b => words(b.split("|")[3]))).filter(row => row.length);
    const n = el + form * 5 + (native ? 7 : 0), row = [...rows[n % rows.length]]; if ((form + (el > 5 ? 1 : 0)) % 2) row.reverse();
    const last = row.at(-1).split("."), finish = [null, HAND.test(last[2]) ? "slam" : "rise", "lunge", null][(Math.floor(el / 3) + form) % 4]; if (finish && !row.at(-1).includes(">") && ["jab", "lunge", "low", "reach", "dip"].includes(last[1])) row[row.length - 1] = [last[0], finish, last[2]].filter(Boolean).join(".");
    out = [wind, run, way[(Math.floor(el / 3) + form) % 4] || stance, row.join(" "), end].join(" | ");
  } else if (role === "ram") {
    const [first, ...more] = words(hits), [pose, motion, effect] = first.split(">").at(-1).split("."), ways = [motion, "lunge", HAND.test(effect) ? "slam" : "rise", "low"], dropped = first.includes(">") && HAND.test(effect), plain = dropped && Math.floor(el / 4) + (native ? 1 : 0) !== 0 || !["slam", "plant", "flip"].includes(motion) && !first.includes(">");
    const hit = plain ? [[pose, ways[(Math.floor(el / 4) + (native ? 1 : 0)) % 4], effect].filter(Boolean).join("."), ...more].join(" ") : hits;
    const [body, gait] = words(run), run2 = body && body !== "r" && el % 3 === 2 && ["dash", "gallop", "glide"].includes(gait) ? body + " leap" : run;
    out = [wind, run2, way[(el + (native ? 2 : 0)) % 4] || stance, hit, end].join(" | ");
  } else if (role === "field") {
    const list = words(hits), [pose, motion, effect] = list.at(-1).split(">").at(-1).split("."), other = { plant: "slam", rise: "brace", brace: HAND.test(effect) ? "plant" : "rise" }[motion];
    if (el % 2 && other && !list.at(-1).includes(">")) list[list.length - 1] = [pose, other, effect].filter(Boolean).join(".");
    const [hop, turn, down] = [stance + ".hop", stance + ".turn", coil + ".coil"], lead = native ? "" : [[hop, hop], [hop], [down], [turn], [hop, down], [down, turn], [turn, hop], [down, hop], [turn, down], [hop, turn], [down, down], [hop, down, hop]][el].join(" ");
    out = [wind, run, lead, list.join(" "), end].join(" | ");
  } else out = [el % 2 ? wind : coil + " " + coil, run, ["", stance + ".hop", stance + ".turn", coil + ".coil"][(el + ({ bolt: 0, twins: 1, wave: 2, feather: 3 }[technique.motion] ?? 0) + (native ? 1 : 0)) % 4], hits, end].join(" | ");
  if (!validTrack(id, out)) out = text;
  varied.set(key, out); return out;
}
const hits_ = row => hits(row);
const LIBRARY = { bolt: "shoot", twins: "shoot", wave: "wave", feather: "wave", breath: "breath", field: "field", claws: "strike", palm: "strike", combo: "strike", paw: "strike", kick: "strike", ram: "ram", rush: "ram" };
// Inferlore waits with his arms folded (b1). Nobody starts a punch like that: inside an attack
// he is in his fighting stance (a1), and folds his arms again when it is over.
const unfolded = text => text.replace(/\bb1\b/g, (word, at) => at > text.lastIndexOf("|") ? word : "a1");
// The track text for an action, or null when it should play its authored clip.
export function trackFor(id, action, count = 1) {
  const drawn = drawnTrack(id, action, count), text = action?.technique ? twist(id, action.technique, drawn) : drawn;
  if (!text) return null;
  const mine = editsFor(id)[trackSlot(id, action, count)];
  return mine && validTrack(id, mine) ? mine : id === "inferlore" ? unfolded(text) : SLASH[id] ? standing(text, SLASH[id]) : text;
}
export function drawnTrack(id, action, count = 1) {
  const s = tracksOf(id);
  if (!s || !action || AUTHORED.test(action.animationClip || "")) return null;
  const technique = action.technique;
  if (technique) {
    const own = s.moves[techniqueIdentity(technique)];
    if (own) return own;
    // Down into the ground, along under it, and up through it.
    if (technique.dig) { const [wind, run, , hits, end] = s.ram.split("|"), pose = words(run)[0], under = pose && pose !== "r" ? pose : words(wind)[0].split(".")[0], out = words(hits)[0].split(">").at(-1).split(".")[0]; return `${wind.trim().split(/\s+/)[0].split(".")[0]}.sink | ${under} tunnel | ${under}.sink | ${out}.rise.claw | ${end.trim()}`; }
    // The biggest move of an element takes its time: it gathers, looks up, and brings it down.
    if (technique.ultimate) { const [wind, , , hits, end] = s.field.split("|").map(p => p.trim()), coil = words(wind)[0].split(".")[0], stance = words(end).at(-1).split(".")[0], up = `${coil} ${coil}.coil ${stance}.lift | | ${stance}.hang | ${hits} | ${end}`, plain = `${coil} ${coil} ${coil} | | ${stance}.hop | ${hits} | ${end}`; return validTrack(id, up) ? up : plain; }
    if (action.kind === "defense") return null;
    const role = LIBRARY[technique.motion] || { strike: "strike", heavy: "ram", cast: "shoot" }[technique.clip] || "strike";
    if (action.kind === "melee" && !["strike", "ram"].includes(role)) return another(id, "ram", technique, s.ram);
    if (action.kind !== "melee" && ["strike", "ram"].includes(role)) return another(id, action.kind === "area" ? "field" : "shoot", technique, action.kind === "area" ? s.field : s.shoot);
    return another(id, role, technique, s[role] || (role === "wave" ? s.shoot : s.strike));
  }
  if (action.move === "strike") return s.basic[(Math.max(1, count) - 1) % s.basic.length];
  if (action.move === "heavy") return s.charged;
  if (action.move === "signature") return s.burst;
  return action.move === "cast" ? s.shoot : null;
}

const REST = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, ghosts: 0 };
const spring = (s, rate = 15, wave = 34) => Math.exp(-s * rate) * Math.cos(s * wave);
// p: 0→1 through this beat. s: seconds since it began. hit: seconds since the
// contact it belongs to (negative while still swinging in).
const MOTIONS = {
  "": (p, s) => ({ sx: 1 + .05 * spring(s), sy: 1 - .05 * spring(s) }),
  coil: (p, s) => { const k = smooth(clamp(s / .16)); return { dx: -.05 * k, sx: 1 + .05 * k, sy: 1 - .07 * k + .012 * Math.sin(s * 40) * k, rot: -.03 * k }; },
  // Head down, pouring something very hot on whoever is below.
  pour: (p, s) => ({ rot: .46, dx: .02 * Math.sin(s * 37), dy: .012 * Math.sin(s * 9), sx: 1 + .02 * Math.sin(s * 29), sy: 1 - .02 * Math.sin(s * 29) }),
  jab: (p, s, hit) => ({ dx: .07 * Math.exp(-Math.max(0, hit) * 7), sx: 1 + .10 * spring(s, 20), sy: 1 - .07 * spring(s, 20), ghosts: hit < .05 ? .6 : 0 }),
  lunge: (p, s, hit) => ({ dx: .13 * Math.exp(-Math.max(0, hit) * 5), sx: 1 + .13 * spring(s), sy: 1 - .10 * spring(s), rot: .05 * Math.exp(-s * 6), ghosts: hit < .06 ? .8 : 0 }),
  low: (p, s, hit) => ({ dx: .12 * easeOut(clamp(s / .12)) * Math.exp(-Math.max(0, hit) * 3), sy: 1 - .06 * spring(s), sx: 1 + .08 * spring(s), ghosts: .5 * (1 - p) }),
  rise: (p, s) => ({ dy: .17 * Math.sin(Math.PI * clamp(s / .46)), dx: .05 * (1 - p), sy: 1 + .12 * spring(s), sx: 1 - .08 * spring(s), ghosts: s < .16 ? .6 : 0 }),
  // One paw at a time: the same arm goes for the head, or ducks in under the guard.
  reach: (p, s, hit) => ({ rot: -.34 * Math.exp(-Math.max(0, hit) * 3), dx: .10 * Math.exp(-Math.max(0, hit) * 5), dy: .05 * Math.sin(Math.PI * clamp(s / .30)), sy: 1 + .08 * spring(s), sx: 1 + .05 * spring(s), ghosts: hit < .05 ? .6 : 0 }),
  dip: (p, s, hit) => ({ rot: .24 * Math.exp(-Math.max(0, hit) * 3), dx: .13 * Math.exp(-Math.max(0, hit) * 5), sy: .90 + .05 * spring(s), sx: 1.05 + .08 * spring(s), ghosts: hit < .05 ? .6 : 0 }),
  slam: (p, s, hit) => hit < 0 ? { dy: .26 * clamp(-hit / .1), rot: .12, sy: 1.08, sx: .95, ghosts: .8 } : { sx: 1 + .20 * spring(hit, 11, 26), sy: 1 - .22 * spring(hit, 11, 26) },
  plant: (p, s, hit) => ({ dy: hit < 0 ? .12 * clamp(-hit / .07) : 0, sx: 1 + .16 * spring(Math.max(0, hit), 10, 26), sy: 1 - .18 * spring(Math.max(0, hit), 10, 26) }),
  // A slam that starts from standing: up at once, over the top, and down on the hit.
  lift: p => ({ dy: .20 * easeOut(p), sy: 1 + .10 * (1 - p), sx: 1 - .07 * (1 - p), ghosts: .7 }),
  hang: p => ({ dy: .32 - .04 * p * p, rot: .05 + .07 * p }),
  soar: p => ({ dy: .46 * Math.sin(Math.PI * clamp(p * .80 + .02)), sy: 1 + .10 * Math.exp(-p * 9), sx: 1 - .07 * Math.exp(-p * 9), rot: -.04 + .16 * smooth(p), ghosts: p < .4 || p > .8 ? .7 : .2 }),
  hop: p => ({ dy: .20 * Math.sin(Math.PI * clamp(p * .5 + .1)), sy: 1.05, sx: .97 }),
  fly: (p, s, hit) => ({ dy: .10 * Math.exp(-Math.max(0, hit) * 9), dx: .12 * Math.exp(-Math.max(0, hit) * 5), rot: .05, sx: 1 + .12 * spring(s, 12), sy: 1 - .08 * spring(s, 12), ghosts: hit < .08 ? 1 : 0 }),
  flip: (p, s) => ({ rot: TAU * easeOut(clamp(s / .34)), dy: .20 * Math.sin(Math.PI * clamp(s / .36)), ghosts: .4 }),
  // Flat spins read as a quick turn on the spot: the body narrows and widens.
  // As a hit, the turn is over by the time it lands and the full pose reads.
  twirl: (p, s, hit) => {
    if (hit > -.5) return { sx: clamp(.40 + s * 14, .40, 1) + .08 * spring(s), sy: 1 - .06 * spring(s), rot: -.16 * Math.exp(-s * 14), dx: .08 * Math.exp(-Math.max(0, hit) * 5), dy: .05 * Math.sin(Math.PI * clamp(s / .3)), ghosts: hit < .06 ? .6 : 0 };
    const turn = clamp(s / .40), c = Math.cos(TAU * easeOut(turn));
    return { sx: turn < 1 ? (c < 0 ? -1 : 1) * Math.max(.42, Math.abs(c)) : 1, dy: .05 * Math.sin(Math.PI * turn), ghosts: .3 * (1 - turn) };
  },
  turn: (p, s) => ({ sx: clamp(.45 + s * 9, .45, 1), dy: .04 * Math.sin(Math.PI * p) }),
  sweep: (p, s, hit) => ({ rot: -.10 + .16 * easeOut(clamp(s / .16)), dx: .07 * Math.exp(-Math.max(0, hit) * 5), sx: 1 + .12 * spring(s), sy: 1 - .08 * spring(s), ghosts: hit < .05 ? .5 : 0 }),
  roll: (p, s) => ({ rot: s * 19, dy: .02 * Math.abs(Math.sin(s * 14)), ghosts: .8 }),
  wheel: (p, s) => ({ rot: s * 11, dy: .06 * Math.abs(Math.sin(s * 9)), ghosts: .5 }),
  sink: p => ({ dy: -.16 * easeOut(p), sy: .92 }),
  // One finger, and nothing else moves.
  point: (p, s, hit) => ({ dx: -.022 * Math.exp(-Math.max(0, hit) * 14), sx: 1 + .02 * spring(s, 22), sy: 1 - .015 * spring(s, 22) }),
  recoil: (p, s, hit) => ({ dx: .05 - .13 * smooth(clamp(s / .07)) * Math.exp(-Math.max(0, hit) * 5), sx: 1 + .10 * spring(s, 13), sy: 1 - .08 * spring(s, 13) }),
  brace: (p, s) => ({ dx: -.03 + .010 * Math.sin(s * 70), sx: 1 + .03 * Math.sin(s * 31), sy: 1 - .02 * Math.sin(s * 31) }),
};
const GAITS = {
  dash: s => ({ dy: .022 * Math.abs(Math.sin(s * 15)), rot: .07, sx: 1.05, sy: .97, ghosts: 1 }),
  gallop: s => ({ dy: .06 * Math.abs(Math.sin(s * 10.5)), rot: .09 * Math.sin(s * 21), sx: 1 + .05 * Math.sin(s * 21 + 1), ghosts: .7 }),
  hop: s => ({ dy: .11 * Math.abs(Math.sin(s * 9)), sy: 1 + .06 * Math.sin(s * 18), ghosts: .3 }),
  leap: s => ({ dy: .20 * Math.sin(Math.PI * clamp(s / .55 + .08, 0, .9)), rot: -.06 + .20 * clamp(s / .55), ghosts: 1 }),
  soar: s => ({ dy: .20 + .12 * easeOut(clamp(s / .30)), rot: .02 + .05 * clamp(s / .4), ghosts: 1 }),
  // Over and over through the air, tucked into a ball. It leaves the ground stretched out (`stride`).
  somersault: s => ({ dy: .30 * easeOut(clamp(s / .22)) + .03 * Math.sin(s * 5), rot: TAU * 1.9 * Math.max(0, s - SPRING), ghosts: .55 }),
  glide: s => ({ dy: .09 + .02 * Math.sin(s * 9), rot: .04, ghosts: 1 }),
  swim: s => ({ dy: .06 + .035 * Math.sin(s * 13), rot: .13 * Math.sin(s * 13 + 1), sx: 1 + .04 * Math.sin(s * 26), ghosts: .8 }),
  // Two drawings of one S-curve, one after the other: the wave runs through the body.
  slither: s => ({ dy: .012 * Math.abs(Math.sin(s * 11)), rot: .02 * Math.sin(s * 22), sx: 1 + .03 * Math.sin(s * 22), ghosts: .5 }),
  corkscrew: s => ({ dy: .08, rot: s * 15, ghosts: 1 }),
  roll: s => ({ dy: .03 * Math.abs(Math.sin(s * 14)), rot: s * 19, ghosts: 1 }),
  wheel: s => ({ dy: .05 * Math.abs(Math.sin(s * 9)), rot: s * 12, ghosts: .7 }),
  // Deep enough that only a ridge of earth and the tips show.
  tunnel: s => ({ dy: -.34 + .02 * Math.sin(s * 30), sx: 1.02, sy: .96, ghosts: 0 }),
  burrow: s => ({ dy: -.17 + .02 * Math.sin(s * 30), sx: 1.04, sy: .94, ghosts: 0 }),
};
// One closing-in frame: a drawn run cycle, or a single pose carried by a gait.
const SPRING = .13;
const stride = (run, s, lead) => run.gait === "somersault" && s < SPRING && lead ? compose(lead, { dy: GAITS.somersault(s).dy, sy: 1 + .06 * (1 - s / SPRING), ghosts: 1 }) : run.gait === "slither" ? compose(run.pose[0] + (Number(run.pose[1]) + Math.floor(s * 7) % 2), GAITS.slither(s)) : run.pose === "r" ? { ...REST, clip: "pose-r", frame: Math.floor(s * 17) % 8, ghosts: .35 } : compose(run.pose, GAITS[run.gait](s));
const compose = (pose, motion) => ({ ...poseCel(pose), ...REST, ...motion });
const pick = (list, k) => list[Math.min(list.length - 1, Math.floor(clamp(k) * list.length))];
function spread(list, t, from, to, duration, fallback) {
  const width = (to - from) / list.length, n = Math.min(list.length - 1, Math.max(0, Math.floor((t - from) / (width || 1))));
  const item = list[n], start = from + n * width;
  return compose(item.pose, MOTIONS[item.motion || fallback](phase(t, start, start + width), (t - start) * duration, -1));
}

// When each hit pose snaps in, just ahead of its own contact or release.
// A clean throw adds two poses of its own: held overhead, then let go.
const marksOf = action => action.finale?.length ? [...(action.kind === "projectile" ? action.shots : action.contacts), ...action.finale.map(f => f.at)] : action.kind === "projectile" ? action.shots
  : action.throwAt && action.clean ? [action.contacts[0], action.technique?.liftAt ?? action.contacts[0] + .10, action.throwAt] : action.throwAt ? [action.contacts[0]] : action.contacts;
export function hitTimes(action) {
  const marks = marksOf(action);
  return marks.map((at, i) => at - Math.min(.045, (at - (i ? marks[i - 1] : 0)) * .45));
}

// Sea of Lava, in the drawings of sheet c: knees bent, off the floor with one beat of the wings,
// a breath, and then the wings keep it up there for as long as it pours (fx/lava.js, soarOf).
function skyPose(action) {
  const s = action.t, t = s / action.duration, last = action.contacts.at(-1) + .03, { crouch, rise } = SOAR;
  if (s < crouch) { const k = s / crouch; return compose("c1", { dy: 0, sx: 1 + .07 * Math.sin(Math.PI * Math.min(1, k * .8)), sy: 1 - .12 * Math.sin(Math.PI * Math.min(1, k * .8)) }); }
  const up = clamp((s - crouch) / rise);
  if (up < .30) return compose("c2", { sy: 1 + .12 * (1 - up / .30), sx: 1 - .08 * (1 - up / .30), ghosts: .8 });
  if (up < .62) return compose("c3", { ghosts: .5, sy: 1 + .03 * (1 - up) });
  if (t < action.contacts[0] - .012) return compose("c4", { dy: .012 * Math.sin(s * 9), sx: 1 + .04 * up, sy: 1 + .02 * up });
  if (t < last) { const beat = s * 2.6 % 1, down = beat > .5; return compose(down ? "c6" : "c5", { rot: POUR, dy: .03 * Math.sin(beat * TAU), dx: .012 * Math.sin(s * 37), sx: 1 + .015 * Math.sin(s * 29) }); }
  const land = phase(t, last, .955);
  if (t < .955) return compose(land < .28 ? "c4" : "c7", { rot: .03 * Math.sin(s * 5) });
  const d = phase(t, .955, 1); return compose(d < .7 ? "c8" : "b1", { sx: 1 + .10 * Math.max(0, 1 - d * 2), sy: 1 - .12 * Math.max(0, 1 - d * 2) });
}
// Held up by wings for as long as the move lasts (`lift`, in body sizes).
export function actionPose(id, action, count = 1) {
  const pose = poseOf(id, action, count), up = action?.technique?.lift;
  if (pose && up) { const t = action.t, k = smooth(clamp(Math.min(t / .20, (action.duration - t) / .24))); pose.dy += up * k + .02 * k * Math.sin(t * 9); }
  return pose;
}
function poseOf(id, action, count) {
  const s = tracksOf(id);
  if (!s || !action) return null;
  const t = clamp(action.t / action.duration), d = action.duration;
  if (action.move === "step") {
    const arc = Math.sin(Math.PI * t);
    return compose(t < .85 ? s.dodge : s.ready, { dy: .05 * arc, rot: s.tumble ? -TAU * easeOut(phase(t, 0, .85)) : -.12 * arc, ghosts: arc });
  }
  const text = trackFor(id, action, count);
  if (!text) {
    if (action.kind !== "defense") return null;
    const e = action.t; // brace: sink into the guard, then breathe behind it
    return compose(s.guards?.[techniqueIdentity(action.technique)] || s.guard, { sx: 1 + .10 * spring(e, 10, 24) + .008 * Math.sin(e * 8), sy: 1 - .10 * spring(e, 10, 24) - .008 * Math.sin(e * 8) });
  }
  if (action.technique?.sea && sheetsFor(id).includes("c")) return skyPose(action);
  const track = parseTrack(action.air && s.air ? text.replace(/^s2\b/, "c2").replace(/s1 b1$/, "c2 c1").replace(/\bb1$/, "c1") : text), marks = marksOf(action);
  // The star has caught somebody: one hard yank, and it holds on until the move is over.
  if (action.pulledAt >= 0 && t < .93) { const s = action.t - action.pulledAt; return compose(track.end[0].pose, { dx: -.05 * Math.exp(-s * 6), rot: -.05 * Math.exp(-s * 5), sx: 1 + .05 * spring(s, 12), sy: 1 - .05 * spring(s, 12) }); }
  const melee = action.kind === "melee", whirl = whirlOf(id, action);
  // A counter keeps still, blades crossed, until somebody is in it.
  if (whirl?.when === "met" && !action.landed && t < (action.liveUntil || 0) && t > .04) return compose(s.guard, { sx: 1 + .012 * Math.sin(action.t * 31), sy: 1 - .012 * Math.sin(action.t * 31) });
  if (whirl && spinning(action, whirl, t, track, marks)) {
    const s = action.phase === "approach" ? action.approachTime || 0 : .5 + action.t, fast = whirl.rate * (1 + .3 * ((action.rev || 1) - 1));
    return compose(whirl.poses[Math.floor(s * fast) % whirl.poses.length], { dy: whirl.hover || 0, dx: .02 * Math.sin(s * 23), rot: (whirl.tilt || 0) + .03 * Math.sin(s * 31), sx: 1 + .03 * Math.sin(s * 40), sy: 1 - .03 * Math.sin(s * 40), ghosts: whirl.ghosts ?? .5 });
  }
  if (melee && action.phase === "startup") return spread(track.wind, t, 0, STARTUP, d, "coil");
  // Out of the somersault in time: nearly there, he opens up above his target and winds up for the blow.
  if (melee && action.phase === "approach" && track.run?.gait === "somersault" && track.pre[0] && action.foe && Math.abs(action.foe.x - action.positionX) < .31 && (action.approachTime || 0) > SPRING) return compose(track.pre[0].pose, { dy: .30, rot: .10, ghosts: .6 });
  if (melee && action.phase === "approach" && track.run) return stride(action.air && track.run.pose !== "r" && track.run.gait !== "slither" ? { pose: track.run.pose, gait: "glide" } : track.run, (action.approachTime || 0) + .02, track.wind[0].pose);
  const snaps = hitTimes(action);
  if (t < snaps[0] && !melee && !action.hover) {
    // No closing the eyes and thinking first: it is in its attack from the first moment, and
    // only a jump or a spin that belongs to the move comes before (combat-rules.js, launch).
    const lead = track.wind.at(-1), moving = track.wind.find(w => AIRBORNE.has(w.motion)), first = track.hits[0].lead || track.hits[0], area = action.kind === "area", s = t * d / launchRate(action);
    if (area && moving) return spread(track.wind.filter(w => w.motion), t, 0, snaps[0], d, "coil");
    if (area && s >= COMBAT.launch.stomp) return compose(first.pose, (MOTIONS[first.motion] || MOTIONS[""])(phase(s, COMBAT.launch.stomp, COMBAT.launch.area), s - COMBAT.launch.stomp, s - COMBAT.launch.stomp));
    const p = clamp(s / (area ? COMBAT.launch.stomp : COMBAT.launch[action.kind] || .12));
    return compose(first.pose, moving ? MOTIONS[lead.motion || moving.motion](p, s, -1) : DRAW[track.pre.at(-1)?.motion || ""](p));
  }
  if (t < snaps[0]) {
    if (track.hits[0].lead && t > snaps[0] - .07) return compose(track.hits[0].lead.pose, MOTIONS[track.hits[0].lead.motion || "coil"](1, .2));
    if (melee && track.pre.length) return spread(track.pre, t, Math.min(STARTUP, snaps[0] - .01), snaps[0], d, "coil");
    return spread(track.wind, t, 0, snaps[0], d, "coil");
  }
  const last = marks.length - 1;
  // A planted strike holds its pose for as long as it can still connect.
  const live = action.liveUntil && !action.landed ? action.liveUntil : 0;
  // Whoever breathes keeps breathing until it is nearly there.
  const blowing = action.kind === "projectile" && (action.technique?.motion || action.motion) === "breath" ? .93 : 0;
  const settle = Math.min(.93, Math.max(live, blowing, marks[last] + Math.max(.10, (1 - marks[last]) * (melee ? .34 : .55))));
  if (t < settle) {
    let n = 0;
    while (n < last && t >= snaps[n + 1]) n++;
    const item = track.hits[n % track.hits.length], end = n < last ? snaps[n + 1] : settle;
    const next = n < last ? track.hits[(n + 1) % track.hits.length] : null;
    if (next?.lead && t > snaps[n] + (end - snaps[n]) * .52) return compose(next.lead.pose, MOTIONS[next.lead.motion || "coil"](phase(t, snaps[n], end), .12));
    return compose(item.pose, (MOTIONS[item.motion] || MOTIONS[""])(phase(t, snaps[n], end), (t - snaps[n]) * d, (t - marks[n]) * d));
  }
  const item = pick(track.end, phase(t, settle, 1.001)), k = phase(t, settle, 1);
  // Melee fighters hop back to their mark; casters simply relax.
  return compose(item.pose, { dy: melee && track.run ? .07 * Math.sin(Math.PI * k) : 0, sx: 1 + .03 * Math.sin(Math.PI * k), sy: 1 - .03 * Math.sin(Math.PI * k) });
}

// Does a ground move open with a jump or a spin? Then nothing leaves it until it comes down.
export const opensMoving = (id, action) => { const text = trackFor(id, action); return !text || parseTrack(text).wind.some(w => AIRBORNE.has(w.motion)); };
// The effect cues of an action, for fx/strikes.js.
export function hitCues(id, action, count = 1) {
  const text = trackFor(id, action, count);
  if (!text) return null;
  const track = parseTrack(text);
  const marks = action.throwAt || action.finale?.length || action.kind === "projectile" ? marksOf(action) : action.contacts || [action.contact ?? .55];
  return { track, hits: marks.map((at, i) => ({ at, ...track.hits[i % track.hits.length] })) };
}

// Who does something of its own after a win. Each row is a pose and when it starts; "cross" is
// two blades grinding along each other, and they let go with sparks at every time in `scrapes`.
const WINS = { verdantis: { poses: [[0, "b6"], [.16, "a7"], [.44, "b6"], [.66, "a7"], [.90, "b6"]], cross: "a7", scrapes: [.44, .90] } };
export const scrapesOf = id => WINS[id]?.scrapes || [];
function winPose(show, won) {
  const i = Math.max(0, show.poses.reduce((k, [at], j) => won >= at ? j : k, 0)), [at, pose] = show.poses[i], age = won - at;
  if (pose === show.cross) return compose(pose, { dx: .012 * Math.sin(won * 95), sx: 1 - .05 * clamp(age / .12), sy: 1 + .02 * clamp(age / .12) });
  return compose(pose, { sx: 1 + (i ? .11 : .02) * Math.exp(-age * 9), sy: 1 - (i ? .04 : 0) * Math.exp(-age * 9) + .010 * Math.sin(won * 4) });
}
// Every state outside an action: ready, charging, hurt, knocked out, cheering.
export function restPose(id, { clock = 0, charging = -1, gathering = -1, hurt = 0, reeling = -1, hopping = -1, down = -1, won = -1, side = 0, air = false } = {}) {
  const s = tracksOf(id);
  if (!s) return null;
  const lift = s.floats ? .035 + .02 * Math.sin(clock * 2.1 + side) : 0;
  if (down >= 0) {
    const fall = easeOut(clamp(down / .42)), bounce = Math.abs(Math.sin(clamp((down - .30) / .30) * Math.PI)) * .05;
    return compose(s.hurt, { rot: -.80 * fall, dx: -.16 * fall, dy: .16 * Math.sin(Math.PI * clamp(down / .36)) + bounce - .07 * fall });
  }
  if (won >= 0 && WINS[id]) return winPose(WINS[id], won);
  if (won >= 0) return compose(s.win, { dy: lift + .11 * Math.abs(Math.sin(won * 6.2)) * Math.exp(-won * .8), sy: 1 + .05 * spring(won, 6, 20), sx: 1 - .05 * spring(won, 6, 20) });
  if (hurt > 0 || reeling >= 0) {
    const e = reeling >= 0 ? reeling : .25 - hurt;
    return compose(s.hurt, { dx: -.05 * Math.exp(-e * 8), rot: -.14 * Math.exp(-e * 7), dy: lift + .05 * Math.sin(Math.PI * clamp(e / .22)), sx: 1 - .09 * spring(e, 11), sy: 1 + .07 * spring(e, 11) });
  }
  // Let go by somebody who had pulled it in: it jumps back to its own mark.
  if (hopping >= 0) return compose(s.dodge, { dy: lift + .07 * Math.sin(Math.PI * clamp(hopping)), rot: -.08 * Math.sin(Math.PI * clamp(hopping)) });
  // Drawing its Aura in (gather.js): it plants its feet, sinks a little and shakes with it.
  if (gathering >= 0) { const k = easeOut(clamp(gathering / .35)), pulse = Math.sin(clock * 9); return compose(s.ready, { dx: .006 * k * Math.sin(clock * 74), sx: 1 + (.045 + .014 * pulse) * k, sy: 1 - (.055 + .016 * pulse) * k, dy: lift }); }
  if (charging >= 0) {
    const k = clamp(charging / .43);
    return compose(s.charge, { dx: -.04 * k + (k === 1 ? .006 * Math.sin(clock * 90) : 0), sx: 1 + .05 * k, sy: 1 - .07 * k, dy: lift });
  }
  // Up in the air it beats its wings on the spot.
  if (air) { const beat = Math.sin(clock * 7 + side); return compose(s.air || s.dodge, { dy: .025 * beat, sy: 1 + .035 * beat, sx: 1 - .025 * beat, rot: .03 * Math.sin(clock * 2.3 + side) }); }
  // A boxer never stands still: light on the toes, up and down.
  if (s.bounce) { const step = Math.abs(Math.sin(clock * 5.2 + side)); return compose(s.ready, { dy: .034 * step, dx: .014 * Math.sin(clock * 2.6 + side), sy: .975 + .035 * step, sx: 1.02 - .025 * step }); }
  const breath = Math.sin(clock * s.tempo + side * 1.7);
  return compose(s.ready, { sy: 1 + .016 * breath, sx: 1 - .010 * breath, rot: s.floats ? .02 * Math.sin(clock * 1.3 + side) : 0, dy: lift });
}
// Every cel a species can be asked for; used to preload and to test.
export function posesUsed(id) {
  const s = tracksOf(id);
  if (!s) return [];
  const texts = [...s.basic, s.charged, s.burst, ...Object.values(s.moves), ...["shoot", "wave", "breath", "field", "strike", "ram"].map(k => s[k]).filter(Boolean)];
  const used = new Set([...(s.air ? [s.air, "t1", "t2", "t3", "t4"] : []), ...Object.values(s.guards || {}), s.ready, s.guard, s.hurt, s.win, ...(WINS[id]?.poses.map(([, pose]) => pose) || []), s.dodge, s.charge]);
  for (const text of texts) { const t = parseTrack(text); for (const item of [...t.wind, ...t.pre, ...t.hits, ...t.end]) { used.add(item.pose); if (item.lead) used.add(item.lead.pose); } if (t.run?.pose === "r") for (let n = 1; n < 9; n++) used.add("r" + n); else if (t.run) { used.add(t.run.pose); if (t.run.gait === "slither") used.add(t.run.pose[0] + (Number(t.run.pose[1]) + 1)); } }
  return [...used];
}
export { MOTIONS, GAITS };
// The pose sheets a duel needs for this fighter's equipped moves.
export function sheetsUsed(id, techniques = []) {
  const s = tracksOf(id), used = new Set("ab");
  if (!s) return [];
  const add = text => { if (text) for (const code of text.match(/[a-z](?=\d)|r(?= run)/g) || []) used.add(code); };
  for (const t of techniques) if ((t?.sea || t?.clones) && sheetsFor(id).includes("c")) used.add("c");
  for (const t of techniques) if (t?.whirl && sheetsFor(id).includes(t.whirl.poses[0][0])) used.add(t.whirl.poses[0][0]);
  [...s.basic, s.charged, s.burst, s.dodge, ...Object.values(editsFor(id)), ...techniques.flatMap(t => [trackFor(id, { technique: t, kind: t.kind || "melee", move: t.clip, animationClip: t.animationClip }), s.guards?.[techniqueIdentity(t)]])].forEach(add);
  return [...used].filter(code => sheetsFor(id).includes(code)).map(code => "pose-" + code);
}
