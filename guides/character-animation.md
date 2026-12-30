# Faces, moves and talking (the Curious Manche)

Everything is code in `engine/manche.js` (drawing, faces) and `engine/manche_moves.js` (body). See it run: `example/expressions/` ("One bad day").

## Use it in a reel (`web/story.js`)
```js
import { MOODS } from "./manche.js"; import { moves, cut, speak, say } from "./manche_moves.js"; import { person, FPS } from "./cast.js";
const act = cut([[0, moves.walk], [1.4, moves.take], [2.6, moves.faint]]);            // one move after another, seconds
export const cardsAt = (f, c, look) => [person("manche", act, f / FPS, { at: [0, 0, 0], look })];
moves.laugh(t, { f: MOODS.evil })                                                      // any move with any face
person("manche", speak((t) => moves.idle(t), MOUTH, start), t, { ... })               // talking: mouth, head, brows and hands follow the voice
```
`moves.<name>.dur` is its length in seconds, `.loop` means it can run for ever. For `walk`, move `at` by `WALK.vel * U` metres a second or his feet slide.

## How a pose arrives (2026-12-30)
`keys()` and `cut()` move every part by its own spring: eyes, then head, chest, first hand, second hand, each 1-3 frames after the last. A move starts softly, winds up a little the other way, passes its mark and settles. A long reach takes longer than a short one, a planted foot that must go elsewhere takes a small step, a head that turns far dips and blinks.
- Write the key on the word as before: `"back"` (snappy, swings past), `"out"` (quick, just arrives), `"io"` (calm). `"in"`, `"lin"`, `"bounce"` are played exactly as written: use them for falling and hitting.
- `keys(K, { wind: 0 })` switches the wind-up off (a man who is hit does not prepare for it).
- **Leave 0.35 s between two big poses.** Closer together the springs run into each other and he looks nervous.
- Holds are never still: weight, breath, head, hands and eyes drift by themselves (`live` in `follow()`; 0 when he must be frozen).
- Measure it: a hand that goes from rest to more than about 75 units a frame in one frame reads as a jump. The licence reel had 146, now 76.

## Moves
| For | Moves |
|---|---|
| Getting around | `walk` (`arms` swing 0..1.2, `lean`, `look`) `run` `panicRun` `sneak` `jump` `spin` |
| Big reactions | `take` (eyes fly out) `faint` `slip` `scared` `sneeze` `facepalm` `doze` (falls asleep, jumps awake) |
| Feelings | `laugh` `cry` `rage` `love` `celebrate` `sick` `dance` `money` |
| Standing | `idle` (changes legs every 2 s, glances, breathes; `arms: "easy" \| "pocket" \| "pockets" \| "hip" \| "hips" \| "fold"`, `seed` another rhythm for each person, `first` seconds until he first moves, `look: 0` eyes stay on the lens) `wait` (arms folded, tapping foot, eyes to the sky) `scratch` (back of the head, no idea) |
| Presenting | `talk` `think` `roast` (hands on hips, eyebrows dance) `wave` `clap` `lecture` (Kaka) `beckon` (Khalasi) `shrug` `namaste` |
| Everyday | `sit` (`hy` 112-118) `hang` (bus strap) `squeeze` (crowd) `phone` `write` (credit book) `carry` `skip` (child) `pet` `shoo` `yawn` `zap` (electric shock) |

## Faces (`MOODS`)
Everyday: `wry` `smug` `deadpan` `fedup` `stroll` `laugh` `shock` `lookUp` `panic` · Crazy: `eyePop` `scream` `laughCry` `rage` `love` `money` (रु eyes) `awe` `beg` `evil` `sus` `scared` `cry` `sick` `dizzy` `ko` `asleep` `tongue`.
Every value is a number that blends: `{ ...MOODS.shock, hu: 1, sweat: 1 }`. The full list (jaw, pop, grit, tear, steam, stars, hair up ...) is at the top of `FACE` in `engine/manche.js`.

## Talking
```
python3 timing.py voice.mp3 work/script.txt --out work && python3 mouth.py voice.mp3 work/words.json && cp work/mouth.json web/
```
In `story.js`: `const MOUTH = await (await fetch("./mouth.json")).json();`. Loudness opens the mouth, the letters shape it. `say()` keeps the mood, so he can talk angry, crying or smug.

| Sound | Mouth (since 2026-12-30) |
|---|---|
| आ अ | tall and open, teeth on top, tongue below |
| ई ए | wide, lower lids rise a little |
| उ ओ | a real oval, no teeth |
| प फ ब भ म | lips pressed, always at least two frames |
| English f v | upper teeth on the lower lip (व only a hint of it) |
| ल न त थ द ध ट ड र | tongue up behind the teeth |

The lips run two frames ahead of the sound, and every voice uses the whole range from closed to wide open, quiet recordings too. A `mouth.json` from before this date still works, without tongue and f/v; run `mouth.py` again to get them. Check: `node tools/peoplesheet.mjs` on 48 frames in a row, sound off, and read the lips.

