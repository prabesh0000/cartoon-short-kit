# Lessons: the rules every reel follows (read this whole file before each reel)

Short on purpose. The full history is in `docs/lessons-archive.md`: never read it whole, run `grep -n -i "<keyword>" docs/lessons-archive.md` and read only that entry (anything about `toon.js`, bean-heads or white heads is the old look).
**After each reel:** add 2-6 bullets under "Newest" (only what is new and general, no diary). At 12 bullets, fold them into the sections below and move the detail to the archive. Keep this file under 16 KB.

## Newest
- 2026-12-30 licence remake, he said "do these" to six points (`example/license-card/`, the model for talking reels):
  - **The big moment at frame 8-15**, before it was in second 3. A second blow lands on the key word and we see it coming before he does. Three openings, only 4 seconds each to draw (`openings.js`, `openings.sh`).
  - **Mouth:** 64 % of his talking time was one shape. Now pressed lips, a real O, f/v and the tongue, and quiet voices use the whole range. Look at 48 frames in a row, not at single shapes.
  - **`standout.py` found three weak shots I had not seen** (his jacket and the wall had the same grey). Change the wall or the camera height, not the brightness.
  - **Sound:** 28 effects instead of 46, half the treble, footsteps from his own feet (`steps.mjs`), every place answers differently (`R.space`).
- 2026-12-30 train: first preview sent back ("movements not smooth enough", "the hook is bad"), the final one approved.
- **Smooth acting, two ways, never both on one pose:** `keys()` and `speak()` in `manche_moves.js` for new acting and talking (each body part arrives on its own); `soft()` in `acting.js` around a pose written by hand or a finished reel. Between shots in one place, let camera and pose glide over 14-22 frames.
- **Hook:** frame 0 needs danger already on top of him (a train ploughing through the jam), not him holding a prop. The surprise is only that it was a toy.
- **Transitions:** match the same object across the cut (toy train to toy train), or carry one swing through it (9-18 degrees; more pushes him out of frame).
- Measure masking per phrase (300 Hz-4 kHz) and lower music and effects just there, most of all under the hook line.
- Objects can act (`suspects.js`, show their sheet first), with a mouth you can see on a phone. Show the thing itself, not a photo of it. Background people carry small running jokes.
- Thick even fog and a weak sun flatten everything: fog 0.03-0.05, strong low side sun, stage not in shade. At night light the far end of the street too.
- Long talking shots of one object: cut to his half-second reaction in the pause, punch in on the last phrase.
- `export const STYLE = FINISH` in every reel: it switches on the film finish **and the lighting crew** (`light.js`, since 2026-12-30). Score the stills sheet with the checks in `guides/picture-quality.md`. Look at self-built shapes very close. A seated card goes on the front edge of the seat.
- Dull picture: look at where the sun stands before touching colours (it always stood behind the scene). A missing shadow was too much fill light. Read the console of a test render: some errors are only a warning there.
- Awkward hands in the talking test (4-6 s): draw every new arm pose **large, for both hands**, before rendering (`tools/sheets/gestures.js`).

## What the user decided (the latest instruction always wins; flag a conflict once)
- **Character:** the Curious Manche in `engine/manche.js`: natural skin, messy dark hair, green jacket. No dhaka topi, no white face, no gimmicks. Crazy cartoon faces are wanted, on the punchlines.
- **He is the funny narrator** of daily life and new issues, and need not be in every scene. Openings, goodbye and stopped topics: `guides/comedy-style.md` §0, `CLAUDE.md` (2026-12-26).
- **Cover and ending text looks like the scene it is in**, never one fixed style (`guides/caption-style.md`).
- **Places change with the script**, inside a reel and from reel to reel. One approved set is not a house style.
- **People are inked 2D cards, everything else is real 3D.** 3D mesh people were "really bad"; flat drawn props look pasted on.
- **Movement decides whether a drawing works.** Show one character moving in the real scene, not a sheet of options.
- **Music and effects are real recordings** where the library has them. Music is cinematic, changes with the story, never a happy loop. Effects are soft. No dead air. No ambience made from noise ("really horrible"), no low plucked synth strings ("loose string").
- English (YouTube): word captions, no hook title, frame 0 is pure action. Nepali: key-phrase overlays; the hook can be a designed title card over the action.
- 2026-12-30: big moment in second 1 with 2-3 openings per reel; fewer, softer effects with footsteps and room sound; calm backgrounds behind him.
- Propose 3-4 concrete visual ideas tied to script lines before building; he picks.
- When he overrides a guide or a brief, follow it. There is no sensitive-topics guide (removed 2026-11-26).
- Real people in news: every claim from 2+ sources, "आरोप छ" and "दोष प्रमाणित भएको छैन". Legends: never call them false; confirm what science confirms and hedge the rest ("सम्भवतः"). Money: no buy or sell advice, "Not financial advice".

