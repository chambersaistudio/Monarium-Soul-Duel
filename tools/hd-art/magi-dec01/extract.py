"""Extract reviewed partial actions from MAGI sources; never slice a sprite sheet.

python tools/hd-art/magi-dec01/extract.py /tmp/magi-dec01 selection.json
Source videos remain in Director OS. One scale per take; the game supplies travel.
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage

ROOT = Path(__file__).parent


def matte(image, key):
    rgb = np.asarray(image.convert('RGB')).astype(float)
    if key == 'magenta':
        dominance = np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1]
        maximum = np.maximum(rgb[..., 0], rgb[..., 2])
    else:
        dominance = rgb[..., 1] - np.maximum(rgb[..., 0], rgb[..., 2])
        maximum = rgb[..., 1]
    # Relative dominance also removes dark green/magenta floor shadows.
    alpha = np.clip(1 - (dominance / np.maximum(maximum, 1) - .12) / .25, 0, 1)
    labels, _ = ndimage.label(alpha > .1)
    counts = np.bincount(labels.ravel()); counts[0] = 0
    # Keep thin tails and detached paws separated by codec antialiasing.
    # Selections avoid detached attack effects; never erase anatomy to simplify a key.
    primary=counts.argmax()
    main_right=np.where(labels==primary)[1].max()
    keep=counts >= max(18, counts.max() * .00025)
    for label in np.flatnonzero(keep):
        # These reviewed takes face right: detached missiles travel beyond the
        # lead hand, while thin tails remain behind the main silhouette.
        if label != primary and np.where(labels==label)[1].mean() > main_right + 24:
            keep[label]=False
    body = keep[labels]
    alpha *= body
    core = (alpha > .99) & (ndimage.distance_transform_edt(body) >= 2)
    if not core.any():
        raise ValueError('No opaque body detected')
    _, nearest = ndimage.distance_transform_edt(~core, return_indices=True)
    edge = body & ~core
    rgb[edge] = rgb[nearest[0], nearest[1]][edge]
    result = Image.fromarray(np.dstack([rgb, alpha * 255]).clip(0, 255).astype('uint8'))
    if not result.getbbox():
        raise ValueError('Empty matte')
    return result


def extract(folder, spec):
    name = spec['source']
    cache = folder / (name + '-frames')
    cache.mkdir(exist_ok=True)
    wanted = sorted({spec.get('reference', 0), *[i for c in spec['clips'].values() for i in c['frames']]})
    missing = [i for i in wanted if not (cache / f'{i:04}.png').exists()]
    if missing:
        # Frame numbers are original 25fps source indices, not resampled timestamps.
        with tempfile.TemporaryDirectory() as temp:
            select = 'select=' + '+'.join(f'eq(n\\,{i})' for i in missing)
            subprocess.run(['ffmpeg', '-v', 'error', '-i', str(folder / (name + '.mp4')), '-vf', select, '-fps_mode', 'vfr', str(Path(temp) / '%04d.png')], check=True)
            for n, i in enumerate(missing, 1):
                (cache / f'{i:04}.png').write_bytes((Path(temp) / f'{n:04}.png').read_bytes())
    raw = {i: matte(Image.open(cache / f'{i:04}.png'), spec.get('key', 'green')) for i in wanted}
    ref = raw[spec.get('reference', 0)].getbbox()
    scale = spec['height'] / (ref[3] - ref[1])
    human = spec.get('human', False)
    canvas = (320, 480) if human else (512, 512)
    anchor = (160, 456) if human else (256, 450)
    floor = spec.get('floor', ref[3])
    for clip, settings in spec['clips'].items():
        dest = ROOT / 'cels' / name / clip
        dest.mkdir(parents=True, exist_ok=True)
        for n, i in enumerate(settings['frames'], settings.get('first', 1)):
            im = raw[i]; b = im.getbbox()
            measured=spec.get('anchors',{}).get(str(i))
            center = measured[0] if measured else spec.get('center', (ref[0] + ref[2]) / 2)
            if settings.get('remove_travel', False): center = (b[0] + b[2]) / 2
            frame_floor = measured[1] if measured else b[3] if settings.get('grounded', False) else floor
            out = im.transform(canvas, Image.Transform.AFFINE, (1 / scale, 0, center - anchor[0] / scale, 0, 1 / scale, frame_floor - anchor[1] / scale), Image.Resampling.BICUBIC)
            if settings.get('mirror'): out = ImageOps.mirror(out)
            box = out.getbbox()
            if not box or min(box[:2]) <= 0 or box[2] >= canvas[0] or box[3] >= canvas[1]:
                raise ValueError(f'{name}/{clip}/{n}: clipped pose; revise source selection or anchoring')
            out.save(dest / f'{n:02}.png')
    (ROOT / 'cels' / name / 'frames.json').write_text(json.dumps({**spec, 'scale': scale, 'canvas': canvas, 'anchor': anchor, 'source_fps': spec.get('source_fps',25)}, indent=2) + '\n')
    print(name, 'extracted', flush=True)


if __name__ == '__main__':
    folder = Path(sys.argv[1])
    specs = json.loads(Path(sys.argv[2]).read_text())
    for spec in specs: extract(folder, spec)
