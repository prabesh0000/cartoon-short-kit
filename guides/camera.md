# Camera and animals

Working example with 13 different shots: `example/animals-angles/` (18 s, 8 places, an animal in every one). Copy its `SHOTS` table: it is the only place where time is written down.

## 1. Camera moves (`engine/scene3d/camera.js`)
```js
import { shots, orbit, push, whip } from "./camera.js";
const film = shots([[0, (u) => push(O, u)], [48, (u) => orbit(O, u, { from: -30, to: 40 })]], TOTAL); // u = 0..1 in the shot, second argument = frames
export const camAt = film.camAt, sameShot = film.sameShot;   // sameShot keeps the motion blur from smearing over a cut
```
| Move | What it says | Move | What it says |
|---|---|---|---|
| `push` | listen to this | `over` | two people (or one and a yak) face each other |
| `orbit` | look at the state of him | `track` | run beside it |
| `crane` | how big the world is; endings | `fly` | go through, under, into |
| `vertigo` | he just understood | `pov` | you are him |
| `crash` | punchline on a face | `top` | a map, a table, a crowd of pigeons (no people) |
| `whip` | meanwhile, over there | `high` | small, in trouble |
| `worm` | hero, or an animal at eye level | `from` | plain framing at any angle |

On top of any of them: `hand` (somebody holds the camera; 1 calm, 3 running), `shake` (a hit), `dutch` (something is wrong). `rack` moves the focus.

- **Never the same move twice in a row**, and at least five different ones in a reel. The angle comes from the feeling of the line, not from habit.
- **Walk round people:** give `person()` a world direction and the lens: `person("m", act, t, { at, look, dir: 0, c: c.position })`. 0 = towards +z, 90 = towards +x, 180 = his back. Everybody in `people.js` is drawn on all sides. Without `dir` he always faces the lens.
- People are flat cards: from above, stop at about 35 degrees.
- Open to every side: `rooftop`, `square`, `bridge` (stay over the deck), `airport`. The others have a front: stay within 35 degrees.
- Over a shoulder: near person 1.7 m from the lens and 0.4 m off the line, or he hides what he looks at.

## 2. Animals (`engine/scene3d/critters.js`)
Real 3D with fur, bones, cartoon eyes and a jaw, so any angle works. `dog cow goat cat yak monkey crow rooster pigeon`. The monkey takes `opts: { hold: "banana" }` when it sits, and eats.
```js
export const animalsAt = (f) => [{ kind: "goat", at: [0.5, 0, 0.3], ry: 0.4, act: "stand", t: f / 30, face: "shock", s: 0.8 }];   // in story.js
T.animal("cow", { at: [-2, 0, -2], ry: 0.7, act: "lie", face: "chew" });                                                          // in a set
```
- **Acts:** `stand walk run sit lie sleep eat jump butt`; birds `stand walk peck hop fly`. When walking, move `at` by `speedOf(kind, act) * s` metres a second or the feet slide.
- **Faces:** `chew call sus shock happy sleepy angry beg`, or values: `look: [yaw, pitch]`, `jaw`, `lid` (1 = shut), `brow`, `browA`, `eye`, `pupil`, `wag`, `tilt`. `call` = bark, moo, bleat, crow: put the sound on the frame the mouth opens.
- **Options:** `opts: { garland, bell, collar, coat: 0xcolor }`. `over: { FR: [0, 0.3, 0.2] }` lifts one paw or hand.
- **How to use them:** an animal is the one who is *not* impressed. It reacts late, by 0.3-0.5 s, and holds the stare. One animal gag per reel is plenty; the same animal coming back is a running joke.
- Kind to animals: they are never hit or hurt, and the joke is on the people. The cow, the temple and the garland are treated with respect.
- Sounds are not in `sounds/` yet. Check the licence of every new sound and note it in the reel's credits.
- A new animal: copy an entry in `KINDS`, change the balls and capsules. Then look at it from the front, the side and in `sit`, `lie` and `call`.
