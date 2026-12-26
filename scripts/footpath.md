# "फुटपाथ हिँड्न कि लड्न?" (The footpath you can't walk on): Nepali comedy rant, Instagram/TikTok/Facebook

Status: **script final (locked 2026-12-24)**, voiceover recorded (2026-12-26), save it as `inbox/footpath.mp3`. Slug: `footpath`. Length: about 45-48 s at speed 1.2 (estimate; the real file rules).
Platform + style: **Instagram + TikTok (Nepali)**, Facebook reuses it. Comedy style, Format A rant (`guides/comedy-style.md` §5), first person. On-screen text Nepali, style A. Build with `tools/setup_reel.sh` (copy the structure of `example/license-card/`).
Emotion: fed-up (hook) → squeezed → shocked (the hole) → hopeful, then let down (parking) → chased → scolded → exasperated → playful CTA.
Twist: a biker rides on the footpath and wants him out of the way; another shouts at him on the road to use the footpath. Nowhere is left, so "उडेर जाऊँ?". Ending: after "के तिम्रो घरतिर फुटपाथ छ?" he drops back to the hole and says the goodbye (added 2026-12-26, see "Goodbye").

## Rules for this reel
- "लड्न" is a pun: to fall and to fight. He really falls (line 3) and is shouted at (lines 5-6); never show an actual fight.
- Roast the blocked, broken path, not poor street vendors: goods spill out of **shop doors** onto the footpath.
- The hole is comic: nobody is hurt, no blood; the two people inside are calm and bored.
- No real place, shop sign, number plate, municipality or contractor. No claim about accident numbers.
- Bikers are ordinary inked people in helmets, cheeky and not villains.
- Fast and energetic, no dead air over 0.15 s.

## Hook layers (0:00)
- **First frame:** the narrator (the new Curious Manche, `engine/manche.js`) tipping over the edge of a big hole where the footpath has caved in, arms windmilling, while two people inside look up and shift over to make room. Works on mute.
- **Spoken line:** line 1.
- **Overlay:** `फुटपाथ: No Service` (accent: No Service), with signal bars at zero.
- **Beat overlays:** none needed; signs and props carry the rest.

## Hook options considered
1. **हैन यो नेपालको फुटपाथ मान्छे हिँड्न बनाको हो कि, लड्न?** (chosen: short, rhymes, double meaning)
2. …मान्छे हिँड्न बनाको हो कि, बाघचाल खेल्न?
3. …मान्छे हिँड्न बनाको हो कि, ओलम्पिकको तयारी गराउन?
4. नेपालमा हेलमेट बाइक चलाउनेलाई होइन, फुटपाथमा हिँड्नेलाई चाहिन्छ!
5. नेपालमा फुटपाथमा सबै थोक भेटिन्छ, हिँड्ने ठाउँ मात्र भेटिँदैन!

## Comedy check
- Beats: pun question → narrow and half covered by shops → network simile → hole with people already in it → good stretch is a bike park → "साइड!" on the footpath → "फुटपाथमा हिँड् न!" on the road → "उडेर जाऊँ?" → one yes/no question.
- User's own points: too narrow, cut off or missing, caved-in holes that people fall into, shops covering half, bikes parked and ridden on it, pedestrians on the road, the closing question.

## Narration (`[tags]` are ElevenLabs v3 directions, not spoken)
```
[energetic, rushed] हैन यो नेपालको फुटपाथ मान्छे हिँड्न बनाको हो कि, [mocking] लड्न?
[fast] एक त साँघुरो, त्यसमाथि जुत्तादेखि तरकारीसम्म, आधा त पसलले नै ढाकेको! [laughs] एउटा खुट्टाले टेक्छ, अर्कोले पालो कुर्छ!
[rushed] कतै छ, कतै छैन, मोबाइलको नेटवर्क जस्तो! कतै त भासिएर ठूलो खाल्टो! [mock-shocked] ड्याम्म! [laughs] भित्र त मभन्दा अगाडि लडेका दुई जना रहेछन्!
[fast] बल्ल एक ठाउँ राम्रो फुटपाथ आयो, [sarcastic] त्यो पनि बाइकको पार्किङ बनिसकेछ!
[rushed] छेउबाट छिर्न खोजेको, पछाडिबाट, [angry, mocking] "पिँ पिँ! ओ भाइ, साइड!" [mock-shocked] फुटपाथमै बाइक कुदाउँदै!
[fast] झर्को लागेर सडकमा झरेँ, अर्को बाइकवाला करायो, [angry, mocking] "ओ भाइ, आँखा छैन? फुटपाथमा हिँड् न!"
[exasperated, fast] फुटपाथमा जाऊँ, बाइकले लखेट्छ! सडकमा जाऊँ, बाइकले गाली गर्छ! [laughs, sarcastic] अब के गरौँ, उडेर जाऊँ?
[energetic, playful] के तिम्रो घरतिर फुटपाथ छ? कमेन्टमा लेखा!
```
**Goodbye (added 2026-12-26, after the voiceover was recorded):**
```
[energetic, playful] म Curious Manche, अर्को खाल्टोमा भेटौँला!
```
Record it as one extra line, same voice and speed, saved as `inbox/footpath-goodbye.mp3`, and place it about 0.3 s after the last line. The first recording is not touched. If the file is missing, ask him before building the ending.

