import {region,regionId,inHabitat} from "./regions.js";
import {fieldObjective,maximumHP} from "./campaign.js";
import { LANDMARKS, canWalk } from "./world-art.js";
import { hiddenAt, mapOf, nearestOpen, route } from "./maps/build.js";
import { TONES, drawFind, drawHealRing, drawHealSign, drawHealed, drawLight, drawMap, drawMood, drawProp, footfall, lampsOf, miniMap, portal, warmMap } from "./maps/scene.js";
import { BEATS } from "./story/chapters.js";
import { NEWCOMERS } from "./meet-card.js";
import { BOSSES } from "./story/bosses.js";
import { DOING, GATES, beatOf, castOf, gateOpen, lostTo, PILLAR_POSTS, hasLight, lightSpot, otherHalf, spotOf, stayersOf, storyOf, taskOf, wayTo } from "./story/engine.js";
import { BONDERS } from "./bonders.js";
import { CAST } from "./story/cast.js";
import { SONG, note } from "./story/view.js";
import { objectives } from "./data.js";
import { poseOnly } from "./frame-cache.js";
import { BATTLE_SIZE_GUIDE, fieldHeight } from "./battle-scale.js";
import { anchorStage, stageSkin } from "./stages.js";
import { person, personPose, personStill, stroller, creature, warmCreature } from "./media.js";
import { STROLLERS, WHOLE, WalkOns } from "./story/walk-on.js";
import { COMPANY, Company } from "./story/company.js";
import { BED, SHOWS, asleep, lying, moodsIn, napping, needsOf, showsIn } from "./story/shows.js";
import { drawWalker, hasWalk, strideOf, walkHeight, warmWalk } from "./walkers.js";
import { man, warmRest } from "./story/stagehand.js";
import { findsOn } from "./items.js";
import { Riddle, glimmers } from "./riddle.js";

