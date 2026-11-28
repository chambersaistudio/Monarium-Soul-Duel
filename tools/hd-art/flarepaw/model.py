"""The Flarepaw puppet. Every combat cel is drawn from one registered HD model."""
from functools import lru_cache
from pathlib import Path
import math

import numpy as np
from PIL import Image, ImageChops, ImageDraw

ROOT=Path(__file__).resolve().parent
SIZE=512
V=lambda x,y: np.array([x,y],dtype=float)
AXIS=V(251,358)
NECK=V(263,263)

# Ordered ink boundaries on the 512 px source. Later parts retain their
# original overlap at rest; elbow and knee shapes bend as continuous skin.
POLYGONS={
 "head":[(140,58),(350,58),(354,251),(339,258),(325,263),(314,258),(284,264),(262,262),(238,261),(211,262),(197,264),(160,259),(140,248)],
 "nearArm":[(189,290),(211,287),(220,287),(217,296),(228,291),(219,303),(211,314),(207,327),(202,335),(201,347),(196,353),(190,357),(178,358),(170,354),(166,350),(164,344),(165,334),(170,320),(166,322),(168,305)],
 "farArm":[(293,286),(305,290),(319,296),(340,306),(347,336),(344,364),(317,362),(311,354),(307,348),(308,338),(302,334),(296,322),(292,316),(289,305),(286,297)],
 "tail":[(106,245),(145,245),(139,294),(154,321),(180,333),(210,346),(216,388),(193,396),(114,362),(102,326)],
 "nearLeg":[(211,345),(225,323),(237,319),(242,340),(246,356),(253,367),(249,382),(244,390),(247,398),(246,454),(167,454),(173,407),(186,394),(187,376),(194,358)],
 "farLeg":[(278,349),(291,330),(305,348),(321,363),(325,396),(338,427),(337,453),(255,451),(252,405),(259,396),(267,391),(258,384),(263,374)]
}
ARMS={
 "nearArm":(V(214,292),V(197,318),V(183,347)),
 "farArm":(V(295,292),V(313,321),V(325,347)),
}
LEGS={
 "nearLeg":(V(228,350),V(214,402),V(199,447)),
 "farLeg":(V(283,350),V(294,400),V(304,442)),
}
TAIL=V(232,370)


def rot(degrees):
    phi=math.radians(degrees); c=math.cos(phi);s=math.sin(phi)
    return np.array([[c,-s],[s,c]])


def rigid(p,origin,target,angle):
    return (p-origin)@rot(angle).T+target


def alpha_mask(poly):
    mask=Image.new('L',(512,512))
    ImageDraw.Draw(mask).polygon(poly,fill=255)
    return mask


def crop_alpha(im,mask):
    im=im.copy()
    im.putalpha(ImageChops.multiply(im.getchannel('A'),mask))
    return im


def blank():
    return Image.new("RGBA",(512,512))


def paint_tail():
    """Paint the occluded part of the model's tail once, at double density."""
    layer=Image.new('RGBA',(1024,1024));d=ImageDraw.Draw(layer)
    def path(start,curves,color):
        pts=[np.asarray(start,float)]
        for c1,c2,end in curves:
            a=pts[-1];b=np.asarray(c1);c=np.asarray(c2);z=np.asarray(end)
            for t in np.linspace(0,1,17)[1:]:
                u=1-t;pts.append(u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*z)
        d.polygon([tuple(np.rint(2*p)) for p in pts],fill=color)
    path((249,361), [((217,350),(194,351),(166,333)),((139,314),(123,281),(130,253)),
       ((106,275),(105,305),(114,330)),((130,371),(165,393),(211,394)),((231,394),(247,379),(249,361))],'#120f14')
    path((246,362), [((215,351),(191,351),(166,334)),((139,316),(125,284),(128,256)),
       ((110,278),(107,305),(116,330)),((133,369),(165,391),(211,392)),((232,390),(244,378),(246,362))],'#261e24')
    path((111,309), [((123,341),(153,367),(190,378)),((213,384),(231,377),(246,365)),
       ((242,385),(224,392),(208,392)),((159,390),(124,358),(111,309))],'#781a1e')
    path((112,317), [((124,350),(146,367),(164,377)),((141,370),(121,347),(112,317))],'#b83324')
    path((130,255), [((123,279),(133,303),(148,318)),((160,329),(177,339),(191,344)),
       ((161,330),(148,316),(140,302)),((131,284),(126,269),(130,255))],'#51505e')
    return layer.resize((512,512),Image.Resampling.LANCZOS)


