# First Rift survey expansion · v2.6

Ten first-stage species are selected from `data/monari-intake/batches/batch_001.json`: Sparail, Budzap, Bloomfawn, Duskhare, Chipcub, Glintcub, Lavyke, Nimbli, Zapolotl and Lambeau. The source records are drafts. The creator explicitly authorized complete draft designs as a fallback; this release does not promote them or change Codex approval state. Names, types, anatomy, ability names and first-stage identity come from the existing entries and visually inspected evolution sheets. Battle values and concrete passive effects in `v2/survey-species.js` are First Rift balance proposals. No evolution is activated or invented.

| Route | Wild species | Bonders | Levels |
| --- | --- | --- | --- |
| Sunpetal Meadow | Budzap, Bloomfawn, Glintcub, Sparail, Pufflet | Iris, Sera | 9–13 |
| Cinder Ridge | Chipcub, Lavyke, Sparail, Pangnor, Flarepaw | Niko, Renzo | 12–17 |
| Aether Fen | Nimbli, Duskhare, Zapolotl, Lambeau, Droplet | Lea, Obelisk scout | 14–19 |

All five field regions can be visited from Start → Journal & routes after Renzo's original readiness spar. Soulwood connects to the meadow; the meadow connects to the ridge; the ridge connects to the fen; the fen connects to the coast. Rest markers restore the whole collection. Movement encounters and deliberate Scout encounters use the same weighted tables. Habitat locations are listed in Codex entries.

Sera, Iris, Niko, Lea, ridge Renzo and the fen scout each track separate wins. Their levels rise by three per victory to a cap of 40. They add a partner after every two wins, reaching four after six wins. A loss does not escalate them. Their next lineup is shown before accepting a duel and in the journal. Amari and Erix retain their separate counters and level-30 cap; after two wins, each gains a second established partner (Bloomfawn for Amari, Voltkit for Erix). Additional unconfirmed rival teammates and evolutions remain unassigned.

Duel takes an explicit enemy roster. KO transitions automatically select the next healthy partner on either side. Spent HP, Aura and cooldowns stay with each fighter. Old projectiles clear when a new partner enters; both sides reset to the battle line during the short send-out pause. A battle ends only when a whole side is out of healthy partners. Manual Relay still allows proactive changes. Whole-team rewards add a bounded 25% XP per extra opponent, up to 75%, for contributing partners. Observed opponents and each bonder's wins persist through the existing save/backup/import system. Legacy Sera victories migrate from the old aggregate counter.

Bloomfawn's Forest Blessing and Nimbli's Aether Whisper heal the active caster once at their authored contact point. They cost Aura, use an individual ten-second cooldown, can be interrupted before contact and cannot exceed max HP. Forest Heart boosts restorative power 15%. Leaf Guard and Luminos Veil reduce guard chip by an additional 35% and retain guard costs/drain. Every displayed passive modifier is implemented. AI avoids healing at full health.

## Artwork and reproducible frames

New source key poses are individual transparent WebP files under `tools/hd-art/survey-expansion/keys/`: `<id>-neutral.webp` and `<id>-attack.webp` for all ten IDs. They were made with the built-in image generation tool using each original Codex sheet as the neutral design reference and the generated neutral sprite as the attack reference. No CLI image model was used. Production prompts and source provenance are recorded in `tools/hd-art/survey-expansion/art-production.json`.

`tools/hd-art/survey-expansion/export.mjs` renders 560 individual 512 × 512 combat cels and ten portraits from those versioned key poses. Vite generates them before dev or production builds. Generated folders are ignored by git; a clean checkout recreates them from source poses. Each action has its own anticipation, attack/cast, guard, recoil or recovery pattern, with a shared foot anchor and generous margins. The pipeline never slices a sprite sheet. The optional legacy master-sheet artist ZIP remains limited to its original designs and is generated with `MONARIUM_EXPORT_MASTER_SHEETS=true npm run build`. Normal game builds omit that unused large export; all species still ship as individual cels and compact activity ZIPs. The ten species are registered with ZIP distribution, runtime loading, frame editing and appearance controls. Extra outline defaults to zero because these renders already have dark contours.

Three generated world maps are versioned at `v2/assets/hd/world/{sunpetal-meadow,cinder-ridge,aether-fen}.webp`. Iris, Niko and Lea are original demo NPCs with full-body and portrait files at `v2/assets/hd/bonders/<id>/`. Each wears a four-orb Bontech glove. Procedural effects in `v2/battle-art.js` add distinct feather blades, static petals, floral leaves, shadow crescents, rock shards, solar sparks, lava flames, Aether motes, electric water and foam around collision-owned attacks. Those effects do not determine damage or manufacture hits.

The shared art API registry accepts all twenty designs (nineteen species plus Uvee's Astral Bloom form). The existing admin password and publishing revision checks apply to the new designs as well.
