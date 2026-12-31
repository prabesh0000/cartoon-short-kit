# Places: every reel gets the places its script asks for

Rule from Mr. P (2026-12-26): **"the scenes should be different according to the demand of the reel."** The lane is one place among many. Never use it as the default.

## 1. From script to places (do this before any code)
1. Go through the script line by line and write where each line happens. A 30-60 s reel usually needs 3-7 places.
2. Give each place a light that carries the feeling: hope = golden, boredom = tube or overcast, trouble = rainNight, truth or explanation = day or a plain studio.
3. Use a set that exists. If none fits, **build a new one** (section 4). Do not bend the story to fit a set.
4. List 2-4 props per place that prove the line (the hole, the token board, the kettle).
5. Two reels in a row should not open in the same place with the same light.
6. Fill the "Places" table in the brief, then render one still per place and show it to the user **before** animating:
```
HASH="?k=0.4&places=road:day:hole,office:tube,village:golden" node render.mjs stills/places "0-2" && python3 sheet.py stills/places stills/places.jpg
```

## 2. What exists
In `web/story.js`: `SCENES = [{ from: 0, to: 89, set: "road", look: "rainNight", opts: { hole: true } }, ...]`, in frames.

| Set | What it is | Good for | Options |
|---|---|---|---|
| `road` | city street with footpath, shops, bikes, cables, traffic | footpath, traffic, bus, "हैन यो नेपालमा" rants | `hole`, `goods: false`, `parked: 0-8`, `traffic: false`, `broken: false`, `pole: false` (nothing grows out of his head) |
| `office` | government counter, files, tube light, token board | licence, passport, tax, "भोलि आउनु" | `counters`, `token`, `note`, `note2` (Nepali text), `glass: false` when somebody talks behind the counter, `counter: 0xe8dcb4` light paint, for dark clothes in front of it |
| `teashop` | roadside tea shop, tin roof, kettle, bulbs | gossip, friends, money, news | `name`, `menu` |
| `bedroom` | his room: bed, laptop, posters, fairy lights | phone, sleep, exams, plans that fail | `wall`, `blanket`, `curtain` |
| `village` | mud house, stone yard, pipal tree, terraces, snow mountains | village, festivals, legends, going home | `house`, `snow: false`, `tidy: true` (no pots beside the path) |
| `home` | in front of his house: blue door, letter box, tin canopy, compound wall; free wall above his head | waiting, post, neighbours, time passing | `wall`, `door`, `dry: true` |
| `trial` | driving-test ground: painted figure eight, cones, striped gate with a board | licence, exams, "I passed" | `board` |
| `lane` | old-town brick lane, flags, temple | legends, old Kathmandu, festivals | none; he stands at z = 3.6 |
| `livingroom` | family room: sofa (low seat, `hy: 112`), TV, calendar, lamp, two sun windows; looks `room`, `lamp` | parents, scolding, guests, TV | `wall`, `sofa`, `month`, `tv: false` |
| `hospital` | tiled room, X-ray box, bed, windows, trolley; waiting bench at x 3.15 | doctor, injury, queues; look `tube` | `xray: false`, `board` |
| `stairs` | ten steps up to a landing, railing, side sun; `stepAt(i)` gives each step | falling, sneaking in, carrying things | none |
| `bus` | inside a city bus: aisle, seats facing us, swinging straps, city sliding past; looks `room`, `lamp` | conductor, crowd, "one more fits", commuting | `board`, `speed: 0` (stuck in traffic), `seat`, `garland: false` |
| `shop` | grocery (किराना) from the customer's side: counter, full shelves, scale, fridge right, vegetables and sacks left; looks `room`, `lamp` | prices, credit, change, neighbours | `note`, `fridge: false` |
| `classroom` | green board, platform, teacher's desk, letter chart, window sun | exams, school memories, explaining something on the board | `board`, `empty: true` (no benches in front) |
| `wedding` | party tent: stage with two gold chairs, marigolds, lights, guest tables, buffet; looks `lamp` (default), `room` | weddings, relatives, food, "when is yours?" | `board`, `seats: false`, `food: false` |
| `rooftop` | the roof (छत): washing, water tank, city, snow mountains, cat, crow, kites; looks `golden`, `day`, `morning`, `night` | thinking, phone calls, winter sun, neighbours, endings | `wash`, `cat`, `crow`, `kites`: `false` removes them |
| `square` | temple square (invented temple): pigeons, cow, monkey, bell, flower seller; looks `morning`, `day`, `golden`, `night`, `rain` | festivals, crowds, Saturday, tourists | `pigeons: 9`, `fly: 24` (frame they take off), `cow: false`, `monkey: false` |
| `bridge` | hanging bridge over a gorge with flags, river, tea house and a yak; `deckY(z)` gives the height; looks `day`, `morning` | trekking, fear, "no way back", meeting halfway | `yak: false`, `flags: false` |
| `airport` | departure hall: board, counters, plane, overloaded trolley; looks `tube` (evening), `room` (day) | leaving, coming home, विदेश, delays | `board: [[time, city, status]]`, `trolley: false` |
| `brain` | a tired government office inside his head: eye windows, meter, files, red button; looks `room`, `lamp` | every "why does my body do that?" reel | `meter: 0..1`, `label`, `lids: 0..1`, `alarm`, `button`, `files1`, `files2` |
| `stomach` | inside his stomach, run like an office: "पेट कार्यालय", one counter, rice pouring from above; look `body` | food, sleep after rice, acidity, hunger | `token`, `note`, `sign`, `rice` (height), `pour: false` |
| `vein` | blood vessel as a highway with a green road sign, red cells carrying O₂ bottles in a jam; look `body` | blood, breath, tired, cold hands | `jam: false` (they flow), `sign`, `board` |
| `rooftop_peak` | flat roof with brick parapet, flower pots, washing line, water tank, next roofs and one big invented peak (`peak.js`) | "the mountain is gone", morning, neighbours | the peak shows only in clear looks |
| `jam` | narrow street packed with cars, exhaust in the sun, shops on the right, mountains at the end; looks `morning`, `day`, `golden` | traffic, waiting, late for the office | `parked: true` (forgotten cars with cobwebs and creepers), `queue: false` |
| `chowk` | four roads, small island with an umbrella, zebra crossings, corner shops; empty, the reel drives the vehicles in (`exhaustAt` gives their smoke) | blame, chaos, crossing, seen from above | none |
| `cityair` | a dense brick city in a green valley from the air, toy scale; roads flip to gravel, track drops in, trains land and drive off, all from one clock `cityAt(f)`; look `golden` | plans, "what if" ideas, seen from above | none (`roofAt` puts him on the front train) |
| `station` | invented railway station: brick forecourt with arches, clock, track above and an empty bus stop, or the platform; looks `day`, `morning`, `golden` | trains, arriving, no onward transport | `side: "out"` or `"platform"`, `far`, `name`, `ride` |
| `interrogation` | dark room, height lines on the wall, one swinging lamp (`lampAt(f)` in the reel gives `swing` and `on`) | suspects, questions, confessions | talking objects in `suspects.js`: `bus()`, `kiln()`, `smoke()` with `act({ lid, gx, gy, open, t })` |
| `_blank` | plain coloured studio | explainers, giant objects, inside an idea | `color`, `floor` |

