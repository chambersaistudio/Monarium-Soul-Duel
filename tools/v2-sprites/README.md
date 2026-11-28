# Starter animation workshop

Run `python tools/v2-sprites/bake.py` from the checkout with Python 3, Pillow, NumPy and SciPy installed. Pass a starter ID to rebuild just that performer. The baked game requires none of these dependencies.

## Draw a new performance

1. Start with the Codex reference and the existing transparent reference frames under `public/assets/monari/<id>/`. Preserve the silhouette, colors, markings, visible limbs and relative head size. Choose the move's actual point of contact before drawing.
2. Draw separate transparent, right-facing key poses for anticipation, contact and recovery. Use a fixed three-quarter camera and a level floor. Keep all extremities inside the image. The `keys/` directory contains the eleven new illustrated exposures for this chapter. They were generated individually against the game's actual Flarepaw, Droplet and Sproutodon reference art. The originals determine the character designs. For example, Droplet's straight jab, cupped-hand windup and airborne wheel kick each use a different drawing.
3. Crop the transparent margins of each approved drawing and save a WebP with alpha at up to 480 px on its longest side in `keys/<id>-<pose>.webp`. Check it on both light and dark backgrounds. Runtime effects, projectiles, and the floor belong to the renderer. A few legacy contact frames already contain a small palm flash.
4. Add the pose to `SILHOUETTE_BOUNDS` and assign the eight exposure keys in `choreography.py`. A name such as `attack:037` reads the existing numbered frame. Other names read a standalone painted key. Match the torso scale between poses. Faster strikes spend fewer exposures on windup. Heavy attacks and casts hold their preparation for longer.
5. Use `accent_for` in `bake.py` to place the feet, shape the lunge or jump, and adjust head, leading hand, and tail follow-through. The bake mirrors Droplet's old left-facing cels, preserves the original baseline, composites using premultiplied alpha, and rejects cropped frames.
6. Bake and inspect the sequence left to right, then mirrored. Look for anchored resting feet, a readable silhouette on the impact exposure, smooth return, and a looping idle. Each generated cel is an independent RGBA PNG. The game reads these paths directly.

## Playback

The path is `v2/assets/monari/<id>/<action>/01.png` through `08.png`. Every cel is 192 × 192. The standing foot marker is (96, 170). Mirror around that marker for an opposing fighter. Portraits live beside the action folders as `portrait.webp`.

| Action | Playback | Main beat |
| --- | --- | --- |
| idle | Loop | Breathing, face, hands and tail |
| strike | Once | Frames 4–5 |
| heavy | Once | Frame 5 |
| cast | Once | Frame 5 |
| hurt | Once | Frames 2–3 |
| guard | One raise/brace/recover sequence | Frames 3–5 |
| signature | Once | Frames 4–6 |

Keep action timing, damage, screen effects and audio in the battle engine so changes in hit lag or battle speed stay synchronized.
