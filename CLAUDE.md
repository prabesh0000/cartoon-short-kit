# The Curious Manche: reel studio

Production kit for **The Curious Manche** (मान्छे = person), an animated reel channel by Prabesh ("Mr. P"). Loaded every session: keep it short and current.

## What we make
- Vertical animated reels, 1080x1920, 30 fps, **30-60 s set by the story**, for Instagram, TikTok, YouTube Shorts, Facebook. Topics: stories and legends, history, trending news, surprising facts (international, not only Nepal).
- Language by platform: **YouTube = English fact videos** (English script, narrator, on-screen text). **Instagram/TikTok/Facebook = Nepali (Devanagari).** The brief (`scripts/<slug>.md`) names the language and voice (ElevenLabs, Azure, Kokoro or the user's recording; timing works the same).
- Look: the new Curious Manche (inked 2D card, natural skin, green jacket, yellow boots) in real 3D places with real light and soft focus. **Every reel gets the places its script asks for** (`guides/scenes.md`).

## How to work here
- **Start of every session: `git pull`** (scripts planned in the claude.ai chat arrive as `scripts/<slug>.md`).
- Make a reel with the **make-reel** skill (`/make-reel`). Each reel has a per-video brief in `scripts/<slug>.md` (template `scripts/_TEMPLATE.md`); follow it, it overrides defaults.
- **Read `LESSONS.md` (the distilled rules), `guides/reference-study.md` (the quality target: the three shorts in `../references/`) and `guides/editing-grammar.md` before every reel.** The older reference-style pieces (held props, camera splines, bright rhythmic score) live in `example/chiya/`. Do not read `docs/lessons-archive.md` whole; grep it for a keyword.
- **Instagram / TikTok / Facebook (Nepali) scripts are written in the comedy style by default** (user, 2026-12-14): `guides/comedy-style.md` (one format A or B, core beat ×4-5, 30 s skeleton, §11 pre-lock checklist; §14 for daily-Nepal-problem rants opening "हैन यो नेपालमा…"). Read §12 before planning shots (punchline frames, reaction holds, literal-metaphor gags, callback framing, SFX motifs). Facebook = the same skeleton, calmer. YouTube stays English storytelling.
- Every script goes through `storytelling-hooks` (5 hook options, three hook layers, one arc, bookend + one CTA). Also available: `titles-and-thumbnails`, `retention-audit`, `channel-formula` (yaxeen/storytelling-skills, MIT, `licenses/`).
- **THE STANDARD (2026-12-26): `example/manche-lane/`** for the character, movement, 3D world, light and sound. Read its README. Start a reel with `bash tools/setup_reel.sh reels/<slug>` (`example/places/`: six places in one clip). People are inked cards, never 3D mesh people; props and places are real 3D. **Movement gets a small preview render before the full one.**
- **Places follow the script** (user, 2026-12-26: "the scenes should be different according to the demand of the reel"): before any code, list the place and light of every line, use or **build** sets in `engine/scene3d/sets/`, and show one still per place. The lane is one set, never the default. Rules, sets, looks and parts: `guides/scenes.md`.
- **Still the model for a talking reel: `example/ganja-kanuni/`** (v2, 2026-12-23): several places, talking shots that push in and pull back, lived-in backgrounds, whips with a person in frame, a moving close-up ending. Take its staging, not its white-head narrator.
- **Also keep from `example/meat-shower/`** (user 2026-11-27, the earlier standard): action hook at frame 0, a new framing every ~2 s, carried motion-blurred transitions, props animated as real actions, gags/crowds, effects in every shot, a score that follows the story; for English reels its word captions and loop ending. `example/manjushri/`, `yalambar/`, `ice-capsule/` are for specific techniques only (ice-capsule: loops, safe-area text, diagrams, SFX checks).
- Voiceovers arrive in `inbox/`; each reel is built in `reels/<slug>/` (git-ignored); brand assets in `brand/`. Never rebuild the engine from memory (`engine/`, `tools/`, `vendor/`).
- **Keep the repo tidy:** `scripts/` holds only pending briefs; move a brief to `scripts/done/` once its reel ships. Never commit renders, frames, voiceovers, contact sheets or other regenerable output. Keep `LESSONS.md` near 16 KB (fold "Newest" into the sections, move detail to the archive). Update README/docs when a file moves.
- Commit or push only when asked. **"end" = commit everything and push.** Otherwise end a session by reminding them to say "commit and push" so lessons reach GitHub. Never force-push.

## The user's standing preferences
- Be direct and concise, prioritise accuracy, verify facts by web search, say plainly when uncertain. News: 2+ sources per claim.
- **Music: cinematic and thrilling, never a happy repetitive loop**, fitted to each reel's theme and setting (devotional for festivals, drums for war legends, modern pulse for news; ambience per shot), and it changes with the story. **Real recordings first** (user, 2026-12-25): `tools/recorded.py` + `example/manche-lane/audio.py`; get them once with `tools/get_sounds.sh`, and add the credit line when the effects are used. Synth templates for sounds the library lacks: `example/ganja-kanuni/audio.py`, `example/manjushri/audio.py`, `example/yalambar/audio.py`.
- **SFX on key transitions and actions, always soft and soothing**: -12 dB, peaks ≤0.4x the voice (Chhath was too loud).
- Hooks: open mid-action on the strongest image; question hooks about known stories work. End on the twist, then a bookend comment question. Scripts flow like one story (linking words, twist planted early). Voiceover: dramatic news-anchor energy, not whispers.
- Script size: Nepali ~2 words/s (60 words ≈ 30 s), English ~2.5 words/s (75 ≈ 30 s); the real voice file rules.
- **Captions:** English reels get word-by-word captions (`tools/captions.py`; bold white + black outline) and **no hook title overlay**; beat overlays only for unspoken words (LOOK UP, BLEGH!). Nepali reels keep style A key-phrase overlays only.
- **Overlays: style A** (`guides/caption-style.md`) from `work/text.json`, drawn by the text layer: never blocked, never blocking (mark people and hero props `protect: true`), colours adapt to the background. Zero flags in `work/text_report.json` before delivery.
- Show a stills contact sheet before the long render. **Recheck before delivering:** `tools/audit.py`, `tools/framediff.py`, and every line has a picture that proves it. Nepali reels open with the central question as a designed title card over the mid-action frame 0.

## Brand
The Curious Manche; handle @thecuriousmanche (fallback @curiousmanche) on every platform. **Permanent character (approved 2026-12-26): `engine/manche.js`**, sheet in `brand/manche_character.jpg`. Messy dark hair, sleepy eyes, green jacket, striped tee, yellow boots; funny, sarcastic, roasts. Never a dhaka topi, a white face, red cheeks or magic extras on him. The old topi mascot (`engine/mascot.js`, `brand/mascot_transparent.png`) is for old reels only. Profile photos (redrawn 2026-12-26 with him and Nepal scenes): `brand/profile_orange.png`, `_blue`, `_yellow`, `manche_transparent.png`; edit `brand/profile.js`, then `node tools/profile.mjs`. Close-up faces: both eyes alike and looking at the viewer; one half-shut eye plus a side glance looked weird.

## Machine (macOS)
Render with `GL=gpu` (default; check once with `node gpucheck.mjs` in a reel project; a small motion preview is `HASH="?k=0.4"` on the new engine; `GL=swiftshader` is the slow fallback). `caffeinate -i` during renders. Caption fonts: "Kohinoor Devanagari", "Devanagari Sangam MN" (both cover English letters).
