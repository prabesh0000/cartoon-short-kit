# "रेल" (Will a train fix Kathmandu's traffic?): Nepali comedy, Instagram/TikTok/Facebook

Status: **script final (locked 2026-12-30), voiceover recorded** by Mr. P as `train` (expected at `inbox/train.mp3`; it is not in git, so check the name and extension). Slug: `train`. Length: 124 words, about 50-57 s at speed 1.2 (estimate; the real file rules).
Platform + style: **Instagram + TikTok (Nepali)**, Facebook reuses it. Comedy style, Format B (he is the butt of the joke), `guides/comedy-style.md`. On-screen text Nepali, style A.
Emotion: curious → sarcastic → wonder (the city changes) → proud → stranded → a new jam → realisation → rudely woken. Twist: it was all a dream in the same jam.
**Goes out after `jaam`** (`scripts/jaam.md`): same car, same jam, same हजुरआमा with the same voice. Each reel must still work alone.

*Approved by Mr. P: the script and the idea of the aerial shot (Kathmandu from above, blocks of track and trains falling in, roads being replaced). The step-by-step shot plan and everything else below is Claude's proposal.*

## Rules for this reel
- Build with `tools/setup_reel.sh` and `STYLE = FINISH`. His car, outfit and the jam match `jaam`; reuse its places and people if that reel is built first.
- **Do not give the dream away:** he yawns once in the hook, nothing more.
- The answer is "a train helps, but not alone". Never show trains as useless.
- No named government, minister, party, company or country; no real logos, liveries, station names or number plates. The train is our own design. "राइडर" wear plain helmets with no app colours.
- The city is a recognisable valley (hills all round, dense brick houses, a white peak far away), not a map of real streets.

## Hook layers (0:00)
- **First frame:** in his stuck car he holds a toy train up to the windscreen, so it seems to drive over the jam. Works on mute.
- **Spoken line:** line 1.
- **Overlay:** `रेल = जाम खतम?` (accent: रेल).
- **Beat overlays:** `१४ वर्ष` (line 2), `२ कि.मि. टाढा` (line 6), `नयाँ जाम!` (line 10).

