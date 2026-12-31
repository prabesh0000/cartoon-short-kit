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
def warm(x,fc=6500):
    """takes the sharp edge off: gentle low-pass, 12 dB an octave above fc"""
    n=len(x); F=np.fft.rfft(x,n+SR//10,axis=0); f=np.fft.rfftfreq(n+SR//10,1/SR); return np.fft.irfft(F/np.sqrt(1+(f/fc)**4)[:,None],axis=0)[:n]
def _ir(kind):
    """how a place answers a short sound: a few early echoes, then a soft tail (length in seconds, share of the direct sound)"""
    rt,wet,taps={'out':(.16,.05,((.043,.10),(.071,.06))),'street':(.42,.09,((.031,.18),(.053,.12),(.089,.09),(.137,.06))),'room':(.30,.16,((.007,.30),(.013,.24),(.021,.17),(.032,.12))),'hall':(.75,.20,((.011,.26),(.019,.22),(.033,.17),(.052,.13),(.078,.09)))}[kind]
    n=int(rt*1.3*SR); r=np.random.default_rng(7); t=np.arange(n)/SR; y=r.standard_normal((n,2))*np.exp(-6.9*t/rt)[:,None]*np.minimum(1,t/.018)[:,None]; y=warm(y,2600); y*=wet/np.sqrt((y**2).sum(0).mean())
    for i,(d,k) in enumerate(taps): y[int(d*SR),i%2]+=k; y[int(d*SR*1.13),1-i%2]+=k*.8
    y[0]+=1; return y
def _conv(x,h): n=len(x)+len(h); N=1<<int(np.ceil(np.log2(n))); return np.fft.irfft(np.fft.rfft(x,N,axis=0)*np.fft.rfft(h,N,axis=0),axis=0)[:len(x)]
# which ground is under his feet and how the place sounds, per set
GROUND={'trial':'Dirt','village':'Dirt','home':'Dirt','bridge':'Wood','livingroom':'Wood','bedroom':'Wood','stairs':'Wood','classroom':'Wood'}
SPACE={'road':'street','lane':'street','jam':'street','square':'street','chowk':'street','trial':'out','village':'out','home':'out','bridge':'out','rooftop':'out','rooftop_peak':'out','cityair':'out','office':'hall','hospital':'hall','airport':'hall','station':'hall','wedding':'hall','interrogation':'hall','livingroom':'room','bedroom':'room','classroom':'room','shop':'room','teashop':'room','bus':'room','stairs':'room'}
def steps(R,path=None,g=1.0,skip=()):
    """footsteps, landings and cloth from work/steps.json (node steps.mjs), on the right ground, quiet. skip = frames to leave out: [(from, to)]. Several shots in a row differ a little, never the same file twice"""
    hook=os.environ.get('HOOK','a'); path=path or ('work/steps.json' if hook=='a' else f'work/steps_{hook}.json'); n=0
    for i,q in enumerate(json.load(open(path))):
        if any(a<=q['f']<=b for a,b in skip): continue
        gr=GROUND.get(q['set'],'Concrete')
        if q['kind']=='cloth': fs=fx_all('CLOTHMvmt_ClothingMovement'); x=env(raw(fs[i%len(fs)]),.02,.12,.45); k=.10
        elif q['kind']=='land': fs=fx_all(f'FEETHmn_Shoe{gr}Land'); x=env(raw(fs[i%len(fs)]),.003,.12,.40); k=.34
        else: fs=fx_all(f'FEETHmn_Shoe{gr}{"Run" if q["k"]>.9 else "Walk"}'); x=env(raw(fs[i%len(fs)]),.004,.08,.28); k=.26
        put(R.sfx,q['f'],rate(x,.94+.12*((i*7)%5)/4),g*k*(.45+.55*q['k']),q['x']*.5,q['kind']); n+=1
    return n
class Session:
    """three stereo buses: mus, sfx, amb. write() saves music.wav and sfx.wav for mix.py, and mix.wav for a clip without a voice. loop=True: for a clip that repeats, every tail rings on over the join into the beginning, no fade. space(from, to, "office") puts the effects of those frames into that place (SPACE: street, out, room, hall)"""
    def __init__(s,frames,loop=False): s.N=int(round(frames/FPS*SR)); s.loop=loop; s.mus,s.sfx,s.amb=(np.zeros((s.N+SR*3,2)) for _ in range(3)); s.sp=[]
    def space(s,a,b,name): s.sp.append((a,b,SPACE.get(name,name)))
    def _placed(s):
        """every effect sounds like the place it happens in; a tail may ring over the cut"""
        if not s.sp: return room(s.sfx,1)
        o=np.zeros_like(s.sfx); done=np.zeros(len(o))
        for a,b,k in s.sp: i,j=int(a/FPS*SR),min(len(o),int(b/FPS*SR)); w=np.zeros(len(o)); w[i:j]=1; done[i:j]=1; e=min(len(o),j+SR); o[i:e]+=_conv((s.sfx*w[:,None])[i:e],_ir(k))
        return o+s.sfx*(1-done)[:,None]
    def write(s,fade=.22,sfx_level=.105):  # lower sfx_level when the effects are mostly short taps (footsteps), so they stay soft
        N=s.N; sfx=s._placed(); sfx=warm(sfx,s.soft) if getattr(s,"soft",0) else sfx; mus=room(s.mus,.9); amb=s.amb.copy()
        if s.loop:  # what rings past the end is laid over the start, as if the clip had just played
            def fold(x): y=np.zeros((N,2)); [np.add(y[:len(p)],p,out=y[:len(p)]) for p in (x[i:i+N] for i in range(0,len(x),N))]; return y
            sfx,mus,amb=fold(sfx),fold(mus),fold(amb); fade=0
        smooth=lambda e,k:np.convolve(np.pad(e,k,mode='wrap' if s.loop else 'constant'),np.ones(k)/k,'same')[k:-k]
        rms=lambda x:np.sqrt((x[:N]**2).mean())+1e-9; mus*=.115/rms(mus); sfx*=sfx_level/rms(sfx)
        # effects lead: the score steps back up to 3 dB under loud hits
        e=np.abs(sfx).max(1); k=int(.03*SR); e=smooth(e,k); duck=1-.32*np.clip(e/.25,0,1); mus*=smooth(duck,k)[:,None]
        mix=(mus+sfx+amb*.8)[:N]; n=int(fade*SR)
        if n: mix[-n:]*=np.linspace(1,0,n)[:,None]**.7
        for name,x in (('mix',mix),('music',(mus+amb*.8)[:N]),('sfx',sfx[:N])): subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','pcm_f32le',f'{name}.wav'],input=x.astype(np.float32).tobytes(),check=True)
        json.dump(sorted(set(cues)),open('cues.json','w')); os.makedirs('work',exist_ok=True); json.dump([[n,round(f/FPS,3),round(f)] for f,n in sorted(set(cues))],open('work/sfx_cues.json','w')); print('wrote music.wav, sfx.wav, mix.wav,',len(set(cues)),'effect cues')
