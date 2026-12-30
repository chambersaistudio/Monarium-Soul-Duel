"""How thick is each Monari's outline, in the size a player sees it?

    python3 tools/hd-art/stroke/measure.py            every Monari, a table
    python3 tools/hd-art/stroke/measure.py pufflet    only these

Stroke 1 is Droplet's line in a duel, about 2 pixels on an iPhone (POINT phone points).
Two numbers for every stage:
  duel   the outline on the ready stance, at that Monari's size in a duel
  card   the outline on its Codex picture
A Monari whose coat is nearly black has no line that can be told apart from its fur: "dark".
"""
import json, re, sys
from multiprocessing import Pool
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
KEYS, HD = ROOT / "tools/hd-art/battle-poses/keys", ROOT / "v2/assets/hd"
SIZES = {m[1]: float(m[2]) / 3 * 350 / float(m[3]) for m in
         re.finditer(r"'?([\w-]+)'?:\{feet:([\d.]+),sourceHeight:([\d.]+)", (ROOT / "v2/battle-scale.js").read_text())}
# Measured in the game on a 393-point wide phone: a 768-pixel cel is 187 points tall before
# its own size, and the Codex shows a 768-pixel picture 176 points tall.
POINT = .68  # Stroke 1, in phone points
DUEL, CARD = 187 / 768 / POINT, 176 / 768 / POINT


def band(rgba):
    """Median width in pixels of the near-black line around a drawing, or None for a dark coat."""
    rgb, alpha = rgba[..., :3].astype(np.float32), rgba[..., 3]
    big = cv2.resize(rgba, None, fx=3, fy=3, interpolation=cv2.INTER_CUBIC)
    solid = np.pad((big[..., 3] > 127).astype(np.uint8), 3)
    dark = np.pad((big[..., :3] @ np.array([.30, .59, .11])) < 62, 3) & (solid > 0)  # near-black, or a very deep color
    depth = cv2.distanceTransform(solid, cv2.DIST_L2, 5)
    # From every edge pixel walk straight in until the ink ends.
    gx, gy = cv2.Sobel(depth, cv2.CV_32F, 1, 0, ksize=5), cv2.Sobel(depth, cv2.CV_32F, 0, 1, ksize=5)
    ys, xs = np.where((depth > 0) & (depth <= 1.5)); pick = np.linspace(0, len(ys) - 1, min(4000, len(ys))).astype(int); ys, xs = ys[pick], xs[pick]
    norm = np.hypot(gx[ys, xs], gy[ys, xs]) + 1e-6; dx, dy = gx[ys, xs] / norm, gy[ys, xs] / norm
    run, alive = np.zeros(len(ys)), np.ones(len(ys), bool)
    for step in range(1, 60):
        y, x = np.clip((ys + dy * step).round().astype(int), 0, dark.shape[0] - 1), np.clip((xs + dx * step).round().astype(int), 0, dark.shape[1] - 1)
        alive &= dark[y, x] | (step <= 2); run[alive] = step
    ends = run[run < 36]  # the rest ran into black fur
    return float(np.median(np.where(ends <= 2, 0, ends))) / 3 if len(ends) > len(run) * .45 else None


def look(path):
    return band(np.asarray(Image.open(path).convert("RGBA"))) if path.exists() else None


def measure(name):
    folder = KEYS / name
    duel = [band(np.asarray(Image.open(p).convert("RGBA"))) for p in [folder / "pose-b/01.webp", folder / "pose-a/01.webp"] if p.exists()]
    duel = [d for d in duel if d is not None]
    card = look(folder / "art.webp" if (folder / "art.webp").exists() else HD / name / "art.webp")
    return {"duel": round(np.mean(duel) * DUEL * SIZES.get(name, 1), 2) if duel else None, "card": round(card * CARD, 2) if card is not None else None}


if __name__ == "__main__":
    names = sys.argv[1:] or sorted(p.name for p in KEYS.iterdir() if (p / "pose-b/01.webp").exists())
    with Pool() as pool:
        table = dict(zip(names, pool.map(measure, names)))
    for n, row in sorted(table.items(), key=lambda kv: (kv[1]["duel"] is None, kv[1]["duel"] or 0)):
        print(f"{n:20s} duel {row['duel'] if row['duel'] is not None else 'dark':>5}  card {row['card'] if row['card'] is not None else 'dark':>5}")
    if len(sys.argv) == 1:
        (ROOT / "tools/hd-art/stroke/strokes.json").write_text(json.dumps(table, indent=1) + "\n")
