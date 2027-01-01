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

## Sharpness, outline and pictures (Dec 29)

- Battle cels are 768 x 768 (`CEL` in `cut.py`), cut close to the size they were drawn at. The drawing code scales by proportion, so 512 and 768 both work.
- Everyone wears the same black line. `missing_line` measures the line a drawing already has and `ink` adds only what is missing, so it comes out equal on screen for a small Wispiki and a big Volkarax. Map and starter clips get the same through `THIN` in `v2/art-settings.js`.
- `FINISHED` in `cut.py` lists the drawings that already come with the right line, so only a hair is added. Flames and water need this: extra ink makes them heavy.
- `tools/hd-art/portraits/cut.py` makes `portrait.webp` (512, head) and `art.webp` (768, whole body, for the Monari list) from the clean drawings. Mirox, Galefang and Noxvane use their ready pose.
- New drawings: GPT Image 2.6 Sunburst for portraits and single pictures, and for pose sheets too (see 3.8 below), always saved as WebP.

## Playful Illusion

Wispiki, Vexmaki and Malakuro have six ghost drawings each (`v2/assets/cinema/quick/<skin>/g1-g6.webp`: grin, laugh, run, gather, leap, claw), cut with `quick.py ghosts <folder>`. The Soul Burst movie is `illusion` in `v2/cinema/quick.js`. In the fight, `copies: n` on a move or `burstSpec` makes silhouettes rush in with the real one, and a boost with `decoys: n` leaves illusions that each take one whole attack (`v2/illusions.js` draws, `duel.js` decides). Soul Bursts and ground attacks are never fooled.

## Redrawing an older design (Dec 29)

The creator's older designs have no bold outline and sometimes washed-out colour. The order that worked for Shadynt, Voltigra, Vivix and Glacia:

1. One Sunburst picture from the original: whole body left, large bust right, vivid colour, near-black outline. For a sheet with several stages, one picture per stage.
2. Two Nano Banana 3 pose sheets from that picture, not from the original.
3. Everyone faces right. A pose drawn facing left goes in `MIRROR` in `cut.py`; a whole picture facing left is flipped before `portraits/cut.py`.
4. Body, tail and limb count are written out in every prompt (Shadynt has one eye and no arms, his grown forms have two arms and no legs).

## Everything with Sunburst (3.8)

The creator prefers the vivid colour of GPT Image 2.6 Sunburst. Nano Banana 3 is not used for characters any more.

1. Crop one stage out of the creator's sheet, alone.
2. Sunburst, high quality, 1:1, 1K, transparent: one clean solo picture. `portraits/cut.py cards` turns it into `portrait.webp` and `art.webp`.
3. Sunburst, high quality, 1:1, 4K, transparent, from that picture: the sheet of sixteen in the order below. Write that every figure looks and moves toward the right edge. Medium quality comes out duller and often faces left.
4. `split.py`, `cut.py`, `quick.py`, then the eyes in `v2/cinema/quick.js`, the size in `v2/battle-scale.js` and a line in `.gitignore`.

Flarepaw and Sproutodon were redrawn this way, so their old everyday clips are never shown (`REDRAWN` in `v2/frame-cache.js`).

Tidelet and Tidelash carry water blades (`v2/fx/water-blades.js`). They are drawn in code from a table of where each paw is on each pose, for any move with `blades` (a number above 1 is how far they stretch) and for the Soul Burst.

## One sheet of sixteen (3.7)

New lines and grown stages are drawn on one 4 x 4 sheet (4K, transparent, 1:1) from the creator's picture, always in this order: a1 crouch, a2 main strike, a3 run or glide, a4 hop, a5 tail or turn, a6 gather, a7 guard, a8 hurt, b1 ready, b2 second strike, b3 slam or kneel, b4 spin, b5 cast, b6 to the sky, b7 dive, float or overhead, b8 win. `split.py` makes the two masters, `cut.py` cuts them. Because the order never changes, a body type in `v2/line-kit.js` (`claws`, `fists`, `kicks`, `beast`, `winged`, `baby`, `float`) gives a whole line its tracks, and `GROWN` gives an evolution whose body moves differently its own.

`quick.py portraits <masters> <skin>` cuts the small picture from the ready pose with the box in `HEAD`; the same box makes the Soul Burst close-up, and `EYES` in `v2/cinema/quick.js` marks the eyes on it.

## Four poses per picture, and clean edges (3.21)

- Inferlore, Arachnixor and Flarepaw are drawn four poses at a time (Sunburst, high, 1:1), so every pose has the size of a whole sheet of eight before.
- Keep the edge the picture came with. Cutting along a hard threshold and smoothing afterwards leaves steps and blunt flame tips. A soft glow is removed by stretching the alpha (96 to 236), never by a mask.
- `ink` in `cut.py` measures the added line on a four times finer grid.
- Inferlore fights with closed fists and kicks: `a2`/`c1` and `b2`/`c2` are his straights, `c3` the uppercut, `c4` the kick, `a5`/`b4` the spinning kick, `b5` his open mouth. Arachnixor never lands: `a1` is a flying kick, `a5` stabs with both spider legs, `b3`/`b7` dive.