Recording: Eleven v3, stability Creative, speed 1.2, line by line, gaps ~0.1 s. A tiny beat before "लड्न?" and after "ड्याम्म!". Two different biker voices. Strip tags before timing; if the take differs, time to what was said.

## Places (`guides/scenes.md`)
| Line | Place | Look | Props that prove the line |
|---|---|---|---|
| 1 | `road`, `hole: true` | `day` | caved-in hole at the edge of the path, broken blocks |
| 2 | `road`, no hole (default goods) | `morning` | shoes, clothes, vegetables pouring out of shop doors |
| 3 | `road`, `hole: true`, then **NEW: inside the hole** (soil walls, pipe, round sky above) | `overcast` | signal bars, two people playing cards, tea |
| 4 | `road`, `goods: false, parked: 0`, then `parked: 8` | `golden` | clean path, then the wall of bikes |
| 5 | `road`, `parked: 8` | `day` | rider on the path |
| 6 | `road` seen from the asphalt | `day` | second rider, traffic |
| 7 | `road`, high camera on both halves | `overcast` | bikes on the path, people on the road |
| 8 | as line 1 | `day` | shoe-box lids as wings |

The people here (riders, card players) are drawn like the two in `engine/people.js`: show Mr. P a sheet of them first.

## Visual journey
| Line | Shot size | Visual | Motion / transition |
|---|---|---|---|
| 1 | MCU | Frame 0 at the edge of the hole; freeze-teeter on "लड्न?" | Fast push-in, then whip back up the street |
| 2 | WS → insert | Shoes, clothes and vegetables pour out of shop doors over half the path; he stands on one foot like a stork while the other waits with a queue token | Tracking walk, crash push-in on the feet |
| 3 | MS → top-down | Path blinks on and off in time with signal bars; then the slab sinks and he drops. Inside, two people playing cards slide over | Follow the fall, dust puff, camera lands in the hole |
| 4 | WS → MS | Golden light on a wide, clean footpath; the reveal pans to a wall of parked, snoring bikes | Heavenly crane, abrupt whip pan |
| 5 | MS | Squeezing between bikes; a rider comes down the footpath, horn blasting him flat against the wall | Push from behind, horn shake |
| 6 | MCU → WS | Steps onto the road; second rider leans in and points at the footpath | Carried step down, whip to the rider |
| 7 | WS split | Footpath full of bikes, road full of people; he looks left, right, then up | Fast pans on each half, tilt to the sky |
| 8 | MCU = frame 0 | Flapping two shoe-box lids as wings, he lifts off for a second and drops into the same hole | Match frame 0 |
| Goodbye | MCU | Only his head above the edge of the hole, flat stare; the two behind him hold up a third cup of tea | Small creep, then still; the ending text lands on "खाल्टोमा" |

## Editing specifics
- New framing every 1.5-2 s; nothing still for 0.4 s; at least 3 carried transitions. Punchline images 0-3 frames before the word.
- Running gags: a cat strolls through every obstacle untouched; the two in the hole reappear at the end with a third cup of tea ready.
- Text: style A, inside the safe area; faces, the hole and signal bars `protect: true`.
- Cover frame: him mid-fall with the two looking up, cover text `हिँड्न कि लड्न?`
- Cover and ending text (`guides/caption-style.md`): the big word is cracked footpath concrete with a piece broken off. Cover: **लड्न?** big. Ending: `अर्को` **`खाल्टोमा`** `भेटौँला!`

## Sound
Light, sneaky plucked groove with street ambience; it stops dead on the fall and under "उडेर जाऊँ?". SFX: signal drop beep, slab crack, comic thud, two different horns (motif), flutter. Soft: -12 dB, peaks ≤ 0.4x voice; keep the horns well under the narration.

## Reach pack (for the user to post)
- Caption: "Bikes on the footpath. People on the road. And a hole with two guys already in it. 🕳️🚶 Is there a footpath near your home?"
- Hashtags (5): #Nepal #NepaliComedy #Kathmandu #CuriousManche #Relatable
- Pinned comment: "कहाँको फुटपाथ सबैभन्दा खत्तम छ? ठाउँको नाम लेख 👇"
- Poll: "तिम्रो घरतिर फुटपाथ? A) छ B) नेटवर्क जस्तै"

## QA before posting
- [ ] No real place, brand or number plate  - [ ] Goods come from shops, not street vendors  - [ ] The fall is painless and funny  - [ ] Horns do not cover words  - [ ] Text inside the safe area  - [ ] The goodbye is in, with its text on the word

## Sources
- None needed: everyday observation comedy with no figures or named places.