## Workflow and machine
- Put the word frames in one `KEY` table and time the acting, props, camera and sound from it. Moving one number moves everything.
- `git pull` first; check new remote branches for the brief too. Never rebuild the engine from memory.
- The voice file rarely has the brief's name. Match it to the script, and time what was said, not what was written.
- Stills sheet and `text_report.json` before every long render. Look at the sheet yourself first.
- `node --check web/story.js` after every edit. Edit JSON as JSON, not with sed (`captions.py` rewrites `text.json`). Scripted edits must assert that the old text was found. macOS sed has no `\b`; zsh does not split words, so use Python for loops over frame ranges.
- Cloud render: 2-5 s a frame at 720x1280, two halves in parallel. `RESUME=1` continues; unset it to redraw frames. A background job dies when the reply ends.
- Cover: rendering with `TEXT=work/cover.json` overwrites the text plan, so render the cover last, then `REPLAN=1`. A cover overlay needs `from` below 0 to be visible on frame 0.
- Offer a voice + effects export if he wants trending music in the app.

## Timing and voice
- Nepali about 2 words/s (up to 2.5 at speed 1.2), English about 2.5. User edits add words, so start a 30 s Nepali draft at 55 words.
- `timing.py` alone often matches ElevenLabs Nepali exactly: check that the pauses in `phrases.json` fall at sentence ends. Better, if installed: faster-whisper `small` with `word_timestamps=True`; re-run unclear parts in 10 s chunks without `initial_prompt`.
- TOTAL = round(duration x 30); check `nb_read_frames` = TOTAL. (`finish.sh` pads the sound itself since 2026-12-26).
- `audit.py` and `sfx_check.py` read `voice.mp3` by name.
- ElevenLabs v3 takes audio tags (at most 2 a line), v2/Flash takes `<break time="0.5s" />`. A tag on the wrong model is read aloud: test one line. Fast comedy: speed 1.1-1.2, line by line, gaps about 0.1-0.2 s. Numbers as words.

## Script and content
- One story with linking words, not a list of facts or jokes. Plant the twist early. Let characters speak. False calm before the payoff.
- Check the logic of every quoted line ("पछाडि खाली छ", not "अगाडि खाली छ").
- Hook: a question about something everyone knows, mid-action. End: callback to the hook and one specific comment question. No "part 2" without a real series.
- Every spoken line needs a picture that proves it, cause and effect in one frame. Show abstract ideas literally. Don't show a number before it is said.
- Frustration reels: escalate one visible thing per failure (his face, a stamp, the score).
- A small background character with its own story (a snail, a cat) gives a thread and an easy loop.
- Date every figure and check it again on render day. "Less than others" is not "less". Instagram: 5 hashtags at most.

## Places and light
- 2026-12-27 aama-mobile (45 s, 17 shots, 3 new indoor places): he sent the first stills back with "make sure the 3D background look with proper 3D lighting is there". Every room needs real sun through a real window (a patch on wall or floor, cast shadows), low fill light, and a camera standing 15-20 degrees to the side so a corner shows. A flat back wall seen straight on is rejected.
- Before showing a room, render it with fill light off once: if no sun patch appears, a wall or the outside-view panel blocks it (`castShadow = false` on the panel, and check which way the window hole is mirrored).
- Walls: `T.wallPaint` and `T.tiles`. The `plaster` texture looks like smoke stains up close, `tile` like dark planks. People take the room's light with `card: { vol: { a, dir, lit, sh } }` in a set's `tune`.
- One place for nine shots gets dull even with new cameras: use two corners of the same set (X-ray wall, then the waiting bench at `WAIT`), and keep background people busy in it. Window panes on a wall: a `T.spot` with a `.map`.
- Same spot, same framing, new light and older props = years passing. It is cheaper and clearer than a montage of places.
- A change that is the joke (hair falling) needs about 0.8 s on screen before the cut. Start it on the word before.
- Pick place and light from the lines before any code, build what is missing, show one still per place at phone size.
- Weak first drafts are layout, not detail: signs outside ±1 m, a pole behind his head, no sunlight on the ground, a sun behind a post burning out the picture.
- Behind a glass counter people look washed out: `glass: false` in that shot.
- Loose particles stay 2.2 m or more from the lens. A person beside a wall or counter stands 0.6 m in front of it, or the card cuts through.
- Two faces of the same height flicker: offset stacked surfaces by 1-2 cm. Big ground planes sit well below any pit.
- Time-lapse in one shot: blend whole looks by key frames, sweep the sun so shadows wheel, age one thing per beat.
- Night warm and cool: short warm lights (about 6 m), a blue fill, glow kept low.

## Staging and camera (9:16)
- Things thrown past the lens pop in for one frame: look at every frame of the hook.
- The frame is narrow: about 0.41 x the distance at fov 40. A two-shot needs 3.5-4 m. Stage in depth. First cameras are usually too close: start 30 % further back.
- One place jump = a cut on an action, or a whip that starts and lands with a person in frame (yaw about 13°). Never blend a camera between two far-apart places.
- Talking shots move: wide, a 7-frame push to the face on the key phrase, a short hold, pull back. People in every wide shot.
- Check the first 3 frames of every entry: start the subject partly in view.
- In a line-up or crowd, place people by distance and share of the frame, not by guessed world positions.
- Text on props: check it reads the right way round, also on mirrored cards.
- A map or board in 9:16 is portrait; labels 120 px from its edge.
- A line about eating, taking or stamping needs the real contact: prop at the mouth, hand on the stamp. Handovers: one prop on one path, both arms timed to it.