| Look | Feeling | Look | Feeling |
|---|---|---|---|
| `golden` | hope, beauty, endings | `night` | quiet, secret, scary |
| `day` | plain daily life | `rain` | tired, stuck |
| `morning` | fresh start | `rainNight` | drama, trouble (the most cinematic) |
| `overcast` | dull, bad news | `room` / `tube` / `lamp` | indoors: daylight / office tubes / one warm lamp at night |
| `body` | inside a body: warm light through the walls, never bloody | | |
| `smog` | winter smog by day, no sky, no hills | `smogNight` | the same after dark |

**Light in the air:** a look with `air: { a, c, h, far }` (strength, colour, height it thins over, metres) glows where the sun gets in and stays dark behind houses, trees and poles; `a` 0.15-0.25, more washes the picture out. `T.glowLamp(x, y, z, { c, i, r, w, a })` is a lit lamp with halo and cone for night sets. `card.vol` shades the people from the same side as the sun.

**Smoke:** `T.smoke([{ at, dir, k }], { n, h, a })` for exhaust, stoves and dust: sunlit puffs that glow when the sun is behind them. Moving things: `T.smoke((S, birthFrame, i) => ..., { m })`. **Vehicles that move:** `vehicles(toolkit)` in `engine/scene3d/vehicles.js` (`car`, `bike`, `hero()` with a real inside, `bus()` with open door and windows).

