#!/usr/bin/env python3
"""Flicker check: one/two-frame regional luminance blips (z-fighting, shadow pops, shake at the frame rate, blur ghosts at cuts).
Usage (in a reel folder): python3 flicker.py "62,160,262"   (comma list of planned cut frames; frames/fNNNN.jpg)
Each hit = an 8x12 screen cell that jumps at f and returns within 1-2 frames. Look at every hit with score >= 12 outside
deliberate whips/fast action (crop the cell over f-1..f+2). Fixes: offset coplanar faces >= 1-2 cm; shakes <= ~1 rad/frame;
blurred SSAO; post blur ranges must not contain a cut frame; blur n >= 16."""
import glob, sys, numpy as np
from PIL import Image
cuts = set(int(x) for x in sys.argv[1].split(',')) if len(sys.argv) > 1 and sys.argv[1] else set()
n = len(glob.glob('frames/f*.jpg')); G = []
for f in range(n):
    a = np.asarray(Image.open(f'frames/f{f:04d}.jpg').convert('L').resize((80, 120), Image.BOX), np.float32)
    G.append(a.reshape(12, 10, 8, 10).mean((1, 3)))
G = np.array(G); hits = []
for f in range(1, n - 2):
    for k in (1, 2):
        if any(c in cuts for c in range(f, f + k + 1)): continue
        jump, back = G[f] - G[f - 1], G[f + k] - G[f + k - 1]
        sc = np.minimum(np.abs(jump), np.abs(back)) * (np.sign(jump) != np.sign(back)) - np.abs(G[f + k] - G[f - 1])
        i = np.unravel_index(np.argmax(sc), sc.shape)
        if sc[i] > 12: hits.append((f, k, round(float(sc[i]), 1), (int(i[0]), int(i[1])))); break
for h in hits: print("f%d len%d score %s cell(row,col)%s" % h)
print(f"{len(hits)} hits with score > 12 in {n} frames")
