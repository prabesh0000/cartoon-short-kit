# thc (Nepali, Instagram): "गजेडीको आँखा किन रातो?" 27.93 s, loops. Built from example/chiya/audio.py v2 (reference-study sound):
# playful detective suspense in D minor at 103 bpm (96 eighths = the whole loop): plucked-bass ostinato + ticks + kick/clap/bright
# hats + madal, a sly low reed in the narration gaps; near-silent drop with a tick before "THC" (262-277), a hit + snap on THC,
# a heartbeat build into "रातो!" (585), the groove back for the ending; tea-stall ambience very low. Stems wrap for the loop.
import numpy as np, wave, json
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
DUR = 838 / 30
N = int(round(DUR * SR)); NX = N + 4 * SR
rng = np.random.default_rng(3081)
NY = SR / 2 - 100
E8 = DUR / 96                        # 96 eighths = 12 bars = the loop length (103 bpm)

def lp(x, fc, o=2): return sosfilt(butter(o, min(fc, NY) / (SR / 2), 'low', output='sos'), x)
def hp(x, fc, o=2): return sosfilt(butter(o, fc / (SR / 2), 'high', output='sos'), x)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [max(20, lo) / (SR / 2), min(hi, NY) / (SR / 2)], 'band', output='sos'), x)
def tt(d): return np.arange(int(d * SR)) / SR
def env(d, a=0.01, curve=4.0):
    t = tt(d); return np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) * curve / d)
def ar(d, a, r): t = tt(d); return np.minimum(1, t / max(a, 1e-4)) * np.clip((d - t) / max(r, 1e-4), 0, 1)
def P(*xs):
    n = max(len(x) for x in xs); o = np.zeros(n)
    for x in xs: o[: len(x)] += x
    return o
def note(m): return 440.0 * 2 ** ((m - 69) / 12)
def noise(d): return rng.standard_normal(int(d * SR))
def sweep(f, d): return np.sin(2 * np.pi * np.cumsum(f) / SR)
def pad0(x, t): return np.concatenate([np.zeros(int(t * SR)), x])
CUES = []
def place(buf, sig, t, pan=0.0, g=1.0, name=None):
    i = int(round(t * SR))
    if i < 0: sig = sig[-i:]; i = 0
    j = min(buf.shape[1], i + len(sig)); s = sig[: j - i] * g
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[0, i:j] += s * l * 1.414; buf[1, i:j] += s * r * 1.414
    if name: CUES.append((name, round(t, 3), round(t * 30)))
f = lambda fr: fr / 30

# ================= instruments =================
def pizz(m, d=0.5, bright=900):   # plucked string (Karplus-Strong), soft attack, low-passed
    fr = note(m); L = max(2, int(SR / fr)); n = int(d * SR)
    buf = lp(rng.uniform(-1, 1, L), bright * 1.5, 1); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % L]; buf[i % L] = 0.5 * (buf[i % L] + buf[(i + 1) % L]) * 0.996
    return lp(out, bright) * ar(d, 0.006, d * 0.5)
_pz = {}
def pz(m, d=0.5, bright=900):
    k = (m, round(d, 2), bright)
    if k not in _pz: _pz[k] = pizz(m, d, bright)
    return _pz[k]
def clar(m, d, vib=0.004):        # sly low reed: odd harmonics, breathy, low-passed
    t = tt(d); fr = note(m) * (1 + vib * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / 0.3))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    x = np.sin(ph) + 0.33 * np.sin(3 * ph) + 0.14 * np.sin(5 * ph) + 0.06 * np.sin(7 * ph)
    return lp(x + 0.04 * bp(noise(d), 300, 1500), 1300) * ar(d, 0.06, min(0.25, d * 0.4))
def pad(ms, d, a=0.8, r=1.0, fc=600):
    x = sum(np.sin(2 * np.pi * note(m) * (1 + det) * tt(d)) for m in ms for det in (-0.003, 0.0, 0.004))
    return lp(x, fc) * ar(d, a, r) / len(ms)
def tick(): return lp(bp(noise(0.03), 1200, 3200) * env(0.03, 0.002, 8), 3200) * 0.5
def shaker(): return bp(noise(0.06), 2000, 3600) * ar(0.06, 0.012, 0.04) * 0.4
def marimba(m, d=0.45):
    t = tt(d); return (np.sin(2 * np.pi * note(m) * t) * env(d, 0.004, 7) + 0.25 * np.sin(2 * np.pi * note(m) * 4 * t) * env(d, 0.003, 16))
def sub(d=1.6, f0=60, f1=36): t = tt(d); return sweep(f1 + (f0 - f1) * np.exp(-t * 3), d) * env(d, 0.012, 3)


