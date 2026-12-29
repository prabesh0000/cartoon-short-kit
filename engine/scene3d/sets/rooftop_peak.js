// Flat roof in the city: water tank, washing line, plants, brick parapet with rods, the next roof 5 m away, houses below, one snow peak far behind.
// He stands at the origin; the next roof is at y 0, z -6.6 (put a neighbour at [0.35, 0, -6.3]). In look "smog" the peak and the city are gone.
import { peak } from "../peak.js";
export default { look: "morning", stage: [0, 0, 0], shadow: 9, tune: { morning: { sun: { dir: [0.55, 0.52, 0.66], i: 4.6 }, fog: [0xbfd8ee, 0.0050], sky: { hor: [0.72, 0.86, 0.96], mid: [0.30, 0.58, 0.95], top: [0.10, 0.32, 0.78], amount: 0.45, cover: 0.60, glowK: 0.10 } }, smog: { sun: { dir: [0.62, 0.50, 0.46] }, fog: [0xa89a86, 0.040] } }, build: (T) => {
  const { M, put, bx, cyl, ball, rbox, rnd, paint, tone, hue, look, TEX, THREE } = T, smog = look.smog, br = paint("brick", 0xd98a66), cap = paint("plaster", 0xe9dcc4);
  T.floor(new THREE.MeshStandardMaterial({ ...TEX.concrete, roughness: 1, color: 0xead9c0 }), { w: 7, d: 7.4, x: 0, z: 1.0, uv: 2.6 });
  // parapet with starter rods, as every roof waiting for its next floor
  put(bx(7, 0.62, 0.14), br, 0, 0.31, -2.6); put(bx(7.1, 0.06, 0.22), cap, 0, 0.65, -2.6); for (const x of [-3.4, 3.4]) { put(bx(0.14, 0.62, 7.2), br, x, 0.31, 1.0); } for (const x of [-1.9, 1.9]) { put(bx(0.26, 1.0, 0.26), M.concrete, x, 0.5, -2.6); for (let i = 0; i < 4; i++) put(cyl(0.010, 0.75, 6), paint("tin", 0x9a5a3a), x + (i % 2 ? 0.08 : -0.08), 1.32, -2.6 + (i > 1 ? 0.08 : -0.08), 0, 0.05 * (rnd(i) - 0.5), 0.12 * (rnd(i + 4) - 0.5)); }
  // black water tank on a brick stand, solar pipe
  put(bx(1.05, 0.5, 1.05), br, -1.75, 0.25, -1.35); { const m = tone(0x22252a, { roughness: 0.42 }); put(cyl(0.46, 0.95, 40), m, -1.75, 0.98, -1.35); for (let i = 0; i < 4; i++) put(new THREE.TorusGeometry(0.465, 0.022, 8, 44), m, -1.75, 0.62 + i * 0.24, -1.35, 0, Math.PI / 2); put(ball(0.46, 40, 14).scale(1, 0.36, 1), m, -1.75, 1.45, -1.35); put(cyl(0.15, 0.08, 24), m, -1.75, 1.62, -1.35); } put(cyl(0.02, 1.6, 8), M.steel, -1.22, 0.8, -1.2);
  // washing line, close on the right
  put(cyl(0.022, 2.0, 8), M.steel, 2.6, 1.0, -0.4); put(cyl(0.022, 2.0, 8), M.steel, 0.95, 1.0, -2.45); T.wire([2.6, 1.95, -0.4], [0.95, 1.95, -2.45], 0.10, 0.006); [[0x2f6fb4, 0.44], [0xe9e2d2, 0.52], [0xc8372d, 0.40], [0xe9a227, 0.48]].forEach(([c, h], i) => { const u = 0.17 + i * 0.22; T.curtain(2.6 - 1.65 * u, 1.86 - h / 2 - 0.05, -0.4 - 2.05 * u, 0.38, h, c, 0.90); });
  for (const [x, z, k] of [[-0.95, -2.2, 1.1], [0.55, -2.25, 0.9], [2.1, 0.6, 1.2]]) T.pot(x, 0, z, k, 1);
  // the next roof, its tank and line; streets of houses under eye level
  put(bx(5.4, 6, 4), paint("plaster", 0xe6a78c), 0.3, -3.02, -8.1); put(bx(5.4, 0.46, 0.12), cap, 0.3, 0.23, -6.12); put(cyl(0.40, 0.9, 28), tone(0x2f6f9a, { roughness: 0.5 }), 2.1, 0.45, -8.4); for (const x of [-1.6, 1.5]) put(cyl(0.018, 1.7, 8), M.steel, x, 0.85, -7.0); T.wire([-1.6, 1.62, -7.0], [1.5, 1.62, -7.0], 0.08, 0.006); [0xe9e2d2, 0x7a4fa0, 0x3b8f5a].forEach((c, i) => T.curtain(-1.15 + i * 0.52, 1.30, -7.0, 0.42, 0.5, c));
  for (let i = 0; i < 26; i++) { const x = (i % 9 - 4) * 5.2 + 2 * rnd(i), z = -16 - Math.floor(i / 9) * 9 - 3 * rnd(i + 7); T.at(0, -11.4 - 1.6 * rnd(i * 5), 0, 0, 1, () => T.house(x, z, 0, 4.4, 3, [0xf0c08a, 0x9cc9c2, 0xe7a3a0, 0xd9d0b0, 0xa9b9dc, 0xc9d3a4][i % 6], { shops: ["shutter"], seed: i + 3, tank: i % 2, balcony: 0 })); }
  if (!smog) { const p = peak(64, 30); p.position.set(-1.0, -3.5, -78); T.group.add(p); T.peakM = p; const q = peak(80, 15); q.position.set(34, -4, -96); T.group.add(q); const r = peak(80, 13); r.position.set(-38, -4, -96); T.group.add(r); }
  if (!smog) T.motes(30, { box: [-1.8, 1.8, 0.3, 2.6, -2, 2], c: [1.5, 1.35, 1.0], size: 0.7 });
  return T.done();
} };
