# "पक्कै मोबाइलले गर्दा हो!" (It's always the mobile): Nepali comedy, Instagram/TikTok/Facebook

Status: **script final (locked 2026-12-27)**, voiceover next, save it as `inbox/aama-mobile.mp3`. Slug: `aama-mobile`. Length: 105 words, about 46-50 s at speed 1.2 (estimate; the real file rules).
Platform + style: **Instagram + TikTok (Nepali)**, Facebook reuses it. Comedy style, Format B (he is the butt of the joke), `guides/comedy-style.md`. On-screen text Nepali, style A. Build with `tools/setup_reel.sh` (copy the structure of `example/license-card/`).
Emotion: fed up (hook) → scolded twice → hurt and hiding something → hopeful (the doctor will save me) → betrayed → guilty → playful question.
Twist: the doctor sides with Aama, and then he admits she was right: he fell down the stairs looking at his phone. Loop ending: no, it ends on the question and the goodbye.

## Rules for this reel
- **Aama is lovable and sure of herself, never mean or stupid.** The joke is on him, because she is right.
- "कसरी भाँचियो, त्यो अहिले नसोध!" plants the ending. Nothing on screen may show stairs, or how he fell, before line 8. The doctor's line only hints.
- The broken leg is comic: no blood, no pain close-up, no impact. In the flashback, cut before he lands.
- The phone is a plain invented one: no logo, no real app or interface. Same for the button phone, the hospital and the X-ray (no names or numbers).
- Buba's bald head is a warm joke; he does not mind and does not look up.
- Aama points with her **whole open hand**, not one finger (single fingers read as rude, `LESSONS.md`).
- Fast and energetic, no dead air over 0.15 s apart from the two marked half-beats.

## People (show Mr. P one sheet of all of them before any scene)
| Person | Look | Signature |
|---|---|---|
| Curious Manche | Standard look. From line 4: left leg in thick white plaster over the trouser, boot on the other foot, wooden crutch | Phone always in his hand until line 10 |
| **Aama (NEW, approved in words 2026-12-27)** | About 50, everyday kurta, shawl over the shoulders, hair in a bun, reading glasses pushed up on her head, house slippers | The open-hand point at the phone, same pose every time, without looking at him |
| **Buba (NEW, look not decided: ask)** | Suggestion: shiny bald head, moustache, vest or cardigan, on the sofa | Presses one button on a big button phone, very slowly |
| **Doctor (NEW, approved 2026-12-27)** | Tired man of about 50, white coat, glasses, grey moustache; can start from `PEOPLE.officer` | Never hurries, looks over his glasses |
| Three patients (NEW, background) | Ordinary people in plaster (arm, leg, neck collar) | All three scroll their phones the whole time |

Needed in the engine: `hair: "bun"` with a full hair cap (a bun alone draws a bald head), shawl, glasses on the head, a plaster-leg value on `who`, a crutch and a phone as 3D props, and a new move `point` in `manche_moves.js`. Put them in the kit, not only in this reel.

## Hook layers (0:00)
- **First frame:** he is folded over holding his stomach, phone glowing in his other hand; Aama, not even looking at him, already points her open hand at the phone. Works on mute.
- **Spoken line:** line 1.
- **Overlay:** `निदान: १ सेकेन्डमा` (accent: १ सेकेन्डमा).
- **Beat overlays:** `आजको चौथो!` (line 6, accent: चौथो). Nothing else; the faces do the work.

## Hook options considered
1. **मेरो आमाको हिसाबमा संसारका सबै रोगको एउटै कारण हो, "मोबाइल!"** (chosen by the user: one claim everyone has heard at home)
2. हामी सबैको घरमा एउटा डाक्टर हुनुहुन्छ, आमा!
3. Both, back to back (too long).

## Comedy check (`guides/comedy-style.md` §8)
- Format B · beats: diagnosis in one word → stomach scolding → hair scolding against bald Buba with a button phone → broken leg, judged without looking at the X-ray → asks the doctor for help → "तपाईं आजको चौथो हो!" → Aama wins gold → confession · exact number: चौथो · callback: "मोबाइल" from the hook is the real cause at the end · goodbye word: अर्को दुःखमा.
- The user asked for the comment question in the voice, so it is spoken before the goodbye.
- Rejected, do not bring back: the momo line, the doctor asking "मोबाइल कति चलाउनुहुन्छ?" (it gave Aama no reason to smile), Aama speaking after the goodbye, goodbye words प्लास्टरमा and गालीमा.

