"""Sound for the token loop: 12 beats of 15 frames. Session(L, loop=True): whatever rings past the end is laid over the beginning, so nobody hears the join."""
from recorded import *
L=180; START=32; R=Session(L,loop=True); mus,sfx=R.mus,R.sfx; R.soft=6000; R.space(0,L,'office'); at=lambda f:(f-START)%L  # story clock -> film
tick=warm(env(raw(fx_all('CLOCKTick_ClockCreepy_OS')[0])[:int(.12*SR)],.003,.05),4500)
# waiting: the wall clock and a bored bass
for i in range(12):
    f=i*15
    if i not in (7,8): put(mus,at(f),tick,.30,.25); put(mus,at(f+7.5),tick,.16,.25)
for i,n in ((0,'D2'),(1,'A2'),(2,'D2'),(11,'A2')): put(mus,at(i*15),bp(n,.35,.75)); put(mus,at(i*15+7.5),cp('F3',.18,.30),1,.2)
# 302: the ding, then a small happy tune that climbs
put(sfx,at(40),ding(),.42,-.05,'board: 302'); put(mus,at(40),hp('A5',1.0,.28),1,.1)
for k,n in enumerate(['D4','F#4','A4','D5','A4','F#4','A4','D5']): put(mus,at(45+k*7.5),vp(n,.22,.50),1,.12*(-1)**k)
for k,n in enumerate(['D2','A2','D2','A2']): put(mus,at(45+k*15),bp(n,.3,.85))
put(sfx,at(72),env(raw(fx_all('CLOTHFlp_FlagFlapping')[0])[:int(.25*SR)],.02,.08),.10,.1,'straightens his jacket')
# 301 again: a click, the ding a step lower, and everything stops; four notes down
put(sfx,at(104),env(fx('UIClick_WoodClose',1),.002,.04,.14),.20,-.2,'the officer presses'); put(sfx,at(106),rate(ding(),.70),.42,-.05,'board: 301')
for f,n,d,g in ((128,'F3',.40,.55),(136,'E3',.40,.55),(144,'D#3',.40,.52),(152,'D3',.7,.60)): put(mus,at(f),cp(n,d,g))
put(mus,at(152),bp('D2',.6,.85))
R.write()
import shutil; shutil.copy('mix.wav','mix_raw.wav')  # no voice: this is already the finished balance
