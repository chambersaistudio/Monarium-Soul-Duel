"""Bake side walks for the people who come and go in the story.

    python3 tools/hd-art/bonders/stroll.py <masters> [name ...]

<masters>/<name>.png is a 4 x 3 sheet on flat magenta, facing left, redrawn from
refs/motion-left.jpg (a walk) or refs/motion-run-left.jpg (a run). Each frame is as
tall as that person's standing picture, with the head over the middle and the feet
where the guide has them, so nobody grows or hops when they stop.
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent))
from transfer import BONDERS, FRAMES, anchors, figures, guide

RUNS = {"cade"}
W, H, FLOOR = 420, 480, 456


def keyed(path):
    a = np.asarray(Image.open(path).convert("RGB")).astype(np.float32)
    share = np.clip((np.minimum(a[..., 0], a[..., 2]) - a[..., 1]) / 255, 0, 1)
    # Purple clothes keep their colour: only what is close to pure magenta is background.
    share = np.clip((share - .16) / .80, 0, 1)
    alpha = np.clip((1 - share) * 1.10 - .05, 0, 1)
    rgb = (a - share[..., None] * np.array([255, 0, 255])) / np.maximum(1 - share[..., None], .15)
    return Image.fromarray(np.dstack([np.clip(rgb, 0, 255), alpha * 255]).astype(np.uint8), "RGBA")


def main():
    masters = Path(sys.argv[1])
    for path in sorted(masters.glob("*.png")):
        name = path.stem
        if sys.argv[2:] and name not in sys.argv[2:]:
            continue
        clip = "run-left" if name in RUNS else "left"
        idle = np.asarray(Image.open(BONDERS / name / "down/00.webp").convert("RGBA"))[..., 3]
        top, foot, _ = anchors(idle)
        stand = (foot - top) * H / idle.shape[0]
        guides = [guide(clip, i) for i in range(FRAMES)]
        spans = [anchors(np.asarray(g)[..., 3]) for g in guides]
        amari = np.asarray(Image.open(BONDERS / "amari/right/00.webp").convert("RGBA"))[..., 3]
        atop, afoot, _ = anchors(amari)
        floor = max(f for _, f, _ in spans)
        cels = list(figures(keyed(path)))
        want = np.median([f - t for t, f, _ in spans]) * stand / (afoot - atop)
        have = np.median([np.subtract(*anchors(c[..., 3])[1::-1]) for c in cels])
        scale = want / have
        ratio = stand / (afoot - atop)
        out = BONDERS / name / "side"
        out.mkdir(parents=True, exist_ok=True)
        for i, (cel, (_, gfoot, _)) in enumerate(zip(cels, spans), 1):
            rgba = cel.astype(np.float32)
            rgba[..., :3] *= rgba[..., 3:] / 255
            size = (round(cel.shape[1] * scale), round(cel.shape[0] * scale))
            small = cv2.resize(rgba, size, interpolation=cv2.INTER_AREA if scale < 1 else cv2.INTER_CUBIC)
            a = small[..., 3:]
            small[..., :3] = np.where(a > 0, small[..., :3] / np.maximum(a, 1) * 255, 0)
            small = small.clip(0, 255)
            _, bottom, head = anchors(small[..., 3])
            canvas = Image.new("RGBA", (W, H))
            lean = 62 if name in RUNS else 0
            canvas.paste(Image.fromarray(small.round().astype(np.uint8), "RGBA"), (round(W / 2 - lean - head), round(FLOOR - (floor - gfoot) * ratio - bottom)))
            canvas.save(out / f"{i:02d}.webp", quality=90, alpha_quality=100, method=6)
        print(f"{name:14s} scale {scale:.3f} height {stand:.0f}")


if __name__ == "__main__":
    main()
