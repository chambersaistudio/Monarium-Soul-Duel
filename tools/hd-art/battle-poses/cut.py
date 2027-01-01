"""Turn eight-pose master drawings into individual battle cels.

    python3 tools/hd-art/battle-poses/cut.py <masters> [id ...]

<masters>/<sheet>/<id>.png holds eight separate figures (4 across, 2 down) on transparency. Every Monari
has sheets a and b. Some have more: c (extra poses), r (run cycle), s (sword), t (tentacle conducting).
Figures are separated by connected shape, never by slicing along a grid, so a
tail or ear that crosses a cell line stays with its body. Every cel lands on
one shared square canvas with the feet at the same height and the body mass
centred, at one scale per species matched to that species' idle art. The game
places cels on a 512-unit frame; the files hold 768 pixels for it (CEL), so a
fighter stays sharp on a phone's screen.

Outlines: some designs come with a bold black line, some with a thin or a
coloured one. ink() measures the line a drawing already has and adds what is
missing, so every fighter stands on the field with the same weight of line.

Output: tools/hd-art/battle-poses/keys/<id>/pose-<sheet>/01.webp ... 08.webp
(versioned). See docs/gameplay/BATTLE_POSES.md for what each pose is.
"""
import re
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
KEYS = ROOT / "tools/hd-art/battle-poses/keys"
HD = ROOT / "v2/assets/hd"
CEL = 1.5  # file pixels per unit of the 512-unit frame
SIZE, FOOT_X, FOOT_Y = round(512 * CEL), 256 * CEL, round(450 * CEL)
LINE = 3.7        # wanted black line in a duel, in units of the 512 frame (about 1.5 px on a phone)
MOST = 3.2        # and the most that is ever added
INK = (12, 13, 18)
SIZES = {m[1]: float(m[2]) / 3 * 350 / float(m[3]) for m in
         re.finditer(r"'?([\w-]+)'?:\{feet:([\d.]+),sourceHeight:([\d.]+)", (ROOT / "v2/battle-scale.js").read_text())}
# Hand corrections after comparing heads side by side with the idle cel.
SCALE = {("umbralord", "s"): 1.52, ("umbrevane", "s"): 1.50, ("mirox", "s"): 1.17, ("luminox", "c"): 1.066, ("vivix", "c"): .952,
         ("pyrotorch", "c"): .84, ("voltrikane", "r"): .70, ("serpentide", "c"): 1.04,
         # Drawn four to a picture, so twice as big as the rest.
         ("noctfel", "c"): .52, ("peblune", "c"): .69, ("thundrax", "c"): .71}
SHEETS = "abcrst"
# Drawn stumbling toward the opponent; mirrored so a hit knocks them back.
MIRROR = {("miko", "a", 8), ("bloomfawn", "a", 8), ("glintcub", "b", 6),
          ("bloomhart", "b", 2), ("aegarthund", "b", 4), ("riftusk", "a", 4), ("riftusk", "a", 6), ("riftusk", "a", 7), ("reefflash", "a", 4), ("reefflash", "a", 8),
          ("shadynt", "a", 6), ("shadynt", "a", 8), ("shadynt", "b", 1), ("shadynt", "b", 8), ("shadrift", "b", 1),
          ("shadereave", "a", 8), ("shadereave", "b", 1), ("shadereave", "b", 8)}
# Version 3.7 sheets: hits drawn falling the wrong way, and slams that face away.
MIRROR |= {(skin, "a", 8) for skin in """mu mueclis thundrileon-attack boltling stormtalon quartzen
    gravarok lunovir pyrumew pyranima seraphox aurelis vivix noxvane""".split()}
MIRROR |= {("voltiger", "b", 3)}
# Drawn looking away from the opponent (version 3.11).
MIRROR |= {("scorchodon", "a", n) for n in (1, 6, 7)} | {("pyranima", "a", 4), ("aegarthund", "a", 7), ("tempestik", "b", 7)}
# Version 3.8, drawn with Sunburst: the otter pup looks left on most of its sheet.
MIRROR |= {("serpentide", "b", 1)}
MIRROR |= {("tidelet", "a", n) for n in (1, 3, 4, 7)} | {("tidelet", "b", n) for n in (1, 2, 3, 5)}
# Evolved stages (v2/stages.js). They have no idle clip to be measured against, so
# the biggest pose fills the canvas and battle-scale.js sets the size in a duel.
STAGES = {"mirox", "volkrax", "volkarax", "galefang", "tempestik", "noxvane",
          "voltrike", "railshrike", "stormpetal", "bloomhart", "aegarthund", "riftusk", "gleamfang",
          "veilumi", "reefflash", "rambuoy", "tidaltor", "crestwave", "aqualume", "prismaris-prime",
          # First stages that joined after the idle clips were retired: poses are all they have.
          "foamlet", "gemora", "fernix", "prismaris", "wispiki", "vexmaki", "malakuro",
          "shadynt", "shadrift", "shadereave", "voltigra", "vivix-dark", "vivix-light", "glacia"}
