import { MOODS, pose, FACE } from "/manche.js"; import { moves, GEST } from "/manche_moves.js";
export const W = 3360, BG = "#efe4cf"; const names = Object.keys(GEST), C = []; export const H = 100 + Math.ceil(names.length / 2) * 560;
const full = (h) => ({ s: 1, k: 1, ex: 0, ey: 0, ...h });
names.forEach((n, i) => { const [w, h] = GEST[n], y = 560 + Math.floor(i / 2) * 560, x0 = (i % 2) * 1680; [["B in", { B: w.B }], ["B hit", { B: h.B }], ["A in", { A: w.A }], ["A hit", { A: h.A }], ["both", { A: h.A, B: h.B }]].forEach(([l, q], j) => { const b = moves.idle(0.4), p = { ...b, f: { ...FACE, ...MOODS.wry } }; for (const k in q) p[k] = full(q[k]); C.push({ x: x0 + 190 + j * 325, y, k: 0.92, pose: p, label: n + " " + l }); }); });
export const CELLS = C;
