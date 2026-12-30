// Shared acting helpers. In shots.js: import { soft } from "./acting.js"; then act: soft((t) => pose).
const FPS = 30;
/** Soft acting: every pose is the weighted mean of the 11 frames around it, so nothing starts, stops or flips in one frame. The head leads by a frame, the hands trail by a frame.
 *  Feet, hips and the mouth stay exact: no foot sliding, no late lips. */
const G = (s, d) => { const w = []; for (let k = -5; k <= 5; k++) w.push([k + d, Math.exp(-k * k / (2 * s * s))]); const t = w.reduce((a, q) => a + q[1], 0); return w.map(([k, v]) => [k / FPS, v / t]); }, HEAD = G(2.0, 0.8), BODY = G(1.9, 0), HAND = G(1.7, -1.0), avg = (Q, g) => Q.reduce((a, [p, w]) => a + w * g(p), 0);
export const soft = (act) => (t) => { const p = act(t), at = (W) => W.map(([d, w]) => [act(Math.max(0, t + d)), w]), h = at(HEAD), b = at(BODY), n = at(HAND), arm = (k) => ({ ...p[k], ...Object.fromEntries(["x", "y", "b", "r", "z", "s"].filter((q) => typeof p[k][q] === "number").map((q) => [q, avg(n, (o) => o[k][q] ?? p[k][q])])) });
  return { ...p, nk: avg(b, (o) => o.nk || 0), lean: avg(b, (o) => o.lean || 0), yaw: avg(b, (o) => o.yaw), hd: { ...p.hd, y: avg(h, (o) => o.hd.y), p: avg(h, (o) => o.hd.p), r: avg(h, (o) => o.hd.r) }, A: arm("A"), B: arm("B"), f: { ...p.f, bA: avg(b, (o) => o.f.bA), bB: avg(b, (o) => o.f.bB), ms: avg(b, (o) => o.f.ms) } }; };
