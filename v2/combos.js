// Basic attacks. Everybody fights with the body they have, and nobody hits twice in a row
// with the same hand unless a real fighter would (a double jab). A Monari has three
// combinations that take turns, and they grow with it:
//   first stage   one or two hits, some fighters three, always Neutral
//   second stage  three hits, and the last one can leave something behind (GIFTS)
//   final stage   up to four, and the last one carries its element as well
// How a hit is written: pose, how the body moves, what lands. "b2^punch" is an uppercut
// with pose b2. The signs:  : straight  ^ rising  _ from above  ~ spinning  ! flying  . low  / for the head  , under the guard
// "b7>b3_fist" raises the arms with b7 first. Data only, read by choreo.js and duel.js.
import { STAGE_BASE, STAGES } from "./stages.js";
import { monari } from "./data.js";

const SIGN = { "^": "rise", "_": "slam", "~": "twirl", "!": "fly", ".": "low", "/": "reach", ",": "dip" };
const PLAIN = { bite: "lunge", horn: "lunge", body: "lunge", kick: "lunge", blade: "lunge", fist: "lunge", tail: "sweep", wing: "sweep", whip: "sweep", axe: "sweep" };
const HIT = /^(?:([a-z]\d)>)?([a-z]\d)([:^_~!./,])([a-z]+)$/;
// One written hit as choreo.js reads it.
export function hit(word) {
  const m = HIT.exec(word); if (!m) throw new Error("Not a hit: " + word);
  const [, lead, pose, sign, effect] = m, motion = SIGN[sign] || PLAIN[effect] || "jab";
  return `${lead ? lead + ".hop>" : ""}${pose}.${motion}.${effect}`;
}
// The creator's rule (Dec 31): a raised arm on its own looks like a high five. So b2 with a claw
// or a fist goes up first and comes down as the blow, in a pose its neighbours don't use. Real
// uppercuts have a drawing of their own (a4, c3, c6) and stay.
const UP = /^(b2|b6)\^(claw|punch|paw|palm|fist)$/;
export const comesDown = words => words.map((w, i) => { const m = UP.exec(w); if (!m) return w; const near = [words[i - 1], words[i + 1]].join(" "), into = /claw|paw/.test(m[2]) ? ["b7", "a2", "b4"] : ["a2", "b7", "b4"]; return `${i && i === words.length - 1 ? m[1] + ">" : ""}${into.find(p => !near.includes(p)) || "a5"}_${m[2]}`; });
export const hits = text => comesDown(text.trim().split(/\s+/)).map(hit);

