# "गाँजा: राम्रो कि नराम्रो?" (ganja-kanuni): D minor courtroom-chase pulse at ~111 bpm that changes colour with each place.
# Sarangi + madal for 1973, plucked F-major lift for the farmer, the same groove in minor for the doctor (equal weight),
# a tip-of-the-scale pulse, a full REST under the rule book, sly reed for the jaywalkers, an open lift for Gandaki,
# a chase that stops dead on "नकाट", noir archive, a rest on the last "किन", loop-exact. No ambience beds, no low plucks.
import numpy as np, wave, json
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
TOTAL = 1429; DUR = TOTAL / 30
N = int(round(DUR * SR)); NX = N + 4 * SR
rng = np.random.default_rng(621)
NY = SR / 2 - 100
E8 = DUR / 176                       # 22 bars of 8 eighths = the whole reel (loop-exact), ~110.8 bpm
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


def sbass(m, d, a=0.015):           # round sine bass, 70-125 Hz, a touch of 2nd harmonic
    t = tt(d); fr = note(m); return (np.sin(2 * np.pi * fr * t) + 0.18 * np.sin(4 * np.pi * fr * t)) * ar(d, a, d * 0.5)
def lyre(m, d=0.6, g=1.0): return lp(pz(m, d, 1500), 2200) * g
def fdrum(low=True): return dhol(0.32, 92) if low else lp(dhol(0.16, 210), 1400) * 0.45
def clap(): d = 0.08; return lp(bp(noise(d), 800, 2400) * env(d, 0.008, 18), 2400) * 0.5
def sneeze(): # cartoon "ah-CHOO": rising breathy formant then a soft burst
    a = lp(bp(noise(0.35), 500, 1400), 1500) * ar(0.35, 0.15, 0.05) * 0.4
    b = lp(P(bp(noise(0.25), 400, 1800) * env(0.25, 0.01, 6), sweep(np.linspace(380, 200, int(0.25 * SR)), 0.25) * env(0.25, 0.01, 7) * 0.5), 1900) * 0.8
    return np.concatenate([a, b])


def sarangi(ms, ds, g=1.0):       # bowed line: slides between notes, slow vibrato, nasal but low-passed
    fr = np.concatenate([np.full(int(d * SR), note(m)) for m, d in zip(ms, ds)]); w = int(0.07 * SR)
    fr = np.convolve(np.pad(fr, (w, w), 'edge'), np.ones(w) / w, 'same')[w:-w]; d = len(fr) / SR; t = np.arange(len(fr)) / SR
    ph = 2 * np.pi * np.cumsum(fr * (1 + 0.007 * np.sin(2 * np.pi * 5.4 * t))) / SR
    x = sum(np.sin(h * ph) * a for h, a in [(1, 1), (2, .7), (3, .55), (4, .3), (5, .2), (6, .1)])
    return lp(x, 1700) * np.minimum(1, t / 0.09) * np.clip((d - t) / 0.25, 0, 1) * g * 0.5
def stamp(): return P(thunk(88, 0.45), pad0(paper(0.12) * 0.4, 0.01))
def shutter(d=0.42):              # rolling metal shutter: soft ratchet that ends in a clunk
    y = np.zeros(int((d + 0.45) * SR)); t = 0.0
    while t < d:
        h = lp(clack(), 800) * (0.25 + 0.45 * t / d); i = int(t * SR); y[i:i + len(h)] += h[: len(y) - i]; t += 0.036
    c = clunk(0.4); i = int(d * SR); y[i:i + len(c)] += c[: len(y) - i]; return y

M = np.zeros((2, NX))
SECT = [(0, 86, "hook"), (86, 298, "retro"), (298, 368, "stamps"), (368, 492, "farm"), (492, 588, "canada"), (588, 724, "doctor"),
        (724, 781, "thai"), (781, 806, "shut"), (806, 904, "scale"), (904, 938, "rest"), (938, 1026, "sly"), (1026, 1126, "gandaki"),
        (1126, 1158, "chase"), (1158, 1270, "sign"), (1270, 1385, "archive"), (1385, 1403, "rest2"), (1403, TOTAL + 200, "cta")]
