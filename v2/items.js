// Items: what they do, where they lie, and what the bag holds. No drawing here.
//
//   on the road   `field` works from the bag, outside a duel
//   in a duel     `duel` works from the item button. One item a duel, and using it
//                 takes a moment: get hit in that moment and it stays in the bag
export const ITEMS = Object.freeze({
  sunberry: { name: "Sunberry", color: "#ff9d2e", field: { heal: .4 }, duel: { heal: .3 }, text: "Heals 40% of a Monari’s health. In a duel it heals 30%." },
  honeybloom: { name: "Honeybloom", color: "#ffd23f", field: { heal: 1 }, text: "Heals a Monari completely. It takes too long to eat in a duel." },
  wakebell: { name: "Wake Bell", color: "#8fb8ff", field: { wake: .5 }, text: "Wakes up a Monari that was knocked out, with half its health." },
  auradrop: { name: "Aura Drop", color: "#4fc3ff", duel: { aura: 45 }, text: "Gives back 45 Aura in a duel." },
  clearwater: { name: "Clear Water", color: "#7ff0dc", duel: { cleanse: true, heal: .1 }, text: "Washes off Burn, Poison, Slow and lowered defense in a duel, and heals 10%." },
  bravecharm: { name: "Brave Charm", color: "#ff6b8b", duel: { boost: { power: 1.2, left: 10 } }, text: "Your Monari hits 20% harder for 10 seconds." },
  stonecharm: { name: "Stone Charm", color: "#c9a27a", duel: { boost: { guard: .75, left: 10 } }, text: "Your Monari takes 25% less damage for 10 seconds." },
});
export const itemIds = Object.keys(ITEMS);
export const MOST = 9, USE_TIME = 1.25;
const count = n => Number.isFinite(Number(n)) ? Math.max(0, Math.min(MOST, Math.floor(Number(n)))) : 0;
export const cleanBag = source => Object.fromEntries(itemIds.map(id => [id, count(source?.[id])]).filter(([, n]) => n));
export const held = (save, id) => count(save.items?.[id]);
export const bagSize = save => itemIds.reduce((n, id) => n + held(save, id), 0);
// Returns what really went in: a full pocket takes no more.
export function giveItems(save, gift) {
  save.items ||= {}; const got = {};
  for (const [id, n] of Object.entries(gift)) if (ITEMS[id]) { const before = held(save, id); save.items[id] = Math.min(MOST, before + n); if (save.items[id] > before) got[id] = save.items[id] - before; }
  return got;
}
export function takeItem(save, id) { if (!held(save, id)) return false; save.items[id]--; if (!save.items[id]) delete save.items[id]; return true; }
export const STARTER_KIT = Object.freeze({ sunberry: 3, auradrop: 2, wakebell: 1 });
// Why an item would do nothing for this partner right now, or '' when it helps.
export function whyNotUse(id, hp, max) {
  const use = ITEMS[id]?.field; if (!use) return "Only works in a duel";
  if (use.wake) return hp > 0 ? "It’s already awake" : "";
  return hp <= 0 ? "It’s knocked out. Try a Wake Bell" : hp >= max ? "Its health is full" : "";
}
export const healedTo = (id, hp, max) => { const use = ITEMS[id].field; return Math.min(max, Math.round(use.wake ? max * use.wake : hp + max * use.heal)); };
// In a duel an item is a support move like any other, with its own hands-full moment.
export const duelItem = id => { const item = ITEMS[id]; return item?.duel ? { id: "item-" + id, item: id, name: item.name, element: "Neutral", category: "Status", kind: "support", clip: "cast", icon: "burst", motion: "field", level: 1, power: 0, heal: 0, cost: 0, cooldown: 0, accuracy: 1, available: true, duration: USE_TIME, contacts: [.62], profile: { range: "Self", travel: 0 }, ...item.duel } : null; };
export const duelItems = itemIds.filter(id => ITEMS[id].duel);

// ── Lying around ──
// Five places on every map, off the paths. Each grows back a few duels after it was found.
const COMMON = ["sunberry", "auradrop", "sunberry", "clearwater", "sunberry"], RARE = ["honeybloom", "wakebell", "bravecharm", "stonecharm"];
export const FINDS = Object.freeze({
  town: [[1024, 768], [1088, 352], [696, 768], [64, 176], [728, 376]], forest: [[656, 512], [1040, 536], [920, 176], [216, 760], [112, 264]], coast: [[928, 368], [608, 776], [128, 208], [568, 128], [496, 456]],
  meadow: [[304, 200], [952, 160], [144, 760], [936, 568], [576, 496]], ridge: [[1032, 776], [640, 176], [1000, 440], [136, 712], [592, 488]], fen: [[704, 536], [168, 200], [608, 168], [1016, 344], [288, 592]],
});
export const REGROW = 4;
const duelsOf = save => Object.values(save.records || {}).reduce((n, r) => n + (r?.won || 0) + (r?.lost || 0), 0) + (save.wins || 0);
export const cleanFinds = source => Object.fromEntries(Object.keys(FINDS).flatMap(map => FINDS[map].map((_, i) => map + ":" + i)).filter(key => Number.isFinite(source?.[key])).map(key => [key, source[key]]));
export const findsOn = (save, map) => (FINDS[map] || []).map(([x, y], i) => ({ x, y, key: map + ":" + i, i })).filter(f => { const at = save.finds?.[f.key]; return !Number.isFinite(at) || duelsOf(save) - at >= REGROW; });
// What is there changes each time, but not when a save is loaded again.
export function pickUp(save, key) {
  const [map, i] = key.split(":"), now = duelsOf(save), roll = (now * 7 + Number(i) * 13 + map.length * 5) % 11, id = roll > 7 ? RARE[(now + Number(i)) % RARE.length] : COMMON[(roll + Number(i)) % COMMON.length];
  const got = giveItems(save, { [id]: 1 }); if (!got[id]) return { id, full: true };
  (save.finds ||= {})[key] = now; return { id, full: false };
}
// A Bonder you beat shares something out of their own bag.
export const spoils = (kind, seed) => kind === "practice" || kind === "wild" ? {} : { [["sunberry", "auradrop", "clearwater", "bravecharm", "sunberry", "stonecharm", "wakebell"][seed % 7]]: 1, ...(["story", "renzo", "amari", "erix"].includes(kind) ? { sunberry: 1 } : {}) };

