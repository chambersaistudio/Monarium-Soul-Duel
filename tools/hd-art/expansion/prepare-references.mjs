// Usage: node tools/hd-art/expansion/prepare-references.mjs OUTPUT_DIRECTORY
// Preserve room above horns/ears and to the right for attacks in a 4:3 take.
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const destination = process.argv[2];
if (!destination) throw new Error("Provide an output directory for the Director OS references");
const source = join(dirname(fileURLToPath(import.meta.url)), "models");
await mkdir(destination, { recursive: true });
for (const id of ["umbrelette", "miko", "voltkit", "pangnor", "pufflet"]) {
  const character = await sharp(join(source, id + ".png"))
    .resize(480, 480, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png().toBuffer();
  await sharp({ create: { width: 1280, height: 960, channels: 3, background: "#00ff00" } })
    .composite([{ input: character, left: 260, top: 300 }])
    .webp({ quality: 95 }).toFile(join(destination, id + ".webp"));
}
