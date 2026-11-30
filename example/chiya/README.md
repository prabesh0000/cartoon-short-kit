# Reference-style rebuild: "चिया र सुट्टा किन परफेक्ट लाग्छ?" (2026-11-29)

Nepali Instagram/Facebook fact reel, 58.9 s, rebuilt after studying the three reference shorts (`guides/reference-study.md`).
Brief: `scripts/done/chiya.md`. The user's notes during the rebuild are in `LESSONS.md` (2026-11-29 chiya entries).

## What it adds over `example/meat-shower/` (use these pieces in new reels)
- **Reference characters** (`toonbaseM.js` patch + `chiya.js`): outfit flag `ref: true` + `build: "ref"` / `"refStout"` gives
  white heads (`#F4F3EF`, neutral shading), bigger heads, thin black stick limbs with a light rim, dot hands; patterned
  clothing with pencil hatching (`clothesC`, `hatchC`).
- **Held props stay in the hand** (`toonbaseM.js` `afterHead` hook + `chiya.js` `armMixC`): props and the hand that holds
  them draw after the head; each arm blends on its own (`L` / `R` = [pose a, pose b, k]) over ~9 frames
  (`win()` in `story.js`); glass rests at the belly, cigarette on the lap; no sway while holding.
- **Seated rig with legs** (`pope.js` `seatedP`), dusk complementary lighting (teal stall vs warm bulbs, lamp point lights,
  bulb halos), dense set dressing (`world.js`), a 3D bedroom for the night beat.
- **Camera** (`story.js`): one continuous Catmull-Rom spline per place (`SEGS`, `camSpline`), cuts only at place changes,
  whip-pans with short blur, DOF that refocuses right after a place change, camera-facing bubbles and arrows.
- **Sound** (`audio.py` v2): kick / clap / bright hats / madal + short bass + bansuri lick in the narration pauses,
  gentle voice-band dip, SFX air above 3-4 kHz, an accent about every 2 s.

## Start a reel from it
Copy `web/*` + `vendor/three.module.js` into `reels/<slug>/web/`, `audio.py` into the project, then
`cat web/toonbaseM.js web/pope.js web/<your cast>.js > web/toon.js` (chiya.js shows the cast style).
