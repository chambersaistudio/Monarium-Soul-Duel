// Support moves that work for the whole team, and taking to the air.
//
//   terrain  charges the ground with an element for 15 seconds. That element hits 25%
//            harder, for whoever is standing there: set it up, then swap partners.
//   gift     waits on its side of the arena and heals the next partner to step in.
//   revive   the user faints, and a partner that fainted comes back with half its health.
//            Once a duel.
//   rally    the whole team hits harder for a while, the ones on the bench too.
//   flight   up out of reach of close-up attacks and of the ground, for a few seconds.
//            Shots still reach a flier, and a hard enough one brings it down. Its own close-up
//            attacks are flown: over there, a few hits, and back, without ever landing.
//
// They are shared: coverage.js hands them to the Monari they suit.
import { TAU, clamp01, rand } from "./fx/kit.js";
export const TERRAIN = Object.freeze({ time: 15, power: 1.25 });
export const FLIGHT = Object.freeze({ height: .24, rise: .4 });
const self = (id, name, element, cost, cooldown, icon, summary, rest) => ({ id, name, element, category: "Status", power: 0, cost, cooldown, clip: "cast", kind: "support", icon, motion: "field", contacts: [.52], duration: 1.15, heal: 0, profile: { range: "Self", travel: 0 }, summary, ...rest });
const GROUND = { Thunder: ["Static Ground", "Lightning crawls over the floor"], Flora: ["Garden Ground", "Flowers cover the whole floor"], Dark: ["Shadow Ground", "The floor goes dark"], Stone: ["Crystal Ground", "Crystals grow out of the floor"],
  Fire: ["Ember Ground", "The floor glows like coals"], Water: ["Tide Ground", "Warm water covers the floor"], Wind: ["Gale Ground", "Wind races along the floor"], Light: ["Dawn Ground", "Light pours out of the floor"], Cosmic: ["Starlit Ground", "The floor turns into the night sky"] };
export const terrainName = element => GROUND[Object.keys(GROUND).find(e => e.toLowerCase() === element)]?.[0] || "Charged Ground";
export const terrainMove = element => self("ground-" + element.toLowerCase(), GROUND[element][0], element, 18, 14, "burst", GROUND[element][1] + " for 15 seconds, and " + element + " attacks hit 25% harder. It stays when you switch partners.", { terrain: element.toLowerCase() });
export const TEAM_MOVES = Object.freeze({
  gift: self("parting-gift", "Parting Gift", "Light", 22, 16, "burst", "Leaves a warm light behind. The next partner you switch to heals 35% HP.", { gift: .35 }),
  dawn: self("second-dawn", "Second Dawn", "Light", 30, 30, "burst", "Gives up all of its own strength and faints. A partner that fainted comes back with half its HP. Works once in a duel.", { revive: .5 }),
  rally: self("rally-song", "Rally Song", "Neutral", 20, 16, "burst", "Sings for the whole team. Everyone hits 12% harder for 14 seconds, even the ones waiting to come in.", { rally: { power: 1.12, left: 14 } }),
  fly: self("take-flight", "Take Flight", "Wind", 20, 15, "step", "Flies up for 5 seconds. Close-up and ground attacks can’t reach it, and its own attacks from the air hit 15% harder. Shots still can, and a strong one knocks it down.", { flight: 5, boost: { power: 1.15, left: 5, name: "Flying" }, duration: .95 }),
});
// Who a revival could bring back: the first partner on that side that has fainted.
export const fallenOn = (duel, actor) => actor === duel.p ? duel.bench.find(a => a.hp <= 0) : duel.defeatedEnemies.at(-1);
export const terrainBoost = (ground, element) => ground?.type === element ? TERRAIN.power : 1;

// ---- in the air ---------------------------------------------------------
export const flying = actor => actor?.aloft?.left > 0;
export function takeOff(actor, seconds) { if (!actor.aloft?.sky) actor.aloft = { left: seconds + FLIGHT.rise, time: 0, height: FLIGHT.height }; }
export function comeDown(actor) { if (actor.aloft) actor.aloft.left = Math.min(actor.aloft.left, FLIGHT.rise * .6); }
export function tickFlight(actor, dt) { if (!actor.aloft) return; actor.aloft.time += dt; actor.aloft.left -= dt; if (actor.aloft.left <= 0) actor.aloft = null; }

