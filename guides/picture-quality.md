# Picture quality: the finish, and the check before every long render

## The finish (one line in `story.js`)
`import { FINISH } from "./finish.js"; export const STYLE = FINISH;` New reels use it. Without the line old reels look as before (checked on license-card: only the marigolds are rounder; since 2026-12-29 windows are dark by day and `idle` moves more; since 2026-12-30 poses arrive softly and plaster has no stains). `?style=0` in `HASH` shows the same frame without it.

| Part | What it does | Change it when |
|---|---|---|
| `rim` 1 | thin warm edge on the sun side of people and animals, cool edge on the other, inside the ink line | 0.6 in fog or flat grey light; `style: { rimC: [r, g, b] }` for a coloured lamp |
| body light | light and shade on people in places without their own `card.vol` (`BODY` in `finish.js`) | give the place its own `vol` when the lamp is not the sun |
| `ink` 1 | animals get the same dark outline as the people | 0 for a realistic animal in the distance |
| `paint` 0.8 | small texture in the background melts into brush-size patches, more with distance | 0.5 when a far detail must be readable |
| `pop` 0.5 | distance loses a little colour, the air behind a figure is lighter, empty corners are darker | 0.9 when a busy background still fights with the face |
| `gobo` | light pattern on the set: `leaf` `cloud` `window` `none`, set per place with `style: { gobo, goboK (strength), goboHi (brightest spot) }`. It switches itself off without sun | `none` in rooms with lamps only |
| `fill` 0.72, `key` 1.5 | in sunny looks the sky gives less light and the sun more, so shadows can be seen. Nothing changes in grey or night looks | `fill` 0.55 for drama, 0.9 for a soft comedy room |
| shadows | every person throws a full shadow, whatever side the sun is on, and has a dark spot under each boot | `contact: 0` on a card that does not touch the ground |
| `sat` 1.07, `con` 0.05, `expo` 1.17 | keeps the opening frame as strong as before the finish | compare frame 0 with `?style=0` at phone size |
| `dof` 0.62 | less blur than before, because the painting already calms the background | |
| `style: { expo }` | brighter or darker for one place | if faces look dull at phone size |

`export const fxAt = (f) => ({ lines: 1, at: [x, y], c: [r, g, b] })` draws hand-made focus lines behind the figure. Once or twice in a reel, on the biggest reaction, 12-18 frames.
**Text stays sharp by itself:** `T.sign`, `T.panel` (under 2.6 m wide) and everything at his own distance (cards, papers, phones) are never painted. A far text mesh you build yourself needs `mesh.userData.keep = true`.
`T.scatter(n, { box, c, size })` puts petals, rice or paper on an empty floor. Cost: under 1 s a frame at 648x1152 on the cloud machine.

## The light (2026-12-30, `engine/scene3d/light.js`)
It works by itself in every reel with `STYLE = FINISH`. For every shot:
1. **The sun moves.** By day it stands in front of him, about 54 degrees to one side and 30-40 up, on a line that no house or tree blocks. Golden hour (`sun.back: 1` in `looks.js`) keeps the sun behind him and a reflector lifts his face. Rooms keep the sun of their window.
2. **The place lights him.** A small camera looks round from where he stands; its colours (sky, sunny floor, red tent, lamps) fall on him. In the shade of a house or another person he is in shade.
3. **Shadows on him:** the head's shadow on collar and chest, the arm's shadow on the jacket.
4. **Colour jumps:** a lit red wall reddens the floor next to it. **Dust shows the sun** where it comes through a window or a tree.
5. **Exposure and black point are measured** on the empty place, so every shot uses the whole range. `mid` in `looks.js` = how bright the middle of the picture should be.

