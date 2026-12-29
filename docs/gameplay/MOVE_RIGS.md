# Move rigs · code-driven attack choreography

Started December 4, 2026 with Umbrelet. A rig is an optional per-species module in `v2/fx/` that draws a move's moving parts in code, on top of the approved body cels.

## Why

Eight cels per action are enough for a body pose, but not for a limb that has to reach the opponent or a blade that has to swing smoothly. A rig keeps the approved cels as key poses and draws claws, tentacles, weapons and debris at the display frame rate, aimed at the target's real position.

- `v2/fx/kit.js` — shared primitives: slash trails, shadow limbs, bursts, rings.
- `v2/fx/umbrelet.js` — Umbrelet's choreography. One function per move family.
- `v2/fx/index.js` — registry. A species without a rig keeps the stock effects in `battle-art.js`.

Rigs are pure functions of the action clock. They never decide hits: collision, damage and position stay in `duel.js` and `combat-rules.js`. A rig may draw behind both fighters (`back`) and in front (`front`), tint speed ghosts during a melee rush, and lift a target that the simulation says is held.

## Anatomy rule

Every effect starts from a body part the species has. Umbrelet has three talons per hand, a barbed tail, six shadow tentacles from its back and a manifested dark blade, so its rig draws three-talon rakes, six limbs and one blade. Nothing fires from a part it lacks.

## Umbrelet

| Move | Body cels | Drawn by the rig |
| --- | --- | --- |
| Basic strike, Shade Claw, Rising Crescent, Eclipse Rend | existing | Three-talon trails, alternating direction on basics; talon scars on the target |
| Savage Claw Combination | approved claw take (1034), cleaned copy | Down rake then up rake, crossing scars |
| Umbra Barrage (`umbrelet-six-tentacles`) | sheet t: `t4 t3 t2>t3` | Six Umbra Tails strike three times, two at a time and then all six |
| Umbra Cocoon (`umbrelet-coil-guard`) | `t8` | Six tails close into a cocoon around the body: his block |
| Umbra Throw (`umbrelet-umbral-grasp`, Lv. 7) | `t5 t6 t7` | A counter: the tails catch someone who comes close, hold them overhead and throw them back to their own side |
| Dark Blade (Lv. 17) | approved Seedance sword take (1040), cleaned copy | Nothing; only the cut marks on the target |

Creator decisions, December 4:

- **Tentacles are rig-drawn for now.** The video tentacle cels (`move-tentacles`, `move-coil-guard`) have see-through patches from keying. They stay registered and in the repository but no move plays them.
- **Dark Blade plays the existing Seedance sword take** as a placeholder until a clip the creator likes exists. A code-drawn blade was tried and withdrawn.

Umbra Throw uses `hold` and `throwAt`: a clean first contact pins an unarmored target until the throw, and the landing is the second contact. A guard or Aura Step beats it, and it misses anyone who has not come close. The tails are thick, pointed and black with a purple aura, three per side, by creator direction (Dec 26).

## Video-to-sprite workflow and the keying problem

The studio workflow for complex actions: animate the right-facing sprite in a video model (Seedance 2) over a chroma background, key the background out, export frames, pick eight cels.

The tentacle patches came from that key. The tentacles are near-black with small bright flecks, and the key treated flecks and dark-green shadow as background. For future takes of dark characters:

- Ask the model for flat, fully opaque limbs with no sparkle, transparency or glow inside the shape; add glow in the rig or in post instead.
- Key on a narrow green range and keep anything darker than the background, rather than keying by distance from green alone.
- Check each cel on a bright backdrop before selecting it; holes do not show on dark ones.

`tools/hd-art/umbrelet-clean/clean.py` repairs small holes and fringe on copies, but it cannot rebuild large missing areas.

## Adding a rig

1. Pick the body cels: reuse approved poses through `frameOrderByTarget` in `tools/hd-art/magi-dec01/selection.json`, or add new masters.
2. Register the clip in `v2/technique-motion.js` and `server/src/framePolicy.ts`.
3. Write the choreography in `v2/fx/<species>.js` and register it in `v2/fx/index.js`.
4. Review in `/admin/moves` (Play animation) or `/tools/qa/approved-moves.html`.

## Move pool

`/admin/moves` lists every move from the live battle data (`v2/move-pool.js`): basics, charged attacks, native techniques, signatures, the 120-move shared library, Codex catalogue records and Soul Bursts. Filter by element, category, type and learner; each card shows power, Aura, cooldown, unlock level, effect, range, hits and who learns it, and can play the move. It is a viewer and changes no balance.

## Cel clean-up

`tools/hd-art/umbrelet-clean/clean.py` writes cleaned copies of the approved claw, tentacle and sword takes beside the masters (`<take>-clean`, selected through `cels` in `selection.json`). It removes the pale key fringe, closes small pinholes, matches the body tone to the idle art and relaxes the hard black edge. The approved masters are unchanged. The runtime `strike` and `signature` cels, derived from the claw take, were normalised in place once.

Known limit: the action cels are 160 px video extractions shown at 1.75×, while idle is drawn from the 300 px sprite. Tone and edges now match, but the action poses stay softer until they are regenerated at a higher resolution.

## Blast release timing

A projectile leaves at its shot time (30% into most casts), but several cast clips show the launch pose later, so the orb flew while the body was still charging it. `v2/release-sync.js` retimes the pose and leaves the shot alone: the cels before the launch pose play during the wind-up, the launch pose lands on the release, and the action returns to rest only at the end. Shot times, durations and damage are unchanged.

Launch cels were read from the art: Umbrelet 5, Miko 6, Droplet 4, Sproutodon 4, Voltkit 3, Pangnor 4, Pufflet 4, plus Duskhare's Shadow Pulse (6) and the Sproutodon and Duskhare reviewed variants (3). Species whose cast pose starts on cel 2 already matched. Flarepaw keeps its own palm-hold rule. Add a species to `CAST_LAUNCH` when its cast clip is redrawn.

Miko's cast cel 7 was drawn 100 px left of the shared foot anchor, so Miko jumped backward on release. The cel is re-anchored; the drawing is unchanged.

## Elemental effects (3.3)
`v2/fx/elements.js` holds one hand for every element: a bolt, a pair, a wave, a breath that runs from the mouth to the front, and the accent a fist, tail or claw leaves in the air. `v2/fx/shots.js` picks the element of the *move*, so a second element looks like itself; crystal Monari (`look.style: "crystal"`) throw cut gems for Stone and their home element. `v2/fx/quake.js` is every ground strike: fire pillar or tornado, geyser, twister, lightning, rock slabs, thorn vines, shafts of light, shadow hands, black hole, ice or crystal spears. No element shares another's drawing.