## Comedy check (`guides/comedy-style.md` §8)
- Beats: fourteen years of study → the city rebuilt in seconds → ten proud minutes → stranded → the rider → five hundred riders → a train is not enough → the horn → हजुरआमा. Exact numbers: चौध वर्ष, दस मिनेट, दुई किलोमिटर, पाँच सय. Callback: the jam and हजुरआमा of `jaam`. Goodbye word: अर्को स्टेसनमा. The comment question is spoken before the goodbye (Mr. P's choice).

## Narration (`[tags]` are ElevenLabs v3 directions, not spoken)
```
[curious, energetic] के काठमाडौंमा रेल आयो भने, जाम साँच्चै हट्छ?
[sarcastic] रेलको अध्ययन सकिएकै चौध वर्ष भयो, तर रेल? [deadpan] अझै अध्ययनमै छ!
[excited] ल मानौँ, भोलि नै रेल आयो!
[amazed, epic] सडकको ठाउँमा पटरी, जामको ठाउँमा रेल!
[proud, fast] गाडी घरमै छोडेँ, रेल चढेँ, दस मिनेटमै स्टेसन पुगेँ!
[confused] तर अफिस त अझै दुई किलोमिटर टाढा छ!
[annoyed, fast] न बस छ, न मेरो गाडी!
[casual] अनि के गर्नु? राइडर बोलाएँ!
[shocked, fast] रेलबाट झरेका पाँच सय जनाले पनि राइडर नै बोलाएछन्!
[exasperated] स्टेसनबाहिरै सुरु भयो नयाँ जाम!
[realizing] मतलब, रेल एक्लैले सक्दैन!
[sincere] स्टेसनसम्म पुर्‍याउने बस पनि चाहियो, गाडी घरमै छोड्ने हामी पनि चाहियो!
[startled, loud] "पिँ पिँ!" पछाडिको हर्नले ब्युँझायो!
[disappointed] सबै सपना रहेछ, म त अझै जाममै पो छु!
हजुरआमाले झ्यालबाट चिहाएर सोध्नुभयो, [sweet, old woman voice] "बाबु, रेल आयो?"
[curious, friendly] तिमीलाई के लाग्छ, पहिला रेल चाहिन्छ कि राम्रो बस?
[energetic, playful] म Curious Manche, अर्को स्टेसनमा भेटौँला!
```
Strip tags before timing. Time what was said, not what is written.

## The aerial shot (lines 3-4, the hero shot)
**Show Mr. P stills of steps 1, 3 and 4 before animating.** If the voice leaves too little time, start step 1 on line 3 and let step 4 run into the pause after line 4. Never stretch the voice.
1. **"भोलि नै रेल आयो!"** Camera shoots straight up out of his car roof until the whole valley lies below, every road a slow river of cars.
2. **"सडकको ठाउँमा"** The roads flip over tile by tile, like a row of dominoes running to the hills. The cars pop off as small puffs.
3. **"पटरी"** Blocks of track drop from the sky and lock in, each with its own thunk, faster and faster.
4. **"जामको ठाउँमा रेल!"** Trains fall onto the track, bounce once, and speed away. A beat of pure wonder, golden light.
5. **"पिँ पिँ!"** (line 13) The whole thing runs backwards in under a second: track flips to road, cars pop back, the camera crashes down through the roof onto his face.

Build: NEW set `cityair`. Instanced low houses in blocks, a grid of road tiles with road on one side and track on the other, each tile driven by one 0..1 progress with a stagger by distance. Cars and trains instanced. Fog and hills hide the edge. All of it a pure function of the frame, so step 5 is step 2-4 with progress reversed.

## Places (`guides/scenes.md`)
| Lines | Place | Look | Props that prove the line | His move + face |
|---|---|---|---|---|
| 1 | the jam of `jaam` | `day` | toy train | holds it up, dreamy |
| 2 | `office` (exists) | `tube` | a tower of study files, the lowest one with cobwebs; a toy train asleep on top | flat stare |
| 3-4 | **NEW `cityair`** | `golden` | tiles, track blocks, trains | none, or a tiny him cheering |
| 5 | **NEW `station`** and platform, train door | `morning` | clock: ten minutes | leaning in the door like a film hero |
| 6-8 | `station`, outside | `day` | a sign "अफिस २ कि.मि."; an empty bus stop; his car asleep in the garage in a thought bubble | looks left, right, left |
| 9-10 | `station`, outside | `day` | five hundred phones go up at once, then riders from every side | phone in the air, then swallowed by helmets |
| 11-12 | `_blank` table-top | plain | train, bus and an empty parked car click together like three puzzle pieces | puts in the last piece |
| 13-17 | the jam of `jaam` | `golden` | horn, the same vegetable bag | cheek on the wheel, flat stare |

New: the train, a crowd that can reach the look of five hundred, plain riders. हजुरआमा comes from `jaam`.

## Editing specifics
- New framing every 1.5-2.5 s, except the aerial shot, which is one carried move. Gag pictures land 0-3 frames before their word.
- Line 9: he lifts his phone alone, then a wide shot shows everyone doing the same. Hold 10 frames before the riders arrive.
- Light: grey day → golden dream → bright station → plain golden evening in the jam.
- **Cover frame:** step 4 of the aerial shot. Text: `रेल` small, **`आयो?`** big, built from track blocks with the last one still falling.
- **Ending text:** `अर्को` **`स्टेसनमा`** `भेटौँला!`, the big word sliding in as train carriages and braking on the spoken word.

## Sound
A hopeful tune in train rhythm. It swells to full on the aerial shot, stops dead on "पिँ पिँ!", and the horn tune of `jaam` takes over. Effects: whoosh up, tile clatter, track thunks speeding up, train bounce and horn, station chime, five hundred phone pings, bike engines, car horn, हजुरआमा's slippers. Soft: -12 dB, peaks ≤ 0.4x voice. Credit line for the recorded effects in the caption.

## Reach pack (for the user to post)
- Caption: "A train finally came to Kathmandu. I left my car at home, got there in 10 minutes, and started a new traffic jam. 🚆🏍️"
- Second line: "When new subway lines opened in China, rush-hour traffic on nearby roads got about 4% faster in the first year. It helps, but not alone."
- Hashtags (5): #CuriousManche #Kathmandu #KathmanduTraffic #NepaliComedy #Nepal
- Pinned comment: "पहिला रेल कि राम्रो बस? 👇"
- Poll: "जाम हटाउन पहिला के चाहिन्छ? A) रेल B) राम्रो बस C) कम गाडी D) तीनै"

## QA before posting
- [ ] **Check the metro news on the posting day:** line 2 is only true while nothing is being built  - [ ] Step 5 returns to the same car and jam  - [ ] Nothing before line 13 says it is a dream  - [ ] No logos, plates, app colours or real station names  - [ ] हजुरआमा looks and sounds like in `jaam`  - [ ] Text inside the safe area

## Sources (checked 2026-12-29)
- Detailed study of five metro routes (77 km) done in 2012: https://www.ratopati.com/story/516123/metro-rail-in-the-kathmandu-valley-repeated-studies-zero-progress
- Call for a new detailed project report cancelled in June 2026, a transport master plan with JICA under way: https://ekantipur.com/business/2026/06/28/en/notice-to-prepare-dpr-for-metro-rail-cancelled-38-07.html
- 45 subway line openings in China, rush-hour speed on nearby roads up about 4% in the first year: https://www.aeaweb.org/doi/10.1257/app.20190024
- Beijing, 2009-2013: no significant effect of new lines on the congestion index: https://www.rff.org/publications/working-papers/the-effects-of-subway-expansion-on-traffic-conditions-evidence-from-beijing/
- Poor access to stations is a major reason for low metro ridership in India: https://wri-india.org/sites/default/files/Improving%20metro%20access%20in%20India_%20Working%20Paper.pdf
- The five hundred riders, the ten minutes and the two kilometres are jokes, not claims.
