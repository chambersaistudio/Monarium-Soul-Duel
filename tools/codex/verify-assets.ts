import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';
import sharp from 'sharp';
import { combatClips, MONARI_FRAME } from '../../v2/cel-format.mjs';

// Asset validation is a gate, not a promise of visual quality or runtime support.
export async function verifyBattleAssets(root: string): Promise<string[]> {
  const errors: string[] = [];
  async function inspect(path: string): Promise<string | null> {
    try {
      const bytes = await readFile(path);
      const metadata = await sharp(bytes).metadata();
      if (metadata.width !== MONARI_FRAME.width || metadata.height !== MONARI_FRAME.height || !metadata.hasAlpha) errors.push(`${path}: needs 512×512 RGBA`);
      const { data, info } = await sharp(bytes).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      let clear = false, visible = false;
      for (let i = info.channels - 1; i < data.length; i += info.channels) { clear ||= data[i] === 0; visible ||= data[i] > 0; }
      if (!clear || !visible) errors.push(`${path}: image must contain both transparent and visible pixels`);
      return createHash('sha256').update(bytes).digest('hex');
    } catch { errors.push(`${path}: missing or unreadable`); return null; }
  }
  await inspect(join(root, 'portrait.webp'));
  for (const clip of combatClips) {
    const hashes = new Set<string>();
    for (let n = 1; n <= 8; n++) {
      const hash = await inspect(join(root, clip, `${String(n).padStart(2, '0')}.webp`));
      if (hash) hashes.add(hash);
    }
    if (hashes.size < 4) errors.push(`${clip}: requires at least four distinct poses across eight cels`);
  }
  return errors;
}
if (process.argv[1]?.endsWith('verify-assets.ts')) {
  if (!process.argv[2]) { console.error('Usage: node --import tsx tools/codex/verify-assets.ts <asset-folder>'); process.exitCode = 1; }
  else verifyBattleAssets(resolve(process.argv[2])).then(errors => {
    console.log(errors.length ? errors.join('\n') : 'Battle assets complete; visual review and runtime registration still required.');
    if (errors.length) process.exitCode = 1;
  });
}
