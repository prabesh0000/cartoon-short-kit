// Camera moves. Every one returns { pos, look, fov, roll } for camAt(f). u runs 0..1 over the shot, at = the point on the ground he stands on, a = angle round him in degrees (0 = in front, 90 = from his left hand side, +x).
//   import { shots, orbit, push, crash, whip } from "./camera.js";
//   const film = shots([[0, (u) => push(HERO, u)], [48, (u) => orbit(HERO, u, { from: -30, to: 40 })], [96, (u) => vertigo(HERO, u)]], TOTAL);
//   export const camAt = film.camAt, sameShot = film.sameShot;      // sameShot stops the motion blur at every cut
// The drawn people are flat cards that turn towards the lens. Round them: any angle, if person() gets dir and c. Above them: up to about 35 degrees down, then they look like paper. Straight-down shots are for places and animals.
const PI = Math.PI, S = Math.sin, C = Math.cos, R = PI / 180, L = (a, b, t) => a + (b - a) * t, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), L3 = (a, b, t) => a.map((v, i) => L(v, b[i], t));
export const E = { lin: (u) => u, io: (u) => u * u * (3 - 2 * u), soft: (u) => u * u * u * (u * (6 * u - 15) + 10), in: (u) => u * u * u, out: (u) => 1 - (1 - u) ** 3, snap: (u) => 1 - (1 - u) ** 5, back: (u) => { const c = 1.4; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; } };
/** a camera standing round a point: a angle, d distance, h height, y height it looks at */
export const from = (at, { a = 0, d = 3.7, h = 0.95, y = 0.9, fov = 40, roll = 0, dx = 0 } = {}) => ({ pos: [at[0] + S(a * R) * d + C(a * R) * dx, at[1] + h, at[2] + C(a * R) * d - S(a * R) * dx], look: [at[0] + C(a * R) * dx, at[1] + y, at[2] - S(a * R) * dx], fov, roll: roll * R });
/** walk round him; he must have dir and c in person(), or he turns with you */
export const orbit = (at, u, { from: a0 = -35, to: a1 = 35, d = 3.4, d1 = d, h = 1.0, h1 = h, y = 0.95, y1 = y, fov = 40, ease = "io", roll = 0 } = {}) => { const k = E[ease](cl(u)); return from(at, { a: L(a0, a1, k), d: L(d, d1, k), h: L(h, h1, k), y: L(y, y1, k), fov, roll }); };
/** slow push in (d0 > d1) or pull out (d0 < d1) */
export const push = (at, u, { a = 0, d0 = 4.4, d1 = 2.3, h0 = 0.95, h1 = 1.1, y0 = 0.95, y1 = 1.12, fov = 40, ease = "io" } = {}) => { const k = E[ease](cl(u)); return from(at, { a, d: L(d0, d1, k), h: L(h0, h1, k), y: L(y0, y1, k), fov }); };
/** up over the place or down into it: rooftops, squares, endings */
export const crane = (at, u, { a = 10, a1 = a, d0 = 3.4, d1 = 8, h0 = 0.8, h1 = 5.2, y0 = 1.0, y1 = 0.9, fov = 42, ease = "soft" } = {}) => { const k = E[ease](cl(u)); return from(at, { a: L(a, a1, k), d: L(d0, d1, k), h: L(h0, h1, k), y: L(y0, y1, k), fov }); };
/** he stays the same size while the world stretches behind him: the moment he realises. size = metres of picture width at him */
export const vertigo = (at, u, { a = 0, d0 = 5.2, d1 = 1.35, size = 1.55, h = 1.08, y = 1.08, ease = "io" } = {}) => { const d = L(d0, d1, E[ease](cl(u))); return from(at, { a, d, h, y, fov: 2 * Math.atan(size / 0.5625 / 2 / d) / R }); };
/** jump in on the face in 5 frames, with a tiny overshoot. t = frames since the hit */
export const crash = (at, t, { a = 0, d0 = 4.4, d1 = 1.55, n = 6, y0 = 0.95, y1 = 1.14 } = {}) => { const k = t <= 0 ? 0 : t >= n ? 1 + 0.05 * Math.exp(-(t - n) * 0.35) * S((t - n) * 1.1) : E.in(t / n); return from(at, { a, d: L(d0, d1, k), h: L(0.95, 1.12, k), y: L(y0, y1, k), fov: 40 }); };
/** throw the camera from one framing to another in 8-12 frames; the engine blurs it */
export const whip = (A, B, u) => { const k = E.soft(cl(u)); return { pos: L3(A.pos, B.pos, k), look: L3(A.look, B.look, k), fov: L(A.fov, B.fov, k) + 7 * S(cl(u) * PI), roll: L(A.roll || 0, B.roll || 0, k) + 0.05 * S(cl(u) * PI) }; };
/** ground level, wide lens: heroes, feet, animals */
export const worm = (at, { a = 14, d = 2.3, h = 0.14, y = 0.85, fov = 56, roll = -3 } = {}) => from(at, { a, d, h, y, fov, roll });
/** looking down on him from a wall or a roof (about 30 degrees) */
export const high = (at, { a = 16, d = 4.0, h = 3.1, y = 0.75, fov = 38, roll = 3 } = {}) => from(at, { a, d, h, y, fov, roll });
/** straight down: maps, crowds of pigeons, tables. No people */
export const top = (at, { h = 5, turn = 0, fov = 42 } = {}) => ({ pos: [at[0], at[1] + h, at[2] + 0.02], look: at, fov, roll: turn * R });
/** past somebody's shoulder at somebody else. side -1 = over the left shoulder. Give the near person dir so we see his back */
export const over = (near, far, { side = 1, back = 1.15, h = 1.34, y = 1.05, fov = 38 } = {}) => { const dx = far[0] - near[0], dz = far[2] - near[2], l = Math.hypot(dx, dz) || 1, fx = dx / l, fz = dz / l; return { pos: [near[0] - fx * back - fz * 0.42 * side, near[1] + h, near[2] - fz * back + fx * 0.42 * side], look: [far[0], far[1] + y, far[2]], fov, roll: 0 }; };
/** run beside something that moves: at(u) -> point. lead looks a little ahead of it */
export const track = (at, u, { a = 78, d = 3.0, h = 0.7, y = 0.7, lead = 0.25, fov = 42 } = {}) => { const p = at(u), q = at(u + 0.02), l = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1, c = from(p, { a, d, h, y, fov }); const x = (q[0] - p[0]) / l * lead, z = (q[2] - p[2]) / l * lead; return { ...c, pos: [c.pos[0] + x, c.pos[1], c.pos[2] + z], look: [c.look[0] + x, c.look[1], c.look[2] + z] }; };
/** fly along points (through a window, a pipe, under a cow). look: points of the same kind, or one target */
export const fly = (P, Q, u, { fov = 48, ease = "io", bank = 0.25 } = {}) => { const k = E[ease](cl(u)), cr = (A, t) => { const n = A.length - 1, x = cl(t) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, g = (j) => A[cl(j, 0, n)]; return [0, 1, 2].map((c) => { const [a, b, d, e] = [g(i - 1)[c], g(i)[c], g(i + 1)[c], g(i + 2)[c]]; return 0.5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f ** 3); }); }, p = cr(P, k), p2 = cr(P, Math.min(1, k + 0.03)), p0 = cr(P, Math.max(0, k - 0.03)); const turn = (p2[0] - 2 * p[0] + p0[0]); return { pos: p, look: Array.isArray(Q[0]) ? cr(Q, k) : Q, fov, roll: -turn * bank }; };
/** what he sees: from his eyes in direction dir (degrees), nodding a little */
export const pov = (at, t, { dir = 0, h = 1.12, down = 0.1, fov = 58, sway = 1 } = {}) => { const a = (dir + 1.4 * sway * S(t * 1.7)) * R; return { pos: [at[0], at[1] + h + 0.012 * sway * S(t * 7), at[2]], look: [at[0] + S(a) * 3, at[1] + h - down * 3 + 0.05 * sway * S(t * 2.3), at[2] + C(a) * 3], fov, roll: 0.02 * sway * S(t * 1.3) }; };
/** the camera of a clip that repeats: over the last n frames it glides back to frame 0. First and last shot must be in the same place.  export const camAt = loopCam(film.camAt, TOTAL); */
export const loopCam = (camAt, TOTAL, n = 15) => (f) => { const u = cl((f - (TOTAL - n)) / n); if (!u) return camAt(f); const k = E.soft(u), A = camAt(f), B = camAt(f - TOTAL); return { pos: L3(A.pos, B.pos, k), look: L3(A.look, B.look, k), fov: L(A.fov, B.fov, k), roll: L(A.roll || 0, B.roll || 0, k) }; };
// ---------- on top of any camera ----------
/** a person holding the camera. k 1 = calm, 3 = running */
export const hand = (c, t, k = 1) => { const n = (s, f) => S(t * f + s) * 0.6 + S(t * f * 2.3 + s * 3) * 0.3 + S(t * f * 5.1 + s * 7) * 0.1; return { ...c, pos: [c.pos[0] + 0.016 * k * n(1, 1.9), c.pos[1] + 0.014 * k * n(2, 2.3), c.pos[2] + 0.010 * k * n(3, 1.5)], look: [c.look[0] + 0.022 * k * n(4, 1.7), c.look[1] + 0.020 * k * n(5, 2.1), c.look[2]], roll: (c.roll || 0) + 0.007 * k * n(6, 1.3) }; };
/** a hit: t = frames since the impact */
export const shake = (c, t, k = 1) => { if (t < 0 || t > 16) return c; const e = k * Math.exp(-t * 0.28); return { ...c, pos: [c.pos[0] + 0.05 * e * S(t * 2.4), c.pos[1] + 0.07 * e * C(t * 2.9), c.pos[2]], roll: (c.roll || 0) + 0.035 * e * S(t * 2.1 + 1) }; };
/** tilt for drama, trouble, suspicion */
export const dutch = (c, deg = 9) => ({ ...c, roll: (c.roll || 0) + deg * R });
export const blendCam = (A, B, u) => ({ pos: L3(A.pos, B.pos, u), look: L3(A.look, B.look, u), fov: L(A.fov, B.fov, u), roll: L(A.roll || 0, B.roll || 0, u) });
/** move the sharpness from one distance to another: export const dofAt = (f) => rack(1.2, 4, (f - 40) / 14) */
export const rack = (d0, d1, u, { amt = 22, mx = 24 } = {}) => ({ focus: L(d0, d1, E.io(cl(u))), amt, mx });
/** the cutting list: [[first frame, (u, t) => camera, { join: 8 }], ...]. join = blend over from the shot before in that many frames instead of cutting. u runs 0..1 in the shot, t = frames since its start */
export const shots = (list, total) => { const idx = (f) => { let i = list.length - 1; while (i > 0 && list[i][0] > f) i--; return i; }, one = (i, f) => { const a = list[i][0], b = i + 1 < list.length ? list[i + 1][0] : total; return list[i][1]((f - a) / Math.max(1, b - a), f - a); }; return { at: idx, camAt: (f) => { const i = idx(f), c = one(i, f), j = list[i][2]?.join; return j && i && f - list[i][0] < j ? whip(one(i - 1, list[i][0]), c, (f - list[i][0]) / j) : c; }, sameShot: (a, b) => b >= 0 && (idx(a) === idx(b) || !!list[idx(a)][2]?.join) }; };
