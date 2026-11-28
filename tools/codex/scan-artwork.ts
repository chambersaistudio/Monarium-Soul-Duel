/** Run after the connected agent downloads new Drive files into the intake root.
 * No remote credentials, paid model calls, source edits or duplicate submissions.
 */
import { createHash } from 'node:crypto';
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises';
import { resolve, relative, join, basename } from 'node:path';
import { planIntake } from '../../src/data/codex/intakePlanner';
import { combatClips, MONARI_FRAME } from '../../v2/cel-format.mjs';
import sharp from 'sharp';

export async function filesUnder(root: string): Promise<string[]> {
  const files: string[] = [];
  for (const entry of await readdir(root, { withFileTypes: true })) {
    const path = join(root, entry.name);
    if (entry.isDirectory()) files.push(...await filesUnder(path));
    else if (entry.isFile() && /\.(png|jpe?g|webp)$/i.test(path)) files.push(path);
  }
  return files.sort();
}
export async function scanArtwork(root: string, batch: any, reviews: Record<string, any> = {}) {
  const inventory = await Promise.all((await filesUnder(root)).map(async path => {
    const bytes = await readFile(path);
    const metadata = await sharp(bytes).metadata();
    return { path: relative(root, path), filename: basename(path), sha256: createHash('sha256').update(bytes).digest('hex'), width: metadata.width, height: metadata.height };
  }));
  const entries = batch.entries ?? [];
  const jobs: any[] = [];
  const used = new Set<string>();
  for (const source of entries) {
    const image = inventory.find(i => i.path === String(source.source_path ?? source.image_path ?? '').split('/' + basename(root) + '/').pop()) ??
      (inventory.filter(i => i.filename === source.source_filename).length === 1 ? inventory.find(i => i.filename === source.source_filename) : undefined);
    if (image) used.add(image.path);
    const review = reviews[source.slug];
    const verified = Boolean(image && review?.sha256 === image.sha256 && review?.observations && Array.isArray(review.capabilities));
    const plan = planIntake(source, verified ? review.capabilities : undefined);
    jobs.push({
      key: `${source.id ?? source.slug}:${image?.sha256 ?? 'missing'}`,
      slug: source.slug, sourceImage: image ?? null, sourceEntryId: source.id ?? null,
      stage: !image ? 'missing_source' : verified ? 'design_reviewed' : 'needs_visual_review',
      review: verified ? review : null, design: plan,
      render: { width: MONARI_FRAME.width, height: MONARI_FRAME.height, footX: MONARI_FRAME.footX, footY: MONARI_FRAME.footY,
        portrait: 'portrait.webp', clips: combatClips.map(clip => ({ clip, frames: 8, sourceFormat: 'individual transparent PNG', runtimeFormat: 'WebP' })),
        overworld: 'Optional for Monari; do not require follower animations for initial release.',
        method: 'Use existing image/cel workflow. Only when needed: Seedance 2 at 480p → select take → FAL upscale 1440p → extract individual transparent cels.',
        constraints: 'Preserve anatomy, colors, silhouette and scale. No sprite sheet slicing. Show approach, contact and recovery. Preserve current slower attack timing.' },
      release: { playable: false, blockers: ['Individual battle cels and portrait required', 'Move effects must match anatomy and origin', 'Runtime registration and encounter route required', 'Combat, frame and mobile checks required'] },
    });
  }
  // An unlabelled image is an intake job, not an invented creature. A sheet may
  // become multiple stages after vision review; identical bytes share one source.
  const knownHashes = new Set(inventory.filter(i => used.has(i.path)).map(i => i.sha256));
  for (const image of inventory) {
    if (used.has(image.path) || knownHashes.has(image.sha256)) continue;
    knownHashes.add(image.sha256);
    jobs.push({ key: `new:${image.sha256}`, sourceImage: image, stage: 'needs_visual_review', name: null, release: { playable: false } });
  }
  const missing = jobs.filter(j => j.stage === 'missing_source').length;
  return { schemaVersion: 1, sources: inventory.length, entries: jobs.length, missing, jobs };
}
async function main() {
  const [rootArg, batchArg, outputArg, reviewsArg] = process.argv.slice(2);
  if (!rootArg || !batchArg || !outputArg) throw new Error('Usage: node --import tsx tools/codex/scan-artwork.ts <image-root> <batch.json> <queue.json> [reviews.json]');
  const root = resolve(rootArg), output = resolve(outputArg);
  const batch = JSON.parse(await readFile(batchArg, 'utf8'));
  const reviews = reviewsArg ? JSON.parse(await readFile(reviewsArg, 'utf8')) : {};
  const queue = await scanArtwork(root, batch, reviews);
  await mkdir(resolve(output, '..'), { recursive: true });
  await writeFile(output, JSON.stringify(queue, null, 2) + '\n');
  console.log(JSON.stringify({ sources: queue.sources, entries: queue.entries, missing: queue.missing, reviewed: queue.jobs.filter(j => j.stage === 'design_reviewed').length }));
}
if (process.argv[1]?.endsWith('scan-artwork.ts')) main().catch(error => { console.error(error.message); process.exitCode = 1; });
