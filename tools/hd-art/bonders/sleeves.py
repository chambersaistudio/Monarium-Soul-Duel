"""Give frames 9-12 of the player's walk away from the camera their short sleeves back.

    python3 tools/hd-art/bonders/sleeves.py        (run once, after transfer.py)

The drawn sheet lets the sleeve grow to the elbow in its last four cells. Each of
them keeps its own legs and left hand and takes frame 8's back, arms and right hand.
"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

UP = Path(__file__).resolve().parents[3] / "v2/assets/hd/bonders/player/up"
SOURCE, BELT = 8, {8: (259, 161.5), 9: (264, 163), 10: (264, 163), 11: (261, 158.5), 12: (258, 161)}


def load(i):
    return np.asarray(Image.open(UP / f"{i:02d}.webp").convert("RGBA")).copy()


def grow(mask, n):
    return cv2.dilate(mask.astype(np.uint8), np.ones((n, n), np.uint8)) > 0


source = load(SOURCE)
bottom, middle = BELT[SOURCE]
for i in range(9, 13):
    cel = load(i)
    low, centre = BELT[i]
    upper = np.roll(source, (low - bottom, round(centre - middle)), (0, 1))
    cut, hip = low + 3, round(centre) + 36
    side = (slice(cut, cut + 48), slice(hip, None))
    old, new = cel[side].astype(int), upper[side].astype(int)
    trim = (old[..., 2] > old[..., 0] + 25) | ((old[..., 0] > 190) & (old[..., 1] > 140) & (old[..., 2] < 120))
    cel[side][grow((old[..., 0] > old[..., 2] + 25) & (old[..., 1] < 190), 5) & ~trim] = 0
    skin = grow((new[..., 0] > new[..., 2] + 25) & (new[..., 1] < 140) & (new[..., 3] > 150), 3)
    skin[29:] = False
    cel[side][skin] = upper[side][skin]
    cel[:cut] = upper[:cut]
    Image.fromarray(cel).save(UP / f"{i:02d}.webp", quality=92, alpha_quality=100, method=4)
