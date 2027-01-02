"""Cut a Monari's sixteen map drawings (v2/walkers.js) from one sheet, four by four.

    python3 tools/hd-art/walks.py <drawing.png> <skin> [how much of the standing height is tail or flames, 0 to 1]

Row 1 walks to the right, row 2 comes towards us (step, stand, other step, closed eyes), row 3 goes away,
row 4 sits, sleeps, and does two things of its own. Written to v2/assets/hd/walks/<skin>.webp; prints the line
for v2/walk-sheets.js.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, str(Path(__file__).parent / "bonders"))
from transfer import ROOT
from whole import figures, sheet, sized

CELL = 300
path, skin, extra = Path(sys.argv[1]), sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 0
cels = list(figures(sheet(path), 16, 4)); k = min((CELL - 10) / max(c.shape[0] for c in cels), (CELL - 8) / max(c.shape[1] for c in cels))
out = Image.new("RGBA", (CELL * 4, CELL * 4))
for i, cel in enumerate(cels):
    big = sized(cel, k); h, w = big.shape[:2]; im = Image.fromarray(big, "RGBA"); *rgb, a = im.split(); im = Image.merge("RGBA", (*Image.merge("RGB", rgb).filter(ImageFilter.UnsharpMask(1.2, 60, 2)).split(), a))
    # Coming and going it stands on its feet; from the side the whole drawing is in the middle.
    low = np.nonzero(big[int(h * .92):, :, 3].max(0) > 120)[0]; x = round(CELL / 2 - ((low.min() + low.max()) / 2 if i in (5, 7, 9, 11) else w / 2)); out.alpha_composite(im, (i % 4 * CELL + max(1, min(CELL - w - 1, x)), i // 4 * CELL + CELL - 4 - h))
out.save(ROOT / f"v2/assets/hd/walks/{skin}.webp", quality=90, alpha_quality=100, method=6)
print(f"{skin}: {{tall: {round(cels[5].shape[0] * k * (1 - extra))}}}")
