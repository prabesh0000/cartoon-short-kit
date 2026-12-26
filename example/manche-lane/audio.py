"""Sound for the "Three pots" movement test. Times are the acting times in web/move.js (seconds; the film starts at OFF = 0.5).
For a reel: rewrite the cue table, keep the shape (one idea per beat, silence before the look, music that follows the story),
then `python3 mix.py voice.mp3 music.wav sfx.wav`. Without a voice: `cp mix.wav mix_raw.wav && bash finish.sh "Title"`."""
from recorded import *
TOTAL=243; OFF=.5; R=Session(TOTAL); mus,sfx,amb=R.mus,R.sfx,R.amb; F=lambda t:(t-OFF)*FPS
# --- score: a lazy strut, one bass note a step
steps=[(i*.5-.12)*.70 for i in range(1,8)]; steps=[s for s in steps if .5<s<2.15]
bass=['D2','A2','F2','A2','D2']; mel=[('A4','D5'),('F5','D5'),('A5','G#5'),('A5','F5'),('D5',None)]
for i,s in enumerate(steps):
    f=F(s); put(mus,f,bp(bass[i%5],.34,.85)); put(mus,f,cp(midi(bass[i%5])+12,.25,.30),1,-.2)
    a,b=mel[i%5]; put(mus,f+5.2,vp(a,.3,.40),1,.2); put(mus,f+5.2,mr(a,.3,.20),1,.3)
    if b: put(mus,f+8.6,vp(b,.25,.30),1,.25)
    put(mus,f+5.2,env(raw(P+'congo/open/ethnicHighOpen_hit_f_1.wav'),.001,.08,.25),.16,.3)
# fright: one tremble under him, then nothing
for n,g in (('D5',.22),('G#5',.20)): put(mus,F(2.80),vt(n,.62,g,.03,.10),1,.12)
put(mus,F(3.42),hp('A4',1.0,.22)); put(mus,F(3.50),hp('D#5',1.0,.22),1,.2)
# the look: two dry low notes
put(mus,F(4.24),env(raw(glob.glob(T+'Timpani1_Hit_v3*')[0]),.001,.4,.9),.40); put(mus,F(4.24),bp('D2',.7,.8))
put(mus,F(5.06),mr('G#4',.4,.30),1,.1); put(mus,F(5.06),vp('G#4',.35,.26),1,.1)
for i,n in enumerate(('F#4','F4')): put(mus,F(5.60)+i*6,cp(n,.4,.44),1,-.1); put(mus,F(5.60)+i*6,mr(n,.4,.22),1,.2)
put(mus,F(6.24),vp('A4',.4,.34),1,.1); put(mus,F(6.24),cp('A2',.4,.42))
# realises, winds up, bolts
x=vt('A4',.52,.30,.30,.015); put(mus,F(7.24),x*np.linspace(.2,1,len(x))[:,None],1,.1)
for i,n in enumerate(['D4','F4','A4','D5','F5','A5']): put(mus,F(7.74)+i*1.7,vs(n,.14,.32),1,-.3+.12*i)
for i,n in enumerate(('D2','A2')): put(mus,F(7.74)+i*4,cs(midi(n)+12,.18,.36),1,-.2)
put(mus,F(8.02),env(raw(glob.glob(T+'Timpani2_Hit_v4*')[0]),.001,.35,.5),.55); put(mus,F(8.02),bp('D2',.45,.8)); put(mus,F(8.02),vp('D5',.4,.34),1,.1)
# --- effects
for i,s in enumerate(steps): w=fx_all('FEETHmn_ShoeConcrete[WR]'); put(sfx,F(s),env(raw(w[i%4]),.001,.05),.50,-.5+.09*i,'step')
def smash(t,p,g=1,k=1.0):
    f=F(t); wh=fx('WHSH_WhooshMedium',2); put(sfx,f-1,env(wh,.05,.05),.38*g,p,'falling pot',peak(wh)+int(.05*SR))
    c=fx('CERMImpt_CeramicSmallImpact'); put(sfx,f,env(rate(c,.72*k),.001,.2),1.0*g,p,'pot smash'); put(sfx,f,env(rate(fx('GLASBrk_GlassBottleBreak'),.62*k),.001,.3,.9),.42*g,p); put(sfx,f,env(fx('FGHTImpt_PunchRegular'),.001,.1,.35),.45*g,p); put(sfx,f+4,env(rate(c,1.15*k),.001,.1,.3),.26*g,p+.2); put(sfx,f+8,env(rate(c,1.5*k),.001,.1,.25),.16*g,p-.2); put(sfx,f+11,env(rate(c,1.35*k),.001,.1,.2),.09*g,p+.3)
smash(2.18,.1,1.0); smash(6.80,-.1,.95,1.08); smash(8.02,-.15,1.0,.94)
sw=fx('SWSH_Swoosh',4); put(sfx,F(2.34),env(sw,.02,.1),.45,0,'jump',peak(sw)); put(sfx,F(2.72),env(fx('FEETHmn_ShoeConcreteLand'),.001,.05),.8,-.1,'land'); put(sfx,F(2.72),env(fx('CLOTHMvmt_ClothingMovement',2),.01,.1,.4),.25,0)
wm=fx('WHSH_WhooshSmall',1); put(sfx,F(4.29),env(wm,.01,.05),.55,0,'snap to camera',peak(wm)); put(sfx,F(4.86),env(fx('UIClick_CasualPopsBack'),.001,.05),.16,0,'blink'); put(sfx,F(5.62),env(fx('CLOTHMvmt_ClothingMovement',1),.01,.1,.4),.34,0,'shrug')
put(sfx,F(6.60),env(fx('WHSH_WhooshSmall',2),.01,.05),.42,-.2,'lean',peak(fx('WHSH_WhooshSmall',2)))
put(sfx,F(7.54),env(fx('CLOTHMvmt_ClothingMovement',3),.01,.1,.3),.35,0,'wind up'); wb=fx('WHSH_WhooshMedium',1); put(sfx,F(7.86),env(wb,.01,.05),.75,.3,'bolt',peak(wb))
for i in range(5): put(sfx,F(7.76)+i*3,env(raw(fx_all('FEETHmn_ShoeConcreteRun')[i%5]),.001,.04),.55-.06*i,-.1+.18*i,'run step')
b=load(O+'WINDVege_LightWindTreesBirds_LOOP_01.ogg'); amb[:]=env(b[SR*6:SR*6+len(amb)],.05,.3)/np.abs(b).max()*.22
R.write()
