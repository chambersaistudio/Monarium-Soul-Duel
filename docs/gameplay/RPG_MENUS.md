# Monarium field RPG menus

The official creature name is **Monari**, singular and plural, spelled M-O-N-A-R-I. The encyclopedia is **Monarium Codex**. Speech-to-text variations do not change these names.

## Start and team management

The field HUD has a visible Start button. Enter or Escape also opens Start while exploring. Start contains Your Monari, Monarium Codex, Bag, Journal & routes, audio and return-to-title controls. Battles retain their existing pause menu; field loadouts cannot be edited during combat.

Your Monari orders the current lead first with a gold border and LEAD MONARI badge, then other field partners, then reserves. This display order does not rewrite the underlying relay order. Changing lead immediately updates the menu, follower and team roster. The Start screen also identifies the lead and its current HP.

Summary shows current/max HP, level and level XP, Bond and Bond XP, six combat stats, starting Sync, Aura capacity, taxonomy, ability name and effect. HP uses the same level formula as Duel; other reference stats are those consumed by the existing combat calculations. Level strength and Bond/Sync modifiers still apply during damage resolution.

## Techniques

Each owned partner has a saved four-slot loadout under campaign `loadouts`, keyed by stable species ID. Older saves receive their original four techniques. Unchanged title/practice windows skip background save writes so they cannot overwrite a newer lead or loadout when closing. Choose Summary → Techniques → Change to equip a learned, compatible technique. Choosing a technique already equipped exchanges slots instead of duplicating its cooldown. Locked techniques remain visibly level gated; combat also enforces the requirement.

The compatible shared catalog supplies move records. The runtime registry includes supported Neutral body/paw attacks, Gloom Pulse, Gale Shear, Spark Knuckle and Prism Bolt, alongside each species' original four techniques. Anatomy and element compatibility apply. Uvee does not receive the paw-combination presentation. Unproduced signature/energy-blade choreography remains a documented record rather than an equip option. No new blade or tentacle animation is represented as completed.

Native move timings, costs, effects and collision behavior remain intact when moved to a different slot. Equipped choices are copied onto Duel actors and used consistently by the HUD, costs, cooldowns, AI notifications and contact calculations. Practice and enemy kits retain their original defaults. XP/Bond rewards never overwrite loadouts. Level-up results list newly available techniques.

## Codex and Bag

The Codex includes the nine released species with name/type/taxonomy search, All/Observed/Partners filters, research state, stats, ability, description and move records. Entries use stable species IDs and alphabetical display, without invented global species numbers or evolution chains. Missing evolution data says it is not yet documented. Astral Bloom is identified as Uvee's existing temporary battle form; its type remains Aether.

Bag is an explicit empty inventory in this checkpoint. It does not grant potions or pretend that item use, shops or capture supplies are implemented. Field stations remain the available healing mechanic. Inventory contents and item use are a later gameplay pass.

## Vocabulary enforcement

`v2/vocabulary.js` normalizes the common alternate spelling to Monari on the live display boundary, including dynamically added text, dialogue and accessible labels. It leaves asset URLs, save keys and typed input values intact. `tools/player-vocabulary.mjs` also rejects the alternate spelling in authored live source during builds. `AGENTS.md` records the official spelling for future contributors. Keep legacy internal identifiers and stored data compatible; fix the presentation instead of renaming assets en masse.

## Verification

`tools/rpg.test.ts` covers lead order/highlight, combat-aligned summaries, slot swaps, independent costs/cooldowns, loadout persistence/migration, level/anatomy gates, unavailable signatures, new-technique rewards, reordered Uvee defenses, Codex discovery/search, vocabulary normalization and build rejection of typos. Run it with the existing First Rift, progression, combat, Uvee, battle FX and campaign suites. Verify Start → team → summary → techniques, Codex filters and Bag on portrait and landscape mobile layouts.

## Version 3.5 (Dec 29, 2026)

