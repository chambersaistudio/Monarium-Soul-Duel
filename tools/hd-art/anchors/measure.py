"""Where the business end of every battle pose is: fist, claw, tail tip, muzzle.

  python3 tools/hd-art/anchors/measure.py            writes v2/anchors.js

For each pose it finds three tips from the drawing itself: the one furthest forward (a
jab, a tail, two palms), the one furthest up and forward (an uppercut) and the one
furthest down and forward (a slam). Mouths can't be found that way, so mouths.json holds
them, read off the drawings by eye. Coordinates are 64ths of the 512 px cel.
"""
import json, os, re, sys
import numpy as np
from PIL import Image
ROOT = os.path.join(os.path.dirname(__file__), "../../..")
HD, HERE = os.path.join(ROOT, "v2/assets/hd"), os.path.dirname(__file__)
KEY = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_"
AIM = [(1, .0), (.62, -.78), (.62, .78)]


def tips(path):
    a = np.asarray(Image.open(path).convert("RGBA").resize((512, 512)))[..., 3] > 150
    y, x = np.nonzero(a)
    if not len(x): return "000000"
    out = ""
    for dx, dy in AIM:
        d = x * dx + y * dy; near = d >= d.max() - 14
        out += KEY[min(63, round(x[near].mean() / 8))] + KEY[min(63, round(y[near].mean() / 8))]
    return out


rows = {}
for skin in sorted(os.listdir(HD)):
    sheets = sorted(d[5:] for d in os.listdir(os.path.join(HD, skin)) if re.fullmatch(r"pose-[abcrst]", d)) if os.path.isdir(os.path.join(HD, skin)) else []
    if not sheets: continue
    rows[skin] = {s: "".join(tips(f) if os.path.exists(f := f"{HD}/{skin}/pose-{s}/{n:02d}.webp") else "000000" for n in range(1, 9)) for s in sheets}
mouths = json.load(open(os.path.join(HERE, "mouths.json")))
with open(os.path.join(ROOT, "v2/anchors.js"), "w") as f:
    f.write("""// Written by tools/hd-art/anchors/measure.py. Don't edit by hand.
// Six characters a pose: the tip furthest forward, the tip furthest up, the tip furthest
// down, each as x and y in 64ths of the cel. MOUTH is for any shot from that pose, HEAD
// only for something breathed out.
""")
    f.write("export const TIPS = {\n" + "".join(f"  {json.dumps(k)}: {{ {', '.join(f'{s}: {json.dumps(v)}' for s, v in r.items())} }},\n" for k, r in rows.items()) + "};\n")
    for name in ("MOUTH", "HEAD"):
        f.write(f"export const {name} = {{\n" + "".join(f"  {json.dumps(k)}: {json.dumps(v)},\n" for k, v in mouths[name].items()) + "};\n")
print(len(rows))
