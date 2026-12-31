// Arithmetic that comes out the same on every phone, to the last digit. Two devices play the
// same online duel (net-duel.js), each on its own, so a sine that differs in the sixteenth
// digit between Safari and Chrome could one day turn a hit into a miss. Plain + − × ÷ and √
// are the same everywhere; Math.sin, Math.pow and Math.hypot are not.
export const arch = t => { const u = t > .5 ? 1 - t : t, x = u * 3.141592653589793, q = x * x; return x * (1 - q / 6 * (1 - q / 20 * (1 - q / 42 * (1 - q / 72 * (1 - q / 110 * (1 - q / 156)))))); }; // sin(π·t), t from 0 to 1
export const times = (base, n) => { let out = 1; for (let i = 0; i < n; i++) out *= base; return out; };
export const length = (x, y) => Math.sqrt(x * x + y * y);
// Dice that two devices can roll alike: the whole state is the number `seed` on its owner.
export function roll() { let t = this.seed = (this.seed + 0x6D2B79F5) >>> 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
