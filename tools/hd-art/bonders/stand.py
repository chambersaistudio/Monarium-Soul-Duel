"""The player's standing frames, taken from the same drawing as the walk.

The first standing pictures came from an older set: the head was 11% bigger in the
side view, so the boy changed size every time he stopped. These were redrawn from a
walking frame and are fitted so that head and height match the walk exactly.
Usage: stand.py <side.png> <back.png>   (figures on flat magenta)
"""
import sys, glob
import numpy as np
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parents[3] / 'v2/assets/hd/bonders/player'
FLOOR = 456
def cut(path):
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    # Magenta share of each pixel, then take it back out of the edges.
    share = np.clip((np.minimum(a[..., 0], a[..., 2]) - a[..., 1]) / 255, 0, 1); share[share < .12] = 0; alpha = np.clip((1 - share) * 1.12 - .06, 0, 1)
    rgb = (a - share[..., None] * np.array([255, 0, 255])) / np.maximum(1 - share[..., None], .15)
    im = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), alpha * 255]).astype(np.uint8), 'RGBA')
    return im.crop(im.getchannel('A').point(lambda v: 255 if v > 100 else 0).getbbox())
def hair(im):
    a = np.asarray(im).astype(int); r, g, b, al = (a[..., i] for i in range(4)); top = np.nonzero((al > 120).any(1))[0][0]
    m = (al > 200) & (r > 40) & (r < 135) & (r - b > 14) & (r - g > 8) & (g < 85); h = round((np.nonzero((al > 120).any(1))[0][-1] - top) * .2); m[top + h:] = False
    lo, hi = np.percentile(np.nonzero(m)[1], [1, 99]); return hi - lo
def tall(im): b = im.getchannel('A').point(lambda v: 255 if v > 120 else 0).getbbox(); return b[3] - b[1]
def walk(d): return [Image.open(f).convert('RGBA') for f in sorted(glob.glob(str(R / d / '*.webp')))[1:]]
def put(im, scale, middle=160):
    im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS); out = Image.new('RGBA', (320, 480)); out.alpha_composite(im, (round(middle - im.width / 2), FLOOR - im.height)); return out
def save(im, *dirs):
    for d in dirs: im.save(R / d / '00.webp', quality=92, method=6, exact=False)
side, back = cut(sys.argv[1]), cut(sys.argv[2])
for name, im, d in (('side', side, 'left'), ('back', back, 'up')):
    frames = walk(d); head = np.median([hair(f) for f in frames]); height = np.median([tall(f) for f in frames])
    by_head, by_height = head / hair(im), height / im.height; print(name, 'scale by head', round(by_head, 4), 'by height', round(by_height, 4))
    # Standing straight is a touch taller than a stride.
    s = (by_head + by_height * 1.012) / 2; out = put(im, s)
    if name == 'side': save(out, 'left', 'run-left'); save(out.transpose(Image.FLIP_LEFT_RIGHT), 'right', 'run-right')
    else: save(out, 'up', 'run-up')
old = Image.open(R / 'down/00.webp').convert('RGBA'); frames = walk('down'); s = np.median([hair(f) for f in frames]) / hair(old); print('front', round(s, 4))
if s > 1.01: save(put(old.crop(old.getchannel('A').point(lambda v: 255 if v > 100 else 0).getbbox()), s), 'down', 'run-down')