import { drawCel, MONARI_FRAME, BONDER_FRAME, STROLL_FRAME, bonderWalkSequence, bonderWalkDistance } from "./cel-format.mjs";

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
// Whoever stands closer than this to the player is part of the scene: the camera turns to them.
const SCENE = 320;
// Further apart than this and two people walk to each other before they talk, after an errand.
const MEET = 74;
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// The maps have been laid out anew twice. A save made on an older one resumes at
// the same landmark.
const oldLandmarks = {
  1: [["spawn", 146, 352], ["camp", 135, 322], ["crossing", 363, 316], ["shrine", 534, 172], ["arena", 641, 338]],
  2: [["spawn", 151, 299], ["camp", 178, 274], ["crossing", 369, 288], ["erix", 414, 288], ["shrine", 596, 140], ["arena", 650, 337]],
};
// A partner walks in the stage it is anchored in.
export const partnerSkin = (save, id) => stageSkin(id, anchorStage(id, save.partners?.[id]?.level || 1, save.anchors?.[id]));
export function savedPosition(save) {
  if (!Number.isFinite(save.x) || !Number.isFinite(save.y)) return LANDMARKS.spawn;
  if (save.worldRevision === 3) return canWalk(save.x, save.y) ? { x: save.x, y: save.y } : LANDMARKS.spawn;
  const known = oldLandmarks[save.worldRevision === 2 ? 2 : 1].map(([name, x, y]) => [name, Math.hypot(save.x - x, save.y - y)]).sort((a, b) => a[1] - b[1]);
  return nearestOpen("town", LANDMARKS[known[0][0]].x, LANDMARKS[known[0][0]].y);
}
// Touch targets can lie behind scenery: the way there ends at the closest open ground.
export const trail = (from, to, map = "town", avoid = []) => route(map, from, to, avoid);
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
// Something small in the grass that catches the light.
function shine(ctx, x, y, t) {
  const k = .5 + .5 * Math.sin(t * 3.1), r = 5 + k * 2.4; ctx.save(); ctx.translate(x, y - 5);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 15); g.addColorStop(0, "rgba(255,238,160,.75)"); g.addColorStop(1, "rgba(255,214,90,0)"); ctx.fillStyle = g; ctx.fillRect(-15, -15, 30, 30);
  ctx.rotate(Math.sin(t * .9) * .25); ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, d = i % 2 ? r * .34 : r; ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d); } ctx.closePath(); ctx.fillStyle = "#fff3b0"; ctx.strokeStyle = "#8a5a12"; ctx.lineWidth = .9; ctx.stroke(); ctx.fill(); ctx.restore();
}
const warmNeeds = list => Promise.all([...new Set(list)].map(id => id.startsWith("rest:") ? warmRest(id.slice(5)) : id.startsWith("pose:") ? (personPose(...id.slice(5).split("/")), null) : id.startsWith("who:") ? (personStill(id.slice(4)), null) : hasWalk(id) ? warmWalk(id) : Promise.resolve(warmCreature(id)).catch(() => null)));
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
    const beside = this.room() * .85, open = canWalk(this.pos.x - beside, this.pos.y + 4, this.map);
    this.buddy = { x: this.pos.x - (open ? beside : 13), y: this.pos.y + 4 };
    this.buddyDir = "right";
    this.buddyStride = 0;
    this.walked = 0;
    this.pathBehind = [
      { ...this.buddy, s: -this.room() },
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
    // The camera looks a little ahead of whoever is walking.
    this.ahead = { x: 0, y: 0 };
    this.footTime = 0;
    this.stepped = 0;
    this.exitWait = 1.2;
    this.size = { w: 390, h: 844 };
    this.walkOns = new WalkOns({ map: this.map, view: () => this.view(this.size.w, this.size.h), rest: () => this.restView(), frame: p => this.frame(p), player: () => this.pos, buddy: () => this.walking ? this.buddy : null, people: () => this.people(), meet: (p, from) => this.meet(p, from) });
    this.company = new Company(this.map); this.kept = []; this.feelings = new Map(); this.lens = { x: 0, y: 0, z: 1, k: 0 }; this.jolt = [0, 0];
    this.riddle = new Riddle(this);
    this.tale();
    this.glow = { x: this.pos.x - 12, y: this.pos.y - 40 };
    this.runner = null;
  }
  // The three who wait in front of the field station until one of them is chosen (meet-card.js). The other
  // two stay for a moment and then go in.
  newcomers() {
    if (this.map !== "town" || !this.save.campaignRevision) return []; const camp = this.region.landmarks.camp, list = NEWCOMERS.map(([id, x, y]) => ({ id, spot: "meet:" + id, x: camp.x + x, y: camp.y + y, fade: 1 }));
    if (!this.save.starter) { this.waited = true; return list; } if (!this.waited) return []; this.chosenAt ??= this.time; const fade = Math.max(0, Math.min(1, 1.6 - (this.time - this.chosenAt))); return fade ? list.filter(n => n.id !== this.save.starter).map(n => ({ ...n, fade })) : [];
  }
  // What the story wants on this map right now.
  tale() {
    if (!this.save.starter) this.landmarks = { ...this.region.landmarks, ...Object.fromEntries(this.newcomers().map(n => [n.spot, { x: n.x, y: n.y }])) };
    if (!this.save.campaignRevision || !this.save.story) return null;
    const beat = beatOf(this.save), story = storyOf(this.save);
    this.spot = beat ? spotOf(this.save, this.pos) : null;
    if (this.spot && story.step === DOING && beat.chase && this.runner) this.spot = { x: this.runner.x, y: this.runner.y };
    if (this.stayKey !== story.at) { this.stayKey = story.at; this.stayers = stayersOf(this.save); this.nods = false; }
    this.landmarks = { ...this.region.landmarks, ...(this.save.starter ? {} : Object.fromEntries(this.newcomers().map(n => [n.spot, { x: n.x, y: n.y }]))), ...Object.fromEntries(this.stayers.map(p => [p.spot, { x: p.x, y: p.y }])), ...(this.spot ? { story: this.spot } : {}), ...(story.done ? Object.fromEntries((PILLAR_POSTS[this.map] || []).map(([id, x, y]) => [id, { x, y }])) : {}), ...(story.done && GATES[this.map] ? { gate: { x: GATES[this.map][0], y: GATES[this.map][1] } } : {}) };
    return beat;
  }
  target() {
    if (this.save.campaignRevision && !this.save.starter) return "meet:droplet";
    if (this.save.campaignRevision && this.save.story) { const beat = beatOf(this.save); if (beat) return beat.map === this.map ? "story" : wayTo(this.map, beat.map) || "town"; }
    return this.save.campaignRevision?fieldObjective(this.save)[2]:objectives[this.save.stage][2];
  }
  goto(name) {
    const pos = this.landmarks[name];
    if(!pos)return;
    this.route = trail(this.pos, pos, this.map, this.people().filter(p => p.spot !== name && distance(p, this.pos) > 18));
    this.pending = name;
    if (distance(this.pos, pos) < 30) {
      this.route = [];
      this.pending = null;
      this.events.interact(name);
    }
  }
  cancelRoute() {
    this.route = [];
    this.pending = null;
  }
  // A big partner needs more room behind the player than a small one.
  room() { const id = this.save.active, feet = id ? BATTLE_SIZE_GUIDE[partnerSkin(this.save, id)]?.feet || 2.8 : 2.8; return Math.max(22, 10 + feet * 5); }
  // Only a partner that is awake walks along.
  get walking() { const id = this.save.active; return Boolean(id) && (this.save.health?.[id] ?? 1) > 0; }
  update(dt, dx, dy, running = false) {
    // Following the trail is done at a run.
    if (!dx && !dy && this.route.length) running = true;
    this.encounterGrace=Math.max(0,this.encounterGrace-dt);
    this.gait = running ? "run" : "walk";
    const speed = running ? 116 : 68;
    this.time += dt;
    this.walkOns.update(dt); this.together(dt); this.watch(dt);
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
    if (this.walkable(x, y)) this.pos = { x, y };
    else if (dx || dy) {
      // Round a corner instead of sticking to it: try the way that bends least.
      const heading = Math.atan2(dy, dx);
      for (const turn of [.4, -.4, .8, -.8, 1.2, -1.2]) {
        const px = this.pos.x + Math.cos(heading + turn) * delta * Math.cos(turn), py = this.pos.y + Math.sin(heading + turn) * delta * Math.cos(turn);
        if (this.walkable(px, py)) { this.pos = { x: px, y: py }; break; }
      }
      // Dead against something narrow, a post or a trunk: step to the side that opens first.
      if (this.pos.x === old.x && this.pos.y === old.y) {
        const ux = Math.cos(heading), uy = Math.sin(heading);
        search: for (let d = 3; d <= 21; d += 3) for (const side of [1, -1]) {
          const sx = -uy * side, sy = ux * side; let open = this.walkable(this.pos.x + sx * d + ux * 7, this.pos.y + sy * d + uy * 7);
          for (let q = 2; open && q <= d; q += 2) open = this.walkable(this.pos.x + sx * q, this.pos.y + sy * q);
          if (open) { const px = this.pos.x + sx * delta * .8, py = this.pos.y + sy * delta * .8; if (this.walkable(px, py)) this.pos = { x: px, y: py }; break search; }
        }
      }
    }
    if ((dx || dy) && !this.route.length) this.stepAround();
    const traveled = distance(this.pos, old);
    if (this.pending && this.route.length && this.people().some(p => p.spot === this.pending) && distance(this.pos, this.landmarks[this.pending]) < 24) this.route = [];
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
      this.trail(traveled, running);
      this.save.x = Math.round(this.pos.x);
      this.save.y = Math.round(this.pos.y);
      this.footTime += dt;
      if (this.footTime > 0.9) {
        this.footTime = 0;
        this.events.save();
      }
    }
    this.moving = this.time - this.lastStep < 0.08;
    const lead = this.moving ? (running ? 26 : 16) : 0, ease = Math.min(1, dt * (this.moving ? 2.2 : 1.6));
    this.ahead.x += ((this.dir === "right" ? lead : this.dir === "left" ? -lead : 0) - this.ahead.x) * ease;
    this.ahead.y += ((this.dir === "down" ? lead * .8 : this.dir === "up" ? -lead * .8 : 0) - this.ahead.y) * ease;
    // Walking out along the path is all it takes to travel.
    this.exitWait = Math.max(0, this.exitWait - dt);
    if (this.save.campaignRevision && !this.pending && traveled > 0 && !this.exitWait) for (const [name, way] of Object.entries(this.region.exits || {})) {
      const at = this.landmarks[name], past = way === "up" ? at.y - this.pos.y : way === "down" ? this.pos.y - at.y : way === "left" ? at.x - this.pos.x : this.pos.x - at.x, aside = way === "up" || way === "down" ? Math.abs(this.pos.x - at.x) : Math.abs(this.pos.y - at.y);
      if (past > 4 && aside < 44) { this.exitWait = 2.5; this.events.interact(name); break; }
    }
    this.live(dt, traveled);
    if (!this.encounterPending) this.riddle.update(dt);
    // Something shining is picked up by walking over it. A full bag leaves it there.
    if (this.save.starter && traveled > 0) { const f = this.finds().find(f => distance(this.pos, f) < 15); if (!f) this.passed = ""; else if (this.passed !== f.key) { this.passed = f.key; if (this.events.find?.(f.key)) { this.found = null; note(784, .12, .05, "sine"); } } }
    const places=this.save.campaignRevision?Object.keys(this.landmarks):["camp","shrine","arena",...(this.save.stage>=3?["erix"]:[])];
    const from=k=>Math.min(distance(this.pos,this.landmarks[k]),k==="story"&&this.starring()?distance(this.pos,this.starring()):1e9);this.near=places.filter(k=>from(k)<34&&this.anyone(k)).sort((a,b)=>(b==="story")-(a==="story")||from(a)-from(b))[0]||"";
    if(this.save.campaignRevision&&this.save.renzoDone&&traveled>0&&this.encounterGrace===0&&inHabitat(this.map,this.pos.x,this.pos.y)&&!this.encounterPending){
      this.encounterDistance+=traveled;
      if(this.encounterDistance>=this.encounterThreshold){this.encounterDistance=0;this.encounterPending=true;this.events.encounter?.();}
    }

  }
  // While people talk the world goes on: water runs, and whoever is on their way walks.
  linger(dt) { this.time += dt; this.settle(); this.face(dt); this.walkOns.update(dt); this.together(dt); this.watch(dt); }
  // Whoever was running stands still as soon as a talk, a scene or a menu opens.
  settle() { if (this.aside || this.errand) return; this.moving = false; this.gait = "walk"; this.lastStep = -1; this.lastBuddyStep = Math.min(this.lastBuddyStep, this.time - .1); }
  // Behind a menu: the wind and the people go on, the player waits.
  idle(dt) { this.time += dt; this.settle(); this.walkOns.update(dt); this.together(dt); }
  // In a talk you look at whoever speaks, and in a scene at what is happening: the light, or where the picture looks.
  face(dt) {
    if (this.aside || this.errand) return; this.turned = (this.turned || 0) + dt; if (this.turned < .3) return; const s = this.show; let at = null;
    if (s && s.t >= 0) { const p = (s.def.light || s.def.orbAt)?.(s.t, s.S); at = p ? { x: p[0], y: p[1] + 20 } : s.def.look ? { x: this.lens.x, y: this.lens.y } : null; }
    else if (this.speaker === "light") { const p = this.lightNow(); at = p && { x: p.x, y: p.y + 20 }; }
    else if (this.speaker) at = this.folkNow().find(p => p.id === this.speaker);
    if (!at) return; const dx = at.x - this.pos.x, dy = at.y - this.pos.y; if (Math.hypot(dx, dy) < 7) return;
    const dir = Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * .55 ? dx < 0 ? "left" : "right" : dy < 0 ? "up" : "down"; if (dir !== this.dir) { this.dir = dir; this.turned = 0; }
  }
  // The picture once the camera stops moving: on whoever it was turned to, or on the player.
  restView() { return this.view(this.size.w, this.size.h, this.aim ? { ...this.aim, k: 1 } : { k: 0, z: 1 }); }
  // Turns the camera to somebody who is part of the scene, with the player in the picture too if that
  // fits. False when they are too far away to belong to it.
  frame(p, least = .74) {
    const gap = distance(p, this.pos); if (gap > SCENE) return false; const room = this.view(this.size.w, this.size.h, { k: 0, z: 1 }), tall = room.h > room.w ? .74 : .70;
    const dx = Math.abs(p.x - this.pos.x) + 56, dy = Math.abs(p.y - this.pos.y) + 62, z = Math.min(1, room.w / dx, room.h * tall / dy), both = z >= least, zoom = both ? z : .92;
    // Halfway between the two, or on the speaker. Everything stays above the words.
    const x = both ? (p.x + this.pos.x) / 2 : p.x, y = (both ? (p.y + this.pos.y) / 2 : p.y) - 20 + room.h / zoom * (1 - tall) / 2; this.aim = { x, y, z: zoom }; return true;
  }
  // The two halves are part of every line that is said next to them, so they stay in the picture.
  gather() { const beat = this.save.story && beatOf(this.save); if (!this.aim && beat?.half && beat.map === this.map) this.frame({ x: BED[0], y: BED[1] - 44 }, .58); }
  // Back to the player, when they or their light have something to say and aren't in the picture.
  frameMe() { const v = this.restView(); if (this.aim && !(this.pos.x > v.x + 12 && this.pos.x < v.x + v.w - 12 && this.pos.y - 44 > v.y && this.pos.y < v.y + v.h * (v.h > v.w ? .74 : .70))) this.aim = null; }
  // Everyone on the map as they are at this moment: standing, arriving or leaving.
  folkNow() { return [...this.people().filter(p => !this.walkOns.hidden.has(p.id)).map(p => { const now = this.walkOns.where(p); return now === p ? p : { ...p, x: now.x, y: now.y, going: now }; }), ...this.walkOns.gone.map(g => ({ id: g.id, x: g.x, y: g.y, going: g }))]; }
  together(dt) { if (!this.save.campaignRevision) return; this.company.update(dt, this.folkNow(), this.pos, this.walking ? this.buddy : null, this.alone); }
  // The scenes of the story (shows.js) are played here, between the trees and the people.
  play(id, done) {
    const def = SHOWS[id]; if (!def) { done?.(); return; } const show = { id, def, t: -1, done }; if (!def.atop) this.kept = this.kept.filter(s => s.def.keep === "beat"); this.show = show; if (!this.lens.k) Object.assign(this.lens, { x: this.pos.x, y: this.pos.y - 16, z: 1 });
    const begin = () => { if (this.show !== show || show.t >= 0) return; if (this.makeRoom()) { show.wait = begin; return; } show.wait = null; show.S = this.sceneOf(def); show.t = 0; this.played = this.telling; }; Promise.race([warmNeeds(needsOf(id)), new Promise(r => setTimeout(r, 1800))]).then(begin);
  }
  // The ground just covered, and the partner walking it a little later.
  trail(traveled, running = this.gait === "run") {
    this.walked += traveled;
    this.stepped += traveled;
    if (this.stepped > (running ? 21 : 14)) { this.stepped = 0; footfall(mapOf(this.map), this.pos.x, this.pos.y + 1, running, this.time); }
    this.pathBehind.push({ ...this.pos, s: this.walked });
    const follow = this.walked - this.room();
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
  }
  // After an errand nobody talks across the map (creator, Jan 2): the player and whoever has something
  // to say walk towards each other, and the talk begins where they meet. Both stay out from under trees.
  meet(p, from) {
    if (!this.save.story || storyOf(this.save).step !== DOING || distance(this.pos, from) < MEET) return null;
    const way = [{ ...this.pos }, ...route(this.map, this.pos, from, []).slice(1)], gap = distance(way.at(-1), from); if (gap > 30) return null; if (gap > 1) way.push({ x: from.x, y: from.y });
    const dots = []; for (let i = 1; i < way.length; i++) { const a = way[i - 1], b = way[i], n = Math.max(1, Math.round(distance(a, b) / 4)); for (let k = 0; k < n; k++) dots.push({ x: a.x + (b.x - a.x) * k / n, y: a.y + (b.y - a.y) * k / n, leg: i }); } dots.push({ ...way.at(-1), leg: way.length - 1 });
    const map = mapOf(this.map), open = q => this.walkable(q.x, q.y) && hiddenAt(map, q.x, q.y, 9, 50) < .1, all = dots.length - 1; let best = null;
    for (let i = 0; i <= all; i++) for (const side of [-1, 1]) for (const dy of [0, 8, -8]) { const me = dots[i], them = { x: me.x + 36 * side, y: me.y + dy }; if (!open(me) || !open(them)) continue; const cost = Math.abs(i / all - .55) + (Math.sign(from.x - this.pos.x || 1) === side ? 0 : .12) + Math.abs(dy) * .004; if (!best || cost < best.cost) best = { cost, i, me, them }; }
    if (!best) return null; const mine = [...way.slice(1, best.me.leg), { x: best.me.x, y: best.me.y }], back = [...way.slice(best.me.leg, -1).reverse(), best.them].filter((q, n, list) => n === list.length - 1 || distance(q, best.me) > 40);
    const length = (a, path) => path.reduce((sum, q, n) => sum + distance(n ? path[n - 1] : a, q), 0), a = length(this.pos, mine), b = length(from, back), time = Math.min(2.8, Math.max(a / 104, b / 66, .3));
    this.aim = null; this.errand = { path: mine, speed: Math.max(60, a / time), to: best.me, face: best.them.x < best.me.x ? "left" : "right" }; return { path: back, speed: Math.max(40, b / time), time };
  }
  // Who that scene is about, when they stand somewhere else than we do: the marker is theirs.
  starring() { const beat = this.save.story && beatOf(this.save); return beat?.stand && beat.map === this.map && storyOf(this.save).step === 0 ? this.people().find(p => p.spot === "story" && p.x === beat.cast[0][1] && p.y === beat.cast[0][2]) || null : null; }
  // A scene with a place of its own for the player (`stand` in chapters.js): they walk there first.
  takeStand(own = null) {
    const beat = this.save.story && beatOf(this.save), at = own || beat?.map === this.map && beat.stand; if (!at) return; const to = { x: at[0], y: at[1] }, far = distance(this.pos, to);
    if (far < 2) { this.dir = at[2]; return; } const path = far > SCENE ? [] : [...route(this.map, this.pos, to, []).slice(1).filter(q => distance(q, to) > 6), to];
    this.errand = { path, speed: Math.max(70, far / 1.6), to, face: at[2] }; if (!path.length) this.arrive();
  }
  // One step of that walk, with the partner following like on any other walk.
  march(dt) {
    const w = this.errand; let go = w.speed * dt; while (go > 0 && w.path.length) { const next = w.path[0], gap = distance(this.pos, next), step = Math.min(gap, go); if (gap > .01) { const dx = next.x - this.pos.x, dy = next.y - this.pos.y; this.dir = Math.abs(dx) > Math.abs(dy) * .8 ? dx < 0 ? "left" : "right" : dy < 0 ? "up" : "down"; this.gait = w.speed > 84 ? "run" : "walk"; this.stride += step / bonderWalkDistance(this.avatar, this.dir, this.gait); this.pos = { x: this.pos.x + dx / gap * step, y: this.pos.y + dy / gap * step }; this.trail(step); } go -= step; if (step >= gap - .001) w.path.shift(); }
    this.moving = true; this.lastStep = this.time; if (!w.path.length) this.arrive();
  }
  arrive() { const w = this.errand; if (!w) return; this.errand = null; this.pos = { x: w.to.x, y: w.to.y }; this.dir = w.face; this.moving = false; this.gait = "walk"; this.turned = 0; this.save.x = Math.round(this.pos.x); this.save.y = Math.round(this.pos.y); }
  // Standing on top of what we are about to look at: one step aside first.
  makeRoom() {
    const s = this.touched; if (!s || this.stepped2 === s || Math.abs(this.pos.x - s[0]) > 20 || Math.abs(this.pos.y - s[1]) > 24) return false;
    for (const side of this.pos.x < s[0] ? [-1, 1] : [1, -1]) if (this.walkable(s[0] + side * 27, s[1] + 3)) { this.aside = { x: s[0] + side * 27, y: s[1] + 3 }; this.stepped2 = s; return true; } return false;
  }
  sceneOf() {
    const field = this, crowd = this.folkNow(), folk = new Map(this.folkNow().map(p => [p.id, [p.x, p.y]])), me = [this.pos.x, this.pos.y], spot = this.touched || (this.spot ? [this.spot.x, this.spot.y] : me);
    return { me, avatar: this.avatar, spot, light: [this.glow.x, this.glow.y], partner: this.save.active && hasWalk(partnerSkin(this.save, this.save.active)) ? partnerSkin(this.save, this.save.active) : null, map: this.map, v: { x: 0, y: 0, w: 1, h: 1 }, at: id => { const p = field.folkNow().find(o => o.id === id); return p ? [p.x, p.y] : folk.get(id) || me; }, all: id => crowd.filter(p => p.id === id).map(p => [p.x, p.y]), prop: (c, type, x, y, more) => drawProp(c, type, x, y, field.time, field.map, more), get time() { return field.time; } };
  }
  endShow(quiet = false) { const s = this.show; if (!s) return; this.show = null; if (s.def.keep && s.S) { s.t = Math.max(s.t, s.def.for); this.kept.push(s); } this.pass(s.id); if (!quiet) s.done?.(); }
  // Seen or skipped: whoever leaves in this scene has left.
  pass(id) { const def = SHOWS[id]; if (def?.gate) this.gateLeft = { at: this.telling, open: def.gate(def.for) }; if (def?.brings && this.save.story && this.brought?.at !== this.save.story.at) { const beat = beatOf(this.save); this.brought = { at: this.save.story.at, list: (beat?.late || []).map(([who, x, y]) => ({ id: CAST[who].sprite, spot: "story", x, y })) }; this.folk?.list.push(...this.brought.list); } if (def?.off) this.walkOns.vanish(def.hide.filter(h => h !== "light" && h !== "me" && !h.startsWith("pal:"))); }
  // The talk is over: what it left standing goes, and so does the camera.
  strike() { this.arrive(); this.feelings.clear(); this.show = null; this.talking = false; this.aim = null; this.kept = this.kept.filter(s => s.def.keep === "beat"); }
  watch(dt) {
    for (const s of this.kept) s.t += dt; const key = this.save.story?.at; if (this.keptAt !== key) { this.keptAt = key; this.kept = this.kept.filter(s => s.def.keep !== "beat"); }
    const s = this.show; this.jolt = [0, 0];
    if (this.errand) this.march(dt);
    if (this.aside) { const to = this.aside, gap = distance(this.pos, to), step = Math.min(gap, dt * 74); if (gap > .3) { this.dir = to.x < this.pos.x ? "left" : "right"; this.stride += step / bonderWalkDistance(this.avatar, this.dir, "walk"); this.pos = { x: this.pos.x + (to.x - this.pos.x) / gap * step, y: this.pos.y + (to.y - this.pos.y) / gap * step }; this.gait = "walk"; this.moving = true; } else { this.aside = null; this.moving = false; this.dir = this.touched && this.touched[0] < this.pos.x ? "left" : "right"; s?.wait?.(); } }
    if (s && s.t >= 0) { const before = s.t; s.t += dt; for (const [at, ring] of s.def.cue || []) if (at >= before && at < s.t) ring(); const shake = s.def.shake?.(s.t) || 0; if (shake) this.jolt = [(Math.random() - .5) * shake, (Math.random() - .5) * shake]; const look = s.def.look?.(s.t, s.S); if (look) { const pull = 1 - Math.exp(-dt * 5.5); this.lens.x += (look[0] - this.lens.x) * pull; this.lens.y += (look[1] - this.lens.y) * pull; this.lens.z += (look[2] - this.lens.z) * pull; this.lens.k = Math.min(1, this.lens.k + dt * 2.4); } if (s.t >= s.def.for) this.endShow(); }
    else if (!s && this.aim) { const L = this.lens, pull = 1 - Math.exp(-dt * 6.5); if (!L.k) Object.assign(L, { x: this.pos.x + this.ahead.x, y: this.pos.y - 16 + this.ahead.y, z: 1, k: 1 }); L.k = Math.min(1, L.k + dt * 2.4); for (const key of ["x", "y", "z"]) L[key] += (this.aim[key] - L[key]) * pull; }
    else if (!s && this.lens.k) this.lens.k = Math.max(0, this.lens.k - dt * 1.9);
  }
  // The portal in town, as the scene that is running has it, or as the last one in this talk left it.
  get telling() { const s = this.save.story; return s ? s.at + ":" + s.step : ""; }
  gateNow() { const s = this.show; return s?.t >= 0 && s.def.gate ? s.def.gate(s.t) : this.gateLeft?.at === this.telling ? this.gateLeft.open : gateOpen(this.save); }
  get scenes() { return [...this.kept, ...(this.show?.t >= 0 ? [this.show] : [])]; }
  // Who the scenes are drawing themselves right now.
  // Taren goes back to sleep once nobody is standing next to him, and stays asleep.
  // How somebody stands at this point of the story, when it isn't simply facing us (`poses` in chapters.js).
  // How somebody feels about what they are saying: ['ellis', words, 'think'], or 'plead right'. They stay
  // like that while others talk, until they speak again or the talk is over.
  feel(id, mood) { if (mood) this.feelings.set(id, mood.split(' ').concat('down').slice(0, 2)); else this.feelings.delete(id); }
  poseOf(id) { if (this.feelings.has(id)) return this.feelings.get(id); const boss = BOSSES[id]; if (boss && !this.talking) { const p = this.landmarks[id]; if (p && (!this.save.story?.flags['met_' + id] || distance(this.pos, p) > boss.back)) return ['stand', 'up']; } const beat = this.save.story && beatOf(this.save); return beat?.poses?.[id] && beat.map === this.map ? beat.poses[id][storyOf(this.save).step] : null; }
  napper() {
    // In the story Taren is asleep until the talk has begun with exactly that. Whoever lost to him finds him awake.
    const beat = this.save.story && beatOf(this.save); if (beat?.nap && beat.map === this.map && storyOf(this.save).step === 0 && !lostTo(this.save, beat) && this.played !== this.telling) return { id: beat.nap, x: beat.at[0], y: beat.at[1] };
    const p = this.stayers?.find(p => p.nap); if (!p) return null; this.nods ||= distance(this.pos, p) > 170; return this.nods ? p : null; }
  veiled() { const out = new Set(); if (this.napper()) out.add("taren").add("pal:taren"); for (const s of this.scenes) { for (const id of s.def.hide || []) out.add(id); if (s.def.orbAt) out.add("light"); } return out; }
  // Where the light is to the eye, whoever draws it.
  lightNow() { const s = [...this.scenes].reverse().find(s => s.def.orbAt); if (!s) return this.glowNow(); const [x, y] = s.def.orbAt(s.t, s.S); return { x, y }; }
  // "Follow me": the light flies ahead to the next spot, looks back when nobody comes along, and waits there.
  leading(dt) {
    const beat = this.open && this.save.story && !this.talking && beatOf(this.save), on = beat?.seek?.lead && beat.map === this.map && storyOf(this.save).step === DOING && this.spot; if (!on) { this.guide = null; return null; }
    const g = this.guide ||= { x: this.glow.x, y: this.glow.y + 24 }, dx = this.spot.x - g.x, dy = this.spot.y - g.y, left = Math.hypot(dx, dy), v = this.restView();
    const ahead = distance(this.pos, this.spot) > left, lost = ahead && (Math.abs(g.x - this.pos.x) > v.w * .30 || Math.abs(g.y - this.pos.y) > v.h * .24), step = lost ? 0 : Math.min(left, dt * (this.gait === "run" && this.moving ? 190 : 118)); if (left > .5) { g.x += dx / left * step; g.y += dy / left * step; }
    const beside = clamp(1 - left / 40, 0, 1); return [g.x + 25 * beside, g.y - (24 + 10 * beside) - (lost ? Math.abs(Math.sin(this.time * 6)) * 7 : 0)];
  }
  glowNow() { for (const s of [...this.scenes].reverse()) if (s.def.light) { const p = s.def.light(s.t, s.S); return p ? { x: p[0], y: p[1] } : null; } return this.glow; }
  warmFolk() { const beat = this.save.story && beatOf(this.save); return Promise.all([warmNeeds((this.stayers || []).filter(p => BOSSES[p.id]).flatMap(p => moodsIn([BOSSES[p.id].meets, BOSSES[p.id].beaten]))), warmNeeds(this.save.story && (otherHalf(this.save) || this.save.story.done && this.map === 'moonwell') ? ['luminox', 'rest:luminox'] : []), warmNeeds(beat?.map === this.map ? moodsIn([beat.say, beat.won, beat.done]) : []), warmNeeds(this.save.story && stayersOf(this.save).some(p => p.nap) ? ['mosslet', 'rest:taren'] : []), warmNeeds(beat?.map === this.map ? showsIn([beat.say, beat.won, beat.done, ...(beat.seek?.each || [])]).flatMap(needsOf) : []), ...[...new Set([...this.people().map(p => COMPANY[p.id]), this.save.active ? partnerSkin(this.save, this.save.active) : null].filter(Boolean))].map(warmWalk)]); }
  // The list only changes with a pickup or a duel, so it is made once.
  finds() { return this.found ||= this.save.campaignRevision ? findsOn(this.save, this.map) : []; }
  glowHealed() { this.healed = this.time; [523, 659, 784, 1047].forEach((p, i) => setTimeout(() => note(p, .4, .035, "sine"), i * 90)); }
  // Where this region heals a team: a camp with its tent, or Dr. Ellis at home.
  healAt() {
    if (!this.save.campaignRevision || !this.save.starter) return null; const at = this.landmarks.rest || (this.map === "town" ? this.landmarks.camp : null); if (!at) return null;
    return this.healSpot ||= this.landmarks.rest ? { x: at.x, y: at.y, sign: { x: at.x, y: at.y - 36 } } : { x: at.x, y: at.y + 14, sign: { x: at.x + 25, y: at.y - 46 } };
  }
  // 1 as soon as somebody on the team has lost a fifth of their health.
  get hurt() { return this.save.team.some(id => this.save.health[id] < maximumHP(this.save, id) * .8) ? 1 : 0; }
  // Everyone standing in this region right now.
  people() {
    const key = [this.save.rescued, this.save.story?.at, this.save.story?.step].join();
    if (!this.folk || this.folk.key !== key) { const before = this.folk?.list; this.folk = { key, list: this.save.campaignRevision ? this.region.npcs.filter(([id]) => id !== "obelisk_grunt" || this.map !== "forest" || !this.save.rescued)
      .map(([id, spot]) => ({ id, spot, ...this.landmarks[spot] })).filter(p => !this.absent(p)).concat(this.save.story ? castOf(this.save) : []) : [{ id: "warren_ellis", spot: "camp", ...LANDMARKS.camp }, { id: "renzo", spot: "arena", ...LANDMARKS.arena }, ...(this.save.stage >= 3 ? [{ id: "erix", spot: "erix", ...LANDMARKS.erix }] : [])] };
      if (this.brought?.at === this.save.story?.at) this.folk.list.push(...(this.brought?.list || []));
      if (this.caught && this.caught.key === key) this.folk.list.push(this.caught.who);
      const twice = new Set(); for (const p of this.folk.list) { if (twice.has(p.id)) p.key = p.id + ":" + p.x; twice.add(p.id); }
      if (before) this.walkOns.leave(before, this.folk.list); }
    return this.folk.list;
  }
  // Nobody can be talked to at a spot where nobody is standing. The field station and the emptied camp are places, so they always answer.
  anyone(spot) {
    if (!this.save.campaignRevision || ["camp", "grunt"].includes(spot)) return true;
    const home = this.region.npcs.some(([, at]) => at === spot);
    return !(home || Object.hasOwn(BONDERS, spot)) || this.people().some(p => p.spot === spot);
  }
  // Someone the story has elsewhere, or close by, is not also at their usual place.
  absent(p) { if (!this.save.story) return false; const beat = beatOf(this.save); if (["siege", "station", "lucian", "five"].includes(beat?.id)) return true; return castOf(this.save).some(c => c.id === p.id || distance(c, p) < 16); }
  // The light, whoever is running from you, and the places that start by themselves.
  live(dt, traveled) {
    if (!this.save.campaignRevision || !this.save.story) return;
    if (this.save.rescued !== this.freed) { this.freed = this.save.rescued; for (const o of mapOf(this.map).objects) if (o.type === "cage") o.open = Boolean(this.freed); }
    const beat = this.tale(), story = this.save.story, task = beat && story.step === DOING && beat.map === this.map ? taskOf(beat) : null;
    const wantX = this.pos.x + (this.dir === "left" ? 13 : -13), wantY = this.pos.y - 43 + Math.sin(this.time * 2) * 3, pull = Math.min(1, dt * 4.2);
    const stays = lightSpot(this.save) || this.leading(dt), to = stays ? [stays[0] + Math.cos(this.time * .8) * 4, stays[1] + Math.sin(this.time * 1.7) * 3] : [wantX, wantY], far = Math.hypot(to[0] - this.glow.x, to[1] - this.glow.y) > 260;
    this.glow.x += (to[0] - this.glow.x) * (far ? 1 : pull); this.glow.y += (to[1] - this.glow.y) * (far ? 1 : pull);
    if (task && beat.chase) {
      const path = beat.chase.path, leg = Math.min(story.got.length, path.length - 1), [gx, gy] = path[leg]; this.runner ||= { x: gx, y: gy };
      const away = Math.hypot(gx - this.runner.x, gy - this.runner.y);
      if (away > 2) { const step = Math.min(away, dt * 235); this.runner.x += (gx - this.runner.x) / away * step; this.runner.y += (gy - this.runner.y) / away * step; }
      else if (distance(this.pos, this.runner) < 58) { story.got.push(leg); note(720, .18, .03, "sine"); if (story.got.length >= path.length) { this.caught = { key: this.folk.key, who: { id: beat.chase.who, spot: "story", x: this.runner.x, y: this.runner.y } }; this.folk.list.push(this.caught.who); this.runner = null; this.events.task?.(); return; } }
      this.near = ""; this.landmarks.story = { ...this.runner };
    } else this.runner = null;
    // It sings the tune over and over until the crystals answer. Whoever stops halfway for a while
    // or comes back later, hears it again and starts from the first one.
    this.sing = "";
    if (task && beat.echo && this.answering && story.got.length < beat.echo.order.length && this.time - (this.flashEnd || 0) > 14) this.answering = false;
    if (task && beat.echo && !this.answering) { if (story.got.length) { story.got = []; this.singFrom = this.time; } const k = ((this.time - (this.singFrom || 0)) * 1.7) % (beat.echo.order.length + 2.4), n = Math.floor(k); if (n < beat.echo.order.length) { this.sing = TONES[beat.echo.order[n]]; if (this.sung !== n && distance(this.pos, this.spot || this.pos) < 420) note(SONG[beat.echo.order[n]], .34, .045, "sine"); this.sung = n; } else this.sung = -1; }
    const auto = this.open && beat && beat.map === this.map && !task && story.step === 0 && this.spot?.reach; // 0 after a lost duel (story/engine.js, lostTo)
    if (auto && distance(this.pos, this.spot) < auto && this.time > .5 && !this.waitingStory) { this.waitingStory = true; this.cancelRoute(); this.events.interact("story"); }
  }
  // Nobody is walked through.
  stepAround() {
    for (const p of [...this.people(), ...(this.save.starter ? [] : this.newcomers())]) {
      const gap = distance(this.pos, p);
      if (gap >= 13 || gap < .01) continue;
      const x = p.x + (this.pos.x - p.x) / gap * 13, y = p.y + (this.pos.y - p.y) / gap * 13;
      if (this.walkable(x, y)) this.pos = { x, y };
    }
  }
  // Things the story puts on the map: crystals to touch, lights to wake, machines.
  stagecraft() {
    if (!this.save.campaignRevision || !this.save.story) return []; const beat = beatOf(this.save), spent = this.spent(); if (!beat || beat.map !== this.map) return spent;
    const story = this.save.story, task = story.step === DOING ? taskOf(beat) : null, t = this.time, out = (beat.props || []).map(([type, x, y]) => ({ x, y, paint: (c, a, b) => drawProp(c, type, a, b, t, this.map) }));
    if (task?.spots) task.spots.forEach(([x, y], i) => { if (beat.seek && story.got.includes(i)) return; out.push({ x, y, paint: (c, a, b) => beat.seek?.look === "pylon" ? drawProp(c, "pylon", a, b, t, this.map) : beat.seek?.look === "sleeper" ? asleep(c, beat.seek.who[i], a, b, t, i) : drawFind(c, beat.echo ? "note" : beat.seek.look, a, b, t, i, beat.echo && (this.flash === i && this.time < this.flashEnd || this.sing === TONES[i] || this.answering && story.got.includes(i))) }); });
    if (this.runner) out.push({ x: this.runner.x, y: this.runner.y, paint: (c, a, b) => { c.globalAlpha = .55 + .3 * Math.sin(t * 6); drawCel(c, personStill(beat.chase.who), BONDER_FRAME, a, b, 49, 1); c.globalAlpha = 1; } });
    return out.concat(spent);
  }
  // Crystals whose song has been answered stay where they stand: gray, no light, no sound (creator, Jan 2).
  spent() { const { at, step, done } = this.save.story; return BEATS.flatMap((b, n) => b.echo?.stays && b.map === this.map && (done || at > n || at === n && step > DOING) ? b.echo.spots.map(([x, y], i) => ({ x, y, paint: (c, a, d) => drawFind(c, 'spent', a, d, 0, i) })) : []); }
  view(w, h, L = this.lens) {
    // Close enough to see faces: a person stands about a quarter of the screen tall on a
    // phone held sideways. Large screens see a little further.
    const map = mapOf(this.map), wide = clamp((Math.min(w, h) - 480) / 500, 0, 1), scale = clamp(w < h ? Math.max(w / (146 + wide * 80), h / map.height) : h / (154 + wide * 46), 1.2, 5.6);
    const q = L ? L.k * L.k * (3 - 2 * L.k) : 0, near = scale * (1 + (L ? L.z - 1 : 0) * q), vw = w / near, vh = h / near, along = (at, size, all) => size >= all ? (all - size) / 2 : clamp(at - size * .5, 0, all - size);
    const fx = this.pos.x + this.ahead.x, fy = this.pos.y - 16 + this.ahead.y, [jx, jy] = this.jolt || [0, 0];
    return { x: along(q ? fx + (L.x - fx) * q : fx, vw, map.width) + jx, y: along(q ? fy + (L.y - fy) * q : fy, vh, map.height) + jy, w: vw, h: vh, scale: near };
  }
  // Painting the small map takes a moment, so it happens while the region loads.
  readMap() { portal.open = this.gateNow(); miniMap(this.map); }
  // The round map in the corner: the land round the player, and where to go next.
  drawMini(canvas) {
    const size = canvas.width, c = canvas.getContext("2d"), { img, k } = miniMap(this.map), span = 340, z = size / span, map = mapOf(this.map);
    const fit = (at, all) => span >= all ? (all - span) / 2 : clamp(at - span / 2, 0, all - span), x = fit(this.pos.x, map.width), y = fit(this.pos.y, map.height);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = "#17142c"; c.fillRect(0, 0, size, size);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high"; c.drawImage(img, -x * z, -y * z, img.width / k * z, img.height / k * z);
    const dot = (px, py, r, fill) => { c.beginPath(); c.arc((px - x) * z, (py - y) * z, r * size / 100, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); c.lineWidth = size / 60; c.strokeStyle = "#17102e"; c.stroke(); };
    for (const p of this.people()) dot(p.x, p.y, 3, "#8fd8ff");
    const heal = this.healAt(); if (heal) { const r = 5.4 * size / 100, hx = (heal.x - x) * z, hy = (heal.y - y) * z; dot(heal.x, heal.y, 5.4, "#1fae62"); c.fillStyle = "#fff"; c.fillRect(hx - r * .22, hy - r * .62, r * .44, r * 1.24); c.fillRect(hx - r * .62, hy - r * .22, r * 1.24, r * .44); }
    // Further away than the map shows, the goal waits at the rim.
    const goal = this.landmarks[this.target()];
    if (goal) { const cx = x + span / 2, cy = y + span / 2, gx = goal.x - cx, gy = goal.y - cy, far = Math.hypot(gx, gy), pull = Math.min(1, span * .4 / (far || 1)); dot(cx + gx * pull, cy + gy * pull, 4.6 + Math.sin(this.time * 4) * .7, "#ffd76a"); }
    c.save(); c.translate((this.pos.x - x) * z, (this.pos.y - y) * z); c.rotate({ up: 0, right: Math.PI / 2, down: Math.PI, left: -Math.PI / 2 }[this.dir]); c.scale(size / 100, size / 100);
    c.beginPath(); c.moveTo(0, -8); c.lineTo(6, 6); c.lineTo(0, 3); c.lineTo(-6, 6); c.closePath(); c.fillStyle = "#d9a6ff"; c.fill(); c.lineWidth = 1.8; c.strokeStyle = "#1c1038"; c.stroke(); c.restore();
  }
  // Someone arriving or leaving: their own side walk where there is one.
  drawGoing(ctx, c, sx, sy) {
    const w = c.going, height = c.id === "warren_ellis" ? 52 : 50, own = c.id === "amari", steps = w.stride / (w.run ? 86 : 48) * (own ? 1 : 12), left = w.dir === "left";
    ctx.save();
    if (w.fade !== undefined) ctx.globalAlpha = clamp(w.fade / .6, 0, 1); else if (!w.path) ctx.globalAlpha = clamp(w.since / .4, 0, 1);
    shadow(ctx, sx, sy, height * 0.16);
    const walk = w.path && own ? bonderWalkSequence("amari", w.dir, w.run ? "run" : "walk") : null;
    const img = !w.path ? null : own ? person("amari", w.dir, walk[Math.floor(steps * walk.length) % walk.length], w.run ? "run" : "walk") : WHOLE.includes(c.id) ? stroller(c.id, Math.floor(steps), w.way || w.dir, w.run) : STROLLERS.includes(c.id) ? stroller(c.id, Math.floor(steps)) : null;
    if (img) drawCel(ctx, img, own ? BONDER_FRAME : STROLL_FRAME, sx, sy, height, own ? (left ? -1 : 1) : left ? 1 : -1);
    else drawCel(ctx, personStill(c.id), BONDER_FRAME, sx, sy - (w.path ? Math.abs(Math.sin(w.stride * .2)) * 2.2 : 0), height, 1);
    ctx.restore();
  }
  warm(w, h, all = false) { return warmMap(this.map, this.view(w, h), all); }
  draw(ctx, w, h) {
    this.size = { w, h };
    const view = this.view(w, h), { x, y, w: vw, h: vh, scale } = view;
    this.camera = { x, y, scale };
    ctx.save();
    ctx.scale(scale, scale);
    const veiled = this.veiled(), scenes = this.scenes, chars = [...(veiled.has("me") ? [] : [{ id: this.avatar, ...this.pos, player: true }]), ...this.folkNow().filter(p => !veiled.has(p.id)), ...[...this.company.pals].filter(([, pal]) => !veiled.has("pal:" + pal.of)).map(([, pal]) => ({ id: pal.skin, x: pal.x, y: pal.y, pal })), ...scenes.flatMap(s => { s.S.v = view; return (s.def.cast?.(s.t, s.S) || []).map(([cx, cy, paint]) => ({ x: cx, y: cy, paint })); }), ...(this.napper() ? napping(this.time).map(([cx, cy, paint]) => ({ x: cx, y: cy, paint })) : []), ...(otherHalf(this.save) && !scenes.some(s => s.def.half) ? [{ x: BED[0], y: BED[1], paint: c => lying(c, this.time, otherHalf(this.save)) }] : []), ...(this.save.story?.done && PILLAR_POSTS[this.map]?.some(([who]) => who === 'lucian') ? [{ x: 450, y: 282, paint: c => lying(c, this.time, 'home', 450, 282) }] : []), ...this.stagecraft(), ...this.riddle.props(), ...glimmers(this.map, this.time), ...(this.save.starter ? this.finds().map(f => ({ ...f, paint: (c, a, b) => shine(c, a, b, this.time + f.i) })) : [])];
    for (const n of this.newcomers()) chars.push({ id: n.id, x: n.x, y: n.y, mon: true, ...(n.fade < 1 ? { fade: n.fade } : {}) });
    if (this.walking)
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
    // The map calls back for each of them in its turn, so a tree can stand in front.
    const drawOne = (c, sx, sy) => {
      if (c.paint) { c.paint(ctx, sx, sy); return; }
      const posed = !c.player && !c.mon && !c.pal && !c.going?.path && this.poseOf(c.id); if (posed) { man(ctx, c.id, sx, sy, { pose: posed[0], dir: posed[1] }); return; }
      if (c.pal) { const pal = c.pal; ctx.save(); if (pal.fade !== undefined) ctx.globalAlpha *= clamp(pal.fade / .6, 0, 1); shadow(ctx, sx, sy, walkHeight(pal.skin) * .30); drawWalker(ctx, pal.skin, sx, sy, { pose: this.company.pose(pal), dir: pal.dir, stride: pal.stride, time: this.time }); ctx.restore(); return; }
      if (c.mon && c.fade !== undefined) { ctx.save(); ctx.globalAlpha *= c.fade; drawOne({ ...c, fade: undefined }, sx, sy); ctx.restore(); return; }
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
        if (hasWalk(skin)) { const high = walkHeight(skin); shadow(ctx, sx, sy, high * .30); const still = this.time - this.lastBuddyStep; if (drawWalker(ctx, skin, sx, sy, { dir: c.follower ? still > 1.2 ? "down" : this.buddyDir : "down", pose: walking ? "walk" : c.follower && still > 9 ? "sit" : Math.floor(this.time / .2) % 19 === 7 ? "blink" : "stand", stride: this.buddyStride * 3.8 / strideOf(skin), time: this.time })) return; }
        const img = creature(skin, clip, frame) || creature(skin);
        const still = poseOnly(skin), height = fieldHeight(skin);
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
        if (c.going?.path || c.going?.fade !== undefined || c.going?.since < .5) { this.drawGoing(ctx, c, sx, sy); return; }
        const dir = c.player ? this.dir : "down";
        const gait = c.player && this.moving ? this.gait : "walk";
        const walk = bonderWalkSequence(c.id, dir, gait);
        const frame = c.player && this.moving
          ? walk[Math.floor(this.stride * walk.length) % walk.length]
          : 0;
        const img = c.player ? person(c.id, dir, frame, gait) || person(c.id, dir, 0) : personStill(c.id);
        const height = c.id === "warren_ellis" ? 52 : 50;
        shadow(ctx, sx, sy, height * 0.16);
        drawCel(ctx, img, BONDER_FRAME, sx, sy, height, c.id === "amari" && dir === "left" ? -1 : 1);
      }
    };
    const heal = this.healAt(), need = heal ? this.hurt : 0;
    if (heal) chars.push({ x: heal.x, y: heal.y - 9, paint: (c, sx, sy) => drawHealRing(c, sx, sy + 9, this.time, need) });
    portal.open = this.gateNow(); drawMap(ctx, this.map, { x, y, w: vw, h: vh }, this.time, chars.map(c => ({ x: c.x, y: c.y, draw: (_, px, py) => drawOne(c, px, py) })), [{ ...this.pos, moving: this.moving }, ...(this.walking ? [{ ...this.buddy, moving: this.moving }] : [])]);
    const beat = this.save.campaignRevision && this.save.story ? beatOf(this.save) : null, here = beat?.map === this.map, story = this.save.story;
    if (beat || story) {
      ctx.save(); ctx.translate(-x, -y);
      if (here || this.region.home || beat?.mood === "night" && ["siege"].includes(beat.id)) drawMood(ctx, { x, y, w: vw, h: vh }, this.time, { mood: here ? beat.mood : this.region.home ? { forest: "night", fen: "night", ridge: "dusk" }[this.region.home] : null, red: here && beat.red, shades: this.lamps ||= lampsOf(this.map) }, this.lens.k > .5 ? { x: x + vw / 2, y: y + vh / 2 + 20 } : this.pos);
      for (const s of scenes) s.def.front?.(ctx, s.t, s.S);
      const at = this.glowNow(); if (at && story && hasLight(this.save) && !veiled.has("light")) drawLight(ctx, at.x, at.y, this.time, this.sing);
      for (const s of scenes) s.def.over?.(ctx, s.t, s.S);
      ctx.restore();
    }
    if (this.healed !== undefined) { const k = (this.time - this.healed) / 1.6; if (k >= 1) this.healed = undefined; else for (const who of [this.pos, ...(this.walking ? [this.buddy] : [])]) drawHealed(ctx, who.x - x, who.y - y, k); }
    if (this.show || this.talking) { ctx.restore(); return; }
    // Standing right in it, the sign steps up out of your face.
    if (heal) { const near = heal.sign.x === heal.x ? clamp(1 - distance(this.pos, heal) / 46, 0, 1) : 0; drawHealSign(ctx, heal.sign.x - x, heal.sign.y - y - near * 26, this.time, need); }
    if (this.save.campaignRevision && this.landmarks.scout) { const s = this.landmarks.scout; diamond(ctx, s.x - x, s.y - y - 15 + Math.sin(this.time * 2.4), 1, "#bdde7c"); }
    if (!this.save.starter) { for (const [i, n] of this.newcomers().entries()) diamond(ctx, n.x - x, n.y - y - walkHeight(n.id) - 9 + Math.sin(this.time * 3 + i * .9) * 2, 1, "#ffe29a"); ctx.restore(); return; }
    const dest = this.target() === "story" && this.starring() || this.landmarks[this.target()]||this.region.spawn;
    // Over somebody's head, whoever it is and however they stand, sit or sleep. Never over a face.
    const who = this.region.exits?.[this.target()] || this.target() === "shrine" ? null : this.folkNow().filter(p => distance(p, dest) < 34).sort((a, b) => distance(a, dest) - distance(b, dest))[0], low = who && this.napper()?.id === who.id;
    diamond(
      ctx,
      (who || dest).x - x + (low ? 3 : 0),
      (who || dest).y -
        y -
        (this.region.exits?.[this.target()] ? 24 : this.target() === "shrine" ? 39 : who ? (low ? 36 : who.id === "warren_ellis" ? 53 : 51) + 13 : 55) +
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
