import {
  WORLD,
  LANDMARKS,
  canWalk,
  drawWorld,
  drawWorldFront,
} from "./world-art.js";
import { objectives, monari } from "./data.js";
import { person, creature } from "./media.js";

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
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
  ctx.fillStyle = "#142a2b67";
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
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
  update(dt, dx, dy) {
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
        dt = Math.min(dt, dist / 74);
      }
    } else if (this.pending) {
      const name = this.pending;
      this.pending = null;
      if (distance(this.pos, LANDMARKS[name]) < 42) this.events.interact(name);
    }
    const old = { ...this.pos },
      amount = Math.hypot(dx, dy) || 1,
      delta = dt * 74;
    const x = this.pos.x + (dx / amount) * delta,
      y = this.pos.y + (dy / amount) * delta;
    if (canWalk(x, this.pos.y)) this.pos.x = x;
    if (canWalk(this.pos.x, y)) this.pos.y = y;
    const traveled = distance(this.pos, old);
    this.moving = traveled > 0.01;
    if (this.moving) {
      this.stride += traveled / 4.9;
      this.dir =
        Math.abs(dx) > Math.abs(dy)
          ? dx > 0
            ? "right"
            : "left"
          : dy > 0
            ? "down"
            : "up";
      const gap = distance(this.pos, this.buddy);
      if (gap > 19) {
        const k = Math.min(1, (gap - 19) / gap);
        this.buddy.x += (this.pos.x - this.buddy.x) * k;
        this.buddy.y += (this.pos.y - this.buddy.y) * k;
      }
      this.save.x = Math.round(this.pos.x);
      this.save.y = Math.round(this.pos.y);
      this.footTime += dt;
      if (this.footTime > 0.9) {
        this.footTime = 0;
        this.events.save();
      }
    }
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
    ctx.imageSmoothingEnabled = false;
    drawWorld(ctx, x, y, vw, vh, this.time);
    const chars = [
      { id: this.avatar, ...this.pos, player: true },
      { id: "warren_ellis", ...LANDMARKS.camp },
      { id: "renzo", ...LANDMARKS.arena },
    ];
    if (!this.save.starter) {
      chars.push(
        { id: "flarepaw", x: 119, y: 330, mon: true },
        { id: "droplet", x: 152, y: 327, mon: true },
        { id: "sproutodon", x: 164, y: 337, mon: true },
      );
    }
    if (this.save.active)
      chars.push({ id: this.save.active, ...this.buddy, mon: true });
    if (this.save.stage === 1)
      chars.push({
        id: this.events.wild(),
        ...LANDMARKS.shrine,
        mon: true,
        wild: true,
      });
    chars.sort((a, b) => a.y - b.y);
    for (const c of chars) {
      const sx = Math.round(c.x - x),
        sy = Math.round(c.y - y);
      if (c.mon) {
        const img =
          creature(c.id, "idle", Math.floor(this.time * 6) % 8) ||
          creature(c.id);
        const sz = c.wild ? 31 : 25;
        shadow(ctx, sx, sy, 7);
        if (img) {
          ctx.save();
          ctx.translate(sx, sy);
          if ((this.dir === "left" && !c.wild) || c.wild) ctx.scale(-1, 1);
          ctx.drawImage(img, -sz / 2, -sz * 0.86, sz, sz);
          ctx.restore();
        }
      } else {
        const dir = c.player ? this.dir : "down",
          frame =
            c.player && this.moving ? 1 + (Math.floor(this.stride) % 8) : 0;
        const img =
          person(c.id, dir, frame) || person(c.id, dir, 0) || person(c.id);
        shadow(ctx, sx, sy, 6);
        if (img) ctx.drawImage(img, sx - 12, sy - 25.5, 24, 28);
      }
    }
    drawWorldFront(ctx, x, y, vw, vh, this.time, this.pos.y);
    const dest = LANDMARKS[this.target()];
    diamond(
      ctx,
      dest.x - x,
      dest.y - y - 34 + Math.sin(this.time * 3) * 2,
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
