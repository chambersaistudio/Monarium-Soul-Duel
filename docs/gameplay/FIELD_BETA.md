# First Rift field beta · November 29, 2026

The player is a newly appointed government-funded Field Bonder. Dr. Ellis introduces three consenting potential partners at the field station: Flarepaw, Droplet and Sproutodon. Research, rescue and investigating BondTech misuse give the assignment its purpose. Amari is a recurring NPC ally, with Umbrelette; Erix challenges the player with Uvee. The game remains an original beta side story, not a retelling of the anime.

## Playable loop

1. Meet the three partners, offer a partnership, and pass Renzo's field-readiness spar. Starters begin at level 5, Bond 3. Renzo restores the team after a win.
2. Travel from Starter Town to Soulwood Glade and Prism Coast. The journal also provides route travel after the spar. Tap the objective to follow a walkable path; the joystick cancels it.
3. Scout at habitat markers or walk through encounter grass. Automatic encounters require movement, a five-second entry grace, and 150–250 units of habitat travel. Leaving an encounter gives four seconds of grace. The player can decline encounters.
4. Win a wild duel and offer a partnership. One owned partner per species is supported in this beta. Repeated species encounters train the existing team without replacing its partner record. Up to four partners travel in the field team; further partners stay in reserve. The team screen changes lead and reserve assignments.
5. Stop the Obelisk Order operative's SoulSprite transport in Soulwood. Challenge Amari on the forest terrace and Erix on the coast. Field Bonder Sera offers another repeatable spar.
6. Return to Ellis to submit observed-species reports and restore every partner, including reserves. Regional field camps also restore HP. Complete the rescue and both rival assessments, then continue training and rematching.

| Habitat | Wild partners | Levels |
| --- | --- | --- |
| Soulwood Glade | Sproutodon, Pufflet, Miko, Voltkit, Flarepaw | 5–9 |
| Prism Coast | Droplet, Pangnor, Voltkit, Pufflet | 7–11 |

Seven species are currently catchable. All nine combat fighters remain in practice. Umbrelette and Uvee are signature rival partners rather than wild encounters. Amari and Erix start at level 10 and gain three levels per player victory, capped at 30, with gradually increasing Bond. Only their approved signature partner is deployed: larger canonical teams, evolutions and level-50 final encounters await the creator's individual references. Sera's spar scales from level 8 to 18. These bounds are beta tuning, not final franchise rules.

## Progress and combat

Field-team HP carries between duels and through Soul Relay; fainted partners need rest. XP and Bond XP follow the existing contribution rules, and technique unlocks remain level gated. Reserve partners do not receive free battle XP. Practice retains independent full-health fighters and cannot change campaign progress. Combat collision, speed, heavy armor, independent cooldowns, free Aura Step, visible Aura numbers, elemental matchups and restored detailed elemental VFX are retained.

Uvee remains Aether in both forms, vulnerable to Dark. Astral Bloom changes its appearance and grants the existing timed special-damage bonus; it does not change its type or grant immunity.

## Saves

`v2/campaign.js` validates and migrates the existing version-2 local save. Legacy Amari saves become Field Bonder saves while retaining Umbrelette, other owned partners, levels, XP and Bonds. Legacy completed Renzo checkpoints open the regional routes. The map position resets safely to town only for old campaign formats. New saves retain their region and position.

Progress saves to browser localStorage using the existing key plus a previous-write backup. The journal supports JSON export/import with a confirmation before replacement. Invalid imports cannot replace the current save. When storage is unavailable, the player is prompted to export a backup. Saves are local to the browser/device/origin. A stable preview hostname preserves the origin between releases; a new deployment hostname does not share localStorage. Cloud accounts, multiplayer, shared-world presence and server-authoritative PvP are not implemented.

## Asset outlines

`v2/cel-outline.js` contains an explicit opt-in list for supplementary outlines: Sproutodon, Umbrelette and Pangnor receive three source pixels. Every other design, including normal Uvee and Astral Bloom, uses its existing source outline. Unknown future designs default to no supplementary stroke. The same policy applies to idle, combat and follower poses; it does not modify the source artwork. Review incoming source art before adding an entry.

## Production provenance

The two region backdrops and two new incidental Bonder designs were generated with the built-in image model for this beta. Their names and visual details are proposed demo material rather than locked canon. Existing Amari, Erix, player, Ellis, Renzo and all Monari assets are reused. Sera and the Obelisk operative wear a Bontech glove with four soul orbs. No soul-bond chest summoning is portrayed as a technology effect.

Generation briefs:

- Soulwood: vibrant hand-painted anime 2.5D top-down forest map, no pixels, no text, no characters, 3:2 canvas. Broad connected clearing and walkable paths, entry at lower center, forest grass habitats, stone terrace at upper left, Order supply platform to the east, small field camp southwest; preserve clear floor space.
- Prism Coast: matching anime coastal map, no text or characters, ocean along the right edge, broad connected land across the left four-fifths, lower-left entry, coastal grass, upper-right stone observation terrace and stairs, southwest field camp.
- Sera: individual transparent full-body anime Bonder, brown skin, curly hair, yellow field jacket and teal scarf; white Bontech glove with a diamond device and exactly four soul orbs. Corrected glove pass used as final.
- Obelisk operative: individual transparent full-body anime Bonder, dark navy/red uniform, mask, cloak, white Bontech glove with exactly four soul orbs. Corrected glove pass used as final.

Reviewed source art is retained in `tools/hd-art/field-beta/sources/`. `node tools/hd-art/field-beta/export.mjs` exports the 1536×1024 world backdrops, 320×480 transparent NPC cels with a shared ground anchor, and 512×512 portraits. There is no sheet slicing. The current player locomotion cels are reused; a new video-based playable-character walk/run pass remains a separate production task.

## Verification

Run `node --import tsx --test tools/first-rift.test.ts tools/progression-codex.test.ts tools/combat-rules.test.ts tools/uvee.test.ts tools/battle-fx.test.ts tools/campaign.test.ts` and `VITE_ENABLE_ADMIN=true npm run build`.

The campaign suite covers all starter gates, legacy migrations, four-party/reserve rules, duplicate safety, persistent active/bench HP, practice isolation, encounter distributions and grace, every pair of region landmarks at 30/60 FPS, assignment flags/rival scaling, research submission, save reload/backup/import rejection, reviewed outlines and asset formats. Verify story and duel screens in portrait and landscape on the deployed preview.
