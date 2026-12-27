# Growth: levels, moves, abilities, stages

How a Monari gets stronger in First Rift, and where each part lives. Numbers are First Rift balance and may be tuned. The full, current lists are in [docs/database](../database/README.md) and at `/admin/database`.

## Learning moves

- Every Monari has its own move list, learned between levels 1 and 50 (`v2/learnsets.js`).
- The four natives come at 1, 3, 7 and 10. Its own mastery moves come around 15, 28 and 45 (`v2/mastery-moves.js`). Shared element moves fill the levels in between.
- A new move opens a prompt after the duel: put it in one of the four slots, or keep the current moves. Nothing is ever forgotten.
- Your Monari > Summary > Moves shows the whole list with levels, what is locked and what is equipped.
- Saves from before the levels moved keep every move already learned (`save.known`).
- A win against an equal is worth about a third of a level at any level: roughly 125 even wins from 5 to 50. Wild Monari and bonders keep pace with the player, up to a limit per region.

**To add a move**: one row in `v2/mastery-moves.js` (rules, words and body poses together), then `npm run codex:database`. The tests check that it connects, that the poses exist and that the database is up to date.

## Abilities

Three per Monari, one active: from the start, at level 12, and at Bond 6 (`v2/abilities.js`). An ability is data: `modifiers` (always), `while` (as long as something is true) and `on` (when something happens). The words on screen come from the creator-facing description; `effectLines()` spells out the exact rule.

## Stages

Terms follow the Monarium Bible.

| Term | In the game |
|---|---|
| Evolution | A level opens the next stage for good (20 and 40). |
| Ascension | Step up to an open stage during a duel, whenever it is ready. Costs Aura, then drains Sync. Clean hits, guards and dodges win Sync back. |
| Reversion | Step back by choice after a few seconds. If Sync runs out it happens by itself, with exhaustion. |
| Soul Anchor | The stage a partner rests in, starts in and returns to. Chosen on the Stages tab, changeable at any time. No drain, but a high anchor recovers Aura slowly and is a bigger target. |

A stage is drawn from its own sheets of the same poses its young form uses, so every move works in every stage. To add one: draw the sheets (see [BATTLE_POSES.md](BATTLE_POSES.md)), add the id to `STAGES` in `cut.py`, run it, set `true` in `v2/stages.js` and add a size in `v2/battle-scale.js`.

Playable now: Mirox, Volkrax, Volkarax, Galefang, Tempestik, Noxvane. The other stages on the creator's evolution sheets are listed in the game as known, with battle art to come. No stage is listed that is not on a creator sheet.

Astral Bloom stays what it was: a passing state of Uvee, not a stage.

## Weather

Rain and sunlight last 12 seconds and change how elements hit (`v2/weather.js`). A few moves bring them and a few abilities live off them.

## Balance check

`node --import tsx --import ./tools/balance-dom.mjs tools/balance-sim.ts roster|ability|stage|natives` plays the same simple fighter on both sides, so only the thing under test differs.
