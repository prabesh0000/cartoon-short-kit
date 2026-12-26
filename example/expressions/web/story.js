// "One bad day": crazy faces and body moves in fitting places. Shows how a reel uses manche_moves.js: pick a move, pick a face, pick a place.
import { MOODS, mix } from "./manche.js";
import { moves, cut, WALK } from "./manche_moves.js";
import { person, cam, blend, ease, FPS, U } from "./cast.js";
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), S = Math.sin;
// ---------- one row per beat: frames, place, light, move ----------
const FACES = [["money", moves.money, 0x3f9a5a], ["evil", moves.roast, 0x7a3a8a], ["beg", moves.love, 0xf0a0a8], ["scared", moves.scared, 0x4a78b8], ["sick", moves.sick, 0xb8c05a], ["awe", moves.idle, 0xf0b03a], ["sus", moves.think, 0x8a9a9a], ["scream", moves.idle, 0xd8502a], ["tongue", moves.dance, 0x3fa8a0], ["dizzy", moves.idle, 0x9a78c8]], FN = 10, F0 = 418;
export const BEATS = [
  { from: 0, set: "bedroom", look: "lamp", back: -0.6, act: (t) => moves.doze(t + 0.85) },
  { from: 62, set: "road", look: "day", act: cut([[0, moves.walk, { f: MOODS.smug }], [0.55, moves.slip]], 0.1), back: 0.45, x: (t) => 0.58 + (Math.min(t, 0.6) - 0.6) * WALK.vel * U },
  { from: 122, set: "office", look: "tube", back: -1.25, act: moves.rage },
  { from: 172, set: "teashop", look: "morning", back: -1.0, act: moves.laugh },
  { from: 218, set: "teashop", look: "morning", act: moves.take, close: 1 },
  { from: 264, set: "road", look: "rainNight", back: -1.15, act: moves.cry },
  { from: 314, set: "lane", look: "golden", act: (t) => moves.dance(t, { bpm: 120 }), back: -0.5, at: [0, 0, 3.6] },
  { from: 374, set: "village", look: "golden", back: -0.7, act: moves.love },
  ...FACES.map(([n, m, c], i) => ({ from: F0 + i * FN, set: "_blank", look: "room", opts: { color: c, floor: c }, face: i, act: (t) => { const p = m(t + 0.35), k = cl(t * FPS / 4), pop = S(cl(t * FPS / 6) * Math.PI); return { ...p, yaw: 8, air: 0, sq: 1 + 0.07 * pop, nk: p.nk + 9 * pop, hd: { ...p.hd, y: 8 + p.hd.y * 0.3 }, f: { ...(k < 1 && i ? mix(MOODS[FACES[i - 1][0]], MOODS[n], ease.back(k)) : MOODS[n]), hq: MOODS[n].hq + 0.10 * pop } }; } })),
  { from: F0 + FACES.length * FN, set: "_blank", look: "room", opts: { color: 0x9a78c8, floor: 0x9a78c8 }, act: moves.faint, back: 0.45, x: () => -0.50 },
];
export const TOTAL = 594;
BEATS.forEach((b, i) => { b.to = (BEATS[i + 1]?.from ?? TOTAL) - 1; });
export const SCENES = BEATS.map(({ from, to, set, look, opts }) => ({ from, to, set, look, opts }));
const beat = (f) => BEATS.find((b) => f >= b.from && f <= b.to) || BEATS[f < 0 ? 0 : BEATS.length - 1];
const spot = (b, t) => { const a = b.at || [0, 0, 0]; return [a[0] + (b.x ? b.x(t) : 0), a[1], a[2]]; };
export const cardsAt = (f, c, look) => { const b = beat(f), t = (f - b.from) / FPS; return [person("manche", b.act, t, { at: spot(b, t), look, res: b.face !== undefined ? 2.4 : b.close ? 2.0 : 1.5 })]; };
// ---------- camera: wide for the body, close for the face, a kick on the hits ----------
export const camAt = (f) => { const b = beat(f), t = (f - b.from) / FPS, n = (b.to - b.from + 1) / FPS, a = b.at || [0, 0, 0], kick = (t0, k) => { const d = t - t0; return d > 0 && d < 0.5 ? k * Math.exp(-d * 11) : 0; };
  let c; if (b.face !== undefined) c = cam("close", a, { d: 0.50 - 0.12 * ease.out(cl(t / 0.2)), y: 0.02, t });
  else if (b.close) c = blend(cam("full", a, { t }), cam("mid", a, { d: -0.05, y: 0.10, t }), ease.back(cl((t - 0.10) / 0.16)));
  else c = cam("wide", a, { d: (b.back || 0) - 0.10 - 0.30 * t / n, t });
  const s = b.act === moves.rage ? Math.max(0, 1 - ((t / 0.31) % 1) * 4) * 0.02 : b.set === "road" && b.look === "day" ? kick(1.22, 0.05) : b.act === moves.faint ? kick(1.42, 0.05) : b.close ? kick(0.16, 0.03) : 0; c.pos = [c.pos[0] + s * S(f * 9.1), c.pos[1] + s * S(f * 7.3 + 1), c.pos[2]]; return c; };
