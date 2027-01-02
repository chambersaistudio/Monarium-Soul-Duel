"""Cut two friends drawn together into one sheet of cells for v2/story/stagehand.js (`drawn`).

    python3 tools/hd-art/bonders/pairs.py <drawing.png> <name> <cells> [mirror these, e.g. 1,3]

One row of separate drawings on flat magenta, all at one scale. Cells are 360 x 640 with the ground at
632; the size of the drawing is kept. Written to v2/assets/hd/rests/<name>.webp.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent))
from transfer import ROOT
from whole import figures, sheet

path, name, count = Path(sys.argv[1]), sys.argv[2], int(sys.argv[3])
mirror = {int(n) for n in sys.argv[4].split(",")} if len(sys.argv) > 4 else set()
out = Image.new("RGBA", (360 * count, 640))
for i, cel in enumerate(figures(sheet(path), count, 1)):
    if i in mirror: cel = cel[:, ::-1]
    h, w = cel.shape[:2]; assert w <= 356 and h <= 630, (w, h)
    out.paste(Image.fromarray(cel, "RGBA"), (360 * i + (360 - w) // 2, 632 - h)); print(i, w, h)
out.save(ROOT / f"v2/assets/hd/rests/{name}.webp", quality=93, alpha_quality=100, method=6)
