import sys,os,time,subprocess,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin'); vocab=k.tokenizer.vocab
rows=[l.rstrip('\n').split('|') for l in open('names.txt')]
bad={c for _,_,p in rows for c in p if c not in vocab}; print('unknown symbols',bad)
voice=sys.argv[1]; only=sys.argv[2:]; out=f'out/{voice}'; os.makedirs(out,exist_ok=True)
for key,_,p in rows:
    if only and key not in only: continue
    a,sr=k.create(p+'.',voice=voice,speed=.88,is_phonemes=True,trim=False)
    e=np.convolve(np.abs(a),np.ones(240)/240,'same'); on=np.where(e>.012*max(1,e.max()/.3)*.6)[0]
    a=a[max(0,on[0]-int(.03*sr)):on[-1]+int(.10*sr)]; n=int(.012*sr); a[:n]*=np.linspace(0,1,n); m=int(.06*sr); a[-m:]*=np.linspace(1,0,m)
    rms=np.sqrt(np.mean(a[np.abs(a)>.02]**2)); a=a*min(.16/rms,.95/np.abs(a).max()); sf.write(f'{out}/{key}.wav',a,sr); 
    if only: print(key,round(len(a)/sr,2))
