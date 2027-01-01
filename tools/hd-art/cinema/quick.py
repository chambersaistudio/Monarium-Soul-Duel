"""Key frames for the Soul Bursts that are drawn in code from battle poses.

    python3 tools/hd-art/cinema/quick.py <masters> [skin ...]
    python3 tools/hd-art/cinema/quick.py ghosts <folder> [skin ...]

`ghosts` cuts a sheet of six silhouettes (grin, laugh, run, gather, leap, claw)
into g1.webp to g6.webp for a skin whose Soul Burst uses copies of itself.

Takes the same eight-pose masters as battle-poses/cut.py and saves, for every
skin, its close-up (`eyes`), its power pose (`hero`) and its finishing pose
(`strike`) at full drawing size into v2/assets/cinema/quick/<skin>/.
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "tools/hd-art/battle-poses"))
import cut  # noqa: E402
OUT = ROOT / "v2/assets/cinema/quick"
# The pose each line shows for power, and the one it finishes with. Grown stages use the same two.
LINES = {
    "voltkit": ("b2", "a5"), "pangnor": ("a4", "b7"), "pufflet": ("a2", "a7"), "sparail": ("b2", "a3"), "budzap": ("b6", "b5"),
    "bloomfawn": ("a6", "b5"), "duskhare": ("b6", "a4"), "chipcub": ("a4", "b6"), "glintcub": ("b5", "b7"), "lavyke": ("b4", "a6"),
    "nimbli": ("a4", "b4"), "zapolotl": ("b4", "b5"), "lambeau": ("b2", "b5"), "foamlet": ("b8", "b6"), "gemora": ("b6", "b5"),
    "fernix": ("a4", "b7"), "prismaris": ("b4", "a6"), "miko": ("b4", "a7"), "wispiki": ("b6", "a2"),
    "shadynt": ("b6", "a2"),  "vivix-dark": ("b6", "b3"), "vivix-light": ("b6", "a4"), "glacia": ("b6", "b3"),
    # Version 3.7
    "mu": ("b6", "b7"), "spinlet": ("b8", "b6"), "corali": ("b6", "b7"), "voltiger": ("b6", "a2"), "boltling": ("b6", "b7"), "stellison": ("b8", "b6"), "luminox": ("b1", "b5"), "quartzen": ("b1", "b2"), "gravlet": ("b6", "b2"), "solynx": ("b6", "b5"), "monarum": ("b8", "b6"), "flareodon": ("b6", "a2"), "pyrumew": ("b8", "b6"), "kitserah": ("b8", "b6"), "lunyx": ("b6", "a2"), "lunepi": ("b6", "b5"), "aurelle": ("b8", "b6"), "vivix": ("b8", "a2"), "inferx": ("b1", "a2"),
    # Version 3.8: the Pillars' other partners and Damon's
    "tidelet": ("b6", "a2"), "aquari": ("b6", "b5"), "celphin": ("b6", "b5"), "serpentide": ("b6", "b5"), "mosslet": ("b6", "b2"), "noctyst": ("b6", "b5"), "vivix-flora": ("b6", "b5"), "puffri": ("b6", "b7"), "sylphox": ("b6", "a2"), "zephyroo": ("b6", "b7"), "halotus": ("b6", "b5"), "voltrix": ("b6", "b2"), "razlit": ("b6", "b2"), "smokub": ("b6", "b7"), "ossiflare": ("b6", "b5"), "ragrin": ("b6", "b5"),
    # Version 3.26: the everyday Monari
    "nubin": ("b6", "b3"), "duskle": ("b6", "b5"), "ashkin": ("b6", "b5"), "boltit": ("b6", "b7"), "pebblit": ("b6", "b3"), "frostkit": ("b6", "b5"), "mossprig": ("b6", "b5"),
    "shadowkit": ("b6", "a2"), "cosmit": ("b6", "b5"), "peblune": ("b6", "b5"), "reedstep": ("b6", "b2"), "rubblet": ("b6", "b3"), "mistowl": ("b6", "b5"), "thornfawn": ("b6", "b2"),
    "pinmant": ("b6", "b7"), "coalboar": ("b6", "b2"), "veltin": ("b6", "b2"), "noctolin": ("b6", "b3"), "kryss": ("b6", "b5"), "lunaraft": ("b6", "b7"), "chronibun": ("b6", "b5"),
    # Version 3.27: the crews
    "lumikid": ("b6", "b5"), "fernling": ("b6", "a2"), "breezfur": ("b6", "b7"), "rhinkit": ("b6", "b2"), "splashit": ("b6", "a2"), "arclaw": ("b6", "a2"), "joltling": ("b6", "b5"),
    "lunaire": ("b6", "b7"), "cindralis": ("b6", "b5"), "ignirith": ("b6", "b3"), "nebul": ("b6", "b5"), "voltabby": ("b6", "a2"),
    # Only for the grown starters: they share their young form's hand-made movie idea, drawn in code.
    "uvee": ("b6", "b5"), "droplet": ("b6", "b7"), "flarepaw": ("b6", "b5"), "sproutodon": ("b6", "b2"), "umbrelette": ("b1", "a2"),
}
STAGES = {"flareodon": ["scorchodon"], "tidelet": ["tidelash"], "aquari": ["aquarion"], "mosslet": ["golemoss", "gaialith"], "puffri": ["airi", "skyri"], "zephyroo": ["zephyrael"], "voltrix": ["voltrikane", "flarevoltus"], "razlit": ["voltraze"], "smokub": ["smolderoar", "ursinferno"], "ragrin": ["harlegrin", "maligrin"],
          "miko": ["mirox"], "wispiki": ["vexmaki", "malakuro"], "shadynt": ["shadrift", "shadereave"], "sparail": ["voltrike", "railshrike"], "budzap": ["stormpetal"], "bloomfawn": ["bloomhart"], "pangnor": ["aegarthund"],
          "chipcub": ["riftusk"], "glintcub": ["gleamfang"], "nimbli": ["veilumi"], "zapolotl": ["reefflash"], "lambeau": ["rambuoy", "tidaltor"],
          "lavyke": ["volkrax", "volkarax"], "pufflet": ["galefang", "tempestik"], "duskhare": ["noxvane"], "foamlet": ["crestwave", "aqualume"], "prismaris": ["prismaris-prime"], "gemora": ["gemorax"],
          "mu": ["mueclis"], "spinlet": ["webburn", "arachnixor"], "corali": ["coravyn", "coralyth"], "voltiger": ["thundrileon", "thundrileon-attack"], "boltling": ["stormtalon"], "stellison": ["amplaris"], "pyrumew": ["pyranima"], "kitserah": ["seraphox"], "lunyx": ["lunarok"], "lunepi": ["lunepir", "lunovir"], "aurelle": ["aurelis", "aurelion"], "inferx": ["inferx-reaper", "hell-sovereign"], "droplet": ["frostrend", "glaciarion"], "flarepaw": ["pyrotorch", "inferlore"], "sproutodon": ["thornadon", "sylvatitan"], "umbrelette": ["umbrevane", "umbralord"]}
STAGES |= {"lumikid": ["rubilith", "solenoris"], "fernling": ["verdrake", "gladiaroth"], "breezfur": ["skystrike"], "rhinkit": ["ferrohorn", "bastorhin"], "splashit": ["ripperun", "shadowfin"],
           "joltling": ["drakolt", "thundrax"], "voltabby": ["voltigra"], "gravlet": ["gravenor", "gravarok"], "voltkit": ["lynxor", "voltlynx"], "monarum": ["monarion", "monarium"], "uvee": ["astriven", "astriven-divine"]}
STAGES |= {"nubin": ["nubolt", "nubrant"], "duskle": ["raveloop"], "ashkin": ["cindermolt"], "boltit": ["rivenspar"], "pebblit": ["cragmole"],
           "frostkit": ["sleetrin"], "mossprig": ["brushare"], "shadowkit": ["noctfel"], "cosmit": ["nebulisk"], "reedstep": ["tallcrest", "praisong"],
           "rubblet": ["basalisk", "monolisk"], "mistowl": ["borealune"], "thornfawn": ["brambuck", "grovehart"], "pinmant": ["shearmantis", "ferrimantis"], "coalboar": ["furnatusk"],
           "veltin": ["veltorn", "velmere"], "noctolin": ["umbraplate"], "kryss": ["venshad", "noxkra"], "lunaraft": ["astravane"], "chronibun": ["temporun", "aevorite"]}
GROWN_ONLY = {"uvee", "miko", "droplet", "flarepaw", "umbrelette"}  # the young form has its own movie
SKINS = {skin: line for line in LINES for skin in ([] if line in GROWN_ONLY else [line]) + STAGES.get(line, [])}
# Head box on the ready stance: left, top, side, as shares of the figure's longer edge.
HEAD = {"voltkit": (180, 10, 160), "pangnor": (195, 30, 145), "pufflet": (135, 0, 205), "sparail": (130, 0, 210), "budzap": (95, 70, 187), "bloomfawn": (0, 10, 187),
        "duskhare": (20, 30, 140), "chipcub": (130, 10, 210), "glintcub": (130, 5, 194), "lavyke": (175, 95, 165), "nimbli": (70, 50, 210), "zapolotl": (125, 30, 215), "lambeau": (80, 0, 230),
        "wispiki": (62, 70, 155), "vexmaki": (102, 51, 126), "malakuro": (102, 54, 116),
        "shadynt": (55, 80, 170), "shadrift": (70, 25, 108), "shadereave": (85, 28, 78), "voltigra": (85, 15, 95), "vivix-dark": (105, 35, 125), "vivix-light": (100, 30, 125), "glacia": (95, 20, 80),
        # Version 3.7
        "flarepaw": (35, 0, 190), "pyrotorch": (75, 10, 165), "inferlore": (70, 5, 145), "flareodon": (145, 5, 180), "scorchodon": (190, -5, 150), "sproutodon": (30, 5, 190),
        "thornadon": (125, 20, 150), "sylvatitan": (125, 0, 140), "inferx": (185, 50, 160), "inferx-reaper": (115, 0, 135), "hell-sovereign": (140, 0, 130),
        "ragrin": (38, 47, 172), "harlegrin": (82, 38, 122), "maligrin": (76, 14, 108), "voltrix": (20, 0, 175), "voltrikane": (55, 0, 145), "flarevoltus": (30, 0, 125), "tidelet": (165, 48, 165), "aquarion": (40, 0, 125),
        "tidelash": (125, 5, 125), "aquari": (15, -5, 210), "celphin": (110, 0, 120), "serpentide": (122, 4, 135), "mosslet": (25, 10, 200), "golemoss": (75, 0, 130), "gaialith": (105, 10, 120), "noctyst": (55, 15, 150), "vivix-flora": (85, 0, 165),
        "sylphox": (200, 0, 145), "zephyroo": (180, 0, 150), "zephyrael": (135, -22, 145), "puffri": (60, 0, 205), "airi": (115, 0, 140), "skyri": (90, 0, 130), "halotus": (60, 20, 165),
        "mu": (52, -12, 180), "mueclis": (55, -5, 120), "spinlet": (130, 20, 175), "webburn": (10, 0, 222), "arachnixor": (130, 10, 130), "corali": (95, 5, 195), "coravyn": (170, 0, 165), "coralyth": (125, 0, 130), "voltiger": (115, 0, 215), "thundrileon": (150, 0, 190), "thundrileon-attack": (85, 0, 160), "boltling": (50, 0, 190), "stormtalon": (140, 15, 125), "stellison": (-2, -40, 290), "amplaris": (95, -5, 160), "luminox": (25, 0, 160), "quartzen": (70, 0, 135), "gravarok": (165, -5, 135), "solynx": (70, 0, 205), "monarum": (65, -5, 270), "pyrumew": (80, 0, 165), "pyranima": (95, 0, 125), "kitserah": (170, 0, 175), "seraphox": (105, 20, 110), "lunyx": (180, -5, 165), "lunarok": (215, -8, 120), "lunepi": (75, 0, 200), "lunepir": (95, 0, 145), "lunovir": (175, 5, 125), "aurelle": (35, -5, 225), "aurelis": (40, -5, 185), "aurelion": (60, -5, 170), "vivix": (80, -5, 155), "frostrend": (70, -5, 160), "glaciarion": (105, -5, 125), "umbrevane": (65, -5, 160), "umbralord": (95, -5, 120), "gemorax": (70, -5, 175), "noxvane": (70, -5, 170)}

# Version 3.26
HEAD |= {"aevorite": (144, 11, 149), "ashkin": (184, 23, 155), "astravane": (184, 17, 121), "basalisk": (184, 6, 138), "boltit": (86, 6, 230), "borealune": (126, 11, 138), "brambuck": (138, 40, 138), "brushare": (161, 23, 161),
         "chronibun": (115, 86, 149), "cindermolt": (212, 52, 132), "coalboar": (144, 52, 195), "cosmit": (57, 86, 258), "cragmole": (178, 52, 167), "duskle": (149, 52, 144), "ferrimantis": (121, 11, 144), "frostkit": (149, 11, 195),
         "furnatusk": (161, 46, 178), "grovehart": (155, 46, 121), "kryss": (138, -6, 149), "lunaraft": (121, 0, 144), "mistowl": (69, 11, 218), "monolisk": (195, 6, 138), "mossprig": (109, 57, 195), "nebulisk": (172, 52, 132),
         "noctfel": (167, 6, 144), "noctolin": (207, 57, 138), "noxkra": (138, -6, 149), "nubin": (132, 34, 178), "nubolt": (149, 23, 155), "nubrant": (195, 6, 144), "pebblit": (132, 0, 207), "peblune": (69, 23, 247),
         "pinmant": (86, 63, 184), "praisong": (190, 0, 121), "raveloop": (184, 69, 98), "reedstep": (98, 17, 172), "rivenspar": (149, 6, 172), "rubblet": (132, 0, 207), "shadowkit": (109, 23, 207), "shearmantis": (34, 29, 132),
         "sleetrin": (190, 17, 149), "tallcrest": (138, 0, 126), "temporun": (161, 57, 126), "thornfawn": (109, 29, 155), "umbraplate": (161, 0, 144), "velmere": (190, 40, 132), "veltin": (144, 23, 149), "veltorn": (207, 23, 138),
         "venshad": (167, 0, 144)}

# Version 3.27
HEAD |= {"razlit": (80, 0, 150), "voltraze": (95, 0, 120), "smokub": (62, 18, 175), "smolderoar": (180, 74, 136), "ursinferno": (79, 25, 99), "ossiflare": (130, 15, 125)}
HEAD |= {"ignirith": (142, 0, 135), "lumikid": (101, 64, 197), "rubilith": (106, 32, 154), "solenoris": (101, 74, 117), "fernling": (74, 0, 175), "verdrake": (143, 5, 138), "gladiaroth": (128, 5, 138), "lynxor": (175, 21, 170), "voltlynx": (212, 11, 133), "voltabby": (159, 0, 154), "monarion": (106, 21, 181), "monarium": (128, 5, 159), "breezfur": (181, 0, 159), "skystrike": (96, 0, 143), "rhinkit": (42, 0, 212), "ferrohorn": (96, 21, 154), "bastorhin": (138, 5, 133), "arclaw": (85, 11, 154), "splashit": (96, 80, 218), "ripperun": (186, 96, 154), "shadowfin": (212, 74, 128), "joltling": (133, 42, 197), "drakolt": (181, 32, 143), "thundrax": (170, 16, 122), "lunaire": (143, 0, 112), "cindralis": (133, 21, 154), "nebul": (32, 11, 186), "astriven": (159, 16, 133), "astriven-divine": (170, 11, 133), "gravlet": (138, 0, 202), "gravenor": (181, 0, 165), "umbrevane": (80, 16, 138), "umbralord": (96, 11, 133), "ferrimantis": (128, 32, 122), "velmere": (159, 58, 143)}

# Version 3.29: the redrawn ones.
HEAD |= {"lavyke": (190, 35, 150), "volkrax": (195, 0, 145), "volkarax": (145, 30, 125), "zephyrael": (150, -5, 120), "vivix-flora": (100, -5, 165), "aquarion": (65, -3, 130), "tidelash": (150, -3, 130),
         "frostrend": (70, -5, 160), "glaciarion": (107, -5, 125), "mosslet": (15, -5, 215), "golemoss": (75, -3, 130), "gaialith": (105, -3, 125), "halotus": (25, -5, 200)}

# The same for grown stages, measured on a 512 px battle canvas.
PORTRAIT = {"mirox": (150, 50, 210), "volkrax": (225, 110, 240), "volkarax": (170, 90, 250), "galefang": (225, 95, 220), "tempestik": (210, 95, 230), 
            "aegarthund": (270, 175, 195), "aqualume": (225, 30, 150), "bloomhart": (125, 25, 300), "crestwave": (200, 120, 185), "fernix": (205, 25, 205),
            "foamlet": (165, 40, 235), "gemora": (160, 30, 230), "gleamfang": (250, 112, 170), "prismaris": (133, 50, 235), "prismaris-prime": (165, 25, 190),
            "railshrike": (255, 145, 175), "rambuoy": (145, 38, 230), "reefflash": (290, 58, 180), "riftusk": (255, 130, 225),
            "stormpetal": (245, 88, 185), "tidaltor": (180, 50, 215), "veilumi": (155, 25, 200), "voltrike": (235, 85, 185)}


def pose(masters, skin, key):
    sheet, n = key[0], int(key[1])
    cels = list(cut.figures(Image.open(masters / sheet / f"{skin}.png").convert("RGBA"), skin in cut.WISPY))
    cel = cels[n - 1]
    return cel[:, ::-1] if (skin, sheet, n) in cut.MIRROR else cel


def bigger(rgba, side):
    """Enlarge clean cel art: smooth the flats, keep the ink lines hard."""
    a = rgba.astype(np.float32); alpha = a[..., 3:] / 255; a[..., :3] = a[..., :3] * alpha + 0
    size = (side, round(side * rgba.shape[0] / rgba.shape[1]))
    big = cv2.resize(a, size, interpolation=cv2.INTER_LANCZOS4)
    al = np.clip(big[..., 3:], 1, 255)
    rgb = np.clip(big[..., :3] / al * 255, 0, 255).astype(np.uint8)
    k = side / rgba.shape[1]
    for _ in range(2): rgb = cv2.bilateralFilter(rgb, 7, 26, 1.6 * k)
    soft = cv2.GaussianBlur(rgb.astype(np.float32), (0, 0), .8 * k)
    rgb = np.clip(rgb + 1.1 * (rgb - soft), 0, 255)
    edge = np.clip((big[..., 3:] / 255 - .5) * 2.2 + .5, 0, 1) * 255
    return np.dstack([rgb, edge]).astype(np.uint8)


def head(masters, skin, side_px=900):
    cel = pose(masters, skin, "b1"); h, w = cel.shape[:2]
    if skin in HEAD:
        k = max(w, h) / 340; x, y, side = (v * k for v in HEAD[skin])
    else:  # the portrait's crop, carried back onto the master
        scale = cut.stage_scales(masters, skin, "ab")["b"]; _, _, top = cut.place(cel, scale)
        mass = cv2.resize(cel, (round(w * scale), round(h * scale)))[..., 3] > 127
        left = round(cut.FOOT_X - np.where(mass)[1].mean()); left = min(max(left, 4), cut.SIZE - 4 - round(w * scale))
        px, py, ps = (v * cut.CEL for v in PORTRAIT[skin]); x, y, side = (px - left) / scale, (py - top) / scale, ps / scale
    x, y, side = round(x), round(y), round(side)
    canvas = np.zeros((side, side, 4), np.uint8)
    x0, y0, x1, y1 = max(0, x), max(0, y), min(w, x + side), min(h, y + side)
    canvas[y0 - y:y1 - y, x0 - x:x1 - x] = cel[y0:y1, x0:x1]
    return bigger(canvas, side_px)


def ghosts(folder, only):
    for path in sorted(folder.glob("*.png")):
        if only and path.stem not in only: continue
        data = np.asarray(Image.open(path).convert("RGBA")).copy(); alpha = data[..., 3]; h, w = alpha.shape
        # The soft glow in the picture is noise; the game lights them itself.
        solid = cv2.dilate((alpha > 150).astype(np.uint8), np.ones((3, 3), np.uint8)); data[..., 3] = np.where(solid > 0, np.clip((alpha.astype(np.float32) - 90) * 255 / 130, 0, 255), 0)
        count, labels, stats, mid = cv2.connectedComponentsWithStats((data[..., 3] > 60).astype(np.uint8), connectivity=8)
        big = sorted(range(1, count), key=lambda n: -stats[n, cv2.CC_STAT_AREA])[:6]; order = sorted(big, key=lambda n: (mid[n][1] > h / 2, mid[n][0])); owner = {n: n for n in big}
        for n in range(1, count):
            if n not in owner and stats[n, cv2.CC_STAT_AREA] > 250:
                x, y = mid[n]; owner[n] = min(big, key=lambda b: max(stats[b, 0] - x, 0, x - stats[b, 0] - stats[b, 2]) + max(stats[b, 1] - y, 0, y - stats[b, 1] - stats[b, 3]))
        out = OUT / path.stem; out.mkdir(parents=True, exist_ok=True)
        for i, n in enumerate(order, 1):
            cel = data.copy(); cel[~np.isin(labels, [k for k, v in owner.items() if v == n])] = 0; ys, xs = np.where(cel[..., 3] > 40)
            art = Image.fromarray(cel[ys.min():ys.max() + 1, xs.min():xs.max() + 1], "RGBA"); art.thumbnail((620, 620), Image.LANCZOS); art.save(out / f"g{i}.webp", "WEBP", quality=88, method=5)
        print(path.stem, [Image.open(out / f"g{i}.webp").size for i in range(1, 7)])


def portraits(masters, only):
    """The small round picture of a Monari that has no portrait drawing of its own: its head from the ready pose."""
    for skin in only:
        art = head(masters, skin, 512)
        Image.fromarray(art, "RGBA").save(cut.KEYS / skin / "portrait.webp", "WEBP", quality=92, alpha_quality=100, method=4)


def main():
    if sys.argv[1] == "ghosts": return ghosts(Path(sys.argv[2]), sys.argv[3:])
    if sys.argv[1] == "portraits": return portraits(Path(sys.argv[2]), sys.argv[3:])
    masters = Path(sys.argv[1]); only = sys.argv[2:]
    for skin, line in SKINS.items():
        if only and skin not in only: continue
        out = OUT / skin; out.mkdir(parents=True, exist_ok=True)
        for name, art in [("eyes", head(masters, skin)), ("hero", pose(masters, skin, LINES[line][0])), ("strike", pose(masters, skin, LINES[line][1]))]:
            Image.fromarray(art, "RGBA").save(out / f"{name}.webp", "WEBP", quality=86, alpha_quality=90, method=5)
        print(skin, sum(f.stat().st_size for f in out.iterdir()) // 1024, "KB")


if __name__ == "__main__":
    main()
