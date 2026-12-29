"""Put Sproutodon's friendly redraws in place of his angry poses.

    python3 tools/hd-art/battle-poses/faces.py <masters>     (after cut.py)

<masters>/one.png and two.png are redrawn from refs/sproutodon-faces-*.jpg: the
same poses with a cheerful face. Only the ground smash (c1-c5) keeps the mean one.
Each cel takes the size of the pose it replaces.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from cut import KEYS, figures, ink, missing_line, place

SHEETS = {"one": "a1 a2 a3 a4 a5 a6 a7 b1", "two": "b2 b6 c6 c7 c8"}
for sheet, codes in SHEETS.items():
    cels = list(figures(Image.open(Path(sys.argv[1]) / f"{sheet}.png").convert("RGBA"), False))
    paths = [KEYS / "sproutodon" / f"pose-{c[0]}" / f"0{c[1]}.webp" for c in codes.split()]
    mass = lambda a: np.sqrt((a[..., 3] > 127).sum())
    scale = np.median([mass(np.asarray(Image.open(p).convert("RGBA"))) / mass(c) for p, c in zip(paths, cels)])
    line = missing_line("sproutodon", cels, scale)[0]
    for path, cel in zip(paths, cels):
        place(ink(cel, line), scale)[0].save(path, "WEBP", quality=92, alpha_quality=100, method=4)
    print(sheet, round(float(scale), 3))
