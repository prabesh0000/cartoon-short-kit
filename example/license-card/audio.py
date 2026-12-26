"""Sound for the licence reel. A ticking pulse that gets slower and lower every year, one "ding" each time somebody says आउँदैछ,
a mock-heavenly swell when the card arrives that dies when it feels like paper, and an ending that runs back into the first frame.
All recorded except the traffic whistle. Then: python3 mix.py voice.mp3 music.wav sfx.wav && bash finish.sh "Title" """
from recorded import *
TOTAL=1197; R=Session(TOTAL); mus,sfx,amb=R.mus,R.sfx,R.amb
drum=lambda k='f':env(raw(P+f'congo/open/ethnicHighOpen_hit_{k}_1.wav'),.001,.08,.25)
timp=lambda n='Timpani1_Hit_v3*',d=.9:env(raw(glob.glob(T+n)[0]),.001,.4,d)
tick=raw(fx_all('CLOCKTick_ClockCreepy_OS')[0]); tk=env(tick[:int(.12*SR)],.001,.05)
soft=lambda x,k=3.0:np.tanh(x*k)/np.tanh(k)   # rounds off one hard peak, so a single thud cannot push every other effect down
def notes(b,f0,step,seq,inst,g,p=0,d=.3,r=.5):
    for i,n in enumerate(seq):
        if n: put(b,f0+i*step,inst(n,d,g,.002,r) if inst is not hp else hp(n,1.0,g),1,p)
def chord(f,ns,inst,d,g,a=.1,r=.4,p=0):
    for i,n in enumerate(ns): put(mus,f,inst(n,d,g,a,r),1,p+.18*(i-len(ns)/2+.5))
# ---------- 1 hook: sneaking, one tick a beat, climbing to the stamp (beat = 15 frames; the ending uses the same grid, so it loops)
def sneak(f0,beats,bass,mel,g=1):
    for i in range(beats):
        put(mus,f0+i*15,bp(bass[i%len(bass)],.32,.85*g)); put(mus,f0+i*15,tk,.30*g,.2); put(mus,f0+i*15+7.5,tk,.18*g,-.2)
        for j,n in enumerate(mel[i%len(mel)]):
            if n: put(mus,f0+i*15+7.5*j,vp(n,.22,.50*g),1,-.15 if j else .15)
sneak(0,4,['D2','A2','D2','F2'],[['D4','F4'],['A4','G#4'],['D4','F4'],['A4','A#4']])
for i,n in enumerate(['B4','C5','C#5','D5']): put(mus,60+i*3.6,vs(n,.12,.45),1,.1)
put(mus,60,vt('D5',.48,.30,.2,.02)); 
put(sfx,72,env(fx('WHSH_WhooshMedium',1),.02,.05),.42,0,'stamp falls',peak(fx('WHSH_WhooshMedium',1)))
put(sfx,75,soft(env(fx('WOODImpt_LargeWoodDrop',1),.002,.25,.8)),.46,0,'stamp'); put(mus,75,timp(),.9); put(mus,75,bp('D2',.7,.9)); put(sfx,75,env(fx('GORESqsh_BloodSquishSlimy',2),.002,.15,.35),.20,-.3,'snail squash')
put(sfx,79,env(fx('TOONBoing_BounceCartoony',1),.002,.15,.7),.26,.2,'eyes pop'); put(mus,80,vt('A5',.75,.14,.02,.25),1,.2)
put(mus,106,cp('F3',.35,.62)); put(mus,113,cp('C#3',.5,.62))
# ---------- 2 passed: the only happy bar in the reel, then the office
for i in range(4):
    put(mus,124+i*8,bp(['D2','F#2','A2','D3'][i],.26,.8)); put(mus,124+i*8,drum(),.24,.2); put(mus,124+i*8+4,drum(),.13,-.2); put(mus,124+i*8+4,vp(['F#4','A4','D5','F#5'][i],.2,.5),1,.15)
