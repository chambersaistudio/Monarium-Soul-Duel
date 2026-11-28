"""Registered HD drawings and landmark inbetweens for Flarepaw's combat actions.

The same 183 px head reference and 512 px ground register are used across the
new drawings. The fixed camera permits wide punches and low stances without
fitting the actor to a different rectangle on each exposure.
"""
from functools import lru_cache
import json, math
import numpy as np
from PIL import Image
from scipy.spatial import Delaunay
from model import ROOT, V, rot

# Source key, adjacent key, distance toward its pose. A number above .5 uses
# the second drawing's linework on the return side of the inbetween.
# Additional offsets are performed as a whole-body camera-independent travel.
TAKES={
 'strike':[('side','coil',0),('side','coil',.26),('coil','punch',.04),
           ('coil','punch',.66),('punch','side',.01),('punch','side',.16),
           ('punch','side',.76),('side','coil',0)],
 'heavy':[('side','coil',0),('side','coil',.45),('coil','upper',.01),
          ('coil','upper',.30),('upper','coil',.01),('upper','coil',.17),
          ('coil','side',.24),('side','coil',0)],
 'cast':[('side','shield',.04),('side','shield',.64),('shield','coil',.32),
         ('coil','blast',.08),('blast','shield',.01),('blast','shield',.18),
         ('shield','side',.40),('side','coil',0)],
 'hurt':[('side','slip',.08),('side','slip',.66),('slip','coil',.01),
         ('slip','coil',.12),('slip','coil',.33),('coil','side',.19),
         ('coil','side',.78),('side','coil',0)],
 'guard':[('side','shield',.02),('side','shield',.25),('side','shield',.73),
          ('shield','coil',.05),('shield','coil',.12),('shield','side',.14),
          ('shield','side',.68),('side','coil',0)],
 'signature':[('side','coil',.65),('coil','punch',.06),('punch','upper',.08),
              ('punch','upper',.74),('upper','blast',.12),('blast','punch',.06),
              ('punch','coil',.81),('coil','side',.83)]
}
# Later effects may leave the source cel as independent projectiles. Here,
# only elemental light and a short claw silhouette stay attached to the paw.
AURA={
 'strike':[0,0,0.23,.68,1,.68,.12,0],
 'heavy':[0,.12,.42,.66,1,.84,.25,0],
 'cast':[0,.21,.52,.82,1,.76,.18,0],
 'hurt':[0]*8, 'guard':[0,0,.08,.22,.28,.13,0,0],
 'signature':[.26,.7,1,.75,1,1,.4,0],
}
TRAVEL={
 'strike':[(0,0),(-1,1),(-4,0),(1,-2),(3,-1),(2,0),(0,0),(0,0)],
 'heavy':[(0,0),(-2,0),(-4,0),(-2,-3),(1,-9),(3,-3),(0,0),(0,0)],
 'cast':[(0,0),(-2,0),(-3,0),(-5,0),(2,-1),(1,0),(0,0),(0,0)],
 'hurt':[(0,0),(-3,-2),(-7,-3),(-8,0),(-5,0),(-2,0),(0,0),(0,0)],
 'guard':[(0,0),(-1,0),(-2,0),(-2,0),(-2,0),(-1,0),(0,0),(0,0)],
 'signature':[(-2,0),(-3,0),(2,-1),(1,-5),(2,-7),(1,-2),(0,0),(0,0)],
}
HEAD=('earL','earR','chin','nearEye','farEye','headL','headR','neck')
BOUNDS=np.array([(-2,-2),(255,-2),(514,-2),(514,255),(514,514),(255,514),(-2,514),(-2,255)],float)

@lru_cache(maxsize=1)
def landmarks():
    return json.loads((ROOT/'keys/landmarks.json').read_text())

@lru_cache(maxsize=8)
def drawing(name):
    return Image.open(ROOT/'keys'/f'{name}.webp').convert('RGBA')


