// "Everybody was already here": 18 seconds, 13 shots, 8 places. Every shot uses a different camera move, and every place has an animal in it.
// Copy the shape: SHOTS is the only place where time is written down. SCENES, camera, people and animals all read from it.
import { FINISH } from "./finish.js"; import { person, U } from "./cast.js"; import { MOODS } from "./manche.js"; import { moves, cut } from "./manche_moves.js"; import { PEOPLE as P } from "./people.js";
import { shots, from, orbit, push, crane, vertigo, crash, whip, worm, high, over, hand, shake, dutch, E } from "./camera.js"; import { speedOf } from "./critters.js"; import { deckY } from "./sets/bridge.js";
const O = [0, 0, 0], L = (a, b, t) => a + (b - a) * t, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const yakZ = (s) => -4.4 + 0.78 * speedOf("yak") * s / 30; // the yak walks at the speed of its own feet
export const STYLE = FINISH; // the film finish: rim light, painted distance, one ink line, light patterns
// first frame, place, light, options, camera(u, t)
const SHOTS = [
  [0, "square", "morning", { fly: 24, monkey: true }, (u) => orbit(O, u, { from: 66, to: -10, d: 3.5, h: 0.42, h1: 0.75, y: 0.95, fov: 46 })],                      // walk round him; the pigeons go up
  [48, "square", "morning", { fly: -400 }, (u) => from([-1.55, 0, -1.72], { a: L(30, 22, E.io(u)), d: L(2.6, 1.75, E.io(u)), h: 0.62, y: 0.66, fov: 38 })],       // the cow who will not move
  [90, "square", "morning", { fly: -400 }, (u, t) => shake(crash([0.98, 0.56, -3.1], t - 8, { a: 8, d0: 3.6, d1: 1.42, y0: 0.40, y1: 0.36 }), t - 14, 0.4)],     // crash zoom on the monkey
  [128, "rooftop", "golden", {}, (u) => crane(O, u, { a: 26, a1: 4, d0: 2.6, d1: 6.8, h0: 0.95, h1: 3.7, y0: 1.05, y1: 0.75 })],                                   // up over the roof while he yawns
  [182, "rooftop", "golden", {}, (u) => from([-2.8, 0.59, -1.10], { a: L(27, 18, u), d: L(1.38, 1.06, E.io(u)), h: 0.47, y: 0.20, fov: 40 })],                         // the cat
  [216, "bridge", "day", { yak: false }, (u, t) => hand(over([-0.36, 0, 0], [0.02, 0, yakZ(t) + 0.4], { side: 1.35, back: 1.75, h: 1.36, y: 0.62 }), t / 30, 1.4)],                    // past his shoulder at the yak
  [258, "bridge", "day", { yak: false }, (u) => vertigo([0.10, 0, 0], u, { a: 0, d0: 4.6, d1: 1.45, size: 1.50 })],                                                               // he understands
  [294, "bus", "room", {}, (u, t) => hand(from([0.05, 0, -0.3], { a: L(-4, 4, u), d: L(3.75, 3.4, u), h: 1.02, y: 0.90 }), t / 30, 2.6)],                              // hand-held in the crowd
  [340, "airport", "tube", {}, (u) => orbit([0, 0, -0.1], u, { from: -2, to: 9, d: 5.0, d1: 4.5, h: 1.0, y: 1.12 })],                                                         // half a circle in the hall
  [384, "brain", "room", { meter: 0.93 }, (u) => push(O, u, { a: 3, d0: 5.6, d1: 3.2, h0: 1.5, h1: 1.1, y0: 1.45, y1: 1.18 })],                                         // into the office in his head
  [426, "brain", "lamp", { alarm: true, meter: 1, label: "डर", lids: 0.1 }, (u, t) => dutch(shake(from([0.15, 0, -0.2], { a: L(-16, -8, u), d: L(3.1, 2.5, u), h: 0.7, y: 1.1, fov: 46 }), t - 14, 1.2), 9)], // alarm, tilted
  [462, "shop", "room", {}, (u, t) => whip(from([0.45, 0.16, -1.72], { a: 4, d: 2.35, h: 1.1, y: 1.06 }), from([1.60, 1.80, -0.28], { a: -24, d: 1.95, h: 0.10, y: 0.27 }), (t - 18) / 9)],   // whip from her to the rooster
  [502, "wedding", "lamp", {}, (u) => worm([0.22, 0, 0], { a: L(-16, 6, E.io(u)), d: L(2.7, 2.4, u), h: 0.20, y: 0.72, fov: 54, roll: -2 })],                           // ground level with the dog
];
export const TOTAL = 550, SCENES = SHOTS.map(([a, set, look, opts], i) => ({ from: a, to: (SHOTS[i + 1]?.[0] ?? TOTAL) - 1, set, look, opts }));
const film = shots(SHOTS.map((s) => [s[0], s[4]]), TOTAL); export const camAt = film.camAt, sameShot = film.sameShot;
const at = (f) => { const i = film.at(f); return [i, f - SHOTS[i][0], (f - SHOTS[i][0]) / 30]; };
const ME = [cut([[0, (u) => moves.idle(u, { arms: "pocket", seed: 1, first: 0.05 })], [0.75, moves.take]]), (t) => moves.shoo(t), null, moves.yawn, null, (t) => moves.idle(t, { first: 0.1 }), cut([[0, (u) => moves.idle(u, { first: 0.02, f: MOODS.shock })], [0.30, (u) => moves.scared(u)]]), (t) => moves.hang(t), cut([[0, (u) => moves.idle(u, { arms: "pockets", seed: 4, first: 0.02 })], [0.50, moves.shrug]]), null, (t) => (t < 0.45 ? moves.panicRun(t) : moves.zap(t - 0.45)), null, (t) => moves.pet(t, { dy: 26 })];
export const cardsAt = (f, c, look) => { const [i, s, t] = at(f), lens = c.position, who = (id, w, act, p, o = {}) => person(id, act, t, { at: p, look, who: w, c: lens, ...o }), me = (p, o) => who("manche", undefined, ME[i], p, o);
  switch (i) {
    case 0: return [me(O, { dir: 8 })];
    case 1: return [me([-0.86, 0, -2.75], { dir: -58 })];
    case 3: return [me(O, { dir: 5 })];
    case 5: return [me([-0.36, 0, 0], { dir: 180 })];
    case 6: return [me([-0.22, 0, 0])];
    case 7: return [who("kaka", P.kaka, (u) => moves.sit(u, { f: MOODS.smug }), [-0.80, 0, -0.95]), who("khalasi", P.khalasi, moves.beckon, [0.44, 0, -0.75]), who("miss", P.miss, (u) => moves.sit(u, { f: MOODS.sus }), [0.80, 0, -1.68]), me([-0.10, 0, 0.05])];
    case 8: return [who("sathi", P.sathi, moves.phone, [0.62, 0, -0.15], { dir: -8 }), who("aama", P.aama, (u) => moves.cry(u), [-0.66, 0, -0.05], { dir: 22 }), me([-0.02, 0, 0.10], { dir: 4 })];
    case 9: return [who("kaka", P.kaka, moves.lecture, [0.10, 0, -0.55]), who("miss", P.miss, (u) => moves.write(u), [-0.92, 0, -0.75]), who("khalasi", P.khalasi, (u) => moves.doze(u), [0.98, 0, -0.80])];
    case 10: return [who("khalasi", P.khalasi, (u) => moves.panicRun(u + 0.2), [-0.75, 0, -0.8]), me([0.15, 0, -0.2])];
    case 11: return [who("sahuni", P.sahuni, (u) => moves.write(u), [0.45, 0.16, -1.72])];
    case 12: return [who("bhai", P.bhai, (u) => moves.celebrate(u), [0.04, 0, -1.7], { size: 0.76 }), me([-0.34, 0, 0])];
    default: return []; } };