e=env(raw(fx_all('VEHCar_CarEngineHigh')[0]),.10,.25,1.2); put(sfx,122,rate(e,1.35),.17,-.3,'bike rides in')
for i,n in enumerate(['D4','F#4','A4','D5','F#5','A5','D6']): put(mus,155+i*2,hp(n,1.0,.36),1,-.3+.1*i)
chord(158,['D4','F#4','A4'],vl,.9,.26,.05,.3); put(mus,158,timp(d=.6),.4); put(sfx,176,env(fx('CLOTHMvmt_ClothingMovement',1),.01,.1),.18,0,'lands')
for f,n in ((190,'D2'),(205,'C#2'),(220,'D2'),(235,'C#2'),(250,'D2'),(265,'A#1')): put(mus,f,bp(n,.5,.8))
for f in (197.5,212.5,242.5,257.5): put(mus,f,cp('G#2',.25,.34),1,.25)
put(sfx,248,env(fx('PAPRHndl_BookPageTurns'),.01,.1,.55),.42,0,'receipt slides out'); put(sfx,270,env(fx('WHSH_WhooshSmall',1),.01,.05),.26,0,'push in',peak(fx('WHSH_WhooshSmall',1)))
# ---------- the ding: same sound each time, one step lower every year
def aayo(f,k,g=.50): put(sfx,f,rate(ding(),k),g,.15,'ding'); put(mus,f,hp({1:'A5',.94:'G#5',.88:'G5',.78:'F5'}[k],1.0,.30),1,.2)
for f,k in ((284,1),(328,1),(372,.94),(506,.78),(1153,1)): aayo(f,k)
# ---------- 3 three years: one tune, each year slower, lower and emptier
def year(f0,step,tr,g,n,inst): 
    for i,q in enumerate(['D4','F4','A4','F4','G4','E4','C#4','D4'][:n]):
        put(mus,f0+i*step,inst(midi(q)+tr,.3,.52*g),1,.12*(-1)**i); put(mus,f0+i*step,tk,.32*g,.25)
        if i%2==0: put(mus,f0+i*step,bp(midi(['D2','G2','A2','D2'][(i//2)%4])+max(tr,-3),.35,.8*g))
year(300,5.5,0,1,8,lambda n,d,g:vp(n,d,g)); year(346,8,-3,.95,6,lambda n,d,g:cp(n,d,g)); year(398,11.5,-8,.9,3,lambda n,d,g:cp(n,d,g))
for f,g in ((344,.24),(396,.15)): put(sfx,f,env(fx('PAPRRip_PaperTear'),.004,.08,.35),g,.1,'calendar page')
put(sfx,418,env(fx('WOODFric_CreaksCreepy',1),.02,.2,.8),.16,-.4,'rust creaks'); put(sfx,431,env(fx('METLFric_ScratchCreepy',1),.004,.1,.25),.07,-.3,'mirror lets go'); put(sfx,443,soft(env(fx('METLImpt_CanDrop'),.002,.2,.7),2),.34,-.3,'mirror lands')
for i,n in enumerate(['A5','G#5','F5','E5','D5','C#5','A4','F4','D4']): put(mus,454+i*2.0,mr(n,.3,.42),1,.3-.07*i)
put(sfx,454,env(fx('VEGELeaf_MovementThroughBushes',1),.01,.15,.6),.55,0,'hair falls'); put(mus,473,timp('Timpani1_Hit_v1*',.6),.22)
put(mus,480,cl('D3',1.5,.34,.15,.4)); put(mus,490,cl('A2',1.1,.26,.2,.4),1,-.2); put(sfx,482,env(fx('GORESqsh_BloodSquishSlimy',1),.02,.15,.4),.09,-.5,'snail passes')
# ---------- 4 traffic: whistle (synth: two close tones and a pea), a marching bass, letters on wings, the look
t=np.arange(int(.42*SR))/SR; w=np.sin(2*np.pi*(2350*t+18*np.sin(2*np.pi*31*t)/31*2))+.7*np.sin(2*np.pi*2790*t); w*=(.65+.35*np.sin(2*np.pi*31*t))*np.minimum(1,t/.015)*np.minimum(1,(.42-t)/.06); put(sfx,540,np.stack([w,w],1)*.5,.13,-.2,'whistle')
for i,f in enumerate(range(526,584,12)): put(mus,f,bp(['D2','D2','F2','E2','D2'][i%5],.3,.85)); put(mus,f,drum(),.26,.2); put(mus,f+6,drum(),.14,-.2)
put(mus,549,cs('D3',.18,.6)); put(mus,549,vs('D4',.14,.5),1,.2); 
for f in (524,532,541): put(sfx,f,env(raw(fx_all('FEETHmn_ShoeConcreteWalk')[f%5]),.004,.06),.24,-.4,'policeman walks in')
put(sfx,560,env(fx('PAPRHndl_BookPageTurns'),.01,.08,.35),.36,.2,'receipt out')
chord(588,['D4','F4','G#4'],vt,.35,.16,.1,.2)
for i,n in enumerate(['D5','E5','F#5','G#5','A#5','C6','D6','E6']): put(mus,594+i*3.4,hp(n,.8,.20),1,-.3+.09*i)
fl=env(raw(fx_all('CLOTHFlp_FlagFlapping')[0])[:int(1.2*SR)],.05,.4); put(sfx,592,rate(fl,1.9),.34,0,'letters take off'); put(sfx,597,rate(fx('VEGELeaf_MovementThroughBushes',2)[:int(.8*SR)],1.6),.28,.2,'wings')
for f,n in ((632,'D2'),(647,'F2'),(662,'E2')): put(mus,f,bp(n,.35,.8)); put(mus,f+7.5,cp('G#3',.2,.32),1,.25)
put(sfx,649,env(fx('WHSH_WhooshSmall',2),.01,.05),.20,0,'push in',peak(fx('WHSH_WhooshSmall',2)))
put(mus,698.5,drum(),.42,-.1); put(mus,701,drum(),.36,.1)
# ---------- 5 the card comes down from heaven
put(sfx,712,env(fx('UIMisc_BelltreeUp'),.02,.5,1.9),.20,.2,'heaven opens')
for i,n in enumerate(['D4','F#4','A4','D5','F#5','A5','D6','F#6']): put(mus,712+i*5,hp(n,1.6,.34),1,-.35+.1*i)
chord(714,['D3','A3','D4','F#4'],vl if False else cl,1.7,.30,.7,.5); chord(722,['F#4','A4','D5'],vl,1.5,.30,.7,.5)
put(mus,753,timp(d=1.4),.75); chord(753,['D3','A3'],cl,3.0,.46,.05,.6); chord(753,['F#4','A4','D5','F#5'],vl,3.0,.40,.05,.6)
for i,n in enumerate(['D5','F#5','A5','D6']): put(mus,753+i*2.5,hp(n,1.6,.36),1,.1*i)
put(sfx,753,env(fx('UIMisc_BelltreeDown'),.004,.4,1.3),.14,-.2,'young again')
chord(790,['G3','D4'],cl,1.7,.34,.3,.3); chord(790,['B4','D5','G5'],vl,1.7,.34,.3,.3)
# the swell sags and dies when the card bends (a tape slowing down)
c=np.zeros((int(1.9*SR),2)); 
for n,i in (('D4',vl),('F#4',vl),('A4',vl),('D3',cl)): x=i(n,1.8,.4,.02,.1); c[:len(x)]+=x[:len(c)]
u=np.linspace(0,1,int(1.55*SR)); pos=np.cumsum(1-.72*u**1.6); pos=pos[pos<len(c)-2]; j=pos.astype(int); fr=(pos-j)[:,None]; s=(c[j]*(1-fr)+c[j+1]*fr)*np.linspace(1,.12,len(j))[:,None]**1.2; put(mus,839,s,1.0)
for i,f in enumerate((841,849,857)): put(sfx,f,env(rate(fx('PAPRHndl_PaperCrumple')[:int(.3*SR)],1.25),.02,.12),.55,.1*i,'card wobbles')
put(mus,898,cp('D3',.45,.66)); put(mus,898,mr('D3',.4,.35)); put(sfx,896,env(fx('PAPRImpt_PaperBallDrop'),.002,.1,.35),.26,.2,'card flops')
# ---------- 6 one breath and it is gone
b=fx('WHSH_WhooshMedium',2); put(sfx,926,env(b,.05,.15),.40,.1,'he blows',peak(b)); put(sfx,930,rate(fl[:int(.9*SR)],1.5),.14,.4,'card flutters'); put(sfx,935,env(fx('TOONBoing_BounceCartoony',2),.002,.15,.6),.24,0,'eyes pop')
for i in range(16):
    f=942+i*2.0; put(mus,f,vs(['D5','D5','F5','D5','G#5','D5','A5','G#5'][i%8],.09,.42),1,.2); 
    if i%2==0: put(mus,f,cs(['D3','D3','G#2','A2'][(i//2)%4],.14,.55),1,-.2); put(mus,f,drum(),.24,.1)
put(mus,942,timp(d=.5),.5)
for i in range(6): put(sfx,943+i*4.5,env(raw(fx_all('FEETHmn_ShoeDirtRun')[i%5]),.004,.05),.24,-.2+.1*i,'runs')
# ---------- 7 tea shop: two papers
for f,n in ((976,'D2'),(991,'F2'),(1006,'E2'),(1021,'C#2'),(1036,'D2'),(1051,'A#1')): put(mus,f,bp(n,.45,.85)); put(mus,f+7.5,cp('G#3' if (f//15)%2 else 'A3',.22,.36),1,.25)
for f,n in ((983,'D4'),(998,'F4'),(1013,'G#4'),(1028,'A4'),(1043,'A#4'),(1053,'B4')): put(mus,f,vp(n,.2,.42),1,-.2)
put(mus,1079,timp(d=1.0),.9); put(mus,1079,cs('D3',.3,.8)); put(mus,1079,bp('D2',.7,.95)); chord(1079,['D4','F4','G#4','C#5'],vs,.25,.5); chord(1080,['G#4','D5'],vt,.62,.17,.01,.12)
put(sfx,1079,env(fx('PAPRImpt_PaperBallDrop'),.002,.1,.35),.34,0,'both flop'); hs=env(raw(fx_all('MACHMisc_MachineGeneric')[0])[:int(.5*SR)],.05,.3)
put(sfx,1083,env(rate(fx('SWSH_Swoosh',3),.8),.05,.25,.6),.13,0,'steam')
# ---------- 8 back to the snail: same grid as the hook, so the last bar leads into the first
sneak(1107,6,['D2','A2','D2','F2'],[['D4','F4'],['A4','G#4']],.85); put(mus,1101,cp('D3',.3,.4))
put(sfx,1180,env(fx('WHSH_WhooshSmall',3),.05,.1),.18,0,'he lunges again',peak(fx('WHSH_WhooshSmall',3)))
# ---------- the air of each place, changing on the cut
def air(pat,a,b,g,skip=5,p=0,k=1):
    x=load(fx_all(pat)[0]); x=rate(x,k) if k!=1 else x; n=int((b-a)/FPS*SR)+int(.05*SR)
    y=x[SR*skip:SR*skip+n]
    if len(y)<n: y=np.tile(x,(1+(n*2)//len(x),1))[:n]
    y=env(y,.03,.06)/np.sqrt((y**2).mean())*g; i=int(a/FPS*SR); e=min(len(y),len(amb)-i); amb[i:i+e]+=pan(y,p)[:e]
air('AMBUrbn_CityEuroDaytime',0,124,.040); air('WINDVege_LightWindTreesBirds',124,190,.030,6); air('MACHFan_Fan_LOOP',190,300,.020); air('AMBInd_RoomToneMachineRoom',190,300,.012)
air('AMBForst_ForestBirds',300,344,.022,0,.3); air('RAIN_CityRain',344,396,.060); air('WINDVege_WindTreesBirdsFlies',396,524,.026,4); air('AMBUrbn_CityEuroDaytime',524,703,.034,20)
air('AMBForst_ForestBirds',703,942,.014,0,.2); air('WINDVege_LightWindTreesBirds',942,974,.040,10); air('RAIN_CityRain',974,1101,.050,9); air('CRWDConv_Restaurant',974,1101,.014); air('AMBUrbn_CityEuroDaytime',1101,TOTAL,.040,1)
R.write(fade=.015,sfx_level=.07)
