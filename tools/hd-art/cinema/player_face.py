"""The player's close-up for spoken scenes: one drawing, with mouth and eye patches.

    python3 tools/hd-art/cinema/player_face.py <folder>

<folder> holds player-closed, player-half, player-open and player-blink (.png, flat magenta).
Only the mouth or eyes are taken from the redraws, with soft edges and the colour matched.
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "bonders"))
from stroll import keyed

src, out = Path(sys.argv[1]), Path(__file__).resolve().parents[3] / "v2/assets/cinema/summit/player"
out.mkdir(parents=True, exist_ok=True)
base = keyed(src / "player-closed.png")
base.save(out / "base.webp", quality=90, method=6)
flat = np.asarray(Image.open(src / "player-closed.png").convert("RGB")).astype(np.float32)
for name, (x, y, w, h) in {"half": (520, 450, 128, 120), "open": (520, 450, 128, 120), "blink": (384, 336, 272, 126)}.items():
    a = np.asarray(Image.open(src / f"player-{name}.png").convert("RGB").resize(base.size)).astype(np.float32)[y:y + h, x:x + w]
    b = flat[y:y + h, x:x + w]
    ring = np.ones((h, w), bool); ring[8:-8, 8:-8] = False
    same = ring & (np.abs(a - b).max(2) < 40)
    a = np.clip(a + np.median((b - a)[same], axis=0), 0, 255)
    # Keep what really differs, grown a little and faded out before the patch ends.
    change = cv2.dilate((np.abs(a - b).max(2) > 26).astype(np.uint8), np.ones((9, 9), np.uint8)).astype(np.float32)
    frame = np.zeros((h, w), np.float32); frame[10:-10, 10:-10] = 1
    soft = cv2.GaussianBlur(change * frame, (0, 0), 4) ; soft = np.clip(soft * 1.5, 0, 1) * cv2.GaussianBlur(frame, (0, 0), 3)
    alpha = np.asarray(base)[y:y + h, x:x + w, 3].astype(np.float32) / 255 * soft
    Image.fromarray(np.dstack([a, alpha * 255]).astype(np.uint8), "RGBA").save(out / f"{name}.webp", quality=92, method=6)
    print(name, x, y, w, h)
