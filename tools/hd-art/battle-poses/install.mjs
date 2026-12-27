// Puts the versioned battle poses beside the generated clips the game serves.
import { cp, readdir } from "node:fs/promises";
const keys = "tools/hd-art/battle-poses/keys";
export async function installBattlePoses(root = "v2/assets/hd") {
  const ids = await readdir(keys);
  await Promise.all(ids.map(id => cp(`${keys}/${id}`, `${root}/${id}`, { recursive: true })));
  return ids;
}
