"""Register illustrated Bonder sheets and bake HD game frames.

Run with Python, Pillow, NumPy, and SciPy. Input plates are preserved with their
original alpha; the runtime loads the independent WebP exposures.
"""
from pathlib import Path
from dataclasses import dataclass

import numpy as np
from PIL import Image, ImageChops, ImageFilter
from scipy import ndimage

WORKSHOP = Path(__file__).resolve().parent
ROOT = WORKSHOP.parents[2]
MASTERS = WORKSHOP / "masters"
SHEETS = WORKSHOP / "sheets"
DEST = ROOT / "v2/assets/hd/bonders"
SIZE = (320, 480)
PIVOT = (160, 456)
# Plate indices 3 and 7 lift the knee to hip height. Leave those drawings out.
GROUND_WALK = (0, 1, 2, 4, 5, 6, 8)
BONDERS = ("amari", "player")
NPCS = ("renzo", "erix", "warren_ellis")


@dataclass
class Island:
    label: int
    area: int
    box: tuple

    @property
    def center(self):
        left, top, right, bottom = self.box
        return (left + right) / 2, (top + bottom) / 2


def trim_matte(source, threshold=10):
    """Discard transparent-pixel noise while preserving antialiased edges."""
    alpha = source.getchannel("A")
    alpha = alpha.point(lambda n: 0 if n < threshold else n)
    source.putalpha(alpha)
    return source


def cut_sheet(path, columns, rows):
    """Separate connected silhouettes including extremities outside uniform cells."""
    im = trim_matte(Image.open(path).convert("RGBA"))
    alpha = np.asarray(im.getchannel("A"))
    # A 3x3 footprint joins the fine lines of the illustrated characters.
    labels, count = ndimage.label(alpha >= 35, structure=np.ones((3, 3)))
    boxes = ndimage.find_objects(labels)
    areas = np.bincount(labels.ravel(), minlength=count + 1)
    islands = []
    for label, region in enumerate(boxes, start=1):
        if not region or areas[label] < 36:
            continue
        yy, xx = region
        islands.append(Island(label, areas[label], (xx.start, yy.start, xx.stop, yy.stop)))

    ordered = sorted(islands, key=lambda island: island.area, reverse=True)
    count_expected = columns * rows
    heroes = ordered[:count_expected]
    if len(heroes) != count_expected:
        raise ValueError(f"Expected {count_expected} cutouts in {path.name}, found {len(heroes)}")
    if min(c.area for c in heroes) / max(c.area for c in heroes) < .24:
        raise ValueError(f"Unbalanced silhouette sizes in {path.name}")

    by_height = sorted(heroes, key=lambda island: island.center[1])
    ordered_heroes = []
    for row in range(rows):
        group = by_height[row * columns:(row + 1) * columns]
        ordered_heroes.extend(sorted(group, key=lambda island: island.center[0]))
    cels = []
    for h in ordered_heroes:
        x0, y0, x1, y1 = h.box
        # Restore alpha antialiasing and truly nearby detached hair/sketch pixels.
        margin = 6
        box = (max(0, x0 - margin), max(0, y0 - margin), min(im.width, x1 + margin), min(im.height, y1 + margin))
        cel = im.crop(box)
        primary = labels[box[1]:box[3], box[0]:box[2]] == h.label
        mask = ndimage.binary_dilation(primary, iterations=4)
        clean_alpha = np.where(mask, np.asarray(cel.getchannel("A")), 0).astype("uint8")
        cel.putalpha(Image.fromarray(clean_alpha))
        cels.append(cel.crop(cel.getbbox()))
    return cels


def register(cel, target_height, foot_x=None):
    # A fixed ground contact and headroom keep source-sheet placement from
    # becoming unintentional skating or bobbing in game.
    scale = min(target_height / cel.height, (SIZE[0] - 8) / cel.width)
    width, height = round(cel.width * scale), round(cel.height * scale)
    actor = cel.resize((width, height), Image.Resampling.LANCZOS)
    # Register to the head/upper chest rather than the overall silhouette center
    # to avoid sideways jumps when one hand extends or the feet spread.
    alpha = np.asarray(actor.getchannel("A")) >= 125
    rr, cc = np.nonzero(alpha[round(height * .06):round(height * .28)])
    center = round(float(np.median(cc))) if foot_x is None else round(width * foot_x)
    x = max(4, min(SIZE[0] - width - 4, PIVOT[0] - center))
    y = PIVOT[1] - height
    canvas = Image.new("RGBA", SIZE)
    canvas.alpha_composite(actor, (x, y))
    if not (0 <= x and x + width <= SIZE[0] and y >= 0):
        raise ValueError("Clipped registration")
    return canvas


