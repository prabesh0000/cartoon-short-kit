// "Where am I going": he keeps walking and the place changes on his footstep. The starting point for a reel that moves around.
// Copy this file's shape: SCENES says WHERE and WHEN, acts() says what he does, camAt() says how we look at it.
import { pose, mix, over, MOODS } from "./manche.js";
import { person, cam, blend, ease, FPS, U } from "./cast.js";
const S = Math.sin, C = Math.cos, PI2 = Math.PI * 2, L = (a, b, t) => a + (b - a) * t, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), fr = (v) => ((v % 1) + 1) % 1;
// ---------- places: one line per place, in frames. set = file in sets/, look = light and weather from looks.js, opts = what that set can switch on ----------
const N = 40; // four footsteps in each place
export const SCENES = [
  { from: 0, to: N - 1, set: "bedroom", look: "room" },
  { from: N, to: 2 * N - 1, set: "road", look: "day" },
  { from: 2 * N, to: 3 * N - 1, set: "office", look: "tube" },
  { from: 3 * N, to: 4 * N - 1, set: "teashop", look: "morning" },
  { from: 4 * N, to: 5 * N - 1, set: "road", look: "rainNight" },
  { from: 5 * N, to: 298, set: "village", look: "golden" },
];
export const TOTAL = 299;
// ---------- acting ----------
export const STEP = 10, CYC = (2 * STEP) / FPS, STR = 112, VEL = STR / 0.6 / CYC, STOP = 5 * N + 26; // STOP = the footstep he halts on
const walk = (t, w) => { const u = fr(t / CYC + 0.02), leg = (v) => { v = fr(v); if (v < 0.6) { const s = v / 0.6; return { x: L(STR / 2, -STR / 2, s), y: 0, r: s < 0.18 ? L(-22, 0, s / 0.18) : s > 0.62 ? L(0, 38, ((s - 0.62) / 0.38) ** 1.3) : 0 }; } const s = (v - 0.6) / 0.4, e = s * s * (3 - 2 * s); return { x: L(-STR / 2, STR / 2, e), y: 30 * S(s * Math.PI) ** 1.1, r: L(38, -22, e) }; }, sw = C(u * PI2 - 0.55), bob = C(u * 2 * PI2 - 1.3), k = w.arms ?? 1;
  return pose({ x: 0, hy: 172 - 6 * bob - (w.duck || 0), yaw: 58 + 9 * sw, lean: 3 + 1.2 * bob + (w.lean || 0), nk: w.nk || 0, hd: { y: (w.look ?? 60) - 5 * sw, p: (w.nod ?? -5) + 3 * S(u * 2 * PI2 - 0.6), r: 3.5 * S(u * PI2 + 0.4) + (w.tilt || 0) }, f: w.f, A: { x: -22 - 58 * sw * k, y: 146 - 12 * Math.abs(sw) - (w.up || 0), b: 1, r: -8 * sw, z: 0 }, B: { x: 12 + 58 * sw * k, y: 146 - 12 * Math.abs(sw) - (w.up || 0), b: 1, r: 8 * sw, z: 0 }, lA: { ...leg(u), t: 0.96, b: -1 }, lB: { ...leg(u + 0.5), t: 1, b: -1 } }); };