def sect(t): fr = t * 30; return next(s for s in SECT if s[0] <= fr < s[1])[2]
DM = [(38, [62, 65, 69]), (34, [62, 65, 70]), (36, [64, 67, 72]), (33, [61, 64, 69])]
FM = [(41, [65, 69, 72]), (36, [64, 67, 72]), (38, [62, 65, 69]), (34, [62, 65, 70])]
ARP = [0, 2, 1, 2, 0, 2, 1, 2]
PADS = {"hook": ([50, 57, 62], .24, 640), "retro": ([50, 57, 62], .16, 560), "stamps": ([38, 45, 50], .28, 420), "farm": ([53, 60, 65], .2, 640), "canada": ([53, 60, 65, 69], .25, 700),
        "doctor": ([50, 57, 62, 65], .22, 620), "thai": ([53, 60, 65, 69], .24, 700), "shut": ([39, 46, 51], .26, 460), "scale": ([50, 56, 62], .24, 520), "rest": ([38, 50], .1, 300), "sly": ([50, 57], .14, 460),
        "gandaki": ([53, 60, 65, 69], .3, 760), "chase": ([50, 57, 62], .3, 700), "sign": ([50, 57, 60], .16, 520), "archive": ([38, 45, 50, 53], .3, 420), "rest2": ([38, 50], .1, 300), "cta": ([50, 57, 62], .24, 600)}
for a, b, name in SECT:
    ms, g, fc = PADS[name]; d = (min(b, TOTAL + 60) - a) / 30 + 0.5; place(M, strings(ms, d, 0.2, 0.5, fc), a / 30, 0, g)
