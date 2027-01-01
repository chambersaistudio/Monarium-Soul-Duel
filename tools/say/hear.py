import glob,os,sys,numpy as np,soundfile as sf
from faster_whisper import WhisperModel
def load(f):
    a,sr=sf.read(f,dtype='float32'); a=np.concatenate([np.zeros(sr//3,'float32'),a,np.zeros(sr//2,'float32')]); n=int(len(a)*16000/sr); return np.interp(np.arange(n)*sr/16000,np.arange(len(a)),a).astype('float32')
m=WhisperModel('small.en',compute_type='int8'); d=sys.argv[1]; only=sys.argv[2:]
for l in open('names.txt'):
    k,r,p=l.rstrip('\n').split('|')
    if only and k not in only: continue
    s,_=m.transcribe(load(f'{d}/{k}.wav'),beam_size=3,without_timestamps=True,initial_prompt=None); print(k,r,'=>',' '.join(x.text.strip() for x in s),flush=True)
