import re,os,shutil,difflib,numpy as np,soundfile as sf
from faster_whisper import WhisperModel
from kokoro_onnx import Kokoro
exec(open('make.py').read().split("voice=sys.argv")[0].split("k=Kokoro")[0]); k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin'); m=WhisperModel('small.en',compute_type='int8')
exec('def load'+open('hear.py').read().split('def load')[1].split('m=Whisper')[0].replace("a,sr=sf.read(f,dtype='float32');","a,sr=f,24000; a=a.astype('float32');"))
rows={l.split('|')[0]:l.rstrip('\n').split('|') for l in open('names.txt')}
NAME={'voltkit':'sparkit','umbrelette':'umbrelet','vivix-dark':'dark vivix','vivix-light':'light vivix','vivix-flora':'flora vivix','hell-sovereign':'hell sovereign'}
n=lambda s:re.sub('[^a-z]','',s.lower().replace('ph','f').replace('ck','k').replace('c','k').replace('y','i').replace('oo','u'))
def score(key,t):
    a,b=n(NAME.get(key,key)),n(rows[key][1]); return max(difflib.SequenceMatcher(None,x,n(t)).ratio() for x in (a,b))
def hear(a): s,_=m.transcribe(load(a),beam_size=3,without_timestamps=True); return ' '.join(x.text.strip() for x in s)
def clean(a,sr=24000):
    e=np.convolve(np.abs(a),np.ones(360)/360,'same'); on=np.where(e>.045*e.max())[0]; a=a[max(0,on[0]-int(.018*sr)):on[-1]+int(.11*sr)].copy(); q=int(.01*sr); a[:q]*=np.linspace(0,1,q); w=int(.07*sr); a[-w:]*=np.linspace(1,0,w)
    r=np.sqrt(np.mean(a[np.abs(a)>.02]**2)); return a*min(.16/r,.95/np.abs(a).max())
import sys
heard=dict((l.split(' ')[0],l.rstrip('\n').split(' => ')[1]) for l in open('heard.txt')); todo=[x for x in rows if x in heard and score(x,heard[x])<.86] if len(sys.argv)<2 else sys.argv[1:]
print(len(todo),'to redo',flush=True); os.makedirs('out/final',exist_ok=True)
for key in todo:
    best=(score(key,heard[key]),heard[key],None)
    for sp,end in ((.95,'.'),(.88,'!'),(.80,'.'),(1.0,'!'),(.9,'')):
        try: a,_=k.create(rows[key][2]+end,voice='af_heart',speed=sp,is_phonemes=True,trim=False)
        except Exception as e: continue
        a=clean(a); t=hear(a); s=score(key,t)
        if s>best[0]+.02: best=(s,t,a)
        if s>.93: break
    if best[2] is not None: sf.write(f'out/final/{key}.wav',best[2],24000)
    print(key,rows[key][1],'|',heard[key],'=>',best[1],round(best[0],2),'' if best[2] is not None else '(kept)',flush=True)
