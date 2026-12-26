# Reference study (2026-11-29): what the three reference shorts do that our reels don't
**2026-12-26:** the pace, camera, sets and sound notes below still hold. The character notes (pure white heads, black stick limbs) are replaced by `example/manche-lane/README.md`, and places are chosen with `guides/scenes.md`.

Source files: `../references/` (The Ancient Jar That Warned an Empire 64.9 s, Why Astronauts Can't Flush in Space 61.3 s,
Why Samurai Feared The Flying Thunder 59.1 s). Measured frame by frame (1 fps sheets, 8 fps motion strips, full-res stills),
with colour statistics, cut detection, Whisper transcripts and audio band analysis, side by side with our chiya and pope reels.
User verdict on chiya / pope: "very bad and bland". **This file is the target; `guides/editing-grammar.md` is the pacing layer on top.**

## 1. The gap in one line each
| Area | References | Ours (chiya, pope) |
|---|---|---|
| World | Rich, detailed 3D sets (ornate throne, rose window, patterned carpets, curtains with folds, armour racks, campfires, starfields, ship interiors), real depth, props everywhere | Boxes with flat painted textures; a few props; empty walls |
| Light / colour | **Complementary warm/cool** (warm firelight/candles vs cool blue night/windows), darker and moodier (mean luma 0.25-0.44), moderate saturation 0.36-0.52 | **Monotone warm** (pope 84 % orange/red, 3 % blue), saturation 0.51-0.56, flat even light |
| Characters | **Pure white heads**, big (≈35-40 % of height), thin black stick limbs with dot hands, narrow capsule bodies with **textured clothing** (scale armour, plaid, hatching, sashes, belts), hand-drawn wobbly ink | Skin-tone heads (≈28 % of height), coloured limb strokes, wide bean torsos, flat clothing |
| Acting | Full-body poses: crouch with bent knees, bend 40° to pick up, shake a prop, lean, walk, sit, fall; head tilts; a new face every 1-2 s (shock circles, ><, tears, sweat, teeth) | Mostly seated/standing; arm-pose swaps; idle bob |
| Camera | **Constant smooth motion** (median frame motion 6-9 vs our 2-4); arcs/orbits around the subject with parallax; push-ins onto the hero prop; whips with blur; dissolves; only **4-10 hard cuts per minute** | Mostly static framings with slow creeps and many cuts |
| Story | A narrative with characters doing things, **3.4-3.6 words/s**, characters speak their own lines in quotes | Fact list read slower (2-2.5 w/s) with symbols and cards |
| Sound | Full-range bed: **defined rhythmic lows on beats, a melodic mid layer (500 Hz-2 kHz), bright percussive air 4-10 kHz**; a transient hit every ~2 s (30 onsets/min); bed 5-8 dB under the voice in gaps; -14.1 LUFS, LRA ≈2 LU | A **muddy constant low wall (20-300 Hz)** from drones/pads; mids carved out, SFX low-passed at 3.6 kHz, so highs vanish between words |

