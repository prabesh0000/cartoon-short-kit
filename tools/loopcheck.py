#!/usr/bin/env python3
"""Does the clip repeat without a jump?   python3 loopcheck.py [frames] [mix_raw.wav]
Picture: the step from the last frame to the first must look like any other step, everywhere in the frame (8 x 14 fields).
Sound: no click at the join, no hole, no sudden change of loudness."""
import sys, glob, subprocess
import numpy as np
from PIL import Image
d = next((a for a in sys.argv[1:] if not a.endswith('.wav')), 'frames'); w = next((a for a in sys.argv[1:] if a.endswith('.wav')), 'mix_raw.wav'); bad = []
F = [np.asarray(Image.open(p).convert('L').resize((216, 384)), float) for p in sorted(glob.glob(d + '/f*.jpg'))]
if len(F) < 20: sys.exit(f'no clip in {d}')
def fields(a, b): q = np.abs(a - b)[:378, :216].reshape(14, 27, 8, 27).mean((1, 3)); return q
D = np.array([fields(F[i], F[i + 1]) for i in range(len(F) - 1)]); seam = fields(F[-1], F[0]); whole = D.mean((1, 2)); lim = np.maximum(np.percentile(D, 97, 0) * 1.5, 6)
near = np.r_[whole[-4:], whole[:3]].max(); print(f'picture: step over the join {seam.mean():.2f}, steps around it up to {near:.2f}, usual step {np.median(whole):.2f}')
if seam.mean() > max(1.6 * near, 2.5): bad.append('the picture jumps at the join: put loop() round the acting and loopCam() round the camera')
for y, x in np.argwhere(seam > lim)[:4]: bad.append(f'something jumps at {100 * (x + .5) / 8:.0f} % from the left, {100 * (y + .5) / 14:.0f} % from the top (step {seam[y, x]:.0f}, usually under {lim[y, x]:.0f})')
r = subprocess.run(['ffmpeg', '-v', 'error', '-i', w, '-f', 'f32le', '-ac', '1', '-ar', '48000', '-'], capture_output=True)
if r.returncode == 0 and len(r.stdout) > 48000:
    a = np.frombuffer(r.stdout, np.float32); n = int(round(len(F) / 30 * 48000)); 
    if abs(len(a) - n) > 480: bad.append(f'sound is {len(a) / 48000:.3f} s, picture {n / 48000:.3f} s')
    s = np.abs(np.diff(a)); j = abs(float(a[0] - a[-1])); k = 2400; rms = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-6); e, b = rms(a[-k:]), rms(a[:k]); blocks = np.array([rms(a[i:i + k]) for i in range(0, len(a) - k, k)]); jumps = np.abs(np.diff(blocks)); lim2 = max(9, np.percentile(jumps, 95))
    print(f'sound: step at the join {j:.4f} (usual big step {np.percentile(s, 99):.4f}), loudness {e:.0f} -> {b:.0f} dB')
    if j > 2 * np.percentile(s, 99.9) + .002: bad.append('a click at the join')
    if abs(e - b) > lim2: bad.append(f'loudness jumps by {abs(e - b):.0f} dB at the join: Session(TOTAL, loop=True), and no fade')
else: print('sound: no', w)
print('\n'.join('FIX  ' + b for b in bad) or 'it repeats without a jump'); sys.exit(1 if bad else 0)
