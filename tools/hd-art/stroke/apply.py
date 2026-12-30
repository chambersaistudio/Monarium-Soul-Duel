"""Give every Monari the same outline, by trimming or adding ink. No redrawing, no credits.

    python3 tools/hd-art/stroke/apply.py            everyone who is off the standard
    python3 tools/hd-art/stroke/apply.py droplet    only these
    python3 tools/hd-art/stroke/apply.py --each     then pose by pose, for sheets that don't match

Stroke 1 is the creator's pick: the line Droplet has in a duel. Every other number is a multiple of
it (docs/gameplay/STROKES.md). Up to 1.5 is passable, 2 is too thick. STANDARD is for everyone; OWN
is for one that needs a number of its own.
"""
import sys
import cv2
import numpy as np
from PIL import Image
from multiprocessing import Pool
from pathlib import Path
from measure import CARD, DUEL, KEYS, SIZES, band

STANDARD = 1.0
OWN = {}
SLACK = .12       # closer than this is already right
INK = np.array([12, 13, 18], np.float32)


def restroke(rgba, change):
    """Add (or, below zero, trim) this many pixels of outline, with a clean smooth edge."""
    pad = int(np.ceil(max(change, 0))) + 4
    art = np.pad(rgba, ((pad, pad), (pad, pad), (0, 0))).astype(np.float32)
    alpha = art[..., 3] / 255
    big = cv2.resize(art[..., 3], None, fx=4, fy=4, interpolation=cv2.INTER_CUBIC)
    solid = (cv2.GaussianBlur(big, (0, 0), 2.4) > 127).astype(np.uint8)
    inside, outside = cv2.distanceTransform(solid, cv2.DIST_L2, 5) / 4, cv2.distanceTransform(1 - solid, cv2.DIST_L2, 5) / 4
    edge = inside - outside
    cover = cv2.resize(np.clip(edge + change + .5, 0, 1), (art.shape[1], art.shape[0]), interpolation=cv2.INTER_AREA)
    if change < 0:
        art[..., 3] = np.minimum(alpha, cover) * 255
    else:
        # The old edge pixels are part ink already; the new line goes under them.
        out = np.maximum(alpha, cover)
        art[..., :3] = np.where(out[..., None] > 0, (art[..., :3] * alpha[..., None] + INK * (out - alpha)[..., None]) / np.maximum(out, 1e-4)[..., None], 0)
        art[..., 3] = out * 255
    art = art.round().clip(0, 255).astype(np.uint8)[pad:-pad, pad:-pad]
    art[art[..., 3] < 6] = 0
    return art


def one(paths, unit, want, scale=False):
    pictures = {p: np.asarray(Image.open(p).convert("RGBA")) for p in paths}
    widths = [w for w in (band(pictures[p]) for p in paths[:3]) if w is not None]
    if not widths:
        return None
    have = float(np.median(widths)) * unit
    if abs(want - have) < SLACK:
        return have, have

    def draw(art, change):
        if scale and change > 0:  # a Codex picture needs a little air for a thicker line
            h, w = art.shape[:2]; k = 1 - 2 * (change + 1) / w; small = cv2.resize(art, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
            art = np.zeros_like(art); y, x = (h - small.shape[0]) // 2, (w - small.shape[1]) // 2; art[y:y + small.shape[0], x:x + small.shape[1]] = small
        return restroke(art, change)
    # A thin or colored line of its own hides under the new one, so look again and correct.
    change, now = (want - have) / unit, have
    for _ in range(4):
        got = [w for w in (band(draw(pictures[p], change)) for p in paths[:3]) if w is not None]
        now = float(np.median(got)) * unit if got else want
        if abs(now - want) < .08:
            break
        change += (want - now) / unit * .8
    for p, art in pictures.items():
        Image.fromarray(draw(art, change), "RGBA").save(p, "WEBP", quality=94, alpha_quality=100, method=5)
    return have, now

def strays(name):
    """A second look, pose by pose: some sheets were drawn with a different line than their sister."""
    want, unit, done = OWN.get(name, STANDARD), DUEL * SIZES.get(name, 1), []
    for p in sorted((KEYS / name).glob("pose-*/*.webp")) if name != "droplet" else []:
        have = band(np.asarray(Image.open(p).convert("RGBA")))
        if have is not None and abs(have * unit - want) > .2:
            r = one([p], unit, want); done.append(f"{p.parent.name[5:]}{int(p.stem)} {r[0]:.2f}>{r[1]:.2f}")
    return f"{name:20s} {' '.join(done) or 'even'}"


def fix(name):
    want, folder = OWN.get(name, STANDARD), KEYS / name
    poses = [folder / "pose-b/01.webp", folder / "pose-a/01.webp", folder / "pose-b/05.webp"]
    poses += [p for p in sorted(folder.glob("pose-*/*.webp")) if p not in poses]
    # Droplet's duel art is the ruler itself.
    duel = "the ruler" if name == "droplet" else one(poses, DUEL * SIZES.get(name, 1), want)
    card = one([folder / "art.webp"], CARD, want, True) if (folder / "art.webp").exists() else None
    say = lambda r: r if isinstance(r, str) else "left alone (black coat)" if r is None else f"{r[0]:.2f}" + ("" if r[0] == r[1] else f" -> {r[1]:.2f}")
    return f"{name:20s} duel {say(duel):16s} card {say(card)}"


if __name__ == "__main__":
    each = "--each" in sys.argv; names = [a for a in sys.argv[1:] if a != "--each"] or sorted(p.name for p in KEYS.iterdir() if (p / "pose-b/01.webp").exists())
    with Pool() as pool:
        for line in pool.imap(strays if each else fix, names):
            print(line, flush=True)
