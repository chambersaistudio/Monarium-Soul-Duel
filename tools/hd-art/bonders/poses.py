"""Cut the poses of somebody who doesn't walk around (POSED in v2/story/walk-on.js) from one sheet.

    python3 tools/hd-art/bonders/poses.py <drawing.png> <name> <standing height in a 480 frame> <rows> <pose ...>

The first figures stand straight and set the scale. "stand-down" also becomes down/00.webp.
"""
import sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from transfer import BONDERS
from whole import FLOOR, figures, put, sheet, sized, tall

path, name, stand, rows, names = Path(sys.argv[1]), sys.argv[2], float(sys.argv[3]), int(sys.argv[4]), sys.argv[5:]
cels = list(figures(sheet(path), len(names), rows)); k = stand * 1.5 / np.median([tall(c) for c in cels[:3]])
for cel, pose in zip(cels, names):
    big = sized(cel, min(k, 620 / cel.shape[1])); put(big, BONDERS / name / f"poses/{pose}.webp", (630, 720), 315, FLOOR * 1.5 - 1, "box" if pose == "command" else "head")
    if pose == "stand-down": put(big, BONDERS / name / "down/00.webp", (480, 720), 240, FLOOR * 1.5 - 1)
