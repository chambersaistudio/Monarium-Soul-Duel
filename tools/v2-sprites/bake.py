"""Bake standalone, foot-registered Monarium 2.0 fight cels.

Run from anywhere, e.g. python tools/v2-sprites/bake.py sproutodon.
Requires Pillow, NumPy and SciPy.
"""
from argparse import ArgumentParser
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps
from scipy.ndimage import map_coordinates

from choreography import SILHOUETTE_BOUNDS, TAKES


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SOURCE = ROOT / "public/assets/monari"
DEST = ROOT / "v2/assets/monari"
SIDE = 192
AX, AY = 96, 170


def timed(x=0, y=0, tall=1, wide=1, lean=0, twist=0, hand=0, head=0, tail=0):
    return x, y, tall, wide, lean, twist, hand, head, tail


# Shift in cell pixels. Positive lean drives the upper body forward around
# planted feet. "hand", "head" and "tail" displace separate anatomical regions.
ACCENTS = {
    "idle": [
        timed(), timed(tall=1.012, hand=1, head=-1, tail=2),
        timed(tall=1.022, hand=2, head=-1.6, tail=3),
        timed(tall=1.015, hand=1.4, head=-1, tail=2.1),
        timed(wide=1.012, hand=-.5, head=.6, tail=-.5),
        timed(tall=.986, wide=1.02, hand=-1.5, head=1.5, tail=-2.6),
        timed(tall=.981, wide=1.025, hand=-2, head=2, tail=-3.5),
        timed(tall=.991, wide=1.008, hand=-.8, head=1, tail=-1.6),
    ],
    "strike": [
        timed(), timed(-3, 0, .98, 1, -.03, hand=-2), timed(-5, 0, .93, 1.04, -.07, hand=-4),
        timed(3, -3, 1, 1.04, .04, hand=3), timed(6, -2, .98, 1.045, .07, hand=5, tail=-4),
        timed(4, 1, .96, 1.02, .03, hand=2), timed(-1, 0, .99, 1, -.02), timed(),
    ],
    "heavy": [
        timed(), timed(-4, 0, .94, 1.04, -.045, hand=-3), timed(-3, -3, .96, 1.02, -.06, tail=4),
        timed(0, -12, 1.02, .98, .01, twist=-3), timed(5, -10, 1, 1.03, .04, twist=3, hand=4),
        timed(3, -4, .99, 1.02, .03, twist=1), timed(1, 1, .92, 1.05, .01), timed(),
    ],
    "cast": [
        timed(), timed(-3, 0, .97, 1.025, -.045, hand=-3, tail=3),
        timed(-4, 0, .95, 1.03, -.065, hand=-4, tail=6), timed(-2, -1, 1.02, .98, -.025, hand=-2, tail=5),
        timed(3, 0, .985, 1.025, .055, hand=5, tail=-4), timed(2, 1, .95, 1.035, .045, hand=3),
        timed(-2, 0, .98, 1, -.02, tail=1), timed(),
    ],
    "hurt": [
        timed(), timed(-2, -3, .96, 1.03, -.05, twist=-2),
        timed(-6, -6, 1.03, .98, -.065, twist=-4, head=-3, tail=4),
        timed(-5, -3, 1, 1, -.06, twist=-2), timed(-3, 0, .97, 1, -.04),
        timed(-2, 1, .93, 1.03, -.01), timed(-1, 0, .98, 1), timed(),
    ],
    "guard": [
        timed(), timed(-1, 0, .97, 1.015, -.02), timed(-2, 0, .94, 1.03, -.035, hand=-2),
        timed(-2, 0, .926, 1.04, -.03, hand=-4, tail=2), timed(-1, 0, .94, 1.04, -.018, hand=-2, tail=3),
        timed(-1, 0, .95, 1.02, -.02, hand=-1), timed(tall=.98), timed(),
    ],
    "signature": [
        timed(-2, 0, .98, 1.02, -.03),
        timed(-4, -1, .95, 1.03, -.05, tail=4), timed(-1, -6, 1, 1, -.02, twist=-2),
        timed(2, -11, 1, 1.01, .02, twist=2), timed(4, -4, .98, 1.04, .055, hand=4),
        timed(3, -2, .97, 1.015, .03, hand=2), timed(0, 1, .94, 1.04, .02), timed(),
    ],
}


def visible_box(image):
    return image.getchannel("A").point(lambda a: 255 if a > 18 else 0).getbbox()


