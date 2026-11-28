import {
  WORLD,
  LANDMARKS,
  canWalk,
  drawWorld,
  drawWorldFront,
} from "./world-art.js";
import { objectives } from "./data.js";
import { person, creature } from "./media.js";

import { drawCel, MONARI_FRAME, BONDER_FRAME, bonderWalkSequence, bonderWalkDistance } from "./cel-format.mjs";

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// The painted region moved the town and shrine. Preserve the nearest landmark
// when loading a save made on the original map.
const oldLandmarks = [
  ["spawn", 146, 352],
  ["camp", 135, 322],
  ["crossing", 363, 316],
  ["shrine", 534, 172],
  ["arena", 641, 338],
];
export function savedPosition(save) {
  if (!Number.isFinite(save.x) || !Number.isFinite(save.y))
    return LANDMARKS.spawn;
  if (save.worldRevision === 2)
    return canWalk(save.x, save.y) ? { x: save.x, y: save.y } : LANDMARKS.spawn;
  let nearest = "spawn",
    best = Infinity;
  for (const [name, x, y] of oldLandmarks) {
    const gap = Math.hypot(save.x - x, save.y - y);
    if (gap < best) {
      best = gap;
      nearest = name;
    }
  }
  if (nearest === "camp" || nearest === "spawn") return LANDMARKS.spawn;
  const p = LANDMARKS[nearest],
    x = p.x - 9,
    y = p.y + 7;
  return canWalk(x, y) ? { x, y } : p;
}
const step = 4;
const dirs = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];
// Touch targets can lie behind scenery. Find the closest reachable path cell.
export function trail(from, to) {
  const cols = Math.ceil(WORLD.width / step),
    rows = Math.ceil(WORLD.height / step);
  const coord = (i) => ({
    x: (i % cols) * step + step / 2,
    y: Math.floor(i / cols) * step + step / 2,
  });
  const index = (x, y) => Math.floor(y / step) * cols + Math.floor(x / step);
  const start = index(from.x, from.y),
    queue = [start],
    seen = new Map([[start, -1]]);
  let best = start,
    bestDist = distance(from, to);
  for (let n = 0; n < queue.length; n++) {
    const i = queue[n],
      p = coord(i),
      dist = distance(p, to);
    if (dist < bestDist) {
      bestDist = dist;
      best = i;
    }
    if (dist < step * 0.74) break;
    for (const [dx, dy] of dirs) {
      const x = p.x + dx * step,
        y = p.y + dy * step,
        k = index(x, y);
      if (
        x < 0 ||
        y < 0 ||
        x >= WORLD.width ||
        y >= WORLD.height ||
        seen.has(k) ||
        !canWalk(x, y)
      )
        continue;
      if (dx && dy && (!canWalk(x, p.y) || !canWalk(p.x, y))) continue;
      seen.set(k, i);
      queue.push(k);
    }
  }
  const path = [];
  for (let i = best; i !== start && i !== -1; i = seen.get(i))
    path.push(coord(i));
  path.push(coord(start));
  return path.reverse();
}
function shadow(ctx, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(r, r * 0.3);
  const shade = ctx.createRadialGradient(0, 0, 0.12, 0, 0, 1);
  shade.addColorStop(0, "rgba(30,17,48,.48)");
  shade.addColorStop(0.48, "rgba(38,27,47,.30)");
  shade.addColorStop(1, "rgba(41,29,49,0)");
  ctx.fillStyle = shade;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}
