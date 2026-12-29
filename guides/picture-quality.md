# Picture quality: the finish, and the check before every long render

## The finish (one line in `story.js`)
`import { FINISH } from "./finish.js"; export const STYLE = FINISH;` New reels use it. Without the line old reels look as before (checked on license-card: only the marigolds are rounder; since 2026-12-29 windows are dark by day and `idle` moves more). `?style=0` in `HASH` shows the same frame without it.

| Part | What it does | Change it when |
|---|---|---|
| `rim` 1 | thin warm edge on the sun side of people and animals, cool edge on the other, inside the ink line | 0.6 in fog or flat grey light; `style: { rimC: [r, g, b] }` for a coloured lamp |
| body light | light and shade on people in places without their own `card.vol` (`BODY` in `finish.js`) | give the place its own `vol` when the lamp is not the sun |
| `ink` 1 | animals get the same dark outline as the people | 0 for a realistic animal in the distance |
| `paint` 0.8 | small texture in the background melts into brush-size patches, more with distance | 0.5 when a far detail must be readable |
| `pop` 0.5 | distance loses a little colour, the air behind a figure is lighter, empty corners are darker | 0.9 when a busy background still fights with the face |
| `gobo` | light pattern on the set: `leaf` `cloud` `window` `none`, set per place with `style: { gobo, goboK (strength), goboHi (brightest spot) }`. It switches itself off without sun | `none` in rooms with lamps only |
| `fill` 0.72, `key` 1.25 | in sunny looks the sky gives less light and the sun more, so shadows can be seen. Nothing changes in grey or night looks | `fill` 0.55 for drama, 0.9 for a soft comedy room |
| shadows | every person throws a full shadow, whatever side the sun is on, and has a dark spot under each boot | `contact: 0` on a card that does not touch the ground |
| `sat` 1.07, `con` 0.05, `expo` 1.17 | keeps the opening frame as strong as before the finish | compare frame 0 with `?style=0` at phone size |
| `dof` 0.62 | less blur than before, because the painting already calms the background | |
| `style: { expo }` | brighter or darker for one place | if faces look dull at phone size |

`export const fxAt = (f) => ({ lines: 1, at: [x, y], c: [r, g, b] })` draws hand-made focus lines behind the figure. Once or twice in a reel, on the biggest reaction, 12-18 frames.
**Text stays sharp by itself:** `T.sign`, `T.panel` (under 2.6 m wide) and everything at his own distance (cards, papers, phones) are never painted. A far text mesh you build yourself needs `mesh.userData.keep = true`.
`T.scatter(n, { box, c, size })` puts petals, rice or paper on an empty floor. Cost: under 1 s a frame at 648x1152 on the cloud machine.

## Scorecard: look at the stills sheet, 0-2 points each, fix every 0 before the long render
1. **Phone test.** At 200 px wide, is it clear in one second who it is and what he feels?
2. **Grey test.** Turn the sheet grey (`ImageOps.grayscale`). The face must differ from what is right behind it. If not: move the camera, not the brightness.
3. **One light.** The sun patch, the shadow and the lit side of the face all agree.
4. **One style.** Nothing in the frame looks as if it came from another cartoon.
5. **Three depths.** Something near, the figure, something far.
6. **No empty third.** A bare floor or counter in a third of the frame needs a prop that belongs to the story. The lowest fifth is under the app's buttons and caption: nothing important there.
7. **Quiet background.** The most colourful thing in the frame is the figure or the joke.
8. **Clean edges.** No pole out of a head, no sign cut in half, no lit windows at noon.
9. **Colour per beat.** The scenes on the sheet have clearly different colours, and the punchline has the strongest one.
10. **Alive.** Nobody holds one pose for more than a third of a second. A standing person changes legs, glances, breathes; a big move is prepared before it happens.
11. **Moving proof.** Twenty frames in a row at the biggest move: no flicker, no popping.

## What we took from films, and what we left
- Lighting drawn figures in separate layers (key, shade, rim, bounce) comes from hand-drawn features made in 3D light. That is `vol` + `rim` here.
- Detail only where the eye should go: `paint` + `pop`.
- 2D drawing on top of 3D for one hit: `fxAt`.
- **Not taken:** choppy "on twos" movement for people. It suits fights, and he asked for smooth, natural movement.
- **Not taken:** faster cutting. Measured explainer channels change shot every 2.5-3.5 s; our reels already cut faster than that.
