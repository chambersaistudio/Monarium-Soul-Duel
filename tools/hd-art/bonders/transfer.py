"""Bake the player Bonder's walk and run from motion-transfer sheets.

    python3 tools/hd-art/bonders/transfer.py <masters>

<masters>/<clip>.png is a 4 x 3 sheet of twelve frames redrawn from
refs/motion-<clip>.jpg (Amari's approved Seedance cycles) with the player's own
look. Every frame is placed by its guide: feet on the guide's floor height, head
over the guide's head. The bob, lean and stride therefore stay Amari's, and any
drift between the drawn cells disappears.
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[3]
BONDERS = ROOT / "v2/assets/hd/bonders"
COUNTS = {"down": 24, "up": 24, "right": 26, "left": 26, "run-down": 18, "run-up": 18, "run-right": 18, "run-left": 18}
FRAMES, W, H = 12, 320, 480
# The cleanest side sheets: the walk was drawn facing right, the run facing left.
MIRROR = {"left": "right", "run-right": "run-left"}


def anchors(alpha):
    """Lowest solid row, and the x centre of the head (top fifth)."""
    mask = alpha > 140
    rows = np.where(mask.any(axis=1))[0]
    top, foot = rows[0], rows[-1]
    head = np.where(mask[top:top + max(4, (foot - top) // 6)])[1].mean()
    return top, foot, head


def guide(clip, i):
    source = clip.replace("left", "right")
    n = 1 + i * COUNTS[clip] // FRAMES
    cel = Image.open(BONDERS / "amari" / source / f"{n:02d}.webp").convert("RGBA")
    return ImageOps.mirror(cel) if "left" in clip else cel


def figures(sheet):
    data = np.asarray(sheet).copy()
    alpha = data[..., 3]
    core = cv2.dilate((alpha > 200).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    data[..., 3] = np.where(core & (alpha > 24), alpha, 0)
    solid = cv2.dilate((data[..., 3] > 110).astype(np.uint8), np.ones((7, 7), np.uint8))
    count, labels, stats, centres = cv2.connectedComponentsWithStats(solid, connectivity=8)
    big = sorted(range(1, count), key=lambda n: -stats[n, cv2.CC_STAT_AREA])[:FRAMES]
    if len(big) < FRAMES:
        raise SystemExit("expected twelve separate figures")
    row = data.shape[0] / 3
    big.sort(key=lambda n: (int(centres[n][1] // row), centres[n][0]))
    for n in big:
        cel = data.copy()
        cel[labels != n] = 0
        x, y, w, h = stats[n, :4]
        yield cel[y:y + h, x:x + w]


def main():
    masters = Path(sys.argv[1])
    for clip in COUNTS:
        idle_name = clip.replace("run-", "")
        idle = Image.open(BONDERS / "player" / idle_name / "00.webp").convert("RGBA")
        top, foot, _ = anchors(np.asarray(idle)[..., 3])
        stand = foot - top
        guides = [guide(clip, i) for i in range(FRAMES)]
        spans = [anchors(np.asarray(g)[..., 3]) for g in guides]
        amari = Image.open(BONDERS / "amari" / idle_name.replace("left", "right") / "00.webp").convert("RGBA")
        atop, afoot, _ = anchors(np.asarray(amari)[..., 3])
        cels = list(figures(Image.open(masters / f"{MIRROR.get(clip, clip)}.png").convert("RGBA")))
        if clip in MIRROR:
            cels = [c[:, ::-1] for c in cels]
        # The player is as tall as his idle; the guide says how much each pose shortens him.
        want = np.median([(f - t) for t, f, _ in spans]) * stand / (afoot - atop)
        have = np.median([np.subtract(*anchors(c[..., 3])[1::-1]) for c in cels])
        scale = want / have
        out = BONDERS / "player" / clip
        out.mkdir(parents=True, exist_ok=True)
        if clip.startswith("run-"):
            idle.save(out / "00.webp", quality=92, method=4)
        for i, (cel, (_, gfoot, ghead)) in enumerate(zip(cels, spans), 1):
            rgba = cel.astype(np.float32)
            rgba[..., :3] *= rgba[..., 3:] / 255
            size = (round(cel.shape[1] * scale), round(cel.shape[0] * scale))
            small = cv2.resize(rgba, size, interpolation=cv2.INTER_AREA)
            a = small[..., 3:]
            small[..., :3] = np.where(a > 0, small[..., :3] / np.maximum(a, 1) * 255, 0).clip(0, 255)
            _, bottom, head = anchors(small[..., 3])
            canvas = Image.new("RGBA", (W, H))
            canvas.paste(Image.fromarray(small.round().astype(np.uint8), "RGBA"), (round(ghead - head), round(456 - (afoot - gfoot) - bottom)))
            canvas.save(out / f"{i:02d}.webp", quality=92, alpha_quality=100, method=4)
        print(f"{clip:10s} scale {scale:.3f}")


if __name__ == "__main__":
    main()
