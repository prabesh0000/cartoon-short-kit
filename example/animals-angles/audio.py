"""Sound for the animals-and-angles demo: every place has its own small tune and its own air, every camera hit has a sound on its frame.
Run it in the project folder: python3 audio.py  -> mix.wav (no voice in this one). All recordings; the effects need the credit line in recorded.py."""
from recorded import *
TOTAL=550; R=Session(TOTAL); mus,sfx,amb=R.mus,R.sfx,R.amb
drum=lambda k='f':env(raw(P+f'congo/open/ethnicHighOpen_hit_{k}_1.wav'),.001,.08,.25)
timp=lambda n='Timpani1_Hit_v3*',d=.9:env(raw(glob.glob(T+n)[0]),.001,.4,d)
def air(name,a,b,g):  # background air between two frames, soft at both ends
    x=raw(fx_all(name)[0])[:int((b-a+6)/FPS*SR)]; put(amb,a-3,env(x,.12,.18),g)
def hit(f,x,g,p=0,name=None,peak_on=False): put(sfx,f,x,g,p,name,peak(x) if peak_on else 0)
def bar(f0,step,seq,inst,g,p=0,d=.24):  # one note per step; None = rest
    for i,n in enumerate(seq):
        if n: put(mus,f0+i*step,inst(n,d,g),1,p)
