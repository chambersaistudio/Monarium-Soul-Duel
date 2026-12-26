# Cuts the drawn key frames into the game's cinema pictures. Run from the repo root
# with CINE_RAW set to the folder of original recordings and pictures.
import os
ROOT=os.getcwd()
import cv2,numpy as np,os
from PIL import Image
R=ROOT+'/v2/assets/cinema/';raw=os.environ['CINE_RAW'].rstrip('/')+'/'
def load(n): return cv2.cvtColor(cv2.imread(raw+n+'.png',-1),cv2.COLOR_BGRA2RGBA)
def save(a,p,q=86,w=None):
    im=Image.fromarray(a)
    if w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    os.makedirs(os.path.dirname(R+p),exist_ok=True);im.save(R+p,quality=q,method=6);print(p,im.size,os.path.getsize(R+p)//1024,'KB')
def blobs(a):
    n,l,s,c=cv2.connectedComponentsWithStats((a[...,3]>40).astype(np.uint8),connectivity=8)
    big=[i for i in range(1,n) if s[i,4]>20000];print(len(big),'blobs')
    out=[]
    for i in big:
        x,y,w,h=s[i,:4];m=cv2.dilate((l==i).astype(np.uint8),np.ones((9,9)))
        x0,y0,x1,y1=max(0,x-4),max(0,y-4),x+w+4,y+h+4;b=a[y0:y1,x0:x1].copy();b[...,3]=b[...,3]*m[y0:y1,x0:x1];out.append((y+h/2>a.shape[0]/2,x+w/2,b))
    out.sort(key=lambda o:(o[0],o[1]));return [o[2] for o in out]
def place(b,W,H,ax,ay,px,py,s=1):
    b=cv2.resize(b,None,fx=s,fy=s,interpolation=cv2.INTER_AREA) if s!=1 else b
    o=np.zeros((H,W,4),np.uint8);x=round(px-ax*b.shape[1]);y=round(py-ay*b.shape[0]);X0,Y0=max(0,x),max(0,y);X1,Y1=min(W,x+b.shape[1]),min(H,y+b.shape[0])
    if X0!=x or Y0!=y or X1!=x+b.shape[1] or Y1!=y+b.shape[0]: print('clip',x,y,b.shape)
    o[Y0:Y1,X0:X1]=b[Y0-y:Y1-y,X0-x:X1-x];return o
import sys
what=sys.argv[1:]
if 'scene' in what:
    s=cv2.cvtColor(cv2.imread(raw+'sky.png'),cv2.COLOR_BGR2RGB);save(s,'summit/sky.webp',84,1350);save(load('cliff'),'summit/cliff.webp',84,2000)
    for i,b in enumerate(blobs(load('erix-turn'))):
        f=b[int(b.shape[0]*.93):,:,3]>60;ax=np.where(f.any(0))[0];ax=(ax[0]+ax[-1])/2/b.shape[1];k=710/b.shape[0];save(place(b,640,760,ax,1,270,750,k),f'summit/erix/{i+1:02d}.webp',88)
    for i,b in enumerate(blobs(load('uvee-scene'))):
        if i in (3,4,5): b=b[:,::-1].copy()
        # the head is the topmost large mass: centre of the widest skin rows in the top quarter
        t=b[:int(b.shape[0]*.12),:,3]>60;xs=np.where(t.sum(0)>t.shape[0]*.55)[0]
        ax=(xs.mean()/b.shape[1]) if len(xs) and i!=7 else .0;print(i+1,b.shape,round(ax,2));save(place(b,760,760,*((0,0,90,120,.92) if i==7 else (ax,0,300,30,.92))),f'summit/uvee/{i+1:02d}.webp',88)
if 'face' in what:
    base=load('erix-face');bx=(0,0,2720,1530);save(base,'summit/face/base.webp',90,1800);s=1800/2720
    g=cv2.cvtColor(base,cv2.COLOR_RGBA2RGB).astype(int)
    for n,boxes in dict(half=['m'],open=['m'],smirk=['m','e'],blink=['e']).items():
        a=load('face-'+n)
        for k in boxes:
            x0,y0,x1,y1=(1040,840,1500,1080) if k=='m' else (1020,480,1580,760)
            # local drift between the takes
            A=cv2.cvtColor(base[300:1200,1000:1900,:3],cv2.COLOR_RGB2GRAY).astype(np.float32);B=cv2.cvtColor(a[300:1200,1000:1900,:3],cv2.COLOR_RGB2GRAY).astype(np.float32)
            (dx,dy),r=cv2.phaseCorrelate(A,B);M=np.float32([[1,0,dx],[0,1,dy]]);al=cv2.warpAffine(a,M,(a.shape[1],a.shape[0]),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP)
            d=np.abs(al[...,:3].astype(int)-base[...,:3]).max(2).astype(np.uint8);d[al[...,3]<200]=0
            m=np.zeros(d.shape,np.uint8);m[y0:y1,x0:x1]=(cv2.GaussianBlur(d,(9,9),0)[y0:y1,x0:x1]>16)*255;m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5)));m=cv2.dilate(m,np.ones((25,25)));m=cv2.GaussianBlur(m,(17,17),0)
            p=al.copy()
            if n=='open': m=np.zeros(d.shape,np.uint8);cv2.ellipse(m,(1299,934),(98,74),0,0,360,255,-1);m=cv2.GaussianBlur(m,(25,25),0)
            p[...,3]=np.minimum(p[...,3],m);ys,xs=np.where(m>4);print(n,k,'drift',round(dx,2),round(dy,2),'box',[round(v/z,4) for v,z in zip((xs.min(),ys.min(),xs.max()+1,ys.max()+1),(2720,1530)*2)])
            save(p[y0-30:y1+30,x0-30:x1+30],f'summit/face/{n}-{k}.webp',92,round((x1-x0+60)*s))
if 'burst' in what:
    for m in ('flarepaw','droplet','sproutodon','miko','uvee'):
        save(load(m+'-eyes'),f'{m}/eyes.webp',86,1500);h='miko-hero2' if m=='miko' and os.path.exists(raw+'miko-hero2.png') else m+'-hero'
        a=load(h);ys,xs=np.where(a[...,3]>30);a=a[ys.min():ys.max()+1,xs.min():xs.max()+1];save(a,f'{m}/hero.webp',88,min(1400,a.shape[1]))
    save(load('player-call'),'bonders/player.webp',88,1700);e='erix-call2' if os.path.exists(raw+'erix-call2.png') else 'erix-call';save(load(e),'bonders/erix.webp',88,1700)
