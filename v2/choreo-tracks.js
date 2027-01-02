// What each Monari's body does in each move, written against its own sixteen
// battle poses (docs/gameplay/BATTLE_POSES.md). Poses are a1–a8 and b1–b8; some have
// more sheets: c (extra), r (run cycle), s (sword), t (tail conducting).
//
// A track has five parts:  wind-up | travel | anticipation | hits | recovery
//   wind-up       poses before the move commits (projectiles: until release)
//   travel        pose and gait while closing in (melee only)
//   anticipation  poses between arriving and the first hit
//   hits          one pose per contact or per shot; repeats if there are more
//   recovery      poses on the way back to the ready stance
// A pose may carry a motion and an effect: "a5.lunge.kick". Motions live in
// choreo.js, effects in fx/strikes.js. Timing always comes from the move's own
// contacts and shots, so a track can never change balance.
//
// A hit can be led in by another pose: "s6.hop>s7.slam.blade" raises the sword
// before the cut. "r run" plays the whole run cycle on sheet r.
//
// Rule of the house: only use body parts the creature has.
import { MASTERY_TRACKS } from "./mastery-moves.js";
import { fromLines, lineTracks } from "./new-lines.js";
export const TRACKS = {
  ...fromLines((line, id) => lineTracks(id, line)),
  // Kung fu mouse: closed fists and long kicks, never an open palm.
  miko: {
    sheets: "abcs", ready: "b1", guard: "b7", hurt: "a8", win: "b8", dodge: "c1", charge: "b2", tempo: 4.4,
    basic: ["b2 | a1 dash | b1 | a2.jab.punch a3.jab.punch a5.lunge.kick | b1",
      "a1 | a1 dash | b2 | a3.jab.punch a2.jab.punch a4.rise.punch | b1",
      "a1 | a1 dash | b1 | b5.low.kick a2.jab.punch a6.twirl.kick | b1",
      "b2 | a7 leap | b1 | a5.jab.kick a2.jab.punch b4.slam.kick | b1"],
    charged: "b2 b2 | | b5.low | a4.rise.punch | b1",
    moves: {
      "miko-0": "b2 | a1 dash | b1 | a2.jab.punch a3.jab.punch b3.lunge.punch a6.twirl.kick | b1",
      "miko-1": "c2 | | c3.low | c4>c5.low.kick | b1",
      "miko-2": "a1 | a1 dash | b6.turn | a6.twirl.kick | b1",
      "miko-3": "b2 | a7 leap | a7.hop | a7.fly.kick | b1",
      "lumen-edge": "s2 | s3 dash | s2 | s4.lunge.blade s6.hop>s7.slam.blade | s1 b1",
      "lumen-slash": "s8 s2 | | | s4.jab.blade | s1 b1",
      "miko-opening-combo": "b1 | a1 dash | b1 | a2.jab.punch a3.jab.punch a5.lunge.kick | b1",
    },
    burst: "s8 s8 s2 | | | s4.jab.blade s5.rise.blade s6.hop>s7.jab.blade | s1 b1",
    shoot: "b2 | | | b3.recoil a2.recoil | b1", field: "b2 | | | b4.slam | b1",
    strike: "b2 | a1 dash | b1 | a2.jab.punch a3.jab.punch a5.lunge.kick | b1", ram: "b2 | a7 leap | a7 | a5.lunge.kick | b1",
  },
  // Balanced. Neji-style flaming palms up close, breath and blasts from afar.
  flarepaw: {
    ready: "c1", guard: "a7", hurt: "a8", win: "b8", dodge: "a4", charge: "a6", tempo: 3.8,
    basic: ["a1 | a3 dash | b1 | a2.jab.palm b5.jab.palm | b1", "a1 | a3 dash | a1 | b5.jab.palm b2.hop>a2.slam.palm | b1",
      "a1 | a3 dash | b4.turn | a2.jab.palm a5.sweep.tail | b1", "a6 | a4 leap | a4.hop | b2.hop>a2.slam.palm b7.slam.palm | b3 b1"],
    charged: "a6 c1 | | c7.turn | c3.lunge.palm | c1",
    moves: {
      "flaming-paw-combo": "c1 | a3 dash | c1 | c5.jab.palm c3.jab.palm c2.jab.palm c3.dip.palm | c1",
      "ember-shot": "a6 | | | a2.recoil | b1",
      "flame-vortex": "a6 a6 | | | b5.brace | b1",
      "blazing-palm-chain": "c1 | a3 dash | c7.turn | c4.jab.palm c3.reach.palm c2.lunge.palm | c1",
    },
    burst: "a6 a6 | a3 dash | c7.turn | c2.jab.palm c3.jab.palm c4.jab.palm c3.reach.palm c5.lunge.palm | c1",
    shoot: "a6 | | | b5.recoil a2.recoil | b1", breath: "a6 a6 | | | b5.brace | b1", field: "a6 b6 | | | b3.plant | b1",
    strike: "c1 | a3 dash | c1 | c2.jab.palm c3.jab.palm | c1", ram: "a1 | a4 leap | a4.hop | b7.fly.palm | c1",
  },
  // Snow monkey acrobat: swipes, somersaults and hammer smashes. c7 springs up, a6 is the ball he
  // tucks into, c8 opens with both fists over his head, c5 brings them down (creator, Jan 2).
  droplet: {
    sheets: "abc", ready: "b1", guard: "b7", hurt: "a8", win: "b8", dodge: "c6", charge: "a1", tempo: 4,
    basic: ["a1 | a4 dash | b1 | a2.lunge.claw | b1", "c1 | a4 dash | c1 | c2.lunge.punch | b1", "a1 | a4 dash | a1 | b6.fly.kick | b1"],
    charged: "c7.lift | a6 somersault | c8.hang | c5.slam.fist | a1 b1",
    moves: {
      "aqua-splash": "c1 c1 | | | c2.jab.punch | b1",
      "breaker-ram": "a1 a1 | a4 dash | a4 | a4.lunge.body | b1",
      "bubble-dance": "b4.twirl | | | b5.recoil b4.twirl | b4 b1",
      "frost-pounce": "c3 c3 | | c3 | c4.lunge.punch | b1",
      "droplet-opening-combo": "a1 | a4 dash | c1 | c2.jab.punch a2.jab.claw b6.fly.kick | b1",
    },
    burst: "b4.twirl a1 | a6 wheel | a6.wheel c8.hop | c5.slam.fist | a1 b1",
    shoot: "b2 | | | b3.recoil b5.recoil | b1", breath: "b2 b2 | | | b3.brace | b1", field: "b4.twirl | | | b5.recoil | b1",
    strike: "a1 | a4 dash | b1 | a2.jab.claw c2.jab.punch | b1", ram: "a1 | a4 dash | a4 | a4.lunge.body | b1",
  },
  // Plant dinosaur. It bites, stomps and commands roots; it does not box.
  sproutodon: {
    ready: "b1", guard: "a7", hurt: "a8", win: "b8", dodge: "a4", charge: "a1", tempo: 2.2,
    basic: ["a1 | a3 dash | a1 | b5.lunge.bite | b1", "a1 | a3 dash | a1 | a5.sweep.tail | b1", "a1 | a3 dash | a1 | b2.lunge.body | b1"],
    charged: "a1 a6 | a3 dash | a4.hop | b3.plant.stomp | b1",
    moves: {
      "vine-lash": "a1 | | a1 | b2.lunge.leaf | b1",
      "seed-shot": "a6 a6 | | | b5.recoil | b1",
      "vine-snare": "a6 b6 | | | b3.plant | a5 b1",
      "root-pulse": "a1 a1 | a3 dash | a3 | b2.lunge.body | b1",
    },
    burst: "a1 a6 a6 b6 | | | b3.plant | b8 b1",
    shoot: "a6 | | | b5.recoil | b1", wave: "a1 | | | b2.recoil | b1", breath: "a6 a6 | | | b5.brace | b1", field: "a6 b6 | | | b3.plant | b1",
    strike: "a1 | a3 dash | a1 | b5.lunge.bite b2.lunge.leaf | b1", ram: "a1 | a3 dash | a4.hop | b7.fly.body | b1",
  },
  // Lightning lynx: stalk, sprint, claw, pounce. The bolt tail is a weapon too.
  voltkit: {
    ready: "b1", guard: "b7", hurt: "a8", win: "b8", dodge: "a1", charge: "a1", tempo: 4.2,
    basic: ["a1 | a4 gallop | b1 | a2.jab.claw | b1", "a1 | a4 gallop | b1 | a3.lunge.claw | b1", "a1 | a4 gallop | b4 | a7.lunge.tail | b1", "a1 | a4 gallop | b2.hop | b6.flip.claw | b3 b1"],
    charged: "a1 a1 | a4 gallop | a1 | a5.fly.claw | b3 b1",
    moves: {
      "voltkit-0": "a1 | a4 gallop | a2 | a3.lunge.claw | b3 b1",
      "voltkit-1": "a6 b4 | | | a7.recoil | b1",
      "voltkit-2": "a6 | a4 gallop | b2.hop | a5.slam.claw | b3 b1",
      "voltkit-3": "a6 a6 | | a6 | b5.brace.nova a6.brace.nova | b1",
    },
    burst: "a6 a6 | a4 gallop | b2.hop b6.flip | a5.slam.claw | b3 b1",
    shoot: "a6 | | | a7.recoil b5.recoil | b1", breath: "a6 | | | b5.brace | b1", field: "a6 | | | b5.brace | b1",
    strike: "a1 | a4 gallop | b1 | a2.jab.claw a3.lunge.claw | b1", ram: "a1 | a4 gallop | a4 | a5.fly.body | b3 b1",
  },
  // Living tank: horn, armored roll, stomps and a hammer tail.
  pangnor: {
    ready: "b1", guard: "a7", hurt: "a8", win: "b8", dodge: "a3", tumble: true, charge: "a1", tempo: 2.1,
    basic: ["a1 | b2 gallop | a1 | a2.lunge.horn | b1", "a1 | b2 gallop | b1 | b5.lunge.body | b1", "a1 | b2 gallop | b6.hop | a5.plant.stomp | b1"],
    charged: "a1 a1 | b2 gallop | b2 | b5.lunge.body | b1",
    moves: {
      "pangnor-0": "a1 | b2 gallop | b2 | a2.rise.horn | b1",
      "pangnor-1": "b4 b7 b7.brace | | | b7.recoil b7.recoil | b1",
      "pangnor-2": "a7 b3 | a3 roll | a3.roll | a3.roll.body | b3 b1",
      "pangnor-3": "a1 | | b6 | a6.sweep.tail | b1",
    },
    burst: "b4 b7 b7.brace | | | b7.recoil b7.recoil b7.recoil | b8 b1",
    shoot: "b4 | | | b7.recoil | b1", breath: "b4 | | | b7.brace | b1", field: "b4 a4.hop | | | a5.plant.stomp | b1",
    strike: "a1 | b2 gallop | b1 | a2.lunge.horn b5.lunge.body | b1", ram: "a1 | b2 gallop | b2 | a2.lunge.horn | b1",
  },
  // Wind cub, light as air: tail fans, somersaults and big puffs of breath.
  pufflet: {
    ready: "b1", guard: "b7", hurt: "a8", win: "b8", dodge: "a4", tumble: true, charge: "a1", tempo: 4.6,
    basic: ["a1 | a3 gallop | b1 | a2.jab.paw | b1", "a1 | b2 hop | b1 | b4.hop.paw | b1", "a1 | a3 gallop | b3.turn | a5.sweep.tail | b1", "a1 | b5 glide | b5 | a4.flip.body | b6 b1"],
    charged: "a1 a1 | b5 glide | b5 | a3.fly.body | b6 b1",
    moves: {
      "pufflet-0": "b3.twirl | | | a5.recoil | b1",
      "pufflet-1": "a6 a6 | | | a7.recoil | b1",
      "pufflet-2": "a1 b2.hop | a4 roll | a4.roll | a4.roll.body | b6 b1",
      "pufflet-3": "a1 | | b3.twirl | b3.twirl.nova b2.rise.nova | b1",
    },
    burst: "a6 b3.twirl | a4 roll | a4.roll b3.twirl | a4.roll.body | b6 b1",
    shoot: "a6 | | | a7.recoil a5.recoil | b1", wave: "b3.twirl | | | a5.recoil | b1", breath: "a6 a6 | | | a7.brace | b1", field: "b3.twirl | | | b2.rise | b1",
    strike: "a1 | a3 gallop | b1 | a2.jab.paw b4.hop.paw | b1", ram: "a1 | a3 gallop | a3 | a3.fly.body | b6 b1",
  },
  // Floating cosmic caster. Hands and ribbons only.
  uvee: {
    ready: "b1", guard: "a7", hurt: "a8", win: "b8", dodge: "b1", charge: "b3", tempo: 1.6, floats: true,
    basic: ["a1 | | | a2.recoil a3.recoil | b1", "b2 | | | b5.recoil a2.recoil | b1", "a1 | | | a3.recoil b6.recoil | b1"],
    charged: "b3 | | b3 | b5.sweep.tail b5.sweep.tail | b1",
    moves: {
      "uvee-star-pulse": "a1 a1 | | | b6.recoil | b1",
      "uvee-orbital-wave": "a5.twirl a6 | | | b2.recoil | b1",
      "uvee-halo-glide": "b3 | a4 glide | a5.twirl | a5.twirl.body | b1",
    },
    burst: "b7 b7 b3 | | | b4.rise | b4 b1",
    shoot: "a1 | | | a2.recoil a3.recoil | b1", wave: "a6 | | | b2.recoil | b1", breath: "b3 | | | b4.brace | b1", field: "a6 | | | b4.rise | b1",
    strike: "b2 | a4 glide | b2 | b5.sweep.tail b5.sweep.tail | b1", ram: "b3 | a4 glide | a4 | a4.fly.body | b1",
  },
  // Rail bird: beak, talons and wings like blades. No fists.
  sparail: {
    ready: "b1", guard: "a7", hurt: "a8", win: "b8", dodge: "b6", charge: "a1", tempo: 4.4,
    basic: ["a1 | a3 dash | b1 | a2.jab.beak | b1", "a1 | a3 dash | a4.hop | b2.fly.claw | b1", "a1 | a3 dash | a5 | a6.lunge.wing | b1", "a1 | a3 dash | a1 | b7.sweep.tail | b1"],
    charged: "a1 a1 | a3 dash | a3 | a3.fly.beak | b1",
    moves: {
      "sparail-0": "a1 a1 | a3 dash | a3 | a2.fly.beak | b1",
      "sparail-1": "a5 | | | b4.recoil | b1",
      "sparail-2": "b6 b6 | | a5 | a6.lunge.wing b5.twirl.wing | b1",
      "sparail-3": "a1 a4.hop | b3 leap | a4.hop | b2.slam.claw | b1",
    },
    burst: "b6 b6 | a3 dash | a4.hop b3 | b5.twirl.wing | a6 b1",
    shoot: "a5 | | | b4.recoil a6.recoil | b1", breath: "a1 | | | b6.brace | b1", field: "b6 | | | b4.recoil | b1",
    strike: "a1 | a3 dash | a5 | a6.lunge.wing b2.fly.claw | b1", ram: "a1 | a3 dash | a3 | a3.fly.beak | b1",
  },
  // The flower tail is both whip and cannon.
  budzap: {
    ready: "b1", guard: "a7", hurt: "a8", win: "b8", dodge: "a4", charge: "a1", tempo: 4.6,
    basic: ["a1 | a3 gallop | b1 | a2.jab.bite | b1", "a1 | a3 gallop | b1 | b2.jab.paw | b1", "a1 | a3 gallop | b1 | b3.sweep.tail | b1", "a1 | a3 gallop | a4.hop | a5.lunge.tail | b1"],
    charged: "a1 | a3 gallop | b4.twirl | a5.lunge.tail | b7 b1",
    moves: {
      "budzap-0": "a6 a6 | | | b5.recoil | b1",
      "budzap-1": "a1 | | b4.twirl | a5.lunge.tail | b1",
      "budzap-2": "b4.twirl a6 | | | b6.rise | a4 b1",
      "budzap-3": "a4.hop a6 | | | b5.recoil a5.recoil | b1",
    },
    burst: "a1 b4.twirl a6 | | | b6.rise | b6 b1",
    shoot: "a6 | | | b5.recoil a5.recoil | b1", wave: "b4.twirl | | | b6.rise | b1", breath: "a6 | | | b5.brace | b1", field: "b4.twirl | | | b6.rise | b1",
    strike: "a1 | a3 gallop | b1 | b2.jab.paw b3.sweep.tail | b1", ram: "a1 | a3 gallop | a3 | a3.fly.body | b7 b1",
  },
  // A dancer and healer: taps, hops, twirls, prayers.
  bloomfawn: {
    ready: "b1", guard: "a7", hurt: "a8", win: "b8", dodge: "a4", charge: "a1", tempo: 3.2,
    basic: ["a1 | a4 hop | b1 | a2.jab.paw | b1", "a1 | a4 hop | b1 | a3.hop.kick | b1", "a1 | a4 hop | b1 | b6.lunge.horn | b1"],
    charged: "a1 | | b2.twirl | a3.lunge.kick | b1",
    moves: {
      "bloomfawn-1": "b7 a5 a5 | | | a6.rise | b1",
      "bloomfawn-2": "b7 b4 | | | b5.recoil | b1",
      "bloomfawn-3": "b2.twirl | | | b3.recoil b5.recoil | b1",
    },
    burst: "b7 a5 b2.twirl | | | a6.rise | b4 b1",
    shoot: "b3 | | | b5.recoil a2.recoil | b1", wave: "b4 | | | b5.recoil | b1", breath: "b3 | | | b3.brace | b1", field: "b7 b7 | | | b4.rise | b1",
    strike: "a1 | a4 hop | b1 | a2.jab.paw a3.hop.kick | b1", ram: "a1 | a4 hop | b1 | b6.lunge.horn | b1",
  },
  // Shadow assassin: ambush, rake, counter, vanish.
  duskhare: {
    ready: "b1", guard: "b5", hurt: "a8", win: "b8", dodge: "b5", charge: "a1", tempo: 2.8,
    basic: ["a1 | b4 dash | b6 | a2.jab.claw b2.lunge.claw | b1", "a1 | b4 dash | a1 | a3.rise.claw a5.twirl.kick | b1",
      "a1 | b4 dash | b6 | b2.jab.claw b3.lunge.claw | b1", "a1 | a4 leap | a4 | a4.slam.claw b2.lunge.claw | b1"],
    charged: "a1 a1 | b4 dash | a4.hop | b7.slam.claw | a1 b1",
    moves: {
      "duskhare-0": "b6 | b4 dash | b6 | a2.lunge.claw b3.lunge.claw | b1",
      "duskhare-1": "a6 a6 | | | a7.recoil | b1",
      "duskhare-2": "a1 | b4 dash | a1 | a2.jab.claw b2.jab.claw a3.rise.claw b7.slam.claw | a1 b1",
      "duskhare-3": "b6 | | b6 | a3.rise.claw a5.twirl.kick | b1",
    },
    burst: "a1 b5 | b4 dash | a4.hop b7 | b3.lunge.claw | b2 b1",
    shoot: "a6 | | | a7.recoil b2.recoil | b1", breath: "a6 | | | a7.brace | b1", field: "a6 | | | b3.brace | b1",
    strike: "a1 | b4 dash | b6 | a2.jab.claw b2.lunge.claw | b1", ram: "a1 | b4 dash | b4 | a5.lunge.kick | b1",
  },
  // Boar-badger: tusks, body weight, and it digs.
  chipcub: {
    ready: "b1", guard: "a7", hurt: "a8", win: "b8", dodge: "a1", charge: "a1", tempo: 2.4,
    basic: ["a1 | a3 gallop | a1 | a2.lunge.horn | b1", "a1 | a3 gallop | b1 | b7.lunge.body | b1", "a1 | a3 gallop | a4.hop | a6.plant.stomp | b1"],
    charged: "a1 a1 | a3 gallop | a3 | b4.lunge.body | b1",
    moves: {
      "chipcub-0": "a1 a4 | | a4.hop | a5.slam.body | b1",
      "chipcub-1": "b2 b2 | | | b3.recoil | b1",
      "chipcub-2": "b2 | b5 burrow | b5.sink | b6.rise.horn | a6 b1",
      "chipcub-3": "a4 a4.hop | | | a6.plant.stomp | b1",
    },
    burst: "a4 b2 | b5 burrow | b5.sink | b6.rise.horn | a5 b1",
    shoot: "b2 | | | b3.recoil | b1", breath: "a1 | | | a4.brace | b1", field: "a4.hop | | | a6.plant.stomp | b1",
    strike: "a1 | a3 gallop | b1 | a2.lunge.horn b3.lunge.claw | b1", ram: "a1 | a3 gallop | a3 | b7.lunge.body | b1",
  },
  // Sun cub: quick paws, a sharp bite, and a star on its tail.
  glintcub: {
    ready: "b1", guard: "a7", hurt: "a8", win: "b8", dodge: "b6", charge: "a1", tempo: 4.2,
    basic: ["a1 | a3 gallop | b1 | a2.jab.claw | b1", "a1 | a3 gallop | b1 | b2.lunge.claw | b1", "a1 | a3 gallop | b6.flip | b3.lunge.tail | b1", "a1 | a3 gallop | b5 | a5.lunge.bite | b1"],
    charged: "a1 a1 | a3 gallop | a3 | a4.fly.claw | b1",
    moves: {
      "glintcub-0": "a1 a1 | a3 gallop | b6.flip | a2.lunge.claw | b1",
      "glintcub-1": "a6 | | | b3.recoil | b1",
      "glintcub-2": "b5 | a3 gallop | a5 | b4.lunge.bite | b1",
      "glintcub-3": "a6 a6 | | a6 | b5.rise.nova | b1",
    },
    burst: "a6 a6 b5 | | | b7.recoil | b7 b1",
    shoot: "a6 | | | b3.recoil b7.recoil | b1", breath: "a6 | | | b7.brace | b1", field: "a6 | | | b5.rise | b1",
    strike: "a1 | a3 gallop | b1 | a2.jab.claw b2.lunge.claw | b1", ram: "a1 | a3 gallop | a3 | a4.fly.body | b1",
  },
  // Little lava drake: claws, jaws, wings, tail and breath, all of it.
  lavyke: {
    ready: "b1", guard: "a7", hurt: "a8", win: "b8", dodge: "b4", charge: "a1", tempo: 2.8,
    basic: ["a1 | a4 glide | b1 | a2.lunge.claw | b1", "a1 | a4 glide | b1 | b2.lunge.claw | b1", "a1 | a4 glide | a1 | b3.lunge.bite | b1"],
    charged: "a1 a1 | | b2 | b6.sweep.tail | b1",
    moves: {
      "ultimate-sea-of-lava": "a1 b4 | | | b5.pour | b4 b1",
      "lavyke-0": "a1 a1 | a3 gallop | a3 | a3.fly.body | b1",
      "lavyke-1": "a5 a5 | | | a6.brace | b4 b1",
      "lavyke-2": "b4 | a4 glide | b4 | b5.lunge.wing a4.rise.wing | b1",
      "lavyke-3": "a5 | | | a6.recoil b5.recoil | b1",
    },
    burst: "b4 a5 a5 | | | a6.brace | a6 b1",
    shoot: "a5 | | | a6.recoil b5.recoil | b1", wave: "b4 | | | b5.recoil | b1", breath: "a5 a5 | | | a6.brace | b1", field: "b4 | | | b8.brace | b1",
    strike: "a1 | a3 gallop | b1 | a2.lunge.claw b2.lunge.claw | b1", ram: "a1 | a4 glide | a4 | b7.fly.body | b1",
  },
  // Wisp of a spirit: ear-wings, tail ribbon and tossed motes.
  nimbli: {
    ready: "b1", guard: "a7", hurt: "a8", win: "b8", dodge: "b1", charge: "a1", tempo: 1.9, floats: true,
    basic: ["a1 | | | b6.recoil a2.recoil | b1", "b3.twirl | | | b7.recoil b6.recoil | b1", "a1 | | | a2.recoil b2.recoil | b1"],
    charged: "a1 | a3 glide | b3.twirl | b7.sweep.tail | b1",
    moves: {
      "nimbli-0": "a5 a5 | | | a4.rise | b1",
      "nimbli-2": "a4 b4 | | | b5.recoil | b1",
      "nimbli-3": "a1 | | b3.twirl | b3.twirl.nova b2.rise.nova | b1",
    },
    burst: "a1 a5 b4 | | | b5.recoil | b3.twirl b1",
    shoot: "a1 | | | b6.recoil a6.recoil | b1", wave: "b4 | | | b5.recoil | b1", breath: "a1 | | | a6.brace | b1", field: "a5 | | | a4.rise | b1",
    strike: "a1 | a3 glide | b3.twirl | a2.lunge.wing b7.sweep.tail | b1", ram: "a1 | a3 glide | a3 | a3.fly.body | b1",
  },
  // Amphibian: swims through the air, whips its tail, spits electric water.
  zapolotl: {
    ready: "b1", guard: "b7", hurt: "a8", win: "b8", dodge: "a5", charge: "a1", tempo: 3.4,
    basic: ["a1 | a3 swim | b1 | a2.lunge.body | b1", "a1 | a3 swim | b1 | b2.jab.paw | b1", "a1 | a3 swim | a1 | a4.sweep.tail | b1", "a1 | a3 swim | a5.hop | b5.slam.body | b1"],
    charged: "a1 a1 | | a5.hop | b5.slam.body | b1",
    moves: {
      "zapolotl-0": "a6 a6 | | | a7.recoil | b1",
      "zapolotl-1": "a1 | b3 corkscrew | b3.roll | a3.fly.body | b1",
      "zapolotl-2": "b4 b4 | | | a4.recoil | b1",
      "zapolotl-3": "b6 b6 | | | b6.recoil a7.recoil | b1",
    },
    burst: "a6 b6 | | | b4.rise | b4 b1",
    shoot: "a6 | | | a7.recoil b6.recoil | b1", wave: "b4 | | | a4.recoil | b1", breath: "a6 a6 | | | a7.brace | b1", field: "b6 | | | b4.rise | b1",
    strike: "a1 | a3 swim | b1 | b2.jab.paw a4.sweep.tail | b1", ram: "a1 | a3 swim | a3 | a3.fly.body | b1",
  },
  // Shadow imp: claws up close, a slim dark blade, and six Umbra Tails that he
  // conducts with his hands (sheet t). The tails themselves are fx/umbrelet.js.
  umbrelette: {
    sheets: "abcst", ready: "b1", guard: "b7", guards: { "umbrelet-coil-guard": "t8" }, hurt: "a8", win: "b8", dodge: "a7", charge: "b2", tempo: 3.6,
    basic: ["a1 | b3 dash | a1 | a2.lunge.claw | b1", "a1 | b3 dash | a1 | a3.sweep.claw | b1", "b2 | b3 dash | b2 | a6.sweep.tail | b1"],
    charged: "b2 b2 | | | c1.sweep | b1",
    moves: {
      "umbrelette-0": "a1 | b3 dash | a1 | a2.lunge.claw a3.sweep.claw | b1",
      "umbrelette-1": "b5 b5 | | | b4.recoil | b1",
      "umbrelette-2": "a3 | b3 dash | a3 | a3>c1.slam.claw | b1",
      "umbrelette-3": "b5 | | | b4.recoil a2.recoil | b1",
      "umbrelet-claw-combo": "a1 | b3 dash | a1 | a2.lunge.claw a3.sweep.claw a4.rise.claw | b1",
      "dark-blade-barrage": "s2 | | | s4.jab.blade s5.rise.blade s6.hop>s7.slam.blade | s1 b1",
      "dark-blade": "s2 | s3 dash | s2 | s4.lunge.blade s6.hop>s7.slam.blade | s1 b1",
      "umbrelet-six-tentacles": "t1 t2 | | t2 | t4.sweep.tails t3.sweep.tails t2>t3.lunge.tails | t2 b1",
      // Caught, held high, thrown: the last two follow the throw itself.
      "umbrelet-umbral-grasp": "t1 | | t2 | t5.lunge.tails t6.brace.tails t7.slam.tails | b1",
    },
    burst: "b5 s8 | s3 dash | s2 | s4.lunge.blade s5.rise.blade s6.hop>s7.slam.blade | s1 b1",
    shoot: "b5 | | | b4.recoil a2.recoil | b1", wave: "b2 | | | a3.recoil | b1", breath: "b5 | | | b6.brace | b1", field: "b5 | | | b6.rise | b1",
    strike: "a1 | b3 dash | a1 | a2.lunge.claw a3.sweep.claw | b1", ram: "a1 | b3 dash | b3 | a5.slam.claw | b1",
  },
  // Bouncy heavyweight. The wool is the weapon.
  lambeau: {
    ready: "b1", guard: "b7", hurt: "a8", win: "b8", dodge: "b3", tumble: true, charge: "a1", tempo: 2.6,
    basic: ["a1 | a3 gallop | a1 | a2.lunge.body | b1", "a1 | a3 gallop | b1 | b4.lunge.body | b1", "a1 | a3 gallop | a4.hop | b5.plant.stomp | b1"],
    charged: "a1 a1 | a3 gallop | a3 | b6.fly.body | b1",
    moves: {
      "lambeau-0": "a1 a1 | a3 gallop | a3 | a2.lunge.body | b1",
      "lambeau-1": "b2 | b3 roll | b3.roll | b3.roll.body | b1",
      "lambeau-2": "a4 b2 | | b2.hop | a5.slam.body | b1",
      "lambeau-3": "a4 a4.hop | | | b5.plant.stomp | b1",
    },
    burst: "b2 b2 | b3 roll | b2.hop | a5.slam.body | b1",
    shoot: "a6 | | | a7.recoil | b1", breath: "a6 a6 | | | a7.brace | b1", field: "a4.hop | | | b5.plant.stomp | b1",
    strike: "a1 | a3 gallop | a1 | a2.lunge.body b4.lunge.body | b1", ram: "a1 | a3 gallop | a3 | b6.fly.body | b1",
  },
};
// Astral Bloom is Uvee's own body in its cosmic form: the same choreography,
// drawn from its own sixteen poses, so the everyday form never shows through.
TRACKS["uvee-astral"] = TRACKS.uvee;
// Mastery moves bring their own poses (mastery-moves.js).
for (const [id, tracks] of Object.entries(MASTERY_TRACKS)) Object.assign(TRACKS[id].moves, tracks);
