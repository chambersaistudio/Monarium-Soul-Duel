"""Build 80 independent mobile WebP cels and optionally a full-size contact sheet."""
import argparse
from shutil import copyfile
from functools import lru_cache
from pathlib import Path
from math import cos,sin,pi
import numpy as np
from PIL import Image,ImageDraw,ImageFilter

from model import ROOT,V,AXIS,NECK,TAIL,ARMS,LEGS,parts,blank,rot,rigid,rigid_layer,skin,elbow_pose,leg_pose
from performance import walk
from action import TAKES, render_action, render_idle

OUT=ROOT.parents[2]/"v2/assets/hd/flarepaw"

@lru_cache(maxsize=4)
def face(mood):
    head=parts()['head'].copy()
    d=ImageDraw.Draw(head)
    if mood in ('blink','flinch'):
        # Use sampled ink and cheek colors to draw closed eyelids over the
        # existing eye outlines; all remaining face and head ink is identical.
        for x,y,rx,ry in ((252,221,15,15),(309,220,8,14)):
            if mood=='blink':
                # A quick soft lid from the upper edge leaves a narrow gap.
                d.pieslice((x-rx,y-ry,x+rx,y+ry),180,360,fill='#49302d')
                d.arc((x-rx,y-ry+6,x+rx,y+ry-5),0,180,fill='#331e1d',width=2)
            else:
                d.line([(x-rx+2,y-ry+6),(x+1,y-ry+10),(x+rx-1,y-ry+7)],fill='#28171b',width=3)
    return head


def flame(point,radius,frame,angle=-15):
    """Attached three-tone cel flame around a paw, with a soft orange rim."""
    cx,cy=point
    shape=[(-.80,.22),(-.90,-.26),(-.44,-.03),(-.55,-.94),(-.14,-.70),
           (.13,-1.65),(.32,-.82),(.62,-1.18),(.60,-.33),(.92,-.52),
           (.84,.14),(.51,.52),(0,.68),(-.52,.56)]
    layer=blank();d=ImageDraw.Draw(layer)
    for factor,color in ((1,'#ee4424'),(.77,'#ff870e'),(.48,'#ffdc42')):
        points=[]
        for j,(x,y) in enumerate(shape):
            wobble=.13*sin(frame*1.9+j*.8)*max(0,-y)
            p=rot(angle)@V((x+wobble)*radius*factor,y*radius*factor)
            points.append((round(cx+p[0]),round(cy+p[1])))
        d.polygon(points, fill=color)
    glow=layer.filter(ImageFilter.GaussianBlur(radius*.34))
    glow.putalpha(glow.getchannel('A').point(lambda x:int(x*.68)))
    glow.alpha_composite(layer)
    return glow


def fighter(key,i,clip):
    p=parts(); image=blank()
    dx,dy,lean=key.body; newAxis=AXIS+V(dx,dy)
    def body(poi):return rigid(poi,AXIS,newAxis,lean)
    targetArms={}
    for idx,(label,src) in enumerate(ARMS.items()):
        base,bend=key.arms[idx*2:idx*2+2]
        targetArms[label]=elbow_pose(src,body(src[0]),lean+base,bend)
    newLegs={}
    for idx,(label,src) in enumerate(LEGS.items()):
        foot=src[2]+key.toes[idx*2:idx*2+2]
        newLegs[label]=leg_pose(src,body(src[0]),foot,1)
    image.alpha_composite(rigid_layer(p['tail'],TAIL,body(TAIL),lean+key.tail))
    image.alpha_composite(skin(p['farLeg'],LEGS['farLeg'],newLegs['farLeg']))
    image.alpha_composite(skin(p['farArm'],ARMS['farArm'],targetArms['farArm']))
    image.alpha_composite(rigid_layer(p['torso'],AXIS,newAxis,lean))
    image.alpha_composite(skin(p['nearLeg'],LEGS['nearLeg'],newLegs['nearLeg']))
    image.alpha_composite(rigid_layer(face(key.mood),NECK,body(NECK),lean+key.neck))
    image.alpha_composite(skin(p['nearArm'],ARMS['nearArm'],targetArms['nearArm']))
    return image


@lru_cache(maxsize=2)
def field_model(view):
    return Image.open(ROOT/'keys'/f'{view}.webp').convert('RGBA')


def field_walk(view,i):
    # The walking turnaround has separate, newly drawn front and back views.
    # Warp each limb around a hip/shoulder pin and alternate actual foot lift.
    t=2*pi*i/8; swing=cos(t); bob=2.1*cos(2*t);im=field_model(view)
    xs=np.arange(0,513,8);ys=np.arange(0,513,8)
    gx,gy=np.meshgrid(xs,ys);x=gx.astype(float);y=gy.astype(float)
    def region(px,py,w,h):
        return np.exp(-.5*(((x-px)/w)**2+((y-py)/h)**2))
    near=region(211,439,26,35);far=region(294,439,26,35)
    narm=region(184,343,23,29);farm=region(326,343,23,29)
    if view=='back':
        near=region(208,437,27,34);far=region(279,437,26,34)
        narm=region(170,338,23,28);farm=region(326,338,22,27)
    upper=1-np.clip((y-347)/75,0,1); lower=1-upper
    xx=x-1.8*swing*upper+2.6*swing*(near-far)
    yy=y-bob*upper+max(0,-swing)*14*near+max(0,swing)*14*far
    yy+=5*swing*(farm-narm)
    xx+=3.6*swing*(farm+narm)
    # A tail flick follows the hips by one beat.
    tx=145 if view=='front' else 380
    xx-=3.3*sin(t-.5)*region(tx,313,17,41)
    yy-=4.8*sin(t-.5)*region(tx,300,27,32)
    UV=np.stack((xx,yy),axis=-1)
    mesh=[((int(xs[c]),int(ys[r]),int(xs[c+1]),int(ys[r+1])),
           (*UV[r,c],*UV[r+1,c],*UV[r+1,c+1],*UV[r,c+1]))
          for r in range(len(ys)-1) for c in range(len(xs)-1)]
    return im.transform(im.size,Image.Transform.MESH,mesh,resample=Image.Resampling.BICUBIC)


def render(save_sheet=None):
    names=['idle','strike','heavy','cast','hurt','guard','signature','walk','walk-down','walk-up']
    sheet=Image.new('RGBA',(4096,512*len(names))) if save_sheet else None
    for row,clip in enumerate(names):
        target=OUT/clip;target.mkdir(parents=True,exist_ok=True)
        for i in range(8):
            if clip in ('walk-down','walk-up'):
                frame=field_walk('front' if clip=='walk-down' else 'back',i)
            elif clip=='idle':
                frame=render_idle(i)
            elif clip in TAKES:
                frame=render_action(clip,i,flame)
            else:
                frame=fighter(walk(i),i,clip)
            box=frame.getchannel('A').point(lambda a:255 if a>32 else 0).getbbox()
            if box is None or min(box[:2])<2 or max(box[2:])>510:
                raise ValueError(f'{clip}/{i+1:02d}: cropped silhouette {box}')
            frame.save(target/f'{i+1:02d}.webp',quality=88,method=4)
            if sheet:sheet.alpha_composite(frame,(i*512,row*512))
        print(clip,flush=True)
    copyfile(ROOT/'keys'/'portrait.webp', OUT/'portrait.webp')
    if sheet:sheet.save(save_sheet,quality=90,method=4)

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--sheet',type=Path,help='Also export a full-size 4096 × 5120 WebP/PNG developer sheet')
    render(parser.parse_args().sheet)