**`speak(act, MOUTH, start, { hands, gestures, seed })` is the normal way to let him talk.** It finds the stressed words in the voice by itself (`accents(MOUTH)`): the head dips and the brows jump on each of them, and on the bigger ones a hand lands two frames early, waits up there while he goes on, and sinks after a pause.
- `hands: "A"` / `"B"` when the other hand holds something or rests on the hip, `"none"` in a car or behind a counter.
- `gestures: ["up", "chop"]` in the order of the big stresses: `offer` (here you are) `chop` (this is the point) `up` (wait, listen) `chest` (me?) `toss` (forget it) `frame` `open` (both hands). Without the list it picks by `seed`.
- `act` is any pose or move: `moves.idle(t, { arms: "hip" })`, `moves.sit`, your own keys. `moves.talk` is the old way (both hands floating in circles): not in new reels.

**A new gesture or arm pose: look at it for both hands before using it** (`node tools/peoplesheet.mjs tools/sheets/gestures.js out.png` draws them all). Three rules, or the arm looks broken:
1. The elbow stays at his side, never folded over the chest. B hand pointing out: `b: 1` with `x` 128 or more. Hand in front of the body: `b: -1`, elbow out.
2. The hand goes on in the line of the forearm. `r` bends it 30 degrees at most (for B minus = up, for A plus = up).
3. When the forearm points inwards the thumb must be on top: `fl: -1` for B, `fl: 1` for A.

## Other people, and changes to him
`engine/people.js` holds people drawn by the same hand: `person("cop", act, t, { who: PEOPLE.traffic, at, look })`. They use every move, face and the talking mouth. A new one is a few colours plus `hair: "short"`, `shut: 1` (buttoned uniform), `tie`, `badge`, `moustache`, `glasses`, `hat: "cap" | "helmet"`. Ask Mr. P how a new person should look, then show a sheet.
Also in `who`: `hair: "bun" | "none"`, `glasses: 1 | "low" | "up"`, `ear`, `lash`, `kurta`, `shawl`, `long` (coat), `steth`, `shoe: "slipper"`, `bare: "lA" | "lB"`, `cast: "lA" | "lB"`, `castArm`, `brace`, `glint` (shiny head). Ready people: `aama`, `buba`, `doctor`, `patientArm`, `patientLeg`, `patientNeck` (approved 2026-12-27). New on 2026-12-29, looks not approved yet: `sathi` (late friend), `kaka` (knows everything), `sahuni` (shopkeeper), `khalasi` (bus conductor), `miss` (teacher), `bhai` (school kid, `size: 0.78`). Aama's move is `moves.point(t, { side, dy, look })`. Check looks with `node tools/peoplesheet.mjs <layout.js> <out.png>`. Hand props: `T.phone("smart" | "button")`, `T.crutch()`.
`who` also changes the Curious Manche over time, every value blends: `{ beard: 0..1.4, bald: 0..1, fall: seconds since his hair started falling, web: 0..1 }` (three years of waiting in `example/license-card/`).
**Things in a hand are real 3D:** `hold(pose, "B", { at, c: cameraPosition })` in `cast.js` gives the world point of a hand; see `papersAt` in `example/license-card/web/shots.js`.

## Rules
- **Crazy faces are punches, not the default.** Everyday face → anticipation (squash, eyes shut) → the crazy face held 0.4-1 s → settle. Two or three big ones in a 30 s reel.
- Camera: a crazy face needs `mid` or `close`; at `wide` it is lost on a phone. Snap-zoom in on the hit.
- Sound lands on the same frame: boing for eyes, thud for falls, one instrument hit per face change.
- Eyes: lids slide to one closing line (`lidA`, `lidB`, `low`). Never swap in a different drawing for a blink, and keep both eyes alike in a close-up. Special eyes (heart, star, रु, spiral) change behind a blink; `mix()` does that by itself.
- Arms: the shoulder grows out of the jacket, under the collar and the head; the elbow, wrist and fingers trail the hand (`follow()` does it), and hands swing between poses in arcs (`mix()` does it). Give a hand a position, never a path. `z` above 1.2 passes the forearm in front of the face (facepalm).
- Eyelids rest at 0 (wide open) or from 0.27 up. Between them the lid is only a thin dash, fine in a blink, odd in a hold.
- Hands stay below the chin or beside the head. A hand at the mouth can read as smoking, a single raised finger as rude.
- Falls (`faint`, `slip`) need about 1.5 m of free floor: `faint` falls to screen right, `slip` to screen left. Start him on the other side and pull the camera back 0.4 m.
- **Never open a shot on a man standing straight with his arms down.** Start the move on the first frame (`yawn` droops at once), or give him a stance: `idle` with a hand in the pocket and `first: 0.05`, `wait`, `scratch`. Two people side by side get different `arms` and `seed`. Pockets need the jacket, so only for him.
- A new move goes into `manche_moves.js` (key poses in `K`, loops in `RAW`), so every later reel has it. Check it as a strip of 10 small frames before using it.

## Smooth acting: one of two ways, never both on the same pose
**New acting and talking:** `keys()` and `speak()` in `manche_moves.js`; every body part arrives on its own already. **A pose written by hand, or a finished reel:** wrap it: `import { soft } from "./acting.js"`, then `act: soft((t) => pose)`. It averages 11 frames, so nothing starts or flips in one frame; feet and mouth stay exact. It calls the pose 34 times a frame, so keep the pose a pure function of `t`.