- The field shows three buttons only: Interact, Run beside it, Menu above it. Everything else is in the menu.
- `v2/ui.css` is the look of every menu, duel and dialogue card; `v2/chips.js` is the one set of symbols and colours (power red, Aura blue, special amber, level violet, bond pink, HP green). Never draw a stat another way.
- Back is the left corner, close is the right corner, the title sits between them.
- Map: `mapView` in `v2/menu-views.js`. Battle records: `v2/records.js`, saved as `save.records` with wins and losses per level.
- Launch view: Settings, "Hide what you haven't found". Off for the demo. At launch `launchView()` should default to on; unmet people and Monari are then black silhouettes named "???".
- Lessons: four starting moves at 1, 3, 7 and 10, then one move every five levels from 15 (`v2/learnsets.js`). The energy swords come at 20. A move that already sits in a slot wakes up there and asks nothing.
- Official group name: **Crystal Beast** (Stone plus one more element), chosen by the creator.

## What a player sees, and what an admin sees (3.37)

- `launchView()` in `v2/viewer.js` is true for everybody without an admin account, guests included. Any new screen that lists Monari asks `isHidden(save, id, stage, open)` first.
- In the Codex, unmet Monari and later stages are black shapes without a name, with a count of how many are left (3.38). The shapes are pictures of their own (`v2/assets/hd/shapes`, made by `tools/hd-art/portraits/shapes.py`; run it after adding or redrawing a Monari), so the real drawing is never loaded before it was met. The map only says how many are left in a place. `save.seen` has the lines that were met, `save.seenStages` the highest stage that was fought.
- Practice uses `practicePool()`: six from the start, then everybody met in any save slot on the device. Moves and levels have no limit.
- An admin is an account with `{ "role": "admin" }` in its public metadata in Clerk (Dashboard → Users). It only changes what is shown. Settings then has "See it like a player".
- `tools/player-view.test.ts` checks all of this.

## How a name is said (3.41)

Under its name, every Codex entry shows the re-spelling with the loud syllable in capitals and a speaker that says it: `sayRow` in `v2/say.js`, `sayName` in `v2/say-aloud.js`, recordings in `v2/assets/say`. How they are made, and what a new Monari needs, is in `tools/say/README.md`. An unmet Monari has no page, so its name and sound stay a secret.

## The status ladder (3.41)

The status card in the menu is a button. `ranksView` in `v2/menu-views.js` draws every step of `LADDER` from Pillar down to Rookie, with what is still missing for each (`STEPS` in `v2/standing.js`). Pillars the player hasn't met are silhouettes without a name.

## The phone's own gestures (3.41)

`v2/hands-off.js` stops pinching, double tap zoom, text selection and dragging, and brings a zoomed page back. Fields are at least 16 px on a phone, because an iPhone zooms in on anything smaller. Use `touch-action: pan-x pan-y` or `none`, never `manipulation` (it allows pinching). Give something the class `can-copy` if its text should be selectable. The home bar and Siri belong to the system and can't be turned off by a web page; the battle controls stay 7 px clear of it.

## Landscape (3.43)

On a phone held sideways nothing is full width. Each window has its own width in the landscape block at the end of `v2/ui.css`, buttons are as wide as their words, and cards keep one height. A page with a picture uses two halves: `.split` with `.split-side` (picture, facts) and `.split-main` (tabs, lists). Give move cards and switches a fixed width instead of an auto grid: Safari measures a grid inside a button as if every chip had its own line.

## Changing moves (3.43)

`movePickerView` in `v2/rpg-views.js`, opened by "Change moves" or by tapping a move in battle. Step 1 shows the four slots, one picked. Step 2 lists every other known move with a "Use" button; tapping the card itself opens the move, with "Use in slot N" and the back button. The filter (All, Physical, Special, Support) only appears for long lists. The partner page lists only the moves still to learn. `tools/change-moves.test.ts` checks it.

Letters come out slightly wider on a real iPhone than in Chromium. A row that only just fits wraps there, so leave room: check with `letter-spacing:.35px` on the chips. The numbers on a move card never wrap (3.46).