## Movement
- Copy how a reference moves before how it looks. Poses change in 3-8 frames, hold for 10-20, fast frames are smeared.
- Parts move at slightly different times (head first, hands last). Averaged poses need `soft: true` on the card.
- Never swap a drawing at a threshold (eyelids, elbows): one shape slides, grows or fades the whole way.
- A limb shares its fill with the body where it joins, sits under the collar and the head, and bends in one curve.
- New moves and faces go into the kit (`guides/character-animation.md`), not into one reel.
- Hands near the mouth read as smoking, single raised fingers as rude, also on background people.
- A hat or prop held near the face crosses it on the way: move it off the face, or cut.
- Lights-out and flicker: 2 dips of 3 frames, never a strobe. Shakes stay under 1 rad per frame.
- Frame-diff spikes come from fast pans over dense detail, one-frame pose switches, things that appear in one frame, big zooms. Fix: blur range, slower, cut on a word, or fade in over 10 frames.

## Cards and drawing
- A paper in a hand goes beside the face, never in front of it; check the first still for covered eyes.
- A card is redrawn only when its `key` changes: put the whole pose in it. Every card id is unique in a frame.
- Keep effects and stretched poses inside the drawing area (`TALL`, `SOLE`, `WIDE`), or they are cut off in a straight line.
- Close-up faces: both eyes alike and looking at the viewer. One half-shut eye with a side glance looked weird.
- Zoom in on the joints of 10 poses before animating a new character.

## Text
- Text is always planned at 1080x1920; the small previews (`?k=0.4`) now show it too.
- All text in `work/text.json`. `protect: true` on faces and hero props only, not on full-frame cards. Fix warnings in the shot, never in the check.
- When faces fill the frame there is no free slot: put the overlay on the next insert, or lock it low (`"lock": true, "y": 1440`).
- English captions: keep y 1000-1300 free of faces and props.

## Sound
- `mix.py` caps the effects by their loudest peak: round off one hard thud (`soft()` in `example/license-card/audio.py`) or it silences the others.
- `mix.py`: music -6 dB, effects -12 dB, peaks at most 0.4x the voice. No ducking, one gain, a limiter.
- Judge masking in the 300 Hz-4 kHz band: the bed about 8 dB under the voice. Fix the arrangement (lower octave, fewer notes, hits in the gaps), not the level.
- A hit on a spoken word masks it: 2 frames before the word, or in the gap after it. The music drops out under a punchline.
- The effects stem is normalised as a whole: one loud thud buries the rest, and lowering one cue raises the others. Peak-normalise each cue first; fewer cues under dense narration. `sfx_check.py` takes the same level as `mix.py --sfx`.
- Mostly short taps (footsteps): `R.write(sfx_level=.046)`. Whooshes line up by their peak (`sync=peak(x)`).
- Same sound for the same joke every time (a motif).
- Openverse without a key: 10 searches a day, one plain phrase per need, save results with ids. One real song can score a reel: cut on its bar lines.
- Loop endings: wrap the stems onto the start, no fade, and the last camera lands on the first one.

## From "जाम" (2026-12-30)
- A flat background was three things: sun from the camera side, too much fill light, a wall of equal blocks at the end of the street. Side sun, `hemi` about 1.0, `envI` .6, open sky with mountains, less `paint` and `dof`.
- Check that the sun reaches the stage: vans and houses next to it shade it. Leave a gap in the row on the sun side.
- Switching from walk to idle in one frame turns a person see-through (motion blur mixes both poses): `mix()` over about 10 frames.
- Mirrors and posts of a car hide whoever stands at the window: look at every face at full size.
- He sent v1 back for animation, light and camera: seven shots shared one front view and nothing else moved. Give every line its own camera idea, let the world move without him (creeping lanes, walkers, a passing bike), and look at a strip of 12 frames per shot, not at single stills.
- He asked for horns, cars and buses in the background "but it should not distract": a separate `street.wav` from real recordings (`mix.py --bed street.wav --bed-lvl 0.15`), far horns, engines per shot. Then he corrected it: street sound ONLY in scenes where the vehicles are the subject, nothing under the others.
- Several people blaming each other: put all of them in one place and whip the camera along the pointing arm, no cuts.

## Final check before showing anything
`framediff.py` with the planned events · `flicker.py` · `audit.py` and `sfx_check.py` · `text_report.json` clean · every line has its picture · nothing cut by the frame edge or growing through something · `nb_read_frames` = TOTAL · no frozen span of 0.4 s, no black frame · about -14 LUFS, peak under -1 dBFS in the finished MP4 · one full-size look at every shot.