G = {"hook": .42, "retro": .46, "stamps": .4, "farm": .42, "canada": .52, "doctor": .42, "thai": .5, "scale": .36, "gandaki": .55, "chase": .6, "cta": .42}
k = 0; t = 0.0
while t < DUR + 1.9:
    name = sect(t % DUR if t >= DUR else t); bar = k // 8; e = k % 8
    root, ch = (FM if name in ("farm", "canada", "thai", "gandaki") else DM)[bar % 4]; g = G.get(name, .3)
    if name in ("hook", "farm", "canada", "doctor", "thai", "gandaki", "chase", "cta"):
        place(M, lyre(ch[ARP[e]] + (12 if e == 4 and name in ("canada", "gandaki", "thai") else 0), 0.45), t, 0.3 * np.sin(k * .7), g * .6)
        if e in (0, 3, 4, 6): place(M, fdrum(e in (0, 4)), t, 0, g * (.95 if e in (0, 4) else .6))
        if e in (0, 3, 6): place(M, sbass(root if root >= 38 else root + 12, E8 * (3 if e < 6 else 2) * .9), t, 0, g)
        if name in ("canada", "gandaki", "chase"): place(M, shaker(), t, .35, .1 if e % 2 else .06)
        if name == "chase": place(M, fdrum(False), t + E8 / 2, .2, .3)
    elif name == "retro":            # madal: dha - ti dha, light
        if e in (0, 3, 5): place(M, fdrum(e == 0), t, -.1, .46 if e == 0 else .34)
        if e in (0, 4): place(M, sbass(root if root >= 38 else root + 12, E8 * 3), t, 0, .3)
        if e % 2 == 0: place(M, lyre(ch[ARP[e]], .5), t, .3, .16)
    elif name == "stamps":
        if e % 2 == 0: place(M, sbass(38, E8 * 1.5), t, 0, .4)
        if e in (3, 7): place(M, fdrum(False), t, 0, .25)
    elif name == "scale":            # ticking weigh-in: bass quarters + rocking marimba
        if e % 2 == 0: place(M, sbass(38 + (bar % 2), E8 * 1.5), t, 0, .38); place(M, fdrum(e == 0), t, 0, .28)
        place(M, marimba([62, 65, 68, 65][k % 4], .35), t, .35 if k % 2 else -.35, .16)
    elif name in ("sly", "sign"):
        if e in (0, 3, 6): place(M, sbass([38, 41, 36][(0, 3, 6).index(e)] , E8 * 1.6), t, 0, .34)
        if e in (2, 6): place(M, clap(), t, .2, .12)
        if e % 2 == 1: place(M, marimba(ch[(k // 2) % 3] + 12, .35), t, -.3, .16)
    elif name == "archive":
        if e % 2 == 0: place(M, sbass(38 if bar % 2 == 0 else 39, E8 * 1.6), t, 0, .38)
        if e in (3, 6): place(M, marimba([74, 77, 76, 73][bar % 4], .5), t, .3, .17)
    t += E8; k += 1
S8 = E8
place(M, sarangi([62, 65, 67, 69, 67, 65], [S8*3, S8, S8*4, S8*4, S8*2, S8*2]), 96 / 30, -.25, .17)
place(M, sarangi([65, 64, 62, 57, 62], [S8*3, S8, S8*2, S8*3, S8*3]), 236 / 30, -.25, .15)
place(M, sarangi([69, 67, 65, 62], [S8*2, S8*2, S8*2, S8*4]), 1030 / 30, .25, .15)
place(M, P(*[pad0(clar(m, S8 * L), S8 * o) for m, L, o in [(62, .8, 0), (65, .8, 2), (68, 1.6, 3), (67, .8, 6), (65, .8, 7), (62, 1.6, 9)]]), 942 / 30, .2, .2)
for fr, ms in ((298, [38, 45]), (303, [38, 45]), (308, [38, 45, 50]), (362, [38, 45]), (788, [39, 46]), (906, [38, 45, 50]), (1241, [38, 45])):
    place(M, brass(ms, .8, .03, .5, 520), fr / 30, 0, .22); place(M, timp(73, 1.1), fr / 30, 0, .36)
place(M, roll(22 / 30, 73, .1, .8), 882 / 30, 0, .28)
place(M, brass([41, 48, 53, 57], 1.6, .4, .8, 600), 543 / 30, 0, .22)
place(M, P(brass([41, 48, 53], 1.4, .05, 1., 600), timp(73, 1.3)), 1094 / 30, 0, .26)
place(M, roll(40 / 30, 73, .06, .9), 1345 / 30, 0, .3)
place(M, P(timp(73, 1.4), brass([38, 45, 50], 1.0, .03, .6, 520)), 1403 / 30, 0, .36)

X = np.zeros((2, NX))
def sfx(sig, fr, g, name=None, pan=0):   # every cue peak-normalised, so g is its real level; range squeezed so soft cues still read
    sig = hp(sig, 70); sig = sig / (np.abs(sig).max() + 1e-9); g = 0.6 * g ** 0.55
    place(X, sig, fr / 30, pan, g, name)
for fr in (4, 14, 25, 36): sfx(creak(.3), fr, .1, "tug" if fr == 4 else None, .3 * (-1) ** fr)
sfx(clink(82, .4), 60, .1, "pan"); sfx(clink(78, .4), 72, .1, "pan 2")
for fr, nm in ((81, "whip lane"), (360, "whip farm"), (484, "whip canada"), (580, "whip clinic"), (716, "whip thai"), (1018, "whip gandaki")): sfx(lp(whip(.33), 1100), fr, .1, nm)
sfx(lp(whoosh(.36, 200, 1000), 1100), 196, .14, "crash push"); sfx(lp(shimmer(), 2600), 213, .1, "glint"); sfx(lp(whoosh(.8, 150, 700), 800), 240, .08, "track")
for fr in (298, 303, 308): sfx(stamp(), fr, .26, "stamp %d" % fr)
sfx(shutter(.38), 314, .2, "shutter"); sfx(lp(pop(360, 200), 1200), 324, .1, "peek"); sfx(lp(shutter(.14), 320), 357, .045, "shutter shut")
for i in range(6): sfx(coinslide(.3), 417 + 3 * i, .07, "coins" if i == 0 else None, .4 * (-1) ** i)
sfx(paper(.3), 445, .14, "sack"); 
for i in range(4): sfx(flap(), 452 + 4 * i, .07, "moth" if i == 0 else None, .3)
for i in range(16): sfx(coinslide(.25), 498 + 5 * i + int(2 * rng.random()), .05, "coin rain" if i == 0 else None, rng.uniform(-.5, .5))
for i in range(9): sfx(tock(76 + i, .1), 534 + 3 * i, .06, "counter" if i == 0 else None)
sfx(ding(79), 562, .12, "total")
sfx(lp(pop(420, 220), 1300), 656, .1, "brain"); sfx(lp(zap(.6), 1000), 671, .1, "static")
sfx(shutter(.3), 738, .14, "thai open"); sfx(ding(84), 740, .08, "open sign"); sfx(paper(), 762, .16, "page 2"); sfx(paper(), 769, .16, "page 3")
sfx(shutter(.18), 783, .24, "thai shut"); sfx(creak(.4), 838, .12, "tip 1"); sfx(creak(.4), 868, .12, "tip 2")
sfx(P(thunk(70, .6), clunk(.5)), 906, .34, "book"); sfx(boop(), 912, .08, "hop"); sfx(lp(pop(400, 240), 1300), 920, .08, "plant lands")
sfx(lp(whoosh(1.0, 120, 700), 800), 936, .1, "pull out"); sfx(tock(80, .12), 1010, .06, "blink")
for fr in (400, 613, 836, 1360): sfx(lp(whoosh(.3, 160, 800), 900), fr, .05, "push %d" % fr)
sfx(paper(.4), 1088, .16, "scroll"); sfx(ding(77), 1100, .07, "law")
for i in range(7): sfx(tap(), 1127 + 4.5 * i, .06, "steps" if i == 0 else None)
sfx(boing(.5), 1157, .16, "yank"); sfx(chalk(.22), 1184, .16, "tick 1"); sfx(ding(76), 1186, .06); sfx(chalk(.22), 1200, .16, "tick 2"); sfx(ding(79), 1202, .06)
sfx(P(chalk(.3), thunk(90, .4) * .5), 1240, .22, "cross"); sfx(deflate(.6), 1248, .09, "wilt")
sfx(paper(.3), 1286, .16, "file opens"); sfx(lp(rise(.7), 700), 1340, .07, "lean in"); sfx(P(clunk(.35), paper(.12)), 1403, .3, "file shut"); sfx(lp(pop(360, 220), 1200), 1411, .07, "brow")

def reverb(x, d=2.0, wet=0.25, decay=3.0):
    t = tt(d); out = x.copy()
    for ch in range(2):
        ir = rng.standard_normal(len(t)) * np.exp(-t * decay); ir = lp(ir, 5000); ir /= np.sqrt(np.sum(ir ** 2)); out[ch] += wet * fftconvolve(x[ch], ir)[: x.shape[1]]
    return out
M = reverb(M, 1.6, 0.22, 3.2); X = reverb(X, 1.0, 0.12, 4.5)
for ch in range(2):
    M[ch] = M[ch] - 0.55 * bp(M[ch], 700, 3500)            # dip the speech band
    X[ch] = lp(X[ch], 3600); X[ch] = X[ch] - 0.5 * bp(X[ch], 700, 3000)
def wrap(x): y = x[:, :N].copy(); tail = x[:, N:]; y[:, :tail.shape[1]] += tail; return y   # loop: the tail rings into the start
M = wrap(M); X = X[:, :N].copy()
def save(name, x):
    x = x / max(1e-9, np.abs(x).max()) * 0.9
    with wave.open(name, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x.T * 32767).astype('<i2').tobytes())
save('music.wav', M); save('sfx.wav', X)
json.dump(CUES, open('work/sfx_cues.json', 'w'), ensure_ascii=False, indent=0)
mm = M.mean(0); pk = np.abs(mm).max()
for a, b, name in SECT:
    s = mm[int(a / 30 * SR): int(min(b, TOTAL) / 30 * SR)]; print(f"music {name:7s} {a:5d}-{min(b, TOTAL):5d} {20 * np.log10(np.sqrt(np.mean(s ** 2)) / pk + 1e-9):6.1f} dB")