def shehnai(m, d, vib=0.006):     # wedding reed (naumati colour): bright-ish odd+even harmonics, then low-passed hard
    t = tt(d); fr = note(m) * (1 + vib * np.sin(2 * np.pi * 6 * t) * np.minimum(1, t / 0.15))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    x = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.35 * np.sin(3 * ph) + 0.2 * np.sin(4 * ph)
    return lp(x, 1400) * ar(d, 0.03, min(0.12, d * 0.4))
def dhol(d=0.3, f0=110): t = tt(d); return lp(P(sweep(f0 * (1 + 0.4 * np.exp(-t * 40)), d) * env(d, 0.006, 7), bp(noise(d), 150, 600) * env(d, 0.006, 18) * 0.4), 900)
def pulse(m, d): t = tt(d); x = np.sin(2 * np.pi * note(m) * t) + 0.3 * np.sin(4 * np.pi * note(m) * t); return lp(x, 380) * ar(d, 0.012, d * 0.6)
def trem(ms, d, rate=7.0): t = tt(d); return pad(ms, d, 0.5, 0.6, 700) * (0.65 + 0.35 * np.sin(2 * np.pi * rate * t))

# ================= SFX: all soft, attacks >= 8 ms, low-passed =================
def zip_(d=0.34):                 # tape snapping shut: accelerating soft ticks + a rising breathy sweep
    n = int(d * SR); y = np.zeros(n); t = 0.0; k = 0
    while t < d - 0.02:
        c = lp(bp(noise(0.012), 600, 2600) * env(0.012, 0.002, 6), 2600) * (0.4 + 0.6 * t / d)
        i = int(t * SR); y[i:i + len(c)] += c[: max(0, n - i)]; t += 0.03 * (1 - 0.75 * t / d); k += 1
    u = np.linspace(0, 1, n); sw = np.zeros(n); x = noise(d); blk = 1024
    for s in range(0, n, blk): fc = 400 * (5 ** u[s]); sw[s:s + blk] = bp(x[s:s + blk], fc * 0.7, fc * 1.4, 1)
    return lp(y + 0.5 * sw * u ** 1.5 * ar(d, 0.02, 0.05), 3000)
def puff(d=0.35): return lp(noise(d), 700) * ar(d, 0.012, d * 0.8) * 0.6
def whoosh(d=0.6, lo=180, hi=1400, shape=1.4):
    n = int(d * SR); x = noise(d); u = np.linspace(0, 1, n); y = np.zeros(n); blk = 1024
    for s in range(0, n, blk): fc = lo * (hi / lo) ** np.sin(np.pi * u[s] * 0.5); y[s:s + blk] = bp(x[s:s + blk], fc * 0.6, fc * 1.5, 1)
    return y * np.sin(np.pi * u) ** shape
def whip(d=0.6):
    n = int(d * SR); x = noise(d); u = np.linspace(0, 1, n); y = np.zeros(n); blk = 512
    for s in range(0, n, blk): fc = 200 * (10) ** (u[s] ** 2); y[s:s + blk] = bp(x[s:s + blk], fc * 0.6, fc * 1.4, 1)
    return y * u ** 2.2 * np.minimum(1, (1 - u) * 30)
def whisper(d=0.45):
    t = tt(d); am = 0.5 + 0.5 * np.sin(2 * np.pi * (6 + 2 * rng.random()) * t + rng.random() * 6)
    return bp(noise(d), 1200, 3000) * am ** 2 * ar(d, 0.05, 0.15) * 0.6
def thunk(f0=95, d=0.5):          # palm on a wooden bench: low knock, no crack
    t = tt(d); return P(sweep(f0 * (1 + 0.6 * np.exp(-t * 30)), d) * env(d, 0.008, 9), lp(noise(d), 400) * env(d, 0.008, 22) * 0.5)
def clink(m=88, d=0.5):           # tea glass: soft, a few inharmonic partials under 3.5 kHz
    t = tt(d); fr = note(m)
    return sum(np.sin(2 * np.pi * fr * k * t) * a * env(d, 0.006, c) for k, a, c in [(1, 1, 9), (2.32, 0.4, 13), (3.1, 0.15, 18)]) * 0.5
def rise(d=0.9, f0=110, f1=230):  # low rising tone (dial), an octave down + low-passed
    t = tt(d); fr = f0 + (f1 - f0) * (t / d) ** 0.7; return lp(sweep(fr, d) + 0.3 * sweep(2 * fr, d), 800) * ar(d, 0.05, 0.25) * 0.5
