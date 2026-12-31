# cartoon-short-kit
Voiceover in, finished vertical cartoon reel out. An inked 2D character in real 3D places, with recorded music and effects. three.js in headless Chromium; no video editor needed.

**First time? `SETUP.md`** (one-time Mac setup), then `PROMPTS.md` (what to tell Claude Code). `CLAUDE.md` is what Claude Code reads every session.

| Folder | What is in it |
|---|---|
| `engine/manche.js`, `manche_moves.js` | the Curious Manche: one drawing that turns all the way round, 26 faces, 27 body moves, talking mouth |
| `engine/people.js` | other people drawn the same way (licence officer, traffic policeman) |
| `engine/scene3d/` | the 3D scene engine: `sets/` (places), `looks.js` (light and weather), `parts.js` (houses, cars, furniture, rain), `cast.js` (people, cameras), `preview.js` (one still per place) |
| `tools/` | project setup, timing, mouth, render, checks, mix, finish, recorded sounds |
| `guides/` | places, acting, editing, comedy scripts, on-screen text |
| `example/license-card` | a full talking reel on the current engine: the model for new reels |
| `example/token-loop` | a six second loop without a voice: the model for loops |
| `example/idea-scenes` | three jokes as single scenes, with a `MUST` list for `tools/check.mjs` |
| `example/places`, `expressions`, `manche-lane` | short clips on the current engine |
| `example/` (the rest) | older reels, for technique only |
| `scripts/` | briefs waiting to be made; `done/` holds finished ones |
| `brand/` | profile pictures and character sheet |
| `LESSONS.md`, `docs/lessons-archive.md` | the rules we learned, and their full history |
| `inbox/`, `reels/`, `sounds/` | your voiceovers, projects and sound library: stay on your computer, never in git |

## Pipeline
```
bash tools/get_sounds.sh                               # once per computer, about 470 MB into sounds/
bash tools/setup_reel.sh reels/<slug> && cd reels/<slug>
python3 timing.py voice.mp3 work/script.txt --out work # word and phrase timings
python3 mouth.py voice.mp3 work/words.json             # talking mouth
# write web/story.js (places, acting, camera), web/props.js, audio.py
node render.mjs stills/a "5,40,..." && python3 sheet.py stills/a stills/a.jpg
node render.mjs frames "0-<N-1>"                       # RESUME=1 continues after an interruption
python3 framediff.py frames --planned "<cuts>"
python3 audio.py && python3 mix.py voice.mp3 music.wav sfx.wav
bash finish.sh "Title Of Reel"                         # out/*.mp4 and out/qa_sheet.jpg
```
The voice is never processed. Music sits 6 dB under it, effects 12 dB under it; `finish.sh` sets -14 LUFS with a -1 dBFS limiter.

Licences: three.js and toon.ts (MIT, github.com/mromidev/claude-animated-shorts), storytelling skills (MIT), instruments (VSCO 2 CE, CC0), effects (Oculus Audio Pack 01, CC BY 4.0, credit needed). Details in `licenses/`.