export const COMBOS = {
  // The creator's first ones
  miko: ["a2:punch a3:punch a5:kick", "a3:punch a2:punch a4^punch", "b5.kick a2:punch a6~kick", "a5:kick a2:punch b4_kick"],
  mirox: ["a2:punch a3:punch a5:kick a6~kick", "b5.kick a4^punch a7!kick", "a3:punch a2:punch a6~kick b4_kick"],
  flarepaw: ["c2:palm c3:palm c5:palm", "c5:palm c3:palm c4:palm", "c3:palm c4:palm c3/palm"],
  pyrotorch: ["a2:palm c3:palm c2:kick", "c3:palm a2:palm c1:kick", "c2:kick a5:tail c4!kick"],
  inferlore: ["c1:punch c2:punch c4:kick c3^fist", "c4:kick c2:punch c1:fist", "c2:punch c1:punch c3^fist b7_fist"],
  droplet: ["c2:punch a3:punch", "a2:claw b6!kick", "a3:punch a2:claw"],
  frostrend: ["a2:punch b4~punch b2:kick", "b6^punch a5:tail b7>b3_fist", "a2:punch a5:tail b2:kick"],
  glaciarion: ["a2:punch b2:fist b4~punch b7>b3_fist", "b2:fist a5:tail a2:punch", "b4~punch b2:fist a5:tail b7>b3_fist"],
  sproutodon: ["b5:bite a5:tail", "b2:horn b5:bite", "a5:tail b2:horn"],
  thornadon: ["a2:claw b5:bite a5:tail", "b2:horn a2:claw b3:kick", "b4~tail b5:bite b2:horn"],
  sylvatitan: ["a2:punch b4~fist b2:horn b7>b3_fist", "a5:tail a2:punch b4~fist", "b2:horn a2:punch a5:tail b7>b3_fist"],
  umbrelette: ["a2:claw a3:claw", "a3:claw a6:tail", "a3:claw a4^claw"],
  umbrevane: ["a2:claw a5:tail b2^punch", "b2^claw b4~kick a5:tail", "a5:tail a2:claw b4~kick"],
  umbralord: ["a2:claw b4~claw a5:tail c7:claw", "b5:claw a5:tail b2^punch", "b4~claw a2:claw a5:tail c7:claw"],
  // The survey
  voltkit: ["a2:claw a3:claw", "a3:claw a7:tail", "a2:claw a5!claw"],
  pangnor: ["a2:horn", "a6:tail b5:body", "b5:body a5_stomp"],
  aegarthund: ["a2:horn a6:tail a5_stomp", "b5:body a2:horn a6:tail", "a4:claw a2:horn a5_stomp"],
  pufflet: ["a2:paw b4:paw", "a5:tail a2:paw", "b4:paw a4~body"],
  galefang: ["a2:claw a5:tail b4:claw", "b4:claw a4~body a5:tail", "a5:tail a2:claw a4~body"],
  tempestik: ["a2:claw a5:tail b4:claw a4~body", "b4:claw a5:tail a2:claw", "a5:tail a2:claw a4~body b4:claw"],
  sparail: ["a2:beak a6:wing", "b2!claw b7:tail", "a6:wing a2:beak"],
  voltrike: ["a2:beak a6:wing b2!claw", "b7:tail a2:beak b5~wing", "a6:wing b7:tail b2!claw"],
  railshrike: ["a2:beak a6:wing b7:tail b2!claw", "b7:tail b2!claw a2:beak", "b5~wing a2:beak b7:tail b2!claw"],
  budzap: ["a2:bite b2:paw", "b2:paw b3:tail", "a5:tail a2:bite"],
  stormpetal: ["a2:bite b3:tail b2:claw", "b2:claw a5:tail a2:bite", "b4~tail b2:claw b3:tail"],
  bloomfawn: ["a2:paw a3:kick", "a3:kick b6:horn", "b5:paw b2~kick"],
  bloomhart: ["a2:kick b6:horn a3:kick", "b5:kick b6:horn b4^kick", "b6:horn a3:kick a2:kick"],
  duskhare: ["a2:claw b2:claw", "a3^claw a5~kick", "b3:claw a5:kick"],
  noxvane: ["a2:claw a5:blade b2^claw", "b5:claw b4~blade a2:claw", "a5:blade a2:claw b4~blade"],
  chipcub: ["a2^horn b3:claw", "b4:horn", "b3:claw b7:body"],
  riftusk: ["a2^horn b3:claw b4:horn", "b3:claw a2^horn a5:body", "b4:horn b3:claw b6^horn"],
  glintcub: ["a2:claw a5:bite", "b2:claw b3:tail", "a5:bite a2:claw"],
  gleamfang: ["a2:claw b3:tail a5:bite", "b2:claw a5:bite b3:tail", "b3:tail a2:claw b4:bite"],
  lavyke: ["a3:horn b6:tail", "a2:claw b2:claw", "b3:bite b6:tail"],
  volkrax: ["a2:claw b3:bite b6:tail", "b2:claw b6:tail b3:bite", "b3:bite a2:claw b6:tail"],
  volkarax: ["a2:claw b3:bite b2:claw b6:tail", "b6:tail b3:bite a2:claw", "b2:claw b6:tail a2:claw b3:bite"],
  zapolotl: ["b2:paw a4:tail", "a2:horn b5_body", "a4:tail a2:horn"],
  reefflash: ["a2:bite a4:tail b2:wing", "b2:wing a2:bite b5_body", "a4:tail b2:wing a2:bite"],
  lambeau: ["a2:horn b4:body", "a4:paw a2:horn", "b4:body b5_stomp"],
  rambuoy: ["a2:horn b4:punch a5!body", "b4:punch a2:horn a4>b5_fist", "a5!body b4:punch a2:horn"],
  tidaltor: ["a2:horn b4:punch a5!body a4>b5_fist", "b4:punch a2:horn a4>b5_fist", "a5!body a2:horn b4:punch a4>b5_fist"],
  // The lines that joined
  foamlet: ["a2:beak b2:kick", "a6:wing a2:beak", "b2:kick b7:tail"],
  crestwave: ["a2:beak a6:wing b2:claw", "b7:tail b4:wing a2:beak", "b2:claw b5~wing b7:tail"],
  aqualume: ["a2:beak a6:wing b2:claw b7:tail", "b4:wing b7:tail a2:beak", "b2:claw b5~wing a2:beak b7:tail"],
  gemora: ["a2:claw b2^claw", "a5:tail b7:claw", "b7:claw a5:tail"],
  gemorax: ["a2:claw a5:tail b2^punch", "b5:claw b4~tail b3_fist", "a5:tail a2:claw b4~tail"],
  fernix: ["a2:punch a5:kick b5:tail", "b2:punch b7:kick b4~tail", "b5:tail a2:punch a5:kick"],
  wispiki: ["a2:claw b2^claw", "a5~kick b3:claw", "b3:claw a5:kick"],
  vexmaki: ["a2:claw a5~kick b2^claw", "b3:claw b4~tail a5:kick", "a5:kick a2:claw b4~tail"],
  malakuro: ["a2:blade b2^blade a5.blade b7_blade", "a5.blade b4~blade a2:blade", "b3:blade a5.blade b2^blade b7_blade"],
  shadynt: ["a2:horn a5:tail", "b3:bite b2:horn", "a5:tail b3:bite"],
  shadrift: ["a2:claw a5:tail b2^claw", "b3:claw b4~claw a5:tail", "a5:tail a2:claw b4~claw"],
  shadereave: ["a2:claw a5:tail b2^claw b7_claw", "b3:claw b4~claw a5:tail", "b4~claw a2:claw a5:tail b7_claw"],
  voltigra: ["a2:punch a5:kick b2^punch", "b3:palm b5.kick b7:kick", "a2:punch b7:kick a5~kick"],
  glacia: ["a3!horn a5:tail", "a5:tail a3!horn", "a3!horn b2^kick"],
  // Teams
  "vivix-dark": ["a2:punch b7:kick b2^punch", "b3:palm a5:tail b7:kick", "b2^punch b4~tail a2:punch"],
  "vivix-light": ["a2:punch b7:kick b2^punch", "b3:palm a5:tail b7:kick", "b2^punch b4~kick a2:punch"],
  "vivix-flora": ["a2:punch a5:tail b2^punch", "b4~punch a5:tail b7:kick", "b2^punch b7:kick a2:punch"],
  // Boxing: jab, cross, hook. Double jab, cross, uppercut. Hook to the body, cross, kick.
  vivix: ["c2:punch c3:punch c4:punch", "c2:punch c2:punch c3:punch c6^punch", "c5.punch c3:punch c8:kick", "c3:punch c4:punch a5:tail"],
  mu: ["a2:palm a5:tail", "b5:palm b4~tail", "a5:tail b2:palm"],
  mueclis: ["a2:claw b2^kick a5:tail", "b5:palm a5:tail b2:kick", "b4~kick a2:claw b2^kick"],
  spinlet: ["a2:claw b2:bite", "a5:body b2:bite", "a2:claw a5:body"],
  webburn: ["a2:whip a5:whip b4~whip", "b2:whip b4~whip b7!body", "a5:whip a2:whip b7!body"],
  arachnixor: ["a2:claw b2:claw a5:blade b7_claw", "a1:kick b2:claw a5:blade", "b2:claw a2:claw a1:kick b4~blade"],
  corali: ["a2:claw b2:horn", "a5:tail b2:horn", "b4~tail a2:claw"],
  coravyn: ["a2:claw a5:tail b2:horn", "b2:horn a2:claw b4~tail", "a5:tail a2:claw b7!body"],
  coralyth: ["a2:claw b2:kick a5:tail b7_claw", "b2:kick a2:claw b4~tail", "a5:tail a2:claw b4~tail b7_claw"],
  voltiger: ["a2:claw b2:bite", "a5:tail b2:bite", "a2:claw b4~kick"],
  thundrileon: ["a2:claw b2:bite a5:tail", "b6^claw b2:bite b4~tail", "a5:tail a2:claw b7_claw"],
  "thundrileon-attack": ["a2:claw b2:kick a5:tail b7_claw", "b4:claw a5:tail b2:kick", "a5:tail a2:claw b2:kick b7_claw"],
  boltling: ["a2:beak b2:kick", "a5:wing a2:beak", "b2:kick b5:wing"],
  stormtalon: ["a2:claw b2:kick a5:wing", "b6^punch b5:wing b2:kick", "a5:wing a2:claw b7_claw"],
  stellison: ["a2:tail b2:body", "a5:tail b4~tail", "b5:tail b2:body"],
  amplaris: ["a2:palm a5:tail b2:claw", "b5:palm b4~tail a2:palm", "b2:claw a5:tail b7!body"],
  luminox: ["a2:punch c1:punch c2~kick", "c1:punch a5:blade c3^punch", "a2:punch c4:kick c3^punch"],
  quartzen: ["a2:punch a5:blade b2^punch", "b2^punch b4~fist", "a5:blade a2:punch b7>b3_fist"],
  // The crews (3.27)
  lumikid: ["a2:body a5:whip", "b2:body a2:body", "a5:whip b4~body"],
  rubilith: ["a2:body a5:whip b2:body", "b2:body b4~body a2:body", "a5:whip a2:body b7!body"],
  solenoris: ["a2:body a5:whip b2^body b7_body", "b2:body b4~body a5:whip", "a5:whip a2:body b4~body b7_body"],
  fernling: ["a2:claw a5:tail", "b2^claw a2:claw", "b4~claw a2:claw"],
  verdrake: ["a2:claw b2^claw a5:tail", "a5:tail a2:claw b7_claw", "b4~claw b2^claw a2:claw"],
  gladiaroth: ["a2:claw b2^claw a5:tail b7_claw", "b4~claw a2:claw a5:tail", "a5:tail b2^claw a2:claw b7_claw"],
  breezfur: ["a2:claw b2:bite", "a5:tail a2:claw", "b4~tail b2:bite"],
  skystrike: ["a2:claw b2:kick a5:tail", "b4~kick a2:claw b2:kick", "a5:tail a2:claw b7_kick"],
  rhinkit: ["a2:punch b2:horn", "a5:tail a2:punch", "b2:horn b7>b3_fist"],
  ferrohorn: ["a2:punch b2:horn a5:tail", "b4~punch a2:punch b2:horn", "a5:tail a2:punch b7>b3_fist"],
  bastorhin: ["a2:fist b2:horn a5:tail b7>b3_fist", "b4~fist a2:fist b2:horn", "a5:tail b2:horn a2:fist b7>b3_fist"],
  splashit: ["a2:bite b2:body", "a5:tail a2:bite", "b4~tail b2:body"],
  ripperun: ["a2:bite a5:tail b2:body", "b2:body a2:bite b4~tail", "a5:tail a2:bite b7_bite"],
  shadowfin: ["a2:blade b2:bite a5:tail b7_blade", "b4~blade a2:blade b2:bite", "a5:tail a2:blade b4~blade b7_blade"],
  arclaw: ["a2:claw b2^claw a5:claw", "a5:claw b4~claw a2:claw", "b2^claw a2:claw b7_claw"],
  joltling: ["a2:claw b2:horn", "a5:tail a2:claw", "b4~tail b2:horn"],
  drakolt: ["a2:claw b2:horn a5:blade", "a5:blade a2:claw b2:horn", "b2:horn b4~blade a2:claw"],
  thundrax: ["a2:claw b2:horn a2:claw a5:blade", "c4:axe c5^axe c2>c3_axe", "b2:horn a2:claw b7_claw c4:axe"],
  lunaire: ["b2:beak a2:kick a5~wing", "a5:wing b2:beak a2:kick", "b4~wing a2:kick b2:beak"],
  ignirith: ["a2:claw b2:claw b4:kick", "b2:claw a2:claw a5:tail", "c2:horn a2:claw b7_claw"],
  cindralis: ["a2:beak b2:kick", "a5:wing a2:beak", "b4~wing b2:kick"],
  nebul: ["a2:punch b2^punch", "a5:tail a2:punch", "b4~punch b2^punch"],
  voltabby: ["a2:claw b2:bite", "a5:tail a2:claw", "b2:bite b7_claw"],
  lynxor: ["a2:claw b2:bite a5:tail", "b2:bite a2:claw b7_claw", "a5:tail a2:claw b2:bite"],
  voltlynx: ["a2:claw b2:bite a5:tail b7_claw", "b4~claw a2:claw b2:bite", "a5:tail b2:bite a2:claw b7_claw"],
  monarion: ["a2:paw b2:horn a5:tail", "a5:tail a2:paw b2:horn", "b2:horn a2:paw a4>b3_stomp"],
  monarium: ["a2:paw b2:horn a5:tail a4>b3_stomp", "a5:tail a2:paw b4~tail", "b2:horn a2:paw a5:tail a4>b3_stomp"],
  gravlet: ["a2:claw b2:horn", "a5:tail a2:claw", "b2:horn b7>b3_claw"],
  gravenor: ["a2:claw b2:horn a5:tail", "a5:tail a2:claw b2:horn", "b2:horn a5:tail b7_claw"],
  gravarok: ["a2:claw b2:horn a5:tail a4>b3_fist", "a5:tail a2:claw b2:horn", "b2:horn a2:claw a5:tail a4>b3_fist"],
  solynx: ["a2:claw b2:horn", "a5:tail a2:claw", "b4~tail b2:horn"],
  monarum: ["a2:paw b2:horn", "a5:tail a2:paw", "b2:horn a4>b3_stomp"],
  flareodon: ["a2:claw b2:bite", "a5:tail b2:bite", "b4~tail a2:claw"],
  scorchodon: ["a2:claw b2:bite a5:tail", "b2:bite b4~tail b7_claw", "a5:tail a2:claw b2:bite"],
  pyrumew: ["a2:palm b2:kick", "b5:palm a5:tail", "a5:tail a2:palm"],
  pyranima: ["a2:palm b2^kick a5:tail", "b5:palm b4~tail b2^kick", "a5:tail a2:palm b2^kick"],
  kitserah: ["a2:claw b2:bite", "a5:tail b6^claw", "b2:bite a5:tail"],
  seraphox: ["a2:claw b2:kick a5:tail", "b2:kick a5:tail a2:claw", "a5:tail a2:claw b7!body"],
  lunyx: ["a2:claw b2:bite", "a5:tail b2:bite", "a2:claw a5:tail"],
  lunarok: ["a2:claw b2:bite a5:blade", "b4~blade b2:bite b3_blade", "b6^claw a5:blade b3_blade"],
  lunepi: ["a2:claw b2:horn", "a5:wing a2:claw", "b4~tail b2:horn"],
  lunepir: ["a2:claw b2:kick a5:tail", "b6^claw a5:tail b2:kick", "b4~tail a2:claw b2:kick"],
  lunovir: ["a2:claw b2:bite a5:tail b3_claw", "b2:bite a2:claw a5:tail", "a5:tail b2:bite a2:claw b7!bite"],
  aurelle: ["a2:wing b2:body", "b5:wing b2:body", "b4~wing a2:wing"],
  aurelis: ["a2:wing b2:body b5:wing", "a5:wing b4~wing b2:body", "b5:wing b4~wing a2:wing"],
  aurelion: ["a2:wing b5:wing b4~wing b2:body", "a5:wing b2:body b5:wing", "b4~wing a2:wing a5:wing b7!body"],
  inferx: ["a2:claw b2:bite a5:tail", "b2:bite b4~tail a2:claw", "a5:tail a2:claw b7_claw"],
  "inferx-reaper": ["a2:claw a5:tail b2^claw", "b5:claw b4~kick a5:tail", "b4~kick a2:claw b7_claw"],
  "hell-sovereign": ["a2:claw b4~claw a5:tail b7_claw", "b2^claw b4~claw a2:claw", "b4~claw a2:claw a5:tail b2^claw"],
  // The everyday Monari (3.26)
  nubin: ["a2:claw b2:bite", "a5:tail b2:bite", "b2:bite a2:claw"],
  nubolt: ["a2:claw b2:bite a5:tail", "b4~tail a2:claw b2:bite", "a5:tail a2:claw b7_claw"],
  nubrant: ["a2:claw b2:bite a5:tail b7_claw", "b4~tail b2:bite a2:claw", "a5:tail a2:claw b2:bite b7_claw"],
  duskle: ["a2:bite b2:kick", "a5:wing a2:bite", "b4~wing b2:kick"],
  raveloop: ["a2:claw a5:wing b2:kick", "b2:kick b4~wing a2:claw", "a5:wing a2:claw b7!body"],
  ashkin: ["a2:claw b2:bite", "a5:tail a2:claw", "b2:bite a5:tail"],
  cindermolt: ["a2:claw b2:bite a5:tail", "b4~body a2:claw b2:bite", "a5:tail b2:bite b7_claw"],
  boltit: ["a2:beak b2:kick", "a5:wing a2:beak", "b4~wing b2:kick"],
  rivenspar: ["a2:beak a5:wing b2:kick", "b2:kick b4~blade a2:beak", "a5:wing b2:kick b7!beak"],
  pebblit: ["a2:claw b2:body", "a5:body a2:claw", "b2:body b7_claw"],
  cragmole: ["a2:claw b2:body b7_claw", "b4~body a2:claw a5:body", "a5:body a2:claw b2:horn"],
  frostkit: ["a2:claw b2:bite", "a5:tail a2:claw", "b4~tail b2:bite"],
  sleetrin: ["a2:claw b2:bite a5:tail", "b4~tail a2:claw b2:bite", "a5:tail b2:bite b7_claw"],
  mossprig: ["a2:leaf b2:horn", "a5:kick b2:horn", "b4~leaf a2:leaf"],
  brushare: ["a2:leaf b2:horn a5:kick", "b4~leaf a5:kick a2:leaf", "a5:kick b2:horn b7_kick"],
  shadowkit: ["a2:claw b2:bite", "b4~claw a2:claw", "a5:tail b2:bite"],
  noctfel: ["a2:claw a5:tail b2:bite", "b4~claw b2:bite a2:claw", "a5:tail a2:claw b7_claw"],
  cosmit: ["a2:body b2:whip", "a5:tail a2:body", "b2:whip b7!body"],
  nebulisk: ["a2:horn b2:whip a5:tail", "b4~whip a2:horn b2:whip", "a5:tail b2:whip b7!body"],
  peblune: ["a2:body b2:body", "a5:body a2:body", "b4~body b2:body"],
  reedstep: ["a2:beak b2:kick", "a5:wing b2:kick", "b4~kick a2:beak"],
  tallcrest: ["a2:beak b2:kick a5:wing", "b2^kick b4~wing a2:beak", "a5:wing a2:beak b7_kick"],
  praisong: ["a2:beak a5:wing b2^kick b7_kick", "b4~wing b2:kick a2:beak", "b2^kick a5:tail a2:beak b7_kick"],
  rubblet: ["a2:claw b2:horn", "a5:tail a2:claw", "b2:horn a5:tail"],
  basalisk: ["a2:claw b2:horn a5:tail", "b4~body a2:claw b2:horn", "a5:tail a2:claw b7_claw"],
  monolisk: ["a2:claw b2:horn a5:tail b7_claw", "b4~body b2:horn a2:claw", "a5:tail b2:horn a2:claw b7_claw"],
  mistowl: ["a2:beak b2:kick", "a5:wing a2:beak", "b4~wing b2:kick"],
  borealune: ["a2:claw a5:wing b2:kick", "b2:kick b4~wing a2:claw", "a5:wing b2:kick b7_claw"],
  thornfawn: ["a2:kick b2:horn", "a5:kick b2:horn", "b2:horn a2:kick"],
  brambuck: ["a2:kick b2:horn a5:kick", "b4~leaf b2:horn a2:kick", "a5:kick b2^horn b7_kick"],
  grovehart: ["a2:kick b2:horn a5:kick b7_kick", "b4~leaf a2:kick b2^horn", "a5:kick b2^horn a2:kick b7_kick"],
  verdantis: ["a2:blade a5~blade b3:blade", "b2^blade b5.blade a2:blade", "b3:blade a2:blade a5~blade"],
  pinmant: ["a2:blade b2^blade", "b4~blade a2:blade", "b2^blade b7_blade"],
  shearmantis: ["a2:blade a5:blade b2^blade", "b4~blade a2:blade b2^blade", "a5:blade b2^blade b7!body"],
  ferrimantis: ["a2:blade b2^blade a5:blade b7_blade", "b4~blade b2^blade a2:blade", "a5:blade a2:blade b2^blade b4~blade"],
  coalboar: ["a2^horn b2:body", "a5:kick a2:horn", "b2:body a5:kick"],
  furnatusk: ["a2^horn b2:body a5:kick", "b4~body a2^horn b2:body", "a5:kick a2:horn b7_kick"],
  veltin: ["a2:claw b2:horn", "a5:kick b2:horn", "b2:horn a2:claw"],
  veltorn: ["a2:claw b2:horn a5:kick", "b4~tail b2:horn a2:claw", "a5:kick a2:claw b7_claw"],
  velmere: ["a2:claw b2:horn a5:kick b7_claw", "b4~tail b2^horn a2:claw", "a5:kick b2^horn a2:claw b7_claw"],
  noctolin: ["a2:claw b2:horn", "a5:tail a2:claw", "b2:horn a5:tail"],
  umbraplate: ["a2:claw b2^claw a5:tail", "b2^claw b4~body a2:claw", "a5:tail a2:claw b7>b3_fist"],
  kryss: ["a2:bite b2:body", "a5:tail a2:bite", "b2:horn a5:tail"],
  venshad: ["a2:bite b2:horn a5:tail", "b4~tail a2:bite b2:horn", "a5:tail a2:bite b7!bite"],
  noxkra: ["a2:bite b2:horn a5:tail b7!bite", "b4~tail b2:horn a2:bite", "a5:tail a2:bite b2:horn b3_body"],
  lunaraft: ["a2:wing b2:body", "a5:tail a2:wing", "b4~wing b2:body"],
  astravane: ["a2:wing b2:body a5:tail", "b4~wing a5:tail a2:wing", "a5:tail b2:body b7!body"],
  chronibun: ["a2:claw b2:horn", "a5:kick a2:claw", "b4~kick b2:horn"],
  temporun: ["a2:claw b2:horn a5:kick", "b4~kick a2:claw b2:horn", "a5:kick a2:claw b7_kick"],
  aevorite: ["a2:claw a5:wing b2:horn b7_kick", "b4~wing b2:horn a2:claw", "a5:wing a2:claw b2:horn b7_kick"],
  // The Pillars
  tidelet: ["b2:bite a5:tail", "b3:body a5:tail", "a5:tail b4~tail"],
  tidelash: ["a2:claw b2^claw a5~claw", "b2^claw a2:claw b4~claw", "a5:claw b2^claw b7_claw"],
  aquari: ["a2:palm b2:body", "a5:tail a2:palm", "b4~tail b2:body"],
  aquarion: ["a2:palm b2^kick a5~wing", "b5:palm b4~tail b2^kick", "a5~wing a2:palm b7!body"],
  celphin: ["a2:wing b2:body", "a5:tail b2:body", "b4~tail a2:wing"],
  serpentide: ["a2:bite a5:tail", "b2:horn a2:bite", "a5:tail b3_bite"],
  mosslet: ["a2:punch a5:punch", "a5:punch b2^punch", "b4~punch a2:punch"],
  golemoss: ["a2:punch a5:punch b2^kick", "b2^kick b4~punch a5:punch", "a5:punch a2:punch b4~punch"],
  gaialith: ["a2:punch a5:punch b2^punch b7>b3_fist", "b4~fist a5:punch a2:punch", "a5:punch b2^punch b4~fist b7>b3_fist"],
  noctyst: ["a2:claw a5:tail", "b4~claw a2:claw", "b5:claw a5:tail"],
  puffri: ["a2:wing b2^claw", "b4~wing b2^claw", "a5:wing b7!beak"],
  airi: ["a2:claw a5:claw b2:kick", "b4~tail b2:kick a2:claw", "a5:claw a2:claw b2:kick"],
  skyri: ["a2:claw a5:wing b4~tail b2:kick", "b5:claw a5:wing b2:kick", "a5:wing a2:claw b2:kick b7_claw"],
  sylphox: ["a2:claw b2:bite", "a5:tail b2:bite a2:claw", "b4~tail a2:claw"],
  zephyroo: ["a2:claw b2:bite", "a5:tail b2:bite", "b4~tail a2:claw"],
  zephyrael: ["a2:wing b2:bite a5:tail", "b2:bite b4~wing a2:wing", "a5:tail a2:wing b7_claw"],
  halotus: ["a2:paw a5:tail", "b2:body a2:paw", "b4~leaf b2:body"],
  voltraze: ["a2:claw b2^claw a5/kick", "b2:claw a5~kick c3!claw", "a5:kick a2:claw b7_kick"],
  smolderoar: ["a2:claw b2:bite a5:kick", "b2:bite a2:claw b7_claw", "a5:kick b2:bite a2:claw"],
  ursinferno: ["a2:claw a5:claw b2:bite b3_fist", "b2:bite a2:claw a5:claw", "a5:claw b2:bite a2:claw b7_body"],
  razlit: ["a2:claw b2^claw", "b2:claw a5/kick", "a2:claw b7_kick"],
  smokub: ["a2:claw b2:bite", "a2:claw a5:tail", "b2:bite a2:claw"],
  ossiflare: ["a2:claw b2:horn", "a2:claw a5:tail", "b7_claw b2:horn"],
  voltrix: ["a2:claw b2:kick", "b5:kick a5:tail", "b4~kick b2:kick"],
  voltrikane: ["a2:claw b2:kick b4~kick", "a5:tail b2:kick a2:claw", "b4~kick a2:claw b2:kick"],
  flarevoltus: ["a2:claw b2:kick a5:tail b7_claw", "b5:claw a5:tail b2:kick", "b2:kick b4~tail a2:claw b7_claw"],
  ragrin: ["a2:punch b2:body", "b4~punch b2:body", "a5:punch a2:punch"],
  harlegrin: ["a2:claw a5:claw b2~kick", "b5:claw b4~claw b2:kick", "a5:claw a2:claw b7_claw"],
  maligrin: ["a2:claw a5:claw b2^claw b7_claw", "b5:claw a5:claw b4~claw", "a5:claw b4~claw a2:claw b7_claw"],
};