def tock(m=72, d=0.18): t = tt(d); return lp(np.sin(2 * np.pi * note(m) * t) * env(d, 0.008, 12) + lp(noise(d), 900) * env(d, 0.008, 25) * 0.3, 1500)
def clunk(d=0.4): t = tt(d); return P(sweep(70 * (1 + 0.5 * np.exp(-t * 25)), d) * env(d, 0.01, 8), lp(noise(d), 500) * env(d, 0.01, 18) * 0.4)
def ding(m=79): return P(clink(m, 0.9) * 0.8, pad0(clink(m + 7, 0.9) * 0.5, 0.1))
def tink(): return clink(91, 0.6) * 0.8
def inflate(d=0.55):             # puffing up: soft rising air
    u = np.linspace(0, 1, int(d * SR)); x = noise(d); y = np.zeros(len(u)); blk = 1024
    for s in range(0, len(u), blk): fc = 250 * 3 ** u[s]; y[s:s + blk] = bp(x[s:s + blk], fc * 0.7, fc * 1.4, 1)
    return y * ar(d, 0.08, 0.15) * 0.7
def deflate(d=0.55):             # balloon going down: a soft, low "squeak" that falls
    t = tt(d); fr = 420 - 260 * (t / d) ** 0.8; fr = fr * (1 + 0.06 * np.sin(2 * np.pi * 23 * t))
    return lp(np.tanh(1.5 * sweep(fr, d)) * 0.6 + bp(noise(d), 300, 900) * 0.3, 1100) * ar(d, 0.03, 0.2) * 0.6
def crack(d=0.22): return lp(P(bp(noise(d), 500, 2200) * env(d, 0.008, 18), sweep(160 * np.ones(int(d * SR)), d) * env(d, 0.008, 14) * 0.5), 2400) * 0.7
def chime(): return P(clink(84, 1.2) * 0.6, pad0(clink(88, 1.2) * 0.45, 0.09), pad0(clink(91, 1.4) * 0.35, 0.18))
def release(d=1.2): return lp(bp(noise(d), 300, 1600), 1500) * ar(d, 0.25, 0.7) * 0.5
def pop(f0=520, f1=150, d=0.16):
    t = tt(d); return P(sweep(f1 + (f0 - f1) * np.exp(-t * 55), d) * env(d, 0.008, 9), lp(noise(d), 1500) * env(d, 0.009, 14) * 0.35)
def boing(d=0.6):                # tape springing loose: soft low spring, pitch wobble down
    t = tt(d); fr = 180 * (1 + 0.25 * np.exp(-t * 6) * np.sin(2 * np.pi * 14 * t)) * (1 - 0.25 * t / d)
    return lp(sweep(fr, d) + 0.3 * sweep(2 * fr, d), 900) * env(d, 0.01, 5) * 0.6
def tap(): d = 0.09; return lp(P(np.sin(2 * np.pi * 800 * tt(d)) * env(d, 0.008, 14), lp(noise(d), 1200) * env(d, 0.008, 20) * 0.4), 2500)
def murmur(d): t = tt(d); return bp(noise(d), 220, 800) * (0.6 + 0.4 * np.sin(2 * np.pi * 1.1 * t) * np.sin(2 * np.pi * 0.31 * t)) * ar(d, 0.4, 0.4)
def room(d): return bp(noise(d), 120, 500) * ar(d, 0.3, 0.3) * 0.5


def chalk(d): return lp(bp(noise(d), 500, 1600) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 3.2 * tt(d)))), 1200) * ar(d, 0.05, 0.2) * 0.35
def street(d): t = tt(d); return (bp(noise(d), 180, 700) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.4 * t)) * 0.6 + lp(noise(d), 120) * 0.5) * ar(d, 0.4, 0.4)
def airhum(d): t = tt(d); return lp(sweep(np.full(len(t), 55.0), d) * 0.4 + bp(noise(d), 200, 600) * 0.25, 600) * ar(d, 0.4, 0.4)
def creak(d=0.5):
    t = tt(d); fr = 140 + 40 * np.sin(2 * np.pi * 1.5 * t); g = (np.sin(2 * np.pi * 38 * t) > 0.6).astype(float)
    return lp(sweep(fr, d) * g * 0.6 + bp(noise(d), 200, 700) * g * 0.3, 800) * ar(d, 0.03, 0.15)
def clack(): d = 0.12; return lp(P(np.sin(2 * np.pi * 175 * tt(d)) * env(d, 0.008, 12), lp(noise(d), 700) * env(d, 0.008, 22) * 0.5), 900)
def ching(): return lp(P(clink(79, 1.0) * 0.6, pad0(clink(84, 1.0) * 0.4, 0.07)), 2400)