`home` takes `wall` and `dado` (upper and lower wall colour; light ones when he stands in front of it for long) and `yard: true` (open yard with a gate and a low wall neighbours can look over), `road` takes `post: true` (a wooden pole for notices).

Outdoor sets take the outdoor looks, rooms take `room`, `tube` or `lamp`. Change one value for one scene with `tune: { sun: { i: 4 }, expo: 0.9 }` in that `SCENES` line. The same set in a second light counts as a new place (`road` by day, then in the rain).

## 3. Changing place on screen
- Cut on an action that carries over: a footstep, a head turn, a door, a hit. `example/places/` changes on his footstep, so the walk never breaks.
- Let him notice the place: enter with the old face, react 0.2-0.5 s later.
- Sound changes on the same frame: new air, new floor under his boots, new instruments for the same tune (`example/places/audio.py`).
- Only the active place is drawn, but each one takes a few seconds to build when the page opens. 6-8 places in one reel is fine.

## 4. Build a new place
Copy `engine/scene3d/sets/_blank.js` to `sets/<name>.js` **in the kit**, not only in the reel, so the next reel has it too. Units are metres, he is 1.46 m tall and stands at the origin facing +z. Build in three layers:
1. **Ground** first: `T.floor` (matt), `T.polished` (indoor shine), `T.wetGround` (puddles; use it when `look.wet`).
2. **Near** (0.5-1.5 m beside him, cut by the frame edge), **middle** (2-4 m behind: the thing that names the place), **far** (houses, hills, sky).
3. **Something moving:** `T.motes`, `T.petals`, `T.steam`, `T.rain`, `T.flags`, `T.fan`, or your own `T.on((f, cam) => ...)`.
4. **Night:** when `look.night`, add lamps (`T.bulb`, `T.light`) and glowing windows. When `look.raining`, call `T.rain()`.

Ready parts on `T`: `house` (floors, shops, signs), `sign`, `panel`, `goods` (shoes, veg, cloth, sacks, jars), `bike`, `car` (car or van), `pole`, `wire`, `tree`, `grass`, `pot`, `flower`, `table`, `bench`, `chair`, `cupboard`, `files`, `shelf`, `clock`, `wall` (with holes), `window`, `curtain`, `fan`, `lamp`, `beam`, `himalaya`, `ridge`. Shapes: `bx`, `cyl`, `ball`, `lath`, `rbox`, placed with `put(shape, material, x, y, z, ry, rx, rz)`. Materials: `paint("brick", 0xc97a5a)` for a texture in any colour (brick, plaster, wood, boards, tile, pave, asphalt, concrete, blocks, terrazzo, mud, soil, grass, tin, shutter, weave), `tone(color)` for plain ones.
A new part that a second place could use goes into `parts.js`.

## 5. What fits in the frame
Vertical video is narrow. In the wide shot the picture is only **±0.97 m** wide where he stands, ±1.6 m at 3 m behind him, and the top edge is at 2.6 m.
- Signs and boards face the camera and sit inside those limits, or they are cut off.
- Nothing dark and vertical right behind his head (poles, door frames).
- Large wood panels use `boards`, not `wood`, which turns dark and wavy when stretched.
- Aim the sun so it reaches the floor beside him. No sunlight on the ground makes a day scene look grey.
- If the sun sits behind a post or a bright wet floor, the picture burns out: move it or lower `sun.i`.
- Text on signs is Nepali, spelled correctly, with no real shop names, number plates or offices.

## 6. Check every new place
- [ ] One still in two different looks, seen at phone size: can you name the place in one second?
- [ ] Sign text complete and correct, nothing growing out of his head, feet on the ground
- [ ] A visible sun or lamp patch and cast shadows, and a camera 15-20 degrees to the side so a corner shows (rotate the camera round its look point)
- [ ] Near, middle and far layers, and something moving
- [ ] Added to the table in section 2
