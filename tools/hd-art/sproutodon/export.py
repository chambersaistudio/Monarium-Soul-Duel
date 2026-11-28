"""Render Sproutodon's approved painted action keys and directional follower."""
import argparse
import json
import sys
from functools import lru_cache
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
WORKSHOP = ROOT / "tools/v2-sprites"
sys.path.insert(0, str(WORKSHOP))
from bake import accent_for, articulate
from choreography import SPROUTODON

DEST = ROOT / "v2/assets/hd/sproutodon"
GROUND = (256, 450)
# Cranial width (back of skull to muzzle) and the horizontal position of
# the weight-bearing stance in the original painted drawing, in source pixels.
REGISTER = {
    "ready": (198, 161),
    "coil": (184, 217),
    "contact": (192, 222),
    "guard": (258, 255),
    "root": (217, 228),
    "stomp": (172, 138),
}
SKULL = 149
WALKS = ("walk", "walk-down", "walk-up")


@lru_cache(maxsize=6)
def combat_key(name):
    art = Image.open(WORKSHOP / "keys" / f"sproutodon-{name}.webp").convert("RGBA")
    skull, stance = REGISTER[name]
    scale = SKULL / skull
    art = art.resize((round(art.width * scale), round(art.height * scale)), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (512, 512))
    canvas.alpha_composite(art, (round(GROUND[0] - stance * scale), GROUND[1] - art.height))
    return canvas


def write(clip, index, image):
    alpha = image.getchannel("A").point(lambda a: 255 if a > 40 else 0)
    box = alpha.getbbox()
    if box is None or min(box[:2]) < 2 or max(box[2:]) > 510:
        raise ValueError(f"Clipped artwork in {clip}/{index + 1:02}: {box}")
    folder = DEST / clip
    folder.mkdir(exist_ok=True, parents=True)
    image.save(folder / f"{index + 1:02}.webp", quality=91, alpha_quality=100, method=4)


def battle():
    for action, sequence in SPROUTODON.items():
        for i, key in enumerate(sequence):
            accent = list(accent_for("sproutodon", action, i))
            if action in ("heavy", "signature") and key == "stomp":
                # The HD head keeps its actual size through a jump. Limit local
                # lift to the cell headroom; the duel adds the traveling arc.
                accent[1] *= 0.35
            frame = articulate(combat_key(key), accent, GROUND)
            write(action, i, frame)


def walks():
    for clip in WALKS:
        for i in range(8):
            # Four hand-drawn contact/passing keys per direction. The odd
            # exposures settle weight over the foot before the next drawing.
            key = Image.open(HERE / "walk-keys" / clip / f"{i // 2 + 1:02}.webp").convert("RGBA")
            offset = (0, 0, 1, 1, 0, 0, 0, 0, 0)
            if i % 2:
                lean = 0.009 if i < 4 else -0.009
                offset = (0, 0, 0.991, 1, lean, 0, 0.7, 0.3, 0.9)
            write(clip, i, articulate(key, offset, GROUND) if i % 2 else key)


def sheet(path):
    rows = [*SPROUTODON, *WALKS]
    image = Image.new("RGBA", (4096, 512 * len(rows)))
    for y, clip in enumerate(rows):
        for x, frame in enumerate(sorted((DEST / clip).glob("*.webp"))):
            image.alpha_composite(Image.open(frame), (x * 512, y * 512))
    image.save(path, quality=93, method=4)
    Path(str(path) + ".json").write_text(json.dumps({
        "cell": {"width": 512, "height": 512}, "anchor": list(GROUND), "columns": 8, "rows": rows
    }, indent=2) + "\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sheet", type=Path)
    args = parser.parse_args()
    battle()
    walks()
    if args.sheet:
        sheet(args.sheet)
