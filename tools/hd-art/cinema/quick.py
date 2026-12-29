"""Key frames for the Soul Bursts that are drawn in code from battle poses.

    python3 tools/hd-art/cinema/quick.py <masters> [skin ...]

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
    "voltkit": ("b2", "a5"), "pangnor": ("a4", "a5"), "pufflet": ("a2", "a7"), "sparail": ("b2", "a3"), "budzap": ("b6", "b5"),
    "bloomfawn": ("a6", "b5"), "duskhare": ("b6", "a4"), "chipcub": ("a4", "b6"), "glintcub": ("b5", "b7"), "lavyke": ("b4", "a6"),
    "nimbli": ("a4", "b4"), "zapolotl": ("b4", "b5"), "lambeau": ("b2", "b5"), "foamlet": ("b8", "b6"), "gemora": ("b6", "b5"),
    "fernix": ("a4", "b7"), "prismaris": ("b4", "a6"), "miko": ("b4", "a7"),
}
STAGES = {"miko": ["mirox"], "sparail": ["voltrike", "railshrike"], "budzap": ["stormpetal"], "bloomfawn": ["bloomhart"], "pangnor": ["aegarthund"],
          "chipcub": ["riftsnout", "riftusk"], "glintcub": ["gleamfang"], "nimbli": ["veilumi"], "zapolotl": ["reefflash"], "lambeau": ["rambuoy", "tidaltor"],
          "lavyke": ["volkrax", "volkarax"], "pufflet": ["galefang", "tempestik"], "duskhare": ["noxvane"], "foamlet": ["crestwave", "aqualume"], "prismaris": ["prismaris-prime"]}
SKINS = {skin: line for line in LINES for skin in ([] if line == "miko" else [line]) + STAGES.get(line, [])}
# Head box on the ready stance: left, top, side, as shares of the figure's longer edge.
HEAD = {"voltkit": (180, 10, 160), "pangnor": (195, 30, 145), "pufflet": (135, 0, 205), "sparail": (130, 0, 210), "budzap": (95, 70, 187), "bloomfawn": (0, 10, 187),
        "duskhare": (20, 30, 140), "chipcub": (130, 10, 210), "glintcub": (130, 5, 194), "lavyke": (175, 95, 165), "nimbli": (70, 50, 210), "zapolotl": (125, 30, 215), "lambeau": (80, 0, 230)}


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


def head(masters, skin):
    cel = pose(masters, skin, "b1"); h, w = cel.shape[:2]
    if skin in HEAD:
        k = max(w, h) / 340; x, y, side = (v * k for v in HEAD[skin])
    else:  # the portrait's crop, carried back onto the master
        scale = cut.stage_scales(masters, skin, "ab")["b"]; _, _, top = cut.place(cel, scale)
        mass = cv2.resize(cel, (round(w * scale), round(h * scale)))[..., 3] > 127
        left = round(cut.FOOT_X - np.where(mass)[1].mean()); left = min(max(left, 4), cut.SIZE - 4 - round(w * scale))
        px, py, ps = cut.PORTRAIT[skin]; x, y, side = (px - left) / scale, (py - top) / scale, ps / scale
    x, y, side = round(x), round(y), round(side)
    canvas = np.zeros((side, side, 4), np.uint8)
    x0, y0, x1, y1 = max(0, x), max(0, y), min(w, x + side), min(h, y + side)
    canvas[y0 - y:y1 - y, x0 - x:x1 - x] = cel[y0:y1, x0:x1]
    return bigger(canvas, 900)


def main():
    masters = Path(sys.argv[1]); only = sys.argv[2:]
    for skin, line in SKINS.items():
        if only and skin not in only: continue
        out = OUT / skin; out.mkdir(parents=True, exist_ok=True)
        for name, art in [("eyes", head(masters, skin)), ("hero", pose(masters, skin, LINES[line][0])), ("strike", pose(masters, skin, LINES[line][1]))]:
            Image.fromarray(art, "RGBA").save(out / f"{name}.webp", "WEBP", quality=86, alpha_quality=90, method=5)
        print(skin, sum(f.stat().st_size for f in out.iterdir()) // 1024, "KB")


if __name__ == "__main__":
    main()
