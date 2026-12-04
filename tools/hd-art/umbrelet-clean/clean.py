"""Clean the approved Umbrelet action cels without redrawing them.

The Director OS takes were keyed from video at 160 px body height. That left
three visible differences from the idle art: a pale key fringe around the
silhouette, pinholes inside the tentacles, and a greener body with a harder
black edge. This script fixes those on copies; the approved masters in
`magi-dec01/cels/umbrelet-combat/` and `umbrelet-savage/` are never modified.

    python3 tools/hd-art/umbrelet-clean/clean.py            # cleaned copies of the takes
    python3 tools/hd-art/umbrelet-clean/clean.py --runtime  # also the derived strike/signature cels, once

Output: tools/hd-art/magi-dec01/cels/<take>-clean/<clip>/NN.png,
plus the derived runtime cels in v2/assets/hd/umbrelette/{strike,signature}.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = Path(__file__).resolve().parents[1]
CELS = ROOT / "magi-dec01/cels"
# Each take gets a "<take>-clean" copy. The flag says whether see-through
# pinholes are repaired: yes for limbs, no for the sword take, whose pale
# slash smears would be mistaken for key spill.
TAKES = {"umbrelet-combat": True, "umbrelet-savage": False}
RUNTIME = ROOT.parents[1] / "v2/assets/hd/umbrelette"
IDLE = RUNTIME / "idle/01.webp"
RUNTIME_CLIPS = ("strike", "signature")
MAX_PINHOLE = 260  # px; larger gaps are real openings between limbs


def channels(rgb):
    return rgb[..., 0], rgb[..., 1], rgb[..., 2]


def luminance(rgb):
    r, g, b = channels(rgb)
    return .299 * r + .587 * g + .114 * b


def purple(rgb):
    r, g, b = channels(rgb)
    return (r > g * 1.18) & (b > g * 1.18) & (b > 60)


def body_tone(rgb, solid):
    """Mean colour of the dark, unlit body (no glow, no outline)."""
    lum = luminance(rgb)
    mask = solid & ~purple(rgb) & (lum > 26) & (lum < 90)
    return rgb[mask].mean(axis=0)


def clean(path, target_tone, repair_holes=True):
    data = np.asarray(Image.open(path).convert("RGBA")).astype(np.float32)
    rgb, alpha = data[..., :3].copy(), data[..., 3] / 255
    solid = alpha > .5

    # 1. Peel the pale key fringe: light, non-purple pixels on the outer edge.
    for _ in range(3):
        edge = solid & ~nd.binary_erosion(solid)
        fringe = edge & (luminance(rgb) > 88) & ~purple(rgb)
        solid &= ~fringe
    # Soft antialias pixels outside the body keep only dark or purple colour.
    halo = ~solid & (alpha > .04) & (luminance(rgb) > 80) & ~purple(rgb)
    alpha = np.where(solid, 1, np.where(halo, 0, np.minimum(alpha, .5)))
    alpha[~solid & ~nd.binary_dilation(solid)] = 0

    # 2. Close pinholes and see-through speckle inside the silhouette.
    # A one-pixel closing first, so cracks that reach the edge count as holes too.
    holes = nd.binary_fill_holes(nd.binary_closing(solid, iterations=1)) & ~solid
    labels, count = nd.label(holes)
    if count:
        sizes = nd.sum(holes, labels, index=np.arange(1, count + 1))
        pin = np.isin(labels, np.flatnonzero(sizes <= MAX_PINHOLE) + 1)
    else:
        pin = np.zeros_like(solid)
    r, g, b = channels(rgb)
    spill = solid & (g > r * 1.12) & (g > 55) & ~purple(rgb)  # teal key spill left inside
    dark = solid & ~spill & ~purple(rgb) & (luminance(rgb) < 70)
    if not repair_holes:
        pin, spill = np.zeros_like(solid), np.zeros_like(solid)
    if dark.any():
        _, nearest = nd.distance_transform_edt(~dark, return_indices=True)
        repair = pin | spill
        rgb[repair] = rgb[nearest[0][repair], nearest[1][repair]]
    solid |= pin
    alpha[pin] = 1

    # 3. Match the body tone to the idle art and relax the hard black edge.
    lum = luminance(rgb)
    neutral = solid & ~purple(rgb) & (lum < 110)
    tone = body_tone(rgb, solid)
    gain = np.clip(target_tone / np.maximum(tone, 1), .6, 1.6)
    rgb[neutral] = np.clip(rgb[neutral] * gain, 0, 255)
    rim = solid & ~nd.binary_erosion(solid, iterations=2)
    hard = rim & neutral & (luminance(rgb) < luminance(target_tone[None, None])[0, 0] * .62)
    rgb[hard] = rgb[hard] * .5 + target_tone * .5 * .8

    out = np.dstack([np.clip(rgb, 0, 255), np.clip(alpha, 0, 1) * 255]).astype(np.uint8)
    out[out[..., 3] == 0] = 0
    return Image.fromarray(out, "RGBA")


def main():
    idle = np.asarray(Image.open(IDLE).convert("RGBA")).astype(np.float32)
    target = body_tone(idle[..., :3], idle[..., 3] > 127)
    for take, repair in TAKES.items():
        for clip in sorted(p for p in (CELS / take).iterdir() if p.is_dir()):
            output = CELS / (take + "-clean") / clip.name
            output.mkdir(parents=True, exist_ok=True)
            for cel in sorted(clip.glob("*.png")):
                clean(cel, target, repair).save(output / cel.name)
    print("idle body tone", target.round(1), "→", ", ".join(take + "-clean" for take in TAKES))
    # The runtime strike and Soul Burst cels come from the same claw take.
    # They are derived files, normalised in place once with `--runtime` (git
    # keeps the previous versions). Do not repeat it on already cleaned cels.
    if "--runtime" not in sys.argv:
        return
    for clip in RUNTIME_CLIPS:
        for cel in sorted((RUNTIME / clip).glob("*.png")):
            image = clean(cel, target)
            image.save(cel)
            image.save(cel.with_suffix(".webp"), "WEBP", quality=94, method=6)


if __name__ == "__main__":
    main()
