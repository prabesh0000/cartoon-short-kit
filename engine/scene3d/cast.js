// Puts a drawn person into a 3D set: card size, shutter blur, light of the current look. Plus three camera helpers.
import { draw } from "./manche.js";
export const FPS = 30, U = 0.00225; // metres per drawing unit: he is about 1.46 m tall
const DES = [620, 900], SOLE = 756, shut = 0.55 / FPS;
/** how far he travels while the shutter is open; above 9 the frame is averaged from several poses */
const speed = (a, b) => { const h = (p) => [p.x + Math.sin(p.lean * 0.01745) * 290, -(p.air || 0) - p.hy - 270 * p.sq], A = h(a), B = h(b); return Math.max(Math.hypot(A[0] - B[0], A[1] - B[1]), Math.abs(a.hd.y - b.hd.y) * 1.5, Math.hypot(a.A.x - b.A.x, a.A.y - b.A.y) * 0.8, Math.hypot(a.B.x - b.B.x, a.B.y - b.B.y) * 0.8, Math.hypot(a.lA.x - b.lA.x, a.lA.y - b.lA.y) * 0.6); };
const tmp = {}, layer = (k, w, h) => { const c = (tmp[k] ||= document.createElement("canvas")); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const q = c.getContext("2d"); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = "source-over"; q.globalAlpha = 1; q.clearRect(0, 0, w, h); return c; };
/** person(id, act, t, { at: [x, floor y, z], look, res, blur, size, extra(g) }) -> one card for cardsAt(). act(t) returns a pose; its x and air move him in the set.
 *  extra(g) draws a held prop on top, in drawing units with the ground at (310, 756). */
export const person = (id, act, t, { at = [0, 0, 0], look, res = 1.25, blur = true, size = 1, extra, ...o } = {}) => {
  const p = act(t), v = blur ? speed(p, act(t + shut)) : 0, n = v < 9 ? 1 : Math.min(20, 3 + Math.round(v / 7)), u = U * size;
  return { id, design: DES, sole: SOLE, h: DES[1] * u, pos: [at[0] + p.x * u, at[1] + Math.max(0, p.air || 0) * u, at[2]], floor: at[1], res, shadow: true, soft: n > 1, key: id + t + (look?.expo ?? ""), protect: [170, 60, 280, 330], ...o,
    draw: (g, r) => { const w = Math.round(DES[0] * r), h = Math.round(DES[1] * r), light = look?.card.ink; g.setTransform(1, 0, 0, 1, 0, 0); const one = (q, pp) => draw(q, { ...pp, x: 0 }, 310 * r + (pp.x - p.x) * r, SOLE * r - ((pp.air || 0) - (p.air || 0)) * r, r, { light }); if (n === 1) one(g, p); else { const S = layer("sum", w, h), sq = S.getContext("2d"); for (let j = 0; j < n; j++) { const c = layer("one", w, h); one(c.getContext("2d"), act(t + shut * j / (n - 1))); sq.globalCompositeOperation = "lighter"; sq.globalAlpha = 1 / n; sq.drawImage(c, 0, 0); } g.drawImage(S, 0, 0); } if (extra) { g.setTransform(r, 0, 0, r, 0, 0); extra(g, p); } } }; };
/** framings around a standing person at [x, y, z]: wide = head to toe with room, mid = waist up, close = face, low = hero angle */
export const FRAMES = { wide: { d: 4.75, y: 0.85, ly: 0.98, fov: 40 }, full: { d: 3.7, y: 0.9, ly: 0.86, fov: 40 }, mid: { d: 2.7, y: 1.05, ly: 1.02, fov: 40 }, close: { d: 1.75, y: 1.12, ly: 1.10, fov: 38 }, low: { d: 3.6, y: 0.22, ly: 1.02, fov: 44 }, high: { d: 4.2, y: 2.5, ly: 0.7, fov: 42 } };
export const cam = (name, at = [0, 0, 0], { x = 0, dx = 0, d = 0, y = 0, roll = 0, t = 0 } = {}) => { const c = FRAMES[name]; return { pos: [at[0] + x + dx + 0.010 * Math.sin(t * 2.1), at[1] + c.y + y + 0.008 * Math.sin(t * 2.8 + 1), at[2] + c.d + d], look: [at[0] + x, at[1] + c.ly + y * 0.4, at[2]], fov: c.fov, roll: roll + 0.006 * Math.sin(t * 1.5) }; };
/** blend two cameras; u 0..1 */
export const blend = (a, b, u) => { const m = (p, q) => p + (q - p) * u; return { pos: a.pos.map((v, i) => m(v, b.pos[i])), look: a.look.map((v, i) => m(v, b.look[i])), fov: m(a.fov, b.fov), roll: m(a.roll || 0, b.roll || 0) }; };
export const ease = { io: (u) => u * u * (3 - 2 * u), out: (u) => 1 - (1 - u) ** 3, back: (u) => { const c = 1.6; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; } };