def paper(d=0.22): return lp(bp(noise(d), 500, 2400) * ar(d, 0.015, 0.12), 2600) * 0.5
def drain(d=1.8): t = tt(d); fr = 260 - 140 * (t / d); return lp(sweep(fr, d) * 0.5 + bp(noise(d), 200, 700) * 0.3, 700) * ar(d, 0.15, 0.5) * 0.6
def coinslide(d=0.35): return lp(P(clink(86, 0.3) * 0.5, bp(noise(d), 600, 2200) * ar(d, 0.02, 0.2) * 0.3), 2600)
def boop(): return pop(300, 180, 0.2)
def shimmer(): return lp(P(clink(84, 1.6) * 0.4, pad0(clink(88, 1.6) * 0.35, 0.12), pad0(clink(91, 1.6) * 0.3, 0.24), pad0(clink(96, 1.6) * 0.25, 0.36)), 3000)
def birds(d):
    y = np.zeros(int(d * SR)); t = 0.4
    while t < d - 0.4:
        n = int(0.09 * SR); tw = np.sin(2 * np.pi * np.cumsum(2600 + 700 * np.sin(np.linspace(0, 9, n))) / SR) * ar(0.09, 0.015, 0.05)
        i = int(t * SR); y[i:i + n] += lp(tw, 3400) * 0.3; t += 0.6 + rng.random() * 1.2
    return y



def strings(ms, d, a=0.9, r=1.2, fc=900):     # low string section: saw-ish partials, slow bow, slight vibrato
    t = tt(d); out = np.zeros(len(t))
    for m in ms:
        for det in (-0.004, 0.0, 0.005):
            fr = note(m) * (1 + det) * (1 + 0.003 * np.sin(2 * np.pi * 5.0 * t + m)); ph = 2 * np.pi * np.cumsum(fr) / SR
            out += sum(np.sin(k * ph) / k for k in range(1, 7))
    return lp(out, fc) * ar(d, a, r) / (3 * len(ms))
def timp(f0=73, d=1.2):
    t = tt(d); return lp(P(sweep(f0 * (1 + 0.08 * np.exp(-t * 20)), d) * env(d, 0.008, 5), lp(noise(d), 300) * env(d, 0.008, 25) * 0.5), 500)
def roll(d, f0=73, a0=0.15, a1=1.0):
    y = np.zeros(int(d * SR) + SR); t = 0.0
    while t < d:
        g = a0 + (a1 - a0) * (t / d) ** 1.5; h = timp(f0, 0.5) * g * (0.8 + 0.4 * rng.random()); i = int(t * SR); y[i:i + len(h)] += h; t += 0.065
    return y
def jet(d=2.6, rise=True):                     # airliner pass: low roar, slow swell (no whine above 1.5 kHz)
    u = np.linspace(0, 1, int(d * SR)); x = lp(noise(d), 900) * 0.7 + bp(noise(d), 120, 400)
    return lp(x, 1200) * (np.sin(np.pi * u) ** 1.2 if rise else (1 - u) ** 1.5) * 0.6
def rumble(d): t = tt(d); return lp(noise(d), 160) * (0.7 + 0.3 * np.sin(2 * np.pi * 4.5 * t)) * ar(d, 0.2, 0.3)
def whir(d): t = tt(d); return lp(bp(noise(d), 250, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 28 * t)), 900) * ar(d, 0.05, 0.1) * 0.6
def water(d): return lp(noise(d), 350) * ar(d, 0.3, 0.3) * 0.6
def wind(d): t = tt(d); return lp(noise(d), 300) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.2 * t)) * ar(d, 0.5, 0.5)


def waves(d):                      # soft surf: low-passed noise with slow swells
    t = tt(d); return lp(noise(d), 420) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.13 * t) ** 2) * ar(d, 0.6, 0.6)
def gulls(d, n=3, seed=0):         # distant gulls, very soft, low-passed
    y = np.zeros(int(d * SR)); r = np.random.default_rng(seed)
    for k in range(n):
        t0 = 0.5 + r.random() * max(0.1, d - 1.5); m = int(0.28 * SR); u = np.linspace(0, 1, m)
        fr = 1500 - 500 * u + 120 * np.sin(2 * np.pi * 9 * u); c = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * u) ** 2
        i = int(t0 * SR); y[i:i + m] += lp(c, 2200) * 0.35
    return y
def horn(d=1.6):                   # far ship horn: low, slow attack, under the speech band
    t = tt(d); x = sum(np.sin(2 * np.pi * 73.4 * k * t) / k for k in (1, 2)); return lp(x, 240, 4) * ar(d, 0.25, 0.6) * 0.7
