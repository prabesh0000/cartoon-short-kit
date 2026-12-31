---
name: make-reel
description: Make a vertical animated reel for Curious Manche (Nepali comedy about daily life and new issues; English fact videos for YouTube) with this repo's cartoon-short-kit. It goes from 10 ideas, to a script, to the user's ElevenLabs voiceover, to a finished 1080x1920 MP4 with a cinematic score and SFX. Use for "make a reel", "reel ideas", "new short", or a voiceover dropped in inbox/.
---

# make-reel: idea → script → voiceover → finished MP4

`CLAUDE.md` holds the brand and his rules and is already loaded; its table says which guide belongs to which step. Read `LESSONS.md` and `guides/editing-grammar.md` before starting. Never rebuild the engine from memory. Keep him posted with a task list.

Folders: `inbox/` voiceovers · `scripts/<slug>.md` briefs · `reels/<slug>/` one project per reel, MP4 in `out/` · `engine/scene3d/sets/` the places · `sounds/` recordings.

## Stage 1: Intake (always first)
`git pull`, then look in `scripts/` for a pending brief and in `inbox/` for a voiceover.
- Brief and voiceover: check they belong together, go to Stage 4. The brief's rules, hook layers, places, sound and QA list override the defaults.
- Brief without voiceover: show the script, run the Stage 3 check, give the recording tips.
- Neither: ask once, "Where are you starting from?" (ideas and a script / a script / a voiceover). Length 30-60 s by the story.

## Stage 2: 10 ideas
Exactly 10, numbered, for Nepali reels from daily Nepali life and this week's everyday issues (topic list in `CLAUDE.md`), or on the theme he names. English YouTube ideas: mixed themes and countries. Each: **title** · **hook line** in Nepali (a paradox stated as fact) · **twist** in one line · **why it animates well** (2-3 big visual moments) · **length** · **true / disputed / legend / news (date) / everyday Nepal**. Check every fact by web search first; for news, this week's sources. Mark the top 3.

## Stage 3: Script
Load `storytelling-hooks` first. Nepali reels: `guides/comedy-style.md` (one format, the core beat 4-5 times, the §8 check before locking). English: storytelling style.
1. **5 hook options**, each with its levers named; score them, recommend one with the reason.
2. **Three hook layers** for 0:00, plus the big moment by frame 15 and a second opening to test: first frame (works on mute, becomes frame 0) · spoken line · overlay of 2-5 words with the other half of the gap.
3. **Order:** hook → setup in 1-2 lines → turn ("तर…") → twist → Nepali: the line people send to a friend (`guides/comedy-style.md` §4b), flat stare and his goodbye, the question in the pinned comment; English: bookend with one comment question. One story with linking words, present tense, concrete details, never invented facts, quotes or people.
4. **Beat overlays:** 2-4 words at the turn and the twist.
5. `python3 tools/script_check.py scripts/<slug>.md` until nothing is left to fix, before the voice is recorded.

Reply with the hook options and your pick, the hook layers, the script in a copyable block, word count and length, a table of places and shots, and recording tips. Save the brief to `scripts/<slug>.md` from `scripts/_TEMPLATE.md`.

## Stage 4: Build (after the voiceover arrives; stop only at 4.4)
**4.1 Project and timing**
```
bash tools/setup_reel.sh reels/<slug> && cp inbox/<voice> reels/<slug>/voice.mp3     # wav: convert to mp3 first
cd reels/<slug>        # put the spoken lines (no [tags]) in work/script.txt
python3 timing.py voice.mp3 work/script.txt --out work        # check work/phrases.json: pauses at sentence ends
python3 mouth.py voice.mp3 work/words.json && cp work/mouth.json web/
```
TOTAL frames = round(duration x 30). English also: `python3 captions.py work/words.json --script work/script.txt --accent "<0-4 words>"`; proofread the list.

**4.2 Plan (`work/PLAN.md` before code).** One row per shot: frames, words, **place + light**, the props that prove the line, camera and transition, his move and face, other people, effects, sound. 3-7 places in a 30-60 s reel; list which sets exist and which must be built.