// hand-drawn focus lines behind three big reactions: [first frame, last frame, screen point, colour]
const BIG = [[25, 41, [0.5, 0.62], [1.25, 1.2, 1.05]], [99, 112, [0.5, 0.56], [1.25, 1.2, 1.05]], [441, 461, [0.52, 0.60], [1.35, 0.95, 0.35]]];
export const fxAt = (f) => { const b = BIG.find(([a, z]) => f >= a && f <= z); return b ? { lines: Math.min(1, (f - b[0] + 1) / 3, (b[1] - f + 1) / 4), at: b[2], c: b[3] } : null; };
// the animals. The square, the roof and the bridge bring their own; these are extra
export const animalsAt = (f) => { const [i, s, t] = at(f); switch (i) {
  case 1: return [{ id: "p", kind: "pigeon", at: [-1.62, 0.62, -2.42], ry: 0.9, act: "stand", t, s: 1.15 }];
  case 5: return [{ kind: "yak", at: [0, deckY(yakZ(s)), yakZ(s)], act: "walk", t, s: 0.80, face: { lid: 0.5, brow: -0.3 } }];
  case 6: return [{ kind: "yak", at: [0.16, deckY(yakZ(s + 75)), yakZ(s + 75)], act: "walk", t: t + 2.5, s: 0.80, face: { lid: 0.42, brow: -0.3, look: [-0.12, 0.05] } }];
  case 7: return [{ kind: "goat", at: [-0.46, 0, 0.42], ry: 0.45, act: "stand", t, s: 0.80, face: s % 46 > 24 ? "call" : "shock" }];
  case 11: return [{ kind: "rooster", at: [1.60, 1.80, -0.28], ry: -0.75, act: "stand", t: t + 1.55, face: "call", s: 0.95 }];
  case 12: return [{ kind: "dog", at: [0.36, 0, 0.12], ry: -0.55, act: "sit", t, s: 0.98, face: { mood: "happy", lid: 0.12 }, opts: { garland: true } }];
  default: return []; } };
