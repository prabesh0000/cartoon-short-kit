# "टोकन ३०३" (2026-12-31): the model for loops

Six seconds, no voice. His token is ३०३. The board goes ३०१, ३०२ ... and back to ३०१. The joke only works because the clip repeats.

- **Acting:** `loop(ACT, TOTAL / 30)` melts the last half second into the first frame. **Camera:** full waves plus one jump on the ding.
- **Beginning:** `START = 32` puts the ding on frame 8. The first version began with him standing still (biggest change in the first half second 2.4, now 31).
- **Sound:** `Session(180, loop=True)`, 12 beats of 15 frames, no fade. No `mix.py`: `audio.py` writes `mix_raw.wav`.
- **Colour:** `counter: 0xe8dcb4` keeps his green jacket off a green counter.

```
bash tools/setup_reel.sh reels/loop token-loop && cd reels/loop
node check.mjs && node render.mjs frames "0-179" && python3 audio.py && python3 loopcheck.py && LUFS=-16 bash finish.sh "Token loop"
```
Caption needs: Sound effects: Oculus Audio Pack 01 by Oculus VR, LLC, CC BY 4.0 (edited)