@lru_cache(maxsize=1)
def parts():
    model=Image.open(ROOT/"keys/side.webp").convert("RGBA")
    remain=model.getchannel('A')
    layers={}
    for name in ('head','nearArm','farArm','nearLeg','farLeg','tail'):
        poly=POLYGONS[name]
        mask=alpha_mask(poly)
        layer=crop_alpha(model,ImageChops.multiply(remain,mask))
        layers[name]=layer
        remain=ImageChops.subtract(remain,mask)
    # Remove tiny disconnected remnants along originally occluded outlines.
    from scipy.ndimage import label
    labels,count=label(np.asarray(remain)>14)
    if count:
        biggest=1+int(np.argmax(np.bincount(labels.ravel())[1:]))
        keep=Image.fromarray(np.uint8(labels==biggest)*255)
        remain=ImageChops.multiply(remain,keep)
    layers['torso']=crop_alpha(model,remain)
    layers['tail']=paint_tail()
    # Hidden hip, neck and shoulder pads sit UNDER the ink layer. They follow
    # the same joints and only become exposed on strongly articulated poses.
    under=blank(); d=ImageDraw.Draw(under)
    d.ellipse((224,252,287,284),fill='#281b1b')
    d.polygon([(217,287),(239,282),(278,282),(296,293),(297,317),(290,349),(284,373),(251,387),(228,379),(219,359),(220,330)],fill='#251d21')
    d.ellipse((216,344,251,380),fill='#281f21')
    d.ellipse((265,342,297,377),fill='#241b20')
    layers['torso']=Image.alpha_composite(under,layers['torso'])
    return layers


def rigid_layer(im,origin,target,angle):
    a=rot(-angle)
    off=origin-a@target
    return im.transform((512,512),Image.Transform.AFFINE,(a[0,0],a[0,1],off[0],a[1,0],a[1,1],off[1]),resample=Image.Resampling.BICUBIC)


def similarity(source_tip, target_tip):
    """Inverse rotation & scale taking the new bone vector back to its ink."""
    src=complex(*source_tip); dst=complex(*target_tip)
    k=src/dst
    return np.array([[k.real,-k.imag],[k.imag,k.real]])


def skin(im,old,new):
    a,b,c=old; aa,bb,cc=new
    upper=similarity(b-a,bb-aa); lower=similarity(c-b,cc-bb)
    # Bilinear strips of continuous skin around the elbow/knee. Registered
    # bone orientations drive inverse sampling, so outlines stay connected.
    bbox=im.getbbox()
    if not bbox:return blank()
    invU=np.linalg.inv(upper);invL=np.linalg.inv(lower)
    corners=np.array([(bbox[0],bbox[1]),(bbox[2],bbox[1]),(bbox[0],bbox[3]),(bbox[2],bbox[3])])
    mapped=np.vstack(((corners-a)@invU.T+aa,(corners-b)@invL.T+bb))
    lo=np.maximum(0,np.floor(mapped.min(axis=0)-5)).astype(int)
    high=np.minimum(512,np.ceil(mapped.max(axis=0)+5)).astype(int)
    step=7
    xs=np.unique(np.append(np.arange(lo[0],high[0],step),high[0])).astype(int)
    ys=np.unique(np.append(np.arange(lo[1],high[1],step),high[1])).astype(int)
    if len(xs)<2 or len(ys)<2:return blank()
    gx,gy=np.meshgrid(xs,ys);xy=np.stack([gx,gy],axis=-1)
    direction=(bb-aa)/np.linalg.norm(bb-aa)+(cc-bb)/np.linalg.norm(cc-bb)
    direction/=np.linalg.norm(direction)
    mix=np.clip((((xy-bb)@direction)/16+.5),0,1)[...,None]
    mix=mix*mix*(3-2*mix)
    UV=((xy-aa)@upper.T+a)*(1-mix)+((xy-bb)@lower.T+b)*mix
    mesh=[]
    for j in range(len(ys)-1):
        for i in range(len(xs)-1):
            mesh.append(((int(xs[i]),int(ys[j]),int(xs[i+1]),int(ys[j+1])),
                 (*UV[j,i],*UV[j+1,i],*UV[j+1,i+1],*UV[j,i+1])))
    return im.transform((512,512),Image.Transform.MESH,mesh,resample=Image.Resampling.BICUBIC)


def elbow_pose(src,start,base,bend):
    a,b,c=src
    e=rot(base)@(b-a)+start
    w=rot(base+bend)@(c-b)+e
    return start,e,w


def leg_pose(src,hip,toe,side):
    a,b,c=src
    l1=np.linalg.norm(b-a); l2=np.linalg.norm(c-b)
    vector=toe-hip; distance=np.linalg.norm(vector)
    # Plant each paw even when the center of mass recoils. The forward knee
    # absorbs compression; only an overextended stride stretches the limb.
    scale=max(1.,distance/(l1+l2)); l1*=scale; l2*=scale
    along=vector/max(distance,.001)
    projection=(l1*l1-l2*l2+distance*distance)/(2*max(distance,.001))
    normal=V(along[1],-along[0])
    knee=hip+along*projection+normal*math.sqrt(max(0,l1*l1-projection*projection))*side
    return hip,knee,toe