function diamond(ctx, x, y, scale, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#14282a";
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.lineTo(5, 0);
  ctx.lineTo(0, 6);
  ctx.lineTo(-5, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.fillRect(-1, -2, 2, 4);
  ctx.restore();
}
export class Field {
  constructor(save, events) {
    this.save = save;
    this.events = events;
    this.avatar = save.avatar;
    this.pos = canWalk(save.x, save.y)
      ? { x: save.x, y: save.y }
      : { ...LANDMARKS.spawn };
    this.buddy = { x: this.pos.x - 13, y: this.pos.y + 4 };
    this.buddyDir = "right";
    this.buddyStride = 0;
    this.walked = 0;
    this.pathBehind = [
      { ...this.buddy, s: -22 },
      { ...this.pos, s: 0 },
    ];
    this.lastStep = -1;
    this.lastBuddyStep = -1;
    this.dir = "down";
    this.time = 0;
    this.stride = 0;
    this.moving = false;
    this.route = [];
    this.pending = null;
    this.camera = { x: 0, y: 0, scale: 1 };
    this.near = "";
    this.footTime = 0;
  }
  target() {
    return objectives[this.save.stage][2];
  }
  goto(name) {
    const pos = LANDMARKS[name];
    this.route = trail(this.pos, pos);
    this.pending = name;
    if (distance(this.pos, pos) < 28) {
      this.route = [];
      this.pending = null;
      this.events.interact(name);
    }
  }
  tap(x, y) {
    const { x: cx, y: cy, scale } = this.camera,
      target = { x: cx + x / scale, y: cy + y / scale };
    for (const id of ["camp", "shrine", "arena"]) {
      if (distance(target, LANDMARKS[id]) < 32) {
        this.goto(id);
        return;
      }
    }
    this.route = trail(this.pos, target);
    this.pending = null;
  }
  update(dt, dx, dy, running = false) {
    this.gait = running ? "run" : "walk";
    const speed = running ? 128 : 74;
    this.time += dt;
    if (dx || dy) {
      this.route = [];
      this.pending = null;
    } else if (this.route.length) {
      const dest = this.route[0],
        dist = distance(this.pos, dest);
      if (dist < 0.05) {
        this.pos = { ...dest };
        this.route.shift();
      } else {
        dx = (dest.x - this.pos.x) / dist;
        dy = (dest.y - this.pos.y) / dist;
        dt = Math.min(dt, dist / speed);
      }
    } else if (this.pending) {
      const name = this.pending;
      this.pending = null;
      if (distance(this.pos, LANDMARKS[name]) < 42) this.events.interact(name);
    }
    const old = { ...this.pos },
      amount = Math.hypot(dx, dy) || 1,
      delta = dt * speed;
    const x = this.pos.x + (dx / amount) * delta,
      y = this.pos.y + (dy / amount) * delta;
    if (canWalk(x, this.pos.y)) this.pos.x = x;
    if (canWalk(this.pos.x, y)) this.pos.y = y;
    const traveled = distance(this.pos, old);
    if (traveled > 0.01) {
      this.lastStep = this.time;

      this.dir =
        Math.abs(dx) > Math.abs(dy)
          ? dx > 0
            ? "right"
            : "left"
          : dy > 0
            ? "down"
            : "up";
      this.stride += traveled / bonderWalkDistance(this.avatar, this.dir, this.gait);
      this.walked += traveled;
      this.pathBehind.push({ ...this.pos, s: this.walked });
      const follow = this.walked - 22;
      while (this.pathBehind.length > 2 && this.pathBehind[1].s <= follow)
        this.pathBehind.shift();
      const [a, b] = this.pathBehind;
      const mix = clamp((follow - a.s) / (b.s - a.s), 0, 1);
      const next = { x: a.x + (b.x - a.x) * mix, y: a.y + (b.y - a.y) * mix };
      const bx = next.x - this.buddy.x,
        by = next.y - this.buddy.y,
        travel = Math.hypot(bx, by);
      if (travel > 0.01) {
        this.buddyDir =
          Math.abs(bx) > Math.abs(by)
            ? bx > 0
              ? "right"
              : "left"
            : by > 0
              ? "down"
              : "up";
        this.buddyStride += travel / 3.8;
        this.lastBuddyStep = this.time;
      }
      this.buddy = next;
      this.save.x = Math.round(this.pos.x);
      this.save.y = Math.round(this.pos.y);
      this.footTime += dt;
      if (this.footTime > 0.9) {
        this.footTime = 0;
        this.events.save();
      }
    }
    this.moving = this.time - this.lastStep < 0.08;
    this.near =
      ["camp", "shrine", "arena"].find(
        (k) => distance(this.pos, LANDMARKS[k]) < 42,
      ) || "";
  }
  draw(ctx, w, h) {
    const scale = clamp(
      w < h ? Math.max(w / 194, h / WORLD.height) : Math.min(w / 285, h / 205),
      1.25,
      3.12,
    );
    const vw = w / scale,
      vh = h / scale;
    const x =
        vw >= WORLD.width
          ? (WORLD.width - vw) / 2
          : clamp(this.pos.x - vw * 0.5, 0, WORLD.width - vw),
      y =
        vh >= WORLD.height
          ? (WORLD.height - vh) / 2
          : clamp(this.pos.y - vh * 0.5, 0, WORLD.height - vh);
    this.camera = { x, y, scale };
    ctx.save();
    ctx.scale(scale, scale);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    drawWorld(ctx, x, y, vw, vh, this.time);
    const chars = [
      { id: this.avatar, ...this.pos, player: true },
      { id: "warren_ellis", ...LANDMARKS.camp },
      { id: "renzo", ...LANDMARKS.arena },
    ];
    if (!this.save.starter) {
      chars.push(
        {
          id: "flarepaw",
          x: LANDMARKS.camp.x - 19,
          y: LANDMARKS.camp.y + 15,
          mon: true,
        },
        {
          id: "droplet",
          x: LANDMARKS.camp.x + 5,
          y: LANDMARKS.camp.y + 19,
          mon: true,
        },
        {
          id: "sproutodon",
          x: LANDMARKS.camp.x + 27,
          y: LANDMARKS.camp.y + 11,
          mon: true,
        },
      );
    }
    if (this.save.active)
      chars.push({
        id: this.save.active,
        ...this.buddy,
        mon: true,
        follower: true,
      });
    if (this.save.stage === 1)
      chars.push({
        id: this.events.wild(),
        ...LANDMARKS.shrine,
        mon: true,
        wild: true,
      });
    chars.sort((a, b) => a.y - b.y);
    for (const c of chars) {
      const sx = c.x - x,
        sy = c.y - y;
      if (c.mon) {
        const direction = c.follower ? this.buddyDir : "right";
        const walking = c.follower && this.time - this.lastBuddyStep < 0.09;
        const vertical = direction === "up" || direction === "down";
        const clip =
          c.follower && (walking || vertical)
            ? vertical
              ? "walk-" + direction
              : "walk"
            : "idle";
        const frame = walking
          ? Math.floor(this.buddyStride) % 8
          : clip === "idle"
            ? Math.floor(this.time * 6) % 8
            : 0;
        const img = creature(c.id, clip, frame) || creature(c.id);
        const height = c.wild ? 37 : 32;
        shadow(ctx, sx, sy, height * 0.23);
        drawCel(
          ctx,
          img,
          MONARI_FRAME,
          sx,
          sy,
          height,
          direction === "left" || c.wild ? -1 : 1,
        );
      } else {
        const dir = c.player ? this.dir : "down";
        const gait = c.player && this.moving ? this.gait : "walk";
        const walk = bonderWalkSequence(c.id, dir, gait);
        const frame = c.player && this.moving
          ? walk[Math.floor(this.stride * walk.length) % walk.length]
          : 0;
        const img = person(c.id, dir, frame, gait) || person(c.id, dir, 0);
        const height = c.id === "warren_ellis" ? 52 : 49;
        shadow(ctx, sx, sy, height * 0.16);
        drawCel(ctx, img, BONDER_FRAME, sx, sy, height, c.id === "amari" && dir === "left" ? -1 : 1);
      }
    }
    drawWorldFront(ctx, x, y, vw, vh, this.time, this.pos.y);
    const dest = LANDMARKS[this.target()];
    diamond(
      ctx,
      dest.x - x,
      dest.y -
        y -
        (this.target() === "shrine" ? 39 : 55) +
        Math.sin(this.time * 3) * 2,
      1.1,
      "#ffe5a3",
    );
    if (this.route.length) {
      const end = this.route.at(-1);
      ctx.strokeStyle = "#e6eab8";
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.ellipse(
        end.x - x,
        end.y - y,
        4 + Math.sin(this.time * 5),
        2,
        0,
        0,
        Math.PI * 2,
      );
      ctx.stroke();
    }
    ctx.restore();
  }
}
