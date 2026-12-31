// "लाइसेन्स आउनुभन्दा अगाडि नै एक्सपायर": one row per shot. Where, when, in which light, who does what, and where the props are.
// Frames come from work/words.json (the real voice). story.js holds the camera, props.js the objects.
import { pose, over, mix, MOODS, FACE } from "./manche.js";
import { moves, cut, keys, follow, say, WALK } from "./manche_moves.js";
import { PEOPLE } from "./people.js";
import { ease, FPS, U } from "./cast.js";
import { openings, HIT, HOOK } from "./openings.js";
export const MOUTH = await (await fetch("./mouth.json")).json();
const S = Math.sin, C = Math.cos, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), L = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const TOTAL = 1197;
/** words that a picture must land on */
export const KEY = { stamp: 75, ding: [284, 328, 372, 506, 1153], mirror: 431, hair: 452, stop: 549, letters: 592, bill: 680, glow: 753, limp: 896, blow: 924, twist: 1079 };
// ---------- shots ----------
export const SHOTS = [
  { id: "hook", from: 0, set: "road", look: "day", opts: { parked: 0, goods: false, pole: false } },
  { id: "ride", from: 124, set: "trial", look: "day" },
  { id: "passed", from: 157, set: "trial", look: "day" },
  { id: "ask", from: 190, set: "office", look: "tube", opts: { note: "कार्ड\nआउँदैछ", note2: "भोलि\nआउनु", token: "९९९", glass: false, counter: 0xe8dcb4 }, tune: { sun: { i: 4.5 }, expo: 0.80 } },
  { id: "officer", from: 233, set: "office", look: "tube", opts: { note: "कार्ड\nआउँदैछ", note2: "भोलि\nआउनु", token: "९९९", glass: false, counter: 0xe8dcb4 }, tune: { sun: { i: 4.5 }, expo: 0.80 } },
  { id: "year1", from: 300, set: "home", look: "morning", opts: { wall: 0xf8dcae, dado: 0xeecb9c } },
  { id: "year2", from: 344, set: "home", look: "rain", opts: { wall: 0xf8dcae, dado: 0xeecb9c }, tune: { style: { expo: 1.30 } } },
  { id: "year3", from: 396, set: "home", look: "overcast", opts: { dry: true, wall: 0xf8dcae, dado: 0xeecb9c }, tune: { style: { expo: 1.16 } } },
  { id: "hair", from: 447, set: "home", look: "overcast", opts: { dry: true, wall: 0xf8dcae, dado: 0xeecb9c }, tune: { style: { expo: 1.16 } } },
  { id: "still", from: 479, set: "home", look: "overcast", opts: { dry: true, wall: 0xf8dcae, dado: 0xeecb9c }, tune: { style: { expo: 1.16 } } },
  { id: "stop", from: 524, set: "road", look: "golden", opts: { parked: 0, goods: false, pole: false } },
  { id: "letters", from: 586, set: "road", look: "golden", opts: { parked: 0, goods: false, pole: false } },
  { id: "cop", from: 630, set: "road", look: "golden", opts: { parked: 0, goods: false, pole: false } },
  { id: "arrive", from: 703, set: "home", look: "golden", opts: { wall: 0xf8dcae, dado: 0xeecb9c } },
  { id: "tremble", from: 766, set: "home", look: "golden", opts: { wall: 0xf8dcae, dado: 0xeecb9c } },
  { id: "touch", from: 822, set: "home", look: "golden", opts: { wall: 0xf8dcae, dado: 0xeecb9c } },
  { id: "sus", from: 860, set: "home", look: "golden", opts: { wall: 0xf8dcae, dado: 0xeecb9c } },
  { id: "chase", from: 942, set: "village", look: "day", opts: { tidy: true } },
  { id: "compare", from: 974, set: "teashop", look: "rain" },
  { id: "another", from: 1064, set: "teashop", look: "rain" },
  { id: "loop", from: 1101, set: "road", look: "day", opts: { parked: 0, goods: false, pole: false } },
];
SHOTS.forEach((s, i) => { s.to = (SHOTS[i + 1]?.from ?? TOTAL) - 1; });
export const SCENES = SHOTS.map(({ from, to, set, look, opts, tune }) => ({ from, to, set, look, opts, tune }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.from && f <= s.to) || SHOTS[f < 0 ? 0 : SHOTS.length - 1];
export const inShot = (id) => SHOTS.find((s) => s.id === id);
// ---------- acting ----------
const F = (from, d) => from / FPS + d; // seconds in the reel
const talk = (act, from, o) => (t) => say(act(t), MOUTH, F(from, t), o);
const K = (list, o) => follow(keys(list), o);
const STAND = { hy: 186, lean: 0, sq: 1, nk: 0, air: 0, lA: { x: -42, y: 0, t: -0.5, r: 0, b: 1 }, lB: { x: 40, y: 0, t: 0.62, r: 0, b: -1 } };
const down = { A: { x: -100, y: 146, b: 1, h: "relax", z: 0, s: 1, r: 0 }, B: { x: 98, y: 146, b: -1, h: "relax", z: 0, s: 1, r: 0 } };
// reaching for the card on the snail: he strains to the left, both arms out, nearly falling
const REACH = { yaw: -44, lean: -15, hy: 158, nk: 8, hd: { y: -36, p: 4, r: -7 }, f: { ...MOODS.panic, gx: -0.55, gy: 0.25, es: 1.2, sweat: 1, bA: 1.2, bB: 1.4 }, A: { x: -186, y: 62, b: -1, h: "open", s: 1.30, z: 0.4 }, B: { x: -128, y: 28, b: -1, h: "open", s: 1.24, z: 0.7 }, lA: { x: -96, y: 0, t: -0.95, r: 0, b: 1 }, lB: { x: 66, y: 0, t: -0.85, r: -26, b: 1 } };
const reach = (t) => { const w = S(t * 15), p = follow(() => pose({ ...REACH }), { live: 0 })(t); return over(p, { x: 2.4 * w, lean: -15 - 2.2 * S(t * 2.6), A: { x: -186 - 9 * S(t * 11), y: 62 + 4 * w, r: 7 * S(t * 17) }, B: { x: -128 - 12 * S(t * 11 + 1.6), y: 28 - 4 * w, r: -7 * S(t * 15) }, hd: { r: -7 + 1.6 * w } }); };
const HERO = [0.50, 0, 0.25]; // where he stands in the hook and the loop
export const OPEN = openings({ MOUTH, KEY, STAND, REACH, reach, down, HERO, SK: 0.84, cardOnSnail: (f) => cardOnSnail(f) });
// on the bike: hips at seat height, hands on the bar
const rideAct = (t) => { const w = S(t * 21); return follow(() => pose({ air: 172 + 2 * w, hy: 178, yaw: 62, lean: 12, nk: 2, hd: { y: 40, p: -6, r: 3 + 2 * S(t * 5) }, f: { ...MOODS.laugh, mo: 0.6, mw: 24 }, A: { x: 128, y: 92, b: 1, h: "fist", z: 0.2, s: 1.12 }, B: { x: 146, y: 88, b: 1, h: "fist", z: 0.8, s: 1.12 }, lA: { x: 66, y: 44, t: 0.98, r: 8, b: -1 }, lB: { x: 62, y: 40, t: 1, r: 8, b: -1 } }))(t); };
const passAct = cut([[0, (t) => moves.celebrate(t + 0.05)], [0.62, K([[0, 0.12, "back", { ...STAND, yaw: 30, lean: 8, nk: 8, hd: { y: 34, p: -6, r: -8 }, f: { ...MOODS.awe, pt: "dot", shine: 0.9, pu: 1.25, mo: 0.5 }, A: { x: -36, y: 92, b: 1, h: "flat", r: -30, z: 0.9 }, B: { x: 30, y: 88, b: -1, h: "flat", r: 30, z: 1 } }]])]], 0.12);
const askAct = talk(K([[0, 0.01, "lin", { ...STAND, yaw: 74, lean: 7, hd: { y: 66, p: -4, r: 4 }, f: { ...MOODS.laugh, low: 0.2, lidA: 0, lidB: 0, mo: 0.3 }, A: { x: 78, y: 86, b: 1, h: "relax", z: 0.2 }, B: { x: 108, y: 84, b: 1, h: "relax", z: 0.7 } }], [0.55, 0.14, "back", { lean: 14, nk: 12, hd: { y: 60, p: -8, r: 8 }, f: { ...MOODS.beg, es: 1.2, pu: 1.3 }, B: { x: 128, y: 66, h: "open", r: -30 } }], [1.02, 0.2, "io", { lean: 9, nk: 6, hd: { y: 58, p: -4, r: 3 } }]]), 190);
const OFFY = 0.40; // he sits high behind the glass
const offIdle = K([[0, 0.01, "lin", { yaw: -22, hd: { y: -34, p: 10, r: 3 }, f: { ...MOODS.deadpan, lidA: 0.42, lidB: 0.42 }, A: { x: -60, y: 118, b: 1, h: "relax", z: 0.8 }, B: { x: 66, y: 118, b: -1, h: "relax", z: 0.8 } }], [0.7, 0.16, "back", { hd: { y: -28, p: 4, r: -5 }, f: { ...MOODS.deadpan, bA: 0.8, bB: 0.9, lidA: 0.34, lidB: 0.34 } }]]);
const offTalk = talk(K([[0, 0.01, "lin", { yaw: -4, hd: { y: -8, p: 6, r: 2 }, f: { ...MOODS.deadpan, lidA: 0.36, lidB: 0.36, bA: 0.3, bB: 0.3 }, A: { x: -70, y: 112, b: 1, h: "relax", z: 0.8 }, B: { x: 70, y: 112, b: -1, h: "relax", z: 0.8 } }], [0.25, 0.14, "back", { lean: 4, hd: { y: -4, p: 2, r: -5 }, A: { x: -20, y: 118, b: 1, h: "flat", r: 40, z: 1 }, f: { bA: 0.8, bB: 0.8 } }], [1.28, 0.12, "back", { yaw: 6, lean: -5, nk: 6, hd: { y: 8, p: -8, r: 7 }, f: { ...MOODS.smug, low: 0.4, bA: 1.1, bB: 1.3 }, A: { x: -66, y: 116, h: "relax", r: 0 }, B: { x: 146, y: 10, b: 1, h: "open", r: 0, z: 0.4, s: 1.05 } }], [1.62, 0.14, "io", { B: { x: 164, y: 26, r: 26 } }], [1.80, 0.14, "io", { B: { x: 142, y: 6, r: -14 } }], [1.98, 0.14, "io", { B: { x: 162, y: 24, r: 22 } }]]), 233);
// three years in one spot: same stance, worse every time. The receipt stays in his hand
const HOLD = { x: 126, y: 70, b: 1, h: "fist", z: 0.8, r: 0, s: 1 };
const y1 = K([[0, 0.01, "lin", { ...STAND, yaw: 10, hd: { y: 24, p: -4, r: -4 }, f: { ...MOODS.awe, pt: "dot", shine: 0.6, mo: 0.35 }, B: HOLD }], [0.16, 0.12, "back", { nk: 8, hd: { y: 40, p: -8, r: -6 } }], [0.86, 0.12, "back", { nk: 0, hd: { y: 6, p: 2, r: 5 }, f: { ...MOODS.wry, ms: 0.8, mw: 20, mk: 0.1 } }]], { seed: 5 });
const y2 = K([[0, 0.01, "lin", { ...STAND, yaw: 10, lean: 2, nk: -10, hd: { y: 14, p: 8, r: -6 }, f: { ...MOODS.fedup }, B: { ...HOLD, y: 80 } }], [0.62, 0.14, "back", { hd: { y: 4, p: 6, r: -4 }, f: { ...MOODS.sus, bA: 0.2 } }], [0.92, 0.12, "back", { nk: -16, hd: { y: 2, p: 14, r: -9 }, f: { ...MOODS.fedup, lidA: 0.6, lidB: 0.6 } }]], { seed: 8 });
const y3 = K([[0, 0.01, "lin", { ...STAND, yaw: -30, lean: -6, nk: -12, hd: { y: -36, p: 12, r: -4 }, f: { ...MOODS.fedup, gx: -0.5 }, B: { ...HOLD, y: 92 } }], [1.18, 0.10, "back", { nk: 6, lean: 2, hd: { y: -30, p: 4, r: 4 }, f: { ...MOODS.shock, gx: -0.6, gy: 0.5 } }]], { seed: 3 });
const hairAct = K([[0, 0.01, "lin", { ...STAND, yaw: 4, nk: -6, hd: { y: 0, p: 6, r: 0 }, f: { ...MOODS.fedup, gx: 0 }, B: { ...HOLD, y: 96 } }], [0.10, 0.10, "io", { hd: { y: 4, p: -4, r: 3 }, f: { ...MOODS.lookUp, gx: 0, gy: -0.9 } }], [0.42, 0.10, "back", { nk: 10, sq: 1.05, hd: { y: 0, p: -3, r: 0 }, f: { ...MOODS.shock, jaw: 0.3 } }]], { seed: 4, blink: false });
const y3b = K([[0, 0.01, "lin", { ...STAND, yaw: 8, nk: -14, lean: 2, hd: { y: 6, p: 10, r: -8 }, f: { ...MOODS.fedup, lidA: 0.58, lidB: 0.58 }, B: { ...HOLD, y: 92 } }], [0.36, 0.16, "back", { nk: -4, hd: { y: -34, p: -12, r: 5 }, f: { ...MOODS.sus, gx: -0.7, gy: -0.7, lidA: 0, lidB: 0, es: 1.1 } }], [1.06, 0.12, "back", { hd: { y: 0, p: 10, r: -10 }, nk: -18, f: { ...MOODS.fedup, lidA: 0.62, lidB: 0.62, ms: -0.7 } }]], { seed: 9 });
// the traffic stop
const riderAct = K([[0, 0.01, "lin", { ...STAND, yaw: 40, lean: 5, hd: { y: 40, p: 2, r: 0 }, f: MOODS.wry, A: { x: -70, y: 110, b: 1 }, B: { x: 96, y: 110, b: -1 } }], [0.55, 0.10, "back", { yaw: 14, lean: -8, nk: 10, hd: { y: -34, p: -4, r: 6 }, f: { ...MOODS.shock, es: 1.15 }, A: { x: -118, y: 78, b: -1, h: "open" }, B: { x: 116, y: 80, b: 1, h: "open" } }], [1.16, 0.12, "back", { yaw: -24, lean: 0, nk: 4, hd: { y: -30, p: -8, r: 5 }, f: { ...MOODS.smug, ms: 0.9, mw: 20 }, A: { x: -118, y: 58, b: -1, h: "fist", z: 0.6 }, B: { x: 84, y: 144, b: -1, h: "fist" } }], [1.62, 0.12, "back", { lean: -5, hd: { y: -26, p: -9, r: 9 } }]], { seed: 6, blink: false });
const copStop = K([[0, 0.01, "lin", { ...STAND, x: -330, yaw: 62, hd: { y: 60, p: 0, r: 0 }, f: { ...MOODS.sus, gx: 0.3 }, A: { x: -40, y: 134, b: 1 }, B: { x: 60, y: 130, b: 1 }, lA: { x: 40, t: 0.96, b: -1, r: -14 }, lB: { x: -44, t: 1, b: -1, r: 26 } }], [0.10, 0.34, "out", { x: -40, lA: { x: -34, r: 20 }, lB: { x: 44, r: -10 } }], [0.72, 0.10, "back", { x: 0, ...STAND, yaw: 20, lean: 6, nk: 8, hd: { y: 34, p: -2, r: -4 }, f: { ...MOODS.sus, bA: -0.6, bB: -0.4, lidA: 0.3, lidB: 0.3 }, B: { x: 160, y: 2, b: 1, h: "open", r: -70, z: 1, s: 1.1, k: 1.35 }, A: { x: -84, y: 150, b: 1, h: "fist", z: 0.3 } }], [1.55, 0.14, "back", { lean: 2, nk: 0, B: { x: 136, y: 64, b: 1, h: "open", r: -10, z: 0.6, k: 1, s: 1 }, hd: { y: 40, p: 8, r: 4 }, f: { ...MOODS.deadpan } }]], { seed: 7 });
const showAct = K([[0, 0.01, "lin", { ...STAND, yaw: 0, nk: 6, hd: { y: 0, p: 10, r: 0 }, f: { ...MOODS.smug, gx: 0, gy: 0.6 }, A: { x: -58, y: 66, b: 1, h: "fist", z: 1, r: 0 }, B: { x: 58, y: 66, b: -1, h: "fist", z: 1, r: 0 } }], [0.26, 0.10, "back", { nk: 12, hd: { y: 0, p: 2, r: 0 }, f: { ...MOODS.shock, gy: 0.3, gx: 0, es: 1.15 } }], [0.66, 0.32, "io", { hd: { y: 0, p: -14, r: 0 }, f: { ...MOODS.lookUp, gx: 0, gy: -0.9, es: 1.2, jaw: 0.35, mo: 0.7 } }]], { blink: false });
const copLook = talk(K([[0, 0.01, "lin", { ...STAND, yaw: 18, lean: -6, nk: 6, hd: { y: 20, p: -20, r: -4 }, f: { ...MOODS.sus, gy: -0.7, gx: 0.1, lidA: 0.36, lidB: 0.36 }, A: { x: -84, y: 150, b: 1, h: "fist", z: 0.3 }, B: { x: 146, y: -44, b: 1, h: "fist", z: 0.6, s: 1.2 } }], [0.62, 0.12, "back", { lean: 4, nk: 4, hd: { y: 24, p: 2, r: 4 }, f: { ...MOODS.sus, bA: 0.9, bB: 1.3, gx: 0.3, lidA: 0.28, lidB: 0.28 }, B: { x: 116, y: 32, s: 1.05 } }], [1.62, 0.12, "back", { lean: 13, nk: 12, hd: { y: 26, p: 4, r: 10 }, f: { ...MOODS.smug, bA: 1.2, bB: 1.6, lidA: 0.3, lidB: 0.28 }, B: { x: 138, y: 10 } }]], { blink: false }), 630);
const riderSad = K([[0, 0.01, "lin", { ...STAND, yaw: -18, nk: 0, hd: { y: -30, p: -6, r: 5 }, f: { ...MOODS.beg, es: 1.15, pu: 1.2, sweat: 0.8 }, ...down }], [1.76, 0.12, "back", { yaw: 0, nk: -14, hd: { y: 2, p: 10, r: -7 }, f: { ...MOODS.fedup, gx: 0, lidA: 0.5, lidB: 0.5 } }]], { seed: 6 });
// the card comes from above
const arriveAct = K([[0, 0.01, "lin", { ...STAND, yaw: 6, nk: -14, hd: { y: 6, p: 12, r: -6 }, f: { ...MOODS.fedup, lidA: 0.62, lidB: 0.62 }, ...down }], [0.34, 0.16, "io", { nk: 4, hd: { y: 4, p: -14, r: 0 }, f: { ...MOODS.lookUp, gx: 0, gy: -0.9 } }], [1.02, 0.18, "io", { nk: 10, lean: -4, hd: { y: 0, p: -20, r: 0 }, f: { ...MOODS.awe, gy: -0.5, gx: 0 }, A: { x: -118, y: -12, b: -1, h: "open", z: 0.6, s: 1.1 }, B: { x: 118, y: -12, b: 1, h: "open", z: 0.6, s: 1.1 } }]], { blink: false });
const tremble = (t) => { const a = 1 - 0.3 * ss(0.8, 1.6, t), p = follow(() => pose({ ...STAND, yaw: 0, nk: 4, lean: 0, hd: { y: 0, p: 4, r: 4 * S(t * 2.2) }, f: { ...MOODS.cry, ms: 0.9, mo: 0.55, mw: 25, wav: 0.25, aA: -1.3, aB: -1.3, es: 1.3, gy: 0.35, gx: 0, tear: 0.55 * ss(0.3, 1.0, t) }, A: { x: -62, y: 62, b: 1, h: "fist", z: 1 }, B: { x: 62, y: 62, b: -1, h: "fist", z: 1 } }), { live: 0, blink: false })(t), j = (k, w) => a * k * S(t * w); return over(p, { x: j(2, 66), A: { x: -62 + j(5, 71), y: 62 + j(6, 58) }, B: { x: 62 + j(5, 63), y: 62 + j(6, 69) }, hd: { r: p.hd.r + j(0.8, 60) } }); };
const touchAct = K([[0, 0.01, "lin", { ...STAND, yaw: 4, nk: 0, hd: { y: 4, p: 14, r: -5 }, f: { ...MOODS.wry, gy: 0.8, gx: 0, lidA: 0.3, lidB: 0.3 }, A: { x: -98, y: 118, b: 1, h: "fist", z: 1 }, B: { x: 98, y: 114, b: -1, h: "fist", z: 1 } }], [0.52, 0.14, "back", { hd: { y: 2, p: 12, r: 6 }, f: { ...MOODS.sus, gy: 0.8, gx: 0 } }]]);
const susAct = K([[0, 0.01, "lin", { ...STAND, yaw: 14, nk: 0, lean: 0, hd: { y: 22, p: 4, r: -6 }, f: { ...MOODS.sus, gx: 0.6, gy: 0.1 }, A: { x: -92, y: 146, b: 1, h: "relax", z: 0 }, B: { x: 112, y: 46, b: 1, h: "fist", z: 0.9 } }], [1.20, 0.10, "back", { yaw: 6, nk: -10, hd: { y: 2, p: 8, r: -8 }, f: { ...MOODS.deadpan, gx: 0, gy: 0 } }], [1.62, 0.28, "io", { yaw: 30, lean: -9, nk: 8, hq: 1, hd: { y: 36, p: -8, r: 0 }, f: { ...MOODS.wry, puff: 1.15, mr: 0.6, mw: 9, mo: 0.02, mk: 0, lidA: 0, lidB: 0, bA: 1.2, bB: 1.2 } }], [2.10, 0.07, "out", { lean: 12, nk: -2, hd: { y: 40, p: 2, r: 0 }, f: { ...MOODS.wry, puff: 0, mr: 1, mw: 14, mo: 0.42, mk: 0, lidA: 0.5, lidB: 0.5, aA: 0.6, aB: 0.6 } }], [2.36, 0.08, "back", { lean: 4, nk: 16, sq: 1.05, hd: { y: 44, p: -10, r: 5 }, f: { ...MOODS.eyePop, gx: 0.6, gy: -0.3 }, A: { x: -130, y: 24, b: -1, h: "open", z: 0.4 }, B: { x: 150, y: 0, b: 1, h: "open", z: 0.4 } }]], { blink: false });
const RUN = 3.1; // metres a second
const chaseAct = (t) => { const p = moves.panicRun(t); return over(p, { hd: { y: 40, p: -14 }, f: { gx: 0.6, gy: -0.4 }, A: { x: 122 + 14 * S(t * 22), y: -30 + 16 * C(t * 20), b: 1, h: "open", s: 1.2 }, B: { x: 150 + 12 * S(t * 24), y: -46 + 14 * C(t * 23), b: 1, h: "open", s: 1.2 } }); };
// twins: the receipt in one hand, the card in the other
const TWO = { A: { x: -128, y: 34, b: -1, h: "fist", z: 0.7, s: 1 }, B: { x: 128, y: 34, b: 1, h: "fist", z: 0.7, s: 1 } };
const compareAct = talk(K([[0, 0.01, "lin", { ...STAND, yaw: 0, nk: -4, hd: { y: 0, p: 4, r: 0 }, f: { ...MOODS.deadpan }, ...TWO }], [0.18, 0.12, "back", { hd: { y: -26, p: 4, r: -5 }, f: { ...MOODS.fedup, gx: -0.6 }, A: { y: 8 } }], [1.00, 0.14, "back", { nk: 0, hd: { y: -8, p: 2, r: 5 }, f: { ...MOODS.sus, gx: -0.2 }, A: { y: 40 } }], [1.96, 0.12, "back", { hd: { y: 26, p: 4, r: 5 }, f: { ...MOODS.wry, bA: 0.9, bB: 1.2, gx: 0.6 }, B: { y: 2 } }]]), 974);
const anotherAct = talk(K([[0, 0.01, "lin", { ...STAND, yaw: 0, nk: 2, hd: { y: 0, p: 2, r: 0 }, f: { ...MOODS.sus, gx: 0 }, A: { x: -112, y: 18, b: -1, h: "fist", z: 0.7 }, B: { x: 112, y: 18, b: 1, h: "fist", z: 0.7 } }], [0.46, 0.08, "back", { nk: 14, sq: 1.05, lean: 3, hd: { y: 0, p: -4, r: 0 }, f: { ...MOODS.rage, vein: 1, steam: 1, heat: 0.7, jaw: 0.1 }, A: { x: -122, y: 2 }, B: { x: 122, y: 2 } }]], { blink: false }), 1064);
const loopAct = cut([[0, talk(K([[0, 0.01, "lin", { ...STAND, yaw: 14, hd: { y: 10, p: 0, r: -4 }, f: { ...MOODS.smug }, ...down }], [0.10, 0.12, "back", { lean: 8, nk: 6, hd: { y: 2, p: 0, r: 6 }, f: { ...MOODS.smug, bB: 1.2, ms: 0.6 }, B: { x: 132, y: 70, b: 1, h: "open", r: -20, z: 0.6 } }], [1.36, 0.12, "back", { hd: { y: -34, p: 4, r: -5 }, f: { ...MOODS.sus, gx: -0.6 }, B: { x: 118, y: 92 } }], [1.96, 0.10, "back", { hd: { y: 0, p: 0, r: 5 }, f: { ...MOODS.wry, ms: 0.6 }, A: { x: -120, y: 80, b: -1, h: "open", z: 0.4 }, B: { x: 120, y: 80, b: 1, h: "open", z: 0.4 } }]], { seed: 2 }), 1101)], [2.62, (t) => reach(t - 0.58)]], 0.2);
// ---------- people in each shot: [id, act, place, who] ----------
const HELM = { hat: "helmet", beard: 0.72, col: { hat: "#c43a2c", hat2: "#f3e7c8" } };
const old = (bald, fall, web = 0) => ({ beard: 1.05, bald, ...(fall === undefined ? {} : { fall: Math.round(fall * 60) / 60 }), web });
const HX = 0.30; // where he waits, bike on his left
/** the three years fall off him in the golden light */
const reborn = (f) => { const u = ss(KEY.glow - 3, KEY.glow + 5, f); return u >= 1 ? undefined : { beard: 1.05 * (1 - u), bald: 1 - u, web: 0.9 * (1 - u) }; };
export const actorsAt = (f) => { const s = shotAt(f), t = (f - s.from) / FPS, a = (id, act, at, o = {}) => ({ id, act, t, at, ...o }); switch (s.id) {
  case "hook": return [a("manche", OPEN.act, OPEN.place(f), { res: 1.8, ...(HOOK === "b" && f < 30 ? { dir: 14, blur: true } : {}) })];
  case "loop": return [a("manche", loopAct, HERO)];
  case "ride": return [a("manche", rideAct, [rideX(f), 0, -0.86], { res: 1.4 })];
  case "passed": return [a("manche", passAct, [0, 0, 0])];
  case "ask": return [a("manche", askAct, [-0.52, 0, -0.62]), a("officer", offIdle, [0.16, OFFY, -1.86], { who: PEOPLE.officer })];
  case "officer": return [a("officer", offTalk, [0.0, OFFY, -1.86], { who: PEOPLE.officer, res: 1.9 })];
  case "year1": return [a("manche", y1, [HX, 0, 0])];
  case "year2": return [a("manche", y2, [HX, 0, 0], { who: { beard: 0.55 } })];
  case "year3": return [a("manche", y3, [HX, 0, 0], { who: { beard: 1.05 } })];
  case "hair": return [a("manche", hairAct, [HX, 0, 0], { res: 2.0, who: old(ss(KEY.hair - 3, KEY.hair + 7, f), (f - KEY.hair + 2) / FPS) })];
  case "still": return [a("manche", y3b, [HX, 0, 0], { who: old(1, undefined, 0.95) })];
  case "stop": return [a("manche", riderAct, [0.42, 0, 0.0], { who: HELM }), a("cop", copStop, [-0.44, 0, 0.12], { who: PEOPLE.traffic })];
  case "letters": return [a("manche", showAct, [0.1, 0, 0.05], { who: HELM, res: 2.2 })];
  case "cop": return [a("manche", riderSad, [0.42, 0, -0.10], { who: HELM, res: 1.6 }), a("cop", copLook, [-0.30, 0, 0.12], { who: PEOPLE.traffic, res: 1.6 })];
  case "arrive": return [a("manche", arriveAct, [0, 0, 0], { who: reborn(f) })];
  case "tremble": return [a("manche", tremble, [0, 0, 0], { res: 2.0 })];
  case "touch": return [a("manche", touchAct, [0, 0, 0], { res: 2.4 })];
  case "sus": return [a("manche", susAct, [0, 0, 0], { res: 1.8 })];
  case "chase": return [a("manche", chaseAct, [-1.7 + RUN * t, 0, 0.2])];
  case "compare": return [a("manche", compareAct, [0, 0, 0], { res: 1.6 })];
  case "another": return [a("manche", anotherAct, [0, 0, 0], { res: 2.0 })];
} return []; };
// ---------- props ----------
export const rideX = (f) => L(-2.35, 0.95, cl((f - 122) / 38));
export const bikeAt = (f) => { const s = shotAt(f).id; if (s === "ride") return { age: 0, pos: [rideX(f), 0, -0.98], ry: Math.PI / 2, rz: 0 }; if (s === "passed") return { age: 0, pos: [-0.85, 0, -0.95], ry: 0.75 }; const at = { pos: [-0.52, 0, -0.42], ry: 0.62 }; if (s === "year1") return { age: 0, ...at }; if (s === "year2") return { age: 1, ...at, rz: 0.07 }; if (s === "year3" || s === "hair" || s === "still") return { age: 2, ...at, rz: 0.13, mirror: f >= KEY.mirror ? (f - KEY.mirror) / FPS : undefined }; if (s === "arrive" || s === "tremble" || s === "touch" || s === "sus") return { age: 2, ...at, pos: [-0.86, 0, -0.62], rz: 0.13 }; if (s === "stop" || s === "cop" || s === "letters") return { age: 2, pos: [0.62, 0, -0.75], ry: 0.55 }; };
/** the snail: at the kerb in the hook, on the wall in year three, and off again with somebody else's card at the end */
const SK = 0.84;
const snailX = (f) => -0.17 - 0.00075 * (f < 600 ? f : f - TOTAL);
export const snailAt = (f) => { const s = shotAt(f).id; if (s === "hook" && HOOK !== "a") return; if (s === "hook" || s === "loop") { const h = f - HIT, q = f < 600 && h >= 0 && h < 16 ? 1 - 0.42 * Math.exp(-h * 0.30) * C(h * 0.9) : 1, off = s === "loop" ? 0.10 * (1 - ss(1101, 1190, f)) : 0; return { k: SK, pos: [snailX(f) + off, 0.012, 0.95], sq: q, pop: f < 600 && h >= 0 ? Math.exp(-h * 0.10) : 0, lid: f < 600 && h >= 0 && h < 26 ? -0.5 : 0.62, stalk: f < 600 && h >= 0 && h < 12 ? 0.5 * Math.exp(-h * 0.25) : 0 }; } if (s === "still") return { pos: [-0.60 - 0.0022 * (f - 479), 2.36, -1.12], k: 0.84, lid: 0.7, noTrail: true }; /* on the tin canopy, passing his house */ };
/** stamp: hangs over the card, winds up, slams on एक्सपायर, lifts off */
const cardOnSnail = (f) => { const s = snailAt(f); if (!s) return; const tilt = -0.42, k = s.k || 1, y = (0.735 * k) * (s.sq ?? 1); return { pos: [s.pos[0] + 0.05, s.pos[1] + y + 0.06, s.pos[2] + 0.02], rx: tilt, yaw: 0, s: 1.12 * k, rz: 0.02 * S(f * 0.11) }; };
export const stampAt = (f) => { const u = f >= 600 ? f - TOTAL : f; if (shotAt(f).id === "hook") return OPEN.stamp(f); if (!(u >= -34 && u < 0)) return; const s = snailAt(f); if (!s) return; const c = cardOnSnail(f), n = [0, C(c.rx + Math.PI / 2) * -1, S(c.rx + Math.PI / 2)], up = u < 0 ? L(1.9, 0.60, ease.out((u + 34) / 34)) : u < 52 ? 0.50 + 0.030 * S(u * 0.16) : u < 68 ? L(0.50, 0.72, ease.io((u - 52) / 16)) : u < KEY.stamp ? L(0.72, 0.0, ((u - 68) / 7) ** 2.2) : u < 78 ? 0 : L(0, 1.9, ease.io((u - 78) / 18)), a = 0.62; /* it comes down along a slanted line, handle towards us */ return { pos: [c.pos[0] + 0.02 - 0.10 * up, c.pos[1] + 0.02 + up * C(a) * 0.9, c.pos[2] + 0.03 + up * S(a) * 0.75], rx: L(Math.PI / 2 - 0.42, 0.42, cl(up / 0.55)), rz: L(0, 0.16 + 0.10 * S(u * 0.13), cl(up / 0.3)), s: 1.45 }; };
export const yearAt = (f) => { const s = shotAt(f).id; if (!["year1", "year2", "year3", "hair", "still"].includes(s)) return; const u = (f0) => { const x = (f - f0) / 9; return x <= 0 ? 0 : x >= 1 ? 1 : x * x; }; return { pos: [0.16, 2.46, -1.52], v: u(344) + u(396) }; };
export const beamAt = (f) => { const s = shotAt(f).id; return s === "arrive" ? ss(712, 728, f) : s === "tremble" ? 0.55 * (1 - ss(808, 822, f)) + 0 : 0; };
/** where every paper is. hand(id, "A" | "B") gives the world point of a hand */
export const papersAt = (f, hand, c) => { const s = shotAt(f), id = s.id, t = (f - s.from) / FPS, T = f / FPS;
  const inHand = (h, o = {}) => ({ pos: [h.pos[0] + (o.dx || 0), h.pos[1] + (o.dy ?? 0.10), h.pos[2] + (o.dz || 0)], yaw: h.yaw, rz: o.rz || 0, rx: o.rx || 0, s: o.s, bend: o.bend });
  switch (id) {
    case "hook": return { card: [OPEN.paper(f, c)] };
    case "loop": return { card: [{ ...cardOnSnail(f), bend: { map: 0 } }] };
    case "still": return { card: [{ ...cardOnSnail(f), bend: { map: 0 } }], rec: [inHand(hand("manche", "B"), { dx: 0.02, dy: 0.13, rz: -0.10, bend: { map: 2, droop: 0.9, wave: 0.004, t: T } })] };
    case "officer": { const u = ease.io(cl((f - 241) / 10)), v = ease.io(cl((f - 252) / 14)), w = ease.io(cl((f - 268) / 30)); return { rec: [{ pos: [0.02 + 0.10 * v, L(1.028, 1.30, v) + 0.03 * S(T * 3) * v, L(-1.50, -0.92, u) + 0.42 * v + 0.10 * w], rx: L(-Math.PI / 2 + 0.02, -0.12, v), rz: 0.10 * (1 - v) - 0.08 * v, yaw: 0, s: 0.92, bend: { map: 0, wave: 0.006 * v, t: T, gy: 1 } }] }; }
    case "year1": return { rec: [inHand(hand("manche", "B"), { dx: 0.02, dy: 0.14, rz: -0.08, bend: { map: 0 } })] };
    case "year2": return { rec: [inHand(hand("manche", "B"), { dx: 0.02, dy: 0.13, rz: -0.10, bend: { map: 1, droop: 0.5 } })] };
    case "year3": case "hair": return { rec: [inHand(hand("manche", "B"), { dx: 0.02, dy: 0.13, rz: -0.10, bend: { map: 2, droop: 0.9, wave: 0.004, t: T } })] };
    case "stop": return { rec: [t > 1.10 ? inHand(hand("manche", "A"), { dx: -0.03, dy: 0.13, rz: 0.12, bend: { map: 2, droop: 0.5 } }) : null] };
    case "letters": return { rec: [{ pos: [0.1, 0.655, 0.24], yaw: 0, rx: -0.10, rz: 0.012 * S(T * 9), s: 1.12, bend: { map: f < KEY.letters + 6 ? 2 : 3, droop: -0.25, wave: 0.006, t: T } }] };
    case "cop": return { rec: [inHand(hand("cop", "B"), { dx: 0.03, dy: 0.13, rz: -0.16, bend: { map: 3, droop: 0.7, wave: 0.007, t: T } })] };
    case "arrive": { const u = cl((f - 716) / 46), y = L(2.75, 1.62, ease.out(u)); return { card: [f < 714 ? null : { pos: [0.02 + 0.10 * S(f * 0.09) * (1 - u), y, 0.10], yaw: (1 - ease.io(u)) * 6.283 * 1.0, rz: 0.14 * S(f * 0.11) * (1 - 0.6 * u), rx: 0.1, s: 1.15 }] }; }
    case "tremble": { const a = hand("manche", "A"), b = hand("manche", "B"); return { card: [{ pos: [(a.pos[0] + b.pos[0]) / 2, (a.pos[1] + b.pos[1]) / 2 + 0.05, a.pos[2] + 0.02], yaw: 0, rx: -0.16, rz: Math.atan2(b.pos[1] - a.pos[1], b.pos[0] - a.pos[0]), s: 0.95, bend: { wave: 0.004, t: T * 1.4 } }] }; }
    case "touch": { const q = ss(836, 846, f), w = S((f - 836) * 0.40); return { card: [{ pos: [0.0, 0.735, 0.24], yaw: -0.42, rx: -0.42, rz: 0.10 + 0.05 * w * q, s: 1.15, bend: { curl: 0.05 + q * (0.9 + 1.0 * w), wave: 0.020 * q, t: T * 0.8, map: 0 } }] }; }
    case "sus": { const h = hand("manche", "B"), d = ss(866, 876, f) * 0.55 + 1.25 * ease.back(cl((f - KEY.limp + 2) / 9)); if (f < KEY.blow) return { card: [inHand(h, { dx: 0.09, dy: 0.135, rz: 0.04, s: 0.98, bend: { droop: d, wave: 0.004 + 0.010 * ss(KEY.limp - 2, KEY.limp + 4, f), t: T, gy: -1 } })] }; const u = (f - KEY.blow) / FPS; return { card: [{ pos: [0.34 + 1.05 * u, 1.16 + 0.75 * u + 0.10 * S(u * 9), 0.12 + 1.0 * u], yaw: u * 7, rx: u * 5, rz: u * 4, bend: { droop: 1.2 * S(u * 14), wave: 0.02, t: T } }] }; }
    case "chase": { const x = -1.7 + RUN * t; return { card: [{ s: 1.25, pos: [x + 0.74 + 0.10 * S(t * 7), 1.44 + 0.13 * S(t * 9), 0.55], yaw: 0.6 * S(t * 11), rx: 0.7 * S(t * 13), rz: 0.5 * S(t * 8), bend: { droop: 1.3 * S(t * 15), wave: 0.02, t: T } }] }; }
    case "compare": case "another": { const a = hand("manche", "A"), b = hand("manche", "B"), z = id === "another" ? ease.back(cl((f - KEY.twist + 3) / 8)) : 0, dr = 0.35 + 1.5 * z, wv = 0.005 + 0.012 * z; return { rec: [inHand(a, { dx: -0.05, dy: 0.15, rz: 0.08, s: 0.95, bend: { map: 3, droop: dr, wave: wv, t: T } })], card: [inHand(b, { dx: 0.09, dy: 0.13, rz: -0.06, s: 0.92, bend: { droop: dr, wave: wv, t: T } })] }; }
  } return {}; };
