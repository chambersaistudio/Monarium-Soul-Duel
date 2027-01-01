"""Cut the clean character and Monari drawings into the pictures the game shows.

    python3 tools/hd-art/portraits/cut.py people <folder> [name ...]
    python3 tools/hd-art/portraits/cut.py monari <folder> [id ...]
    python3 tools/hd-art/portraits/cut.py cards  <folder> [id ...]  one official solo picture each
    python3 tools/hd-art/portraits/cut.py poses  <masters>          every other Monari

A master is one wide transparent picture with the whole body on the left and a
large portrait on the right. Made with GPT Image 2.6 Sunburst from the creator's
own sheets, always drawn alone. Never crop a portrait out of a sheet: ask for a
clean drawing of it instead.

people -> v2/assets/hd/bonders/<name>/portrait.webp and down/00.webp
monari -> tools/hd-art/battle-poses/keys/<id>/portrait.webp and art.webp
poses  -> art.webp (and a portrait where there is none) from the ready pose
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "tools/hd-art/battle-poses"))
from cut import KEYS, WILD, WISPY, figures, ink  # noqa: E402

PEOPLE = ROOT / "v2/assets/hd/bonders"
# Height on the map, out of a 480 frame. A grown man is about 450.
TALL = dict(marina=418, cade=436, zyren=432, taren=430, vaela=432, lucian=442, marcel=440, moon=414, amir=404, amari=382, erix=404, renzo=386,
            barrage=458, vaelor=456, blackhawk=436, dwayne=446, damon=446, kai=374, caleb=368, windbro=366, nibbleguy=404, flameboy=364,
            tamara=398, liora=408, match=352, purple=430, ninja=390, runes=388, rayne=416)
SHARP = 1.5  # file pixels per unit of the frame


def tidy(image):
    a = np.array(image)
    a[a[..., 3] < 24] = 0
    solid = a[..., 3] > 60
    count, labels, stats, _ = cv2.connectedComponentsWithStats(cv2.dilate(solid.astype(np.uint8), np.ones((3, 3), np.uint8)), connectivity=8)
    speck = stats[:, cv2.CC_STAT_AREA] < 60  # what the drawing left behind
    speck[0] = False
    a[speck[labels]] = 0
    ys, xs = np.where(a[..., 3] > 60)
    return a[max(0, ys.min() - 2):ys.max() + 3, max(0, xs.min() - 2):xs.max() + 3]


def halves(path):
    image = Image.open(path).convert("RGBA")
    used = (np.array(image)[..., 3] > 40).sum(0) > 2
    xs = np.where(used)[0]
    gaps, start = [], None
    for x in range(xs[0], xs[-1] + 1):
        if not used[x]:
            start = x if start is None else start
        elif start is not None:
            gaps.append((x - start, (x + start) // 2)); start = None
    if not gaps:
        return tidy(image), None
    middle = max(gaps)[1]
    return tidy(image.crop((0, 0, middle, image.height))), tidy(image.crop((middle, 0, image.width, image.height)))


def fit(cel, width, height, box, floor):
    """Largest size inside box, standing on floor (or centred when floor is None)."""
    k = min(box[0] / cel.shape[1], box[1] / cel.shape[0])
    rgba = cel.astype(np.float32); rgba[..., :3] *= rgba[..., 3:] / 255
    small = cv2.resize(rgba, (max(1, round(cel.shape[1] * k)), max(1, round(cel.shape[0] * k))), interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC).clip(0, 255)
    small[..., :3] = np.where(small[..., 3:] > 0, small[..., :3] / np.maximum(small[..., 3:], 1) * 255, 0).clip(0, 255)
    out = Image.new("RGBA", (width, height))
    out.paste(Image.fromarray(small.round().astype(np.uint8), "RGBA"), ((width - small.shape[1]) // 2, floor - small.shape[0] if floor else (height - small.shape[0]) // 2))
    return out


def save(image, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path, "WEBP", quality=92, alpha_quality=100, method=4)


def people(folder, names):
    for path in sorted(folder.glob("*.png")):
        name = path.stem
        if names and name not in names:
            continue
        body, bust = halves(path)
        if bust is None:
            body, bust = None, body
        save(fit(bust, 768, 768, (756, 752), 768), PEOPLE / name / "portrait.webp")
        # Amari and the player have their own walk cycles.
        if body is not None and name not in ("amari", "player"):
            w, h = round(320 * SHARP), round(480 * SHARP)
            save(fit(body, w, h, (w - 6, TALL[name] * SHARP), round(456 * SHARP)), PEOPLE / name / "down/00.webp")
        print(name)


def monari(folder, names):
    for path in sorted(folder.glob("*.png")):
        name = path.stem
        if names and name not in names:
            continue
        body, bust = halves(path)
        if name in ("wispiki", "vexmaki", "malakuro", "aegarthund"):  # one big drawing each: the head is cut from it
            x, y, side = HEADS[name]
            whole = Image.open(path).convert("RGBA")
            body, bust = tidy(whole), np.array(whole.crop((x, y, x + side, y + side)))
            bust[bust[..., 3] < 24] = 0
            save(Image.fromarray(bust, "RGBA").resize((512, 512), Image.LANCZOS), KEYS / name / "portrait.webp")
        else:
            save(fit(bust, 512, 512, (500, 500), None), KEYS / name / "portrait.webp")
        save(fit(body, 768, 768, (752, 752), None), KEYS / name / "art.webp")
        print(name)


# Where the face is on each 1024 px solo card: left, top, side.
VIVID = set("razlit frostrend glaciarion lavyke volkrax volkarax mosslet golemoss gaialith vivix-flora zephyrael halotus aquarion tidelash".split())
FACES = {"flarepaw": (270, 0, 510), "pyrotorch": (205, 0, 460), "inferlore": (330, 10, 400), "flareodon": (305, 0, 560), "scorchodon": (30, 10, 420),
         "sproutodon": (245, 10, 590), "thornadon": (200, 40, 450), "sylvatitan": (250, 20, 430), "inferx": (85, 215, 500), "inferx-reaper": (250, 0, 410),
         "hell-sovereign": (465, 0, 350), "voltrix": (205, 0, 570), "voltrikane": (205, 0, 570), "flarevoltus": (325, 0, 370),
         "puffri": (195, 8, 690), "airi": (400, 5, 480), "skyri": (320, 5, 450), "sylphox": (560, 60, 464), "zephyroo": (470, 85, 545),
         "ragrin": (200, 78, 590), "harlegrin": (300, 25, 520), "maligrin": (270, 15, 470),
         # Version 3.29
         "frostrend": (345, 5, 460), "glaciarion": (375, 20, 400), "lavyke": (570, 110, 450), "volkrax": (610, 10, 400), "volkarax": (420, 90, 400), "mosslet": (170, 10, 600), "golemoss": (310, 10, 400), "gaialith": (310, 5, 400), "vivix-flora": (240, 20, 500), "zephyrael": (400, 20, 400), "halotus": (240, 10, 530), "aquarion": (290, 30, 390), "tidelash": (430, 50, 380),
         # Version 3.26
         "aevorite": (290, 0, 550), "ashkin": (480, 170, 510), "astravane": (480, 80, 400), "basalisk": (470, 10, 490), "boltit": (270, 0, 690), "borealune": (290, 40, 440),
         "brambuck": (330, 0, 540), "brushare": (320, 0, 620), "chronibun": (200, 10, 680), "cindermolt": (600, 250, 420), "coalboar": (380, 50, 640), "cosmit": (180, 20, 780),
         "cragmole": (530, 220, 460), "duskle": (300, 110, 590), "ferrimantis": (380, 60, 400), "frostkit": (405, 0, 615), "furnatusk": (440, 90, 584), "grovehart": (470, 0, 470),
         "kryss": (360, 0, 540), "lunaraft": (300, 90, 420), "mistowl": (250, 0, 680), "monolisk": (520, 30, 470), "mossprig": (260, 0, 700), "nebulisk": (400, 20, 520),
         "noctfel": (460, 0, 540), "noctolin": (600, 290, 420), "noxkra": (420, 0, 500), "nubin": (290, 0, 670), "nubolt": (440, 0, 510), "nubrant": (500, 0, 480),
         "pebblit": (405, 50, 615), "peblune": (190, 170, 680), "pinmant": (330, 0, 640), "praisong": (480, 0, 430), "raveloop": (440, 310, 420), "reedstep": (400, 0, 500),
         "rivenspar": (470, 0, 510), "rubblet": (410, 60, 610), "shadowkit": (290, 0, 690), "shearmantis": (290, 10, 440), "sleetrin": (500, 0, 500), "tallcrest": (430, 0, 460),
         "temporun": (340, 0, 520), "thornfawn": (320, 0, 570), "umbraplate": (460, 0, 430), "velmere": (480, 180, 460), "veltin": (400, 0, 530), "veltorn": (500, 30, 490),
         "venshad": (420, 0, 470),
         # Version 3.27
         "verdantis": (596, 235, 275), "razlit": (300, 0, 480), "voltraze": (370, 0, 350), "smokub": (205, 10, 690), "smolderoar": (395, 190, 590), "ursinferno": (345, 55, 400), "ossiflare": (415, 20, 400), "ignirith": (485, 5, 430), "lumikid": (250, 60, 560), "rubilith": (310, 150, 360), "solenoris": (390, 230, 310), "fernling": (350, 20, 460), "verdrake": (380, 10, 390), "gladiaroth": (420, 10, 400), "lynxor": (530, 180, 480), "voltlynx": (600, 190, 424), "voltabby": (510, 30, 430), "monarion": (420, 40, 500), "monarium": (380, 10, 470), "breezfur": (560, 150, 464), "skystrike": (370, 0, 400), "rhinkit": (300, 20, 540), "ferrohorn": (390, 10, 420), "bastorhin": (440, 0, 400), "arclaw": (330, 20, 430), "splashit": (320, 180, 640), "ripperun": (460, 250, 490), "shadowfin": (590, 250, 370), "joltling": (390, 60, 520), "drakolt": (490, 30, 420), "thundrax": (490, 10, 380), "lunaire": (460, 90, 380), "cindralis": (450, 50, 380), "nebul": (270, 10, 520), "astriven": (440, 90, 350), "gravlet": (360, 40, 600), "gravenor": (440, 20, 500), "umbrevane": (290, 0, 440), "umbralord": (350, 0, 400), "astriven-divine": (470, 60, 350)}


def alone(face):
    """Without the tip of a tail or a leaf that pokes into the corner of the picture."""
    count, labels, stats, _ = cv2.connectedComponentsWithStats((face[..., 3] > 60).astype(np.uint8), connectivity=8)
    size = stats[:, cv2.CC_STAT_AREA].copy(); size[0] = 0; keep = cv2.dilate((labels == size.argmax()).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    face = face.copy(); face[~keep] = 0
    return face


def cards(folder, names):
    """The creator's approved look, alone on its card: the Codex picture and the small face."""
    for path in sorted(folder.glob("*.png")):
        name = path.stem
        if names and name not in names or name not in FACES:
            continue
        image = Image.open(path).convert("RGBA"); x, y, side = FACES[name]
        face = np.array(image.crop((x, y, x + side, y + side))); face[face[..., 3] < 24] = 0
        if name in WILD or name in VIVID: face = alone(face)
        save(Image.fromarray(face, "RGBA").resize((512, 512), Image.LANCZOS), KEYS / name / "portrait.webp")
        save(fit(tidy(image), 768, 768, (752, 752), None), KEYS / name / "art.webp")
        print(name, "card")


HEADS = dict(wispiki=(430, 40, 1260), vexmaki=(500, 20, 1180), malakuro=(640, 0, 1060), aegarthund=(980, 130, 1040))


def poses(masters):
    for path in sorted((masters / "b").glob("*.png")):
        name = path.stem
        if (KEYS / name / "art.webp").exists():
            continue
        cel = list(figures(Image.open(path).convert("RGBA"), name in WISPY))[0]
        cel = ink(cel, 2.0)
        save(fit(cel, 768, 768, (720, 720), None), KEYS / name / "art.webp")
        if name in ("mirox", "galefang", "noxvane"):
            save(fit(cel, 512, 512, (500, 500), None), KEYS / name / "portrait.webp")
        print(name, "from its ready pose", cel.shape)


if __name__ == "__main__":
    kind, folder, *names = sys.argv[1:]
    dict(people=people, monari=monari, cards=cards, poses=lambda f, _: poses(f))[kind](Path(folder), names)