@lru_cache(maxsize=140)
def source_pose(actor, key):
    """Center the Bonder-facing side on the same ground marker in every cel."""
    frame = Image.new("RGBA", (SIDE, SIDE))
    if ":" in key:
        clip, number = key.split(":")
        image = Image.open(SOURCE / actor / clip / f"frame_{number}.png").convert("RGBA")
        if actor == "flarepaw" and clip == "flame_guard":
            # These legacy cels have a pale studio floor between the paws.
            # Restrict matte cleanup to the bottom fifth, outside the fire.
            pixels = np.array(image)
            lower = pixels[image.height * 4 // 5:]
            rgb = lower[:, :, :3].astype(int)
            floor = (rgb.min(axis=2) > 106) & (np.ptp(rgb, axis=2) < 70)
            lower[:, :, 3][floor] = 0
            image = Image.fromarray(pixels)
        if actor == "droplet":
            image = ImageOps.mirror(image)
        if actor == "droplet":
            scale, foot_x, foot_y = .298, 256, 467
        elif image.width == 512:  # Old Flarepaw landing exposures are tightly cropped.
            scale, foot_x, foot_y = .25, 256, 464
        else:
            scale, foot_x, foot_y = .106, 704, 1406
        box = visible_box(image)
        crop = image.crop(box)
        crop = crop.resize((round(crop.width * scale), round(crop.height * scale)), Image.Resampling.LANCZOS)
        at = round(AX + scale * (box[0] - foot_x)), round(AY + scale * (box[1] - foot_y))
    else:
        image = Image.open(HERE / "keys" / f"{actor}-{key}.webp").convert("RGBA")
        crop = image.crop(visible_box(image))
        crop.thumbnail(SILHOUETTE_BOUNDS[actor][key], Image.Resampling.LANCZOS)
        alpha = np.asarray(crop.getchannel("A"), dtype=float)
        center = np.average(np.arange(crop.width), weights=alpha.sum(axis=0))
        # Heavier bodies and thin tails should share an anchor. Clamp long
        # attack silhouettes inside the cell while leaving room for the lunge.
        left = np.clip(AX - center, 12, SIDE - crop.width - 14)
        at = round(left), AY - crop.height
    frame.alpha_composite(crop, at)
    return frame


def gaussian(x, y, cx, cy, w, h):
    return np.exp(-.5 * (((x-cx) / w) ** 2 + ((y-cy) / h) ** 2))


@lru_cache(maxsize=2)
def sampling_grid(side):
    y, x = np.mgrid[:side, :side].astype(float)
    return x, y


def articulate(image, accent, anchor=(AX, AY)):
    dx, dy, sy, sx, lean, twist, hand, head, tail = accent
    # Inverse mapping holds the root and feet stationary during windups.
    scale = image.width / SIDE
    x, y = sampling_grid(image.width)
    rx = (x - anchor[0]) / scale - dx
    ry = (y - anchor[1]) / scale - dy
    radians = np.radians(twist)
    u = (rx*np.cos(radians) + ry*np.sin(radians)) / sx
    v = (-rx*np.sin(radians) + ry*np.cos(radians)) / sy
    u += lean*v
    xx, yy = u + AX, v + AY
    head_pin = gaussian(xx, yy, 105, 64, 35, 32)
    hand_pin = gaussian(xx, yy, 126, 114, 20, 14)
    tail_pin = gaussian(xx, yy, 53, 122, 26, 22)
    xx = xx - hand*hand_pin - .28*tail*tail_pin
    yy = yy - head*head_pin + .40*hand*hand_pin - tail*tail_pin
    # Interpolate in premultiplied alpha space to keep cutout edges clean.
    xx = (xx - AX) * scale + anchor[0]
    yy = (yy - AY) * scale + anchor[1]
    rgba = np.asarray(image, dtype=float)
    rgba[:, :, :3] *= rgba[:, :, 3:] / 255
    warped = np.stack([map_coordinates(rgba[:, :, channel], [yy, xx], order=1, mode="constant") for channel in range(4)], axis=-1)
    warped[:, :, :3] *= 255 / np.maximum(warped[:, :, 3:], 1)
    return Image.fromarray(np.uint8(np.clip(np.rint(warped), 0, 255)))


def accent_for(actor, clip, i):
    accent = ACCENTS[clip][i]
    if actor == "sproutodon" and clip in ("heavy", "signature"):
        if i == 2:
            return timed(-2, -12, .96, 1, -.015, twist=-2, tail=2)
        if i == 3:
            return timed(1, -20, .97, 1, .015, twist=2, tail=4)
        if i in (4, 5):
            return timed(3, 1, .88 if i == 4 else .96, 1.05, .035, hand=3)
    if actor == "droplet" and clip == "signature" and i in (2, 3, 4):
        return timed(0, -19, .92, .92, twist=[-25, 0, 18][i-2], tail=4)
    return accent


def bake(actor):
    for clip, poses in TAKES[actor].items():
        folder = DEST / actor / clip
        folder.mkdir(parents=True, exist_ok=True)
        for i, key in enumerate(poses):
            frame = articulate(source_pose(actor, key), accent_for(actor, clip, i))
            box = visible_box(frame)
            if not box or box[0] < 1 or box[1] < 1 or box[2] > 191 or box[3] > 191:
                raise ValueError(f"{actor}/{clip}/{i+1} touches edge: {box}")
            frame.save(folder / f"{i+1:02d}.png", optimize=True)
    portrait = source_pose(actor, TAKES[actor]["idle"][0])
    box = visible_box(portrait)
    # Crop at the upper chest to keep the face legible in a small control.
    cx = (box[0] + box[2]) / 2 + 4
    side = min(111, (box[3] - box[1]) * .77)
    top = box[1] - 3
    portrait.crop((round(cx-side/2), round(top), round(cx+side/2), round(top+side))).resize(
        (128,128), Image.Resampling.LANCZOS).save(DEST / actor / "portrait.webp", lossless=True)


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("actor", nargs="*", help="Optional starter IDs. Default builds all.")
    for actor in parser.parse_args().actor or TAKES:
        if actor not in TAKES:
            parser.error(f"Unknown starter {actor!r}")
        bake(actor)
        print(f"{actor}: 56 cels and portrait")
