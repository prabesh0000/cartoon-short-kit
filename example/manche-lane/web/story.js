// "Three pots": the 8.1 s movement test, staged in the 3D lane. Camera, focus and the character card; the acting is in move.js.
import { draw, LIGHT } from "./manche.js";
import { at2, DUR, FPS, OFF, IMP } from "./move.js";
import { buildProps, U, STAGE } from "./props.js";
export { buildProps };
export const TOTAL = Math.round((DUR - OFF) * FPS), T = (f) => f / FPS + OFF;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), L = (a, b, t) => a + (b - a) * t, ss = (a, b, t) => { const u = cl((t - a) / (b - a)); return u * u * (3 - 2 * u); }, bk = (a, d, t) => { const u = cl((t - a) / d) - 1; return 1 + 2.6 * u ** 3 + 1.6 * u * u; };
// ---------- light and lens (read by main.js) ----------
export const SUN = { dir: [0.075, 0.285, -0.95], col: 0xffbd80, i: 5.2, envRot: 0 };
export const expoAt = () => 0.98, sameShot = (a, b) => b >= 0, reflOn = () => true, shadowBox = () => ({ at: [0, 0, 2], r: 9 });
export const camAt = (f) => { const t = T(f), a = ss(0.2, 2.2, t), p = bk(4.22, 0.2, t) * (1 - ss(5.5, 5.8, t)), w = ss(7.7, 8.15, t);
  let sx = 0, sy = 0; for (const i of IMP) { const d = t - i; if (d > 0 && d < 0.5) { const e = Math.exp(-d * 11); sx += Math.sin(d * 88) * 0.018 * e; sy += Math.cos(d * 75) * 0.03 * e; } }
  const x = L(L(-0.22, -0.14, a), -0.30, p) + 0.22 * w - 0.10 * ss(5.5, 5.8, t) * (1 - w), y = L(0.80, 1.02, p), d = L(L(5.0, 4.75, a), 2.72 - 0.10 * ss(4.4, 5.5, t), p);
  return { pos: [x * 0.6 + sx + 0.01 * Math.sin(f * 0.07), y + sy + 0.008 * Math.sin(f * 0.093 + 1), STAGE + d], look: [x + sx * 0.6, L(0.98, 1.00, p) + sy * 0.6, STAGE], fov: 40, roll: 0.010 * Math.sin(f * 0.05) }; };
export const dofAt = (f) => ({ focus: camAt(f).pos[2] - STAGE, amt: 13, mx: 17 });
export const sharpAt = (f) => [camAt(f).pos[2] - STAGE, 0.3];
export const splashAt = (f) => { const at = (t0, x) => ({ at: [x * U, STAGE + 0.12], t: T(f) >= t0 ? (T(f) - t0) * FPS : -1 }); return [at(2.71, -150), at(7.86, -60)]; };
// ---------- the character card: 620 x 900 drawing units, sole at 756, about 1.46 m tall ----------
const DES = [620, 900], SOLE = 756, shut = 0.55 / FPS;
/** real shutter blur: average several poses inside one frame when he moves fast */
const speed = (a, b) => { const h = (p) => [p.x + Math.sin(p.lean * 0.01745) * 290, -(p.air || 0) - p.hy - 270 * p.sq], A = h(a), B = h(b); return Math.max(Math.hypot(A[0] - B[0], A[1] - B[1]), Math.abs(a.hd.y - b.hd.y) * 1.5, Math.hypot(a.A.x - b.A.x, a.A.y - b.A.y) * 0.8, Math.hypot(a.B.x - b.B.x, a.B.y - b.B.y) * 0.8, Math.hypot(a.lA.x - b.lA.x, a.lA.y - b.lA.y) * 0.6); };
const tmp = {}, layer = (k, w, h) => { const c = (tmp[k] ||= document.createElement("canvas")); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const q = c.getContext("2d"); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = "source-over"; q.globalAlpha = 1; q.clearRect(0, 0, w, h); return c; };
export const cardsAt = (f) => { const t = T(f), p = at2(t), v = speed(p, at2(t + shut)), n = v < 9 ? 1 : Math.min(20, 3 + Math.round(v / 7)); if (t > 8.4) return [];
  return [{ id: "manche", design: DES, sole: SOLE, h: DES[1] * U, pos: [p.x * U, Math.max(0, p.air || 0) * U, STAGE], res: t > 4.1 && t < 5.9 ? 1.7 : 1.25, shadow: true, soft: n > 1, tint: 0xfff4e8, key: "m" + f, protect: [170, 60, 280, 330],
    draw: (g, r) => { const w = Math.round(DES[0] * r), h = Math.round(DES[1] * r); g.setTransform(1, 0, 0, 1, 0, 0); const one = (q, pp) => draw(q, { ...pp, x: 0 }, 310 * r + (pp.x - p.x) * r, SOLE * r - ((pp.air || 0) - (p.air || 0)) * r, r, { light: LIGHT }); if (n === 1) return one(g, p); const S = layer("sum", w, h), sq = S.getContext("2d"); for (let j = 0; j < n; j++) { const o = layer("one", w, h); one(o.getContext("2d"), at2(t + shut * j / (n - 1))); sq.globalCompositeOperation = "lighter"; sq.globalAlpha = 1 / n; sq.drawImage(o, 0, 0); } g.drawImage(S, 0, 0); } }]; };