// he enters every place with the stroll he left the last one with, notices where he is, and reacts
const stroll = { f: MOODS.stroll }, REACT = [
  { f: { ...MOODS.stroll, lidA: 0.86, lidB: 0.8, ms: 0.1, bA: 0.1, bB: 0.1 }, nod: 7, tilt: 7, arms: 0.55 },          // bedroom: still asleep
  { f: { ...MOODS.wry, gx: 0.9, bB: 0.9, lidA: 0.12, lidB: 0.1 }, look: 74, nod: -8 },                                  // road: checks the traffic
  { f: { ...MOODS.fedup, gx: -0.2 }, look: 20, nod: 4, tilt: -6, arms: 0.45 },                                          // office: looks at us, dead inside
  { f: { ...MOODS.laugh, mo: 0.32, low: 0.45, ms: 1 }, look: 52, nod: -12, tilt: -7 },                                  // tea shop: finally
  { f: { ...MOODS.fedup, lidA: 0.7, lidB: 0.62, bA: -0.8, bB: -0.8, ms: -0.7 }, look: 58, nod: 12, lean: 9, duck: 10, nk: -14, up: 34, arms: 0.4 }, // rain: of course
  { f: { ...MOODS.lookUp }, look: 34, nod: -20 },                                                                       // village: oh
];
const stand = { x: 0, hy: 186, lean: 0, sq: 1, lA: { x: -40, y: 0, t: -0.4, r: 0, b: 1 }, lB: { x: 42, y: 0, t: 0.66, r: 0, b: -1 } };
const END = [
  [STOP, 11, "back", { ...stand, yaw: 34, nk: 6, hd: { y: 40, p: -24, r: -4 }, f: MOODS.lookUp, A: { x: -96, y: 142, b: 1 }, B: { x: 92, y: 140, b: -1 } }],
  [STOP + 32, 6, "back", { ...stand, yaw: 10, hd: { y: 3, p: 4, r: 0 }, f: MOODS.deadpan }],
  [STOP + 46, 7, "back", { ...stand, hy: 190, yaw: 5, nk: -14, hd: { y: 3, p: 5, r: -8 }, f: { ...MOODS.deadpan, bA: 0.7, bB: 0.8, ms: -0.4, mw: 14 }, A: { x: -140, y: 68, b: -1, h: "flat", r: 24, z: 0.4 }, B: { x: 140, y: 68, b: 1, h: "flat", r: -24, z: 0.4 } }],
  [STOP + 62, 7, "back", { ...stand, yaw: 12, nk: 0, hd: { y: 8, p: 2, r: 4 }, f: { ...MOODS.smug, bB: 0.8 }, A: { x: -98, y: 145, b: 1, h: "relax", r: 0, z: 0 }, B: { x: 96, y: 145, b: -1, h: "relax", r: 0, z: 0 } }],
];
const part = (f) => Math.min(SCENES.length - 1, Math.floor(f / N));
const walking = (f) => { const i = part(f), k = f - i * N, a = ease.io(cl((k - 7) / 8)) * (i === SCENES.length - 1 ? 1 : 1 - ease.io(cl((k - 32) / 7))); return walk(f / FPS, mix({ look: 60, nod: -5, tilt: 0, lean: 0, duck: 0, nk: 0, up: 0, arms: 1, ...stroll }, { look: 60, nod: -5, tilt: 0, lean: 0, duck: 0, nk: 0, up: 0, arms: 1, ...REACT[i] }, a)); };
const base = (f) => { if (f < STOP) return walking(f); let i = END.length - 1; while (END[i][0] > f) i--; const from = i ? over(pose({}), END.slice(0, i).reduce((o, e) => over(o, e[3]), {})) : walking(STOP); return mix(from, over(from, END[i][3]), ease[END[i][2]](cl((f - END[i][0]) / END[i][1]))); };
const BL = [31, 64, 141, 214, STOP + 28, STOP + 41, STOP + 59]; const blink = (f) => BL.reduce((v, b) => { const u = (f - b) / 5; return u > 0 && u < 1 ? Math.max(v, S(u * Math.PI) ** 0.6) : v; }, 0);
/** the pose at frame f: eyes lead, hair and coat follow, he never freezes */
const act = (t) => { const f = t * FPS, b = base(f), h = base(f + (part(f + 1.4) === part(f) ? 1.4 : 0)), a = base(f - 1.2), z = base(f - 3), p = { ...b, air: 0, hd: { ...h.hd }, f: { ...h.f }, A: { ...a.A }, B: { ...a.B } }, live = cl((f - STOP - 10) / 8), bl = blink(f); p.hy += live * 1.4 * S(t * 3.1); p.hd.r += live * 0.8 * S(t * 1.7); p.A.y += live * 1.5 * S(t * 3.1 - 0.6); p.B.y += live * 1.5 * S(t * 3.1 - 0.9); p.f.lidA = L(p.f.lidA, 1, bl); p.f.lidB = L(p.f.lidB, 1, bl); const hx = (q) => q.x + S(q.hd.y * 0.01745) * 26 + q.lean * 2; p.hs = [cl(-(hx(b) - hx(z)) * 0.7, -30, 30), cl(b.hy + b.nk - z.hy - z.nk, -24, 24) * 0.9]; return p; };
// ---------- where he is in the set, in metres: every place starts left of the middle and ends right of it ----------
const spot = (f) => { const i = part(f), k = Math.min(f, STOP + 4) - i * N, v = VEL * U / FPS; return -v * (i === SCENES.length - 1 ? 26 : N / 2) + v * (f > STOP ? k - (f - STOP > 4 ? 4 : f - STOP) * 0.5 : k); };
export const cardsAt = (f, c, look) => [person("manche", act, f / FPS, { at: [spot(f), 0, 0], look })];
// ---------- camera: walks with him, a little behind, then moves in for the look ----------
export const camAt = (f) => { const t = f / FPS, i = part(f), k = (f - i * N) / N, x = spot(f), last = i === SCENES.length - 1, a = cam("wide", [x * 0.86, 0, 0], { d: last ? -0.15 : -0.25 - 0.30 * k, t }); if (!last) return a; const b = cam("mid", [x, 0, 0], { x: 0.02, d: -0.05, t }), u = ease.back(cl((f - STOP - 32) / 7)), w = ease.io(cl((f - STOP) / 30)); return blend({ ...a, pos: [a.pos[0], a.pos[1] - 0.22 * w * (1 - u), a.pos[2] - 0.35 * w], look: [a.look[0], a.look[1] + 0.12 * w * (1 - u), a.look[2]] }, b, u); };
