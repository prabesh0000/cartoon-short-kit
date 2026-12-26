# The standard for the character, his movement and the sound (shown in the lane)

Approved by Mr. P on 2026-12-26 ("Ok this one is nice"). The lane, light, reflections and motion effects were approved the day before ("perfect").
It is an 8.1 s gag with no voice: he strolls in, a flower pot just misses him, he jumps, looks at us, shrugs, leans out of the way of the second pot, and runs from the third.
Use it for **how he looks, how he moves and the sound**. The lane is only one place: other reels use other places (`guides/scenes.md`). `example/ganja-kanuni/` stays the model for a full talking reel: several places, debate camera, hook cards, text.

## Run this clip
```
bash tools/get_sounds.sh                 # once per computer: recorded instruments and effects
bash tools/setup_reel.sh reels/<slug> manche-lane && cd reels/<slug>
node render.mjs stills/a "20,75,130,170,190,215" && python3 sheet.py stills/a stills/a.jpg
HASH="?k=0.4" node render.mjs stills/lo "0-242" 3      # small, fast motion preview: always do this before the full render
node render.mjs frames "0-242" && python3 framediff.py frames --planned "50-72,88-92,109-119,150-158,172-185,200-237"
python3 audio.py && cp mix.wav mix_raw.wav && bash finish.sh "Three Pots"      # no voice in this clip, so no mix.py
```
His fast poses count as "spikes" in `framediff.py`: list them under `--planned` and look at every spike that is left.
Then rewrite `web/move.js` (acting), `web/story.js` (camera, cards), `web/props.js` (props) and `audio.py` (cues). All the kit's tools work on it: `render.mjs`, `framediff.py`, `mix.py`, `finish.sh`, and the text layer through `protectRects` (his face is protected already).
Speed: about 8.4 s a frame at full size on Claude's cloud computer (no graphics card). Not yet timed on the Mac.

| File | What it holds |
|---|---|
| `engine/manche.js` | the character: `draw`, `pose`, `mix`, `MOODS`, `COL`, `LIGHT` |
| `web/move.js` | the acting: walk and run cycles, key poses, blinks, follow-through |
| `web/story.js` | sun, camera, focus, shadow box, splashes, his card with shutter blur |
| `web/props.js` | real 3D pots that fall, smash and scatter, plus dust |
| `engine/scene3d/sets/lane.js` | the lane: brick houses, shops, flags, temple, mountains, wet stone |
| `engine/scene3d/main.js` | the renderer (light, reflections, contact shadows, sun shafts, focus, camera blur, bloom), shared by every place |

## The character: keep these fixed
- Big round head, messy dark brown hair, natural brown skin, relaxed, slightly sleepy eyes, thick brows, a crooked half smile.
- Green jacket with a brown corduroy collar and cuffs, blue-striped cream tee, dark blue trousers, yellow boots with red laces.
- Thick ink line around him (thicker outside than inside), pen hatching and stitches on the cloth, a little paper grain.
- Personality: funny, sarcastic, roasts. The default face is unimpressed; the big faces are for the hits.
- **No dhaka topi. No white or painted-looking face, orange hair or red cheeks** (it read as a joker). **No magic extras** such as a question-mark curl or a living scarf. No real person's face traced onto him.
- Outfits may change with the story; the head, hair and line stay. Change colours through `COL`.
- Not decided yet: how the supporting cast should look next to him. Ask before drawing them.

## How he moves: this is what fixed "the movement is not nice"
1. **Snap, then hold.** A pose change takes 0.08-0.26 s, usually with a small overshoot (`"back"`), then he holds it for 0.3-0.7 s so the joke can be read.
2. **Anticipate.** Crouch and squash before a jump, lean back before a run.
3. **Nothing moves together.** Eyes and head lead by 0.05 s, hands drag 0.03-0.045 s, hair and coat follow his speed. `at2(t)` does this for any key list.
4. **Holds breathe.** Tiny drift, blinks, a tremble when scared. Never a frozen frame.
5. **Feet stick.** Walking speed comes from stride length and step time, so the planted foot does not slide. Heels and toes roll.
6. **Real shutter blur.** Fast frames average up to 20 poses (`n` in `cardsAt`); still frames are drawn once and stay sharp.
7. **Arms:** hanging arms bend outwards (A `b: 1`, B `b: -1`); walking or running right, both arms `b: 1` and both knees `b: -1`; raised hands put the elbows down.
8. **Hands:** open or flat palms, fists, relaxed. A single raised finger can read as rude. A hand near the mouth can read as smoking.

## World, light and camera
- Low sun behind him, so the wet stone carries the light. Focus on him, the background soft. People are inked cards; **everything else is real 3D**, including the things that hit him.
- Backgrounds change with the script (`guides/scenes.md`). In every place: one clear key light, one cooler fill, reflections or haze, a few things drifting in the air.
- Frame: he takes up about 42 % of the height in a wide, and the joke gets a snap zoom until he fills the frame. At fov 40 the camera is 4.75 m away for the wide and 2.7 m for the close shot.
- Things drifting past the lens closer than 2.2 m are hidden (big petals looked like flying paper).

## Sound
- Recorded instruments and effects only (`tools/recorded.py`). The score follows the story: a lazy pizzicato strut on his footsteps, cut dead by the smash, a tremble, near silence before the look, two dry notes on the shrug, a scramble when he runs.
- Whooshes line up by their peak (`sync=peak(x)`), so the loudest moment lands on the frame.
- **Credit** when the effects are used: `Sound effects: Oculus Audio Pack 01 by Oculus VR, LLC, CC BY 4.0 (edited)`.

## Not done yet
- No reel with a real voiceover has been made on this engine yet. Lip movement exists (`tools/mouth.py` + `say()`, `guides/character-animation.md`) and was checked with a test voice only.
- One character. No supporting cast, no outfits.
