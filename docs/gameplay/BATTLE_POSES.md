# Battle poses and choreography

Every Monari fights with sixteen drawn battle poses (`pose-a` and `pose-b`, eight each), and so does Uvee's Astral Bloom (`uvee-astral`). Some have more sheets: `c` extra poses, `r` a run cycle, `s` a sword, `t` Umbrelet conducting his tails. The six Umbra Tails themselves are drawn in code ([MOVE_RIGS.md](MOVE_RIGS.md)).

## The idea

- **The body belongs to the Monari.** `v2/choreo-tracks.js` says which poses each move uses and how the body travels: dash, gallop, roll, leap, glide, swim, burrow. Only use body parts the creature has. Miko is a kung fu mouse: closed fists and kicks, never open palms. Flarepaw is the palm striker.
- **The attack effect is shared.** `v2/fx/shots.js` draws blasts by element and shape (bolt, pair, wave, breath) and `v2/fx/strikes.js` draws contact hits by body part (punch, palm, kick, claw, bite, tail, wing, horn, stomp, body). Fire breath looks the same from any fire breather. One-off effects are for true signature moves.
- **Timing belongs to the move.** Hit poses snap in just before each contact, launch poses just before each release. Nothing in the choreography is read by collision, damage or the AI.

## How a move is delivered

`v2/move-type.js` reads the type from the move's real numbers, so a label cannot promise something the move does not do.

| Type | What it does |
| --- | --- |
| Run-up | Runs in and hits up close. |
| Counter | Holds its ground (`travel: 0`) and stays live for .30 s. Misses a standing opponent. Hits one who is running in for 1.35x damage and always stops them: "COUNTER!". |
| Mid-range | Holds its ground, melee reach covers the arena (Umbra Barrage). |
| Long range | A projectile. |
| Ground strike | Hits the spot where the target stands. |

Every kit has a run-up, a counter and something from range (tested). A basic attack is what the body can do without powers, so it is Neutral, unless the body is its element (Flarepaw, Uvee, Umbrelet and a few more in `NATURAL_BASIC`). A move's name must match what the body does.

## Archetypes

`v2/archetypes.js` sets who fights physically, specially or both. A specialist's natural moves match its archetype and it can only learn a few off-type moves. Attack and Special Attack were moved toward the archetype with their total kept.

| Archetype | Monari |
| --- | --- |
| Physical | Miko, Droplet, Pangnor, Sparail, Chipcub, Duskhare, Lambeau |
| Special | Sproutodon, Pufflet, Uvee, Budzap, Bloomfawn, Nimbli, Zapolotl |
| Balanced | Flarepaw, Umbrelet, Voltkit, Glintcub, Lavyke |

Soul Bursts use Attack for physical fighters and Special Attack for special ones.

## Reading a track

`wind-up | travel | anticipation | hits | recovery`, for example Pangnor's Iron Roll:

`a7 b3 | a3 roll | a3.roll | a3.roll.body | b3 b1`

A pose may carry a motion and an effect: `a5.lunge.kick`. `s6.hop>s7.slam.blade` leads into the hit with another pose. `r run` plays the run cycle.

## Move animator

`/admin/animator` shows every move as its poses in order. Swap, add or remove a pose, play it at half or quarter speed. Changes are saved on that device (`v2/pose-edits.js`, `monarium:pose-edits:v1`), play in that device's game, and can be copied as text to put into `choreo-tracks.js` for everyone. A change that no longer fits the art is ignored. To clean up a drawing itself, open it in `/admin/frames`.

## Making new poses

1. Draw two sheets of eight poses (four across, two down) on transparency, using the Monari's idle cel as the reference. The current set was made with Nano Banana 3 in ElevenLabs, 16:9, 2K, transparent background. Describe the anatomy first, then the eight poses.
2. Save them as `<masters>/a/<id>.png` and `<masters>/b/<id>.png`.
3. Run `python3 tools/hd-art/battle-poses/cut.py <masters> <id>`. It separates the figures by shape, matches the idle size and sets the feet on the shared ground line.
4. Sproutodon's faces: `tools/hd-art/battle-poses/faces.py` replaces all his angry poses with friendly redraws. Only the ground smash (`c1`–`c5`) keeps the mean face, by creator direction. His guard `b7` is the original crossed-arms block (`guard/04`), also by creator direction.
5. The build copies `tools/hd-art/battle-poses/keys` into the game. Pose `b1` is the ready stance, `a8` the hurt pose and `b8` the victory pose.

## Grown stages

A stage needs the same sheets as its young form, in the same order. Draw them from the grown design alone and describe the poses in words: with the young form's sheet as a second reference, the drawing keeps baby proportions. References are `refs/stage-*.jpg`. `cut.py` keeps one body size across a stage's sheets and also cuts the portrait.
