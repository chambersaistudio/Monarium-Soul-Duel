// Awakenings (the creator's idea, Dec 31): something a Monari can only do when it has to. It
// sits where Ascend is, for whoever has nothing left to grow into, and lights up when its
// moment has come. Once a duel. An awakening is a state, not a stage: it never changes the
// stats on the card, and it ends.
//   when   what has to be true, the same words abilities use
//   boost  while it lasts · rocks: stones that take a share of every hit, one leaves with every attack
//   drain  Aura per second · after: what it costs when it is over · skin: another body
export const AWAKENINGS = Object.freeze({
  peblune: { id: "asteroid-belt", name: "Asteroid Belt", icon: "shield", time: 16, when: { hpBelow: .5 }, rocks: 6, boost: { speed: 1.12 }, hint: "At half HP",
    summary: "Below half health, a small belt of rocks starts to turn around it for 16 seconds. Every rock takes 5% off the damage, and every attack throws one at the opponent." },
  astriven: { id: "divine-resonance", name: "Divine Resonance", icon: "burst", time: 12, when: { syncAbove: 85, auraAbove: 70 }, skin: "astriven-divine", drain: 7.5, special: 1.22, boost: { speed: 1.1, guard: .92 }, hint: "85 Sync and 70 Aura",
    after: { rest: 4, weak: .85, left: 8 }, summary: "With 85 Sync and 70 Aura, the third eye opens for 12 seconds: Special attacks hit 22% harder. It drains Aura the whole time, and leaves Astriven tired: no Aura for 4 seconds, and softer Special attacks for 8." },
});
export const ROCK = Object.freeze({ guard: .05, power: 8, speed: .95 });
import { stageSkin } from "./stages.js";
export const awakeningOf = actor => actor ? AWAKENINGS[stageSkin(actor.id, actor.stage || 1)] || null : null;
export const awakeningFor = skin => AWAKENINGS[skin] || null;
export function whyNotAwaken(actor) {
  const a = awakeningOf(actor); if (!a) return "Nothing to awaken";
  if (actor.awake) return "Already awake"; if (actor.awakened) return "Only once in a duel"; if (actor.exhausted > 0) return "Exhausted";
  const w = a.when; if (w.hpBelow !== undefined && !(actor.hp / actor.max < w.hpBelow) || w.syncAbove !== undefined && actor.rhythm < w.syncAbove || w.auraAbove !== undefined && actor.aura < w.auraAbove) return a.hint;
  return "";
}
export const awakeSkin = actor => actor?.awake ? awakeningOf(actor)?.skin || "" : "";
export const rockGuard = actor => 1 - ROCK.guard * (actor?.awake?.rocks || 0);
export const awakePower = (actor, special) => actor?.awake && special ? awakeningOf(actor)?.special || 1 : 1;
// The stone that leaves with an attack: a small move of its own.
export const ROCK_MOVE = Object.freeze({ id: "peblune-loose-rock", name: "Loose Rock", element: "Cosmic", category: "Physical", power: ROCK.power, cost: 0, cooldown: 0, level: 1, clip: "cast", kind: "projectile", motion: "bolt", icon: "burst", shots: [.1], duration: .5, projectileSpeed: ROCK.speed, profile: { range: "Long", travel: 0 }, summary: "One stone out of its belt." });
