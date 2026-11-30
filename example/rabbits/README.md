# "The Woman Who 'Gave Birth' to Rabbits" (rabbits), 2026-11-30

English YouTube history short (Mary Toft, 1726), 38.0 s, word captions, loops. Brief: `scripts/done/rabbits.md`.
Built on `example/thc/` + `example/chiya/`. Code only (no renders). Lessons: the 2026-11-30 rabbits entries in `LESSONS.md`.

## Reusable pieces
- **1720s cast** (`web/rabbits.js`): powdered wigs (grand / bob / tricorn), frock coats with waistcoat + cravat, a crest badge,
  a servant woman in a mob cap with a quilt, a porter with a coat lump, the King as a silhouette, cartoon rabbits (held by the ears / sit / peek).
- **Props + inserts**: candle, hanging date board, a side-view carriage with turning wheels, letters, a sealed report with a stamp,
  a confession page written by a quill, a FOOLED stamp, a tricorn on the floor.
- **Five places on one ground** (`web/world.js`): a timber-framed cottage with a real doorway + passage, a thatched village lane,
  a royal chamber, a night-blue London room, a stairwell. Keep each place's backdrop inside its own sector.
- **Whip-pans between places** (`WHIPS` in `web/story.js`), a loop that replays the shot-1 camera as a closed form (`camHook`),
  a faint backwards with `rotX` on a fixed card (`web/main.js`).
- **Score** `audio.py`: harpsichord motif + pizzicato in D minor, 128 eighths = the loop, a rumour build, a drop, tiptoe staccato, stamp hits.

## Rebuild
Copy `example/chiya/web/*`, `example/thc/web/*` and `vendor/three.module.js` into `reels/<slug>/web/`, then these files over them, and
`cat web/toonbaseM.js web/pope.js web/chiya.js web/thc.js web/rabbits.js > web/toon.js`.
