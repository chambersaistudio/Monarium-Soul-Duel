// Webs of thin lava (Spinlet, Webburn, Arachnixor). A real web: spokes and rings of molten
// thread with a dark edge, that flies open, spins and drips. Units: 1 = the shot's radius.
import { TAU, clamp01, mix, rand, softDisc } from "./kit.js";
const HOT = [["#3a0d06", .30], ["#e2390f", .20], ["#ff8a1e", .115], ["#ffe58a", .045]];
function web(c, r, spokes, rings, seed, time, open = 1) {
  const arm = i => r * (.86 + .26 * rand(i, seed)) * (.55 + .45 * open), angle = i => (i + .22 * (rand(i, seed + 3) - .5)) / spokes * TAU, at = (i, k) => { const n = (i + spokes) % spokes, a = angle(n) + (i >= spokes ? TAU : 0); return [Math.cos(a) * arm(n) * k, Math.sin(a) * arm(n) * k]; };
  c.lineCap = c.lineJoin = "round";
  for (const [color, wide] of HOT) {
    c.strokeStyle = color; c.lineWidth = wide * r * .62; c.beginPath();
    for (let i = 0; i < spokes; i++) { c.moveTo(0, 0); c.lineTo(...at(i, 1.06)); }
    // Threads sag toward the middle between two spokes.
    for (let n = 1; n <= rings; n++) { const k = n / (rings + .15); c.moveTo(...at(0, k)); for (let i = 0; i < spokes; i++) { const p = at(i, k), q = at(i + 1, k), s = .80 + .04 * Math.sin(time * 9 + i + n); c.quadraticCurveTo((p[0] + q[0]) / 2 * s, (p[1] + q[1]) / 2 * s, ...q); } }
    c.stroke();
  }
  // Beads of lava where the threads cross.
  for (let i = 0; i < spokes; i++) { const [x, y] = at(i, (1 + i % rings) / (rings + .15)); for (const [color, k] of [["#3a0d06", .105], ["#ff9a2a", .078], ["#fff2b0", .036]]) { c.fillStyle = color; c.beginPath(); c.arc(x, y, r * k, 0, TAU); c.fill(); } }
}
// One web in the air, with the thread it was spun from trailing behind.
export function drawWebShot(c, time, flown, n = 0, big = false) {
  const open = clamp01(flown / 3), r = (big ? 1.75 : 1.32) * (.45 + .55 * open); softDisc(c, 0, 0, r * 1.7, "#ff7a1f", .42);
  c.lineCap = "round"; for (const [color, wide] of [["#3a0d06", .22], ["#ff6a17", .14], ["#ffe08a", .05]]) { c.strokeStyle = color; c.lineWidth = wide; for (const s of [-1, 0, 1]) { c.beginPath(); c.moveTo(-r * .55, s * r * .5); c.quadraticCurveTo(-r * 1.5, s * r * .35 + Math.sin(time * 17 + s) * .22, -Math.min(flown + .4, r * (2.5 - Math.abs(s) * .5)), Math.sin(time * 13 + s * 2) * .24); c.stroke(); } }
  for (let i = 0; i < 6; i++) { const u = (time * 1.9 + rand(i, n)) % 1; c.globalAlpha *= 1; c.fillStyle = i % 2 ? "#ffb03a" : "#ff5a1a"; c.beginPath(); c.ellipse(-r * (.3 + u * 1.9), mix(-.8, .8, rand(i, 4)) * r + u * u * .9, .13 * (1 - u), .17 * (1 - u), 0, 0, TAU); c.fill(); }
  c.save(); c.scale(.80, 1); c.rotate(time * 5 + n * 1.3); web(c, r, 8, 3, 7 + n, time, open); c.restore();
}
// Stuck to whoever it hit. `size` is the body's height, feet at (x, y).
export function drawStuckWeb(c, x, y, size, alpha, time) {
  c.save(); c.globalAlpha *= alpha * .92; c.translate(x, y - size * .33); c.rotate(.2); web(c, size * .27, 9, 3, 21, time * .4, 1); c.restore();
}
