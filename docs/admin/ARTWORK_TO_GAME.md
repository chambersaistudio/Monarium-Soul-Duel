# Monarium artwork → Codex → playable assets

## Creator workflow

Upload art into [Incoming Monari](https://drive.google.com/drive/folders/1u-G3bUvoIzwhGkHEZ1BkWyhSPYyR3Ftc).
One creature or evolution sheet per image is fine; no spreadsheet entry is needed
for a new design. Ask the connected development agent to process the folder.
The agent handles visual review, naming, classification, stats, compatible ability
and move selection, and asset production/integration. An optional note can lock a
name, personality or mechanic. Existing artwork text and approved lore take priority
unless the creator changes them.

This is an **on-demand agent workflow**, not a deployed background Drive watcher.
The game has no inherited access to the creator's private Drive. The browser's
shared-catalog helper uses profile metadata; it does not call a vision model.
Paid generation is not triggered by opening a folder or scanning a batch.

## Verified sources

Source identifiers are recorded in `data/monari-intake/drive-sources.json`.
On November 28, 2026 the connected agent read:

- The original Codex spreadsheet (Umberlette evolution placeholders).
- The Codex document (Bamburo → Bamburai, branching Verdanyx/Thornyx).
- Incoming Monari / Batch_001 / evolution_sheets and standalone_images.
- The checked-in 41-entry intake dataset and all 20 matching source images.

The last item means file inventory/readability verification, not a claim that
all images have undergone visual design review. Miko and Mirox were visually
reviewed against their shared sheet; the other 39 entries remain queued for review.
The source Codex documents and sheet have not been overwritten.

## Processing contract

1. List Drive pages fully and recurse within the selected intake folder. Compare
   Drive IDs/modified times to the provenance manifest. Download changed images
   into `public/assets/monari/_incoming/<batch>/`, preserving source references.
2. Scan local files. SHA-256 keys deduplicate identical new uploads and make reruns
   repeatable. Existing evolution stages remain separate records even when they
   share a sheet. A changed image invalidates its previous visual review.
3. Inspect the actual image. Separate evolution stages; preserve existing names.
   Describe visible limbs, mouth, wings, armor, roots and casting origins. Infer
   role with evidence; do not assign limbs merely from element/taxonomy.
4. Draft the design using `src/data/codex/sharedBattleCatalog.ts`. Choose one
   compatible shared passive and a shared level learnset. Extend the catalog when
   a reusable missing move is needed. Unique/hidden abilities default to none.
   The seven-stat suggestion budgets are 420/510/600 for stages 1/2/3, preserving
   the source's stat distribution. These are proposals, not source replacements
   or rarity bonuses. Evolution methods and move effects need authored review.
5. Record reviewed capabilities, observations and the source SHA in
   `data/monari-intake/reviews/<batch>.json`. Run the scanner to produce the
   production queue. It includes anatomy-specific move choreography and blockers.
6. Use the current image/cel workflow for battle motions. Produce separate
   transparent PNG cels; bake WebP runtime copies. When necessary, use the approved
   Seedance 2 480p → select take → FAL 1440p upscale workflow. Do not upscale rejected
   takes. No follower walk/run is required for new Monari by default.
7. Verify portrait and battle cels: 512×512, common foot anchor (256,450), eight
   frames per clip, at least four distinct poses, actual transparent and visible
   pixels. Inspect silhouette, scale, feet, contact timing and attack origin.
8. Register the completed creature's data, effects, frame loading and encounter or
   practice route. Run gameplay/mobile checks and publish the code. Mark `in_game`
   only after the runtime can actually spawn it. A Codex database approval alone
   does not register a playable fighter.

## Commands and outputs

```bash
npm run codex:scan -- public/assets/monari/_incoming/batch_001 \
  data/monari-intake/batches/batch_001.json \
  data/monari-intake/production/batch_001.json \
  data/monari-intake/reviews/batch_001.json
npm run codex:verify-assets -- v2/assets/hd/flarepaw
npm run test:progression
```

The committed queue has 41 records, 20 readable source images, zero missing
sources and two visually reviewed designs. None of these 41 are advertised as
newly playable. They still need individual cels, matching effects and runtime
registration. The scanner makes no provider submissions and cannot spend credits.

`/admin/monari-intake` now shows compatible shared ability alternatives, a leveled
move pool, a button to apply those suggestions, and an exported production brief.
The apply action changes the working entry; Save persists it using the existing
backend/local mode. Source names, lore and stats are not silently replaced.

## Current limits

New species still need their matching effects and game registration after asset
production; the existing battle renderer has three authored starter effect sets.
There is no automatic paid generation worker, OAuth Drive watcher or unattended
publisher in this change. Agents can execute these steps with connected tools,
using the queue to resume without renaming reviewed creatures or regenerating
approved assets. Do not treat the queue as proof of paid-job submission.
