"""Extract individually reviewed combat cels from a Director OS chroma take.

Usage: python extract-monari-combat.py VIDEO MANIFEST OUTPUT
Manifest requires reference_frame and eight source frame indices per clip.
One shared transform preserves scale, ground baseline and natural body motion.
"""
import argparse
import json
import subprocess
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

CLIPS = ('idle', 'strike', 'heavy', 'cast', 'guard', 'hurt', 'signature')


def matte(image):
    rgb = np.asarray(image.convert('RGB')).astype(float)
    # Saturated green dominance keys the backing without globally despilling
    # Pufflet's pale mint fur or destroying enclosed gaps between limbs.
    dominance = rgb[:, :, 1] - np.maximum(rgb[:, :, 0], rgb[:, :, 2])
    alpha = np.clip(1 - (dominance - 32) / 100, 0, 1)
    solid = alpha > .08
    labels, _ = ndimage.label(solid)
    sizes = np.bincount(labels.ravel())
    sizes[0] = 0
    if not sizes.any():
        raise ValueError('No visible character in source frame')
    # Keep detached but substantial paws/tail fragments, not isolated codec dots.
    solid = sizes[labels] >= max(12, sizes.max() * .0003)
    alpha *= solid
    core = (alpha > .99) & (ndimage.distance_transform_edt(solid) >= 2)
    if not core.any():
        raise ValueError('No opaque character core in source frame')
    _, nearest = ndimage.distance_transform_edt(~core, return_indices=True)
    edge = solid & ~core
    true_rgb = rgb[nearest[0], nearest[1]]
    backing = np.array([0., 255., 0.])
    delta = true_rgb - backing
    coverage = np.clip(((rgb - backing) * delta).sum(2) / np.maximum((delta ** 2).sum(2), 1), 0, 1)
    alpha[edge] = np.minimum(alpha[edge], coverage[edge])
    rgb[edge] = true_rgb[edge]
    return Image.fromarray(np.dstack([rgb, alpha * 255]).clip(0, 255).astype('uint8'))


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('video', type=Path)
    p.add_argument('manifest', type=Path)
    p.add_argument('out', type=Path)
    args = p.parse_args()
    spec = json.loads(args.manifest.read_text())
    required = ('walk', 'walk-up', 'walk-down') if spec.get('kind') == 'locomotion' else CLIPS
    if set(spec['clips']) != set(required):
        raise ValueError('Manifest must contain exactly the expected combat or locomotion clips')
    for clip in required:
        indices = spec['clips'][clip]
        if len(indices) != 8 or any(not isinstance(i, int) or i < 0 for i in indices):
            raise ValueError(f'{clip} needs eight reviewed nonnegative frame indices')
    with tempfile.TemporaryDirectory() as folder:
        selected = sorted({spec['reference_frame'], *(i for frames in spec['clips'].values() for i in frames)})
        positions = {index: n + 1 for n, index in enumerate(selected)}
        select = 'select=' + '+'.join(f'eq(n\\,{i})' for i in selected)
        subprocess.run(['ffmpeg', '-v', 'error', '-i', str(args.video), '-vf', select, '-fps_mode', 'vfr', str(Path(folder) / '%05d.png')], check=True)
        def source(index):
            image = Image.open(Path(folder) / f'{positions[index]:05d}.png')
            # Explicitly reviewed codec padding only; never crop away a clipped pose.
            if 'source_crop' in spec:
                image = image.crop(tuple(spec['source_crop']))
            cel = matte(image)
            if spec.get('neutralize_green_spill'):
                # Opt-in for white Aura / monochrome characters only. Mint
                # characters such as Pufflet must retain their real green hue.
                pixels = np.array(cel)
                pixels[:, :, 1] = np.minimum(pixels[:, :, 1], np.maximum(pixels[:, :, 0], pixels[:, :, 2]))
                cel = Image.fromarray(pixels)
            bounds = cel.getbbox()
            if not bounds or bounds[0] <= 1 or bounds[1] <= 1 or bounds[2] >= cel.width - 1 or bounds[3] >= cel.height - 1:
                raise ValueError(f'Source frame {index} touches the video border; select or repair that pose before export')
            return cel
        ref = source(spec['reference_frame'])
        box = ref.getbbox()
        scale = min(spec.get('target_height', 340) / (box[3] - box[1]), spec.get('target_width', 370) / (box[2] - box[0]))
        center = spec.get('center_x', (box[0] + box[2]) / 2)
        floor = spec.get('floor_y', box[3])
        transform = (1 / scale, 0, center - 256 / scale, 0, 1 / scale, floor - 450 / scale)
        for clip, indices in spec['clips'].items():
            destination = args.out / clip
            destination.mkdir(parents=True, exist_ok=True)
            for n, index in enumerate(indices, 1):
                raw = source(index)
                frame_transform = transform
                if spec.get('horizontal_anchor') == 'bounds-center':
                    # The game supplies forward travel. Remove source root drift,
                    # retaining one scale and the original vertical jump arc.
                    b = raw.getbbox()
                    frame_transform = (1 / scale, 0, (b[0] + b[2]) / 2 - 256 / scale, *transform[3:])
                cel = raw.transform((512, 512), Image.Transform.AFFINE, frame_transform, Image.Resampling.BICUBIC)
                bounds = cel.getbbox()
                if not bounds or bounds[0] == 0 or bounds[1] == 0 or bounds[2] == 512 or bounds[3] == 512:
                    raise ValueError(f'{clip}/{n:02d} is empty or clipped; review the shared scale')
                cel.save(destination / f'{n:02d}.png')
                cel.save(destination / f'{n:02d}.webp', quality=94, method=4)
        record = {**spec, 'source_video': args.video.name, 'canvas': [512, 512], 'anchor': [256, 450], 'scale': scale, 'center_x': center, 'floor_y': floor}
        record_name = 'locomotion.json' if spec.get('kind') == 'locomotion' else 'frames.json'
        (args.out / record_name).write_text(json.dumps(record, indent=2) + '\n')


if __name__ == '__main__':
    main()
