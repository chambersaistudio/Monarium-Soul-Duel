"""Turn eight-pose master drawings into individual battle cels.

    python3 tools/hd-art/battle-poses/cut.py <masters> [id ...]

<masters>/<sheet>/<id>.png holds eight separate figures (4 across, 2 down) on transparency. Every Monari
has sheets a and b. Some have more: c (extra poses), r (run cycle), s (sword), t (tentacle conducting).
Figures are separated by connected shape, never by slicing along a grid, so a
tail or ear that crosses a cell line stays with its body. Every cel lands on
the shared 512 x 512 canvas with the feet on y = 450 and the body mass centred
on x = 256, at one scale per species matched to that species' idle art.

Output: tools/hd-art/battle-poses/keys/<id>/pose-<sheet>/01.webp ... 08.webp
(versioned). See docs/gameplay/BATTLE_POSES.md for what each pose is.
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
KEYS = ROOT / "tools/hd-art/battle-poses/keys"
HD = ROOT / "v2/assets/hd"
SIZE, FOOT_X, FOOT_Y = 512, 256, 450
# Hand corrections after comparing heads side by side with the idle cel.
SCALE = {("mirox", "s"): 1.17}
SHEETS = "abcrst"
# Drawn stumbling toward the opponent; mirrored so a hit knocks them back.
MIRROR = {("miko", "a", 8), ("bloomfawn", "a", 8), ("glintcub", "b", 6),
          ("bloomhart", "b", 2), ("aegarthund", "b", 4), ("riftusk", "a", 4), ("riftusk", "a", 6), ("riftusk", "a", 7),
          ("riftsnout", "a", 1), ("riftsnout", "a", 6), ("riftsnout", "a", 7), ("reefflash", "a", 4), ("reefflash", "a", 8)}
# Evolved stages (v2/stages.js). They have no idle clip to be measured against, so
# the biggest pose fills the canvas and battle-scale.js sets the size in a duel.
STAGES = {"mirox", "volkrax", "volkarax", "galefang", "tempestik", "noxvane",
          "voltrike", "railshrike", "stormpetal", "bloomhart", "aegarthund", "riftsnout", "riftusk", "gleamfang",
          "veilumi", "reefflash", "rambuoy", "tidaltor", "crestwave", "aqualume", "prismaris-prime",
          # First stages that joined after the idle clips were retired: poses are all they have.
          "foamlet", "gemora", "fernix", "prismaris"}
# These two trail loose ribbon wisps that belong to the drawing.
WISPY = {"uvee", "uvee-astral", "nimbli", "veilumi", "prismaris", "prismaris-prime", "crestwave", "aqualume"}


# The master drew Flarepaw's black coat as dark brown. Bring the darkest tones
# back to the approved black without touching the reds, flames or face.
INKED = {"flarepaw"}


def ink_blacks(cel):
    rgb = cel[..., :3].astype(np.float32)
    k = np.clip((rgb.max(axis=2, keepdims=True) - 52) / 48, 0, 1)
    k = k * k * (3 - 2 * k)
    grey = rgb.mean(axis=2, keepdims=True)
    cel[..., :3] = (rgb * k + (grey * .42 + rgb * .10) * (1 - k)).clip(0, 255)
    return cel


def silhouette(path):
    alpha = np.asarray(Image.open(path).convert("RGBA"))[..., 3] > 127
    return np.sqrt(alpha.sum())


def figures(sheet, wispy):
    """Eight RGBA crops in reading order."""
    data = np.asarray(sheet).copy()
    alpha = data[..., 3]
    if not wispy:  # soft pixels only as antialiasing next to solid drawing
        core = cv2.dilate((alpha > 215).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
        alpha = np.where(core, alpha, 0)
    alpha = np.where(alpha < 24, 0, alpha).astype(np.uint8)
    data[..., 3] = alpha
    solid = cv2.dilate((alpha > 110).astype(np.uint8), np.ones((5, 5), np.uint8))
    count, labels, stats, centres = cv2.connectedComponentsWithStats(solid, connectivity=8)
    big = sorted(range(1, count), key=lambda n: -stats[n, cv2.CC_STAT_AREA])[:8]
    if len(big) < 8 or stats[big[-1], cv2.CC_STAT_AREA] < 9000:
        raise SystemExit("expected eight separate figures")
    owner = {n: n for n in big}
    for n in range(1, count):  # detached wisps join the nearest body
        if n in owner or not wispy or stats[n, cv2.CC_STAT_AREA] < 90:
            continue
        x, y = centres[n]
        def gap(b):
            left, top, w, h = stats[b, :4]
            return max(left - x, 0, x - left - w) + max(top - y, 0, y - top - h)
        owner[n] = min(big, key=gap)
    order = sorted(big, key=lambda n: (stats[n, 1] + stats[n, 3] / 2 > data.shape[0] / 2, centres[n][0]))
    for n in order:
        mask = np.isin(labels, [k for k, v in owner.items() if v == n])
        cel = data.copy()
        cel[~mask] = 0
        ys, xs = np.where(cel[..., 3] > 24)
        yield cel[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def place(cel, scale):
    # Premultiply before resizing so edges never pick up a pale fringe.
    rgba = cel.astype(np.float32)
    rgba[..., :3] *= rgba[..., 3:] / 255
    h, w = cel.shape[:2]
    size = (max(1, round(w * scale)), max(1, round(h * scale)))
    small = cv2.resize(rgba, size, interpolation=cv2.INTER_AREA)
    alpha = small[..., 3:]
    small[..., :3] = np.where(alpha > 0, small[..., :3] / np.maximum(alpha, 1) * 255, 0).clip(0, 255)
    mass = small[..., 3] > 127
    centre = np.where(mass)[1].mean()
    foot = np.where(mass.any(axis=1))[0].max()
    x, y = round(FOOT_X - centre), FOOT_Y - foot
    x = min(max(x, 4), SIZE - 4 - size[0]) if size[0] < SIZE - 8 else 0
    canvas = Image.new("RGBA", (SIZE, SIZE))
    canvas.paste(Image.fromarray(small.round().astype(np.uint8), "RGBA"), (x, y))
    return canvas, size, y


def solid_size(cels):
    return np.median([np.sqrt((c[..., 3] > 127).sum()) for c in cels])


def stage_scales(folder, name, wanted):
    """One body size across all of a stage's sheets, as large as the canvas allows."""
    sheets = {s: list(figures(Image.open(folder / s / f"{name}.png").convert("RGBA"), name in WISPY)) for s in wanted if (folder / s / f"{name}.png").exists()}
    body = solid_size(sheets["b"])
    ratio = {s: body / solid_size(c) if s in "ab" else SCALE.get((name, s), 1) for s, c in sheets.items()}
    fit = min(min(500 / (c.shape[1] * ratio[s]), 440 / (c.shape[0] * ratio[s])) for s, cels in sheets.items() for c in cels)
    return {s: ratio[s] * fit for s in sheets}