Change it for one place with `tune: { style: { ... } }`: `gaffer: 0` (leave the sun alone) · `keyK` (sun on him) · `fillK` (his shade side) · `placeTint` 0.36 (how much of the room's colour he takes) · `bounce` 0.9 · `air` 1 · `meter` 0.75 (0 = no automatic exposure) · `soft` 0.25. A story can place the sun itself: `export const sunAt = (f) => [x, y, z]`.
**Try values without editing:** `HASH='?k=0.4&st={"air":0}'` (URL-encoded), and `&light=log` prints which sun was chosen and what the exposure did.
**Edges** (`edge: 0` switches it off): the last step smooths stair-stepped outlines. The rim light starts inside the black outline; on the outline it looks like a second line.
Leaves in the `leaf` pattern have the shape of leaves since this date; before, the pattern looked like dirt on a wall. The stains in the plaster texture are gone for the same reason.

## Scorecard: look at the stills sheet, 0-2 points each, fix every 0 before the long render
1. **Phone test.** At 200 px wide, is it clear in one second who it is and what he feels?
2. **Grey test.** Turn the sheet grey (`ImageOps.grayscale`). The face must differ from what is right behind it. If not: move the camera, not the brightness. **As a number:** render the same stills with and without `&nocast=1`, then `python3 standout.py stills/on stills/off`; 70 and up reads at a glance, under 55 he gets lost. What helps, in this order: another camera height (low = sky behind him), a lighter or darker wall behind him (`counter` in `office`), fewer props (`pole: false, goods: false, parked: 0` in `road`, `tidy: true` in `village`). Turning `pop` up hardly changes it.
3. **One light.** The sun patch, the shadow and the lit side of the face all agree, and he has a lit side and a shaded side.
4. **One style.** Nothing in the frame looks as if it came from another cartoon.
5. **Three depths.** Something near, the figure, something far.
6. **No empty third.** A bare floor or counter in a third of the frame needs a prop that belongs to the story. The lowest fifth is under the app's buttons and caption: nothing important there.
7. **Quiet background.** The most colourful thing in the frame is the figure or the joke.
8. **Clean edges.** No pole out of a head, no sign cut in half, no lit windows at noon.
9. **Colour per beat.** The scenes on the sheet have clearly different colours, and the punchline has the strongest one.
10. **Alive.** Nobody holds one pose for more than a third of a second. A standing person changes legs, glances, breathes; a big move is prepared before it happens.
11. **Moving proof.** Twenty frames in a row at the biggest move: no flicker, no popping.

## `node check.mjs` (2026-12-31): the engine looks before you do
Run it on the stills and again before the long render; 40 s of film take about 3 minutes on the cloud machine. It prints FIX and LOOK lines and draws `stills/check.jpg` (red = fix, yellow = look). `node check.mjs 586-702` looks at one part. `finish.sh` warns when it was not run after the last change.

| Line | It means | What helps |
|---|---|---|
| HOOK | little changes in the first 15 frames (under 6 = fix; the licence reel has 41, the token loop 31) or no title on frame 0 | start inside the danger; let something hit him; jump in with the camera |
| FACE | a prop, another person or the frame edge covers eyes to mouth for 0.4 s or more | lower the prop under the chin, move the camera back, put people 0.7 m apart |
| MUST | a thing the joke needs is outside, hidden, smaller than 7 % of the width, or shorter than 12 frames on screen | move the thing, not only the camera |
| COLOUR | his jacket, or a MUST thing, melts into what is right behind it (over 55 % of its outline = fix) | another wall or counter colour, another camera height; never the brightness |

In `story.js`: `export const MUST = [{ name: "car jack", from: 6, to: 59, obj: () => jackGroup }];` for everything the joke does not work without (`example/idea-scenes`). A gag that covers his face on purpose: `export const FACE_OK = [[from, to, "why"]];` (`example/license-card`).
Tested on six scenes broken on purpose (all found) and on four good ones. It does not see: ugly hands, a dull joke, a wrong word.

## What we took from films, and what we left
- Lighting drawn figures in separate layers (key, shade, rim, bounce) comes from hand-drawn features made in 3D light. That is `vol` + `rim` here.
- Detail only where the eye should go: `paint` + `pop`.
- 2D drawing on top of 3D for one hit: `fxAt`.
- **Not taken:** choppy "on twos" movement for people. It suits fights, and he asked for smooth, natural movement.
- **Not taken:** 60 frames a second. Instagram and TikTok accept it, but it doubles the render time and some viewers get 30 anyway. Smoothness comes from soft starts and motion blur.
- **Not taken:** faster cutting. Measured explainer channels change shot every 2.5-3.5 s; our reels already cut faster than that.

## The file that goes out (`tools/finish.sh`, 2026-12-30)
- **HD colour.** The files used to carry the old SD colour matrix; phones read them as HD and shifted strong reds and greens a little. Now converted and labelled bt709.
- **At most 20 Mbit/s**, under the 25 that Instagram takes. More is thrown away by the app.
- In the app: Settings, "Upload at highest quality" on. 1080x1920, 30 fps. Not worth it: 4K, 60 fps, removing the grain (tested: no visible difference after compression).
