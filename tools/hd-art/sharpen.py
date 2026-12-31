"""Four times sharper: Real-ESRGAN's anime model on a transparent sheet, figure by figure.
   python3 tools/hd-art/sharpen.py in.png out.png [6b|v3]
   ESRGAN_WEIGHTS is the folder with the .pth files from the Real-ESRGAN releases on GitHub."""
import os,sys,time
import numpy as np, torch, cv2
from torch import nn
from torch.nn import functional as F
from PIL import Image
torch.set_grad_enabled(False)
class RDB(nn.Module):
    def __init__(s,n=64,g=32):
        super().__init__();s.conv1=nn.Conv2d(n,g,3,1,1);s.conv2=nn.Conv2d(n+g,g,3,1,1);s.conv3=nn.Conv2d(n+2*g,g,3,1,1);s.conv4=nn.Conv2d(n+3*g,g,3,1,1);s.conv5=nn.Conv2d(n+4*g,n,3,1,1);s.l=nn.LeakyReLU(.2,True)
    def forward(s,x):
        a=s.l(s.conv1(x));b=s.l(s.conv2(torch.cat((x,a),1)));c=s.l(s.conv3(torch.cat((x,a,b),1)));d=s.l(s.conv4(torch.cat((x,a,b,c),1)));return s.conv5(torch.cat((x,a,b,c,d),1))*.2+x
class RRDB(nn.Module):
    def __init__(s): super().__init__();s.rdb1=RDB();s.rdb2=RDB();s.rdb3=RDB()
    def forward(s,x): return s.rdb3(s.rdb2(s.rdb1(x)))*.2+x
class Net(nn.Module):
    def __init__(s,b=6):
        super().__init__();s.conv_first=nn.Conv2d(3,64,3,1,1);s.body=nn.Sequential(*[RRDB() for _ in range(b)])
        for n in ('conv_body','conv_up1','conv_up2','conv_hr'): setattr(s,n,nn.Conv2d(64,64,3,1,1))
        s.conv_last=nn.Conv2d(64,3,3,1,1);s.l=nn.LeakyReLU(.2,True)
    def forward(s,x):
        f=s.conv_first(x);f=f+s.conv_body(s.body(f));f=s.l(s.conv_up1(F.interpolate(f,scale_factor=2)));f=s.l(s.conv_up2(F.interpolate(f,scale_factor=2)));return s.conv_last(s.l(s.conv_hr(f)))
class V3(nn.Module):
    def __init__(s,n=64,c=16):
        super().__init__();s.body=nn.ModuleList([nn.Conv2d(3,n,3,1,1),nn.PReLU(n)])
        for _ in range(c): s.body.append(nn.Conv2d(n,n,3,1,1));s.body.append(nn.PReLU(n))
        s.body.append(nn.Conv2d(n,48,3,1,1));s.up=nn.PixelShuffle(4)
    def forward(s,x):
        o=x
        for m in s.body:o=m(o)
        return s.up(o)+F.interpolate(x,scale_factor=4)
def load(k):
    p=os.path.join(os.environ.get('ESRGAN_WEIGHTS','.'),'RealESRGAN_x4plus_anime_6B.pth' if k=='6b' else 'realesr-animevideov3.pth');d=torch.load(p,map_location='cpu');d=d.get('params_ema',d.get('params',d));m=Net() if k=='6b' else V3();m.load_state_dict(d);return m.eval().to(memory_format=torch.channels_last)
def x4(m,a):  # HxWx3 float 0..1
    t=torch.from_numpy(a.transpose(2,0,1)[None].astype(np.float32)).contiguous(memory_format=torch.channels_last)
    with torch.autocast('cpu',dtype=torch.bfloat16): r=m(t)
    return r[0].float().clamp(0,1).numpy().transpose(1,2,0)
def boxes(al):
    solid=cv2.dilate((al>110).astype(np.uint8),np.ones((5,5),np.uint8));n,l,s,_=cv2.connectedComponentsWithStats(solid,connectivity=8);return [s[i,:4] for i in range(1,n) if s[i,4]>=220],l,s
def run(m,src,dst):
    im=np.asarray(Image.open(src).convert('RGBA')).copy();al=im[...,3].astype(np.float32);al=np.clip((al-24)/(236-24),0,1)
    solid=cv2.dilate((al>.45).astype(np.uint8),np.ones((5,5),np.uint8));n,lab,st,_=cv2.connectedComponentsWithStats(solid,connectivity=8)
    H,W=al.shape;out=np.zeros((H*4,W*4,4),np.uint8)
    for i in range(1,n):
        x,y,w,h,area=st[i]
        if area<60: continue
        p=10;x0,y0,x1,y1=max(0,x-p),max(0,y-p),min(W,x+w+p),min(H,y+h+p)
        a=np.where(lab[y0:y1,x0:x1]==i,al[y0:y1,x0:x1],0);rgb=im[y0:y1,x0:x1,:3].astype(np.float32)/255
        # outside is the line's own colour, so the edge has nothing to bleed from
        flat=rgb*a[...,None]+np.array([.03,.03,.045],np.float32)*(1-a[...,None])
        big=x4(m,flat);ba=x4(m,np.repeat(a[...,None],3,2)).mean(2);ba=np.clip((ba-.12)/.76,0,1)
        c=np.dstack([big,ba]);c=(c*255+.5).astype(np.uint8);v=out[y0*4:y1*4,x0*4:x1*4];k=c[...,3]>v[...,3];v[k]=c[k]
    Image.fromarray(out,'RGBA').save(dst,compress_level=1)
if __name__=='__main__':
    k=sys.argv[1];m=load(k)
    for s,d in zip(sys.argv[2::2],sys.argv[3::2]):
        t=time.time();run(m,s,d);print(d,round(time.time()-t,1),flush=True)
