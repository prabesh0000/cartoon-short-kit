"""Sound for "Where am I going": every place has its own air, its own floor under his boots and its own instruments, but the tune never stops.
Four footsteps a place, one step every 10 frames. For a reel: rewrite the cue table, then `python3 mix.py voice.mp3 music.wav sfx.wav`.
Without a voice: `cp mix.wav mix_raw.wav && bash finish.sh "Title"`."""
from recorded import *
TOTAL=299; N=40; STEP=10; STOP=226; R=Session(TOTAL); mus,sfx,amb=R.mus,R.sfx,R.amb
drum=lambda k='f':env(raw(P+f'congo/open/ethnicHighOpen_hit_{k}_1.wav'),.001,.08,.25)
timp=lambda n:env(raw(glob.glob(T+n)[0]),.001,.4,.9)
# --- the tune: two bars, D minor strut. bass on every step, melody in between
BASS=['D2','A2','F2','A2']; MEL=[['A4','D5','F5','D5'],['G#5','A5','F5','D5']]
def tune(i,bass,lead,gb=.8,gl=.4,ps=.2,off=5.2):
    for k in range(4):
        f=i*N+k*STEP
        if f>=STOP: return
        put(mus,f,bass(BASS[k]),gb); m=MEL[i%2][k]; put(mus,f+off,lead(m),gl,ps*(1 if k%2 else -1))
tune(0,lambda n:hp(midi(n)+12,.8,.5),lambda n:mr(midi(n),.35,.5),.7,.5)                                                    # bedroom: music box
tune(1,lambda n:bp(n,.34,.9),lambda n:vp(n,.3,.6),.9,.6)                                                                   # road: full strut
for k in range(4): put(mus,N+k*STEP,cp(midi(BASS[k])+12,.25,.4),1,-.2); put(mus,N+k*STEP+5.2,drum(),.22,.3); put(mus,N+k*STEP+7.8,drum(),.12,-.3)
for k in range(4): put(mus,2*N+k*STEP,bp('D2' if k%2==0 else 'C#2',.5,.9),.9)                                              # office: two notes, going nowhere
for k in (1,3): put(mus,2*N+k*STEP+5,cp('G#2',.3,.4),.8,.2)
tune(3,lambda n:cp(midi(n)+12,.3,.6),lambda n:hp(midi(n),.7,.6),.8,.7)                                                     # tea shop: warm, harp and hand drums
for k in range(8): put(mus,3*N+k*5,drum(),.20 if k%2==0 else .12,.35*(-1)**k)
for n,g in (('D5',.26),('A4',.24),('F4',.22)): put(mus,4*N,vt(n,1.33,g,.02,.05),1,.15)                                     # rain: tremble, low drum
for k in range(4): put(mus,4*N+k*STEP,bp(['D2','D2','C2','A#2'][k],.34,.9),.8); put(mus,4*N+k*STEP,cs(['D3','D3','C3','A#2'][k],.16,.4),.7,-.2)
put(mus,4*N,timp('Timpani1_Hit_v3*'),.42)
for n,g,p in (('D3',.42,-.2),('A3',.40,.1)): put(mus,5*N,cl(n,2.0,g,.10,.5),1,p)                                           # village: the strings open up
for n,g,p in (('F#4',.34,.2),('A4',.32,-.1),('D5',.30,.25)): put(mus,5*N+5,vl(n,1.85,g,.16,.5),1,p)
for i,n in enumerate(['D4','F#4','A4','D5','F#5','A5']): put(mus,5*N+2+i*3.5,hp(n,1.2,.34),1,-.3+.12*i)
put(mus,STOP,raw(sorted(glob.glob(NB+'*_main.wav'))[0]),.16,.3)
put(mus,STOP+32,bp('D2',.7,.9),.8); put(mus,STOP+32,timp('Timpani1_Hit_v3*'),.30)                                          # the look
for i,n in enumerate(('F#4','F4')): put(mus,STOP+47+i*6,cp(n,.4,.44),1,-.1); put(mus,STOP+47+i*6,mr(n,.4,.24),1,.2)          # the shrug
put(mus,STOP+63,vp('A4',.4,.36),1,.1); put(mus,STOP+63,cp('D3',.4,.42))
# --- footsteps change with the floor
FLOOR=['ShoeWood','ShoeConcrete','ShoeConcrete','ShoeDirt','ShoeConcrete','ShoeDirt']; GAIN=[.42,.50,.62,.60,.46,.55]
for f in range(0,STOP+1,STEP):
    i=min(5,f//N); w=fx_all(f'FEETHmn_{FLOOR[i]}Walk'); put(sfx,f,env(raw(w[(f//STEP)%len(w)]),.005,.06),GAIN[i],-.1+.2*((f//STEP)%2),'step')
    if i==4: put(sfx,f,env(rate(fx('SWSH_Swoosh',2),1.5),.004,.06,.16),.10,0); put(sfx,f,env(raw(fx_all('WATRLap_WaterLapping')[0]),.004,.1,.22),.20,0,'puddle')
# --- one small sound that belongs to each place
def cloth(f,i,g): put(sfx,f,env(fx('CLOTHMvmt_ClothingMovement',i),.01,.1,.4),g,0,'cloth')
put(sfx,N+14,env(raw(fx_all('VEHCar_CarEngineSlow')[0]),.15,.4,1.0),.16,.6,'car passes')
put(sfx,2*N+4,env(fx('UIAlert_Notification',1),.002,.2,.6),.14,.2,'token'); put(sfx,2*N+17,env(fx('PAPRHndl_BookPageTurns'),.01,.1,.5),.22,-.3,'papers')
put(sfx,3*N+9,env(fx('FOODTware_SpoonDrop'),.001,.1,.35),.10,.4,'spoon')
cloth(4*N+8,2,.30); cloth(STOP+2,1,.26); wm=fx('WHSH_WhooshSmall',1); put(sfx,STOP+34,env(wm,.01,.05),.40,0,'snap to camera',peak(wm)); cloth(STOP+47,3,.32)
# --- the air of each place, cut on the same footstep as the picture
def air(pat,a,b,g,skip=5,p=0):
    x=load(fx_all(pat)[0]); n=int((b-a)/FPS*SR); y=x[SR*skip:SR*skip+n+int(.05*SR)]
    if len(y)<n: y=np.tile(x,(1+(n*2)//len(x),1))[:n+int(.05*SR)]
    y=env(y,.03,.06)/np.sqrt((y**2).mean())*g; i=int(a/FPS*SR); e=min(len(y),len(amb)-i); amb[i:i+e]+=pan(y,p)[:e]
air('AMBHome_RoomTone',0,N,.010); air('AMBUrbn_CityEuroDaytime',N,2*N,.050); air('MACHFan_Fan_LOOP',2*N,3*N,.022); air('AMBInd_RoomToneMachineRoom',2*N,3*N,.014)
air('CRWDConv_Restaurant',3*N,4*N,.034); air('WATRBubl_WaterBubbles',3*N,4*N,.012,1,.4); air('RAIN_CityRain',4*N,5*N,.070); air('WINDVege_LightWindTreesBirds',5*N,TOTAL+20,.040,6); air('AMBForst_ForestBirds',5*N,TOTAL+20,.016,0,.3)
R.write(sfx_level=.046)
