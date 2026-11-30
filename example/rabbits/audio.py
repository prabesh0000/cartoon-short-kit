# rabbits (English, YouTube): "The Woman Who Gave Birth to Rabbits" 38.0 s, loops. From example/thc/audio.py (reference-study sound).
# Playful-eerie Baroque: harpsichord motif + low pizzicato + ticks in D minor at 101 bpm (128 eighths = 16 bars = the loop);
# builds like a rumour spreading (lines 3), turns suspicious for the doubter, night tremolo strings in London, a near-silent drop on
# "the rabbits stopped", a tiptoe staccato for the porter, hits on the GENUINE seal, "confessed" and FOOLED. Candle crackle + room tone.
import numpy as np, wave, json
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
DUR = 1140 / 30
N = int(round(DUR * SR)); NX = N + 4 * SR
rng = np.random.default_rng(1726)
NY = SR / 2 - 100
E8 = DUR / 128                       # 128 eighths = 16 bars = the loop length (101 bpm)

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
def harp(m, d=0.35):               # harpsichord: two slightly detuned bright plucks + a quill click, low-passed under 4 kHz
    return lp(P(pz(m, d, 3200) * 0.6, pz(m + 12, d * 0.7, 3600) * 0.25, hp(noise(0.012), 2000) * env(0.012, 0.001, 6) * 0.3), 4200) * ar(d, 0.003, d * 0.5)
def crackle2(d): return crackle(d)
def clop(): d = 0.12; t = tt(d); return lp(P(sweep(260 * (1 + 0.4 * np.exp(-t * 40)), d) * env(d, 0.004, 14), bp(noise(d), 600, 2400) * env(d, 0.004, 26) * 0.5), 3000)
def gasp(d=0.5): return bp(noise(d), 700, 2600) * ar(d, 0.05, 0.3) * np.linspace(1, 0.4, int(d * SR)) * 0.5
SECT = [(0.0, T0(91), "hook"), (T0(91), T0(226), "village"), (T0(226), T0(418), "rumour"), (T0(418), T0(557), "doubt"), (T0(557), T0(672), "london"),
        (T0(672), T0(754), "drop"), (T0(754), T0(873), "sneak"), (T0(873), T0(962), "confess"), (T0(962), T0(1087), "fooled"), (T0(1087), DUR + 0.01, "tease")]
PROG = [38, 38, 34, 33, 38, 41, 34, 33]               # Dm Dm Bb A | Dm F Bb A (two-bar cells)
MOTIF = [0, 3, 7, 12, 10, 7, 3, 7]                     # the sly harpsichord arpeggio (minor)
M = np.zeros((2, NX))
for k in range(128):
    t = k * E8; sec = next(n for a0, b0, n in SECT if a0 <= t + 1e-6 < b0); bar, e = k // 8, k % 8; root = PROG[bar % 8]; pan = 0.25 * np.sin(k * 0.7)
    prog = (t - T0(226)) / (T0(418) - T0(226))
    if sec == "drop":
        if t < T0(714):
            if e % 2 == 0: place(M, harp(root + 24 + MOTIF[e], 0.3), t, pan, 0.12)
        elif e % 2 == 0: place(M, hp(tock(84, 0.08), 1500), t, 0.3, 0.06)
        continue
    # pizzicato bass walk on every bar
    if e in (0, 3, 5): place(M, P(bass(root - 12 + [0, 0, 0, 7, 0, 10, 0, 0][e], E8 * 1.2) * 0.6, pz(root + [0, 0, 0, 7, 0, 10, 0, 0][e], E8 * 1.4, 1400) * 0.6), t, 0, 0.36)
    if sec == "sneak":                                   # tiptoe: staccato pizz on every eighth, a tick off-beat, no kick
        place(M, pz(root + 12 + [0, 7, 3, 7][e % 4], 0.12, 1800), t, pan, 0.2); place(M, hp(tock(86, 0.05), 1500), t + E8 / 2, -0.3, 0.07); continue
    if sec == "confess":
        if e == 0: place(M, lp(strings([root + 12, root + 15, root + 19], E8 * 8 + 0.2, 0.3, 0.6, 1100), 1100), t, 0, 0.16)
        if e % 2 == 0: place(M, harp(root + 24 + MOTIF[e], 0.5), t, pan, 0.12)
        continue
    # the harpsichord motif (eighths; 16ths while the rumour spreads)
    if sec in ("hook", "village", "fooled", "tease") or (sec == "rumour") or (sec == "london" and e % 2 == 0) or (sec == "doubt" and e % 4 == 0):
        place(M, harp(root + 24 + MOTIF[e], 0.3), t, pan, 0.16 if sec != "doubt" else 0.12)
        if sec == "rumour" and prog > 0.45: place(M, harp(root + 36 + MOTIF[(e + 2) % 8], 0.18), t + E8 / 2, -pan, 0.08 + 0.06 * prog)
    # rhythm
    if sec in ("rumour", "fooled", "tease", "village", "hook"):
        if e in (0, 4) and sec != "hook": place(M, kick(), t, 0, 0.45 if sec != "village" else 0.32)
        if e in (2, 6) and (sec in ("fooled",) or (sec == "rumour" and prog > 0.3)): place(M, clap(), t, -0.1, 0.11)
        place(M, hat(e == 7 and sec == "fooled"), t, 0.3, (0.12 if e % 2 else 0.06) * (1 + (prog if sec == "rumour" else 0.3)))
        if sec in ("hook", "village"): place(M, hp(tock(84 if e % 2 else 79, 0.07), 1500), t + E8 / 2, -0.3, 0.06)
    if sec == "doubt":
        if e == 0: place(M, kick(), t, 0, 0.35)
        place(M, hp(tock(80, 0.07), 1500), t, 0.3, 0.07)
    if sec == "london":
        if e in (0, 4): place(M, kick() * 0.6, t, 0, 0.3)
        place(M, hat(), t, 0.3, 0.05)
