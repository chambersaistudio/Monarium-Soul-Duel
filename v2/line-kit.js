// The parts a line is built from: the shapes a move can have, the tracks a body type
// gives them, and line(), which turns one entry of team-lines.js or pillar-lines.js
// into the rows the shared tables read. No imports: read-only data.
const melee = (contacts, rest) => ({ clip: "strike", kind: "melee", category: "Physical", icon: "swords", motion: "combo", contacts, ...rest, profile: { range: "Close", reach: .16, travel: .58, ...rest.profile } });
const planted = (contacts, rest) => ({ clip: "heavy", kind: "melee", category: "Physical", icon: "shield", motion: "slam", contacts, ...rest, profile: { range: "Close", reach: .32, travel: 0, ...rest.profile } });
const thrown = (shots, rest) => ({ clip: "cast", kind: "projectile", category: "Special", icon: "burst", motion: shots.length > 1 ? "twins" : "bolt", shots, ...rest, profile: { range: "Long", travel: 0, ...rest.profile } });
const under = (at, rest) => ({ clip: "cast", kind: "area", category: "Special", icon: "burst", motion: "field", contacts: [at], ...rest, profile: { range: "Area", travel: 0, ...rest.profile } });
const self = rest => ({ clip: "cast", kind: "support", category: "Status", icon: "burst", motion: "field", power: 0, heal: 0, contacts: [.52], duration: 1.15, accuracy: 1, ...rest, profile: { range: "Self", travel: 0 } });
// The shapes a move can have: how it plays, and what the body does. `b` is the body.
export const SHAPES = {
  combo: [(x) => melee([.42, .62], { duration: 1.1, ...x }), b => `a6 a1 | a3 ${b.gait} | a1 | b2.${b.second} a2.jab.${b.hand} | b1`],
  rush: [(x) => melee([.52], { duration: 1.05, motion: "rush", ...x }), b => `a1 a1 | a3 ${b.gait} | a3 | b2.${b.second} | b1`],
  dive: [(x) => melee([.54], { duration: 1.1, motion: "claws", ...x }), b => `a1 | a4 leap | a4.hop | b7.slam.${b.dive || b.hand} | b1`],
  flurry: [(x) => melee([.30, .46, .68], { duration: 1.4, ...x }), b => `a1 | a3 ${b.gait} | b1 | a2.jab.${b.hand} b2.${b.second} ${b.last || "a5.sweep.tail"} | b1`],
  tail: [(x) => planted([.42], { duration: 1.05, motion: "tail", ...x }), b => `a1 | | b4.turn | ${b.last || "a5.sweep.tail"} | b1`],
  spin: [(x) => planted([.44], { duration: 1.1, motion: "nova", icon: "step", ...x }), () => "a1 | | b4.twirl | b4.twirl.nova | b1"],
  stomp: [(x) => under(.56, { category: "Physical", motion: "stomp", duration: 1.35, ...x }), b => `a6 a4.hop | | | b3.plant.${b.ground || "stomp"} | b1`],
  bolt: [(x) => thrown([.48], x), () => "a6 | | | b5.recoil | b1"],
  twin: [(x) => thrown([.34, .56], { duration: 1.25, ...x }), () => "a6 | | | b5.recoil a2.recoil | b1"],
  volley: [(x) => thrown([.32, .50, .68], { duration: 1.45, motion: "feather", ...x }), () => "a6 b4.turn | | | a2.recoil b5.recoil a2.recoil | b1"],
  wave: [(x) => thrown([.44], { motion: "wave", push: .06, ...x }), () => "b4.turn | | | a2.recoil | b1"],
  breath: [(x) => thrown([.52], { motion: "breath", duration: 1.35, ...x }), () => "a1 a6 | | | b5.brace | b1"],
  sky: [(x) => under(.58, { duration: 1.4, ...x }), () => "a6 a4 | | | b6.rise | b1"],
  // The tail catches, squeezes twice, lifts and throws (duel.js holds the target; fx/index.js says where).
  grab: [(x) => melee([.32, .44, .56, .86], { duration: 2, hold: .6, liftAt: .62, throwAt: .73, ...x, profile: { reach: .24, ...x.profile } }), () => "a1 | c1 slither | c3 | c4.brace.body c5.rise.tail c6.slam.tail | b1"],
  // Both fists over the head, up, and down on the floor with everything.
  smash: [(x) => under(.56, { category: "Physical", motion: "stomp", grand: "crater", duration: 1.45, ...x }), () => "a4.soar | | | b6>b3.slam.fist | b1"],
  // One punch into the ground, and the ground runs at somebody.
  spikes: [(x) => under(.62, { category: "Physical", motion: "stomp", grand: "spikes", duration: 1.5, ...x }), () => "b2.coil | | | b3.plant.fist | b1"],
  gale: [(x) => thrown([.44], { motion: "wave", push: .09, ...x }), () => "c7 | | | c8.recoil | b1"],
  ward: [x => self({ icon: "shield", ...x }), () => "a6 | | | a7.brace | b1"],
  sing: [x => self(x), () => "a6 | | | b6.rise | b1"],
};
export const BODIES = {
  claws: { hand: "claw", second: "hop>b7.slam.claw", gait: "dash" },
  fists: { hand: "punch", second: "hop>a2.slam.punch", gait: "dash" },
  kicks: { hand: "palm", second: "lunge.kick", gait: "dash" },
  beast: { hand: "claw", second: "lunge.bite", gait: "gallop", dive: "claw" },
  winged: { hand: "claw", second: "lunge.kick", gait: "glide", dive: "body" },
  baby: { hand: "claw", second: "lunge.horn", gait: "glide", dive: "body" },
  float: { hand: "wing", second: "lunge.body", gait: "glide", dive: "body", last: "a5.sweep.wing", ground: "nova" },
};
export const BURST = "a6 a6 b6.rise | | | b5.recoil a2.recoil b5.brace | b8 b1";
// Everything a body does apart from its own moves.
export const bodyTracks = (b, tempo = 3.6) => ({
  ready: "b1", guard: "a7", hurt: "a8", win: "b8", dodge: "a4", charge: "a6", tempo, ...(b.floats ? { floats: true } : {}),
  basic: [`a1 | a3 ${b.gait} | b1 | a2.jab.${b.hand} b2.${b.second} | b1`, `a1 | a3 ${b.gait} | b4.turn | ${b.last || "a5.sweep.tail"} a2.jab.${b.hand} | b1`, `a1 | a3 ${b.gait} | a4.hop | b7.slam.${b.dive || b.hand} b2.${b.second} | b1`],
  charged: `a6 a1 | a3 ${b.gait} | a4.hop | b2.${b.second} | b1`,
  shoot: "a6 | | | b5.recoil a2.recoil | b1", breath: "a6 a6 | | | b5.brace | b1", field: "a6 | | | b6.rise | b1", wave: "b4.turn | | | a2.recoil | b1",
  strike: `a1 | a3 ${b.gait} | b1 | a2.jab.${b.hand} b2.${b.second} ${b.last || "a5.sweep.tail"} | b1`, ram: `a1 | a3 ${b.gait} | a3 | b2.${b.second} | b1`,
});
// line(body, entry): moves are [name, element, power, cost, cooldown, shape, words, extras].
export function line(body, e) {
  const b = { ...BODIES[body], ...e.body }, special = e.archetype === "Special", make = ([name, element, power, cost, cooldown, shape, summary, extras = {}]) => {
    const move = SHAPES[shape][0]({ ...(special && ["combo", "rush", "dive", "flurry", "tail", "spin", "stomp"].includes(shape) ? { category: "Special" } : {}), summary, ...extras });
    return { name, element, power, cost, cooldown, accuracy: .94, ...move };
  };
  const track = row => row[7]?.track || SHAPES[row[5]][1](b), clean = m => { const { track: _, ...rest } = m; return rest; };
  return {
    ...e, techniques: e.moves.map(m => clean(make(m))),
    basic: { contacts: [.42, .62], duration: 1, motion: "combo", category: special ? "Special" : "Physical", ...e.basic },
    tracks: { ...bodyTracks(b, e.tempo), moves: e.moves.map(track), burst: e.burstTrack || BURST, ...(e.sheets ? { sheets: e.sheets } : {}), ...(e.basicTracks ? { basic: e.basicTracks } : {}), ...(e.chargedTrack ? { charged: e.chargedTrack } : {}), ...e.stance }, shapes: [...e.moves.map((m, i) => [i, m]), ...[...e.lessons, ...(e.late || [])].map(([id, , ...row]) => [id, row])].map(([key, row]) => [key, row[5], Boolean(row[7]?.track)]), own: e.burstTrack,
    burstSpec: e.burstSpec || { kind: "projectile", shots: [.32, .50, .68], motion: "breath", element: e.elements[0], duration: 2.2, profile: { range: "Long", travel: 0 } },
    mastery: [...e.lessons, ...(e.late || [])].map(([id, level, ...row]) => { const m = clean(make(row)); return [id, m.name, m.element, track(row), { level, ...((e.late || []).some(row => row[0] === id) ? { late: level } : {}), available: true, mastery: true, ...(({ name: _, element: __, ...m1 }) => m1)(m), accuracy: 1 }]; }),
  };
}
export const while_ = (rules, extra) => ({ while: [rules], ...extra }), on_ = (...events) => ({ on: events });
export const boost = (event, b, more = {}) => ({ event, ...more, do: { boost: b } });
// Shared by everyone who lives in the air (support.js has the rules). Blackhawk's own bird
// starts with it when it joins.
export const SKYBORNE = ["Skyborne", "Starts every duel in the air and stays there. Ground attacks miss it, and close-up ones have to jump and do 25% less. After four hits, or after losing 20% of its HP, it’s Landed for 9 seconds.", { skyborne: true }];
