# "One bad day": faces and body moves

20 s, no voice. He falls asleep, slips, rages at the office, laughs, sees the bill (eyes fly out), cries in the rain, dances, falls in love, pulls ten faces and faints. Every beat is one row in `BEATS` (`web/story.js`): frames, place, light, move. All moves and faces: `guides/character-animation.md`.
```
bash tools/setup_reel.sh reels/<slug> expressions && cd reels/<slug>
node render.mjs frames "0-593" && python3 audio.py && cp mix.wav mix_raw.wav && bash finish.sh "One Bad Day"
```
Credit when the effects are used: `Sound effects: Oculus Audio Pack 01 by Oculus VR, LLC, CC BY 4.0 (edited)`.