**4.3 Build** (structure to copy: `example/license-card/web/`: `shots.js` = one row per shot with place, light, acting, people and props; `story.js` = camera; `props.js` = 3D objects)
- **Places:** `SCENES` in `web/story.js`. Missing place: copy `sets/_blank.js`, build it in the kit's `engine/scene3d/sets/` and copy it into the reel.
- **Props he touches or that get hit:** real 3D in `web/props.js`.
- **People:** one card each in `cardsAt(f)` through `person()`. Moves from `manche_moves.js`, faces from `MOODS`, talking with `speak(act, MOUTH, start)`. Other people are in `engine/people.js`; for a new one ask him how they should look, then show a sheet. Anything in a hand is 3D and placed with `hold()`.
- **Camera:** `camAt(f)`, always moving a little, snap zooms on the hits.
- **Text:** `work/text.json` (`guides/caption-style.md`), `protect: true` on faces and hero props.

**4.4 Look check: STOP here.** One still per place, then one per shot plus the middle of every fast move:
```
HASH="?k=0.4&places=road:day:hole,office:tube" node render.mjs stills/places "0-1"
HASH="?k=0.4" node render.mjs stills/a "<frames>" && python3 sheet.py stills/a stills/a.jpg
```
Then **`node check.mjs`** (hook, covered faces, `MUST` objects, colours against his jacket; fix every FIX line; write `MUST` in `story.js` first) and the squint test: `HASH="?k=0.3"` and `HASH="?k=0.3&nocast=1"` on the same frames, `python3 standout.py stills/on stills/off`; under 55 he gets lost, fix the staging. Fix first what you can see yourself (camera inside a wall, face hidden, feet off the ground, cut-off signs, text flags). Show the sheet with one line per shot and wait for his OK.

**4.5 Movement check.** `HASH="?k=0.4" node render.mjs stills/lo "0-<N-1>"`, watch it as a small video with the voice, fix stiff or sliding moves.

**4.6 Sound.** Write `audio.py` from the template (`example/manche-lane/audio.py`, `example/places/audio.py` for changing places): the score follows the beats and the places, the bed runs under the whole voice, and it opens up at the twist.
- Festival: bells, flute, frame drum. War or legend: drums, brass, choir. History: strings, slow pulse. News: tense pulse, ticks. Facts: plucks, airy pads, a sting. Comedy: sly pizzicato with rests under the punchlines.
```
node steps.mjs                               # his footsteps, landings and cloth, for steps(R) in audio.py
python3 audio.py && python3 mix.py voice.mp3 music.wav sfx.wav && python3 sfx_check.py && python3 audit.py
```
**4.7 Render and finish.** `caffeinate -i` in a second tab.
```
node render.mjs frames "0-<N-1>"            # RESUME=1 continues after an interruption
python3 framediff.py frames --planned "<cuts and fast moves>"
python3 loopcheck.py frames mix_raw.wav      # only for a clip that repeats
bash finish.sh "Title"                      # out/Title.mp4 + out/qa_sheet.jpg
bash openings.sh "b c" 123 "Title"          # the same reel with two other openings, to compare the skip rate
```
Run the "Final check" list in `LESSONS.md`, open `out/`, and offer tweaks or the next idea.

## Stage 5: After every reel
1. 2-6 general bullets under "Newest" in `LESSONS.md`.
2. New places into `engine/scene3d/sets/` and the table in `guides/scenes.md`; shared parts into `parts.js`; moves into `manche_moves.js`; new people in their own `engine/` file; instruments into `tools/recorded.py`.
3. Post captions in Nepali and English (hook in the first 125 characters, 5 hashtags, sources for news, sound credit).
4. Move the brief to `scripts/done/`. Remind him to say "commit and push".

## The older look
Only when he asks for the white-head cartoons: `tools/setup.sh`, `example/ganja-kanuni/README.md`, and grep `docs/lessons-archive.md`.
