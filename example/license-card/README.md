# "लाइसेन्स आउनुभन्दा अगाडि नै एक्सपायर": the model for a talking reel

39.9 s, 21 shots, 6 places, Nepali comedy rant. The first full reel with a real voice on the 3D engine. Brief: `scripts/done/license-card.md`. The voiceover is not in git: put it in `inbox/license-card.mp3`.
```
bash tools/setup_reel.sh reels/license-card license-card && cp inbox/license-card.mp3 reels/license-card/voice.mp3 && cd reels/license-card
python3 timing.py voice.mp3 work/script.txt --out work && python3 mouth.py voice.mp3 work/words.json && cp work/mouth.json web/
node render.mjs frames "0-1196" && python3 framediff.py frames --planned "7-34,75-84,124,157,176-179,190,233,271-273,300,344,396,431-433,447,479,524,548-550,586,630,650-652,681-683,703,766,822,860,897-898,910-916,931,942-974,1034-1037,1064,1079-1084,1101,1141-1149"
node steps.mjs && python3 audio.py && python3 mix.py voice.mp3 music.wav sfx.wav && python3 sfx_check.py && bash finish.sh "License Card" && bash openings.sh "b c" 123 "License Card"
```
| File | What it holds |
|---|---|
| `web/shots.js` | `KEY` (word frames), `SHOTS` (place, light, options), the acting, who is in each shot, where every prop is |
| `web/openings.js` | **three openings** (`?hook=a`, `b`, `c`): their acting, stamp, card and camera. The same from frame 34 on, except what lies on the road |
| `web/story.js` | one camera per shot, focus, the light pulse |
| `web/props.js` | card and receipt that bend, snail courier, stamp, three ages of a bike, calendar, letters with wings |
| `audio.py` | the score and effects, timed to the same frames |

This voice was recorded before the goodbye line existed, so the reel ends on its question and loops. New Nepali reels end on the goodbye (`guides/comedy-style.md` §0).

For a new reel copy the structure, not the shots: rewrite `KEY` and `SHOTS` from the new voice, then the acting, then the camera.
Worth reusing: `sheet()` (paper that bends), `hold()` (3D things in a hand), `reborn` and `old` (ageing), the `ding` motif, the swell that slows down like a tape, the loop (last pose, snail and stamp land on frame 0).
**Remade on 2026-12-30** with the new light and movement, the new mouth, calmer places (`pole`, `goods`, `counter`, `tidy`, `dado`), softer sound and the big moment at frame 12 (it was 75). The first version is in git before that date.
Credit: `Sound effects: Oculus Audio Pack 01 by Oculus VR, LLC, CC BY 4.0 (edited)`.
