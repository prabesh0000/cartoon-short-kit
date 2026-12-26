---
name: make-reel
description: Make a vertical animated reel for The Curious Manche (stories, legends, history, trending news, facts) with this repo's cartoon-short-kit. It goes from 10 ideas, to a script, to the user's ElevenLabs voiceover, to a finished 1080x1920 MP4 with a cinematic score and SFX. Use for "make a reel", "reel ideas", "new short", or a voiceover dropped in inbox/.
---

# make-reel: idea → script → voiceover → finished MP4 (local, on the user's Mac)

The repo is the kit; `CLAUDE.md` (brand, preferences) is loaded. **Read `LESSONS.md` and `guides/editing-grammar.md` before starting** (comedy/skit briefs: also `guides/comedy-style.md` §12). **The standard is `example/manche-lane/`** (2026-12-26: the new Curious Manche, his movement, the 3D world, recorded sound): read its README. **Places come from the script, never from habit: read `guides/scenes.md`** (sets, lights, parts, how to build a missing place) and start from `example/places/`. `example/ganja-kanuni/` (read its README too) is the model for staging a talking reel over several places. English reels also take captions and the loop ending from `example/meat-shower/`. Never rebuild the engine from memory.

Look: the new Curious Manche (`engine/manche.js`) and other people as inked 2D cards in real 3D places chosen for each script (never 3D mesh people), light that fits the line, soft focus, real 3D props. Output 1080x1920, 30 fps, exactly as long as the voiceover. The voice is never edited. Music and effects come from recordings (`tools/recorded.py`), music at 50 % of the voice level (-6 dB), SFX soft at -12 dB.

## Folders
`inbox/` voiceovers (`.mp3`/`.wav`) and final script text · `reels/<slug>/` one project per reel (`bash tools/setup_reel.sh reels/<slug>`; MP4 in `out/`) · `brand/` profile photos and mascot · `engine/scene3d/sets/` the places · `example/` places (start here), manche-lane (character and movement standard), ganja-kanuni (talking-reel staging), meat-shower (English captions, loop), manjushri / yalambar / ice-capsule (techniques only).

## Rules
- Original stories and shots only; never recreate another creator's video. Verify news and facts: 2+ independent sources from the last few days, dated in the script ("गत हप्ता…"); say plainly if disputed. Diegetic text must not be mirrored.
- Never edit or re-time the voice. Every visual reaction lands 0-3 frames before its word.
- Captions by language and text rules: `CLAUDE.md` and `guides/caption-style.md` (English: word captions even if an old brief says key-phrase only).
- Audio: always mix with `mix.py` (music -6 dB vs voice by gated RMS; SFX -12 dB, peaks ≤0.4x the voice peak); no ducking or compression; one linear gain + limiter in `finish.sh`.
- Keep the user posted with a task list; show a stills contact sheet before the long render.

## Stage 1: Intake (always first)
`git pull`. **Each `scripts/<slug>.md` is the per-video brief** (format `scripts/_TEMPLATE.md`): read all of it; its rules, hook layers, visual journey, editing specifics, sound and QA list override these defaults. Check `scripts/` (pending briefs only; finished ones are in `scripts/done/`) for a ready script and `inbox/` for a voiceover. Voiceover present: match it to its script (`scripts/<slug>.md` or a `.txt` beside it; ask if unclear) and go to Stage 4. Script but no voiceover: show it, run the Stage 3 checklist, give recording tips. Otherwise ask once: **"Where are you starting from?"** (Need ideas + script / Have a script, need the voiceover / Voiceover ready). Ask the length if not given: 30-60 s by the story (single twist ≈ 30-40 s; doubter + mechanism cutaway + callback ≈ 45-60 s).

## Stage 2: 10 ideas
Exactly 10, numbered, mixing stories and legends, history, trending news and surprising facts across eras and countries (Nepal and international), or the theme the user names (e.g. daily Nepali problems: everyday comedy, no facts to verify, label it "everyday Nepal"). Each: **Title** (5-8 words, curiosity-driven) · **Hook line** in Nepali (first spoken sentence, a paradox stated as fact) · **Twist** in one line · **Why it animates well** (2-3 big visual moments, incl. the mechanism cutaway and one carried transition it allows) · **Length** and why · **True / disputed / legend / news (date)**. Verify every fact by web search first; for trending news search today's/this week's and cite sources. Mark the top 3; ask for a number or "more".

