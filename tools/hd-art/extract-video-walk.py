"""Extract a selected white-background video cycle into registered transparent frames.
Usage: python extract-video-walk.py INPUT.mp4 OUTPUT_DIR --start 48 --end 78
Frame indices are zero-based; end is exclusive. Requires ffmpeg, Pillow, NumPy, SciPy.
The same crop, scale and floor anchor are used for every frame, retaining natural bob.
"""
import argparse, json, subprocess, tempfile
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

p=argparse.ArgumentParser()
p.add_argument('video',type=Path);p.add_argument('out',type=Path)
p.add_argument('--start',type=int,required=True);p.add_argument('--end',type=int,required=True)
p.add_argument('--white-pockets',action='store_true',help='Remove enclosed neutral-white pockets as well as the exterior matte')
p.add_argument('--protect-white-box',type=int,nargs=4,metavar=('X0','Y0','X1','Y1'),help='Preserve intentional white details, e.g. eyes, in source coordinates')
a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
info=json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=r_frame_rate,width,height','-of','json',str(a.video)]))['streams'][0]
num,den=map(int,info['r_frame_rate'].split('/'));fps=num/den
assert 0<=a.start<a.end
poses=[];bounds=[]
with tempfile.TemporaryDirectory() as tmp:
 subprocess.run(['ffmpeg','-v','error','-i',str(a.video),'-vf',f'select=between(n\\,{a.start}\\,{a.end-1})','-vsync','0',str(Path(tmp)/'%03d.png')],check=True)
 for f in sorted(Path(tmp).glob('*.png')):
  rgb=np.array(Image.open(f).convert('RGB'))
  # Remove only the near-white background connected to the image boundary.
  pale=(rgb.min(2)>210)&((rgb.max(2).astype(int)-rgb.min(2))<35)
  border=np.zeros(pale.shape,bool);border[[0,-1],:]=True;border[:,[0,-1]]=True
  bg=ndimage.binary_propagation(border&pale,mask=pale)
  if a.white_pockets:
   interior=pale & ~bg
   if a.protect_white_box:
    px0,py0,px1,py1=a.protect_white_box
    interior[py0:py1,px0:px1]=False
   bg |= interior
  labels,n=ndimage.label(~bg);sizes=np.bincount(labels.ravel());sizes[0]=0
  solid=labels==sizes.argmax()
  # Small compression flecks are excluded; edge feathering retains antialiasing.
  distance=ndimage.distance_transform_edt(solid)
  core=distance>=4
  _, nearest=ndimage.distance_transform_edt(~core,return_indices=True)
  true_rgb=rgb[nearest[0],nearest[1]].astype(float)
  observed=rgb.astype(float)
  denom=((255-true_rgb)**2).sum(2)
  coverage=np.clip(((255-observed)*(255-true_rgb)).sum(2)/np.maximum(denom,1),0,1)
  edge=solid & (distance<4)
  alpha=np.where(solid,255,0).astype('uint8')
  alpha[edge]=(coverage[edge]*255).astype('uint8')
  # Decontaminate the antialiased edge from the original white matte.
  rgb[edge]=true_rgb[edge].astype('uint8')
  rgba=np.dstack([rgb,alpha]);im=Image.fromarray(rgba,'RGBA');poses.append(im)
  yy,xx=np.where(solid);bounds.append((int(xx.min()),int(yy.min()),int(xx.max()+1),int(yy.max()+1)))
 assert len(poses)==a.end-a.start
 x0=min(b[0] for b in bounds)-3;y0=min(b[1] for b in bounds)-3
 x1=max(b[2] for b in bounds)+3;y1=max(b[3] for b in bounds)+3
 scale=min(380/(y1-y0),280/(x1-x0));size=(round((x1-x0)*scale),round((y1-y0)*scale))
 for i,im in enumerate(poses,1):
  crop=im.crop((x0,y0,x1,y1)).resize(size,Image.Resampling.LANCZOS)
  out=Image.new('RGBA',(320,480));out.alpha_composite(crop,((320-size[0])//2,456-size[1]))
  out.save(a.out/f'{i:02}.png');out.save(a.out/f'{i:02}.webp',quality=88,method=6)
meta={'source':a.video.name,'source_fps':fps,'white_pockets_removed':a.white_pockets,'protected_white_box':a.protect_white_box,'start_frame':a.start,'end_frame_exclusive':a.end,'duration_seconds':(a.end-a.start)/fps,'canvas':[320,480],'floor_y':456,'crop':[x0,y0,x1,y1],'scale':scale,'frames':[{'id':i+1,'source_frame':a.start+i,'time_seconds':(a.start+i)/fps} for i in range(len(poses))]}
(a.out/'frames.json').write_text(json.dumps(meta,indent=2)+'\n')
print(json.dumps({'frames':len(poses),'crop':meta['crop'],'scale':scale,'duration':meta['duration_seconds']}))
