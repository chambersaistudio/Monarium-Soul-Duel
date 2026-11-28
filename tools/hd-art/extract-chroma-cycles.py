"""Extract reviewed locomotion ranges from one chroma video.

python extract-chroma-cycles.py VIDEO MANIFEST.json OUTPUT
Manifest: {reference_frame: 0, target_height: 382, clips:
  {down: {start: 15, end: 45, step: 1, idle: 0}, ...}}
Indices are zero-based; end exclusive. One source scale for every clip; shared
320x480 canvas and floor y=456. Each clip retains its own natural vertical bob.
"""
import argparse, json, subprocess, tempfile
from pathlib import Path
import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage


def key_green(image):
    rgb = np.asarray(image.convert('RGB')).astype(float)
    dominance = rgb[:, :, 1] - np.maximum(rgb[:, :, 0], rgb[:, :, 2])
    alpha = np.clip(1 - (dominance - 18) / 90, 0, 1)
    # Key every pixel, including completely enclosed limb/hair pockets.
    solid = alpha > .05
    labels, _ = ndimage.label(solid)
    sizes = np.bincount(labels.ravel()); sizes[0] = 0
    solid = labels == sizes.argmax()
    alpha *= solid
    # Recover matte-contaminated edge color from the nearest opaque interior.
    core = (alpha > .99) & (ndimage.distance_transform_edt(solid) >= 3)
    _, nearest = ndimage.distance_transform_edt(~core, return_indices=True)
    edge = solid & ~core
    true_rgb = rgb[nearest[0], nearest[1]]
    bg = np.array([0., 255., 0.])
    denom = ((true_rgb-bg)**2).sum(2)
    coverage = np.clip(((rgb-bg)*(true_rgb-bg)).sum(2)/np.maximum(denom, 1), 0, 1)
    alpha[edge] = np.minimum(alpha[edge], coverage[edge])
    rgb[edge] = true_rgb[edge]
    # Amari's palette contains no green. Remove reflected chroma from skin
    # and the dark costume as well as from semi-transparent silhouette edges.
    rgb[:, :, 1] = np.minimum(rgb[:, :, 1], (rgb[:, :, 0] + rgb[:, :, 2]) / 2)
    return Image.fromarray(np.dstack([rgb, alpha*255]).clip(0,255).astype('uint8'))


def main():
    p = argparse.ArgumentParser()
    p.add_argument('video', type=Path); p.add_argument('manifest', type=Path); p.add_argument('out', type=Path)
    a = p.parse_args(); spec = json.loads(a.manifest.read_text()); a.out.mkdir(parents=True, exist_ok=True)
    info = json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=r_frame_rate,width,height','-of','json',str(a.video)]))['streams'][0]
    n,d = map(int,info['r_frame_rate'].split('/')); fps=n/d
    with tempfile.TemporaryDirectory() as td:
        # Optional fixed source crop saves processing without changing scale or
        # removing motion. It must contain every selected pose in every view.
        crop = spec.get('crop')
        filters = ['-vf', 'crop=' + ':'.join(map(str, crop))] if crop else []
        subprocess.run(['ffmpeg','-v','error','-i',str(a.video),*filters,str(Path(td)/'%04d.png')],check=True)
        def frame(index): return key_green(Image.open(Path(td)/f'{index+1:04d}.png'))
        ref = frame(spec.get('reference_frame',0)); box=ref.getbbox()
        scale = spec.get('target_height',382)/(box[3]-box[1])
        records = {}
        for name, clip in spec['clips'].items():
            indices = list(range(clip['start'],clip['end'],clip.get('step',1)))
            poses = [frame(i) for i in indices]
            idle = frame(clip.get('idle',indices[0]))
            bounds = np.array([im.getbbox() for im in poses]+[idle.getbbox()])
            cx = np.median((bounds[:,0]+bounds[:,2])/2)
            floor = np.percentile(bounds[:,3],97)
            # One transform for the whole clip: never resize individual poses.
            matrix = (1/scale,0,cx-160/scale,0,1/scale,floor-456/scale)
            dest = a.out/name;dest.mkdir(parents=True,exist_ok=True)
            for i,im in enumerate([idle]+poses):
                out=im.transform((320,480),Image.Transform.AFFINE,matrix,Image.Resampling.BICUBIC)
                out.save(dest/f'{i:02d}.png');out.save(dest/f'{i:02d}.webp',quality=91,method=4)
            records[name]={'source_frames':indices,'idle':clip.get('idle',indices[0]),'frames':len(indices),'duration':(clip['end']-clip['start'])/fps,'scale':scale,'center_x':float(cx),'floor':float(floor),'source_height_range':[int(min(bounds[:,3]-bounds[:,1])),int(max(bounds[:,3]-bounds[:,1]))]}
            if name in ('right','run-right'):
                mirror = name.replace('right','left');target=a.out/mirror;target.mkdir(exist_ok=True)
                for path in dest.glob('*.png'):
                    im=ImageOps.mirror(Image.open(path));im.save(target/path.name);im.save(target/path.with_suffix('.webp').name,quality=91,method=4)
                records[mirror]={**records[name],'mirrored_from':name}
        meta={'video':a.video.name,'source_fps':fps,'source_crop':crop,'canvas':[320,480],'floor_y':456,'chroma':'#00ff00','reference_frame':spec.get('reference_frame',0),'clips':records}
        (a.out/'frames.json').write_text(json.dumps(meta,indent=2)+'\n')
        print(json.dumps(meta,indent=2))
if __name__=='__main__': main()
