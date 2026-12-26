#!/usr/bin/env python3
"""Mouth movement from the voice -> work/mouth.json (used by say() in engine/manche_moves.js).

  python3 mouth.py voice.mp3 [work/words.json] [--out work/mouth.json]

Loudness opens the mouth. The letters of each word (Devanagari or English) shape it: आ wide open, ई/ए stretched, उ/ओ round, प फ ब भ म lips closed.
Without word timings the tone of the voice picks round or wide. 30 values a second, one frame early so the lips lead the sound."""
import sys, os, json, subprocess, unicodedata
import numpy as np
FPS=30; SR=16000
a=[x for x in sys.argv[1:] if not x.startswith('--')]; out='work/mouth.json'
if '--out' in sys.argv: out=sys.argv[sys.argv.index('--out')+1]; a=[x for x in a if x!=out]
if not a: sys.exit(__doc__)
voice=a[0]; wf=a[1] if len(a)>1 else ('work/words.json' if os.path.exists('work/words.json') else None)
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',voice,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
N=int(np.ceil(len(x)/SR*FPS)); hop=SR/FPS; win=int(.045*SR); y=np.pad(x,(win,win)); rms=np.zeros(N); cen=np.zeros(N); han=np.hanning(1024); fq=np.fft.rfftfreq(1024,1/SR)
for i in range(N):
    c=int((i+1.0)*hop)+win; s=y[max(0,c-win//2):c+win//2]; rms[i]=np.sqrt((s**2).mean()) if len(s) else 0
    s=y[max(0,c-512):c+512]; s=np.pad(s,(0,1024-len(s))); m=np.abs(np.fft.rfft(s*han)); b=(fq>250)&(fq<3500); cen[i]=(m[b]*fq[b]).sum()/(m[b].sum()+1e-9)
loud=np.percentile(rms[rms>rms.max()*.05],90) if rms.max()>0 else 1; env=np.clip((rms/loud-.06)/.94,0,1)**.65
on=env>.12; med=np.median(cen[on]) if on.any() else 1000; tone=np.clip((cen-med)/600,-1,1)*.6
O=env.copy(); W=tone.copy(); C=np.zeros(N)
# vowels: how far open (0..1) and round (-1) to wide (+1)
V={'अ':(.6,.1),'आ':(1,.15),'ा':(1,.15),'इ':(.4,.8),'ई':(.42,1),'ि':(.4,.8),'ी':(.42,1),'उ':(.4,-.9),'ऊ':(.4,-1),'ु':(.4,-.9),'ू':(.4,-1),'ए':(.6,.7),'े':(.6,.7),'ऐ':(.75,.5),'ै':(.75,.5),'ओ':(.65,-.8),'ो':(.65,-.8),'औ':(.75,-.6),'ौ':(.75,-.6),'ऋ':(.4,.4),'ृ':(.4,.4)}
E={'a':(1,.2),'e':(.6,.7),'i':(.42,.9),'o':(.7,-.8),'u':(.45,-.9),'y':(.4,.8)}
LIPS=set('पफबभमpbm'); TEETH=set('वfv')
def units(w):
    """[lips closed at the start, open, wide] for each syllable"""
    u=[]; w=unicodedata.normalize('NFC',w.lower()); i=0
    while i<len(w):
        ch=w[i]
        if ch in V: u.append([0,*V[ch]]); i+=1; continue
        if ch in E:
            j=i
            while j+1<len(w) and w[j+1] in E: j+=1
            if not (ch=='e' and i==len(w)-1 and len(u)): u.append([0,*E[ch if j==i else w[i]]])
            i=j+1; continue
        lip=1 if ch in LIPS else .45 if ch in TEETH else 0
        if '\u0915'<=ch<='\u0939':                       # Devanagari consonant: vowel sign, or its own short a
            n=w[i+1] if i+1<len(w) else ''
            if n=='\u094d': u.append([lip,.18,0]); i+=2; continue
            if n in V: u.append([lip,*V[n]]); i+=2; continue
            u.append([lip,.55,.05] if not (i==len(w)-1 and len(u)) else [lip,.2,0]); i+=1; continue
        if ch.isalpha():                                 # English consonant leans on the next vowel
            n=next((k for k in w[i+1:i+3] if k in E),None)
            if n: j=w.index(n,i+1); u.append([lip,*E[n]]); i=j+1; continue
            u.append([lip,.2,0])
        i+=1
    return u or [[0,.5,0]]
if wf:
    ws=json.load(open(wf)); ws=[(q['w'],q['s'],q['e']) if isinstance(q,dict) else (q[2],q[0],q[1]) for q in ws]
    for w,s,e in ws:
        U=units(w); d=max(.05,e-s)/len(U)
        for k,(lip,o,wd) in enumerate(U):
            t0=s+k*d
            for i in range(max(0,int(t0*FPS)-1),min(N,int(np.ceil((t0+d)*FPS)))):
                p=((i+1)/FPS-t0)/d
                if p<0 or p>=1: continue
                O[i]=env[i]*(.30+.70*o)*min(1,.45+1.4*np.sin(np.pi*min(1,p*1.05))); W[i]=wd*.85+tone[i]*.15
                if p<max(.34,1.2/(d*FPS)) and lip: C[i]=max(C[i],lip)
k=np.array([.2,.6,.2]); sm=lambda v:np.convolve(np.pad(v,1,'edge'),k,'valid'); O,W=sm(O),sm(sm(W)); C=np.maximum(C,sm(C)*.9); O[env<.05]=0
os.makedirs(os.path.dirname(out) or '.',exist_ok=True); json.dump({'fps':FPS,'o':[round(float(v),3) for v in O],'w':[round(float(v),3) for v in W],'c':[round(float(v),3) for v in C]},open(out,'w'))
print(f'{out}: {N} frames, mouth open in {(O>.15).mean()*100:.0f} %, lips closed {int((C>.5).sum())} frames, words {"from "+wf if wf else "none (tone of the voice only)"}')