# Version 3.7: one sheet of sixteen poses each (split.py).
STAGES |= set("""ragrin harlegrin maligrin mu mueclis spinlet webburn arachnixor corali coravyn coralyth voltiger thundrileon thundrileon-attack boltling stormtalon stellison amplaris luminox quartzen gravarok solynx monarum flareodon pyrumew pyranima kitserah seraphox lunyx lunarok lunepi lunepir lunovir aurelle aurelis aurelion vivix inferx inferx-reaper hell-sovereign frostrend glaciarion pyrotorch inferlore thornadon sylvatitan umbrevane umbralord gemorax
    flarepaw inferlore sproutodon scorchodon voltrix voltrikane flarevoltus tidelet tidelash aquari aquarion celphin serpentide
    mosslet golemoss gaialith noctyst vivix-flora sylphox zephyroo zephyrael puffri airi skyri halotus""".split())
# Version 3.26: the first batch of everyday Monari. Drawn with Sunburst 2.6 and sharpened four times.
WILD = set("""nubin duskle ashkin boltit pebblit frostkit mossprig shadowkit cosmit peblune reedstep rubblet
    mistowl thornfawn pinmant coalboar veltin noctolin kryss lunaraft chronibun nubolt nubrant raveloop
    cindermolt rivenspar cragmole sleetrin brushare noctfel nebulisk tallcrest praisong basalisk monolisk borealune
    brambuck grovehart shearmantis ferrimantis furnatusk veltorn velmere umbraplate venshad noxkra astravane temporun
    aevorite""".split())
# Version 3.27: the crews, and Umbrelet's grown forms from his new sheet.
WILD |= set("""lumikid rubilith solenoris fernling verdrake gladiaroth lynxor voltlynx voltabby monarion monarium breezfur
     skystrike rhinkit ferrohorn bastorhin arclaw splashit ripperun shadowfin joltling drakolt thundrax lunaire cindralis nebul astriven astriven-divine gravlet gravenor umbrevane umbralord ignirith verdantis""".split())
STAGES |= WILD
STAGES |= {"lavyke"}  # 3.29: its old everyday clips are gone, poses are all it has
# These two trail loose ribbon wisps that belong to the drawing.
WISPY = {"uvee", "uvee-astral", "nimbli", "veilumi", "prismaris", "prismaris-prime", "crestwave", "aqualume", "wispiki", "vexmaki", "malakuro", "shadynt", "shadrift", "shadereave", "glacia",
         "inferx", "inferx-reaper", "hell-sovereign", "flarevoltus", "sylphox", "halotus", "noctyst", "astriven", "astriven-divine"}


# Drawn with Sunburst straight from the approved sheets (3.8): the line is already part of the
# picture, and flames have a red one on purpose. Only a touch is added so they hold on the field.
FINISHED = set("""arachnixor ragrin harlegrin maligrin flarepaw pyrotorch inferlore flareodon scorchodon sproutodon thornadon sylvatitan inferx inferx-reaper hell-sovereign
    voltrix voltrikane flarevoltus tidelet tidelash aquari aquarion celphin serpentide mosslet golemoss gaialith noctyst vivix-flora
    sylphox zephyroo zephyrael puffri airi skyri halotus""".split())
FINISHED |= WILD
# Version 3.29: redrawn with Sunburst 2.6 to match the vivid ones.
FINISHED |= set("""frostrend glaciarion lavyke volkrax volkarax""".split())
# Already drawn with a bold line of their own; the creator wants nothing added.
BARE = {"droplet", "flarepaw", "sproutodon", "luminox"}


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


