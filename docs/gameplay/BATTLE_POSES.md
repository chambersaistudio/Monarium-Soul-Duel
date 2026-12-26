# Battle poses and choreography

Every Monari except Umbrelet fights with sixteen drawn battle poses (`pose-a` and `pose-b`, eight each). Umbrelet keeps its own rig ([MOVE_RIGS.md](MOVE_RIGS.md)).

## The idea

- **The body belongs to the Monari.** `v2/choreo-tracks.js` says which poses each move uses and how the body travels: dash, gallop, roll, leap, glide, swim, burrow. Only use body parts the creature has. Miko is a kung fu mouse: closed fists and kicks, never open palms. Flarepaw is the palm striker.
- **The attack effect is shared.** `v2/fx/shots.js` draws blasts by element and shape (bolt, pair, wave, breath) and `v2/fx/strikes.js` draws contact hits by body part (punch, palm, kick, claw, bite, tail, wing, horn, stomp, body). Fire breath looks the same from any fire breather. One-off effects are for true signature moves.
- **Timing belongs to the move.** Hit poses snap in just before each contact, launch poses just before each release. Nothing in the choreography is read by collision, damage or the AI.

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

A pose may carry a motion and an effect: `a5.lunge.kick`.

## Making new poses

1. Draw two sheets of eight poses (four across, two down) on transparency, using the Monari's idle cel as the reference. The current set was made with Nano Banana 3 in ElevenLabs, 16:9, 2K, transparent background. Describe the anatomy first, then the eight poses.
2. Save them as `<masters>/a/<id>.png` and `<masters>/b/<id>.png`.
3. Run `python3 tools/hd-art/battle-poses/cut.py <masters> <id>`. It separates the figures by shape, matches the idle size and sets the feet on the shared ground line.
4. The build copies `tools/hd-art/battle-poses/keys` into the game. Pose `b1` is the ready stance, `a8` the hurt pose and `b8` the victory pose.
