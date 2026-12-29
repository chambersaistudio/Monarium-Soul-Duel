import {region,regionId,inHabitat} from "./regions.js";
import {fieldObjective} from "./campaign.js";
import {
  WORLD,
  LANDMARKS,
  canWalk,
  drawWorld,
  drawWorldFront,
} from "./world-art.js";
import { objectives } from "./data.js";
import { poseOnly } from "./frame-cache.js";
import { BATTLE_SIZE_GUIDE } from "./battle-scale.js";
import { anchorStage, stageSkin } from "./stages.js";
import { person, personStill, creature } from "./media.js";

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
// A partner walks in the stage it is anchored in.
export const partnerSkin = (save, id) => stageSkin(id, anchorStage(id, save.partners?.[id]?.level || 1, save.anchors?.[id]));
const followerScale = (skin, id) => 310 / BATTLE_SIZE_GUIDE[skin].sourceHeight * (skin === id ? 1 : Math.min(1.5, BATTLE_SIZE_GUIDE[skin].feet / BATTLE_SIZE_GUIDE[id].feet));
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
export function trail(from, to, map="town") {
  const walkable=(x,y)=>canWalk(x,y,map);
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
        !walkable(x, y)
      )
        continue;
      if (dx && dy && (!walkable(x, p.y) || !walkable(p.x, y))) continue;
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
    this.map=regionId(save.map);this.region=region(this.map);this.landmarks=save.campaignRevision?this.region.landmarks:LANDMARKS;
    this.walkable=(x,y)=>canWalk(x,y,this.map);
    this.encounterDistance=0;this.encounterThreshold=150+Math.random()*100;this.encounterPending=false;this.encounterGrace=5;
    this.pos = this.walkable(save.x, save.y)
      ? { x: save.x, y: save.y }
      : { ...this.region.spawn };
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
    return this.save.campaignRevision?fieldObjective(this.save)[2]:objectives[this.save.stage][2];
  }
  goto(name) {
    const pos = this.landmarks[name];
    if(!pos)return;
    this.route = trail(this.pos, pos,this.map);
    this.pending = name;
    if (distance(this.pos, pos) < 28) {
      this.route = [];
      this.pending = null;
      this.events.interact(name);
    }
  }
  cancelRoute() {
    this.route = [];
    this.pending = null;
  }
  update(dt, dx, dy, running = false) {
    this.encounterGrace=Math.max(0,this.encounterGrace-dt);
    this.gait = running ? "run" : "walk";
    const speed = running ? 128 : 74;
    this.time += dt;
    if (dx || dy) {
      this.cancelRoute();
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
      if (distance(this.pos, this.landmarks[name]) < 42) this.events.interact(name);
    }
    const old = { ...this.pos },
      amount = Math.hypot(dx, dy) || 1,
      delta = dt * speed;
    const x = this.pos.x + (dx / amount) * delta,
      y = this.pos.y + (dy / amount) * delta;
    if (this.walkable(x, this.pos.y)) this.pos.x = x;
    if (this.walkable(this.pos.x, y)) this.pos.y = y;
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
    const places=this.save.campaignRevision?Object.keys(this.landmarks):["camp","shrine","arena",...(this.save.stage>=3?["erix"]:[])];
    this.near=places.filter(k=>distance(this.pos,this.landmarks[k])<34).sort((a,b)=>distance(this.pos,this.landmarks[a])-distance(this.pos,this.landmarks[b]))[0]||"";
    if(this.save.campaignRevision&&this.save.renzoDone&&traveled>0&&this.encounterGrace===0&&inHabitat(this.map,this.pos.x,this.pos.y)&&!this.encounterPending){
      this.encounterDistance+=traveled;
      if(this.encounterDistance>=this.encounterThreshold){this.encounterDistance=0;this.encounterPending=true;this.events.encounter?.();}
    }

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
    drawWorld(ctx, x, y, vw, vh, this.time,this.map);
    const chars = [{id:this.avatar,...this.pos,player:true},
      ...(this.save.campaignRevision?this.region.npcs.filter(([id])=>id!=="obelisk_grunt"||this.map!=="forest"||!this.save.rescued).map(([id,spot])=>({id,...this.landmarks[spot]})):[{id:"warren_ellis",...LANDMARKS.camp},{id:"renzo",...LANDMARKS.arena},...(this.save.stage>=3?[{id:"erix",...LANDMARKS.erix}]:[])])];
    if(this.save.campaignRevision&&this.map!=="town"){
      for(const [name,pos]of Object.entries(this.landmarks)){
        if(!["town","forest","coast","meadow","ridge","fen","rest","scout"].includes(name))continue;
        diamond(ctx,pos.x-x,pos.y-y-15,1,name==="rest"?"#a9f4dc":name==="scout"?"#bdde7c":"#e9dbaa");
      }
    }
    if (!this.save.starter && this.map==="town") {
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
        skin: partnerSkin(this.save, this.save.active),
        ...this.buddy,
        mon: true,
        follower: true,
      });
    if (!this.save.campaignRevision && this.save.stage === 1)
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
        const skin = c.skin || c.id;
        const img = creature(skin, clip, frame) || creature(skin) || creature(c.id);
        // Pose-only bodies fill more of their canvas, and a grown partner stands taller.
        const still = poseOnly(skin), height = (c.wild ? 37 : 32) * (still ? followerScale(skin, c.id) : 1);
        const lift = still ? (walking ? Math.abs(Math.sin(this.buddyStride * .8)) * 2.4 : Math.sin(this.time * 2.6) * .5 + .5) : 0;
        shadow(ctx, sx, sy, height * 0.23);
        drawCel(
          ctx,
          img,
          MONARI_FRAME,
          sx,
          sy - lift,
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
        const img = c.player ? person(c.id, dir, frame, gait) || person(c.id, dir, 0) : personStill(c.id);
        const height = c.id === "warren_ellis" ? 52 : 49;
        shadow(ctx, sx, sy, height * 0.16);
        drawCel(ctx, img, BONDER_FRAME, sx, sy, height, c.id === "amari" && dir === "left" ? -1 : 1);
      }
    }
    drawWorldFront(ctx, x, y, vw, vh, this.time, this.pos.y,this.map);
    const dest = this.landmarks[this.target()]||this.region.spawn;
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
