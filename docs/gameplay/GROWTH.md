# Growth: levels, moves, abilities, stages

How a Monari gets stronger in First Rift, and where each part lives. Numbers are First Rift balance and may be tuned. The full, current lists are in [docs/database](../database/README.md) and at `/admin/database`.

## Learning moves

- Every Monari has its own move list, learned between levels 1 and 70 (`v2/learnsets.js`): the four natives, then one lesson every five levels from 15.
- The four natives come at 1, 3, 7 and 10. Its own mastery moves always make the list (`v2/mastery-moves.js`). Three or four lessons come from other elements (`v2/coverage.js`); shared moves of its own element fill the rest.
- The rule for other elements (the creator, Dec 29): the body must be able to do it and its nature must make sense of it. Voltkit has claws, so he digs and rakes; he never breathes fire. Like Charizard learning Dragon and Thunder Punch.
- A new move opens a prompt after the duel: put it in one of the four slots, or keep the current moves. Nothing is ever forgotten.
- Your Monari > Summary > Moves shows the whole list with levels, what is locked and what is equipped.
- Saves from before the levels moved keep every move already learned (`save.known`).
- A win against an equal is worth about a third of a level at any level: roughly 125 even wins from 5 to 50. Wild Monari and bonders keep pace with the player, up to a limit per region.

**To add a move**: one row in `v2/mastery-moves.js` (rules, words and body poses together), then `npm run codex:database`. The tests check that it connects, that the poses exist and that the database is up to date.

## Abilities

Three per Monari, one active: from the start, at level 12, and at bond level 6 (`v2/abilities.js`). An ability is data: `modifiers` (always), `while` (as long as something is true) and `on` (when something happens). The words on screen come from the creator-facing description; `effectLines()` spells out the exact rule.

## Stages

Terms follow the Monarium Bible.

| Term | In the game |
|---|---|
| Evolution | A level opens the next stage for good (20 and 40). |
| Ascension | Step up to an open stage during a duel, whenever it is ready. Costs no Aura; drains Sync while it lasts. Clean hits, guards and dodges win Sync back. |
| Reversion | Step back by choice after a few seconds. If Sync runs out it happens by itself, with exhaustion. |
| Soul Anchor | The stage a partner rests in, starts in and returns to. Chosen on the Stages tab, changeable at any time. No drain, but a high anchor recovers Aura slowly and is a bigger target. |

A stage is drawn from its own sheets of the same poses its young form uses, so every move works in every stage. To add one: draw the sheets (see [BATTLE_POSES.md](BATTLE_POSES.md)), add the id to `STAGES` in `cut.py`, run it, set `true` in `v2/stages.js` and add a size in `v2/battle-scale.js`.

Playable now: Mirox, Volkrax, Volkarax, Galefang, Tempestik, Noxvane. The other stages on the creator's evolution sheets are listed in the game as known, with battle art to come. No stage is listed that is not on a creator sheet.

Astral Bloom stays what it was: a passing state of Uvee, not a stage.

**Why change mid-duel at all?** A stage reached by Ascending hits harder than the same stage used as an anchor (+18% for every step above the anchor), and Aura keeps coming back as fast as in the stage the partner started in: whoever climbs from stage 1 has full Aura recovery in stages 2 and 3 too (creator, Jan 2; before that each step cost 12 Aura and recovery fell to a quarter, so nobody had Aura left for the moves up there). The price is Sync: run out and the partner is tired for three seconds. A high anchor is steady and never runs out, but Aura comes back slower all duel and the body is a bigger, slower target. `evolveCompare()` shows both sides on the evolution card and the Stages tab.

## Weather

Rain and sunlight last 12 seconds and change how elements hit (`v2/weather.js`). A few moves bring them and a few abilities live off them.

## Balance check

`node --import tsx --import ./tools/balance-dom.mjs tools/balance-sim.ts roster|ability|stage|natives` plays the same simple fighter on both sides, so only the thing under test differs.

## Battle forms (3.7)

Some Monari have two bodies for one stage of life: Thundrileon (Speed Form, Attack Form) and InferX (Ravager Form, Reaper Form). In `team-lines.js` the second one is a stage with `form: true`, its own `rule` and its own `level`. Changing between them is a **Form Shift**: free, no Sync drain, two seconds before the next. It never counts as a step up. A stage can also carry `stats`, multipliers that lean its line's numbers another way: Mueclis gives up some special attack for a real punch.

## Elements by stage and genders (3.8)

A stage can carry `elements`: Lavyke is Fire and Volkrax is Fire and Stone, Droplet is Water and Frostrend is Water and Ice. `elementsAt` and `asStage` in `v2/stages.js` answer for one stage; a stage without its own keeps the one before it. Attacks still use the element of the move.

`v2/genders.js`: male, female or no gender, for each partner. It never changes a number. Wild Monari are one or the other when you meet them.

The Codex counts every stage of every element (`DEX_ELEMENTS` in `v2/rpg.js`) and shows one element at a time.

## Items (3.7)

`v2/items.js`. Seven items, nine of each at most. Road items work from the bag; one item a duel, and a clean hit while it is being used means it stays in the bag. They lie on every map, come from beaten Bonders, from Dr. Ellis on the first day and from Tamara's lesson.
