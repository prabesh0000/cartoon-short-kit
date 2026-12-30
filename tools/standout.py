#!/usr/bin/env python3
"""Does he stand out from the place behind him? The squint test as a number, one per shot, before the long render.

  HASH="?k=0.3" node render.mjs stills/on "20,80,205" && HASH="?k=0.3&nocast=1" node render.mjs stills/off "20,80,205"
  python3 standout.py stills/on stills/off            (the frames must be the same)

It finds him by comparing the picture with and without people, then looks along his outline, a finger's width inside and outside: how different are light and dark there?
Score = share of the outline with a clear step (12 % or more). 70 and up reads at a glance; under 55, move him in front of something calmer, lighter or darker."""
import sys, glob, os
import numpy as np
from PIL import Image, ImageFilter
if len(sys.argv) < 3: sys.exit(__doc__)
on, off = sys.argv[1:3]
def blur(a, r): return np.asarray(Image.fromarray(np.uint8(np.clip(a, 0, 1) * 255)).filter(ImageFilter.GaussianBlur(r)), float) / 255
def grow(m, n): return np.asarray(Image.fromarray(np.uint8(m * 255)).filter(ImageFilter.MaxFilter(2 * n + 1))) > 127
bad = 0
for p in sorted(glob.glob(on + '/f*.jpg')):
    q = os.path.join(off, os.path.basename(p))
    if not os.path.exists(q): continue
    A, B = [np.asarray(Image.open(x).convert('RGB').resize((324, 576), 1), float) / 255 for x in (p, q)]
    m = np.abs(A - B).max(2) > .10; m = np.asarray(Image.fromarray(np.uint8(m * 255)).filter(ImageFilter.MedianFilter(7))) > 127; m = ~grow(~grow(m, 3), 3)
    if m.mean() < .01: print(f'{os.path.basename(p)[1:5]}  nobody in the picture'); continue
    Y = A @ [.3, .59, .11]; inn = m & ~grow(~m, 5) & grow(~m, 16); out = grow(m, 14) & ~grow(m, 4)
    def mean(sel, r=13): w = blur(sel.astype(float), r) + 1e-3; return blur(np.where(sel, Y, 0), r) / w, w
    a, wa = mean(inn); b, wb = mean(out); edge = grow(m, 1) & ~m & (wa > .02) & (wb > .02); H = np.arange(576)[:, None] * np.ones(324)
    d = np.abs(a - b)[edge]; s = 100 * (d > .12).mean() if len(d) else 0; bad += s < 55
    print(f'{os.path.basename(p)[1:5]}  {s:3.0f}  {"reads at a glance" if s >= 70 else "ok" if s >= 55 else "GETS LOST"}   he covers {100 * m.mean():.0f} % of the picture')
print(f'{bad} of the frames get lost' if bad else 'he stands out in every frame')
