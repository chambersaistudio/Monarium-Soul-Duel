"""Cut the sheet of somebody who is met for the first time (v2/meet-card.js).

    python3 tools/hd-art/meet.py <drawing.png> <monari id>

Eight figures, four across and two down, at one scale, on transparency or flat magenta: standing, the same with
closed eyes, the same smiling, curious, its own greeting, a hop, shy or proud, waving. Every cell of the result is
600 x 640 with the ground at 628. Written to v2/assets/hd/meet/<id>.webp.
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, str(Path(__file__).parent / "bonders"))
from transfer import ROOT
from whole import figures, sheet, sized

W, H, FLOOR, TALL = 600, 640, 628, 590
path, name = Path(sys.argv[1]), sys.argv[2]
cels = list(figures(sheet(path), 8, 2)); scale = TALL / max(c.shape[0] for c in cels[:3]); scale = min(scale, (W - 8) / max(c.shape[1] for c in cels), (FLOOR - 4) / max(c.shape[0] for c in cels))
out = Image.new("RGBA", (W * 4, H * 2))
def feet(a):  # the middle of what stands on the ground, so that nobody slides when the pose changes
    low = np.nonzero(a[int(a.shape[0] * .93):, :, 3].max(0) > 120)[0]; return (low.min() + low.max()) / 2
for i, cel in enumerate(cels):
    big = sized(cel, scale); h, w = big.shape[:2]; im = Image.fromarray(big, "RGBA"); r, g, b, a = im.split(); im = Image.merge("RGBA", (*Image.merge("RGB", (r, g, b)).filter(ImageFilter.UnsharpMask(1.6, 70, 2)).split(), a))
    x = round(W / 2 - (w / 2 if i == 5 else feet(big))); x = max(2, min(W - w - 2, x)); out.paste(im, (W * (i % 4) + x, H * (i // 4) + FLOOR - h)); print(i, w, h, x)
out.save(ROOT / f"v2/assets/hd/meet/{name}.webp", quality=92, alpha_quality=100, method=6)