// Skyborne (an ability): it starts the duel up there and stays, until it has taken enough of
// a beating. Then it is Landed for a while: on the ground like everybody else.
//   It floats lower than Take Flight, so a run-up attack can jump at it, for 75% damage.
export const SKY = Object.freeze({ height: .17, down: 9, share: .20, hits: 4, leap: .75 });
export const skyborne = actor => Boolean(actor?.aloft?.sky && actor.aloft.left > .3);
// Every tick, for whoever is in the arena. Returns true the moment it goes up.
export function tickSky(actor, dt) {
  if (!actor.trait?.skyborne) { if (actor.aloft?.sky && actor.aloft.left === Infinity) actor.aloft.left = FLIGHT.rise * .6; return false; }
  if (actor.hp <= 0) return false;
  if (actor.landed > 0) { actor.landed -= dt; if (actor.landed > 0) return false; }
  if (actor.aloft || actor.act || actor.conditions?.stun?.left > 0) return false;
  actor.aloft = { left: Infinity, time: 0, height: SKY.height, sky: true, beaten: 0, hits: 0 }; return true;
}
// A hit on somebody Skyborne. True when that was the one that brings it down.
export function beatDown(actor, damage) {
  const f = actor.aloft; if (!f?.sky || f.left < Infinity) return false;
  f.beaten += damage; f.hits++;
  if (f.beaten < actor.max * SKY.share && f.hits < SKY.hits) return false;
  f.left = FLIGHT.rise * .6; actor.landed = SKY.down; return true;
}
// Can a run-up attack jump up to this one? Somebody floating for a Soul Burst, or Skyborne.
export const leapable = target => Boolean(target?.act?.hover || skyborne(target));
export const outOfReach = target => flying(target) || Boolean(target?.act?.hover);

// Height in arena units. In the air it attacks from the air: over to the target, just above
// the ground (or level with somebody else who is up), and back to its own place in the sky.
export const SWOOP = .075;
export function flightHeight(actor, target = 0) {
  const f = actor.aloft; if (!f) return 0;
  const s = k => k * k * (3 - 2 * k), a = actor.act, up = (f.height ?? FLIGHT.height) * s(clamp01(f.time / FLIGHT.rise)) * s(clamp01(f.left / FLIGHT.rise));
  if (a?.kind !== "melee" || !a.profile || a.profile.travel <= 0) return up;
  const low = Math.min(up, Math.max(SWOOP, target)), t = a.t / a.duration, end = a.contacts?.at(-1) ?? .6;
  const away = a.phase === "startup" ? 0 : a.phase === "approach" ? s(clamp01((a.approachTime || 0) / .30)) : 1 - s(clamp01((t - end - .06) / Math.max(.1, .94 - end)));
  return up + (low - up) * away;
}
// Somebody on the ground jumping up at a target in the air.
export function leapHeight(action, height) {
  const s = k => k * k * (3 - 2 * k), t = action.t / action.duration, end = action.contacts?.at(-1) ?? .6;
  return Math.max(0, height - .03) * (action.phase === "startup" ? 0 : action.phase === "approach" ? s(clamp01((action.approachTime || 0) / .34)) : 1 - s(clamp01((t - end - .04) / Math.max(.1, .92 - end))));
}

