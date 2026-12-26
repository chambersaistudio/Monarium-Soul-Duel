# HD Bonder cels

This workshop contains original illustrated walk-cycle plates for each of Amari’s and the player Bonder’s four directions. The camp cast plate contains Renzo, Erix and Professor Warren Ellis. Each character is based on the creator’s full-body art. The player’s blue jacket and wrist device distinguish that avatar from Amari’s violet braids, luminous cheek markings and black hoodie.

## Rebuild the animation

Run `python tools/hd-art/bonders/bake.py` from the project with Pillow, NumPy and SciPy. Individual transparent WebPs go into `v2/assets/hd/bonders/<character>/<direction>/`.

| File or field | Contract |
| --- | --- |
| `00.webp` | Idle in the chosen direction |
| `01.webp` through `06.webp` | Six ordered, independently drawn walk poses |
| Runtime frame | 320 × 480 pixels, (160, 456) ground anchor |
| Production sheet | 2240 × 1920 WebP, seven columns and four rows |
| Production sheet rows | Down, left, right, up |
| `portrait.webp` | 512 × 512 transparent dialogue/HUD portrait |
| NPC world art | `down/00.webp` |

## Draw a new character

Use the approved front reference as an identity lock. Prepare a separate 3 × 3 cel plate for each view. In the first cell draw the standing pose. In the other eight draw a full walking cycle. Keep the passing knee low and the lifted shoe close to the ground. The exporter skips the original high-knee poses at plate positions 3 and 7. Draw the profile facing the other direction separately to show asymmetric clothing or equipment on the correct side. Maintain the hairline, body proportions, jacket hem, footwear and wrist details between views.

The production brief used for these plates calls for crisp anime ink contours, simple tinted cel shadows, the exact reference costume, a fixed camera, neutral illumination, clear margins and a transparent backdrop. For the front view, draw feet traveling toward the viewer. The rear view shows the back of the head and the hood. Profile poses maintain the same facing throughout. Keep ground shadows in the world renderer.

Inspect the nine drawings before exporting. The baker identifies connected bodies independently of the plate’s line spacing, then aligns each frame to a consistent head axis and foot baseline. It emits artist sheets separately from runtime frames. Use 10–12 frames per second for walking and retain the last facing direction when the movement control is released.

## Player walk and run (Dec 26)

The player's twelve-frame walk and run take their motion from Amari's approved Seedance cycles. `refs/motion-<clip>.jpg` are the guides, redrawn with the player's look in Nano Banana 3; `transfer.py <masters>` cuts and places the frames, then `sleeves.py` repairs the sleeves of walk-up frames 9-12.
