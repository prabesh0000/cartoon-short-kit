"""Sound for "One bad day": every reaction has its own small score and its own effect, all recorded. Frames follow BEATS in web/story.js.
Without a voice: `cp mix.wav mix_raw.wav && bash finish.sh "Title"`."""
from recorded import *
TOTAL=594; R=Session(TOTAL); mus,sfx,amb=R.mus,R.sfx,R.amb
drum=lambda:env(raw(P+'congo/open/ethnicHighOpen_hit_f_1.wav'),.001,.08,.25)
timp=lambda n=1,d=.9:env(raw(glob.glob(T+f'Timpani{n}_Hit_v3*')[0]),.001,.4,d)
def hit(f,name,i,g,p=0,k=1.0,d=None,label=None,a=.002): x=fx(name,i); x=rate(x,k) if k!=1 else x; put(sfx,f,env(x,a,.08,d),g,p,label or name)
def run(f0,notes,gap,ins,g,d=.3,p=0):
    for i,n in enumerate(notes): put(mus,f0+i*gap,ins(n,d,g),1,p+.08*(i-len(notes)/2))
# 1 bedroom: a music box that falls asleep, then jumps awake
for i,n in enumerate(('A4','E4','C4','A3')): put(mus,2+i*9.5,mr(n,.6,.42-.05*i),1,-.2+.1*i); put(mus,2+i*9.5,hp(n,1.0,.18),1,.2)
put(sfx,2,env(fx('HMNBrth_MaleBreathing'),.1,.2,1.15),.34,.05,'snore')
put(mus,39,vs('A5',.16,.42)); put(mus,39,vs('D#5',.16,.36),1,.2); put(mus,39,timp(2,.5),.34); hit(39,'TOONBoing_BounceCartoony',1,.42,label='jumps awake'); hit(37,'WHSH_WhooshSmall',2,.30)
# 2 road: smug strut, slip, silence in the air, thud
for i,(b,m) in enumerate((('D2','F5'),('A2','D5'))): put(mus,62+i*10,bp(b,.34,.9)); put(mus,62+i*10+5,vp(m,.3,.45),1,.2); put(sfx,62+i*10,env(raw(fx_all('FEETHmn_ShoeConcreteWalk')[i]),.005,.06),.42,.1,'step')
run(79,['D4','F4','A4','D5','F5','A5'],1.5,vs,.34,.12); hit(79,'SWSH_Swoosh',3,.36,label='slips'); hit(82,'VOXMale_Male01Hurt',2,.30,d=.5)
hit(98.5,'OBJBag_CanvasCaseDrop',1,.46,-.1,label='lands'); put(mus,98.5,timp(1),.55); hit(98.5,'FEETHmn_ShoeConcreteLand',1,.26); hit(103,'TOONBoing_BounceCartoony',3,.20,-.2,1.2)
for i in range(5): put(mus,107+i*3,ding()*(1-.12*i),.10,-.4+.2*i)
# 3 office: anger in the low strings, a stomp on every hit, steam
for k in range(6):
    f=122+9.3*k; put(mus,f,cs('D2' if k%2==0 else 'D#2',.20,.75)); put(mus,f,cs('D3' if k%2==0 else 'D#3',.20,.45),1,.2); put(mus,f,timp(1+k%2,.4),.30+.04*k); put(sfx,f,env(raw(fx_all('FEETHmn_ShoeWoodLand')[k%2]),.004,.06),.55,.25*(-1)**k,'stomp')
x=fx('MACHInd_Hydraulic'); put(sfx,124,env(x[int(.4*SR):],.05,.3,1.45),.22,.1,'steam'); put(mus,150,vt('D#5',.70,.26,.25,.04),1,.15)
# 4 tea shop: laughing
for k in range(5):
    f=172+9*k; put(mus,f,bp(['F2','C2','F2','A2','C2'][k],.3,.8)); put(mus,f+4.5,drum(),.20,.3); put(mus,f+4.5,mr(['A4','C5','F5','C5','A4'][k],.3,.34),1,.2)