## 2. Characters (how to build them)
- **Head:** near-white `#F4F3EF` (not skin), soft grey shading on the far side (≈10 % darker), thick dark ink ring (≈6 px at 1080 wide) with a hand-drawn wobble. Head width ≈ 0.85-1.0 × body width; head ≈ 35-40 % of total height.
- **Face:** small, high-contrast features in the middle third of the head: dot or dash eyes (wide white circles + pupils for shock), thick tapered brows that do most of the acting, a small mouth (dash, O, teeth-grin, frown). No nose. Extras: sweat drop, blush, tears, `><` squeeze, swirl eyes.
- **Body:** narrow rounded capsule/rectangle, slightly tapered; long robes reach the ground on officials. **Clothing is the identity**: strong colour block + pattern texture (armour scales, plaid weave, quilting, embroidered sash, belts, buttons, collar) drawn with pencil-like hatching.
- **Limbs:** thin black lines (≈5 px), knees and elbows bend, small black dot hands, black stick legs with tiny feet. Never coloured sleeves on stick arms.
- **Hats carry the era** (Chinese official cap with pins, samurai kabuto, captain's hat, helmets with plumes).
- **Props they hold are 3D objects** (bronze ball, bomb, sword) or richly drawn, and the hand actually holds them.
- Characters **cast real shadows** on the floor (card shadows), and background extras react (laughing guards lean on each other).

## 3. Scenes (how worlds are built)
- One **continuous, detailed world per story** (throne room → city gates → hill at sunset → night camp → inside the jar), each place dense with props in foreground, midground and background: there is never a bare wall.
- **Depth layers:** foreground prop (blurred), subject, a lit midground, a hazy background (mountains, city, starfield). DOF on every close shot.
- **Materials read:** gold is glossy with highlights, stone has blocks and grime, cloth has folds, carpets have patterns, wood has grain. Hero props (the jar, dragon heads, the bomb, the fuse spool) are detailed models with glints.
- **Light design per scene:** a warm key (candles, fire, lamps, sunset) against a cool fill/sky (blue night, moonlight, space); pools of light with darker surroundings; bloom on every light source; atmospheric haze; god rays.
- **Crowds** for scale (hundreds of soldiers in the courtyard, a whole camp around a fire).

## 4. Animation and camera
- Characters **act with the whole body every line**: crouch, creep, bend down, pick up, shake, raise a sword, flinch, fall asleep, sneak; anticipation → action → settle; 8-12 fps pose changes on the body, faces switch on the word.
- **Camera never stops**: slow arcs/orbits around the subject (background parallax), push-ins to the hero prop, pull-backs to reveal crowds/places, whips with heavy motion blur to the next subject, a dissolve for a time skip. Hard cuts only for big place/time jumps.
- Inserts go **macro onto the mechanism** (pendulum inside the jar, fuse wound on a spool, ice crystals boiling) as a continuous dive, not a flat diagram card.

## 5. Sound
- Loudness -14.1 LUFS integrated, **LRA ≈ 2 LU** (dense, consistent), peaks ≈ -2 dBFS.
- Bed level in narration gaps: **-5 to -8 dB under the voice**; gaps are short (0.3-0.45 s), so the bed is felt mostly *under* speech.
- Bed spectrum (in gaps, relative): lows -6 to -9 dB (punchy, not sustained), low-mids -4 to -6, mids -6 to -8, upper mids -11 to -13, **highs 4-12 kHz -5 to -9** (shakers, hats, shimmers, whooshes, sparkles): bright, not muffled.
- **≈30 transient accents per minute** (a hit, whoosh, pop, impact or musical stab every ~2 s), synced to picture events.
- Music is genre-coloured (orchestral-ethnic for the jar/samurai, sci-fi pulse for space) with a rhythm section, not drones.
- **Our fixes:** stop the constant sub/low pads; use rhythmic low hits (kick/taiko/timp on beats); a melodic layer in 500 Hz-2 kHz at moderate level; bright percussion and SFX up to 10 kHz (no 3.6 kHz low-pass); carve the voice band with a gentle dip (-3 to -4 dB, not -86 % subtraction); one SFX accent every ~2 s on picture events; keep -14 LUFS.

## 6. Checklist for every reel from now on
- [ ] White heads, black stick limbs + dot hands, patterned clothing, era hats; head ≈ 35-40 % of height.
- [ ] Every line: a full-body action pose + a new face; extras react.
- [ ] Each place is a dense, layered set (foreground/mid/background), never a bare wall; hero props detailed with glints.
- [ ] Complementary light: warm key + cool fill/sky; darker surroundings, bloom, haze; saturation ≈ 0.4-0.5; check the hue mix has both warm and cool.
- [ ] Camera always moving (arcs, push-ins, pull-backs, whips); ≤10 hard cuts per minute.
- [ ] Mechanism as a macro dive inside the object, not a flat diagram card.
- [ ] Sound: rhythmic, full-range, bright; ~30 accents/min; bed 5-8 dB under the voice; no low-frequency mud.
- [ ] Script: a character story at ~3.5 words/s (English) with spoken lines.