// How the hits of a combination are spread: more hits take a little longer and are worth a
// little more all together, but each one is lighter.
const TIMING = {
  1: { contacts: [.50], duration: .82, worth: .92 },
  2: { contacts: [.42, .64], duration: 1, worth: 1 },
  3: { contacts: [.34, .52, .72], duration: 1.18, worth: 1.08 },
  4: { contacts: [.28, .43, .59, .78], duration: 1.38, worth: 1.16 },
};
// What the last hit of a grown Monari can leave behind.
export const GIFTS = {
  fire: { chance: .25, effect: { condition: "burn", duration: 2.5 }, words: "has a 25% chance to Burn for 2.5 seconds" },
  water: { chance: .25, effect: { condition: "soaked", duration: 3 }, words: "has a 25% chance to Soak for 3 seconds" },
  ice: { chance: .25, effect: { condition: "slow", duration: 2.5 }, words: "has a 25% chance to Slow for 2.5 seconds" },
  flora: { chance: .25, effect: { condition: "poison", duration: 2.5 }, words: "has a 25% chance to Poison for 2.5 seconds" },
  thunder: { chance: .30, effect: { auraDrain: 6 }, words: "has a 30% chance to drain 6 Aura" },
  cosmic: { chance: .30, effect: { auraDrain: 6 }, words: "has a 30% chance to drain 6 Aura" },
  light: { chance: .30, effect: { syncDrain: 5 }, words: "has a 30% chance to Shake Sync by 5" },
  dark: { chance: .25, effect: { weaken: { power: .90, left: 4 } }, words: "has a 25% chance to lower the opponent’s power" },
  stone: { chance: .25, effect: { weaken: { guard: 1.10, left: 4 } }, words: "has a 25% chance to lower the opponent’s defense" },
  wind: { critical: .10, words: "is 10% likelier to be a Critical" },
  steel: { chance: .30, effect: { condition: "cut", duration: 4 }, words: "has a 30% chance to Cut for 4 seconds" },
  neutral: { critical: .10, words: "is 10% likelier to be a Critical" },
};
const baseOf = skin => STAGE_BASE[skin] || (monari[skin] ? skin : skin.replace("-astral", ""));
export const HOME_ELEMENT = id => String(monari[baseOf(id)]?.profile?.elements?.[0] || "Neutral").toLowerCase();
// 1, 2 or 3: how grown this body is. The last of three stages is the third.
export const growthOf = skin => { const base = STAGE_BASE[skin]; if (!base) return 1; const at = STAGES[base].findIndex(s => s.id === skin); return Math.max(2, Math.min(3, at + 2)); };
const made = new Map();
// The basic attack this body is about to do: `count` is how many it has done in a row.
export function basicFor(skin, count = 1) {
  const own = monari[baseOf(skin)].basic, rows = COMBOS[skin], grown = growthOf(skin);
  const n = rows ? hits(rows[(Math.max(1, count) - 1) % rows.length]).length : 0, key = skin + n;
  if (!made.has(key)) {
    const element = HOME_ELEMENT(skin), blast = own?.kind === "projectile", gift = grown > 1 ? GIFTS[element] : null;
    const time = n ? TIMING[n] : {}, was = TIMING[own?.contacts?.length] || TIMING[2], pace = n && own?.duration ? Math.max(.88, Math.min(1.08, own.duration / was.duration)) : 1;
    made.set(key, { ...own, ...(n && !blast ? { contacts: time.contacts, duration: time.duration * pace, worth: time.worth * (own.strong ?? 1) } : {}),
      ...(blast && grown > 1 && own.shots?.length === 2 ? { shots: [.28, .48, .68], worth: 1.08 } : {}), gift, last: grown > 2 ? element : null });
  }
  return made.get(key);
}
const NAMES = { axe: "axe swings", punch: "punches", fist: "heavy punches", kick: "kicks", palm: "palm strikes", claw: "claws", paw: "paw swipes", bite: "bites", tail: "tail swings", wing: "wing strikes", horn: "headbutts", body: "body blows", beak: "beak jabs", blade: "blade cuts", leaf: "leaf swipes", whip: "whips", stomp: "stomps" };
// "Punches, kicks and tail swings", read from the hits themselves so it is never out of date.
export function basicSays(skin) {
  const rows = COMBOS[skin]; if (!rows) return "";
  const kinds = [...new Set(rows.flatMap(r => hits(r).map(h => NAMES[h.split(".").at(-1)] || "strikes")))].slice(0, 4);
  const text = kinds.length > 1 ? kinds.slice(0, -1).join(", ") + " and " + kinds.at(-1) : kinds[0];
  return text[0].toUpperCase() + text.slice(1);
}
// Practice mode's whole line about a basic attack, with every stage it can grow into.
export function basicGuide(id) {
  const say = skin => [basicSays(skin), basicWords(skin).replace(/^\d/, d => d)].filter(Boolean).join(", ").replace(/\.$/, "") + ".";
  return [monari[id].basic?.kind === "projectile" || !COMBOS[id] ? monari[id].basic?.summary : say(id), ...(STAGES[id] || []).filter(s => COMBOS[s.id] || monari[id].basic?.kind === "projectile").map(s => { const w = basicWords(s.id); return w && `${s.name}: ${w}`; })].filter(Boolean).join(" ");
}
// How many hits, and what the last one of a grown Monari does.
export function basicWords(skin) {
  const rows = COMBOS[skin], grown = growthOf(skin), element = HOME_ELEMENT(skin), counts = rows ? [...new Set(rows.map(r => hits(r).length))].sort() : [];
  const many = counts.length ? counts.length > 1 ? `${counts[0]} to ${counts.at(-1)} hits` : counts[0] === 1 ? "1 hit" : counts[0] + " hits" : monari[baseOf(skin)].basic?.shots ? (grown > 1 ? 3 : monari[baseOf(skin)].basic.shots.length) + " shots" : "";
  if (!many) return "";
  return grown === 1 ? many : `${many}. The last one ${grown > 2 && element !== "neutral" ? "is " + element[0].toUpperCase() + element.slice(1) + " and " : ""}${GIFTS[element].words}.`;
}
