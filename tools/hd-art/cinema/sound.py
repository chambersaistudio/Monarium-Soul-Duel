# Voices, mouth tracks and movie sound. Run from the repo root
# with CINE_RAW set to the folder of original recordings and pictures.
import os
ROOT=os.getcwd()
import numpy as np,subprocess,json,os
SR=44100;R=ROOT+'/v2/assets/cinema/';os.makedirs(R+'voice',exist_ok=True);os.makedirs(R+'sound',exist_ok=True)
def load(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout;return np.frombuffer(r,np.float32).copy()
def write(x,p,kb):
    (np.clip(x,-1,1)*32767).astype(np.int16).tofile('/tmp/x.raw');subprocess.run(['ffmpeg','-y','-v','error','-f','s16le','-ar',str(SR),'-ac','1','-i','/tmp/x.raw','-b:a',f'{kb}k',p],check=True);print(p.split('/')[-1],round(len(x)/SR,2),os.path.getsize(p)//1024,'KB')
# voices
V={'erix-1':'e1','erix-2':'e2','erix-3':'e3','erix-4':'e4','erix-5':'e5','erix-6':'e6b','erix-7':'e6','call-erix-uvee':'c-erix-uvee',**{f'call-player-{m}':f'c-player-{m}' for m in ('flarepaw','droplet','sproutodon','miko','umbrelette')},'call-amari-umbrelette':'../amari'}
# What the player answers, and what Erix says back (December 30).
V.update({'player-light':'p-light','player-sorry':'p-sorry','player-heal':'p-heal','player-home':'p-home','player-ready':'p-ready','erix-heard':'e-light','erix-home':'e-home'})
# Lucian at the gate (January 2). His voice is a free stand-in until the creator picks one.
V.update({'player-what':'p-what','player-blame':'p-blame','player-help':'p-help',**{'lucian-'+k:'l-'+k for k in ('tired','named','used','fault','torn','kept','know','couldnt','who','serious')}})
# Erix says what corrupt means (January 2).
V.update({'player-why':'p-why','erix-corrupt':'e-corrupt','erix-rotten':'e-rotten','erix-maybe':'e-maybe'})
M={};S={}
# --voices adds only the lines that voices.js does not know yet and stops there.
import sys,re
if '--voices' in sys.argv or '--erix' in sys.argv:
    said=open(ROOT+'/v2/cinema/voices.js').read();S,M=(json.loads(re.search(n+r' = (\{.*?\});',said).group(1)) for n in ('SECONDS','MOUTHS'));V={k:n for k,n in V.items() if k not in S}
for k,n in V.items():
    x=load(os.path.join(os.environ['CINE_RAW'],n+'.mp3'));loud=np.sqrt(np.convolve(x**2,np.ones(882)/882,'same'));on=np.where(loud>loud.max()*.03)[0];x=x[max(0,on[0]-1500):on[-1]+3500];r=np.sqrt(np.mean(np.sort(x**2)[-len(x)//2:]));x=np.tanh(x*(.30 if k[0]=='c' else .20)/r)*.95;x[:200]*=np.linspace(0,1,200);x[-1200:]*=np.linspace(1,0,1200)
    write(x,R+f'voice/{k}.mp3',80);S[k]=round(len(x)/SR,2)
    if k.startswith(('erix','player','lucian')):
        h=SR//24;e=np.array([np.sqrt(np.mean(x[i:i+h]**2)) for i in range(0,len(x)-h,h)]);e/=np.percentile(e,96);t=[2 if v>.78 else 1 if v>.24 else 0 for v in e]
        for i in range(0,len(t)-1,2): t[i+1]=t[i]=max(t[i],t[i+1]) if t[i]*t[i+1]==0 else t[i]   # on twos
        # never hold one shape for longer than a sixth of a second while speaking
        for i in range(4,len(t)):
            if t[i] and all(v==t[i] for v in t[i-4:i]): t[i]=3-t[i]
        M[k]=''.join(map(str,t));print(M[k])
open(ROOT+'/v2/cinema/voices.js','w').write('// Made by the voice step from the recordings: how long each line is, and the\n// speaker\'s mouth for every twenty-fourth of a second (0 closed, 1 half, 2 open).\nexport const SECONDS = '+json.dumps(S)+';\nexport const MOUTHS = '+json.dumps(M)+';\n')
if '--voices' in sys.argv: sys.exit()
rng=np.random.default_rng(4)
def env(n,a,d): t=np.arange(n)/SR;return np.minimum(1,t/a)*np.exp(-np.maximum(0,t-a)/d)
def noise(n,lo,hi):
    f=np.fft.rfft(rng.normal(size=n));q=np.fft.rfftfreq(n,1/SR);f*=np.exp(-((np.log(q+1)-np.log((lo*hi)**.5))/(np.log(hi/lo)/2))**2);x=np.fft.irfft(f,n);return x/np.abs(x).max()
def whoosh(d,lo,hi,peak=.5): n=int(d*SR);t=np.linspace(0,1,n);return noise(n,lo,hi)*np.exp(-((t-peak)/.17)**2)
def boom(d=1.1,f0=95,f1=34): n=int(d*SR);t=np.arange(n)/SR;f=f1+(f0-f1)*np.exp(-t*9);return np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,.003,.3)+.35*noise(n,60,900)*env(n,.002,.09)
def shing(f=2600,d=.7): n=int(d*SR);t=np.arange(n)/SR;return sum(np.sin(2*np.pi*f*k*t+k)/k**.7 for k in (1,1.51,2.27,3.13))*env(n,.002,.12)*.3+noise(n,3000,11000)*env(n,.002,.05)
def riser(d,lo=300,hi=2600,f=70): n=int(d*SR);t=np.linspace(0,1,n);return (np.sin(2*np.pi*np.cumsum(f*2**(t*1.6))/SR)*.6+noise(n,lo,hi)*.5)*t**2.2
def bell(f,d=1.2,dec=.35): n=int(d*SR);t=np.arange(n)/SR;return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*2.01*t)+.25*np.sin(2*np.pi*f*3.02*t))*env(n,.004,dec)
def swell(d,lo,hi,a,b): n=int(d*SR);t=np.linspace(0,1,n);return noise(n,lo,hi)*np.minimum(t/a,1)*np.minimum((1-t)/b,1)
def make(end):
    mix=np.zeros(int(end*SR))
    def put(x,at,g=1.):
        i=int(max(0,at)*SR);x=x[:max(0,len(mix)-i)];mix[i:i+len(x)]+=x*g
    return mix,put
def head(put):
    put(boom(1.0,70,30),.10,.8);put(riser(.75),.10,.30);put(whoosh(.5,300,5000),.62,.55);put(boom(.7),.85,.45);put(riser(1.2),.95,.20);put(whoosh(.5,300,6000),1.9,.6);put(boom(1.2),2.15,.75)
def burst(id,fin,fn,slam=(2.21,2.51)):
    mix,put=make(3.28+fin+.5);head(put)
    for s in slam: put(boom(.4,150,60),s+.05,.5)
    fn(lambda x,at,g=1.:put(x,3.28+at,g));mix=np.tanh(mix*1.05);mix/=np.abs(mix).max()/.9;mix[-8000:]*=np.linspace(1,0,8000);write(mix,R+f'sound/{id}.mp3',72)
def flare(p):
    for i,a in enumerate((0,.16,.30,.42,.52,.61,.69,.76,.82)): p(boom(.35,190-i*6,55),a,.75);p(whoosh(.22,500,4000,.35),a-.05,.5);p(noise(9000,900,7000)*env(9000,.002,.05),a,.3)
    p(riser(.3,400,5000,120),.86,.7);p(boom(1.4,120,26),1.14,1.1);p(swell(.9,300,3500,.1,.7),1.1,.55);p(swell(.7,1500,9000,.3,.6),1.36,.4)
def drop(p):
    p(swell(.7,300,3000,.9,.05),0,.6);[p(whoosh(.16,600,5000),i*.10,.25) for i in range(6)];p(boom(1.3,100,28),.62,1.0);p(swell(1.0,500,9000,.02,.9),.62,.85);p(swell(.8,90,900,.5,.4),.80,.7);p(swell(.9,700,5000,.2,.7),1.30,.5)
    for i in range(16): f=rng.uniform(500,1500);n=4000;t=np.arange(n)/SR;p(np.sin(2*np.pi*(f*t+f*3*t*t))*env(n,.003,.03),.7+rng.uniform(0,1.1),.12)
def sprout(p):
    p(swell(.34,40,300,.8,.1),0,.9);p(boom(1.4,85,24),.24,1.1);p(swell(.9,60,500,.05,.8),.24,.6)
    for i in range(9): n=int(.4*SR);t=np.arange(n)/SR;f=90+i*22;p(np.sign(np.sin(2*np.pi*np.cumsum(f*(1+t*1.4))/SR))*noise(n,150,1200)*env(n,.03,.12),.27+i*.055,.35);p(boom(.25,130,60),.27+i*.055,.3)
    p(bell(196,1.2),1.02,.16);p(bell(294,1.2),1.02,.12);p(swell(1.0,2200,9000,.35,.5),1.05,.55)
def mik(p):
    for i,a in enumerate((0,.11,.21,.30,.38,.45,.51,.56,.60)): p(shing(2100+i*190,.45),a,.5);p(whoosh(.18,1200,9000,.4),a-.05,.5)
    p(bell(1318,1.4,.5),.76,.12);p(shing(3300,1.0),1.18,.8);p(boom(1.2,110,28),1.26,.9);p(whoosh(.6,300,5000,.3),1.40,.5)
def uve(p):
    p(riser(.56,600,7000,140),0,.6);[p(bell(1000*2**(rng.integers(0,12)/12),.4,.08),i*.035,.08) for i in range(15)]
    for i,f in enumerate((262,330,392,494,587,784,988)): p(bell(f,1.6,.55),.70+i*.035,.20)
    p(boom(1.4,80,26),.70,.8);p(swell(1.2,2500,11000,.05,.9),.70,.3);[p(bell(1568*2**(k/12),.6,.12),1.40+i*.05,.10) for i,k in enumerate((0,4,7,11,14,16))]
def umb(p):
    for i,a in enumerate((0,.14,.28)): p(shing(2300+i*380),a,.55);p(whoosh(.24,900,9000,.4),a-.06,.6)
    p(boom(1.4,110,28),.92,1.0);n=int(SR);p(noise(n,2500,13000)*env(n,.002,.16),.92,.45)
    for i in range(26): m=int(.25*SR);p(np.sin(2*np.pi*rng.uniform(2800,7800)*np.arange(m)/SR)*env(m,.001,.05),.94+rng.uniform(0,.5)**1.4,.08)
# The fight at the start of Erix's scene (January 2): a roar, a hit, and a body turning into light. --erix makes only these.
def roar(d=1.5):
    n=int(d*SR);t=np.linspace(0,1,n);f=78+34*np.sin(np.pi*np.minimum(t*1.5,1))+5*np.sin(t*190);ph=2*np.pi*np.cumsum(f)/SR;v=sum(np.sin(ph*k+k)/k**.75 for k in range(1,15));return np.tanh(v*.9)*(.55+.45*noise(n,40,120))*np.minimum(t/.07,1)*np.minimum((1-t)/.45,1)*.8+.55*noise(n,300,2400)*np.minimum(t/.06,1)*np.minimum((1-t)/.5,1)
def erixs():
    for name,end,fn in (('roar',1.7,lambda p:p(roar(),.02,.9)),('struck',2.5,lambda p:(p(whoosh(.5,500,7000,.7),0,.7),p(shing(2500,.9),.42,.8),p(boom(1.0,150,38),.45,1.1),p(noise(14000,700,6000)*env(14000,.002,.09),.46,.5),p(roar(.7),.55,.45),p(boom(1.0,95,28),1.42,1.0),p(noise(22000,120,1500)*env(22000,.004,.2),1.42,.5))),('unmade',3.0,lambda p:(p(swell(2.4,900,9000,.6,.35),.1,.28),[p(bell(f,1.5,.5),.25+i*.16,.15) for i,f in enumerate((392,494,587,740,880,988,1175,1480))]))):
        mix,put=make(end);fn(put);mix=np.tanh(mix);mix/=np.abs(mix).max()/.85;mix[-6000:]*=np.linspace(1,0,6000);write(mix,R+f'sound/{name}.mp3',72)
if '--erix' in sys.argv: erixs();sys.exit()
erixs()
burst('flarepaw',1.95,flare);burst('droplet',1.95,drop);burst('sproutodon',2.0,sprout);burst('miko',1.95,mik);burst('uvee',2.05,uve,(2.55,2.85));burst('umbrelette',1.47,umb,(2.21,2.71))
# summit: wind that rises and falls, and a slow pad under it. Loops.
D=24;n=D*SR;t=np.arange(n)/SR;g=noise(n,120,900)*(.55+.45*np.sin(2*np.pi*t/8+1)*np.sin(2*np.pi*t/12))+.35*noise(n,900,3200)*(.5+.5*np.sin(2*np.pi*t/6))**2
pad=np.zeros(n)
for i,ch in enumerate(((110,164.8,220,277.2),(92.5,138.6,220,277.2),(73.4,146.8,220,293.7),(82.4,164.8,207.7,246.9))):
    w=np.clip(1-np.abs(((t-i*6-3+D/2)%D)-D/2)/4.2,0,1)**1.2
    for f in ch: 
        f=round(f*D)/D
        for d in (1/D,-1/D): pad+=w*np.sin(2*np.pi*(f+d)*t)*(1/(1+f/200))
s=g*.16+pad/np.abs(pad).max()*.30;write(s,R+'sound/summit.mp3',72)
def one(id,x): write(x/np.abs(x).max()*.8,R+f'sound/{id}.mp3',64)
m,p=make(3.0);p(bell(988,1.6,.5),0,.3);p(bell(1318,1.6,.5),.09,.25);p(riser(1.55,900,7000,220),.0,.35);p(bell(1568,1.4,.5),1.55,.5);p(bell(2093,1.4,.5),1.62,.4);p(boom(1.2,70,32),1.55,.6);p(swell(1.2,3000,11000,.05,.9),1.55,.25);one('soul',m)
m,p=make(1.2);p(whoosh(.7,250,2600,.35),0,1);p(swell(.5,900,5000,.3,.6),.25,.35);one('coat',m)
m,p=make(2.4);p(whoosh(.75,300,5000,.55),0,.9);p(bell(660,1.2),.5,.2);p(bell(990,1.2),.55,.2);p(boom(.8),.48,.6);p(riser(.6,500,6000,120),1.4,.6);p(boom(.4,140,50),2.0,.6);one('uvee-fly',m)
