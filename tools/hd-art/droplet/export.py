"""Register Droplet's original keyed action drawings and export individual RGBA game frames."""
from pathlib import Path
import argparse

import numpy as np
from PIL import Image
from scipy.ndimage import find_objects, label, maximum_filter

HERE = Path(__file__).resolve().parent
DEST = HERE.parents[2] / 'v2' / 'assets' / 'hd' / 'droplet'
ACTIONS = ('idle', 'strike', 'heavy', 'cast', 'hurt', 'guard', 'signature', 'walk', 'walk-up', 'walk-down')
FRAME_SIZE = 512
GROUND = 450
CENTER = 256
NEUTRAL_HEIGHT = 350

# Stage directions in game pixels relative to the planted origin. Travel in the
# arena belongs to the combat engine; these offsets describe only weight transfer.
GESTURES = {
    'strike':    ([0, -3, -5, 10, 4, 8, 2, 0], [0] * 8),
    'heavy':     ([0, -5, -8, 1, 11, 11, 4, 0], [0, 0, 0, 1, 12, 32, 0, 0]),
    'cast':      ([0, -2, -6, -4, 10, 8, 1, 0], [0] * 8),
    'hurt':      ([0,-3,-9,-13,-11,-6,-2,0], [0] * 8),
    'signature': ([0,-4,4,6,10,16,10,0], [0, 0, 29, 54, 68, 42, 0, 0]),
}


def character_poses(path):
    """Pick eight contiguous cels without cutting limbs crossing a nominal grid edge."""
    artwork = Image.open(path).convert('RGBA')
    alpha = np.asarray(artwork.getchannel('A'))
    tags, _ = label(alpha >= 48)
    counts = np.bincount(tags.ravel())
    large = sorted(range(1, len(counts)), key=lambda k: counts[k], reverse=True)[:8]
    if len(large) != 8 or counts[large[-1]] < alpha.size * .012:
        raise ValueError(f'{path.name} needs eight individually isolated figures')
    bounds = find_objects(tags)
    def center(k):
        y, x = bounds[k - 1]
        return ((y.start+y.stop)/2, (x.start+x.stop)/2)
    ranked = sorted(large, key=lambda k: center(k)[0])
    sequenced = sorted(ranked[:4], key=lambda k: center(k)[1]) + sorted(ranked[4:], key=lambda k: center(k)[1])
    poses = []
    for k in sequenced:
        y, x = bounds[k - 1]
        margin = 3
        box = (max(0,x.start-margin),max(0,y.start-margin),min(artwork.width,x.stop+margin),min(artwork.height,y.stop+margin))
        im = artwork.crop(box)
        region = (tags[box[1]:box[3],box[0]:box[2]] == k)
        # Keep soft antialiasing around the silhouette without adjoining pixels
        # from nearby drawings or isolated alpha specks in the master.
        support = maximum_filter(region, size=7)
        im.putalpha(Image.fromarray(np.where(support, np.asarray(im.getchannel('A')), 0).astype('uint8')))
        poses.append(im.crop(im.getbbox()))
    return poses


def sheet_scale(action, poses):
    # Scale once per production sheet, never independently by each bounding box:
    # crouches stay short and extending or curling the tail cannot resize the head.
    if action.startswith('walk') or action == 'idle':
        reference = np.median([pose.height for pose in poses])
    else:
        reference = np.mean([poses[0].height, poses[7].height])
    return NEUTRAL_HEIGHT / reference


def stance_center(image, action, index):
    opacity = np.asarray(image.getchannel('A'))
    if action == 'signature' and 2 <= index <= 5:
        return np.where(opacity >= 100)[1].mean()
    # Tail and extended palms should not pull the anchored root toward them.
    body = opacity[round(image.height * .75):, :]
    return np.where(body >= 100)[1].mean()


def write_frame(action, index, pose, scale):
    scaled = pose.resize((round(scale*pose.width),round(scale*pose.height)),Image.Resampling.LANCZOS)
    offset, lift = GESTURES.get(action, ([0]*8, [0]*8))
    x = round(CENTER - stance_center(scaled, action, index)) + offset[index]
    y = GROUND - scaled.height - lift[index]
    if x < 0 or x + scaled.width > FRAME_SIZE or y < 0:
        raise ValueError(f'{action}/{index+1}: pose crosses frame boundary at {(x,y)} {scaled.size}')
    out = Image.new('RGBA',(FRAME_SIZE,FRAME_SIZE))
    out.alpha_composite(scaled,(x,y))
    directory = DEST / action
    directory.mkdir(parents=True,exist_ok=True)
    out.save(directory/f'{index+1:02}.webp',quality=81,method=6,alpha_quality=91,exact=False)


def build(action):
    poses = character_poses(HERE/'keys'/f'{action}.webp')
    scale = sheet_scale(action, poses)
    for index, pose in enumerate(poses):
        write_frame(action, index, pose, scale)


def build_portrait():
    model = Image.open(HERE/'keys'/'model.webp').convert('RGBA')
    # Tight face-and-ruff portrait, centered on the eyes in the master drawing.
    portrait = model.crop((108, 0, 567, 459)).resize((512, 512), Image.Resampling.LANCZOS)
    DEST.mkdir(parents=True, exist_ok=True)
    portrait.save(DEST/'portrait.webp', quality=85, method=6, alpha_quality=91)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('clips', nargs='*')
    args = parser.parse_args()
    if not args.clips:
        build_portrait()
    for action in args.clips or ACTIONS:
        if action not in ACTIONS:
            parser.error(f'unknown clip: {action}')
        build(action)