def vectors(src,adj,progress,travel):
    src_pts=landmarks()[src];adj_pts=landmarks()[adj]
    keys=list(src_pts)
    before=np.array([src_pts[k] for k in keys])
    other=np.array([adj_pts[k] for k in keys])
    progress=min(progress,.32)
    target=before+(other-before)*progress
    # Head articulation is rigid. It can turn on the neck, but cannot shrink
    # between drawing changes. This also protects eye geometry during a hit.
    indices=[keys.index(x) for x in HEAD]
    pivot=keys.index('chin')
    a=(before[0]+before[1])/2-before[pivot]
    b=(other[0]+other[1])/2-other[pivot]
    ang=np.degrees(np.arctan2(a[0]*b[1]-a[1]*b[0],np.dot(a,b)))*progress
    target[indices]=(before[indices]-before[pivot])@rot(ang).T+target[pivot]
    target+=np.asarray(travel)
    return keys,before,target


def warp(art,old,new):
    src=np.vstack((old,BOUNDS));dst=np.vstack((new,BOUNDS))
    # Build inverse UVs inside a shared triangulation, sampling a regular
    # eight-pixel mesh. The topology exists only in the offline art workshop.
    tri=Delaunay(dst); g=np.arange(0,513,8);gx,gy=np.meshgrid(g,g)
    p=np.stack((gx,gy),axis=-1).reshape((-1,2))
    ids=tri.find_simplex(p);tf=tri.transform[ids]
    weights=np.einsum('ijk,ik->ij',tf[:,:2,:],p-tf[:,2,:])
    weights=np.column_stack((weights,1-weights.sum(axis=1)))
    uv=np.sum(src[tri.simplices[ids]]*weights[:,:,None],axis=1).reshape(gx.shape+(2,))
    mesh=[((int(g[c]),int(g[r]),int(g[c+1]),int(g[r+1])),
           (*uv[r,c],*uv[r+1,c],*uv[r+1,c+1],*uv[r,c+1]))
          for r in range(len(g)-1) for c in range(len(g)-1)]
    return art.transform((512,512),Image.Transform.MESH,mesh,resample=Image.Resampling.BICUBIC)


def render_idle(i):
    """Breathe through the intact master so the hip cannot cover the belly patch."""
    art = drawing('side')
    pins = landmarks()['side']
    phase = 2 * math.pi * i / 8
    breath = math.sin(phase)
    old = np.array(list(pins.values()))
    target = dict((name, np.array(point, dtype=float)) for name, point in pins.items())
    # The whole face travels together, and the feet retain their ground contact.
    for name in HEAD:
        target[name] += (1.6 + 0.7 * breath, -1.2 - 3.4 * breath)
    for name in ('rearShoulder', 'leadShoulder'):
        target[name] += (1.2, -2.4 * breath)
    target['hip'] += (-0.5, 0.8 - breath)
    target['leadHand'] += (6.0 + 1.7 * breath, -9.0 - 2.2 * breath)
    target['rearHand'] += (-1.5, -4.0 - breath)
    target['tail'] += (-3.0 * math.cos(phase), -3.8 * breath)
    return warp(art, old, np.array(list(target.values())))


def render_action(clip,i,flame):
    a,b,t=TAKES[clip][i]
    if t>.5: a,b,t=b,a,1-t
    labels,src,dst=vectors(a,b,t,TRAVEL[clip][i])
    frame=warp(drawing(a),src,dst)
    aura=AURA[clip][i]
    if aura:
        wrist=dst[labels.index('leadHand')]
        # The rear hand coils a second spark while preparing its double cast.
        center=wrist+V(-1,-6)
        angle=-45 if a in ('punch','blast') else -20
        fire=flame(center,10+15*aura,i,angle)
        place=Image.new('RGBA',frame.size);place.alpha_composite(fire)
        place.alpha_composite(frame)
        if aura>.6:
            # Flames wrap around the fingers while leaving the actual striking
            # paw legible at their center.
            top=flame(wrist+V(4,-8),5+6*aura,i+2,angle)
            place.alpha_composite(top)
        frame=place
    return frame
