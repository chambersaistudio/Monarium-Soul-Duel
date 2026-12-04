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
| Savage Claw Combination | approved claw take (1034) | Down rake then up rake, crossing scars |
| Six Tentacles | approved tentacle take (1034), unchanged | Ground shadow, six separate points of contact |
| Eclipse Coil | approved coil cels, unchanged | Dark aura behind the coil |
| Umbral Grasp (new, Lv. 9) | claw poses, reordered as `move-grasp` | Six tentacles that cross the arena, wrap, lift and slam |
| Dark Blade (Lv. 17) | claw poses, reordered as `move-blade` | The blade itself, its swing and both cut trails |

Umbral Grasp is the only new rule: `hold` on a technique keeps an unarmored target in place after a clean first contact, until the follow-up lands. A guard or Aura Step beats it. Power 26 split over two contacts, 28 Aura, 7.5 s cooldown, Slow 2.5 s on a clean grab. These numbers are a first proposal.

Dark Blade keeps the sword's power, cost, cooldown and level. The Seedance sword cels (`move-sword`) stay in the repository and Miko's Light Sword still uses them.

## Adding a rig

1. Pick the body cels: reuse approved poses through `frameOrderByTarget` in `tools/hd-art/magi-dec01/selection.json`, or add new masters.
2. Register the clip in `v2/technique-motion.js` and `server/src/framePolicy.ts`.
3. Write the choreography in `v2/fx/<species>.js` and register it in `v2/fx/index.js`.
4. Review in `/admin/moves` (Play animation) or `/tools/qa/approved-moves.html`.

## Move pool

`/admin/moves` lists every move from the live battle data (`v2/move-pool.js`): basics, charged attacks, native techniques, signatures, the 120-move shared library, Codex catalogue records and Soul Bursts. Filter by element, category, type and learner; each card shows power, Aura, cooldown, unlock level, effect, range, hits and who learns it, and can play the move. It is a viewer and changes no balance.

## December 4 follow-up: creator review

- **Dark Blade** is now traced from the approved blade sprite: a slim saber with three flame licks on the spine, one barb near the tip and a ringed pommel. Length 0.43 of body size.
- **Cel clean-up.** `tools/hd-art/umbrelet-clean/clean.py` writes cleaned copies of the approved claw and tentacle takes to `magi-dec01/cels/umbrelet-combat-clean/` (selected through `cels` in `selection.json`). It removes the pale key fringe, closes the see-through pinholes in the tentacles, matches the body tone to the idle art and relaxes the hard black edge. The approved masters are unchanged. The runtime `strike` and `signature` cels, derived from the same take, are normalised in place.
- **Umbral Grasp** fans three tentacles to each side before it strikes.

Known limit: the action cels are 160 px video extractions shown at 1.75×, while idle is drawn from the 300 px sprite. Tone and edges now match, but the action poses stay softer until they are regenerated at a higher resolution.
