# New Year resolution साथी (The friend whose resolution never happens): habit, New Year

Status: script ready for the voice (2027-01-01), built from his own lines; urgent, post in the first days of January. Voiceover `inbox/naya-barsa.mp3`.
Platform + style: Instagram/TikTok/Facebook = comedy style, Format A (roast a type), `guides/comedy-style.md`. About 30 s (his wish).
Emotion: excited → bragged at → flat → warm tease. Twist: one week later he is at the tea shop before anybody else. Loop ending: yes, "किनकि" runs into line 1.

## Rules for this reel
- Build with `tools/setup_reel.sh` (new Curious Manche + 3D places). Curious Manche is the narrator; the friend is Sathi (`PEOPLE.sathi`), with a headband and brand-new shoes.
- He dropped: his own resolution moving to वैशाख, the momo, the sugar speech, "जनवरी दाइ". Too many small jokes felt clumsy.
- No goodbye in this reel (his wish): the last word "किनकि" leads back into the first line.
- Tea in front, the cigarette only hinted (a curl of smoke), nobody is seen smoking.

## Hook layers (0:00)
- **First frame:** roof at midnight, the first rocket is up, Sathi is already jumping into the picture from the side
- **Big moment (by frame 15):** fireworks burst and Sathi lands on his shoulder, cheering
- **Second opening:** the tea shop in the morning: Sathi's hand grabs the glass before anybody else
- **Spoken line:** line 1
- **Overlay:** "New Year Resolution" on frame 0, so it is clear without sound
- **Beat overlays:** "१ हप्तापछि" (line 4)

## The line people send (`guides/comedy-style.md` §4b)
- **Send line:** त्यो साथी को हो, तिमीलाई थाहै छ, किनकि...
- **Sent to:** the friend who announces everything and does nothing
- **Ending for Instagram and TikTok (his wish):** त्यो साथीलाई ट्याग गर, किनकि... Facebook gets the send line, because it pushes down reels that ask for tags. Both are recorded.

## Comedy check (`guides/comedy-style.md` §8; Instagram/TikTok/Facebook)
- Format: A · beats: new resolution every year / quits everything, starts the gym / brags all December / first at the tea shop / wait for next year · callback: the whole first line · Goodbye word: none, it loops · CTA (pinned comment): "यो साल तिम्रो साथीको resolution के हो?"

## Narration (record exactly this; `[tags]` are ElevenLabs v3 directions, not spoken)
```
[energetic, fast] हामी सबैको एउटा साथी हुन्छ, जसको हरेक वर्ष नयाँ New Year resolution हुन्छ! [deadpan] जुन कहिल्यै पूरा हुँदैन।
[excited, fast] यो वर्ष चुरोट र unhealthy बानी छोडेर जिम सुरु रे!
[annoyed, fast] डिसेम्बरभरि दिमाग चाट्यो, [proud, showing off] "तेरो दाइले अब यो गर्छ, त्यो गर्छ..."
[surprised, fast] एक हप्तापछि चिया पसल पुगेको, ऊ त मभन्दा पहिला पुगिसकेछ, [deadpan] हातमा चिया-सुट्टा!
[sighs, playful] अब उसको resolution का लागि अर्को वर्षसम्मै कुर्नुपर्ला!
[playful, trailing off] त्यो साथी को हो, तिमीलाई थाहै छ, किनकि...
```
Recording: Eleven v3, stability Creative, speed 1.2, line by line, gaps about 0.1 s. Half a beat before "जुन कहिल्यै" and before "हातमा चिया-सुट्टा". "किनकि..." stays open, voice up, no pause after it: it must run into "हामी सबैको". Also record the other ending. Strip tags before timing.

## Places (from the script, never a default; `guides/scenes.md`)
| Line | Place: set (exists) or NEW | Look (light, weather) | Props that prove the line | His move + face (`guides/character-animation.md`) |
|---|---|---|---|---|
| 1 | `rooftop` + NEW fireworks | night | fireworks | Sathi lands on his shoulder; he looks at us, flat |
| 2 | `home` | morning | bin with the pack and the chips, new shoes with the tag on | Sathi throws everything away like a hero |
| 3 | `bus`, `teashop`, `rooftop`, one second each | day, lamp, night | the same boast in three places, December calendar; "दिमाग चाट्यो" taken literally: Sathi licks a kulfi in the shape of a little pink brain while he talks | listens, more tired each time, feels his own head |
| 4 | `teashop` | smog, early | one glass of tea, a curl of smoke from behind it, the gym shoes with the tag still on | he walks in and stops dead; Sathi freezes with the glass, hides one hand behind his back, then smiles as if nothing happened |
| 5 | `teashop` | morning → night | calendar pages of a year fly past him | sits and waits, leaves pile up on him |
| 6 | `rooftop` | night | the first rocket goes up | looks at us; Sathi is already running in from the side = frame 0 |

## Editing specifics
- Pace (`guides/editing-grammar.md`): a new framing every 1.5-2.5 s; the three boasts are carried by whips.
- Light arc: night fireworks → morning → cold smog → night fireworks again.
- Two exports with the same picture: Instagram and TikTok with the "ट्याग गर" ending, Facebook with the other one.
- **Must be seen:** the shoe tag · the tea glass with the smoke · the hand behind his back
- Loop: yes: `loopCam()`, `Session(TOTAL, loop=True)`, last shot = the roof of frame 0, `loopcheck.py`
- Cover frame: Sathi in front of the fireworks + "New Year Resolution"

## Sound
Real firework booms (soft), a proud march for the friend that stops dead on "हातमा चिया-सुट्टा" and starts again on "किनकि", so the music loops too. SFX soft (-12 dB).

## Reach pack (for the user to post)
- Caption: Every year a new resolution. One week later he is at the tea shop before me.
- Hashtags (5): #CuriousManche #NewYear2027 #Nepal #NepaliComedy #NewYearResolution
- Pinned comment: यो साल तिम्रो साथीको resolution के हो?

## QA before posting
- [ ] Facts match sources (none claimed)  - [ ] Text inside the safe area  - [ ] Ending works