wh=lambda k=1,s='Medium':env(fx('WHSH_Whoosh'+s,k),.02,.06); boing=lambda k=1,r=1:rate(env(fx('TOONBoing_BounceCartoony',k),.002,.15,.7),r)
# 1 square (0-47): walking tune, then he sees them and the pigeons go up
air('AMBForst_ForestBirds',0,127,.05); bar(0,6,['D2','A2','D2','A2'],bp,.85,d=.32); bar(0,6,['D4','F4','A4','C5'],vp,.5,.15); bar(3,6,['F4','A4','D5'],vp,.32,-.15)
hit(25,boing(1),.34,0,'he sees them'); put(mus,25,timp(),.75); put(mus,25,vt('A5',.65,.20,.01,.25),1,.2)
wing=env(raw(fx_all('CLOTHFlp_FlagFlapping')[0])[:int(1.1*SR)],.03,.4); hit(26,rate(wing,2.1),.34,.2,'pigeons go up'); hit(30,rate(wing,2.6),.22,-.3,'more wings')
# 2 cow (48-89): nothing is going to make her move
bar(48,10.5,['D2','A1','D2','F2'],bp,.85,d=.5); bar(53,10.5,['F3','E3','F3','A3'],cp,.45,.2,.3); put(sfx,54,env(bell('fx1_short_r03'),.001,.6,1.2),.10,.3,'her bell')
# 3 monkey (90-127): two steps of quiet, crash zoom, hit, silence, one small note for his look
bar(90,4,['D3','D#3'],cs,.4,d=.12); hit(99,wh(1),.42,0,'crash zoom',True); hit(105,env(fx('FGHTImpt_Kick',1),.002,.2,.5),.30,0,'lens arrives'); put(mus,105,timp(),.95); put(mus,105,vs('G#4',.2,.5)); bar(116,5,['G#3','D3'],cp,.5,d=.4)
# 4 roof (128-181): the slow bar; harp climbs with the crane
air('WINDVege_LightWindTreesBirds',128,215,.06)
for i,n in enumerate(['C4','E4','G4','B4','D5','G5']): put(mus,130+i*7,hp(n,1.2,.36),1,-.3+.12*i)
for f,n in ((128,'C2'),(146,'G2'),(164,'A1')): put(mus,f,bp(n,.6,.7))
put(mus,140,cl('G2',1.3,.24,.3,.4)); put(sfx,138,env(fx('HMNBrth_MaleBreathing'),.1,.3,1.3),.16,0,'yawn')
# 5 cat (182-215)
bar(182,7.5,['A4','C5','E5','D5'],mr,.5,.15,.35); bar(182,15,['A2','E2'],bp,.75,d=.4); put(sfx,203,ding(),.12,.2,'the cat looks')
# 6 yak (216-257): heavy steps and a bell coming closer
air('WATRFlow_River',216,293,.05)
for i,f in enumerate((220,230.5,241,251.5)): g=.20+.05*i; put(sfx,f,rate(env(raw(fx_all('FEETHmn_ShoeWoodWalk')[i%5]),.002,.1),.62),g,.1,'hoof'); put(mus,f,cs(['D3','D3','F3','E3'][i],.2,.35+.07*i)); put(mus,f,bp(['D2','D2','F2','E2'][i],.4,.85))
put(sfx,225,env(fx('WOODFric_CreaksCreepy',1),.02,.2,.9),.14,-.4,'bridge creaks'); put(sfx,236,env(bell('fx1_short_r05'),.001,.6,1.2),.14,.1,'yak bell')
# 7 the lens stretches (258-293): one rising shiver, cut dead by the bus
for i,n in enumerate(['D4','F4','G#4','B4']): put(mus,258+i*8,vt(n,(293-258-i*8)/30,.44+.10*i,.10,.02),1,-.2+.13*i)
put(mus,258,cl('D2',1.15,.75,.05,.03)); hit(290,rate(wh(2),.8),.30,0,'swallowed',True)
# 8 bus (294-339)
air('VEHCar_CarEngineSlow',294,339,.11); hit(294,env(fx('TRNDoor_TrainDoorsClose'),.004,.1,.6),.22,-.2,'door'); bar(296,5,['G2','B2','D3','B2','G2','B2','D3','B2'],bp,.75,d=.22); bar(298.5,10,['G4','B4','D5','B4'],vp,.48,.2)
for f in range(296,336,10): put(mus,f+5,drum(),.20,.2)
put(sfx,319,env(fx('ANMLFarm_Sheep',1),.004,.15,.75),.34,-.5,'the goat has a question')
# 9 airport (340-383): a chime, and everything goes soft
air('AMBHome_RoomTone',340,383,.05); put(sfx,341,env(fx('UIAlert_MusicTone',1),.004,.3,1.0),.20,.3,'announcement')
for n,p in (('F3',-.2),('A3',0),('C4',.2)): put(mus,342,cl(n,1.35,.24,.2,.4),1,p)
for i,n in enumerate(['A4','C5','F5','E5','C5']): put(mus,346+i*7,hp(n,1.1,.34),1,.25-.1*i)
# 10 the office in his head (384-425): small machine, sleepy clerk
air('MACHMisc_MachineHum',384,425,.05); bar(384,7,['C3','G3','E3','G3','C3','G3'],cp,.75,-.1,.2); bar(387.5,14,['E5','G5','C5'],mr,.7,.2,.3); put(sfx,402,env(fx('UIData_CasualCountup'),.004,.1,.7),.16,.2,'the meter climbs')
# 11 alarm (426-461)
for f in (426,437,448): put(sfx,f,env(fx('UIAlert_ScifiTraditionalError'),.002,.05,.32),.13,0,'alarm')
hit(440,boing(2),.30,0,'zap'); put(mus,440,timp(),.9); 
for i in range(8): put(mus,427+i*4.2,vs(['D5','D#5'][i%2],.10,.62),1,.15); put(mus,427+i*4.2,cs('D3',.12,.62),1,-.15)
# 12 shop (462-501): her pencil, a coin, whip to the rooster
bar(462,9,['E2','B2'],bp,.8,d=.35); put(mus,466,cp('G3',.35,.5)); put(sfx,465,env(fx('OBJCoin_CoinDrop'),.002,.2,.7),.22,.1,'coin'); hit(484,wh(3),.44,.2,'whip pan',True); put(mus,489,vs('B4',.15,.5)); put(sfx,490,rate(env(fx('BIRDFowl_Chicken'),.004,.15,.7),1.12),.36,.1,'rooster')
# 13 wedding (502-549): the band, the dog, a clean last hit
for i in range(6): f=502+i*7.5; put(mus,f,bp(['D2','A2','D2','A2','G2','A2'][i],.28,.9)); put(mus,f,drum(),.36,.2); put(mus,f+3.75,drum(),.18,-.25); put(mus,f+5.6,drum(),.14,.1)
bar(502,3.75,['D5','F#5','A5','F#5','D5','F#5','G5','A5','B5','A5','G5'],vp,.55,.15,.2); put(sfx,512,env(fx('ANMLDog_DogAttention'),.004,.12,.7),.30,.3,'dog')
for n in ('D4','F#4','A4'): put(mus,547-7.5+2,vs(n,.22,.45))
put(mus,541.5,timp(d=.35),.8); put(mus,541.5,bp('D2',.4,.9))
R.write(fade=.10,sfx_level=.085)
