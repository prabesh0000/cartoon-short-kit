# Curious Manche: reel studio

Production kit for **Curious Manche** (मान्छे = person; no "The" since 2026-12-26), the animated reel channel of Prabesh ("Mr. P"). Loaded every session: keep it short and current.

## What we make
- Vertical animated reels, 1080x1920, 30 fps, **30-60 s set by the story**.
- **Topics on Instagram, TikTok, Facebook (2026-12-26): daily Nepali life and new everyday issues**, at home and abroad: family, friends, buses, offices, bills, weddings, power cuts, queues. Everyday science only when it starts from something everyone has felt ("धुवाँ मलाई नै किन?").
- **Not on those three any more:** smoking, weed, vape, alcohol · politics and politicians · jokes that mock a real company by name. Gold, news, sport, legends and religion are paused until he says otherwise.
- **Instagram, TikTok, Facebook = Nepali (Devanagari), comedy style** (`guides/comedy-style.md`, one format A or B; Facebook calmer). **YouTube = English fact videos** (English script, voice and captions, storytelling style).
- Look: the Curious Manche, an inked 2D card with natural skin, in **real 3D places with real light, chosen for each script**.

## Start of a reel
1. `git pull`. Briefs from the claude.ai chat arrive as `scripts/<slug>.md`; the brief overrides the defaults here.
2. Voiceovers arrive in `inbox/` (git-ignored). First time on a computer: `bash tools/get_sounds.sh`.
3. Use the **make-reel** skill (`/make-reel`). Read `LESSONS.md` and `guides/editing-grammar.md` before every reel, the other guides when you reach that step:

| Step | Read |
|---|---|
| Script | `guides/comedy-style.md` (Nepali), skill `storytelling-hooks` |
| Places and light | `guides/scenes.md` |
| Faces, moves, talking | `guides/character-animation.md` |
| Camera moves, animals | `guides/camera.md` |
| Look of the picture, check before the long render | `guides/picture-quality.md` |
| How he looks and moves, sound | `example/manche-lane/README.md` |
| On-screen text | `guides/caption-style.md` |
| Titles, weak reels, channel pattern | skills `titles-and-thumbnails`, `retention-audit`, `channel-formula` |

Examples on the current engine: **`example/license-card/` (a full talking reel: copy its structure)**, `example/animals-angles/` (13 camera moves, animals), `example/token-loop/` (6 s loop without a voice), `example/idea-scenes/` (`MUST` list), `example/places/` (empty start), `example/expressions/`, `example/manche-lane/`. Older look, for technique only: `example/ganja-kanuni/` (debate staging, synth drums and brass), `example/meat-shower/` (English captions, loop). Ignore the other examples.

## Rules that never change
- **Places follow the script.** List place and light for every line before any code, build what is missing in `engine/scene3d/sets/`, show one still per place. No set is the default.
- **Character (approved 2026-12-26):** `engine/manche.js`, sheet `brand/manche_character.jpg`. Messy dark hair, sleepy eyes, green jacket, striped tee, yellow boots; funny, sarcastic, roasts. Never a dhaka topi, a white face, red cheeks or magic extras. Never 3D mesh people.
- **His role:** the funny narrator who roasts what everyone has been through and nobody says ("सबैले भोगेको, कसैले नभनेको कुरा"). He does not have to be in every scene: a shot can show only the situation while he talks over it.
- **Acting:** ready moves (`moves.take(t)`, `faint`, `rage` ...) and `MOODS`. Crazy faces are punches: 2-3 a reel, camera close, sound on the same frame. Never pose him by hand if a move exists. Ask before deciding how a new supporting person looks.
- **Before the full render:** `node check.mjs` with nothing to fix (catchy start, face free, punchline in the frame, colours against his jacket), show him the stills sheet and wait for his OK, then check the movement yourself in a small preview (`HASH="?k=0.4"`).
- **Hook, always catchy (loops too):** mid-action on the strongest image, the big moment by frame 15; two or three openings per reel (`openings.sh`, `guides/editing-grammar.md`). Nepali reels open with the question as a designed title card over the action. Nepali reels end on the twist, **a line people send to a friend** (§4b, never "tag" or "share") and his goodbye (`guides/comedy-style.md` §4); English ones on the twist, a bookend and one comment question.
- **Music:** cinematic, fitted to the theme, changes with the story, never a happy loop. Real recordings first (`tools/recorded.py`); synth only for what the library lacks. **Effects:** on key actions, soft (-12 dB, peaks at most 0.4x the voice). Credit line in the caption when the recorded effects are used.
- **Voice:** never edited. Energetic, not whispered. Nepali about 2 words/s, English about 2.5; the real file rules.
- **Text:** Nepali = key-phrase overlays; English = word captions, no hook title. On covers and endings the big word takes its look from the scene (`guides/caption-style.md`). Zero flags in `work/text_report.json`.
- **Facts:** verify by web search, 2+ sources for news, say plainly when uncertain.
- Before delivering: the "Final check" list in `LESSONS.md`.

## Working with him
- Direct and concise, accuracy first.
- Commit or push only when asked. **"end" = commit everything and push.** Otherwise end by reminding him to say "commit and push". Never force-push.
- Keep the repo tidy: `scripts/` holds pending briefs, finished ones go to `scripts/done/`. No renders, frames, voiceovers or photos in git. `LESSONS.md` stays under 16 KB. Update the docs when a file moves.

## Brand
Name shown: **Curious Manche**. Handle `curiousmanche` where it is free. Hashtag #CuriousManche. **Profile picture in use: `brand/profile.png`** (yellow, Nepali cards, name on a red sign). Also in `brand/`: `profile_orange.png`, `_blue`, `_yellow`, `manche_transparent.png`. To change them, edit `brand/profile.js`, then `node tools/profile.mjs`. Close-up faces: both eyes alike, looking at the viewer. `mascot_transparent.png` is the old mascot.

## Machine (macOS)
`GL=gpu` is the default (`node gpucheck.mjs` once; `GL=swiftshader` is the slow fallback). `caffeinate -i` during renders. Caption fonts: "Kohinoor Devanagari", "Devanagari Sangam MN".