def relax_stride(frame):
    """Bring extended profile feet closer to the hips, keeping the soles level."""
    step = 8
    mesh = []
    def source(x, y):
        # The shift saturates at the shoes, preserving their drawn width.
        lower = np.clip((y - 260) / 140, 0, 1)
        shift = 15 * lower * lower * (3 - 2 * lower) * np.tanh((x - PIVOT[0]) / 44)
        return (float(x + shift), y)
    for y in range(0, SIZE[1], step):
        for x in range(0, SIZE[0], step):
            r, b = x + step, y + step
            mesh.append(((x, y, r, b), (*source(x,y), *source(x,b), *source(r,b), *source(r,y))))
    return frame.transform(SIZE, Image.Transform.MESH, mesh, resample=Image.Resampling.BICUBIC)


def save_frame(who, direction, index, frame):
    folder = DEST / who / direction
    folder.mkdir(exist_ok=True, parents=True)
    frame.save(folder / f"{index:02d}.webp", quality=88, method=4, alpha_quality=100)


def package_sheet(who, poses):
    """Production sheet is a second representation for game-art tools and review."""
    sheet = Image.new("RGBA", (SIZE[0] * len(GROUND_WALK), SIZE[1] * 4))
    for row, direction in enumerate(("down", "left", "right", "up")):
        for column, frame in enumerate(poses[direction]):
            sheet.alpha_composite(frame, (column * SIZE[0], row * SIZE[1]))
    SHEETS.mkdir(exist_ok=True, parents=True)
    sheet.save(SHEETS / f"{who}-walk.webp", quality=91, method=4, alpha_quality=100)


def make_portrait(who):
    folder = ROOT / "public/assets/characters" / who
    path = folder / ("reference/fullbody.png" if who == "player" else "portraits/neutral.png")
    pic = Image.open(path).convert("RGBA")
    red, green, blue, alpha = pic.split()
    chroma = ImageChops.subtract(green, ImageChops.lighter(red, blue))
    matte = chroma.point(lambda n: min(255, max(0, (n - 18) * 8)))
    alpha = ImageChops.subtract(alpha, matte)
    alpha = alpha.point(lambda n: 0 if n < 40 else n)
    pic.putalpha(alpha)
    if who == "player":
        x0, y0, x1, y1 = alpha.getbbox()
        side = round((y1-y0) * .335)
    else:
        inset = 10
        inner = alpha.crop((inset, inset, pic.width-inset, pic.height-inset)).filter(ImageFilter.MedianFilter(5)).getbbox()
        x0, y0, x1, y1 = [k + inset for k in inner]
        side = max(x1-x0, y1-y0)
    center = (x0+x1)//2
    box = (center-side//2, y0, center+(side+1)//2, y0+side)
    portrait = pic.crop(box).resize((512,512), Image.Resampling.LANCZOS)
    dest = DEST / who
    dest.mkdir(exist_ok=True, parents=True)
    portrait.save(dest / "portrait.webp", quality=92, method=4, alpha_quality=100)


def main():
    for who in BONDERS:
        poses = {}
        for direction in ("down", "up", "right", "left"):
            cels = cut_sheet(MASTERS / f"{who}-{direction}.webp", 3, 3)
            walk_height = (382, 380, 377, 381, 384, 380, 377, 381, 384)
            frames = [register(cels[i], walk_height[i]) for i in GROUND_WALK]
            if direction in ("left", "right"):
                frames[1:] = [relax_stride(frame) for frame in frames[1:]]
            poses[direction] = frames
        for direction, frames in poses.items():
            if len({im.tobytes() for im in frames}) != len(GROUND_WALK):
                raise ValueError(f"Duplicate poses in {who}/{direction}")
            for i, im in enumerate(frames):
                save_frame(who, direction, i, im)
        package_sheet(who, poses)
    for who, cel in zip(NPCS, cut_sheet(MASTERS / "camp-cast.webp", 3, 1)):
        save_frame(who, "down", 0, register(cel, 404 if who == "warren_ellis" else 382))
    for who in (*BONDERS, *NPCS):
        make_portrait(who)


if __name__ == "__main__":
    main()
