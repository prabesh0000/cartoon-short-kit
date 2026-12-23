# The look and build standard: "राम्रो कि नराम्रो?" (ganja-kanuni v2, 2026-12-22)

Mr. P on v2 (2026-12-23): "liked v2 ... so we work with the things from v2 now on." It followed bholi-aaunus (3D mesh people), which was rejected.
Nepali comedy debate, 47.6 s, 32 shots, 7 places. Brief: `scripts/done/ganja-kanuni.md`. Shot plan: `work/PLAN.md` (its table is the v1 plan; `web/story.js` is the final v2 camera).

## Start every new reel from here
```
bash tools/setup.sh reels/<slug>
cp example/ganja-kanuni/web/* reels/<slug>/web/
cp vendor/three.module.js reels/<slug>/web/
cp example/ganja-kanuni/{audio.py,post.js,textlayer.js,sheet2.sh} reels/<slug>/   # must overwrite the setup.sh copies
cd reels/<slug> && bash sheet2.sh t "0,620,1060"     # rebuilds web/toon.js, renders a stills sheet
```
Then rewrite `story.js`, `world.js`, `audio.py`, `work/post.json`, `work/text.json`, and replace `ganja.js` with the reel's own cast file (suffix every name; change the file name in `sheet2.sh`).
`toon.js` = `toon.base.js` (full cast library) + `draco.js` + the cast file. Do not use the `cat` line that setup.sh prints: it builds the older cast.

## What makes it the standard (keep all of it)
- **People are white-head inked cards; the world is real 3D**: lit materials, soft shadows, one light preset per place (`LIGHTS`). Never 3D mesh people.
- **Talking shots move**: wide enough to see the place, a 7 f push to a close-up on the key phrase, a short hold, then pull back (shots 9 and 14). In a debate both sides get the same moves and near-equal time.
- **Push to the hero prop** on the word that decides it (the scale, shot 20).
- **No long still shot at the end**: side move, jump to a close-up on the gasp, pull back, prop snaps shut on the last word (shots 30-32).
- **Every place is lived in**: passers-by in the lane, customers at the shop, paragliders + villagers + a walking farmer in the hills. A character may carry across a cut.
- **Whips start and land with a person in frame**: yaw about 13°, not 26° (`IN` / `OUT` helpers in `story.js`).
- **Blur never crosses a cut**: every range in `work/post.json` has `lo` / `hi` (first and last frame of its shot), read by this folder's `post.js`.
- **Text**: hook title and beat words are large (`SIZE` in `textlayer.js`: hook 104, beat 128), clear of faces.
- **Sound**: the score changes colour per place and rests under the punchline; each SFX cue is peak-normalised so one loud thud cannot bury the rest; soft whooshes on pushes; music -6 dB, SFX -12 dB against the voice.
