import { partnerRecord, encounterRecord, levelHealth, startingSync, combatOdds, damageScale, shiftSync, cooldownScale, speedRecovery } from "./progression.js";
import { drawCel, MONARI_FRAME, BONDER_FRAME } from "./cel-format.mjs";
import { monari } from "./data.js";
import { creature, person, tone, signatureSound } from "./media.js";
import { drawMoveFX, IMPACT_TIME, palmContacts, meleeTravel, palmFrame } from "./battle-art.js";
import { drawBackdrop } from "./world-art.js";

const DURATION = {
  strike: 0.725,
  heavy: 1.175,
  cast: 1.475,
  signature: 2.5625,
  guard: 0.92,
  step: 0.57,
};
const INDEX = { strike: 0, heavy: 1, cast: 2, signature: 3 };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const arc = (t) => Math.sin(Math.PI * clamp(t, 0, 1));
function fighter(id, hp, x, record) {
  hp = levelHealth(hp, record.level);
  return { ...record, rhythm: startingSync(record.bondLevel), ability: monari[id].ability.modifiers, misses: 0, contribution: 0, id, hp, max: hp, x, act: null, hurt: 0, lock: 0, flash: 0, cooldowns: [0, 0, 0, 0] };
}
export class Duel {
  constructor(player, enemy, kind, events, team = [], options = {}) {
    this.kind = kind;
    this.events = events;
    this.random = options.random ?? Math.random;
    const records = options.partners ?? {};
    this.p = fighter(player, monari[player].stats.hp, 0.23, partnerRecord(player, records[player]));
    this.e = fighter(
      enemy,
      kind === "wild" ? 78 : monari[enemy].stats.hp,
      0.77,
      options.enemy ?? encounterRecord(kind, this.p.level),
    );
    this.bench = team
      .filter((id) => id !== player)
      .map((id) => fighter(id, monari[id].stats.hp, 0.23, partnerRecord(id, records[id])));
    this.swapLock = 0;
    this.guardHeld = false;
    this.aura = 85;
    this.sync = 38;
    this.beat = 0;
    this.clock = 0;
    this.ai = 3.3;
    this.started = false;
    this.tell = "";
    this.tellLeft = 0;
    this.label = "";
    this.labelLeft = 0;
    this.shake = 0;
    this.stop = 0;
    this.over = "";
    this.endDelay = 0;
    this.pop = [];
    this.charging = false;
    this.charge = 0;
    this.stepLock = 0;
  }
  relay() {
    if (
      this.loading ||
      !this.bench.length ||
      this.over ||
      this.p.act ||
      this.swapLock > 0
    )
      return false;
    this.cancelCharge();
    this.guardHeld = false;
    const incoming = this.bench.shift();
    this.bench.push(this.p);
    this.p = incoming;
    this.swapLock = 4;
    this.p.lock = 0.22;
    this.started = true;
    this.label = "Soul Relay · " + monari[incoming.id].name;
    this.labelLeft = 0.9;
    tone(370, 670, 0.25, "sine");
    return true;
  }
  beginCharge() {
    if (this.loading || this.over || this.p.act || this.p.lock > 0) return;
    this.charging = true;
    this.charge = 0;
  }
  release() {
    if (!this.charging) return;
    const heavy = this.charge >= 0.43;
    this.charging = false;
    this.move(heavy ? "heavy" : "strike");
  }
  cancelCharge() {
    this.charging = false;
    this.charge = 0;
  }
  move(move) {
    if (this.loading || this.over || this.p.act || this.p.lock > 0)
      return false;
    this.cancelCharge();
    const slot = /^tech[0-3]$/.test(move) ? Number(move.slice(4)) : -1;
    const technique = slot >= 0 ? monari[this.p.id].techniques[slot] : null;
    if (technique) {
      if (this.p.level < technique.level) { this.events.hint(technique.name + " unlocks at Lv. " + technique.level); return false; }
      if (this.p.cooldowns[slot] > 0) return false;
      if (this.aura < technique.cost) {
        this.events.hint(technique.name + " needs " + technique.cost + " Aura");
        return false;
      }
      this.aura -= technique.cost;
      this.p.cooldowns[slot] = technique.cooldown * speedRecovery(monari[this.p.id].stats.speed) * cooldownScale(this.p.bondLevel) * (this.p.ability.cooldown ?? 1);
      this.started = true;
      this.attack(this.p, technique.clip);
      this.p.act.technique = technique;
      if (technique.duration) this.p.act.duration = technique.duration;
      this.labelLeft = this.p.act.duration;
      this.label = technique.name;
      return true;
    }
    if (!Object.hasOwn(DURATION, move)) return false;
    if (move === "cast" && this.aura < 28) {
      this.events.hint("Technique needs 28 Aura");
      return false;
    }
    if (move === "signature" && this.sync < 100) {
      this.events.hint("Build Soul charge with hits and guards");
      return false;
    }
    if (move === "step" && this.stepLock > 0) return false;
    if (move === "cast") this.aura -= 28;
    if (move === "signature") {
      this.sync = 0;
      signatureSound(this.p.id);
    }
    if (move === "step") this.stepLock = 1.4 * speedRecovery(monari[this.p.id].stats.speed);
    this.started = true;
    this.attack(this.p, move);
    if (move === "guard") tone(210, 295, 0.16, "triangle");
    return true;
  }
  attack(actor, move) {
    const duration =
      DURATION[move] *
      (actor === this.p && move === "strike" ? monari[actor.id].recovery : 1);
    actor.act = { move, t: 0, duration, hit: false };
    if (INDEX[move] !== undefined) {
      this.label = monari[actor.id].moves[INDEX[move]];
      this.labelLeft = duration;
    }
  }
  damage(actor, target, move) {
    const mine = actor === this.p,
      blocked = target.act?.move === "guard",
      dodged = target.act?.move === "step";
    if (dodged) {
      this.pop.push({
        x: target.x,
        text: "EVADED",
        life: 0.72,
        color: "#bcf1ff",
      });
      shiftSync(target, 5);
      shiftSync(actor, -5);
      target.contribution++;
      if (!mine) this.sync = clamp(this.sync + 12, 0, 100);
      return;
    }
    const counter = mine && this.tellLeft > 0 && ["heavy", "cast", "signature"].includes(move);
    const odds = combatOdds(actor, target, actor.act?.technique?.accuracy ?? (move === "strike" ? .96 : .92));
    // A visible dodge always wins. Guard, earned counters and a full Soul Burst
    // never fail a hidden accuracy roll. Two misses guarantee the next contact.
    if (!blocked && !counter && move !== "signature" && actor.misses < 2 && this.random() >= odds.accuracy) {
      actor.misses++;
      actor.contribution++;
      shiftSync(actor, -5);
      this.pop.push({ x: target.x, text: "OUT OF SYNC", life: .9, color: "#d2c6f8" });
      return;
    }
    actor.misses = 0;
    actor.contribution++;
    const critical = !blocked && this.random() < Math.min(.20, odds.critical + (actor.ability.critical ?? 0));
    let value = actor.act?.technique?.power ?? { strike: 11, heavy: 19, cast: 22, signature: 35 }[move];
    value +=
      actor.id === "droplet" && ["heavy", "strike"].includes(move) ? 3 : 0;
    if (!mine) value = Math.round(value * (this.kind === "wild" ? 0.72 : 0.92));
    const special = actor.act?.technique?.category === "Special" || (!actor.act?.technique && ["cast", "signature"].includes(move));
    const attackStat = monari[actor.id].stats[special ? "specialAttack" : "attack"];
    const defenseStat = monari[target.id].stats[special ? "specialDefense" : "defense"];
    value = Math.max(1, Math.round(value * damageScale(actor, target, attackStat, defenseStat) * (critical ? 1.4 : 1)));
    shiftSync(actor, blocked ? 1 : 4);
    if (!blocked) shiftSync(target, critical ? -9 : move === "heavy" || move === "signature" ? -5 : -2);
    if (counter) {
      value += 5;
      this.tellLeft = 0;
      this.tell = "";
      this.ai = 2.2;
    }
    if (blocked) {
      target.contribution++;
      shiftSync(target, 5);
      value = Math.max(
        1,
        Math.round(value * (target.id === "sproutodon" ? 0.1 : 0.2) * (target.ability.guardDamage ?? 1)),
      );
      if (!mine) {
        this.sync = Math.min(100, this.sync + 28);
        this.aura = Math.min(100, this.aura + 12);
      }
    }
    target.hp = Math.max(0, target.hp - value);
    target.hurt = blocked ? 0 : 0.25;
    target.flash = 0.12;
    this.pop.push({
      x: target.x,
      text: (blocked ? "GUARD  " : counter ? "BREAK  " : critical ? "CRITICAL  " : "") + "−" + value,
      life: 0.76,
      color: blocked ? "#bff3cd" : mine ? "#ffe6a5" : "#ffa29d",
    });
    this.shake = move === "signature" ? 8 : move === "strike" ? 2.5 : 4.6;
    this.stop = move === "signature" ? 0.09 : 0.044;
    if (mine) {
      this.sync = Math.min(
        100,
        this.sync + (move === "signature" ? 0 : move === "strike" ? 19 : 24),
      );
    }
    tone(blocked ? 270 : 150, blocked ? 170 : 48, 0.21, "triangle", 0.13);
    if (target.hp === 0) {
      this.over = mine ? "win" : "lose";
      this.endDelay = 0.84;
      this.tell = "";
      this.tellLeft = 0;
    }
  }
  update(dt) {
    if (this.stop > 0) {
      this.stop -= dt;
      return;
    }
    this.clock += dt;
    this.shake = Math.max(0, this.shake - dt * 16);
    this.labelLeft -= dt;
    this.pop.forEach((x) => (x.life -= dt));
    this.pop = this.pop.filter((x) => x.life > 0);
    if (this.over) {
      this.endDelay -= dt;
      if (this.endDelay <= 0 && !this.reported) {
        this.reported = true;
        this.events.finish(this.over);
      }
    }
    if (this.charging) this.charge = Math.min(1.3, this.charge + dt);
    this.swapLock = Math.max(0, this.swapLock - dt);
    this.stepLock = Math.max(0, this.stepLock - dt);
    this.aura = Math.min(100, this.aura + dt * 4);
    for (const f of [this.p, ...this.bench])
      f.cooldowns = f.cooldowns.map(left => Math.max(0, left - dt));
    for (const [a, b] of [
      [this.p, this.e],
      [this.e, this.p],
    ]) {
      if (this.started && !this.over && a.rhythm < startingSync(a.bondLevel))
        a.rhythm = Math.min(startingSync(a.bondLevel), a.rhythm + dt * (.3 + a.bondLevel * .12) * (a.ability.syncRecovery ?? 1));
      a.hurt = Math.max(0, a.hurt - dt);
      a.flash = Math.max(0, a.flash - dt);
      a.lock = Math.max(0, a.lock - dt);
      if (!a.act) continue;
      const act = a.act;
      act.t += dt;
      if (
        a === this.p &&
        act.move === "guard" &&
        this.guardHeld &&
        this.aura > 4
      ) {
        this.aura = Math.max(0, this.aura - dt * 14);
        act.t = Math.min(act.t, act.duration * 0.75);
      }
      const t = act.t / act.duration;
      if (
        !act.hit &&
        INDEX[act.move] !== undefined &&
        t >= IMPACT_TIME[act.move] &&
        !this.over
      ) {
        act.hit = true;
        this.damage(a, b, act.move);
      }
      if (t >= 1) {
        a.act = null;
        a.lock = 0.07;
      }
    }
    if (!this.started || this.over) return;
    if (this.tellLeft > 0) {
      this.tellLeft -= dt;
      if (this.tellLeft <= 0) {
        this.attack(this.e, this.tell);
        this.tell = "";
        this.ai = this.kind === "wild" ? 2.8 : 1.92;
      }
    } else if (!this.e.act) {
      this.ai -= dt;
      if (this.ai <= 0) {
        this.beat++;
        this.tell =
          this.beat % 3 === 0
            ? "cast"
            : this.beat % 2 === 0
              ? "heavy"
              : "strike";
        this.tellLeft = this.kind === "wild" ? 1.15 : 0.9;
        tone(390, 320, 0.1, "triangle");
      }
    }
  }
  draw(ctx, w, h, arenaHeight = h) {
    drawBackdrop(ctx, w, h, this.clock, "battle");
    const horizon = arenaHeight * (w < h ? 0.86 : 0.90),
      size = Math.min(w * (w < h ? 0.53 : 0.4), arenaHeight * 0.74, h * (w < h ? 0.74 : 0.54), 580);
    const x1 = w * this.p.x,
      x2 = w * this.e.x;
    ctx.save();
    if (this.shake > 0)
      ctx.translate(
        Math.sin(this.clock * 142) * this.shake,
        Math.cos(this.clock * 106) * this.shake * 0.44,
      );
    // Bonders stand behind the battle line. The combatants always share one scale.
    if (w / h > 1.13 && this.bonder) {
      const coachH = Math.min(size * 0.82, h * 0.54);
      const behind = horizon - coachH * 0.23;
      for (const [id, px] of [
        [this.bonder, 0.088],
        [this.kind === "wild" || this.kind === "echo" ? null : "renzo", 0.912],
      ]) {
        if (!id) continue;
        const img = person(id);
        if (!img) continue;
        ctx.fillStyle = "rgba(38,32,61,.22)";
        ctx.beginPath();
        ctx.ellipse(
          w * px,
          behind,
          coachH * 0.13,
          coachH * 0.024,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
        drawCel(ctx, img, BONDER_FRAME, w * px, behind, coachH);
      }
    }
    for (const [actor, enemy, dir] of [
      [this.p, this.e, 1],
      [this.e, this.p, -1],
    ]) {
      let x = actor.x * w,
        y = horizon,
        clip = "idle",
        f = Math.floor(this.clock * 6) % 8;
      const a = actor.act,
        t = a ? clamp(a.t / a.duration, 0, 1) : 0,
        dist = (enemy.x - actor.x) * w;
      if (a) {
        clip = a.move === "step" ? "guard" : a.move;
        f = Math.min(7, Math.floor(t * 8));
        if (["strike", "heavy", "signature"].includes(a.move)) {
          const target = IMPACT_TIME[a.move],
            palms = actor.id === "flarepaw" && palmContacts(a.move, a.technique).length > 1,
            rush = meleeTravel(t, target, palms);
          if (palms) { clip = "strike"; f = palmFrame(t, palmContacts(a.move, a.technique)); }
          const reach = Math.max(0, Math.abs(dist) - size * 0.63);
          x +=
            Math.sign(dist) *
            reach *
            rush *
            (a.move === "signature" && !palms ? 0.65 : 1);
          y -= arc(t) * (palms ? size * 0.015 : a.move === "heavy" ? size * 0.12 : size * 0.04);
        }
        if (actor.id === "flarepaw" && a.move === "cast" && t >= .3 && t < .78) f = 4;
        if (a.move === "step") {
          x -= dir * size * 0.36 * arc(t);
          y -= arc(t) * size * 0.13;
        }
      } else if (actor === this.p && this.charging) {
        clip = "heavy";
        f = Math.min(2, Math.floor(this.charge * 6));
      }
      if (actor.hurt > 0 && !a) {
        clip = "hurt";
        f = Math.min(7, Math.floor((0.25 - actor.hurt) * 30));
        x -= dir * size * 0.07;
      }
      const img = creature(actor.id, clip, f) || creature(actor.id, "idle", 0);
      ctx.save();
      ctx.translate(x, horizon + size * 0.009);
      ctx.scale(size * 0.28, size * 0.045);
      const shade = ctx.createRadialGradient(0, 0, 0.05, 0, 0, 1);
      shade.addColorStop(0, "rgba(31,21,54,.52)");
      shade.addColorStop(0.55, "rgba(39,31,56,.28)");
      shade.addColorStop(1, "rgba(38,23,52,0)");
      ctx.fillStyle = shade;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
      if (img) {
        ctx.save();
        ctx.globalAlpha = actor.hp === 0 ? 0.48 : 1;
        drawCel(ctx, img, MONARI_FRAME, x, y, size, dir);
        ctx.restore();
      }
      if (this.charging && actor === this.p) {
        ctx.strokeStyle = this.charge > 0.43 ? "#ffe59a" : "#cfe8ef";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(
          x,
          y - size * 0.45,
          size * 0.46,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * clamp(this.charge / 0.43, 0, 1),
        );
        ctx.stroke();
      }
    }
    for (const [actor, fromX, toX, dir] of [
      [this.p, x1, x2, 1],
      [this.e, x2, x1, -1],
    ]) {
      const a = actor.act;
      if (a && a.move !== "step")
        drawMoveFX(ctx, {
          id: actor.id,
          move: a.move,
          technique: a.technique,
          t: clamp(a.t / a.duration, 0, 1),
          fromX,
          toX,
          groundY: horizon,
          size,
          dir,
          time: this.clock,
        });
    }
    for (const item of this.pop) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, item.life * 4);
      ctx.textAlign = "center";
      ctx.font = "900 " + Math.max(17, size * 0.14) + "px system-ui";
      ctx.lineWidth = 4;
      const y = horizon - size * 0.87 - (0.76 - item.life) * 38;
      ctx.strokeStyle = "#152127";
      ctx.strokeText(item.text, item.x * w, y);
      ctx.fillStyle = item.color;
      ctx.fillText(item.text, item.x * w, y);
      ctx.restore();
    }
    ctx.restore();
  }
}
