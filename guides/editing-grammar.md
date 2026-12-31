# Editing grammar (every reel)

Learned from three top-performing cartoon shorts Mr. P gave as the target (`../references/` on his Mac: the ancient earthquake jar, why astronauts can't flush, the samurai "flying thunder" bomb; 59-65 s, measured frame by frame). Use their pace and grammar; stories, shots and characters stay ours, and their scenes are never recreated. How our character looks and moves: `example/manche-lane/README.md`. Places: `guides/scenes.md`.

## Benchmark
- 30-60 s, whatever the story needs. A new framing every **1.5-2.5 s** (13-15 per 30 s).
- Nothing still for 0.4 s. At most 10 hard cuts a minute; the rest are carried moves.
- About 30 sound accents a minute, on picture events. No silence in the bed. -14 LUFS.

## Story shape
1. **Frame 0 = the action and the paradox at once.** No intro. A hook card sits on this action image, never on a blank card.
   - **The big moment lands in the first half second** (frame 8-15), not in second 3: small channels lose about 65 % of the plays in the first three seconds. Frame 0 already shows the danger coming down on him; a second, bigger blow lands on the key word of the hook line, and the viewer sees it coming before he does.
   - **Two or three openings per reel** cost little: only the first 4 seconds are drawn again. `example/license-card/web/openings.js` has three (the stamp hits his card, a stamp as big as a house behind him, the stamp hits the lens). `bash openings.sh "b c" 123 "Title"` makes one video each. Compare the **skip rate** in the insights, not the likes.
2. A doubter or an authority laughs, forbids or mocks.
3. False calm, then the payoff.
4. The mechanism as a cutaway: the camera goes inside the object, the object is the star (explainers).
5. Callback, the line people send to a friend (`guides/comedy-style.md` §4b), and a big visual on the last word, or a loop into frame 0.
Present tense, short sentences, characters speak their own lines.

## Loops (`example/token-loop/`, 6 seconds, no voice)
1. **Acting:** `loop(ACT, TOTAL / 30)` melts the last half second into the first frame. **Camera:** `loopCam(film.camAt, TOTAL)`, or moves made of full waves. First and last shot in the same place.
2. **Sound:** `Session(TOTAL, loop=True)`: every tail rings on over the join, no fade. A whole number of beats in the clip.
3. **Choose the beginning.** A loop has no first frame, so start 8 frames before the big moment (`START`), not in the calm part.
4. The best joke needs the repeat: something nearly happens and starts again.
5. `python3 loopcheck.py frames mix_raw.wav` after the render: picture and sound over the join.

## Shots
- **Carried moves, at least 3 per reel:**
  - **Whip pan** (8-12 frames, blurred) for "meanwhile" and gags along a row.
  - **Follow the object** from one place into the next.
  - **Fly through** a pipe, crack or window and come out elsewhere.
  - **Pull out of a reflection or screen** into the scene.
  - **Cut on a word or an action** for jumps in time and place.
- **The camera never stops:** slow arcs with parallax, push-ins to the hero prop, pull-backs that reveal the place.
- **Hero insert** of the key prop in every reel: big, detailed, with a glint.
- **Signs, screens and stamps as jokes:** readable, under 1 s, part of the scene.
- **Crowds** when the story has a group; every extra has its own small gag and reacts.
- **Whole-body acting on every line** and a new face every 1-2 s.
- **Light follows the story**, warm against cool: a warm key with a cool fill or sky, darker surroundings.
- **Depth in every frame:** something near and soft, the subject, a lit middle, a hazy far. Never a bare wall.

## Motion blur and glow
The 3D scene engine does its own: camera blur, shutter blur on the character, bloom. `work/post.json` starts empty there. In the older look (`tools/setup.sh`), every whip gets a blur range: `{"blur": [{"from": 121, "to": 129, "n": 16, "shutter": 0.9, "lo": 110, "hi": 140}]}`; `lo` and `hi` are the first and last frame of the shot, so blur never crosses a cut.

## Sound
Rhythmic and full range, but round, not sharp: low hits on beats instead of a constant low pad, a melody in the middle, light percussion on top, the bed 5-8 dB under the voice in the gaps. At the twist the music drops to a low tone and one hit, not to silence.
- **Fewer and softer effects:** one sound per picture event that matters, none for camera pushes. `R.soft = 6200` takes the edge off all effects, `warm(x, 2500)` off one; attacks of 10 ms on thuds.
- **His own body makes sound:** `node steps.mjs` finds every footstep, landing and quick arm move in the acting (`work/steps.json`), `steps(R)` in `audio.py` plays them on the right ground.
- **The place answers:** `R.space(from, to, "office")` for every shot (street, open air, small room, hall). Street noise only where the vehicles are the subject; elsewhere wind and birds, very low.

## Check
- [ ] `node check.mjs`: nothing to fix (hook, face, must, colour)
- [ ] Frame 0 is action and paradox, big moment by frame 15 · [ ] a new framing every 1.5-2.5 s · [ ] 3+ carried moves
- [ ] one hero insert, one cutaway for explainers, a crowd if the story has a group
- [ ] light changes with the story · [ ] `framediff.py` clean · [ ] no gaps in the bed
- [ ] English: captions on, `captions.blocked` empty