def own_line(cels):
    """Thickness in master pixels of the near-black line the drawing already has."""
    runs = []
    for cel in cels:
        rgb, solid = cel[..., :3].astype(np.float32), (np.pad(cel[..., 3], 2) > 200).astype(np.uint8)
        dark = np.pad(rgb.max(axis=2), 2, constant_values=255) < 62  # a dark blue or green line is not a black one
        depth = cv2.distanceTransform(solid, cv2.DIST_L2, 5)
        runs.append([(dark & (depth > d) & (depth <= d + 1)).sum() / max(1, ((depth > d) & (depth <= d + 1)).sum()) for d in range(7)])
    share = np.median(runs, axis=0)
    # A dark coat is dark all the way in; that is body, not line.
    return float(np.clip((share - share[-1] * .999) / max(.05, 1 - share[-1]), 0, 1).sum()) if share[-1] < .75 else 4.0


def missing_line(name, cels, scale):
    """Master pixels of ink to add so the line reaches LINE at this fighter's size."""
    if name in BARE:
        return 0, own_line(cels) * scale / CEL * SIZES.get(name, 1)
    size = SIZES.get(name, 1)
    have = own_line(cels) * scale / CEL * size
    return min(1.1 if name in FINISHED else MOST, max(0, LINE - have)) / size * CEL / scale, have


def ink(cel, radius):
    """A smooth near-black line of this many pixels round the solid drawing."""
    if radius < .35:
        return cel
    pad, fine = int(np.ceil(radius)) + 3, 4
    rgba = np.pad(cel, ((pad, pad), (pad, pad), (0, 0))).astype(np.float32)
    alpha = rgba[..., 3:] / 255
    # Measured on a four times finer grid: at drawing size the line came out in steps.
    h, w = alpha.shape[:2]
    big = cv2.resize(alpha[..., 0], (w * fine, h * fine), interpolation=cv2.INTER_CUBIC)
    outside = cv2.distanceTransform((big < .5).astype(np.uint8), cv2.DIST_L2, 5) / fine
    line = cv2.resize(np.clip((radius - outside) * fine + .5, 0, 1).astype(np.float32), (w, h), interpolation=cv2.INTER_AREA)[..., None]
    cover = alpha + line * (1 - alpha)
    rgba[..., :3] = np.where(cover > 0, (rgba[..., :3] * alpha + np.array(INK, np.float32) * line * (1 - alpha)) / np.maximum(cover, 1e-4), 0)
    rgba[..., 3:] = cover * 255
    return rgba.round().clip(0, 255).astype(np.uint8)


def place(cel, scale):
    # Premultiply before resizing so edges never pick up a pale fringe.
    rgba = cel.astype(np.float32)
    rgba[..., :3] *= rgba[..., 3:] / 255
    h, w = cel.shape[:2]
    size = (max(1, round(w * scale)), max(1, round(h * scale)))
    small = cv2.resize(rgba, size, interpolation=cv2.INTER_AREA if scale < 1 else cv2.INTER_CUBIC).clip(0, 255)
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


# Every sheet drawn by the same hand at the same size: nothing to even out.
UNIFORM = {"flarepaw", "inferlore", "arachnixor"}


def stage_scales(folder, name, wanted):
    """One body size across all of a stage's sheets, as large as the canvas allows."""
    sheets = {s: list(figures(Image.open(folder / s / f"{name}.png").convert("RGBA"), name in WISPY)) for s in wanted if (folder / s / f"{name}.png").exists()}
    body = solid_size(sheets["b"])
    ratio = {s: 1 if name in UNIFORM else body / solid_size(c) if s in "ab" else SCALE.get((name, s), 1) for s, c in sheets.items()}
    fit = min(min(490 * CEL / (c.shape[1] * ratio[s]), 434 * CEL / (c.shape[0] * ratio[s])) for s, cels in sheets.items() for c in cels)
    return {s: ratio[s] * fit for s in sheets}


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
            scale = staged[sheet] if staged else idle * CEL / solid_size(cels) * SCALE.get((name, sheet), 1)
            line, have = missing_line(name, cels, scale)
            out = KEYS / name / f"pose-{sheet}"
            out.mkdir(parents=True, exist_ok=True)
            notes = []
            for n, cel in enumerate(cels, 1):
                if (name, sheet, n) in MIRROR:
                    cel = cel[:, ::-1]
                canvas, size, top = place(ink(cel, line), scale)
                if size[0] > SIZE - 8 or top < 0:
                    notes.append(f"{n}:{size}")
                canvas.save(out / f"{n:02d}.webp", "WEBP", quality=92, alpha_quality=100, method=4)
            print(f"{name:15s} {sheet} scale {scale:.3f}  line {have:.2f} + {line * scale / CEL * SIZES.get(name, 1):.2f}", "too large " + " ".join(notes) if notes else "")


if __name__ == "__main__":
    main()
