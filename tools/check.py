#!/usr/bin/env python3
"""Second half of check.mjs: reads work/check_raw.json and stills/check/, prints what to fix, writes work/check.json and stills/check.jpg."""
import json, os, sys, glob
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = json.load(open('work/check_raw.json')); d = 'stills/check'; FIX, LOOK = [], []; marks = {}
def say(kind, f, msg, hard=True, box=None): (FIX if hard else LOOK).append(dict(kind=kind, frame=f, text=msg)); marks.setdefault(f, []).append((hard, kind, box))
def pic(sub, f): return np.asarray(Image.open(f'{d}/{sub}/f{f:04d}.jpg').convert('RGB'), float) / 255
def lab(a):
    a = np.where(a > .04045, ((a + .055) / 1.055) ** 2.4, a / 12.92); m = np.array([[.4124, .3576, .1805], [.2126, .7152, .0722], [.0193, .1192, .9505]]); x = a @ m.T / np.array([.9505, 1, 1.089]); f = np.where(x > .008856, np.cbrt(x), 7.787 * x + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)
shot_of = lambda f: next((i for i, (a, z) in enumerate(D['shots']) if a <= f <= z), 0)
mid_of = lambda f: min(D['mids'], key=lambda m: (shot_of(m) != shot_of(f), abs(m - f))) if D['mids'] else f
# ---- FACE: covered or cut off. One look in passing is fine, two looks in a row (about 0.4 s) are not
runs = {}
for g in D['geo']:
    for p in g['people']:
        if 'skip' in p or p['w'] < .05 or (p['hero'] and any(a <= g['f'] <= z for a, z, *_ in D.get('faceOk', []))): continue
        hid = 1 - p['seen']; why = None
        if p['in'] < .02: continue                                    # he is not in this frame at all (still walking in)
        if p['held'] > .12: why = f"the thing in his hand covers {100 * p['held']:.0f} % of the face"
        elif hid > .15: why = f"something in front hides {100 * hid:.0f} % of the face"
        elif p['in'] < .80: why = f"the edge of the picture cuts off {100 * (1 - p['in']):.0f} % of the face"
        runs.setdefault((shot_of(g['f']), p['id'], p['hero']), []).append((g['f'], why, p))
for (s, who, hero), R in runs.items():
    best = cur = []
    for f, why, p in R + [(0, None, None)]:
        if why: cur = cur + [(f, why, p)]
        else: best = max(best, cur, key=len); cur = []
    if not best: continue
    f, why, p = max(best, key=lambda r: (r[2]['held'], 1 - r[2]['seen'], 1 - r[2]['in'])); hard = hero and (len(best) >= 2 or len(R) == 1); say('FACE', f, f"{who}: {why}" + ('' if len(best) == 1 else f" (frames {best[0][0]}-{best[-1][0]})"), hard, (p['x'], p['y'], p['w']))
# ---- MUST: what the joke needs
seen = {}
for g in D['geo']:
    for m in g['must']: seen.setdefault(m['name'], []).append((g['f'], m))
for m in D['must']:
    R = seen.get(m['name'], []); n = m['to'] - m['from'] + 1
    if not R: continue
    if n < 12: say('MUST', m['from'], f"{m['name']}: only {n} frames on screen, people need 12 (0.4 s), a punchline 24")
    ok = [r for r in R if r[1]['in'] >= .9 and r[1]['seen'] >= .6 and r[1]['w'] >= .07]
    if len(ok) < .6 * len(R):
        f, q = min((r for r in R if r not in ok), key=lambda r: min(r[1]['in'], r[1]['seen'])); why = f"{100 * (1 - q['in']):.0f} % outside the picture" if q['in'] < .9 else f"{100 * (1 - q['seen']):.0f} % hidden behind something" if q['seen'] < .6 else f"only {100 * q['w']:.0f} % of the width, too small for a phone"
        say('MUST', f, f"{m['name']}: {why}", True, (q.get('x', .5), q.get('y', .5), max(.08, q['w'])))
    elif np.mean([r[1]['free'] for r in ok]) < .6: f, q = ok[0]; say('MUST', f, f"{m['name']}: sits under the app's buttons or caption", False, (q['x'], q['y'], q['w']))
# ---- COLOUR: jacket and joke things against what is right behind them
def blur(a, r):
    """soft average over about r pixels (three box passes, plain numpy)"""
    a = np.asarray(a, float); r = max(1, int(round(r * .8)))
    for _ in range(3):
        for ax in (0, 1):
            c = np.cumsum(np.concatenate([np.zeros_like(np.take(a, [0], ax)), np.pad(a, [(r, r) if i == ax else (0, 0) for i in range(a.ndim)])], ax), ax); n = c.shape[ax]; k = 2 * r + 1
            a = (np.take(c, range(k, n), ax) - np.take(c, range(0, n - k), ax)) / k
    return a
def grow(m, n): return np.asarray(Image.fromarray(np.uint8(m * 255)).filter(ImageFilter.MaxFilter(2 * n + 1))) > 127
def clean(m): return np.asarray(Image.fromarray(np.uint8(m * 255)).filter(ImageFilter.MedianFilter(3))) > 127
def melts(A, B, thing, solid):
    """share of the outline where the thing (its pixels in A) and what is right behind it (B, the same frame without it) are one colour to the eye: nearly equal, or the same colour family and about equally bright. Compared place by place, so light and shade count"""
    e = max(1, round(thing.shape[1] / 216)); ring = grow(solid, 7 * e) & ~grow(solid, 2 * e) & grow(thing, 9 * e)
    if thing.sum() < 40 * e * e or ring.sum() < 40 * e * e: return None
    w = blur(thing.astype(float), 6 * e); a = blur(np.where(thing[..., None], A, 0), 6 * e) / (w[..., None] + 1e-4); a, b = a[ring & (w > .02)], B[ring & (w > .02)]
    if len(a) < 30: return None
    ca, cb = np.hypot(a[:, 1], a[:, 2]), np.hypot(b[:, 1], b[:, 2]); dh = np.abs((np.degrees(np.arctan2(a[:, 2], a[:, 1]) - np.arctan2(b[:, 2], b[:, 1])) + 180) % 360 - 180)
    return float(((np.linalg.norm(a - b, axis=1) < 12) | ((dh < 28) & (np.minimum(ca, cb) > 14) & (np.abs(a[:, 0] - b[:, 0]) < 20) & (np.abs(ca - cb) < 22))).mean())
