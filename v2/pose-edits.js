// Personal changes to the choreography, made in Monarium Studio's Move animator.
// They live on this device only: { monari: { slot: track } }. A slot is a move id,
// "basic-0".., "charged" or "burst". choreo.js reads them ahead of its own tracks,
// and ignores any that no longer fit the art.
const KEY = "monarium:pose-edits:v1";
let edits = null;
const load = () => {
  if (edits) return edits;
  try { edits = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { edits = {}; }
  if (typeof edits !== "object" || Array.isArray(edits)) edits = {};
  return edits;
};
export const editOwner = id => id === "uvee-astral" ? "uvee" : id;
export const poseEdits = id => load()[editOwner(id)] || {};
export function savePoseEdit(id, slot, text) {
  const all = load(), owner = editOwner(id), mine = { ...all[owner] };
  if (text) mine[slot] = text; else delete mine[slot];
  if (Object.keys(mine).length) all[owner] = mine; else delete all[owner];
  try { localStorage.setItem(KEY, JSON.stringify(all)); return true; } catch { return false; }
}
export const allPoseEdits = () => structuredClone(load());
