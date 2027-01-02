"""Fit the two mouths and the blink onto the last picture of Lucian's film. Run next to end.png, half.png, open.png and shut.png."""
import cv2,numpy as np
from pathlib import Path; G=str(Path(__file__).resolve().parents[3]/'v2/assets/cinema/gate')+'/'
base=cv2.imread('end.png'); g=cv2.cvtColor(base,cv2.COLOR_BGR2GRAY)
cv2.imwrite(G+'last.webp',base,[cv2.IMWRITE_WEBP_QUALITY,92])
boxes={'half':(660,560,880,690),'open':(660,560,880,690),'shut':(520,310,1020,425)}; show=[]
for n,(x0,y0,x1,y1) in boxes.items():
    m=cv2.imread(n+'.png'); m=cv2.resize(m,(1536,864),interpolation=cv2.INTER_AREA); mg=cv2.cvtColor(m,cv2.COLOR_BGR2GRAY)
    mask=np.zeros_like(g); mask[120:760,420:1120]=255; mask[y0:y1,x0:x1]=0
    W=np.eye(2,3,dtype=np.float32); cc,W=cv2.findTransformECC(g,mg,W,cv2.MOTION_AFFINE,(cv2.TERM_CRITERIA_EPS|cv2.TERM_CRITERIA_COUNT,200,1e-6),mask,5)
    a=cv2.warpAffine(m,W,(1536,864),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP).astype(np.float32); print(n,round(cc,4),W.round(3).tolist())
    al=np.zeros(g.shape,np.float32); pad=22; al[y0+pad:y1-pad,x0+pad:x1-pad]=1; al=cv2.GaussianBlur(al,(0,0),9); al=np.clip((al-.04)/.9,0,1); al[:y0]=al[y1:]=0; al[:,:x0]=al[:,x1:]=0
    ring=(al>.02)&(al<.5); d=(base.astype(np.float32)-a)[ring].mean(0); a+=d; print('shift',d.round(1))
    p=np.dstack([a.clip(0,255),al*255]).round().astype(np.uint8)[y0:y1,x0:x1]; cv2.imwrite(G+('blink' if n=='shut' else n)+'.webp',p,[cv2.IMWRITE_WEBP_QUALITY,94])
    o=base.astype(np.float32)*(1-al[...,None])+a*al[...,None]; show.append(o[130:720,420:1120].clip(0,255).astype(np.uint8))

