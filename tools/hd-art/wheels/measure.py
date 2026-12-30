"""Finds the balls of fire Voltrikane skates on, and cuts one clean ball to roll under him.

    python3 tools/hd-art/wheels/measure.py

Writes v2/wheels-data.js: for every pose with fire under a foot, [x, up, radius] of each ball
as shares of the cel, and keys/voltrikane/wheel.webp. Run it again after changing his poses.
"""
import json
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
KEYS = ROOT / "tools/hd-art/battle-poses/keys"
SKIN = "voltrikane"
rows, best = {}, None
for sheet in "abr":
    for n in range(1, 9):
        cel = np.asarray(Image.open(KEYS / SKIN / f"pose-{sheet}" / f"{n:02d}.webp").convert("RGBA")).astype(int)
        r, g, b, a = [cel[..., i] for i in range(4)]
        fire = ((r > 190) & (g > 70) & (b < 120) & (a > 200)).astype(np.uint8)
        fire = cv2.morphologyEx(fire, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
        count, labels, stats, _ = cv2.connectedComponentsWithStats(fire)
        found = []
        for k in range(1, count):
            x, y, w, h, area = stats[k]
            if area < 1500 or w < 40 or y < 300:
                continue
            # The lower half is never hidden by a claw: fit the circle to it.
            ys, xs = np.where(labels == k)
            edge = np.array([(xx, ys[xs == xx].max()) for xx in range(x, x + w)], float)
            edge = edge[edge[:, 1] > y + h * .45]
            m = np.c_[2 * edge, np.ones(len(edge))]
            cx, cy, q = np.linalg.lstsq(m, (edge ** 2).sum(1), rcond=None)[0]
            rad = float(np.sqrt(q + cx * cx + cy * cy)) + 2.5
            if 28 < rad < 90:
                found.append([cx, cy, rad]); shown = area / (np.pi * rad * rad)
                if sheet == "r" and (best is None or shown > best[0]):
                    best = (shown, cel, cx, cy, rad)
        if found:
            rows[f"{sheet}{n}"] = [[round(cx / 768, 4), round(1 - cy / 768, 4), round(rad / 768, 4)] for cx, cy, rad in sorted(found)]
_, cel, cx, cy, rad = best
R = int(round(rad)); half = R + 1
ball = np.zeros((2 * half, 2 * half, 4), np.float32)
patch = cel[int(round(cy)) - half:int(round(cy)) + half, int(round(cx)) - half:int(round(cx)) + half].astype(np.float32)
turned = patch[::-1, ::-1]
v = (np.arange(2 * half) / (2 * half))[:, None, None]
k = np.clip((v - .42) / .16, 0, 1)
ball = patch * k + turned * (1 - k)
yy, xx = np.mgrid[:2 * half, :2 * half]
ball[..., 3] = np.clip(R + .5 - np.hypot(xx - half + .5, yy - half + .5), 0, 1) * 255
image = Image.fromarray(ball.clip(0, 255).astype(np.uint8), "RGBA").resize((160, 160), Image.LANCZOS)
image.save(KEYS / SKIN / "wheel.webp", "WEBP", quality=94)
(ROOT / "v2/wheels-data.js").write_text("// Made by tools/hd-art/wheels/measure.py: where the balls of fire are, [x, up, radius] in shares of the cel.\nexport const WHEELS = Object.freeze(" + json.dumps({SKIN: rows}) + ");\n")
print(rows)