## Narration (`[tags]` are ElevenLabs v3 directions, not spoken)
```
[energetic, fed up] मेरो आमाको हिसाबमा संसारका सबै रोगको एउटै कारण हो, [stern Aama voice] "मोबाइल!"
[fast] पेट दुख्यो भनेँ, [sarcastic Aama voice] "अझै हेर् न त्यो मोबाइल!"
[fast] कपाल झर्‍यो भनेँ, [angry Aama voice] "मोबाइल नपुगेको हो तँलाई?" [sarcastic] तर बुबाको त टाउकै टल्किन्छ, उहाँको त बटनवाला फोन हो!
[rushed] यसपालि त खुट्टै भाँचियो! [nervous] कसरी भाँचियो, त्यो अहिले नसोध! [fast] आमाले एक्स-रे नहेरीकनै भन्नुभयो, [certain Aama voice] "पक्कै मोबाइलले गर्दा हो!"
[pleading] मैले भनेँ, "डाक्टर साब, आमालाई सम्झाइदिनुस् न, मोबाइलले कहीँ खुट्टा भाँचिन्छ?"
[fast] डाक्टरले भने, [calm, tired] "किन नभाँचिनु? तपाईं आजको चौथो हो!"
[mock-epic] आमाको मुस्कान त हेर्नुपर्थ्यो, ओलम्पिकमा गोल्ड जितेजस्तो!
[guilty, quieter] अब कसरी भनूँ, म साँच्चै मोबाइल हेर्दाहेर्दै सिँढीबाट लडेको हो! [panicked, fast] आमालाई नभन है!
[energetic, playful] के तिम्रो आमाले पनि यस्तै भन्नुहुन्छ? कमेन्टमा लेखा!
म Curious Manche, अर्को दुःखमा भेटौँला!
```
Recording: Eleven v3, stability Creative, speed 1.2, line by line, gaps about 0.1 s. v3 takes at most 2 tags a line, so generate lines 3 and 4 in two pieces. Works with one voice mimicking everyone; if Aama gets her own voice, record only her four lines with it.
- "अझै हेर् न": stretch "अझै", as if giving permission. "नपुगेको हो तँलाई?": louder, truly annoyed. "पक्कै": instant and certain.
- Half-beat before "किन नभाँचिनु?" and before "अब कसरी भनूँ".
- Over 50 s: cut "कमेन्टमा लेखा!" first. Strip tags before timing; if the take differs, time to what was said.

## Places (`guides/scenes.md`)
| Line | Place | Look | Props that prove the line | His move + face |
|---|---|---|---|---|
| 1-2 | **NEW `livingroom`**: sofa, low table, TV, wall calendar without a real picture, curtain | `room` | glowing phone, glass of water | `sick`, then flat stare (`deadpan`) |
| 3 | `livingroom`, closer, evening | `lamp` | hair falling on the phone screen, Buba's shining head, button phone | `who.fall` (exists), `sus` towards Buba |
| 4 | **NEW `hospital`**: bed, X-ray light box, curtain rail, bench, tube light | `tube` | plaster leg, crutch, X-ray glowing behind Aama's back | `scared`, eyes sliding away on "नसोध" |
| 5-6 | `hospital`, the doctor's side, bench with three patients | `tube` | the three in plaster, scrolling | `talk` with `beg`, then `shock` |
| 7 | `hospital`, the light turns gold for this line only | `tube` + `tune` to a warm key | gold medal, confetti, a small podium | off screen |
| 8 | **NEW `stairs`**: house stairs seen from below, then back to `hospital` | `day`, then `tube` | phone, the missed step, one slipper in the air | walking with eyes on the phone, `take` |
| 9-10 | `hospital`, as line 5 | `tube` | phone, plaster leg | `talk` + `wry`, then flat stare |

