# "Where am I going": one walk through six places

The starting point for a reel that moves around (`tools/setup_reel.sh` copies it). 10 s, no voice: he keeps walking and the place changes on every fourth footstep: bedroom, road by day, government office, tea shop, road in the rain at night, village at sunset. Then he stops, looks up, looks at us, shrugs.

- `web/story.js`: `SCENES` (place, light, frames), the acting (`REACT` is one reaction per place), `spot()` (where he is in the set), `camAt()`.
- `audio.py`: one tune, new instruments, new floor and new air in each place, changed on the same frame as the picture.
- Places come from `engine/scene3d/sets/`; how to choose, light and build them: `guides/scenes.md`. How he moves: `example/manche-lane/README.md`.

```
bash tools/setup_reel.sh reels/<slug> && cd reels/<slug>
HASH="?k=0.4" node render.mjs stills/lo "0-298" 6 && python3 sheet.py stills/lo stills/lo.jpg
node render.mjs frames "0-298" && python3 framediff.py frames --planned "40,80,120,160,200,226-240,258-268,272-282,288-296"
python3 audio.py && cp mix.wav mix_raw.wav && bash finish.sh "Where Am I Going"
```
Credit when the effects are used: `Sound effects: Oculus Audio Pack 01 by Oculus VR, LLC, CC BY 4.0 (edited)`.
