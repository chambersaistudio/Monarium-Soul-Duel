// Tamara's lesson: five short things to do in one friendly duel against Vivix.
// The duel tells the coach what happened (duel.watch), the coach says what to try next.
import { avatar } from "./data.js";
import { practiceSettings } from "./practice.js";
export const LESSON_GIFT = Object.freeze({ sunberry: 2, wakebell: 1, bravecharm: 1 });
// say: what she asks for. key: the button that glows. need: how often. foe: what Vivix does.
export const STEPS = Object.freeze([
  { say: "Tap Basic to attack. Hit Vivix three times!", key: "strike", need: 3, foe: "idle", did: (kind, side, move) => kind === "hit" && side === 0 && move === "strike" },
  { say: "Now hold Basic, then let go. That’s a charged attack, and it hits much harder.", key: "strike", need: 1, foe: "idle", did: (kind, side, move) => kind === "act" && side === 0 && move === "heavy" },
  { say: "Vivix is going to attack you. Tap Guard when you see it coming!", key: "guard", need: 1, foe: "spar", did: (kind, side, move, h) => kind === "hit" && side === 1 && h.blocked },
  { say: "Perfect! Now use one of your four moves. They use Aura, the blue bar. It fills up again by itself.", key: "tech", need: 1, foe: "idle", did: (kind, side, move, h, tech) => kind === "act" && side === 0 && tech },
  { say: "Last one. Fighting well fills your Soul Burst, and yours is full right now. Let it go!", key: "signature", need: 1, foe: "idle", did: (kind, side, move) => kind === "act" && side === 0 && move === "signature" },
]);
export const trainingConfig = partner => practiceSettings({ player: { level: partner?.level || 5, bondLevel: partner?.bondLevel || 1, infiniteHP: true, infiniteAura: true, noCooldowns: true, burst: 0 }, enemy: { level: partner?.level || 5, bondLevel: 3, infiniteHP: true }, behavior: "idle" });
export class Coach {
  constructor(duel, root, done) { this.duel = duel; this.done = done; this.step = 0; this.count = 0; this.wait = 0; this.el = document.createElement("div"); this.el.className = "coach"; this.el.setAttribute("aria-live", "polite"); root.append(this.el); this.root = root; this.show(); }
  get now() { return STEPS[this.step]; }
  show() {
    const s = this.now; if (!s) return; this.el.innerHTML = `<img src="${avatar("tamara")}" alt=""><div><b>Tamara</b><p>${s.say}</p><i>${STEPS.map((_, i) => `<u class="${i < this.step ? "is-done" : i === this.step ? "is-now" : ""}"></u>`).join("")}</i></div>`;
    this.duel.practice.behavior = "idle"; this.root.dataset.hint = s.key; if (s.key === "signature") this.duel.p.burst = 100;
  }
  // Called by the duel with the same facts the battle log gets.
  heard(what, a, b, act, h) {
    const s = this.now; if (!s || this.wait || !["start", "hit"].includes(what)) return; const action = what === "start" ? b : act, side = a === this.duel.p ? 0 : 1;
    if (!s.did(what === "start" ? "act" : "hit", side, action?.move, h || {}, Boolean(action?.technique))) return;
    if (++this.count >= s.need) { this.count = 0; this.wait = s.key === "signature" ? 3.4 : s.did("act", 0, "heavy", {}) ? 1.6 : .9; this.el.classList.add("is-good"); }
  }
  tick(dt) {
    if (this.over) return; const s = this.now, foe = this.duel.e;
    if (this.wait) { this.wait -= dt; if (this.wait > 0) return; this.wait = 0; this.el.classList.remove("is-good"); this.step++; if (this.step >= STEPS.length) { this.over = true; delete this.root.dataset.hint; this.done(); return; } this.show(); return; }
    if (s.key === "signature") this.duel.p.burst = Math.max(100, this.duel.p.burst);
    // Vivix swings, waits, and swings again, always with a clear warning first.
    if (s.foe === "spar") { this.beat = (this.beat ?? 1.2) - dt; if (this.beat <= .7 && !this.warned) { this.warned = true; this.duel.started = true; this.duel.tell = "strike"; this.duel.tellLeft = 9; } if (this.beat <= 0 && this.duel.ready(foe)) { this.duel.tell = ""; this.duel.tellLeft = 0; this.warned = false; this.duel.startAction(foe, "strike"); this.beat = 2.6; } }
  }
  end() { this.over = true; this.el.remove(); delete this.root.dataset.hint; }
}
