# Flarepaw HD performance

Flarepaw has nine newly drawn HD model cels. The first three are a matching right-facing, frontal and rear turnaround. The other six depict a grounded straight punch, a rising uppercut, a two-paw release, a coiled windup, a crossed-arm guard and an evasive backstep. All nine use the fresh side model as their design reference. The arena concept established the ear flame pattern, neck ruff, paw colors, fur silhouette and thigh insignia.

## Bake

From the game checkout, run:

```sh
python tools/hd-art/flarepaw/bake.py --sheet tools/hd-art/flarepaw/flarepaw-performance.webp
```

The offline bake uses Python 3, Pillow, NumPy and SciPy. The game reads the baked WebPs directly. Omit `--sheet` for a runtime-cel-only build.

- `keys/` holds the registered illustrations and their body landmarks. New action drawings are calibrated by the distance from the midpoint of the two ear tips to the bottom of the chin. The resting key measures about 179.5 px. Each combat drawing measures 183 px. The pelvis is registered horizontally and the lowest planted toe is brought to the ground marker. A keyed jump has its own vertical travel.
- Idle uses the intact painted body with a planted foot pair and small breathing, paw and tail offsets. This preserves the continuous lower belly fur.
- `action.py` defines which drawings connect, attached paw-fire intensity, and the travel on each exposure. Ear, eyes, face and chin move together around the neck using a rigid transform. The shoulders, paws, hips, knees, toes and tail drive the other point correspondences.
- `model.py` and `performance.py` drive the follower. The side walk uses a separate shoulder, elbow, hip and knee on each side and shifts the weight over the planted paw. Its occluded tail is painted underneath the body. Distinct front and back masters supply those walking directions.
- `flarepaw-performance.webp` is the developer sheet. It has **8 columns × 10 rows**, each cell **512 × 512**, on transparent alpha. The rows are **idle, strike, heavy, cast, hurt, guard, signature, walk, walk-down, walk-up**. Frame numbers run left to right. The runtime files are separate cels under `v2/assets/hd/flarepaw/<clip>/01.webp` through `08.webp`, anchored at **(256, 450)**. Mirror the right-facing side walk for leftward travel.
- Broad projectiles, hit sparks and camera effects belong in the battle renderer. Only the flame wrapped around the striking paw is attached to the cel. The actor can make contact, recover and receive a hit independently of the projectile.
