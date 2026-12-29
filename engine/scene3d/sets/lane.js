// Old-town lane: brick houses with carved windows, shops, flags, a temple at the end, wet stone. Approved in "golden"; also works at night and in rain.
// He stands at z = 3.6; the lane runs along z and the sun sits at the far end.
export default { look: "golden", stage: [0, 0, 3.6], shadow: 9, tune: { smogNight: { sun: { dir: [0.10, 0.50, -0.86], i: 2.6 }, fog: [0x2c3050, 0.034] } }, build: (T) => {
  const { M, put, bx, rnd, pot, lath, look } = T; const THREE = T.THREE;
  // ---------- building facade on side s (-1 left, +1 right), from z0 going +z by w ----------
  const X = 2.75;
  const windowAt = (s, y, z, w, h, lit) => { const x = s * X, o = -s; const f = (ww, hh, dd, yy, zz, off, m = M.wood) => put(bx(dd, hh, ww, 0.9), m, x + o * off, y + yy, z + zz);
    f(w, h, 0.05, 0, 0, 0.02, lit ? M.latG : M.lat); for (const k of [-1, 1]) { f(0.13, h + 0.22, 0.16, 0, k * (w / 2 + 0.03), 0.06); f(0.07, h + 0.36, 0.22, 0, k * (w / 2 + 0.15), 0.06); } f(0.07, h, 0.12, 0, 0, 0.06);
    f(w + 0.75, 0.13, 0.26, h / 2 + 0.11, 0, 0.1); f(w + 0.95, 0.08, 0.32, h / 2 + 0.22, 0, 0.12); f(w + 0.6, 0.12, 0.28, -h / 2 - 0.1, 0, 0.1); f(w + 0.8, 0.06, 0.34, -h / 2 - 0.19, 0, 0.12); };
  const eave = (s, y, z, w, d = 1.05) => { const a = 0.42, L = d / Math.cos(a); const g = bx(L, 0.07, w + 0.3, 1.2); put(g, M.tile, s * X - s * d * 0.42, y, z, 0, 0, s * a); for (let i = 0; i <= w / 0.42; i++) put(bx(L * 0.98, 0.07, 0.06), M.wood, s * X - s * d * 0.4, y - 0.09, z - w / 2 + i * 0.42, 0, 0, s * a);
    for (let i = 0; i <= w / 1.3; i++) put(bx(0.9, 0.09, 0.09), M.wood, s * X - s * 0.33, y - 0.52, z - w / 2 + 0.3 + i * 1.3, 0, 0, s * -0.9); for (let i = 0; i < w / 0.13; i++) put(new THREE.CylinderGeometry(0.052, 0.052, L * 1.0, 6, 1, false), M.tile, s * X - s * d * 0.42, y + 0.05, z - w / 2 + i * 0.13, 0, 0, s * (a + Math.PI / 2)); };
  const shop = (s, z, w, kind) => { const x = s * X; put(bx(0.05, 2.6, w), M.warm, x + s * 1.0, 1.3, z); put(bx(1.0, 0.05, w), M.woodL, x + s * 0.5, 2.58, z);
    for (let k = -1; k <= 1; k += 2) put(bx(0.24, 2.6, 0.2), M.wood, x - s * 0.06, 1.3, z + k * w / 2); put(bx(0.28, 0.24, w + 0.5), M.wood, x - s * 0.08, 2.55, z); put(bx(0.9, 0.2, w + 0.4, 0.8), M.stone, x - s * 0.05, 0.1, z);
    for (let r = 0; r < 4; r++) { put(bx(0.3, 0.035, w * 0.9), M.woodL, x + s * 0.4, 0.62 + r * 0.48, z); for (let i = 0; i < w * 5; i++) { const c = [M.red, M.brass, M.blue, M.p1, M.p2, M.clay, M.metal][Math.floor(rnd(i + r * 7 + z) * 7)], h = 0.13 + 0.17 * rnd(i * 3 + r); put(rnd(i + r * 5) > 0.5 ? new THREE.CylinderGeometry(0.055, 0.06, h, 10) : bx(0.12, h, 0.12), c, x + s * 0.36, 0.64 + r * 0.48 + h / 2, z - w * 0.42 + i * 0.17); } } };
  const building = (s, z0, w, fl, m, o = {}) => { const z = z0 + w / 2, h = 2.75 + fl * 2.35, x = s * (X + 1.5); if (o.shop) { put(bx(3, h - 2.62, w, 1.7), m, x, 2.62 + (h - 2.62) / 2, z); const q = (w - o.shop) / 2; for (const k of [-1, 1]) put(bx(3, 2.7, q, 1.7), m, x, 1.35, z + k * (o.shop / 2 + q / 2)); shop(s, z, o.shop); } else { put(bx(3, h, w, 1.7), m, x, h / 2, z); put(bx(0.12, 1.95, 1.05), M.wood, s * X - s * 0.03, 1.1, z); for (const k of [-1, 1]) put(bx(0.2, 2.2, 0.16), M.woodL, s * X - s * 0.06, 1.15, z + k * 0.6); put(bx(0.26, 0.2, 1.7), M.wood, s * X - s * 0.09, 2.25, z); put(bx(0.7, 0.16, 1.5), M.stone, s * X - s * 0.2, 0.08, z); }
    put(bx(0.2, 0.42, w, 0.8), M.stone, s * X - s * 0.02, 0.21, z); put(bx(0.16, 0.14, w), M.woodL, s * X - s * 0.04, 2.78, z);
    for (let f = 0; f < fl; f++) { const y = 4.0 + f * 2.35, n = Math.max(1, Math.round(w / 1.7)); for (let i = 0; i < n; i++) windowAt(s, y, z - w / 2 + (i + 0.5) * w / n, i % 2 || n < 2 ? 0.95 : 0.7, 1.05, rnd(z0 + i * 3 + f) > 0.55); if (f < fl - 1) put(bx(0.18, 0.12, w), M.woodL, s * X - s * 0.03, y + 1.15, z); }
    eave(s, h + 0.05, z, w);
    if (o.balc) { const y = 5.35; put(bx(0.95, 0.12, w * 0.7), M.wood, s * (X - 0.45), y - 0.0, z); for (let i = 0; i < w * 0.7 / 0.15; i++) put(bx(0.045, 0.62, 0.045), M.woodL, s * (X - 0.88), y + 0.36, z - w * 0.35 + i * 0.15); put(bx(0.09, 0.08, w * 0.72), M.wood, s * (X - 0.88), y + 0.7, z); for (let i = 0; i < 4; i++) pot(s * (X - 0.62), y + 0.06, z - w * 0.28 + i * w * 0.18, 0.75, i); }
  };
  building(-1, 11.4, 4.2, 2, M.brick, { shop: 2.6 }); building(-1, 7.2, 4.1, 2, M.p1, { balc: 1 }); building(-1, 2.4, 4.7, 3, M.brick2, { shop: 2.9 }); building(-1, -1.8, 4.1, 2, M.brick, { balc: 1 }); building(-1, -6.5, 4.6, 3, M.p3, { shop: 2.6 }); building(-1, -11.4, 4.8, 2, M.brick2, {}); building(-1, -17, 5.5, 3, M.brick, { shop: 3 });
  building(1, 12.6, 4, 2, M.p3, {}); building(1, 8.0, 4.5, 2, M.brick, { shop: 2.8 }); building(1, 3.9, 4.0, 2, M.brick2, { balc: 1 }); building(1, -0.9, 4.7, 1, M.p2, { shop: 2.8 }); building(1, -5.6, 4.6, 2, M.brick, { balc: 1 }); building(1, -10.6, 4.9, 1, M.p4, { shop: 2.6 }); building(1, -16, 5.3, 2, M.brick2, {});
  // temple at the far end (invented, two tiers)
  { const tx = -2.2, tz = -30; for (let i = 0; i < 4; i++) put(bx(8 - i * 1.1, 0.45, 8 - i * 1.1, 1), M.stone, tx, 0.22 + i * 0.45, tz); put(bx(3.2, 3, 3.2), M.brick, tx, 3.2, tz); for (const [y, w, h] of [[5.0, 7, 1.7], [7.6, 4.8, 1.5], [9.9, 2.9, 1.3]]) { const g = new THREE.ConeGeometry(w * 0.72, h, 4, 1); g.rotateY(Math.PI / 4); put(g, M.tile, tx, y + h / 2, tz); put(bx(w * 0.94, 0.14, w * 0.94), M.wood, tx, y - 0.02, tz); put(bx(w * 0.4, 1.4, w * 0.4), M.brick2, tx, y + h * 0.95, tz); } put(new THREE.SphereGeometry(0.4, 16, 12), M.gold, tx, 11.8, tz); put(new THREE.ConeGeometry(0.2, 1.4, 12), M.gold, tx, 12.7, tz); }
  // lane props: brass pots, crates, motorbike, tea stall with steamer
  for (const [x, z, k, v] of [[-2.35, 1.6, 1.1, 0], [-2.3, 7.0, 1.25, 1], [2.3, 3.2, 1.2, 2], [2.32, 7.4, 1.1, 0], [-2.35, -2.2, 1.1, 1], [2.3, -1.6, 1, 2], [-2.2, 10.9, 1.2, 0], [2.25, 12.2, 1.3, 1], [2.05, 12.7, 0.9, 2], [-2.3, -7, 1.2, 2], [2.3, -6.2, 1.2, 1]]) pot(x, 0, z, k, v);
  const gagri = [[0.001, 0], [0.12, 0], [0.2, 0.09], [0.22, 0.18], [0.17, 0.28], [0.075, 0.34], [0.07, 0.38], [0.11, 0.42], [0.1, 0.425]];
  for (const [x, z, k] of [[2.25, 1.1, 1.1], [2.0, 1.45, 0.85], [-2.2, 12.1, 1.1], [-2.1, 4.0, 1]]) lath(gagri, M.brass, x, 0.0, z, k);
  // steamer stall at right, z ~ 5.2
  { const x = 2.02, z = 5.9; put(bx(0.75, 0.07, 1.5), M.woodL, x, 0.86, z); for (const a of [-0.3, 0.3]) for (const b of [-0.65, 0.65]) put(bx(0.06, 0.86, 0.06), M.wood, x + a, 0.43, z + b); for (let i = 0; i < 3; i++) { put(new THREE.CylinderGeometry(0.27, 0.27, 0.17, 32), M.metal, x, 0.99 + i * 0.185, z - 0.25); put(new THREE.TorusGeometry(0.272, 0.014, 8, 32), M.metal, x, 1.07 + i * 0.185, z - 0.25, 0, Math.PI / 2); } put(new THREE.SphereGeometry(0.26, 24, 10, 0, 6.3, 0, 1.1), M.metal, x, 1.38, z - 0.25); lath([[0.001, 0], [0.1, 0], [0.14, 0.08], [0.12, 0.17], [0.05, 0.21], [0.001, 0.215]], M.metal, x - 0.05, 0.9, z + 0.35, 1.1); for (let i = 0; i < 4; i++) put(new THREE.CylinderGeometry(0.035, 0.028, 0.085, 12), M.brass, x - 0.24, 0.94, z + 0.1 + i * 0.12);
    for (const b of [-0.72, 0.72]) put(bx(0.05, 1.5, 0.05), M.wood, x - 0.3, 1.6, z + b); }
  // parked motorbike (generic)
  T.bike(-1.95, 5.0);
  // lamps on the walls
  const lamps = [[-2.3, 2.45, 2.1], [2.3, 2.45, 3.6], [-2.3, 2.45, 7.0], [2.3, 2.5, 8.0], [-2.3, 2.5, -2.2], [2.3, 2.5, -5.9], [-2.3, 2.5, 11.6]];
  for (const [x, y, z] of lamps) T.lamp(x, y, z);
  for (const [x, z] of [[1.7, 5.7], [-1.9, 11.8]]) T.light(x, 2.1, z, 0xffa04a, look.night ? 16 : 5, 6);
  if (look.night) { T.light(-2.0, 2.2, 2.3, 0xff9a40, 16, 6); T.light(1.9, 2.2, -1.2, 0xffa850, 14, 7); if (look.smog) { for (const [x, y, z] of [[2.3, 2.45, 3.6], [-2.3, 2.45, 2.1], [-2.3, 2.5, -2.2], [2.3, 2.5, -5.9]]) T.glowLamp(x * 0.93, y, z, { i: 9, r: 5, w: 1.3, a: 0.10, halo: 1.0 }); T.light(0, 2.4, -9, 0xff9a48, 40, 11); } }
  // wires, prayer flags, mountains
  for (let i = 0; i < 9; i++) { const z = -14 + i * 3.4, y = 5 + 1.1 * rnd(i); T.wire([-2.7, y, z], [2.7, y + 0.6 * (rnd(i + 3) - 0.5), z + 3 * (rnd(i + 8) - 0.3)]); }
  T.flags([-9, -4.6, 0.2, 3.6, 7.6, 11].map((z, r) => ({ z, ya: 4.7 + 0.5 * rnd(r), yb: 4.6 + 0.6 * rnd(r + 5) })));
  if (!look.smog) T.himalaya();
  // wet stone, things in the air
  T.wetGround(T.TEX.pave, { rain: look.raining }); T.splash(); T.licence();
  if (look.raining) T.rain(); else T.petals(); if (!look.raining) T.motes(130, look.night ? { c: [1.2, 0.8, 0.4] } : {});
  T.steam(2.0, 1.45, 5.62);
  return T.done();
} };