def knock(): d = 0.16; t = tt(d); return lp(P(sweep(130 * (1 + 0.5 * np.exp(-t * 40)), d) * env(d, 0.008, 12), lp(noise(d), 600) * env(d, 0.008, 25) * 0.5), 700)
def engine(d): t = tt(d); return lp(sweep(np.full(len(t), 42.0), d) * (0.7 + 0.3 * np.sin(2 * np.pi * 7 * t)) + lp(noise(d), 200) * 0.5, 260) * ar(d, 0.3, 0.5)
def scribble(d=0.35): return lp(bp(noise(d), 600, 1800) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 9 * tt(d)))), 1100) * ar(d, 0.02, 0.1) * 0.4

def hum(d): t = tt(d); return lp(np.sin(2 * np.pi * 60 * t) * 0.6 + np.sin(2 * np.pi * 120 * t) * 0.3 + bp(noise(d), 100, 300) * 0.15, 260) * ar(d, 0.2, 0.2)
def zap(d=0.6): t = tt(d); fr = 180 + 300 * (t / d) ** 0.5; return lp(sweep(fr, d) * (0.5 + 0.5 * np.sin(2 * np.pi * 40 * t)) * 0.6 + bp(noise(d), 300, 1200) * 0.3, 1300) * ar(d, 0.02, 0.3)
def piano(m, d=0.35): return lp(marimba(m, d) + 0.3 * pz(m, d, 1400), 1500)


def gag(d=0.55):                  # cartoon "hurk": a falling, bubbly low formant (no realism)
    t = tt(d); fr = 210 - 120 * (t / d) ** 0.7; x = np.tanh(2 * sweep(fr, d)) * (0.6 + 0.4 * np.sin(2 * np.pi * 17 * t))
    return lp(x * 0.5 + bp(noise(d), 200, 700) * 0.35 * (0.5 + 0.5 * np.sin(2 * np.pi * 11 * t)), 1100) * ar(d, 0.02, 0.2) * 0.7
def splat(): d = 0.16; t = tt(d); return lp(P(sweep(150 * (1 + 0.6 * np.exp(-t * 35)), d) * env(d, 0.008, 10), lp(noise(d), 800) * env(d, 0.008, 16) * 0.6), 1000)
def plop(): return P(lp(pop(240, 90, 0.22), 700), pad0(lp(bp(noise(0.3), 300, 1400) * ar(0.3, 0.01, 0.25), 1500) * 0.4, 0.04))
def squawk(d=0.32):
    t = tt(d); fr = 640 + 260 * np.sin(2 * np.pi * 3 * t / d) * np.exp(-t * 4); x = np.tanh(2.5 * sweep(fr, d)) + 0.3 * bp(noise(d), 600, 1800)
    return lp(x, 1800) * ar(d, 0.012, 0.12) * 0.5
def chew(): d = 0.09; return lp(bp(noise(d), 250, 900) * ar(d, 0.012, 0.05), 900) * 0.5
def flap(): d = 0.22; return lp(noise(d), 380) * ar(d, 0.015, 0.16) * 0.8
def crackle(d):
    y = lp(noise(d), 500) * 0.18; t = 0.05
    while t < d - 0.05:
        c = lp(bp(noise(0.015), 500, 2200) * env(0.015, 0.003, 6), 2200) * (0.3 + 0.5 * rng.random()); i = int(t * SR); y[i:i + len(c)] += c[: max(0, len(y) - i)]; t += 0.05 + rng.random() * 0.25
    return y * ar(d, 0.3, 0.3)
def brass(ms, d, a=0.35, r=0.6, fc=650):    # low brass swell: bright partials, slow attack, low-passed (under the speech band)
    t = tt(d); out = np.zeros(len(t))
    for m in ms:
        ph = 2 * np.pi * note(m) * t; out += sum(np.sin(k * ph) / k ** 0.8 for k in range(1, 8))
    return lp(out, fc) * ar(d, a, r) / len(ms)



T0 = lambda fr: fr / 30
def hp(x, fc, o=2): return sosfilt(butter(o, fc / (SR / 2), 'high', output='sos'), x)
def kick(): d = 0.32; t = tt(d); return P(sweep(45 + 85 * np.exp(-t * 28), d) * env(d, 0.002, 6), hp(noise(0.012), 2500) * env(0.012, 0.0005, 6) * 0.25)
def clap():
    d = 0.22; y = np.zeros(int(d * SR))
    for k, o in enumerate((0.0, 0.012, 0.024)):
        b = bp(noise(0.05), 900, 6000) * env(0.05, 0.001, 9) * (0.6 + 0.2 * k); i = int(o * SR); y[i:i + len(b)] += b
    return y + bp(noise(d), 1200, 5000) * env(d, 0.002, 10) * 0.4
