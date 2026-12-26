# cartoon-short-kit
Audio in, finished vertical cartoon short out. Inked 2D characters in a real 3D world
(three.js in headless Chromium, no Remotion and no GPU needed), with recorded music and effects.

- `engine/` renderer: world helpers, cards, ink pass, lens blur, grade (`main.js`), painted textures (`paint.js`),
  cast drawing (`roman.js` on top of the Pen library from mromidev/claude-animated-shorts), motion helpers (`motion.js`).
- `engine/manche.js` **The Curious Manche**, the channel's permanent character: one numeric pose, turns 360 degrees, 26 faces from sleepy to eyes flying out. `engine/manche_moves.js`: 27 body moves and the talking mouth (`tools/mouth.py`). How to use them: `guides/character-animation.md`, shown in `example/expressions/`.
- `engine/scene3d/` **the 3D scene engine**: `sets/` (road, office, teashop, bedroom, village, lane, `_blank` to build new ones), `looks.js` (time of day and weather), `parts.js` (houses, cars, shops, trees, furniture, rain), `cast.js` (people and cameras), `preview.js` (one still per place). How to use it: `guides/scenes.md`.
- `example/places/` one walk through six places: **new reels start here** (`tools/setup_reel.sh`). `example/manche-lane/` the standard for the character, movement and recorded sound.
- `example/ganja-kanuni/` the model for a full talking reel (several places, debate camera, text). `example/meat-shower/` is the earlier standard, still the model for English captions and loops. Other examples (`manjushri`, `yalambar`, `ice-capsule`, `leash-friend`) are for specific techniques.
- `tools/` setup.sh (new project), timing.py (word timings), captions.py (English word captions), render.mjs (frames,
  text layer, post layer), post.js (whip motion blur + glow from work/post.json), framediff.py (pops, unplanned whips,
  frozen spans), sheet.py (contact sheets), mix.py (level-locked mix), finish.sh (loudness + encode + QA).
- `engine/fx.js` sparks, glitter, lightning and glint effect cards; `engine/motion.js` also has whip(), followCam(), crowd().
- `guides/editing-grammar.md` the pacing / transition / look rules from the reference shorts (every reel).
- `guides/comedy-style.md` comedy/roast scripts (Format A roast, Format B clueless narrator) and the comedy visual grammar (§12) for Instagram/TikTok/Facebook skits.
- `tools/recorded.py` + `tools/get_sounds.sh` recorded instruments (CC0) and effects (CC BY 4.0, credit needed) for scores and SFX.
- `vendor/` three.js r160 and toon.ts for the older examples, three.js 0.188 for the 3D scene engine (all MIT, licenses alongside), so setup needs no network.

**New here? Start with `SETUP.md`** (one-time Mac setup), then `PROMPTS.md` (what to type to Claude Code). `CLAUDE.md` is the project memory Claude Code loads every session, and `.claude/skills/make-reel/` is the reel workflow (`/make-reel`).

**Read `LESSONS.md` first.** The distilled rules (timing, framing, sound, Nepali specifics); the full per-reel history is `docs/lessons-archive.md` (grep it, don't read it whole). Engine internals: `engine/NOTES.md`.

Extras:
- `tools/patch_toon.py` (run by setup.sh) adds optional hooks to the toon `bodyFront`: `armFn`, `behind`, `front`, `headExtra`, `back` (custom poses, props, crowns, back views).
- `engine/nepal.js`: the Nepal cast (Kirat king and warriors, two armies, Krishna seen from behind, townsfolk in dhaka topi, the Akash Bhairav mask, the Sudarshan chakra, props, puffs, glows) plus POSES and `armBlend`.
- `example/yalambar/`: the Nepali short "यलम्बरको शिर" (standalone engine variant, cinematic thriller score template, hand-mapped timing).

Pipeline (run inside the project folder the setup script creates; `setup.sh` instead of `setup_reel.sh` builds the older look):
```
bash <kit>/tools/get_sounds.sh                         # once per computer
bash <kit>/tools/setup_reel.sh ~/shorts/my-short && cd ~/shorts/my-short
python3 timing.py voice.mp3 script.txt --out work      # word + phrase timings
python3 captions.py work/words.json --script work/script.txt   # English reels: word captions -> work/text.json
# write web/story.js (SCENES = places and light, shots, cameras, cast) and the audio.py cue table
node render.mjs stills/a "5,40,..." && python3 sheet.py stills/a stills/sheet_a.jpg   # look check
node render.mjs frames "0-<N-1>"                       # RESUME=1 continues after an interruption
python3 framediff.py frames --planned "<cuts>"         # pops, unplanned whips, frozen spans
python3 audio.py                                       # -> music.wav + sfx.wav stems
python3 mix.py voice.mp3 music.wav sfx.wav             # -> mix_raw.wav, music at -6.0 dB vs voice
bash finish.sh "Title Of Short"                        # -> out/Title-Of-Short.mp4 + out/qa_sheet.jpg
```

Audio rules: the voice is never processed. `mix.py` sets the music bed to 50 % of the voice's gated RMS
(-6 dB) and SFX to 25 % (-12 dB) with peaks capped at 0.4x the voice peak, with no ducking or compression.
`finish.sh` applies one linear gain to -14 LUFS (`LUFS=-16 bash finish.sh ...` to change) and a
delay-compensated -1 dBFS limiter.

Built on github.com/mromidev/claude-animated-shorts (MIT): toon.ts, look values and readability rules.