## A whole batch at once (3.26)

The 49 stages of `v2/wild-lines.js` were made in one go, two pictures each (Sunburst 2.6, high, $0.0725 a picture):

1. A solo picture from the creator's sheet, transparent, facing right. Describe it as "the same original creature"; the words "official game art" can trip the provider's safety check.
2. The sheet of sixteen poses from that solo. Sunburst 2.6 answers at 1024 px even when 4K is asked for, so `tools/hd-art/sharpen.py` (Real-ESRGAN's anime model, runs on this machine, costs nothing) makes it four times larger before `split.py`. Do not buy bigger pictures instead.
3. Remove loose speed lines first: keep only the sixteen biggest shapes. A soft glow round a whole sheet is cut off by raising its alpha floor.
4. `split.py`, `cut.py`, then `scale` from the new `pose-b/01.webp` into `v2/battle-scale.js`, `portraits/cut.py cards`, `stroke/apply.py`, `install.mjs`, `anchors/mouths.json` + `anchors/measure.py`, `cinema/quick.py` and the eyes.

## Extra sheets and signature moves (3.27)

Noctfel, Peblune and Ferrimantis have four more poses (`pose-c`), drawn four to a picture. `cut.py` sizes them with `SCALE` (Noctfel .52, Peblune .69), so they match the other two sheets. A move picks its poses in `CREW_STAGED` (`v2/crew-lines.js`), and `v2/fx/signature.js` draws what it holds: shadow claws, the spinning-top wind, the two stars, the blade arcs.

A move with `patient: true` keeps its wind-up instead of launching on the tap. Only the last lessons and Celestial Judgment have it.

An awakened skin (`AWAKE_SKINS` in `v2/stages.js`) needs everything a stage needs, including its line in `STAGES` of `cinema/quick.py`, or its Soul Burst has no close-up.

## Redraws and extra poses (3.29)

Drawn with GPT Image 2.6 Sunburst in the official style ([ART_STYLE.md](ART_STYLE.md)): Frostrend, Glaciarion, the Lavyke line, the Mosslet line, Flora Vivix, Zephyrael, Halotus, Aquarion and Tidelash. All sixteen poses, portraits, anchors, eyes and cinema art were replaced together.

- The bottom row of a 3-3-2 sheet comes out bigger than the rest. Even it out before cutting, or the body grows when it guards, gets hit or wins.
- Lavyke's ready pose stands tall like the other dragons. The crouch is only `a1`.
- No breath, claw streaks or water in the drawings: the game draws those.
- Tidelash `b2` is a rising slash now, not a kick. Its water blades start at the hands listed in `PAWS` in `v2/fx/water-blades.js`.
- Thundrax has a "c" sheet with his own tail in both hands as an axe. Lunaire has one for Black Hurricane and Obsidian Dive. These poses are only used by moves of that body.

## 3.32

- A `pose-c` folder always needs all eight files: with fewer, the loader stretches the ones that are there over eight slots and shows the wrong drawing. Mu and Mueclis repeat 1–4 as 5–8.
- Anything breathed out comes from a drawing with the mouth open and the arms out of the way: `b5`, or `c5` (Pyrotorch) and `c7` (Inferlore). Its mouth goes under `MOUTH` in `anchors/mouths.json`.
- Sea of Lava has its own eight drawings (`c1` crouch, `c2` push-off, `c3` wings down, `c4` breath in, `c5`/`c6` wing beats, `c7` glide, `c8` landing), staged by `skyPose` in `v2/choreo.js`.
- Staging for one body only goes in `BY_HAND` in `v2/choreo.js`. Inferlore folds his arms only between attacks (`unfolded`).

## 3.34

- Umbralord: b7 claw held low (the pouncing drawing is deleted), c1 hovering, c2 hovering with the sword, c3 arms crossed in the air, c4 arms thrown open, c5 lunge in the air, c6 landing, c7 (and c8) the slash that lets go. Sheet t is his wings of dark Aura, not poses: t1 raised, t2 spread, t3 beaten down, t4 folded; their root is at (384, 440) of 768. Where his back is in each pose: `BACK` in `v2/fx/wings.js`.
- Umbrevane: b7 claw held low, c1 to c8 the slash. Umbrelet: b2 claw held low, c1 to c8 the slash.
- Verdantis: the usual sixteen, and sheet c is one full turn on its toes (front, right, back, left, twice).
- Malakuro: c1 points the staff, c2 lifts it, c3 plants it, c4 sweeps it up, c5 twirls it, c6 chops, c7 closes his fist, c8 sits in the air.