def hat(open_=False): d = 0.16 if open_ else 0.05; return hp(noise(d), 7000, 2) * env(d, 0.001, 4 if open_ else 14) * 0.6
def madal(hi=True): d = 0.22; t = tt(d); f0 = 180 if hi else 95; return lp(P(sweep(f0 * (1 + 0.35 * np.exp(-t * 35)), d) * env(d, 0.002, 9), bp(noise(d), 300, 2500) * env(d, 0.002, 22) * 0.4), 3000)
def bass(m, d=0.3): t = tt(d); x = np.sin(2 * np.pi * note(m) * t) + 0.35 * np.sin(4 * np.pi * note(m) * t) + 0.12 * np.sin(6 * np.pi * note(m) * t); return lp(x, 900) * env(d, 0.004, 3.5)
def flute(m, d, vib=0.012):
    t = tt(d); fr = note(m) * (1 + vib * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t / 0.2)); ph = 2 * np.pi * np.cumsum(fr) / SR
    x = np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.06 * np.sin(3 * ph); br = bp(noise(d), note(m) * 0.9, note(m) * 3) * 0.12
    return (x + br) * ar(d, 0.04, min(0.15, d * 0.4))
def kettle(d): t = tt(d); return lp(bp(noise(d), 200, 900) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 7 * t + np.sin(2 * np.pi * 1.3 * t)))), 900) * ar(d, 0.3, 0.3) * 0.5
def turbo(d, f0, f1): t = tt(d); fr = f0 + (f1 - f0) * (t / d) ** 1.2; return lp(sweep(fr, d) * 0.5 + sweep(fr * 2.01, d) * 0.2 + bp(noise(d), 300, 1800) * 0.25, 2400) * ar(d, 0.1, 0.2)
def heart(): return P(sub(0.25, 60, 45) * 0.8, pad0(sub(0.25, 55, 42) * 0.6, 0.26))
def riser(d): t = tt(d); u = t / d; return hp(noise(d), 1500) * u ** 2 * 0.5 + sweep(200 + 1200 * u ** 2, d) * 0.08 * u
def sparkle(): return hp(P(clink(96, 0.8) * 0.6, pad0(clink(100, 0.8) * 0.4, 0.06), pad0(clink(103, 0.9) * 0.3, 0.12)), 2500)
def swoosh(d=0.4, lo=400, hi=6000):
    n = int(d * SR); x = noise(d); u = np.linspace(0, 1, n); y = np.zeros(n); blk = 512
    for s0 in range(0, n, blk):
        fc = lo * (hi / lo) ** np.sin(np.pi * u[s0] * 0.5); y[s0:s0 + blk] = bp(x[s0:s0 + blk], fc * 0.6, min(fc * 1.6, 15000), 1)
    return hp(y * np.sin(np.pi * u) ** 1.3, 3200, 3)


T0 = lambda fr: fr / 30
# ---------------- arrangement ----------------
SECT = [(0.0, T0(110), "hook"), (T0(110), T0(262), "lineup"), (T0(262), T0(277), "drop"), (T0(277), T0(432), "mech"), (T0(432), T0(483), "dizzy"),
        (T0(483), T0(585), "eye"), (T0(585), T0(622), "red"), (T0(622), DUR + 0.01, "end")]
