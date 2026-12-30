// Three ways to start the same reel, to find out which one makes people stay (HASH="?hook=a", b or c). Same voice, same length, same reel from frame 124 on.
//   a  the stamp slams on his card in the first half second
//   b  a stamp as big as a house comes down behind him while he runs from it
//   c  we are the card: the stamp comes down on the lens, and he looks at us through the print
// All three share the joke on the word एक्सपायर (KEY.stamp): the stamp comes back, lands on his head, and the card stays stuck there.
import { pose, over, MOODS } from "./manche.js";
import { cut, keys, follow, say, speak, moves } from "./manche_moves.js";
import { FPS, ease, blend, onHead } from "./cast.js";
export const HOOK = new URLSearchParams(location.search).get("hook") || "a";
const S = Math.sin, C = Math.cos, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), L = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); }, V = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
/** hit: the frame of the first big moment · rant: from here on all three are the same */
export const HIT = { a: 12, b: 13, c: 8 }[HOOK], RANT = 34;
export const openings = ({ MOUTH, KEY, STAND, REACH, reach, down, HERO, SK, snail, cardOnSnail }) => {
  const K = (l, o) => follow(keys(l), o), sec = (f) => f / FPS;
  // ---------- acting ----------
  const JUMP = { ...STAND, yaw: -14, lean: 6, hy: 196, sq: 1.10, air: 46, nk: 34, hd: { y: -20, p: -6, r: 6 }, f: { ...MOODS.eyePop, gx: -0.4 }, A: { x: -146, y: -14, b: -1, h: "open", s: 1, z: 0.4 }, B: { x: 146, y: -18, b: 1, h: "open", s: 1, z: 0.4 }, lA: { x: -62, y: 20, t: -0.5, r: 0, b: 1 }, lB: { x: 60, y: 26, t: 0.6, r: 0, b: -1 } };
  const jump = (from) => K([[0, 0.01, "lin", from], [0.02, 0.09, "out", JUMP], [0.17, 0.12, "in", { air: 0, hy: 184, sq: 0.96, lA: { x: -46, y: 0 }, lB: { x: 44, y: 0 } }], [0.32, 0.12, "io", { sq: 1.02, hy: 186 }]], { seed: 2, blink: false });
  // he complains and does not see it coming: we do
  const rant = speak(K([[0, 0.01, "lin", { ...STAND, yaw: 10, lean: 3, nk: 2, hd: { y: 6, p: 2, r: -4 }, f: { ...MOODS.sus, lidA: 0.22, lidB: 0.22, bA: -0.2, bB: 0.7, gx: 0 }, ...down }], [sec(63 - RANT), 0.10, "io", { hd: { y: 2, p: -6, r: 3 }, f: { gy: -0.85, lidA: 0, lidB: 0, bA: 1.2, bB: 1.2 } }], [sec(69 - RANT), 0.10, "out", { nk: -16, sq: 0.95, hd: { y: 0, p: -14, r: 0 }, f: { ...MOODS.shock, gy: -0.95, gx: 0 } }]], { seed: 2, blink: false }), MOUTH, sec(RANT), { hands: "B", gestures: ["offer", "chop"], len: sec(60 - RANT), seed: 3 });
  // the stamp on his head: flat like a pancake, springs back, looks up at the thing on his forehead, gives up
  const squash = (t) => { const d = t * FPS; return d < 1.2 ? L(0.95, 0.50, d / 1.2) : d < 5 ? 0.50 + 0.012 * S(d * 2) : 1 - 0.50 * Math.exp(-(d - 5) * 0.30) * C((d - 5) * 0.82); };
  const base = K([[0, 0.01, "lin", { ...STAND, yaw: 4, nk: -20, hd: { y: 0, p: 8, r: 0 }, f: { ...MOODS.wry, lidA: 1, lidB: 1, low: 1, aA: 0.9, aB: 0.9, bA: -0.7, bB: -0.7, grit: 1, mk: 0, mw: 22 }, A: { x: -150, y: 60, b: -1, h: "open", z: 0.4, r: 0 }, B: { x: 150, y: 60, b: 1, h: "open", z: 0.4, r: 0 } }], [0.17, 0.10, "back", { nk: 14, hd: { y: 0, p: -4, r: 0 }, f: { ...MOODS.shock, gx: 0, gy: -0.95, grit: 0, es: 1.15, pu: 0.8, mo: 0.35, mr: 0.5 }, A: { x: -126, y: 88 }, B: { x: 126, y: 88 } }], [0.62, 0.14, "io", { nk: -6, hd: { y: 5, p: 7, r: -6 }, f: { ...MOODS.fedup, lidA: 0.5, lidB: 0.5, gx: 0, gy: 0.05, sweat: 0.5, mo: 0, mr: 0 }, ...down }]], { seed: 6, blink: false });
  const bonk = (t) => { const q = squash(t), p = base(t); return say(over(p, { sq: q, hy: 186 * L(0.55, 1, cl((q - 0.5) / 0.5)) + (q > 1 ? 20 * (q - 1) : 0), lA: { x: -42 - 30 * cl((1 - q) * 2), y: 0, t: -0.5 }, lB: { x: 40 + 30 * cl((1 - q) * 2), y: 0, t: 0.62 } }), MOUTH, sec(KEY.stamp) + t, { power: 0.8 * ss(0.10, 0.30, t), nod: 0.4 }); };
  // b: runs at us, looking back up at it
  const flee = (t) => { const p = moves.panicRun(t + 0.1); return over(p, { hd: { y: 20 + 10 * S(t * 9), p: -10 }, f: { gx: -0.2, gy: -0.7, tear: 0 } }); };
  // c: leans over us, both hands stretched towards the lens
  const LEAN = { ...STAND, yaw: -8, lean: -7, hy: 176, nk: 10, hd: { y: -10, p: 14, r: -5 }, f: { ...MOODS.panic, gx: -0.25, gy: 0.7, es: 1.2, sweat: 1, bA: 1.3, bB: 1.4 }, A: { x: -152, y: 34, b: -1, h: "open", s: 1.35, z: 1, r: 0 }, B: { x: 146, y: 22, b: 1, h: "open", s: 1.30, z: 1, r: 0 } };
  const lean = (t) => { const w = S(t * 15); return over(follow(() => pose(LEAN), { live: 0, blink: false })(t), { x: 2 * w, A: { x: -152 - 8 * S(t * 13), y: 34 + 5 * w }, B: { x: 146 + 8 * S(t * 12), y: 22 - 5 * w } }); };
  const first = { a: reach, b: flee, c: lean }[HOOK], P0 = { a: REACH, b: { ...STAND, yaw: 20, lean: 10, f: MOODS.panic }, c: LEAN }[HOOK];
  const act = cut([[0, (t) => say(first(t), MOUTH, t, { power: 0.9 })], [sec(HIT) + 0.02, (t) => say(jump(P0)(t), MOUTH, sec(HIT) + 0.02 + t, { power: 0.6 })], [sec(RANT), rant], [sec(KEY.stamp), bonk]], 0.06);
  // ---------- where he is ----------
  const place = (f) => { if (HOOK !== "b") return HERO; const u = ease.io(cl(f / 30)); return [L(0.05, HERO[0], ss(8, 30, f)), 0, L(-1.05, HERO[2], cl(f / 15) * 0.72 + 0.28 * ss(10, 30, f))]; };
  // ---------- the stamp ----------
  const headY = 1.50, away = (u) => ease.io(cl(u));
  const stamp = (f) => {
    if (f >= 52) { // the second blow, on his head: hangs, winds up, falls
      const k = f - KEY.stamp, up = k < -12 ? L(1.9, 0.60, ease.out((k + 23) / 11)) + 0.02 * S(f * 0.5) : k < -6 ? L(0.60, 0.74, ease.io((k + 12) / 6)) : k < 0 ? L(0.74, 0, ((k + 6) / 6) ** 2) : k < 5 ? 0 : L(0, 1.7, ((k - 5) / 13) ** 1.5); if (k > 20) return;
      const q = act(f / FPS), top = onHead(q, { at: place(f), c: [HERO[0], 1, 4], up: 118 }).pos[1]; return { pos: [HERO[0] + 0.02 + 0.10 * Math.min(1, up), (k < 0 ? headY + 0.02 - (k > -2 ? 0.05 : 0) : top) + up, HERO[2] + 0.10], rx: 0.30 * cl(up / 0.4), rz: -0.10 * cl(up / 0.4) + 0.05 * S(f * 0.3) * cl(up / 0.4), s: 1.55 }; }
    if (HOOK === "a") { const c = cardOnSnail(f), up = f < 4 ? L(0.60, 0.76, ease.io(f / 4)) : f < HIT ? L(0.76, 0, ((f - 4) / (HIT - 4)) ** 2.1) : f < HIT + 4 ? 0 : L(0, 0.52, ease.out(cl((f - HIT - 4) / 9))) + L(0, 1.9, cl((f - HIT - 13) / 10) ** 2); if (f > HIT + 24) return; const a = 0.62; return { pos: [c.pos[0] + 0.02 - 0.10 * up + (f > HIT + 4 ? 0.08 * ease.io(cl((f - HIT - 4) / 9)) : 0), c.pos[1] + 0.02 + up * C(a) * 0.9, c.pos[2] + 0.03 + up * S(a) * 0.75], rx: f < HIT + 4 ? L(Math.PI / 2 - 0.42, 0.42, cl(up / 0.55)) : L(Math.PI / 2 - 0.42, -0.95, ease.io(cl((f - HIT - 3) / 8))), rz: L(0, 0.16, cl(up / 0.3)), s: 1.45 }; }
    if (HOOK === "b") { const up = f < 3 ? L(1.05, 1.18, f / 3) : f < HIT ? L(1.18, 0, ((f - 3) / (HIT - 3)) ** 2.0) : f < HIT + 5 ? 0 : L(0, 5.5, away((f - HIT - 5) / 20)); if (f > HIT + 25) return; return { pos: [-0.10, up, -2.35], rx: 0.16 * cl(up / 0.8), rz: 0.06 * cl(up / 0.8), s: 5.4 }; }
    if (HOOK === "c") { const u = f < HIT ? L(0.80, 0.02, (f / HIT) ** 1.6) : f < HIT + 3 ? 0.02 : L(0.02, 2.6, away((f - HIT - 3) / 12)); if (f > HIT + 15) return; return { lens: u, s: 1.5 }; } };
  // ---------- the card ----------
  const paper = (f, c) => { const T = f / FPS; if (f >= KEY.stamp) { const h = onHead(act(T), { at: place(f), c, up: 84, front: 0.05 }), k = f - KEY.stamp; return k < 2 ? null : { pos: h.pos, yaw: h.yaw, rz: -h.r - 0.09 + 0.10 * Math.exp(-(k - 5) * 0.2) * S(k * 0.9) * (k > 5 ? 1 : 0), rx: -0.10, s: 0.86, bend: { map: 1, wave: k > 5 ? 0.02 * Math.exp(-(k - 5) * 0.12) : 0, t: T } }; }
    if (HOOK === "a") { const s = stamp(f), q = cardOnSnail(f); if (f < HIT + 4) return { ...q, bend: { map: f >= HIT ? 1 : 0, wave: f >= HIT ? 0.02 : 0, t: T } }; return s ? { pos: [s.pos[0], s.pos[1] - 0.052 * s.s * C(s.rx), s.pos[2] - 0.052 * s.s * S(s.rx)], rx: s.rx + Math.PI / 2, yaw: 0, rz: s.rz, s: q.s * 1.25, glow: 0.32, bend: { map: 1 } } : null; } /* it sticks to the wet stamp and goes up with it */
    return null; };
  // ---------- camera ----------
  const kick = (f, at, k) => { const d = f - at; return d >= 0 && d < 16 ? k * Math.exp(-d * 0.30) * S(d * 2.0 + 0.6) : 0; };
  const MID = V([0.30, 1.08, 3.15], [0.44, 1.10, 0.25], 40), HIGH = V([0.32, 1.14, 3.35], [0.44, 1.28, 0.25], 40), END = V([0.42, 1.16, 2.45], [0.48, 1.12, 0.25], 39);
  const START = { a: V([0.02, 0.98, 4.35], [0.06, 1.10, 0.6], 40), b: V([0.10, 0.34, 3.30], [0.02, 1.42, -1.2], 50), c: V([-0.02, 0.42, 1.42], [0.36, 1.22, 0.25], 62) }[HOOK];
  const cam = (f) => { const a0 = HOOK === "a" ? blend(START, V([0.06, 1.00, 3.95], [0.12, 1.04, 0.6], 40), ease.io(cl(f / HIT))) : START; let c = blend(a0, MID, ease.io(cl((f - (HOOK === "c" ? 14 : HIT + 6)) / 16))); c = blend(c, HIGH, ease.io(cl((f - 50) / 10))); c = blend(c, END, ease.io(cl((f - 80) / 26))); const k = kick(f, HIT, HOOK === "b" ? 0.16 : 0.07) + kick(f, KEY.stamp, 0.08); return { ...c, pos: [c.pos[0] + k * 0.5, c.pos[1] + k, c.pos[2]], look: [c.look[0] + k * 0.3, c.look[1] + k * 0.8, c.look[2]], roll: (c.roll || 0) + k * 0.25 }; };
  /** c: the print on the glass, 0..1 strength and how far it has run down */
  const glass = (f) => (HOOK === "c" && f >= HIT + 6 && f < 46 ? { a: 1 - ss(38, 46, f), y: 0.9 * ease.io(cl((f - 24) / 20)) ** 1.6 } : undefined);
  /** b: the print on the road */
  const road = (f) => (HOOK === "b" && f >= HIT ? { pos: [-0.10, 0.012, -2.35] } : undefined);
  return { act, place, stamp, paper, cam, glass, road, snail: (f) => HOOK === "a" };
};
