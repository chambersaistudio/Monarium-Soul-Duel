# Bonder animation workflow

Run `python tools/v2-bonders/build.py` with Pillow installed. The script writes individual transparent frames beneath `v2/assets/bonders`. It also prepares a small portrait from each character’s reference art. The original paintings stay under `public/assets/characters`.

| Character ID | Source design | Included poses |
| --- | --- | --- |
| `player` | Blue starter jacket, Soul device and short curls | Four directions, idle and walk |
| `amari` | Purple braids, cheek marks and dark hoodie | Four directions, idle and walk |
| `renzo` | Black suit, red seams and red-tipped hair | Front idle |
| `erix` | Split-color hair and a long white coat | Front idle |
| `warren_ellis` | Glasses, silver hair and a gold-trimmed lab coat | Front idle |

## Drawing a frame

Each pose has a 48 × 56 pixel canvas. Position the character’s feet with an origin of (24, 51). Draw the ground shadow separately. Load `{character}/{direction}/00.png` at rest. Cycle `01.png` through `08.png` at 10–12 frames per second while walking. Each profile has a separate exported file so the wrist device and Amari’s asymmetric face braid retain their placement. Render with nearest-neighbor sampling at pixel-art scales.

## Extending the art

Start with the approved full-body reference and portrait. Sample a skin, fabric, trim and hair ramp into `COLORS`. Use the `head`, `torso`, `arm` and `leg` drawing functions to define the character’s silhouette and distinctive details. Keep highlights on the upper left and count each pixel at the native display size.

The walking cycle anchors the planted foot while the other knee passes, lifts, extends and settles. Forearms counter-swing. Change the separate foot, knee and wrist coordinates in `sprite` when an outfit or movement requires a different gait. Keep the same foot origin across all frames to avoid jumps when turning or stopping.

Regenerate and inspect all directions. The builder rejects duplicate poses and pixels clipped against the frame boundary. A new character can opt into walking through the animated character list in `main`.
