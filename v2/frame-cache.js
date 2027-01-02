import {getFramePlan} from "./frame-settings.js";
import {timelineFrame} from "./frame-policy.js";
import { outlineCel, outlineWidthFor } from "./cel-outline.js";
import { unzipSync } from "fflate";
import { celNumber, playableBonders, bonderFrameCount, bonderClips, bonderClip, walkingMonari, RUNS_EVERY_WAY } from "./cel-format.mjs";
import {speciesClips} from './technique-motion.js';
import {choreographed,sheetsUsed} from './choreo.js';
import {STAGE_BASE} from './stages.js';
import {newLineIds} from './new-lines.js';
// Grown stages and the newest lines are drawn as battle poses only. Asked for an
// everyday clip, they answer with the pose that means the same thing.
const REDRAWN=['flarepaw','sproutodon','lavyke']; // their everyday clips still show the first designs
export const poseOnly=id=>newLineIds.includes(id)||REDRAWN.includes(id)||Object.hasOwn(STAGE_BASE,id);
const POSE_FOR={hurt:['pose-a',7],guard:['pose-a',6]};

const archives = new Map();
const clips = new Map();
const stills = new Map();
// Six Amari movement clips plus follower/duel clips. Left mirrors right,
// avoiding duplicate decoded textures. GPU textures are disposable,
// compressed WebP bytes are kept for quick re-entry and repeated moves.
// A stage change adds the grown form's own sheets.
// Two lines of three stages need 24 pose sheets between them.
const maxClips = 30;
// The standing drawing of every form seen so far. While a sheet is on its way, or has been
// let go, a form is shown by its own body: never by an earlier stage.
const standing = new Map();
const stand = (id, image) => { standing.delete(id); standing.set(id, image); if (standing.size > 16) standing.delete(standing.keys().next().value); };
// The black line round people on the map, in pixels of their 480 px drawing.
// People are drawn with their own thin line; the extra black stroke round them is gone (creator, Jan 2).
const PEOPLE_LINE = 0;
function archive(name) {
  if (!archives.has(name)) {
    const read = fetch("/v2/art/" + name + ".zip")
      .then((response) => {
        if (!response.ok) throw Error(String(response.status));
        return response.arrayBuffer();
      })
      .then((buffer) => unzipSync(new Uint8Array(buffer)))
      .catch(() => null);
    archives.set(name, read);
  }
  return archives.get(name);
}
function decode(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.crossOrigin="anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Unable to load character art"));
    image.src = url;
  });
}
async function loadImage(bytes, fallback) {
  if (bytes) {
    const url = URL.createObjectURL(new Blob([bytes], { type: "image/webp" }));
    try {
      return await decode(url);
    } catch {
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  return decode(fallback);
}
function animation(root, clip, group, count, first) {
  // Battle poses are drawn with their own finished outline.
  const posed=/^pose-/.test(clip),radius=posed?0:root.startsWith('bonders/')?PEOPLE_LINE:outlineWidthFor(root);
  // A pose sheet is a library, not a sequence: moves ask for a pose by number.
  // Edited pixels apply, but leaving one out must never renumber the rest.
  const stored=getFramePlan(root,clip),plan=posed&&stored?{...stored,kept:Array.from({length:count},(_,i)=>i+first)}:stored;
  const key = root + "/" + clip + "/stroke-" + radius + "/frames-"+(plan?.version||"original");
  let state = clips.get(key);
  if (state && !(state.failed && performance.now() > state.retryAfter)) {
    clips.delete(key);
    clips.set(key, state);
    return state;
  }
  state = { images: [], failed: false };
  clips.set(key, state);
  if (clips.size > maxClips) clips.delete(clips.keys().next().value);
  state.ready = archive(group)
    .then(async (entries) => {
      if (clips.get(key) !== state) return;
      await Promise.all(
        Array.from({ length: plan?.kept.length||count }, async (_, i) => {
          const sourceFrame=plan?plan.kept[i]:i+first;
          const file = clip + "/" + celNumber(sourceFrame) + ".webp";
          const original=()=>loadImage(
            entries?.[file],
            "/v2/assets/hd/" + root + "/" + file,
          );
          const replacement=plan?.sources[sourceFrame];
          const image=replacement?await decode(replacement).catch(original):await original();
          state.images[i] = outlineCel(image, radius);
        }),
      );
    })
    .catch(() => {
      state.failed = true;
      state.retryAfter = performance.now() + 2200;
      archives.delete(group);
    });
  return state;
}
const creatureGroup = (id, clip) =>
  /^(basic$|tech-|move-|pose-)/.test(clip)?id+"-"+clip:
  id +
  (clip === "idle" ? "-idle" : clip.startsWith("walk") ? "-walk" : "-battle");
function creatureClip(id, clip) {
  if (clip.startsWith("walk") && !walkingMonari.includes(id)) clip = "idle";
  return animation(id, clip, creatureGroup(id, clip), 8, 1);
}
export function creature(id, clip = "idle", frame = 0) {
  if (poseOnly(id) && !clip.startsWith("pose-")) [clip, frame] = POSE_FOR[clip] || ["pose-b", 0];
  const { images } = creatureClip(id, clip);
  if (images[0] && clip === (poseOnly(id) ? "pose-b" : "idle") && standing.get(id) !== images[0]) stand(id, images[0]);
  return images[timelineFrame(frame,images.length)] || images[0] || standing.get(id) || null;
}
export function warmCreature(id) {
  return creatureClip(id, poseOnly(id) ? "pose-b" : "idle").ready;
}
export const warmAction=(id,clip)=>poseOnly(id)&&!clip.startsWith("pose-")?warmCreature(id):creatureClip(id,clip).ready;
export const warmStage=(skin,techniques=[])=>Promise.all(sheetsUsed(skin,techniques).map(clip=>warmAction(skin,clip)));
export async function warmDuel(id,techniques=[]) {
  // Prefetch compressed native actions, but decode only idle/basic now. A pair
  // of fighters must not eagerly allocate every 512px technique on a phone.
  if(choreographed(id)){
    // A handful of pose sheets cover every move, so a duel decodes little.
    // Uvee's cosmic form brings its own two, ready before the Soul Burst.
    await Promise.all([warmCreature(id),...sheetsUsed(id,techniques).map(clip=>warmAction(id,clip)),...(id==='uvee'?[warmCreature('uvee-astral'),...sheetsUsed('uvee-astral').map(clip=>warmAction('uvee-astral',clip))]:[])]);
    await Promise.all(techniques.filter(t=>/^move-reviewed/.test(t.animationClip||'')).map(t=>warmAction(id,t.animationClip)));
    return;
  }
  await Promise.all([warmCreature(id),archive(id+'-battle'),archive(id+'-basic'),...['tech-0','tech-1','tech-2','tech-3'].map(clip=>archive(id+'-'+clip)),...(id==='uvee'?[warmCreature('uvee-astral'),archive('uvee-astral-battle'),archive('uvee-astral-basic')]:[])]);
  await Promise.all(techniques.filter(t=>speciesClips(id).includes(t.animationClip)).map(t=>warmAction(id,t.animationClip)));
  return creatureClip(id,'basic').ready;
}
export async function warmWalker(id) {
  await Promise.all(bonderClips(id)
    .filter(clip => id !== "amari" || !clip.endsWith("left"))
    .map(clip => animation("bonders/" + id, clip, id + "-bonder", bonderFrameCount(id, clip), 0).ready));
}
export function person(id, dir = "down", frame = 0, gait = "walk") {
  if (playableBonders.includes(id)) {
    const direction = id === "amari" && dir === "left" ? "right" : dir;
    const clip = bonderClip(id, direction, gait);
    const { images } = animation("bonders/" + id, clip, id + "-bonder", bonderFrameCount(id, clip), 0);
    return images[frame] || images[0] || null;
  }
  return personStill(id);
}

// Someone other than the player walking by: twelve frames, drawn facing left. Whoever has a whole
// set (WHOLE in walk-on.js) also walks towards us and away from us, and runs (RUNS_EVERY_WAY or to the side).
export function stroller(id, frame, dir = "left", run = false) {
  const side = { up: "back", down: "front" }[dir] || "side", { images } = animation("bonders/" + id, run && (side === "side" || RUNS_EVERY_WAY.includes(id)) ? "run-" + side : side, id + "-bonder", 12, 1);
  return images[((frame % 12) + 12) % 12] || images[0] || null;
}
// One of their poses (tools/hd-art/bonders/whole.py): reach-left, hold-down, command, spent …
const poses = new Map();
export function personPose(id, pose) {
  const key = id + "/" + pose;
  if (!poses.has(key)) { poses.set(key, null); const image = new Image(); image.onload = () => poses.set(key, outlineCel(image, PEOPLE_LINE * image.naturalHeight / 480)); image.src = "/v2/assets/hd/bonders/" + id + "/poses/" + pose + ".webp"; }
  return poses.get(key);
}
export function personStill(id) {
  if(!stills.has(id)){stills.set(id,null);const image=new Image();image.onload=()=>stills.set(id,outlineCel(image,PEOPLE_LINE*image.naturalHeight/480));image.src="/v2/assets/hd/bonders/"+id+"/down/00.webp";}
  return stills.get(id);
}