## Visual journey
| Line | Shot size | Visual | Motion / transition |
|---|---|---|---|
| 1 | MS → CU | Frame 0 as above; on "मोबाइल!" the phone fills the frame like the accused in court | Fast push-in, 7-frame snap to the phone |
| 2 | MS | He straightens a little to complain; Aama walks past with the water, same open-hand point, does not stop | Follow Aama across the frame |
| 3 | MCU → WS → CU | Same framing, closer: a tuft of hair lands on his phone screen; Aama leans in on "नपुगेको हो तँलाई?"; whip to Buba on the sofa, the lamp glints off his head on "टल्किन्छ" | Crash push-in, whip pan, glint |
| 4 | WS → MCU → MS | Cut on "खुट्टै": plaster leg drops into frame from the bed; "नसोध" straight to camera; then Aama with her back to the bright X-ray, pointing at the phone in his hand | Cut on the action, slow push on "नसोध", arc to Aama |
| 5 | Two-shot | He holds the doctor's sleeve; Aama behind them, arms folded | Quiet creep (false calm) |
| 6 | MCU → WS | The doctor looks over his glasses; on "चौथो" the camera slides past him to the bench: three people in plaster, all scrolling, one waves | Carried pull-out, 10-15 frames hold |
| 7 | ECU | Aama's smile grows until it fills the whole screen; golden light, medal round her neck | Slow push, then hold. Biggest picture of the reel |
| 8 | CU → WS → CU | He leans to the viewer; flashback: walking down the stairs with the phone, the foot meets air, freeze; back to him, finger-free "ssh" with a flat palm, while Aama's bun rises slowly behind his shoulder | Fly into his phone screen and out on the stairs; hard cut back on "आमालाई" |
| 9 | MCU | He talks to the viewer, Aama behind him folds her arms and nods at the question | Small push |
| 10 | MCU | On "दुःखमा" Aama's hand gently takes the phone away; flat stare | Creep, then still |

## Editing specifics
- New framing every 1.5-2.5 s; nothing still for 0.4 s; carried transitions on 2, 6 and 8. Punchline images 0-3 frames before the word.
- **Motif:** Aama's point is the same pose and the same sound in lines 1, 2, 3 and 4, and the camera is closer each time.
- Hero prop: the phone, glint in line 1. Light arc: daylight room → warm lamp → cold tube → gold for one line → day flashback → cold tube.
- Thread: the three patients keep scrolling behind every hospital shot after line 6.
- Text: style A, inside the safe area; faces, phone, plaster leg and X-ray `protect: true`.
- **Cover frame:** frame 0 pose, Aama and the phone large. Text: `सबै रोगको कारण` small, **`मोबाइल!`** big, made of glossy phone glass, lit from behind, with one crack.
- **Ending text:** `अर्को` **`दुःखमा`** `भेटौँला!`, the big word in white plaster with a bandage end hanging off and a soft wet shine, landing on the spoken word.

## Sound
Sly pizzicato with rests under every "मोबाइल". Motif on Aama's point: one short, dry wooden knock, always the same. Line 5 thins to one instrument; line 7 opens into a short mock-heroic brass and choir swell that stops dead before "अब कसरी भनूँ". SFX: hair tuft tick, head glint, plaster thud (round it off, it can bury the rest), X-ray hum, whoosh into the phone, slipper flap. Soft: -12 dB, peaks ≤ 0.4x voice. Credit line for the recorded effects in the caption.

## Reach pack (for the user to post)
- Caption: "Stomach ache? Mobile. Hair fall? Mobile. Broken leg? You already know. 📱😂 Does your Aama say this too?"
- Hashtags (5): #CuriousManche #NepaliComedy #NepaliAama #Nepal #Relatable
- Pinned comment: "तिम्रो आमाले कुन रोगको दोष मोबाइललाई दिनुभयो? 👇"
- Poll: "आमा ठीक कि तिमी? A) आमा B) आमा नै"
- Tag idea: "send this to your Aama" works better on Facebook than on TikTok.
- Brand fit later: phones, eyewear. This reel itself is unsponsored and shows no brand.

## QA before posting
- [ ] Nothing shows the stairs before line 8  - [ ] The doctor's line reads as "yes"  - [ ] Aama is lovable  - [ ] Same point and same knock four times  - [ ] No logo, app, hospital name or patient data  - [ ] No impact or blood  - [ ] Question, then goodbye, with "दुःखमा" on its word  - [ ] Text inside the safe area

## Sources
- None needed: everyday observation comedy. "आजको चौथो" is a character's joke, not a statistic.