## Stage 3: Script (after they pick)
**Load `storytelling-hooks` first** (and its `patterns.md`). **Instagram / TikTok / Facebook (Nepali): write it in the comedy style, `guides/comedy-style.md` (default from 2026-12-14):** pick Format A or B, run the core beat 4-5 times (label → drawable absurd image → number → personal twist), follow the §5 skeleton and pass the §11 checklist before locking; daily-Nepal-problem reels use the §14 rant opener ("हैन यो नेपालमा…"). The storytelling rules below still apply (one flowing story, linking words). Narration only. Language by platform (brief decides). Sizes: Nepali 20 s ≈ 40 words, 30 s ≈ 60; English 30 s ≈ 75.
1. **5 hook options**, each stacking 2-3 labelled levers (curiosity gap, emotional mirror, conflict, relatability, pattern + surprise, three-act); score on the storytelling-hooks checklist, recommend one with the reason. It must land in ~2 s and keep its question open until the payoff.
2. **Three hook layers** for 0:00 (feeds autoplay muted): first frame (mid-action, intriguing silent; it becomes frame 0) · spoken line · text overlay of 2-5 Devanagari words carrying the *other half* of the gap (never a caption of the spoken line).
3. **Script order** (shape from `guides/editing-grammar.md`: action + paradox → doubter → false calm → payoff → mechanism → callback): hook → setup (1-2 lines) → turning point ("तर…"/"अचम्मको कुरा…") → twist → bookend (repeat a hook word) folded into **one CTA**, usually one specific easy comment question.
4. **Beat overlays:** 2-4 words at the turning point and the twist, for muted viewers.

Storytelling rules: start from the real story and its tension, never invent facts, quotes or people · one arc, the viewer discovers, the channel guides · one concrete checkable detail beats ten general lines · one emotion built toward, no hype · one flowing story with linking words, twist planted early, question hooks about known things · plain spoken Nepali, numbers as words, no stage directions in the narration · present tense for story beats, a doubter or authority who laughs or forbids, a beat of false calm · a flowing script gets **one continuous camera journey** (whips, follow-the-object, fly-throughs; flashes/cuts only on time or place jumps).

**Reply with:** hook options and the pick, the three hook layers, the script in a copyable block, word count and length, the camera journey (one row per line), and recording tips (voice per brief, natural pauses at sentence ends, export without music, file into `inbox/`; delivery dramatic news-anchor; ElevenLabs tag rules in `LESSONS.md`). Save the full brief to `scripts/<slug>.md` from `scripts/_TEMPLATE.md` (git-tracked) and a plain narration copy to `inbox/<slug>.txt`.

## Stage 4: Build (after the voiceover arrives). Do everything without stopping except the stills check.
### 4.0 Project
`bash tools/setup_reel.sh reels/<slug>` (first time on a computer: `bash tools/get_sounds.sh`), copy `inbox/<voice>` to `reels/<slug>/voice.mp3` and the narration lines to `work/script.txt`. Work inside `reels/<slug>/`.

### 4.1 Timing
`python3 timing.py voice.mp3 work/script.txt --out work` (whisper/faster-whisper if installed, else silence detection + script alignment). Check `work/phrases.json`: pauses fall at sentence ends. If it misaligns, follow "Timing and voice" in `LESSONS.md` (chunked whisper, `silencedetect`, hand-mapping as in `example/yalambar/phrases.json`). Total frames = round(duration × 30). **Talking shots:** `python3 mouth.py voice.mp3 work/words.json && cp work/mouth.json web/`, then `say(moves.talk(t), MOUTH, t)`. **English reels: captions now:** `python3 captions.py work/words.json --script work/script.txt --accent "<0-4 key words>"` (or `work/whisper.json`); proofread the printed list against the script.

