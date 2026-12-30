"""One sheet of sixteen poses (4 x 4) into the two eight-pose masters cut.py reads.

    python3 tools/hd-art/battle-poses/split.py <sheets> <masters> [name=id ...]

Rows one and two become sheet a, rows three and four sheet b. Every figure is found by
its connected shape and set apart from its neighbours, so nothing has to line up.
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None


def split(path):
    data = np.asarray(Image.open(path).convert("RGBA")).copy()
    alpha = data[..., 3]
    core = cv2.dilate((alpha > 215).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    solid = cv2.dilate(((alpha > 110) & core).astype(np.uint8), np.ones((5, 5), np.uint8))
    count, labels, stats, mid = cv2.connectedComponentsWithStats(solid, connectivity=8)
    big = sorted(range(1, count), key=lambda n: -stats[n, cv2.CC_STAT_AREA])[:16]
    if len(big) < 16 or stats[big[-1], cv2.CC_STAT_AREA] < stats[big[0], cv2.CC_STAT_AREA] * .16:
        raise SystemExit(f"{path.name}: {len(big)} figures, smallest {stats[big[-1], cv2.CC_STAT_AREA]} of {stats[big[0], cv2.CC_STAT_AREA]}")
    # Loose pieces that belong to a body (a tail tip, a drip) stay with the nearest one.
    owner = {n: n for n in big}
    for n in range(1, count):
        if n in owner or stats[n, cv2.CC_STAT_AREA] < 220:
            continue
        x, y = mid[n]
        gap = lambda b: max(stats[b, 0] - x, 0, x - stats[b, 0] - stats[b, 2]) + max(stats[b, 1] - y, 0, y - stats[b, 1] - stats[b, 3])
        near = min(big, key=gap)
        if gap(near) < data.shape[0] * .03:
            owner[n] = near
    rows = sorted(big, key=lambda n: stats[n, 1] + stats[n, 3] / 2)
    order = [n for r in range(4) for n in sorted(rows[r * 4:r * 4 + 4], key=lambda n: mid[n][0])]
    figures = []
    for n in order:
        mask = np.isin(labels, [k for k, v in owner.items() if v == n])
        cel = data.copy(); cel[~mask] = 0
        ys, xs = np.where(cel[..., 3] > 20)
        figures.append(cel[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
    return figures


def sheet(figures):
    w, h = max(f.shape[1] for f in figures) + 60, max(f.shape[0] for f in figures) + 60
    out = np.zeros((h * 2, w * 4, 4), np.uint8)
    for i, f in enumerate(figures):
        x, y = i % 4 * w + (w - f.shape[1]) // 2, i // 4 * h + (h - f.shape[0]) // 2
        out[y:y + f.shape[0], x:x + f.shape[1]] = f
    return Image.fromarray(out, "RGBA")


if __name__ == "__main__":
    source, target = Path(sys.argv[1]), Path(sys.argv[2])
    for pair in sys.argv[3:]:
        name, skin = pair.split("=") if "=" in pair else (pair, pair)
        figures = split(source / f"{name}.png")
        for code, part in (("a", figures[:8]), ("b", figures[8:])):
            (target / code).mkdir(parents=True, exist_ok=True)
            sheet(part).save(target / code / f"{skin}.png", compress_level=1)
        print(skin, [f.shape[:2] for f in figures][:3])
