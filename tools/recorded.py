"""Recorded instruments and effects for every reel (no synthesised tones). Import it from a reel's audio.py:

  from recorded import *
  R = Session(frames=TOTAL); put(R.mus, f, vp("A4", .3, .4)); put(R.sfx, f, fx("WHSH_WhooshSmall", 1), .4, name="lean"); R.write()

Get the recordings once with `bash tools/get_sounds.sh` (about 470 MB into sounds/, git-ignored).
  Instruments: VSCO 2 Community Edition, CC0 (no credit needed).
  Effects: Oculus Audio Pack 01, CC BY 4.0. Any reel that uses them needs this line in its caption or description:
    Sound effects: Oculus Audio Pack 01 by Oculus VR, LLC, CC BY 4.0 (edited)
Every instrument tunes itself: Inst measures the first notes and fixes the octave.
"""
import numpy as np, glob, os, re, subprocess, json
SR=48000; FPS=30
def _root():
    c=[os.environ.get('SOUNDS')]; p=os.path.abspath(os.getcwd())
    while True:
        c.append(os.path.join(p,'sounds')); q=os.path.dirname(p)
        if q==p: break
        p=q
    c.append(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','sounds'))
    for d in c:
        if d and os.path.isdir(os.path.join(d,'vsco')): return os.path.abspath(d)
    raise SystemExit('No sound library found. Run: bash tools/get_sounds.sh   (or set SOUNDS=/path/to/sounds)')
ROOT=_root(); V=ROOT+'/vsco/'; O=ROOT+'/fx/corpora/oculus-audio-pack/ogg/'
cache={}
def load(p):
    if p not in cache:
        r=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
        x=np.frombuffer(r,np.float32).reshape(-1,2).copy(); cache[p]=x
    return cache[p]
def trim(x,db=-32):
    e=np.abs(x).max(1); t=np.where(e>e.max()*10**(db/20))[0]; return x[max(0,(t[0] if len(t) else 0)-60):]
def env(x,a=.002,r=.03,d=None):
    if d: x=x[:int(d*SR)]
    x=x.copy(); n=len(x); a=min(int(a*SR),n//2); r=min(int(r*SR),n//2); x[:a]*=np.linspace(0,1,a)[:,None]; x[n-r:]*=(np.linspace(1,0,r)**1.5)[:,None]; return x
def rate(x,k):
    i=np.arange(0,len(x)-1,k); return np.stack([np.interp(i,np.arange(len(x)),x[:,c]) for c in (0,1)],1)
def pan(x,p): return x*np.array([min(1,1-p),min(1,1+p)])
NN={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def midi(s): m=re.match(r'([A-G])(#?)(-?\d)',s); return NN[m[1]]+(1 if m[2] else 0)+12*(int(m[3])+1)
def f0(x):
    y=x.mean(1); a=int(.12*SR); y=y[a:a+int(.35*SR)]; y=y-y.mean(); y=y*np.hanning(len(y)); c=np.fft.irfft(np.abs(np.fft.rfft(y,2**17))**2); lo,hi=int(SR/2100),int(SR/30); k=c[lo:hi]; m=k.max(); i=next(j for j in range(1,len(k)-1) if k[j]>.86*m and k[j]>=k[j-1] and k[j]>=k[j+1]); return SR/(lo+i)
class Inst:
    def __init__(s,pat,rx):
        s.z={}; off=[]
        for p in sorted(glob.glob(V+pat)):
            m=re.search(rx,os.path.basename(p))
            if m: s.z.setdefault(midi(m[1]),[]).append(p)
        for n in list(s.z)[:9]:
            h=f0(trim(load(s.z[n][0]))); off.append(round((69+12*np.log2(h/440)-n)/12)*12)
        s.off=int(np.median(off)); s.z={k+s.off:v for k,v in s.z.items()}; s.i=0
    def __call__(s,n,d=None,g=1,a=.002,r=.08):
        n=midi(n) if isinstance(n,str) else n; k=min(s.z,key=lambda q:abs(q-n)); ps=s.z[k]; s.i+=1; x=trim(load(ps[s.i%len(ps)])); x=x/np.abs(x).max(); return env(rate(x,2**((n-k)/12)),a,r,d)*g
class Lazy:
    """loads an instrument the first time it plays"""
    def __init__(s,*a): s.a=a; s.v=None
    def __call__(s,*a,**k):
        if s.v is None: s.v=Inst(*s.a)
        return s.v(*a,**k)
# violins pizz / short / long / tremolo, cellos pizz / short / long, bass pizz, harp, marimba
vp=Lazy('Strings/Violin Section/Pizz/*v2*',r'Pizz_([A-G]#?\d)'); vs=Lazy('Strings/Violin Section/Spic/*v2*',r'Spic_([A-G]#?\d)'); vl=Lazy('Strings/Violin Section/susVib/*v1*',r'susVib_([A-G]#?\d)'); vt=Lazy('Strings/Violin Section/Trem/*',r'Trem_([A-G]#?\d)')
cp=Lazy('Strings/Cello Section/pizzT/*v2*',r'pizzT_([A-G]#?\d)'); cs=Lazy('Strings/Cello Section/spic/*v2*',r'spic_([A-G]#?\d)'); cl=Lazy('Strings/Cello Section/susvib/*v1*',r'susvib_([A-G]#?\d)'); bp=Lazy('Strings/Solo Contrabass/Pizz/*v3*',r'Pizz_([A-G]#?\d)'); hp=Lazy('Strings/Harp/*',r'KSHarp_([A-G]#?\d)'); mr=Lazy('Percussion/Marimba/*',r'Outrigger_([A-G]#?\d)')
cues=[]
def put(b,f,x,g=1,p=0,name=None,sync=0):
    """add sound x to bus b at frame f: gain g, pan p (-1..1), cue name, sync = sample of its peak (whooshes land on the frame)"""
    i=int(f/FPS*SR)-sync
    if i<0: x=x[-i:]; i=0
    x=pan(x,p)*g; e=min(len(x),len(b)-i); b[i:i+e]+=x[:e]
    if name: cues.append((round(f,1),name))
raw=lambda p: (lambda x:x/np.abs(x).max())(trim(load(p)))
P=V+'VSCO 1 Percussion/drums/other/ethnic/'; T=V+'Percussion/Timpani/'; NB=V+'Miscellania Raw/Misc 2/NepaleseBells/'; TR=V+'VSCO 1 Percussion/varMetal/triangle/1/'
bell=lambda n:raw(NB+n+'_main.wav'); ding=lambda:env(raw(TR+'triangle1_hit_mp.wav'),.001,.4,1.6)
fx=lambda n,i=1:raw(O+f'{n}_OS_{i:02d}.ogg'); peak=lambda x:int(np.argmax(np.abs(x).max(1)))
def fx_all(pat): return sorted(glob.glob(O+pat+'*.ogg'))
def room(x,g):
    """small lane echo from four real-time taps, shared by effects and score"""
    y=x.copy()
    for d,k in ((.031,.20),(.053,.14),(.089,.10),(.137,.06)): n=int(d*SR); y[n:]+=x[:-n][:,::-1]*k*g
    return y
class Session:
    """three stereo buses: mus, sfx, amb. write() saves music.wav and sfx.wav for mix.py, and mix.wav for a clip without a voice"""
    def __init__(s,frames): s.N=int(frames/FPS*SR); s.mus,s.sfx,s.amb=(np.zeros((s.N+SR*3,2)) for _ in range(3))
    def write(s,fade=.22,sfx_level=.105):  # lower sfx_level when the effects are mostly short taps (footsteps), so they stay soft
        N=s.N; sfx=room(s.sfx,1); mus=room(s.mus,.9); rms=lambda x:np.sqrt((x[:N]**2).mean())+1e-9; mus*=.115/rms(mus); sfx*=sfx_level/rms(sfx)
        # effects lead: the score steps back up to 3 dB under loud hits
        e=np.abs(sfx).max(1); k=int(.03*SR); e=np.convolve(e,np.ones(k)/k,'same'); duck=1-.32*np.clip(e/.25,0,1); mus*=np.convolve(duck,np.ones(k)/k,'same')[:,None]
        mix=(mus+sfx+s.amb*.8)[:N]; n=int(fade*SR); mix[-n:]*=np.linspace(1,0,n)[:,None]**.7
        for name,x in (('mix',mix),('music',(mus+s.amb*.8)[:N]),('sfx',sfx[:N])): subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','pcm_f32le',f'{name}.wav'],input=x.astype(np.float32).tobytes(),check=True)
        json.dump(sorted(set(cues)),open('cues.json','w')); os.makedirs('work',exist_ok=True); json.dump([[n,round(f/FPS,3),round(f)] for f,n in sorted(set(cues))],open('work/sfx_cues.json','w')); print('wrote music.wav, sfx.wav, mix.wav,',len(set(cues)),'effect cues')