by = {g['f']: g for g in D['geo']}
for f in D['mids']:
    A, B = pic('on', f), pic('off', f); H, W = A.shape[:2]; LA, LB = lab(A), lab(B); body = clean(np.abs(A - B).max(2) > .08); g = by.get(f) or by[min(by, key=lambda k: abs(k - f))]
    hero = next((p for p in g['people'] if p['hero'] and 'skip' not in p and p['in'] > .02), None); coat = clean(np.abs(A - pic('coat', f)).max(2) > .12)
    if hero and coat.sum() > .002 * W * H:
        s = melts(LA, LB, coat, body); g['coat_same'] = None if s is None else round(s, 2)
        if s is not None and s > .40: yy, xx = np.nonzero(coat); say('COLOUR', f, f"{100 * s:.0f} % of what is beside his jacket has the jacket's colour: change the wall, the counter or the camera height", s > .55, (xx.mean() / W, yy.mean() / H, (xx.max() - xx.min()) / W))
    for i, m in enumerate(D['must']):
        if not (m.get('obj') and m['from'] <= f <= m['to']): continue
        Q = pic(f'hide{i}', f); t = clean(np.abs(A - Q).max(2) > .05); t |= np.abs(A - Q).max(2) > .12; s = melts(LA, lab(Q), t, t); q = next((x for x in g['must'] if x['name'] == m['name']), {}); q['same'] = s
        if t.sum() < .0008 * W * H: say('COLOUR', f, f"{m['name']}: taking it away changes almost nothing in the picture, nobody will notice it", True, (q.get('x', .5), q.get('y', .5), max(.1, q.get('w', 0))))
        elif s is not None and s > .45: say('COLOUR', f, f"{m['name']}: {100 * s:.0f} % of what is behind it has its colour", s > .55, (q.get('x', .5), q.get('y', .5), max(.1, q.get('w', 0))))
# ---- HOOK: something big by frame 15
hk = sorted(glob.glob(d + '/hook/*.jpg')); hook = None
if len(hk) > 5:
    G = [np.asarray(Image.open(p).convert('L').resize((108, 192)), float) for p in hk]; v = [float(np.abs(b - a).mean()) for a, b in zip(G, G[1:])]; early = max(v[:5]); hook = dict(biggest_change_by_15=round(early, 1), at=3 * (1 + int(np.argmax(v[:5]))), first_second=round(float(np.mean(v)), 1), all=[round(x, 1) for x in v])
    if early < 9: say('HOOK', 0, f"calm start: the biggest change in the first half second is {early:.1f} (a real hit gives 15 and more). Start inside the danger", early < 6)
    T = json.load(open('work/text.json')) if os.path.exists('work/text.json') else {}; ov = T.get('overlays', T if isinstance(T, list) else [])
    if ov and not any(o.get('from', 99) <= 0 for o in ov): say('HOOK', 0, 'no title on frame 0 (Nepali reels: the question as a designed title over the action)', False)
json.dump(dict(fix=FIX, look=LOOK, hook=hook, jacket={f: by[f].get('coat_same') for f in D['mids'] if f in by}, must={f"{q['name']} @{g['f']}": q['same'] for g in D['geo'] for q in g['must'] if q.get('same') is not None}), open('work/check.json', 'w'), ensure_ascii=False, indent=1)
# ---- the sheet
w, h, C = 216, 384, 8; fr = sorted(D['mids']); S = Image.new('RGB', (C * w, -(-len(fr) // C) * h), (20, 18, 26)); col = {True: (255, 40, 40), False: (255, 210, 0)}
for i, f in enumerate(fr):
    im = Image.open(f'{d}/on/f{f:04d}.jpg').resize((w, h)); q = ImageDraw.Draw(im); q.text((5, 4), str(f), fill=(255, 255, 255), stroke_width=2, stroke_fill=(0, 0, 0)); n = 0
    for g, M in marks.items():
        if mid_of(g) != f: continue
        for hard, kind, box in M:
            if box: x, y, r = box[0] * w, box[1] * h, max(12, box[2] * w * .6); q.ellipse([x - r, y - r, x + r, y + r], outline=col[hard], width=3)
            q.text((5, 18 + 12 * n), kind + ('' if g == f else f' {g}'), fill=col[hard], stroke_width=2, stroke_fill=(0, 0, 0)); n += 1
    S.paste(im, ((i % C) * w, (i // C) * h))
S.save('stills/check.jpg', quality=90)
for name, L in (('FIX', FIX), ('LOOK', LOOK)):
    for q in sorted(L, key=lambda q: q['frame']): print(f"{name:4}  {q['kind']:6} frame {q['frame']:4}  {q['text']}")
if hook: print(f"hook: biggest change by frame 15 = {hook['biggest_change_by_15']} (frame {hook['at']}), first second on average {hook['first_second']}")
print(f"{len(FIX)} to fix, {len(LOOK)} to look at" if FIX or LOOK else 'all clear'); print('sheet: stills/check.jpg'); sys.exit(1 if FIX else 0)
