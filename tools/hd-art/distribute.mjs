import {surveyIds} from '../../v2/survey-species.js';
import {STAGE_BASE} from '../../v2/stages.js';
import {newLineIds} from '../../v2/new-lines.js';
import {sheetsFor} from '../../v2/choreo.js';
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { zipSync } from "fflate";
import sharp from "sharp";
import {
  MONARI_FRAME,
  BONDER_FRAME,
  bonderFrameCount,
  combatMonari, combatSkins,
  walkingMonari,
  playableBonders,
  bonderClips,
  combatClips,
  followerClips,
  celNumber,
} from "../../v2/cel-format.mjs";

import {TECHNIQUE_CLIPS,LIBRARY_CLIPS,speciesClips} from '../../v2/technique-motion.js';
const hd = "v2/assets/hd";
const groups = new Map();
for (const id of [...combatMonari, ...combatSkins]) {
  groups.set(id + "-idle", {
    id,
    root: id,
    clips: ["idle"],
    count: 8,
    first: 1,
    frame: MONARI_FRAME,
  });
  groups.set(id + "-battle", {
    id,
    root: id,
    clips: combatClips.slice(1),
    count: 8,
    first: 1,
    frame: MONARI_FRAME,
  });
  for(const clip of [...TECHNIQUE_CLIPS,...LIBRARY_CLIPS,...speciesClips(id)])groups.set(id+'-'+clip,{id,root:id,clips:[clip],count:8,first:1,frame:MONARI_FRAME});
  if (walkingMonari.includes(id)) groups.set(id + "-walk", {
    id,
    root: id,
    clips: followerClips,
    count: 8,
    first: 1,
    frame: MONARI_FRAME,
  });
}
// Grown stages and the newest lines only have pose sheets.
for (const id of [...Object.keys(STAGE_BASE), ...newLineIds]) for (const sheet of sheetsFor(id)) groups.set(id + "-pose-" + sheet, { id, root: id, clips: ["pose-" + sheet], count: 8, first: 1, frame: MONARI_FRAME });
for (const id of playableBonders) {
  groups.set(id + "-bonder", {
    id,
    root: "bonders/" + id,
    clips: bonderClips(id),
    counts: Object.fromEntries(bonderClips(id).map(dir => [dir, bonderFrameCount(id, dir)])),
    first: 0,
    frame: BONDER_FRAME,
  });
}
function cellName(clip, n) {
  return clip + "/" + celNumber(n) + ".webp";
}
async function readGroup(group) {
  const entries = {};
  for (const clip of group.clips) {
    for (let n = group.first; n < group.first + (group.counts?.[clip] ?? group.count); n++) {
      const name = cellName(clip, n);
      entries[name] = await readFile(join(hd, group.root, name));
    }
  }
  return entries;
}
// Store already-compressed WebP bytes. One request supplies a whole activity.
export async function packGroup(name) {
  const group = groups.get(name);
  if (!group) return null;
  return zipSync(await readGroup(group), { level: 0 });
}
async function makeSheet(root, clips, count, first, frame, counts) {
  const layers = [];
  for (const [row, clip] of clips.entries()) {
    for (let column = 0; column < (counts?.[clip] ?? count); column++) {
      layers.push({
        input: join(hd, root, cellName(clip, first + column)),
        left: column * frame.width,
        top: row * frame.height,
      });
    }
  }
  return sharp({
    create: {
      width: frame.width * count,
      height: frame.height * clips.length,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(layers)
    .webp({ quality: 94, alphaQuality: 100, effort: 3 })
    .toBuffer();
}
export async function distributeArt(out) {
  const dir = join(out, "v2", "art");
  await mkdir(dir, { recursive: true });
  for (const name of groups.keys())
    await writeFile(join(dir, name + ".zip"), await packGroup(name));
  // Artist master sheets are an opt-in export; the game consumes activity packs.
  if(process.env.MONARIUM_EXPORT_MASTER_SHEETS!=="true")return;
  const sheets = {},
    manifest = { version: 1, sheets: {} };
  // Keep the legacy artist sheet export stable. Survey species ship individual
  // cels and activity ZIPs; giant unused master sheets are not a game dependency.
  for (const id of [...combatMonari.filter(id=>!surveyIds.includes(id)), ...combatSkins, ...playableBonders]) {
    const human = playableBonders.includes(id),
      frame = human ? BONDER_FRAME : MONARI_FRAME;
    const clips = human ? bonderClips(id) : [...combatClips, ...(walkingMonari.includes(id) ? followerClips : [])],
      count = human ? Math.max(...bonderClips(id).map(dir => bonderFrameCount(id, dir))) : 8;
    const counts = human ? Object.fromEntries(bonderClips(id).map(dir => [dir, bonderFrameCount(id, dir)])) : undefined;
    const name = id + ".webp";
    sheets[name] = await makeSheet(
      human ? "bonders/" + id : id,
      clips,
      count,
      human ? 0 : 1,
      frame,
      counts,
    );
    manifest.sheets[name] = {
      ...frame,
      columns: count,
      rows: clips,
      counts,
      idleColumn: human ? 0 : null,
    };
  }
  sheets["layout.json"] = Buffer.from(JSON.stringify(manifest, null, 2));
  await writeFile(
    join(dir, "monarium-hd-sprite-sheets.zip"),
    zipSync(sheets, { level: 0 }),
  );
}