# pads: thin, high, never mud; tremolo for the night and the doubt
for a0, b0, n in SECT:
    if n in ("london", "doubt"): place(M, hp(trem([62, 65, 69], b0 - a0 + 0.3, 6.0), 1500), a0, 0, 0.08)
    if n in ("village", "fooled"): place(M, hp(pad([69, 74, 77], b0 - a0 + 0.3, 0.6, 0.6, 5000), 2400), a0, 0, 0.05)
# sly reed licks in the narration gaps (s): 2.46-3.04, 6.96-7.52, 13.3-13.9, 17.98-18.56, 24.32-25.12, 31.32-32.08
for p0, lk in [(2.5, [62, 65, 69]), (7.0, [69, 67, 65]), (13.34, [65, 64, 62]), (18.0, [62, 61, 62]), (31.36, [69, 70, 69])]:
    for j, m in enumerate(lk): place(M, lp(clar(m, 0.13 if j < 2 else 0.24), 2400), p0 + j * 0.1, -0.2, 0.2)
# drop + hits
a, b = T0(714), T0(754); place(M, lp(pad([26, 33], b - a + 0.3, 0.1, 0.3, 320), 420), a, 0, 0.07)
place(M, riser(T0(389) - T0(360)), T0(360), 0, 0.08); place(M, P(kick() * 1.2, timp(41, 1.2), sub(1.0, 58, 36) * 0.7), T0(389) - 0.02, 0, 0.42)
place(M, P(kick() * 1.1, timp(43, 0.9)), T0(834) - 0.01, 0, 0.36); place(M, P(timp(38, 1.2), sub(1.0, 55, 34) * 0.6), T0(928) - 0.01, 0, 0.36)
place(M, riser(T0(1021) - T0(995)), T0(995), 0, 0.08); place(M, P(kick() * 1.3, timp(41, 1.4), sub(1.2, 58, 34) * 0.8), T0(1021) - 0.02, 0, 0.45)
place(M, P(brass([38, 45], 0.24, 0.02, 0.1, 520), pad0(brass([37, 44], 0.3, 0.02, 0.18, 520), 0.3)), 24.4, 0, 0.22)     # dun-dun before the porter

X = np.zeros((2, NX))
for a0, b0, n in SECT:
    if n in ("hook", "village", "rumour", "doubt", "tease"): place(X, lp(P(crackle2(b0 - a0 + 0.4) * 0.6, room(b0 - a0 + 0.4) * 0.5), 2500), a0, -0.2, 0.06, "candle + room" if n == "hook" else None)
    if n in ("london", "drop", "sneak", "confess", "fooled"): place(X, lp(P(room(b0 - a0 + 0.4) * 0.6, wind(b0 - a0 + 0.4) * 0.3), 1200), a0, 0.2, 0.05)