put(sfx,173,env(fx('VOXLaff_Male01Laugh',1),.01,.1),.34,0,'laugh')
# 5 the take: everything stops, then the eyes fly out
put(mus,218,bp('C2',.12,.6)); put(sfx,223,env(fx('WHSH_WhooshMedium',2),.02,.05),.45,0,'crash zoom',peak(fx('WHSH_WhooshMedium',2)))
for n,g in (('D5',.34),('G#5',.34),('A5',.30)): put(mus,223,vt(n,1.05,g,.01,.12),1,.12)
put(mus,223,timp(2,1.0),.62); hit(223,'TOONBoing_BounceCartoony',2,.36,label='eyes pop'); hit(225,'VOXScrm_MaleScream',2,.20,d=.95); hit(255,'UIClick_CasualPopsBack',1,.20)
# 6 rain: too sad to be true
for i,(b,m) in enumerate((('D3','F5'),('A#2','D5'),('A2','C#5'))): f=264+i*17; put(mus,f,cl(b,.75,.80,.06,.2),1,-.2); put(mus,f+2,vl(m,.70,.72,.08,.2),1,.2)
for k in range(5): put(sfx,268+k*9.4,env(raw(fx_all('WATRLap_WaterLapping')[0]),.01,.12,.30),.20,.3*(-1)**k,'tears')
# 7 lane: dance, 120 beats a minute
G=[('D2','A4'),('F2','D5'),('G2','F5'),('A2','A5')]
for k,(b,m) in enumerate(G):
    f=314+15*k; put(mus,f,bp(b,.4,1.0),1.0); put(mus,f,timp(1,.35),.26); put(mus,f+7.5,cp(midi(b)+12,.25,.55),1,-.2)
    for j,g in ((0,.20),(3.75,.13),(7.5,.30),(11.25,.17)): put(mus,f+j,drum(),g,.35*(-1)**int(j))
    put(mus,f,vp(m,.3,.50),1,.2); put(mus,f+5,vp(midi(m)-3,.25,.36),1,.25); put(mus,f+10,vp(midi(m)-5,.25,.36),1,.25); put(sfx,f+7.5,env(raw(fx_all('FEETHmn_ShoeConcreteWalk')[k%5]),.005,.06),.34,0,'dance step')
# 8 village: in love
run(374,['D4','F#4','A4','D5','F#5','A5','D6'],2.4,hp,.44,1.2)
for n,g in (('D4',.26),('A4',.24),('F#5',.26)): put(mus,377,vl(n,1.3,g,.12,.4),1,.12)
put(sfx,376,env(fx('UIMisc_BelltreeUp'),.02,.3,1.2),.16,.2,'bells')
# 9 ten faces: one hit each, climbing
N9=['D3','F3','G3','G#3','A3','C4','D4','F4','G4','G#4']
for i,n in enumerate(N9): f=418+10*i; put(mus,f,cp(n,.25,.60),1,-.1); put(mus,f,mr(midi(n)+12,.25,.40),1,.2); put(mus,f,bp(midi(n)-12 if midi(n)>50 else midi(n),.2,.5)); put(mus,f+5,drum(),.18,.3*(-1)**i); put(sfx,f,env(fx('SWSH_Swoosh',1+i%6),.01,.05,.22),.20,.3*(-1)**i,'face change')
hit(419,'OBJCoin_CoinDrop',1,.26,label='rupees'); hit(449,'METLHndl_ElectricBoxOpen',1,.10,d=.25); put(mus,468,ding(),.20,.2); hit(489,'VOXScrm_MaleScream',1,.20,d=.32,label='scream'); hit(499,'TOONBoing_BounceCartoony',4,.22,d=.3)
# 10 faint: the tune slides off, thud, stars
run(519,['G#5','F5','D5','B4','G#4','F4','D4','B3'],3.1,vp,.42,.3); put(sfx,528,env(rate(fx('UIMisc_BelltreeDown'),1.6),.02,.2,1.0),.14,.1,'dizzy')
put(mus,544,vt('A5',.45,.24,.02,.04),1,.1); hit(551,'SWSH_Swoosh',5,.40,.2,label='falls',k=.8)
put(mus,559.5,timp(1,1.2),.62); put(mus,559.5,bp('D2',.8,.9)); hit(559.5,'OBJBag_ToolBagDrop',1,.42,.2,label='flat on his back',k=.9); hit(567,'FEETHmn_ShoeWoodLand',2,.30,-.2)
for i,n in enumerate(('D6','A5','F5','D6')): put(mus,570+i*5,mr(n,.4,.24),1,-.3+.2*i)
# the air of each place
def air(pat,a,b,g,skip=4):
    x=load(fx_all(pat)[0]); n=int((b-a)/FPS*SR); y=x[SR*skip:SR*skip+n+int(.05*SR)]; y=env(y,.03,.06)/np.sqrt((y**2).mean())*g; i=int(a/FPS*SR); e=min(len(y),len(amb)-i); amb[i:i+e]+=y[:e]
air('AMBHome_RoomTone',0,62,.010); air('AMBUrbn_CityEuroDaytime',62,122,.040); air('MACHFan_Fan_LOOP',122,172,.022); air('CRWDConv_Restaurant',172,264,.026); air('RAIN_CityRain',264,314,.060); air('AMBForst_ForestBirds',314,374,.012,0); air('WINDVege_LightWindTreesBirds',374,418,.030,6); air('AMBHome_RoomTone',418,600,.006)
R.write(sfx_level=.060)