// ---- drawing ------------------------------------------------------------
const INK = { thunder: ["#ffe45c", "#7a5cff"], flora: ["#a6f06a", "#2f9a4a"], dark: ["#b58cff", "#1a0f33"], stone: ["#cfe0ff", "#7d6bd8"], fire: ["#ffb03a", "#d8380f"], water: ["#8fe6ff", "#2a7fe0"], wind: ["#d4fff0", "#3fbfa0"], light: ["#fff3b0", "#ffc53d"], cosmic: ["#e2a8ff", "#3b2a9a"] };
export function drawTerrain(c, w, h, ground, time, floor) {
  if (!ground) return; const [hot, deep] = INK[ground.type] || INK.light, age = TERRAIN.time - ground.left, k = Math.min(1, age / .6, ground.left / .9); if (k <= 0) return;
  const cx = w / 2, cy = floor + h * .015, rx = Math.min(w * .52, h * .8), ry = rx * .20; c.save(); c.globalAlpha *= k;
  c.save(); c.translate(cx, cy); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, rx * .1, 0, 0, rx); g.addColorStop(0, hot + "88"); g.addColorStop(.62, deep + "77"); g.addColorStop(1, deep + "00"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill();
  c.strokeStyle = hot; for (let i = 0; i < 3; i++) { const u = (time * .28 + i / 3) % 1; c.globalAlpha = k * (1 - u) * .8; c.lineWidth = rx * .012; c.beginPath(); c.arc(0, 0, rx * (.15 + .8 * u), 0, TAU); c.stroke(); } c.restore();
  c.lineCap = c.lineJoin = "round"; const unit = rx * .055;
  for (let i = 0; i < 18; i++) {
    const a = rand(i, 3) * TAU, d = Math.sqrt(rand(i, 5)) * .92, x = cx + Math.cos(a) * d * rx, y = cy + Math.sin(a) * d * ry, u = (time * (.5 + rand(i, 7) * .5) + rand(i)) % 1, s = unit * (.6 + rand(i, 9) * .8);
    c.save(); c.translate(x, y); c.globalAlpha = k * Math.sin(Math.PI * u); c.fillStyle = i % 3 ? hot : "#fff"; c.strokeStyle = i % 3 ? hot : "#fff";
    if (ground.type === "thunder") { const b = Math.floor(time * 14) + i; c.lineWidth = s * .16; c.beginPath(); c.moveTo(0, 0); for (let n = 1; n < 5; n++) c.lineTo((rand(n, b) - .5) * s * 1.2, -n * s * .45); c.stroke(); }
    else if (ground.type === "flora") { c.globalAlpha = k * clamp01(age * 2 - rand(i)); for (let n = 0; n < 5; n++) { c.beginPath(); c.ellipse(Math.cos(n / 5 * TAU) * s * .28, Math.sin(n / 5 * TAU) * s * .16 - s * .3, s * .2, s * .13, 0, 0, TAU); c.fillStyle = ["#ff9ad5", "#fff", "#ffd27a"][i % 3]; c.fill(); } c.fillStyle = "#ffc53d"; c.beginPath(); c.arc(0, -s * .3, s * .12, 0, TAU); c.fill(); }
    else if (ground.type === "stone") { c.globalAlpha = k * clamp01(age * 2 - rand(i)); c.beginPath(); c.moveTo(-s * .3, 0); c.lineTo(0, -s * 1.3); c.lineTo(s * .3, 0); c.closePath(); c.fillStyle = i % 2 ? "#e6eeff" : "#a48cf0"; c.fill(); c.strokeStyle = "#2a2350"; c.lineWidth = s * .08; c.stroke(); }
    else { c.beginPath(); c.ellipse(Math.sin(time * 2 + i) * s * .4, -u * s * 2.6, s * .16 * (1.2 - u), s * .3 * (1.2 - u), 0, 0, TAU); c.fill(); }
    c.restore();
  }
  c.restore();
}
// A flier's shadow on the ground, and the air it beats down.
export function drawFlight(c, x, floor, size, lift, time) {
  const k = clamp01(lift / (size * .3)); if (k <= 0) return; c.save(); c.fillStyle = "rgba(20,16,44," + .32 * k + ")"; c.beginPath(); c.ellipse(x, floor, size * .26, size * .05, 0, 0, TAU); c.fill();
  c.strokeStyle = "#ffffff"; c.lineCap = "round"; for (let i = 0; i < 4; i++) { const u = (time * 1.6 + i / 4) % 1; c.globalAlpha = k * (1 - u) * .7; c.lineWidth = size * .012; c.beginPath(); c.ellipse(x, floor - lift * (1 - u) * .8, size * (.10 + .20 * u), size * (.02 + .035 * u), 0, 0, TAU); c.stroke(); } c.restore();
}