for i in range(8): place(X, lp(clop(), 2600), T0(320) + i * 0.17 * (1 + 0.3 * i / 8), 0.4, 0.06)
for i in range(14): place(X, lp(clop(), 2600), T0(557) + i * 0.17 + 0.04 * (i % 2), 0.3, 0.07)
place(X, lp(rumble(1.0), 400), T0(320), 0.3, 0.08); place(X, lp(rumble(1.6), 400), T0(557), 0.3, 0.08)
for i, fr in enumerate([760, 774, 788, 802, 816]): place(X, lp(creak(0.25), 900), T0(fr), -0.2, 0.06 + 0.01 * i)
EV = [(40, "faint thump", lambda: P(thunk(85, 0.45), lp(noise(0.3), 500) * env(0.3, 0.01, 10) * 0.4), 0.16), (12, "gasp", lambda: gasp(0.4), 0.06),
      (108, "crane air", lambda: lp(whoosh(0.9, 150, 900), 1500), 0.08), (124, "board swings", lambda: P(lp(creak(0.4), 900), pad0(clack(), 0.05)), 0.12),
      (170, "into the window", lambda: swoosh(0.35, 400, 6000), 0.08), (194, "peek pop", lambda: boing(0.4), 0.1), (238, "magnifier tink", lambda: hp(tink(), 1500), 0.08),
      (280, "letter flutter", lambda: paper(0.25), 0.1), (290, "letter flutter", lambda: paper(0.22), 0.1), (300, "letter at us", lambda: swoosh(0.3, 500, 7000), 0.1),
      (309, "whip", lambda: swoosh(0.3), 0.12), (345, "coach door", lambda: lp(creak(0.35), 900), 0.1), (352, "grand arrival", lambda: sparkle(), 0.1),
      (378, "stamp lift", lambda: swoosh(0.25, 300, 3000), 0.08), (389, "GENUINE stamp", lambda: P(thunk(70, 0.5), clunk(0.4)), 0.2),
      (446, "doubt ding", lambda: hp(ding(84), 1500), 0.08), (475, "whip", lambda: swoosh(0.3), 0.12), (496, "whisper", lambda: whisper(0.5), 0.08), (527, "? ding", lambda: hp(ding(86), 1500), 0.1),
      (612, "quill notes", lambda: scribble(0.5), 0.08), (640, "quill notes", lambda: scribble(0.4), 0.08), (726, "glances", lambda: P(tap(), pad0(tap(), 0.25)), 0.06),
      (828, "door creak", lambda: lp(creak(0.5), 900), 0.1), (834, "caught + ears pop", lambda: P(clack(), pad0(boing(0.4), 0.06)), 0.16),
      (882, "quill scratch", lambda: scribble(1.0), 0.1), (916, "signature", lambda: scribble(0.3), 0.1), (927, "jaw-drop gasp", lambda: gasp(0.5), 0.06),
      (1021, "FOOLED stamp", lambda: P(thunk(70, 0.5), clunk(0.4)), 0.2), (1050, "glint", lambda: sparkle(), 0.08), (1080, "whip (loop)", lambda: swoosh(0.35, 300, 7000), 0.1)]
for fr, name, fn, g in EV: place(X, fn(), T0(fr) - 0.01, 0.3 * np.sin(fr), g, name)

def reverb(x, d=2.0, wet=0.25, decay=3.0):
    t = tt(d); out = x.copy()
    for ch in range(2):
        ir = rng.standard_normal(len(t)) * np.exp(-t * decay); ir = lp(ir, 9000); ir /= np.sqrt(np.sum(ir ** 2)); out[ch] += wet * fftconvolve(x[ch], ir)[: x.shape[1]]
    return out
M = reverb(M, 1.4, 0.16, 3.6); X = reverb(X, 0.6, 0.08, 6.0)
for ch in range(2):
    M[ch] = M[ch] - 0.35 * bp(M[ch], 350, 4000)
    X[ch] = lp(X[ch], 10000); X[ch] = X[ch] - 0.3 * bp(X[ch], 700, 3000)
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
