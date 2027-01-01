// Soul Bursts. A Soul Burst is never one of the four moves again with a louder sound: it
// has up to three acts, and it grows with its owner.
//   open    a rush with everything the body has
//   shots   blasts of its element, thrown from the pose named after them
//   end     the grand ending, drawn only here (fx/bursts.js): a mountain, a pillar of
//           fire, a tornado. Everybody in front of it gets a warning on the ground.
// Written as "open / shots / end"; "-" leaves an act out. Hits are written as in combos.js.
// Shots are "motion:pose,pose", the end is "look>hit" or "look>pose.motion".
// A Soul Burst without a row here keeps the one it was made with (archetypes.js), and so
// do the ones the creator already approved: Umbrelet, Miko, Luminox, Tidelet, Tidelash.
import { STAGE_BASE } from "./stages.js";
import { monari } from "./data.js";
import { hit, hits } from "./combos.js";

export const BURSTS = {
  mirox: "a2:punch a3:punch a5:kick / slash:s4,s5 / slash>s6>s7_blade",
  pyrotorch: "a2:palm c3:palm c2:kick c1:kick / breath:b5 / -",
  inferlore: "c1:punch c2:punch c4:kick c3^fist / bolt:b5,a2 / pillar>b3_fist",
  frostrend: "a2:punch b2:kick a5:tail b6^punch / - / geyser>b7>b3_fist",
  lavyke: "a3:horn b6:tail / breath:a6,a6,a6 / -",
  glaciarion: "a2:punch b4~punch b2:fist / wave:b5 / ice>b7>b3_fist",
  thornadon: "b2:horn a2:claw a5:tail / - / bloom>b6.rise",
  sylvatitan: "a2:punch b4~fist b2:horn / breath:b5 / vines>b7>b3_fist",
  umbrevane: "a2:claw b2^punch a5:tail b4~claw / - / claws>b6.rise",
  umbralord: "a2:claw b4~claw a5:tail b2^punch / wave:b5 / claws>c7:claw",
  voltkit: "a2:claw a3:claw a7:tail / - / bolt>a5_claw",
  galefang: "a2:claw a5:tail b4:claw / - / tornado>a4.roll",
  tempestik: "b4:claw a2:claw a5:tail a4~body / breath:a7 / tornado>a6.rise",
  voltrike: "a2:beak a6:wing b2!claw / feather:b4,b6 / -",
  railshrike: "b7:tail a6:wing b5~wing b2!claw / feather:b4,a6 / blades>a4.rise",
  stormpetal: "a2:bite b3:tail b2:claw / - / petals>b6.rise",
  bloomhart: "a2:kick b6:horn / wave:b4 / bloom>a6.rise",
  duskhare: "a2:claw b2:claw a5~kick a3^claw / - / claws>b7_claw",
  noxvane: "a2:claw a5:blade b2^claw b4~blade / wave:b5 / claws>b7_claw",
  riftusk: "a2^horn b3:claw b4:horn / - / peak>a4>a6_stomp",
  glintcub: "a2:claw b3:tail a5:bite / breath:b7 / -",
  gleamfang: "a2:claw b3:tail a5:bite b2:claw / breath:b7 / beam>b5.rise",
  volkrax: "a2:claw b3:bite b6:tail / breath:a6 / -",
  volkarax: "b2:claw b3:bite b6:tail / breath:a6 / pillar>b8.rise",
  veilumi: "- / bolt:b6,a6,b6 / hole>b4.rise",
  reefflash: "a2:bite b2:wing a4:tail / breath:a7 / geyser>b4.rise",
  rambuoy: "a2:horn b4:punch a5!body / - / geyser>a4>b5_fist",
  tidaltor: "a2:horn b4:punch a4>b5_fist / breath:a7 / geyser>a4>b5_fist",
  crestwave: "a6:wing b7:tail b2:claw / wave:b4,b6 / -",
  aqualume: "a6:wing b7:tail b5~wing / wave:b4,b6 / geyser>a4.rise",
  gemorax: "a2:claw a5:tail b2^punch / feather:b6,b5 / crystal>b3_fist",
  fernix: "b5:tail a2:punch a5:kick b7!kick / - / leafstorm>b6.rise",
  "prismaris-prime": "- / feather:a6,b6,a2,a6 / crystal>b4.rise",
  vexmaki: "a2:claw a5~kick b2^claw / - / claws>b7_claw",
  malakuro: "a2:blade b2^blade a5.blade b3:blade / wave:b3 / claws>b7_blade",
  shadrift: "a2:claw a5:tail b2^claw b4~claw / - / claws>b7_claw",
  shadereave: "a2:claw a5:tail b2^claw b4~claw / wave:b3 / claws>b7_claw",
  voltigra: "a2:punch b7:kick b3:punch b2^punch a5:kick b5!kick / - / bolt>b6.rise",
  "vivix-dark": "a2:punch b7:kick a5:tail b2^punch / bolt:b3 / claws>b6.rise",
  "vivix-light": "a2:punch b7:kick b2^punch / bolt:b3 / beam>b6.rise",
  "vivix-flora": "a2:punch a5:tail b7:kick b2^punch / - / petals>b6.rise",
  vivix: "c2:punch c3:punch c2:punch c3:punch c4:punch c8:kick / wave:c3 / shock>a4>b3_fist",
  glacia: "- / - / ice>b6.rise",
  mu: "- / bolt:a2,b2 / hole>b6.rise",
  mueclis: "a2:claw b2^kick a5:tail / bolt:b5 / hole>b6.rise",
  webburn: "- / bolt:a2,b2,a2,b5 / pillar>b3_stomp",
  arachnixor: "a2:claw b2:claw a5:blade a1^kick / bolt:b5,b5 / tornado>b7_claw",
  corali: "- / wave:b5,b5 / geyser>b6.rise",
  coravyn: "a2:claw a5:tail b2:horn / wave:b5 / geyser>b6.rise",
  coralyth: "a2:claw b2:kick a5:tail b7_claw / breath:b5 / geyser>b6.rise",
  voltiger: "- / breath:b5 / bolt>b6.rise",
  thundrileon: "a2:claw b2:bite a5:tail / breath:b5 / bolt>b6.rise",
  "thundrileon-attack": "a2:claw b2:kick a5:tail b4:claw / breath:b5 / bolt>b7_claw",
  boltling: "a2:beak b2:kick / - / bolt>a4>b3_stomp",
  stormtalon: "a2:claw b2:kick a5:wing b6^punch / wave:b5 / bolt>b7_claw",
  stellison: "- / bolt:b5,a2 / bolt>b6.rise",
  amplaris: "a2:palm a5:tail b2:claw / bolt:b5,a2 / bolt>b6.rise",
  quartzen: "a2:punch a5:blade b2^punch / - / crystal>b7>b3_fist",
  // The crews (3.27)
  lumikid: "- / bolt:b5,a2 / beam>b6.rise",
  rubilith: "a2:body a5:whip b2:body / bolt:b5 / beam>b6.rise",
  solenoris: "a2:body a5:whip b2^body / bolt:b5,a2 / crystal>b6.rise",
  fernling: "a2:claw b2^claw a5:tail / - / leafstorm>b6.rise",
  verdrake: "a2:claw b2^claw a5:tail b4~claw / wave:b5 / leafstorm>b6.rise",
  gladiaroth: "a2:claw b2^claw a5:tail b4~claw / wave:b5 / vines>b7_claw",
  breezfur: "a2:claw b2:bite a5:tail / - / tornado>b6.rise",
  skystrike: "a2:claw b2:kick a5:tail b4~kick / wave:b5 / tornado>b7_kick",
  rhinkit: "a2:punch b2:horn a5:tail / - / crater>b7>b3_fist",
  ferrohorn: "a2:punch b2:horn a5:tail b4~punch / - / crater>b7>b3_fist",
  bastorhin: "a2:fist b2:horn a5:tail b4~fist / wave:b5 / blades>b7>b3_fist",
  splashit: "a2:bite b2:body a5:tail / - / geyser>b6.rise",
  ripperun: "a2:bite a5:tail b2:body b4~tail / bolt:b5 / geyser>b6.rise",
  shadowfin: "a2:blade b2:bite a5:tail b4~blade / wave:b5 / tsunami>b7_blade",
  arclaw: "a2:claw b2^claw a5:claw b4~claw / bolt:b5 / bolt>b7_claw",
  joltling: "a2:claw b2:horn a5:tail / - / bolt>b6.rise",
  drakolt: "a2:claw b2:horn a5:blade / breath:b5 / bolt>b6.rise",
  thundrax: "c4:axe c5^axe c7:axe c2>c3_axe / breath:b5 / thunderaxe>c8>c3_axe",
  lunaire: "a2:kick b2:beak a5~wing / wave:c3 / eclipse>c1>c3_wing",
  verdantis: "a2:blade a5~blade b2^blade b5.blade b3:blade / - / leafstorm>b6.rise",
  cindralis: "- / feather:b5,a2 / pillar>b6.rise",
  ignirith: "a2:claw b2:claw a5:tail b4~kick c2:horn / breath:b5 / furnace>b6.rise",
  nebul: "a2:punch b2^punch a5:tail / breath:b5 / hole>b6.rise",
  voltabby: "a2:claw b2:bite a2:claw a5:tail / - / bolt>b7_claw",
  lynxor: "a2:claw b2:bite a5:tail / breath:b5 / bolt>b6.rise",
  voltlynx: "a2:claw b2:bite a5:tail b4~claw / breath:b5 / storm>b6.rise",
  monarion: "a2:paw b2:horn a5:tail / bolt:b5,b5 / beam>b6.rise",
  monarium: "a2:paw b2:horn a5:tail / bolt:b5,b5,b5 / hole>b6.rise",
  astriven: "- / bolt:b5,a2,b5 / hole>b6.rise",
  "astriven-divine": "a2:palm b2:kick / bolt:b5,a2,b5 / beam>b6.rise",
  gravlet: "b2:horn a2:claw a5:tail / - / peak>b7>b3_claw",
  gravenor: "b2:horn a2:claw a5:tail / breath:b5 / peak>b7_claw",
  gravarok: "b2:horn a2:claw a5:tail / breath:b5 / peak>a4>b3_fist",
  solynx: "a2:claw b2:horn / breath:b5 / beam>b6.rise",
  monarum: "a2:paw b2:horn / bolt:b5,b5 / beam>b6.rise",
  flareodon: "a2:claw b2:bite / breath:b5 / -",
  scorchodon: "a2:claw b2:bite b4~tail / breath:b5 / pillar>b6.rise",
  pyrumew: "- / bolt:b5 / pillar>b6.rise",
  pyranima: "a2:palm b2^kick a5:tail b4~kick / bolt:b5,a2,b5 / pillar>b6.rise",
  kitserah: "a2:claw a5:tail / breath:b5 / -",
  seraphox: "a2:claw b2:kick a5:tail / wave:b5,b5 / pillar>b6.rise",
  lunyx: "a2:claw b2:bite / slash:a5,a5 / -",
  lunarok: "a2:claw b2:bite b6^claw a4!claw / slash:a5,b4,a5 / slash>b3_blade",
  lunepi: "a2:claw b2:horn / breath:b5 / -",
  lunepir: "a2:claw b2:kick a5:tail / breath:b5 / beam>b6.rise",
  lunovir: "a2:claw b2:bite a5:tail / breath:b5 / beam>b6.rise",
  aurelle: "- / bolt:a2,b5 / beam>b6.rise",
  aurelis: "a2:wing b2:body / bolt:b5 / beam>b6.rise",
  aurelion: "a2:wing b2:body b4~wing / bolt:b5,a2 / beam>b6.rise",
  inferx: "a2:claw b2:bite a5:tail / breath:b5,b5 / hellfire>b6.rise",
  "inferx-reaper": "a2:claw a5:tail b4~kick b7_claw / breath:b5,b5 / hellfire>b6.rise",
  "hell-sovereign": "a2:claw b4~claw a5:tail b7_claw / breath:b5,b5,b5 / hellfire>b7>b3_fist",
  // The everyday Monari (3.26). Pinmant’s line keeps the sword dance it was made with.
  nubin: "a2:claw b2:bite a5:tail / breath:b5 / -",
  nubolt: "a2:claw b2:bite a5:tail b4~tail / breath:b5 / -",
  nubrant: "a2:claw b2:bite a5:tail b4~tail / breath:b5 / shock>b6.rise",
  duskle: "a2:bite b2:kick a5:wing / wave:b5 / -",
  raveloop: "a2:claw a5:wing b2:kick b4~wing / wave:b5 / claws>b6.rise",
  ashkin: "a2:claw a5:tail / breath:b5 / -",
  cindermolt: "a2:claw b2:bite a5:tail / breath:b5 / pillar>a4>b3_claw",
  boltit: "a2:beak b2:kick / feather:b4,a5 / -",
  rivenspar: "a2:beak b2:kick a5:wing / feather:b4,a5 / blades>b6.rise",
  pebblit: "a2:claw b2:body / - / peak>b6>b3_claw",
  cragmole: "a2:claw b2:body a5:body b4~body / - / peak>b6>b3_claw",
  frostkit: "a2:claw b2:bite a5:tail / breath:b5 / -",
  sleetrin: "a2:claw b2:bite a5:tail b4~tail / breath:b5 / ice>b6.rise",
  mossprig: "- / bolt:b5,a2 / petals>b6.rise",
  brushare: "a2:leaf b2:horn a5:kick / bolt:b5 / petals>b6.rise",
  shadowkit: "a2:claw b2:bite a5:tail b4~claw / - / -",
  noctfel: "a2:claw b2:bite a5:tail b4~claw / wave:b5 / claws>b7_claw",
  cosmit: "- / bolt:b5,a2 / hole>b6.rise",
  nebulisk: "a2:horn b2:whip a5:tail / wave:b5 / hole>b6.rise",
  peblune: "- / bolt:b5,b2 / beam>b6.rise",
  reedstep: "a2:beak b2:kick b4~kick / breath:b5 / -",
  tallcrest: "a2:beak b2:kick a5:wing b4~wing / breath:b5 / -",
  praisong: "a2:beak b2^kick a5:tail b4~wing / breath:b5 / beam>b6.rise",
  rubblet: "a2:claw b2:horn / - / peak>a4>b3_claw",
  basalisk: "a2:claw b2:horn a5:tail b4~body / - / peak>a4>b3_claw",
  monolisk: "a2:claw b2:horn a5:tail / breath:b5 / crater>a4>b3_claw",
  mistowl: "- / feather:b5,a5 / ice>b6.rise",
  borealune: "a2:claw a5:wing b2:kick / feather:b5,b4 / ice>b6.rise",
  thornfawn: "a2:kick b2:horn a5:kick / - / vines>b6.rise",
  brambuck: "a2:kick b2:horn a5:kick b2^horn / - / vines>b6.rise",
  grovehart: "a2:kick b2:horn a5:kick / bolt:b5 / leafstorm>b6.rise",
  coalboar: "a2^horn b2:body a5:kick / breath:b5 / -",
  furnatusk: "a2^horn b2:body a5:kick b4~body / breath:b5 / pillar>a4>b3_stomp",
  veltin: "a2:claw b2:horn a5:kick / breath:b5 / -",
  veltorn: "a2:claw b2:horn a5:kick b2^horn / breath:b5 / -",
  velmere: "a2:claw b2:horn a5:kick b2^horn / breath:b5 / beam>b6.rise",
  noctolin: "a2:claw b2:horn a5:tail / - / claws>a4>b3_claw",
  umbraplate: "a2:claw b2^claw a5:tail b4~body / breath:b5 / claws>b7>b3_fist",
  kryss: "a2:bite b2:body a5:tail / breath:b5 / -",
  venshad: "a2:bite b2:horn a5:tail b4~tail / breath:b5 / -",
  noxkra: "a2:bite b2:horn a5:tail / breath:b5 / hole>b6.rise",
  lunaraft: "a2:wing b2:body / wave:b5,a5 / -",
  astravane: "a2:wing b2:body a5:tail / wave:b5,a5 / beam>b6.rise",
  chronibun: "- / bolt:a2,b5,a2 / beam>b6.rise",
  temporun: "a2:claw b2:horn a5:kick / bolt:b5,a2 / beam>b6.rise",
  aevorite: "a2:claw a5:wing b2:horn b4~wing / bolt:b5,a2 / beam>b6.rise",
  aquari: "- / wave:b5,a2 / geyser>b6.rise",
  aquarion: "a2:palm b2^kick a5~wing / wave:b5,b5 / geyser>b6.rise",
  celphin: "a2:wing b2:body / wave:b5 / geyser>b6.rise",
  serpentide: "a2:bite b2:horn a5:tail / breath:b5 / tsunami>b6.rise",
  mosslet: "a2:punch a5:punch / - / peak>b6>b3_fist",
  golemoss: "a2:punch a5:punch b2^kick b4~punch / - / crater>b7>b3_fist",
  gaialith: "a2:punch a5:punch b4~fist b2^punch / - / crater>b7>b3_fist",
  noctyst: "- / feather:b5,a2 / hole>b6.rise",
  puffri: "a2:wing b2^claw / wave:b4 / -",
  airi: "a2:claw a5:claw b2:kick / wave:b5 / tornado>b6.rise",
  skyri: "a2:claw b2:kick a5:wing b4~tail / wave:b5 / tornado>b6.rise",
  sylphox: "a2:claw b4~tail b2:bite / breath:b5 / tornado>b6.rise",
  zephyroo: "a2:claw a5:tail / breath:b5 / -",
  zephyrael: "a2:wing b2:bite a5:tail / breath:b5 / tornado>b6.rise",
  halotus: "- / bolt:a2,b5 / petals>b6.rise",
  smolderoar: "a2:claw b2:bite a5:kick / breath:b5 / pillar>b6.rise",
  ursinferno: "a2:claw a5:claw b2:bite / breath:b5 / pillar>b6>b3_fist",
  razlit: "a2:claw b2^claw a5/kick / - / pillar>b6.rise",
  voltraze: "a2:claw b2^claw a5/kick c3!claw / - / pillar>c1.rise",
  smokub: "a2:claw b2:bite / - / pillar>b3.plant",
  ossiflare: "a2:claw b2:horn / breath:b5,b5 / pillar>b6.rise",
  voltrix: "a2:claw b2:kick b4~kick / - / pillar>a4>b7_kick",
  voltrikane: "a2:claw b2:kick a5:tail b4~kick / bolt:b5 / pillar>b7_kick",
  flarevoltus: "a2:claw b2:kick a5:tail b4~tail / bolt:b5,a2 / pillar>b7_claw",
  ragrin: "- / bolt:b5 / hole>b6.rise",
  harlegrin: "a2:claw a5:claw b2:kick / - / claws>b6.rise",
  maligrin: "a2:claw a5:claw b2^claw b4~claw / wave:b5 / hole>b6.rise",
};
// Seconds: the first hit, between hits, before the shots, between shots, before the end, after it.
const T = { hit: .17, turn: .44, shot: .30, brew: .60, rest: .60 };
const SHARE = { open: .45, shots: .28, end: .34 };
const LOOKS = "peak pillar geyser bolt tornado ice crystal beam claws hole bloom blades shock slash petals leafstorm vines crater tsunami typhoon storm thunderaxe eclipse furnace hellfire".split(" ");
const made = new Map();
// Everything duel.js and choreo.js need to play it, or null for one without a row.
export function burstFor(skin) {
  if (!Object.hasOwn(BURSTS, skin)) return null;
  if (made.has(skin)) return made.get(skin);
  const base = STAGE_BASE[skin] || skin, own = monari[base].burst || {}, [a, b, c] = BURSTS[skin].split(" / ").map(s => s.trim());
  const open = a === "-" ? [] : hits(a), [motion, poses] = b === "-" ? ["", ""] : b.split(":"), shots = poses ? poses.split(",") : [];
  let end = null;
  if (c !== "-") { const [look, ...rest] = c.split(">"), how = rest.join(">"); if (!LOOKS.includes(look)) throw new Error(skin + ": no grand ending called " + look); end = { look, hit: /[:^_~!]/.test(how) || /\.[a-z]+$/.test(how) && how.includes(">") ? hit(how) : how }; }
  const total = SHARE.open * !!open.length + SHARE.shots * !!shots.length + SHARE.end * !!end, acts = !!open.length + !!shots.length + !!end;
  const worth = (acts === 3 ? 1.12 : acts === 2 ? 1.05 : 1) / total, marks = [];
  let at = 0; const kinds = [...open.map(() => "hit"), ...shots.map(() => "shot"), ...(end ? ["end"] : [])];
  kinds.forEach((kind, i) => { const last = kinds[i - 1]; at += !last ? 0 : kind === "end" ? T.brew : kind === "hit" ? T.hit : last === "hit" ? T.turn : T.shot; marks.push([kind, at]); });
  const lead = .24, duration = (at + T.rest) / (1 - lead), when = marks.map(([kind, s]) => [kind, lead + s / duration]);
  const contacts = when.filter(m => m[0] === "hit").map(m => m[1]), fired = when.filter(m => m[0] === "shot").map(m => m[1]), grand = when.find(m => m[0] === "end")?.[1];
  const kind = open.length ? "melee" : shots.length ? "projectile" : "area";
  // What follows the first act. A shot or a grand ending belongs to no contact of its own.
  const finale = [...(kind === "melee" ? fired.map((t, n) => ({ at: t, type: "shot", weight: SHARE.shots * worth / fired.length, n })) : []), ...(end && kind !== "area" ? [{ at: grand, type: "end", weight: SHARE.end * worth }] : [])];
  const throws = shots.map(p => `${p}.recoil`);
  const wind = kind === "melee" ? "b1" : "a6", plan = {
    kind, duration, motion: motion || (kind === "area" ? "field" : "combo"), finale, worth,
    contacts: kind === "area" ? [grand] : contacts.length ? contacts : [fired[0]], shots: kind === "projectile" ? fired : [.3],
    hitWeight: kind === "melee" ? SHARE.open * worth / contacts.length : kind === "projectile" ? SHARE.shots * worth / fired.length : 1,
    shotMotion: motion, look: end?.look || "", element: own.element,
    profile: kind === "melee" ? { range: "Mid", reach: .22, travel: .62 } : { range: kind === "area" ? "Area" : "Long", travel: 0 },
    // The five parts of a track (choreo-tracks.js). choreo.js puts this body's own run in.
    track: `${wind} | ${kind === "melee" ? "RUN" : ""} | | ${[...open, ...throws, ...(end ? [end.hit] : [])].join(" ")} | b8 b1`,
  };
  made.set(skin, plan);
  return plan;
}
