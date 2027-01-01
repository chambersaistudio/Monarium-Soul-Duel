"""The black shapes the Codex shows for Monari a player hasn't met.

    node --import tsx tools/hd-art/portraits/keys.mts | python3 tools/hd-art/portraits/shapes.py [key ...]

Reads v2/assets/hd/<key>/art.webp, writes v2/assets/hd/shapes/<key>.webp: the whole body in
plain black with a thin violet rim. A picture of its own, so the real drawing is never
loaded (or saved by holding a finger on it) before the Monari was met. Run it again for
every Monari whose art.webp is new or redrawn.
"""
import json
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
ROOT = Path(__file__).resolve().parents[3]
HD = ROOT / "v2/assets/hd"
SIDE, RIM = 224, (168, 146, 255)
keys = sys.argv[1:] or json.load(sys.stdin)
(HD / "shapes").mkdir(exist_ok=True)
for key in keys:
    a = np.array(Image.open(HD / key / "art.webp").convert("RGBA"))[..., 3]
    ys, xs = np.where(a > 60); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    # Loose sparks and wisps read as dirt in black: only what belongs to the body, and big pieces.
    n, lab, st, _ = cv2.connectedComponentsWithStats((a > 60).astype(np.uint8), connectivity=8)
    keep = st[:, 4] > st[1:, 4].max() * .012; keep[0] = False
    a = np.where(cv2.dilate(keep[lab].astype(np.uint8), np.ones((3, 3), np.uint8)) > 0, a, 0).astype(np.uint8)
    z = (SIDE - 10) / max(a.shape); body = cv2.resize(a, (max(1, round(a.shape[1] * z)), max(1, round(a.shape[0] * z))), interpolation=cv2.INTER_AREA)
    o = np.zeros((SIDE, SIDE), np.uint8); h, w = body.shape; y, x = (SIDE - h) // 2, (SIDE - w) // 2; o[y:y + h, x:x + w] = body
    rim = cv2.GaussianBlur(cv2.dilate(o, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))), (0, 0), .7)
    inside = o.astype(np.float32)[..., None] / 255
    rgb = np.array(RIM, np.float32) * (1 - inside) + np.array((6, 4, 14), np.float32) * inside
    Image.fromarray(np.dstack([rgb.astype(np.uint8), np.maximum(rim, o)]), "RGBA").save(HD / "shapes" / f"{key}.webp", "WEBP", quality=70, alpha_quality=80, method=6)
print(len(keys), "shapes,", sum((HD / "shapes" / f"{k}.webp").stat().st_size for k in keys) // 1024, "KB")
