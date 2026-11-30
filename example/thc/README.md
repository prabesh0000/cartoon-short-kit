# "गजेडीको आँखा किन रातो?" (thc), 2026-11-30

Nepali Instagram myth-buster, 27.93 s, loops. Brief: `scripts/done/thc.md`. Built on `example/chiya/` (reference-style cast + engine).
Code only (no renders). Lessons: the 2026-11-30 thc entries in `LESSONS.md`.

## Reusable pieces
- **Red eyes that never look "high"**: eye kind `wideR` + `EYE_RED` in `example/chiya/web/toonbaseM.js`; `hairCut` raises a `hat: "hair"` hairline.
- **Body cut-away** `drawBodyT` (`web/thc.js`): an X-ray silhouette, a generated branching artery tree with a widening wave from the
  heart, flowing blood cells, receptors + docking molecules, width arrows, and a blood-pressure dial with its label under the pivot.
- **Eye XCU** `drawEyeT` (veins grow from the rim), thought bubbles with icons + red X (`drawIconBubT`), a police-lineup wall + spotlight pool.
- **Hi-res XCU** `headCard` in `web/story.js`: a head-crop copy of a person card at `res: 4`, 2 cm in front of the body card.
- **Whip-pans between two sets on one street** (bench + lineup ~4 m apart), loop ending on the frame-0 camera.
- **Score** `audio.py`: 96 eighths = the loop, wrapped stems, a dun-dun in a pause, a drop + hit on the reveal, a heartbeat build synced to camera pulses.

## Rebuild
Copy `example/chiya/web/*` + `vendor/three.module.js` into `reels/<slug>/web/`, then these files over them, and
`cat web/toonbaseM.js web/pope.js web/chiya.js web/thc.js > web/toon.js`.