### 4.2 Shot plan (`work/PLAN.md` before code)
**Places first** (`guides/scenes.md` §1): one row per line with place, light and the props that prove it; 3-7 places in a 30-60 s reel; list which sets exist and which must be built. Render one still per place (`HASH="?k=0.4&places=..."`) and show it before animating.
Start from the brief's visual journey and editing specifics; fill only gaps. **Apply `guides/editing-grammar.md`:** a new framing every 1.5-2.5 s; ≥3 carried transitions marked in the camera column; the mechanism cutaway; one hero insert with `fxGlint` + glow; diegetic screen/sign gags; a crowd shot for a group; light per shot following the story; an effect in most shots. Add a **post column** (whip blur ranges, glow boosts) and write `work/post.json` from it. English: keep y 1000-1300 clear for captions.
**All on-screen text follows `guides/caption-style.md`:** write `work/text.json`, mark every person and each shot's hero prop `protect: true`, wire `engine/protect.js` into `main.js`.
One row per shot: frames, words, setting, light, camera move, characters/poses/expressions, effects, SFX cue.
- **Frame 0 = the hook's first-frame layer** (strongest mid-action image). English: no hook title overlay. Nepali: the hook title card (`drawHook`, designed, word-by-word reveal; overlays via `drawOverlay`, glowing outlined text, no box) clear of the hero's face and raised props.
- **Every line gets a picture that proves it** (cause and effect in one frame; a science line needs a science image). Usually one shot per phrase, split long phrases. Vary shot sizes; light for beats; a time or place jump gets a white flash.
- The twist gets a sting (music to a low drone + low hit, never dead silence; push-in with roll); the payoff lands on the final word. Optional 1 s host intro/outro with the Curious Manche.

### 4.3 World (`SCENES` in `web/story.js`, props in `web/props.js`)
Each part of the reel names a set and a look: `{ from, to, set: "road", look: "rainNight", opts: { hole: true } }`. Missing place: copy `sets/_blank.js`, build it from the parts in `parts.js` (`guides/scenes.md` §4-6) and save it in the kit's `engine/scene3d/sets/` as well as in the reel. Change place on an action that carries over; sound changes on the same frame. Props that people touch or get hit by are real 3D. For the older painted sets (`example/ganja-kanuni/`, `example/yalambar/web/world.js`):
Primitives with painted canvas textures (`paint.js`), `tbox` for constant texel density, a 2-step toon gradient, fog = horizon colour, far-apart areas per place, flat normals for low-poly rocks/mountains.