# Head and shoulders of the ready stance: left, top and side of the crop on the 512 canvas.
PORTRAIT = {"mirox": (150, 50, 210), "volkrax": (225, 110, 240), "volkarax": (170, 90, 250), "galefang": (225, 95, 220), "tempestik": (210, 95, 230), "noxvane": (150, 48, 212),
            "aegarthund": (270, 175, 195), "aqualume": (225, 30, 150), "bloomhart": (125, 25, 300), "crestwave": (200, 120, 185), "fernix": (205, 25, 205),
            "foamlet": (165, 40, 235), "gemora": (160, 30, 230), "gleamfang": (250, 112, 170), "prismaris": (133, 50, 235), "prismaris-prime": (165, 25, 190),
            "railshrike": (255, 145, 175), "rambuoy": (145, 38, 230), "reefflash": (290, 58, 180), "riftsnout": (255, 150, 225), "riftusk": (255, 130, 225),
            "stormpetal": (245, 88, 185), "tidaltor": (180, 50, 215), "veilumi": (155, 25, 200), "voltrike": (235, 85, 185)}


def portrait(name):
    x, y, side = PORTRAIT[name]
    cel = Image.open(KEYS / name / "pose-b/01.webp").crop((x, y, x + side, y + side)).resize((256, 256), Image.LANCZOS)
    cel.save(KEYS / name / "portrait.webp", "WEBP", quality=92, method=4)


def main():
    folder = Path(sys.argv[1])
    only = [a for a in sys.argv[2:] if a.startswith("--sheet=")]
    ids = [a for a in sys.argv[2:] if not a.startswith("--")] or sorted(p.stem for p in (folder / "a").glob("*.png"))
    wanted = only[0][8:] if only else SHEETS
    for name in ids:
        staged = stage_scales(folder, name, wanted) if name in STAGES else None
        idle = None if staged else silhouette(HD / name / "idle/01.webp")
        for sheet in wanted:
            if not (folder / sheet / f"{name}.png").exists():
                continue
            cels = list(figures(Image.open(folder / sheet / f"{name}.png").convert("RGBA"), name in WISPY))
            scale = staged[sheet] if staged else idle / solid_size(cels) * SCALE.get((name, sheet), 1)
            out = KEYS / name / f"pose-{sheet}"
            out.mkdir(parents=True, exist_ok=True)
            notes = []
            for n, cel in enumerate(cels, 1):
                if (name, sheet, n) in MIRROR:
                    cel = cel[:, ::-1]
                if name in INKED:
                    cel = ink_blacks(cel.copy())
                canvas, size, top = place(cel, scale)
                if size[0] > SIZE - 8 or top < 0:
                    notes.append(f"{n}:{size}")
                canvas.save(out / f"{n:02d}.webp", "WEBP", quality=92, alpha_quality=100, method=4)
            if staged and sheet == "b":
                portrait(name)
            print(f"{name:11s} {sheet} scale {scale:.3f}", "too large " + " ".join(notes) if notes else "")


if __name__ == "__main__":
    main()