PROG = [38, 38, 34, 33]                                   # Dm Dm Bb A per bar (sly minor)
M = np.zeros((2, NX))
for k in range(96):
    t = k * E8; sec = next(n for a0, b0, n in SECT if a0 <= t + 1e-6 < b0); bar, e = k // 8, k % 8; root = PROG[bar % 4]; pan = 0.25 * np.sin(k * 0.7)
    if sec == "drop":
        if e % 2 == 0: place(M, hp(tock(84, 0.1), 1500), t, 0.3, 0.1)
        continue
    full = sec in ("lineup", "mech", "end")
    # plucked-bass ostinato (the sly walk): root, -, fifth, octave-ish
    if e in (0, 3, 5, 6) and sec != "eye": place(M, P(bass(root - 12 + [0, 0, 0, 7, 0, 10, 12, 0][e], E8 * 1.3) * 0.7, pz(root + [0, 0, 0, 7, 0, 10, 12, 0][e], E8 * 1.6, 1400) * 0.5), t, 0, 0.42)
    if sec == "eye":                                       # heartbeat build: lub-dub on every 2nd eighth (the camera pulses with it), crescendo into रातो
        cr = (t - T0(483)) / (T0(585) - T0(483))
        if e % 2 == 0: place(M, P(kick() * 0.9, sub(0.3, 58, 44) * 0.5), t, 0, 0.32 + 0.3 * cr); place(M, kick() * 0.6, t + 0.17, 0, 0.22 + 0.22 * cr)
        place(M, hat(), t, 0.3, 0.05 + 0.1 * cr)
        if e % 2 == 1: place(M, pz(root + 24 + [0, 3, 7, 10][(e // 2) % 4], 0.2, 2200), t, pan, 0.08 + 0.12 * cr)
        continue
    if sec == "dizzy":
        if e in (0, 4): place(M, kick(), t, 0, 0.45)
        if e % 2 == 1: place(M, lp(marimba(root + 24 + [0, 3, 7, 10][(e // 2) % 4], 0.3), 2600), t, pan * 2, 0.14)
        continue
    if e in (0, 4) or (full and e == 6): place(M, kick(), t, 0, 0.55)
    if e in (2, 6) and full: place(M, clap(), t, -0.1, 0.2)
    place(M, hat(e == 7), t, 0.3, (0.17 if e % 2 else 0.09) * (1 if full else 0.7))
    if sec in ("hook", "end", "lineup"): place(M, hp(tock(84 if e % 2 else 79, 0.08), 1500), t + E8 / 2, -0.3, 0.07)
    if e == 7 and bar % 2 == 1: place(M, madal(True), t, -0.3, 0.3); place(M, madal(False), t + E8 / 2, -0.3, 0.3)
    if sec == "mech" and e % 2 == 0: place(M, pz(root + 24 + [0, 3, 7, 10][e // 2], 0.25, 2200), t, pan, 0.18)
    if sec == "end" and e in (1, 4, 6): place(M, lp(marimba(root + 24 + [0, 3, 7][e % 3], 0.3), 2600), t, pan, 0.12)
# thin colour pads (high voicing, no low mud)
for a0, b0, n in SECT:
    if n in ("lineup", "mech", "end", "hook"): place(M, hp(trem([62, 65, 69], b0 - a0 + 0.3, 5.0), 1800), a0, 0, 0.05)
    if n == "eye": place(M, hp(trem([62, 65, 70], b0 - a0 + 0.2, 9.0), 1600), a0, 0, 0.08)
# the sly reed lick in the narration gaps (s): 3.02, 7.26, 8.84, 10.04, 15.75, 20.2, 24.18
for p0, lk in [(7.28, [69, 67, 65]), (20.22, [62, 65, 67]), (24.2, [69, 70, 69])]:   # (3.04 gap now holds the dun-dun)
    for j, m in enumerate(lk): place(M, lp(clar(m, 0.14 if j < 2 else 0.3), 2400), p0 + j * 0.1, -0.2, 0.22)
# the drop: low drone + a riser into the THC hit; the hit; the red hit
a, b = T0(262), T0(277); place(M, lp(pad([26, 33], b - a + 0.4, 0.05, 0.3, 300), 400), a, 0, 0.05); place(M, riser(b - a), a, 0, 0.06)
place(M, P(kick() * 1.3, timp(41, 1.4), sub(1.4, 58, 34) * 0.8), T0(277) - 0.02, 0, 0.42)
place(M, riser(T0(585) - T0(555)), T0(555), 0, 0.12)
place(M, P(kick() * 1.3, timp(43, 1.2), sub(1.2, 60, 36) * 0.9), T0(585) - 0.02, 0, 0.5)
place(M, P(kick() * 1.1, timp(45, 0.8)), T0(432) - 0.01, 0, 0.3)
place(M, P(brass([38, 45], 0.24, 0.02, 0.1, 520), pad0(brass([37, 44], 0.3, 0.02, 0.18, 520), 0.3)), 3.06, 0, 0.26)          # dun-dun into the lineup (in the pause)

X = np.zeros((2, NX))
for a0, b0, n in SECT:
    if n in ("hook", "lineup", "dizzy", "red", "end", "drop"): place(X, lp(P(kettle(b0 - a0 + 0.4) * 0.5, murmur(b0 - a0 + 0.4) * 0.6, street(b0 - a0 + 0.4) * 0.3), 800), a0, -0.2, 0.06, "stall ambience" if n == "hook" else None)
    if n in ("mech", "eye"): place(X, room(b0 - a0 + 0.3), a0, 0, 0.05)
for fr in (40, 200, 520, 700, 760): place(X, hp(clink(91, 0.4), 1500), T0(fr), 0.5, 0.05)
EV = [(6, "? pop", lambda: hp(pop(700, 300), 600), 0.12), (96, "cloud flies off", lambda: swoosh(0.45, 400, 5000), 0.1), (103, "whip", lambda: swoosh(0.28), 0.12),
      (148, "point tick", lambda: tap(), 0.16), (178, "whip", lambda: swoosh(0.33), 0.14), (211, "thumb tink", lambda: hp(tink(), 1500), 0.1), (236, "whip", lambda: swoosh(0.33), 0.14),
      (243, "shrug boing", lambda: boing(0.45), 0.12), (262, "spot off", lambda: clunk(0.35), 0.14), (277, "spot snap + ding", lambda: P(clack(), hp(ding(84), 1200) * 0.8), 0.18),
      (288, "glint", lambda: sparkle(), 0.1), (314, "dive", lambda: swoosh(0.5, 300, 7000), 0.12), (335, "THC docks", lambda: P(*[pad0(hp(pop(820 + 60 * i, 420, 0.08), 800), 0.1 * i) for i in range(4)]), 0.1), (340, "blood rush", lambda: lp(P(inflate(1.2) * 0.8, bp(noise(1.2), 150, 600) * ar(1.2, 0.5, 0.5) * 0.6), 1200), 0.14),
      (348, "rubber stretch", lambda: lp(inflate(0.6), 900), 0.16), (357, "valves turn", lambda: lp(creak(0.4), 900), 0.1), (384, "tilt", lambda: swoosh(0.3, 300, 4000), 0.08),
      (403, "needle drop", lambda: P(deflate(0.45), *[pad0(hp(tock(86 - 2 * i, 0.06), 900) * (1 - 0.08 * i), 0.045 * i) for i in range(8)]), 0.16), (416, "needle stop", lambda: clunk(0.3), 0.1), (440, "stars", lambda: sparkle(), 0.1), (446, "bench grab", lambda: thunk(), 0.14),
      (475, "into the eye", lambda: swoosh(0.32, 300, 6000), 0.08), (585, "red thump", lambda: P(sub(0.5, 62, 40), thunk(80, 0.5)), 0.2), (626, "bubble pop", lambda: hp(pop(700, 300), 600), 0.12),
      (648, "strike + pop", lambda: P(swoosh(0.25, 700, 7000), pad0(hp(pop(760, 320), 600), 0.05)), 0.12), (672, "strike", lambda: swoosh(0.25, 700, 7000), 0.12), (694, "bubble pop", lambda: hp(pop(820, 360), 600), 0.14),
      (762, "phone taps", lambda: P(tap(), pad0(tap(), 0.16), pad0(tap(), 0.3)), 0.1), (786, "tag whoosh", lambda: swoosh(0.4, 500, 8000), 0.12), (798, "tag ding", lambda: hp(ding(88), 1500), 0.12),
      (810, "whip-zoom (loop)", lambda: swoosh(0.42, 300, 7000), 0.1)]
for fr, name, fn, g in EV: place(X, fn(), T0(fr) - 0.01, 0.3 * np.sin(fr), g, name)

def reverb(x, d=2.0, wet=0.25, decay=3.0):
    t = tt(d); out = x.copy()
    for ch in range(2):
        ir = rng.standard_normal(len(t)) * np.exp(-t * decay); ir = lp(ir, 9000); ir /= np.sqrt(np.sum(ir ** 2)); out[ch] += wet * fftconvolve(x[ch], ir)[: x.shape[1]]
    return out
M = reverb(M, 1.2, 0.14, 4.0); X = reverb(X, 0.6, 0.08, 6.0)
for ch in range(2):
    M[ch] = M[ch] - 0.35 * bp(M[ch], 350, 4000)
    X[ch] = lp(X[ch], 10000); X[ch] = X[ch] - 0.3 * bp(X[ch], 700, 3000)
# loop: wrap the 4 s tail onto the start (all filters ran before the wrap), no fade at the end
def wrap(x): y = x[:, :N].copy(); y[:, : NX - N] += x[:, N:]; return y
M = wrap(M); X = wrap(X)
def save(name, x):
    x = x / max(1e-9, np.abs(x).max()) * 0.9
    with wave.open(name, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x.T * 32767).astype('<i2').tobytes())
save('music.wav', M); save('sfx.wav', X)
json.dump(CUES, open('work/sfx_cues.json', 'w'), ensure_ascii=False, indent=0)
mm = M.mean(0); pk = np.abs(mm).max()
for a0, b0, name in SECT:
    s = mm[int(a0 * SR): int(min(b0, DUR) * SR)]; print(f"music {name:8s} {a0:5.1f}-{min(b0, DUR):5.1f}s {20 * np.log10(np.sqrt(np.mean(s ** 2)) / pk + 1e-9):6.1f} dB")