// ── Pictures ── one drawing each, used in the bag, in a duel and on the ground.
const ART = {
  sunberry: '<path d="M32 17c-2-7-9-10-15-8 1 6 7 10 15 8z" fill="#58b947"/><path d="M32 17c2-5 6-8 11-9" fill="none"/><circle cx="21" cy="39" r="13" fill="#ff8a1f"/><circle cx="43" cy="37" r="12" fill="#ffa53a"/><circle cx="32" cy="29" r="11" fill="#ffc04d"/><path d="M27 25c1-2 3-3 5-3M15 35c1-3 3-4 5-4M38 33c1-2 2-3 4-3" fill="none" stroke="#fff6d8"/>',
  honeybloom: '<path d="M32 60V38" fill="none" stroke="#3f9a3c" stroke-width="5"/><path d="M32 52c6-1 11-5 12-10-6 0-11 4-12 10z" fill="#58b947"/><g fill="#ffd23f"><ellipse cx="32" cy="11" rx="7" ry="9"/><ellipse cx="17" cy="21" rx="9" ry="7"/><ellipse cx="47" cy="21" rx="9" ry="7"/><ellipse cx="22" cy="36" rx="8" ry="8"/><ellipse cx="42" cy="36" rx="8" ry="8"/></g><circle cx="32" cy="25" r="9" fill="#ff9a1f"/><path d="M28 22c1-2 3-2 4-2" fill="none" stroke="#fff6d8"/>',
  wakebell: '<path d="M27 9a5 5 0 0 1 10 0" fill="none" stroke-width="4"/><path d="M32 11c11 0 16 8 16 19 0 8 2 12 6 16H10c4-4 6-8 6-16 0-11 5-19 16-19z" fill="#8fb8ff"/><path d="M23 24c1-4 3-6 6-7" fill="none" stroke="#fff"/><path d="M25 46a7 7 0 0 0 14 0z" fill="#ffd23f"/><path d="M4 24c0-6 2-11 6-15M60 24c0-6-2-11-6-15" fill="none" stroke="#8fb8ff"/>',
  auradrop: '<path d="M32 5c4 11 17 20 17 34a17 17 0 0 1-34 0C15 25 28 16 32 5z" fill="#3aa9ff"/><path d="M32 24c2 6 8 10 8 17a8 8 0 0 1-16 0c0-7 6-11 8-17z" fill="#c9f2ff" stroke="none"/><path d="M21 38c0-5 2-9 5-12" fill="none" stroke="#e6faff"/>',
  clearwater: '<path d="M25 6h14v5l-2 2v9c8 3 13 9 13 18a18 18 0 0 1-36 0c0-9 5-15 13-18v-9l-2-2z" fill="#dffbf5"/><path d="M17 37c5-4 9 3 15 0s9-3 15 0c1 11-6 18-15 18S16 48 17 37z" fill="#46d8bd" stroke="none"/><rect x="24" y="4" width="16" height="7" rx="2" fill="#b98652"/><path d="M22 32c1-3 3-5 5-6" fill="none" stroke="#fff"/>',
  bravecharm: '<path d="M32 4v10" fill="none" stroke="#ffd23f" stroke-width="4"/><path d="M32 13 50 22v14c0 11-8 18-18 23-10-5-18-12-18-23V22z" fill="#ff5f82"/><path d="m32 21 4 8 9 1-6 6 1 9-8-4-8 4 1-9-6-6 9-1z" fill="#ffe27a"/>',
  stonecharm: '<path d="M32 4v10" fill="none" stroke="#ffd23f" stroke-width="4"/><path d="m20 15 22-2 12 17-7 23-26 5L9 40l2-16z" fill="#c29a6f"/><path d="m20 15 9 13 25 2M29 28l-8 30M29 28 11 24" fill="none" stroke-width="2.5"/><path d="m24 20 12-2" fill="none" stroke="#f3dcc0"/>',
};
export const itemSVG = id => '<svg viewBox="0 0 64 64" stroke="#17102e" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + (ART[id] || "") + "</svg>";
export const itemName = (id, n = 1) => n > 1 ? n + " " + ITEMS[id].name.replace(/y$/, "ie") + "s" : ITEMS[id].name;