### 4.4 Cast
**The Curious Manche is `web/manche.js`:** `draw(ctx, pose({...}), x, y, scale, { light: LIGHT })`, faces from `MOODS`, one card per person in `cardsAt(f)` (`person()` in `web/cast.js` adds shutter blur and the light of the place). **Act with the ready moves and faces** (`guides/character-animation.md`): `cut([[0, moves.walk], [1.4, moves.take]])`, any move with any `MOODS` face; write new moves into the kit's `engine/manche_moves.js`. His fixed features and the things never to add are in `example/manche-lane/README.md`. Ask the user how the supporting cast should look before drawing it (not decided yet). Show a one-image sheet of any new character or outfit, then a moving preview, before building scenes with it.
Older white-head cast (only for a reel that stays on the old look; `web/roman.js`, `nepal.js` → `web/toon.js`):
Rebuild with `sheet2.sh` (`toon.js` = `toon.base.js` + `draco.js` + the reel's own cast file last; it also runs `node --check` and renders a stills sheet). bodyFront hooks (`tools/patch_toon.py`): `armFn` (POSES + `armBlend`), `behind`, `front`, `headExtra`, `back: true`. Facing vector per card, back-view when the camera is behind. Card keys hold every visual parameter, quantised with `q()`. Render a character test sheet before using new designs.

### 4.5 Motion
In the shot plan give every line a move and a face; 2-3 crazy faces per 30 s, on the punchlines, camera `mid` or `close`.
**Follow "How he moves" in `example/manche-lane/README.md`**: snap and hold, anticipation, head first and hands last, living holds, planted feet, shutter blur (`soft: true`). Render `HASH="?k=0.4" node render.mjs stills/lo "0-<N-1>" 3` and look at the strip before the full render.
`camFromKeys` smootherstep glides; holds always creep; kicks on impacts; rolls on drama; continuous moves over cuts except place/time jumps. `motion.js` helpers: `whip(f0, A, B, len)` (camera keys + a `post.json` blur entry: always add it, an unblurred whip strobes; give each entry `lo`/`hi` = its shot's first/last frame so blur never crosses a cut), `followCam(posAt, f, {offset, lag, lead, half})`, `crowd(n, {x0, x1, z0, z1})`, `M.inOut`. Characters never freeze; animate actions for real (rules in `LESSONS.md` "Staging"). Something always moves; nothing is still for 0.4 s.

### 4.6 Look check (STOP here for the user)
`node render.mjs stills/a "<mid-frame of each shot>,..."` then `python3 sheet.py stills/a stills/sheet_a.jpg`. Read `work/text_report.json` (no `coversProtected`, no `frameWarnings`, contrast ≥4.5/3). Look at the sheet yourself first and fix: camera inside geometry, faces hidden, characters out of frame, mirrored text, boxed glows, a cause hidden behind its actor. Include a still mid-whip (smoothly blurred) and check the glow (no grey haze on bright skies). English: read the `CAPTIONS` line and `captions.blocked`. Then `open stills/sheet_a.jpg` with a one-line shot list and wait for OK.

### 4.7 Sound (`audio.py` → stems → `mix.py`)
Match the score and ambience to each reel's theme, place and mood; written to the beats, cinematic, never a happy loop, never dead air (the bed runs under the whole voice). Code template `example/manche-lane/audio.py` (recorded instruments and effects; add the credit line to the post caption when the effects are used). For drums, brass or drones the library lacks, borrow the synth parts of `example/ganja-kanuni/audio.py` or `example/yalambar/audio.py`. State the palette in the shot plan:
- Devotional/festival: drone, bansuri-like flute, tanpura, temple bells, gentle frame drum, no war drums. · War/legend/myth: war drums, braams, brass, choir, ostinato. · History: strings, slow pulse, pads, period instruments. · Trending news: modern tension, low synth pulse, ticking, clean hits. · Facts/science: curious plucks, light percussion, airy pads, reveal sting. · Mystery/horror: low drones, dissonant strings, heartbeat, near-silence.
- Ambience follows each shot's setting (river lapping, village birds/voices, city hum, night crickets, mountain wind, battlefield crowd), very low.
- Thriller structure: impact + braam open → drums + ostinato for action → drone/ticking/tremolo under dialogue → riser + reverse cymbal into hits → near-silent drop + heartbeat before the twist → biggest hit on the twist → choir + brass climax → final hit + gong.
- SFX and masking rules: `LESSONS.md` "Audio". Print per-section RMS (builds louder than drops).
`python3 mix.py voice.mp3 music.wav sfx.wav` (→ `mix_raw.wav`): confirm music -6.0 dB vs voice, SFX ≤ -12 dB. Then `sfx_check.py` and `audit.py` (limits in `LESSONS.md`); fix masking in the arrangement, not with ducking.

### 4.8 Render + finish
- `node gpucheck.mjs` once per machine (`GL=gpu` default on macOS; `swiftshader` slow fallback). `node render.mjs frames "0-<N-1>"` in the background, poll with `tail`; `RESUME=1` continues. Remind the user to keep the Mac awake (`caffeinate -i`).
- **After every full render:** `python3 framediff.py frames --planned "<cut and flash frames>"` (whip ranges from post.json count as planned). An unplanned fast move: blur in post.json if it is a deliberate whip, else slow it or cut on a word.
- Run the QA list at the end of `guides/editing-grammar.md` and "Final QA" in `LESSONS.md`.
- `bash finish.sh "Title"` → MP4 + `out/qa_sheet.jpg` (no frozen spans ≥0.4 s, no black frames, ~-14 LUFS). `open reels/<slug>/out/` and give a few lines per shot; offer captions, tweaks, or the next idea.

## Stage 5: After every reel
1. Add 2-6 general bullets under "Newest" in `LESSONS.md` (new rules only, no build diary).
2. Put new places in `engine/scene3d/sets/` (and the table in `guides/scenes.md`), new parts in `engine/scene3d/parts.js`, reusable new characters in their own `engine/` file, props in the example's `props.js`, new outfits in `engine/manche.js`, and new instruments in `tools/recorded.py`.
3. Offer post captions (Nepali + English, hook in the first 125 characters, 5 hashtags, sources for news) and, for YouTube Shorts, a title via `titles-and-thumbnails`.
4. Tidy: move the finished brief to `scripts/done/`, fold `LESSONS.md` "Newest" if it is long, commit no generated output. Remind the user to say "commit and push" (never force-push).
5. If a posted reel underperforms, run `retention-audit` with its retention graph; at 10+ reels run `channel-formula`.
