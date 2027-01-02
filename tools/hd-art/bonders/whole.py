"""Cut everything one person does on the map from sheets drawn after one approved master.

    python3 tools/hd-art/bonders/whole.py <masters> <name> [standing height in a 480 cel]

<masters>/ holds  field.png      standing: front, side facing left, back (flat magenta or transparent)
                  left-1/2, down-1/2, up-1/2, run-left-1/2, run-down-1/2, run-up-1/2.png
                                 six frames each (3 x 2), redrawn from refs/motion-<clip>.jpg
                  (or one left.png, down.png, … with all twelve in 6 x 2. A clip that is not there is left out:
                  nobody has to run towards us, see stroller() in v2/frame-cache.js)
                  moods.png      how they feel, 3 x 2, named in MOODS; only this sheet may be given
                  arms.png       front, left, back: one arm out (top), both arms out (bottom)
                  acts.png       command, halt, folded, hit, spent, kneel
Written to v2/assets/hd/bonders/<name>/: down/00 (standing), side, front, back, run-side,
run-front, run-back (01 to 12) and poses/<pose>.webp. Everybody stands at the same height in all of it.
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent))
from transfer import BONDERS, FRAMES, anchors, guide
from stroll import keyed

CLIPS = {"left": "side", "down": "front", "up": "back", "run-left": "run-side", "run-down": "run-front", "run-up": "run-back"}
ACTS = ["command", "halt", "folded", "hit", "spent", "kneel"]
MOODS = {"lucian": ["smile", "shock", "plead", "cry", "sit", "lean"], "": ["smile", "shock", "angry", "sad", "think", "talk"]}
W, H, FLOOR = 420, 480, 456


def sheet(path):
    im = Image.open(path)
    a = np.asarray(im if im.mode == "RGBA" else keyed(path)).copy()
    # What is left of a soft halo around the figure is not part of it.
    al = a[..., 3].astype(np.float32); a[..., 3] = np.clip((al - 26) / 222 * 255, 0, 255).astype(np.uint8)
    return a


def figures(data, count, rows):
    solid = cv2.dilate((data[..., 3] > 90).astype(np.uint8), np.ones((7, 7), np.uint8))
    n, labels, stats, centres = cv2.connectedComponentsWithStats(solid, connectivity=8)
    big = sorted(range(1, n), key=lambda k: -stats[k, cv2.CC_STAT_AREA])[:count]
    assert len(big) == count, "expected %d separate figures" % count
    big.sort(key=lambda k: (int(centres[k][1] // (data.shape[0] / rows)), centres[k][0]))
    for k in big:
        cel = data.copy(); cel[labels != k] = 0
        x, y, w, h = stats[k, :4]
        yield cel[y:y + h, x:x + w]


def sized(cel, scale):
    f = cel.astype(np.float32); f[..., :3] *= f[..., 3:] / 255
    f = cv2.resize(f, (round(cel.shape[1] * scale), round(cel.shape[0] * scale)), interpolation=cv2.INTER_AREA if scale < 1 else cv2.INTER_CUBIC)
    a = f[..., 3:]; f[..., :3] = np.where(a > 0, f[..., :3] / np.maximum(a, 1) * 255, 0)
    return f.clip(0, 255).round().astype(np.uint8)


def put(cel, path, size, x, floor, axis="head"):
    """Feet on `floor`, and the head (or the middle of the whole figure) at `x`."""
    _, bottom, head = anchors(cel[..., 3])
    cols = np.where((cel[..., 3] > 140).any(axis=0))[0]
    at = head if axis == "head" else (cols[0] + cols[-1]) / 2
    left = round(x - at)
    if axis != "head" or cel.shape[1] + left > size[0] or left < 0:
        left = min(max(left, 2), size[0] - cel.shape[1] - 2)
    out = Image.new("RGBA", size); out.paste(Image.fromarray(cel, "RGBA"), (left, round(floor - bottom)))
    path.parent.mkdir(parents=True, exist_ok=True); out.save(path, quality=92, alpha_quality=100, method=6)


def tall(cel):
    top, foot, _ = anchors(cel[..., 3]); return foot - top


def main():
    masters, name = Path(sys.argv[1]), sys.argv[2]; only = sys.argv[4:]  # clips, to cut a few again
    out = BONDERS / name
    idle = np.asarray(Image.open(out / "down/00.webp").convert("RGBA"))[..., 3]
    top, foot, _ = anchors(idle); stand = float(sys.argv[3]) if len(sys.argv) > 3 else (foot - top) * H / idle.shape[0]
    big = 1.5  # standing drawings are kept half as large again: they are looked at the longest
    if (masters / "moods.png").exists() and (not only or "moods" in only):
        names = MOODS.get(name, MOODS[""]); feel = list(figures(sheet(masters / "moods.png"), 6, 2)); k = stand * big / np.median([tall(feel[i]) for i in (0, 1)])
        for cel, pose in zip(feel, names):
            if pose == "lean": cel = cel[:, ::-1]  # drawn facing right; everything in poses/ faces left
            cel = sized(cel, min(k, 620 / cel.shape[1])); put(cel, out / f"poses/{pose}.webp", (630, 720), 315, FLOOR * big - 1, "box" if pose in ("plead", "sit", "lean") else "head")
        print("moods", *names, flush=True)
    if only == ["moods"]: return
    field = list(figures(sheet(masters / "field.png"), 3, 1)); k = stand * big / tall(field[0])
    put(sized(field[0], k), out / "down/00.webp", (480, 720), 240, FLOOR * big - 1)
    for cel, pose in zip(field, ["stand-down", "stand-left", "stand-up"]):
        put(sized(cel, k), out / f"poses/{pose}.webp", (630, 720), 315, FLOOR * big - 1)
    arms = list(figures(sheet(masters / "arms.png"), 6, 2)); k = stand * big / np.median([tall(c) for c in arms])
    for cel, pose in zip(arms, [f"{a}-{d}" for a in ("reach", "hold") for d in ("down", "left", "up")]):
        put(sized(cel, k), out / f"poses/{pose}.webp", (630, 720), 315, FLOOR * big - 1)
    acts = list(figures(sheet(masters / "acts.png"), 6, 2)); k = stand * big / np.median([tall(acts[i]) for i in (0, 2)])
    for cel, pose in zip(acts, ACTS):
        cel = sized(cel, min(k, 620 / cel.shape[1])); put(cel, out / f"poses/{pose}.webp", (630, 720), 315, FLOOR * big - 1, "head" if pose in ("halt", "folded", "spent") else "box")
    for clip, folder in CLIPS.items():
        if only and clip not in only: continue
        one = (masters / f"{clip}.png").exists()
        if not one and not (masters / f"{clip}-1.png").exists(): continue
        cels = list(figures(sheet(masters / f"{clip}.png"), 12, 2)) if one else [c for half in (1, 2) for c in figures(sheet(masters / f"{clip}-{half}.png"), 6, 2)]
        spans = [anchors(np.asarray(guide(clip, i))[..., 3]) for i in range(FRAMES)]
        still = "right" if "left" in clip else clip.replace("run-", "")
        atop, afoot, _ = anchors(np.asarray(Image.open(BONDERS / "amari" / still / "00.webp").convert("RGBA"))[..., 3])
        ratio, floor = stand / (afoot - atop), max(f for _, f, _ in spans)
        want = np.median([f - t for t, f, _ in spans]) * ratio
        for part in ([range(12)] if one else [range(0, 6), range(6, 12)]):  # two pictures, one size
            k = np.median([(spans[i][1] - spans[i][0]) * ratio / tall(cels[i]) for i in part])
            if clip == "run-down": k *= .92  # a run towards us comes out a little too large
            for i in part:
                put(sized(cels[i], k), out / folder / f"{i + 1:02d}.webp", (W, H), W / 2 - (62 if clip == "run-left" else 0), FLOOR - (floor - spans[i][1]) * ratio)
        print(f"{folder:10s} height {want:.0f} of {stand:.0f}", flush=True)


if __name__ == "__main__":
    main()
