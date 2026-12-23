// World for "गाँजा कानुनी" (ganja-kanuni). Eight places, 300 m apart in x so none shows behind another.
// Looking +z, world +x = SCREEN LEFT. Everything PBR.
const rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mkc = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); return c; };
const speck = (g, w, h, n, col, a, s = 2) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${col},${a * rnd(i + 9)})`; g.fillRect(rnd(i + 10) * w, rnd(i + 11.3) * h, s, s); } };
const stains = (g, w, h, n, a0) => { const a = a0 * 0.42; for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rnd(i) > 0.5 ? "255,250,235" : "70,50,40"},${a * rnd(i + 1)})`; g.beginPath(); g.ellipse(rnd(i + 2) * w, rnd(i + 3) * h, 20 + 50 * rnd(i + 4), 10 + 30 * rnd(i + 5), rnd(i) * 3, 0, 6.3); g.fill(); } };
const brickTex = (hue = 12, l = 38) => mkc(512, 512, (g, w, h) => { g.fillStyle = "#8a6a56"; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 20; r++) for (let c = -1; c < 9; c++) { g.fillStyle = `hsl(${hue + 8 * rnd(r * 9 + c)},${31 + 12 * rnd(r + c * 3)}%,${l + 11 * (rnd(r * 5 + c * 7) - 0.4)}%)`; g.fillRect(c * 64 + (r % 2) * 32 + 2, r * 25.6 + 2, 60, 21.6); }
  stains(g, w, h, 40, 0.12); speck(g, w, h, 900, "30,16,10", 0.2); });
const plasterTex = (base) => mkc(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); stains(g, w, h, 130, 0.09); speck(g, w, h, 1200, "80,60,50", 0.12);
  for (let i = 0; i < 12; i++) { g.strokeStyle = `rgba(60,50,40,${0.16 * rnd(i)})`; g.lineWidth = 3; const x = rnd(i + 30) * w; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 6, h * (0.3 + 0.6 * rnd(i + 5))); g.stroke(); } });
const woodTex = (base) => mkc(256, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 44; i++) { g.strokeStyle = `rgba(25,12,5,${0.14 + 0.16 * rnd(i)})`; g.lineWidth = 1 + 2 * rnd(i + 1); g.beginPath(); const x = rnd(i + 2) * w; g.moveTo(x, 0); for (let y = 0; y <= h; y += 32) g.lineTo(x + 6 * Math.sin(y * 0.03 + i), y); g.stroke(); } });
const carvedTex = () => mkc(256, 256, (g, w, h) => { g.fillStyle = "#1c0f0a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#7a4a2a"; g.lineWidth = 9;
  for (let i = -w; i < w * 2; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); g.beginPath(); g.moveTo(i, h); g.lineTo(i + h, 0); g.stroke(); }
  g.strokeStyle = "#5a321c"; g.lineWidth = 26; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = "#c8923a"; for (let i = 0; i < 8; i++) for (const y of [12, h - 12]) { g.beginPath(); g.arc(16 + i * 32, y, 5, 0, 6.3); g.fill(); } });
const tileTex = (hue = 14, l = 36) => mkc(256, 256, (g, w, h) => { for (let r = 0; r < 8; r++) for (let c = -1; c < 9; c++) { const x = c * 32 + (r % 2) * 16, gr = g.createLinearGradient(x, 0, x + 32, 0), L = l + 9 * rnd(r * 8 + c); gr.addColorStop(0, `hsl(${hue},40%,${L - 14}%)`); gr.addColorStop(0.5, `hsl(${hue},46%,${L}%)`); gr.addColorStop(1, `hsl(${hue},40%,${L - 14}%)`); g.fillStyle = gr; g.fillRect(x, r * 32, 32, 32); g.fillStyle = "rgba(20,8,4,0.55)"; g.fillRect(x, r * 32 + 28, 32, 4); } });
const paveTex = (hue = 24, sat = 14, l = 50) => mkc(512, 512, (g, w, h) => { g.fillStyle = "#5a5048"; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 8; r++) for (let c = -1; c < 8; c++) { g.fillStyle = `hsl(${hue + 8 * rnd(r * 7 + c)},${sat + 8 * rnd(r + c * 5)}%,${l + 11 * (rnd(r * 3 + c * 5) - 0.5)}%)`; g.fillRect(c * 72 + (r % 2) * 36 + 3, r * 64 + 3, 66, 58); } stains(g, w, h, 40, 0.1); speck(g, w, h, 700, "30,20,14", 0.2, 3); });
const roadTex = () => mkc(512, 512, (g, w, h) => { g.fillStyle = "#4e4c50"; g.fillRect(0, 0, w, h); stains(g, w, h, 60, 0.09); speck(g, w, h, 3200, "200,196,190", 0.16); speck(g, w, h, 2400, "10,10,14", 0.3); });
const groundTex = (base, a, b) => mkc(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 240; i++) { g.fillStyle = `rgba(${rnd(i) > 0.5 ? a : b},${0.28 * rnd(i + 1)})`; g.beginPath(); g.ellipse(rnd(i + 2) * w, rnd(i + 3) * h, 10 + 30 * rnd(i + 4), 6 + 14 * rnd(i + 5), rnd(i + 6) * 3, 0, 6.3); g.fill(); }
  for (let i = 0; i < 2400; i++) { g.fillStyle = `rgba(${rnd(i) > 0.55 ? a : b},0.4)`; g.fillRect(rnd(i + 7) * w, rnd(i + 8) * h, 2, 4); } });
const shutterTex = (base) => mkc(256, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) { const gr = g.createLinearGradient(0, y, 0, y + 32); gr.addColorStop(0, "rgba(255,255,255,0.35)"); gr.addColorStop(0.5, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(0,0,0,0.5)"); g.fillStyle = gr; g.fillRect(0, y, w, 32); } stains(g, w, h, 30, 0.14); });
const stripeTex = (a, b) => mkc(256, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 32, 0, 32, h); } });
const filesTex = () => mkc(512, 256, (g, w, h) => { g.fillStyle = "#140d0c"; g.fillRect(0, 0, w, h); let x = 2, i = 0; while (x < w - 10) { const bw = 12 + 22 * rnd(i), bh = h * (0.72 + 0.24 * rnd(i + 3)); g.fillStyle = `hsl(${[24, 32, 8, 200, 44, 140][Math.floor(rnd(i + 5) * 6)]},${22 + 24 * rnd(i + 6)}%,${26 + 26 * rnd(i + 7)}%)`; g.fillRect(x, h - bh, bw - 2, bh); g.fillStyle = "rgba(245,235,210,0.8)"; g.fillRect(x + 3, h - bh * 0.7, bw - 8, 24); x += bw; i++; } });
// painted far hills: layered ridges (+ an optional snow range)
const ridgeTex = (o) => mkc(2048, 512, (g, w, h) => { const ridge = (y0, amp, rough, seed, fill) => { g.beginPath(); g.moveTo(0, h); const pts = []; for (let x = 0; x <= w; x += 8) { let y = 0; for (let k = 1; k <= 5; k++) y += Math.sin(x * 0.004 * k * rough + seed * k * 1.7) / k; const e = Math.min(1, Math.min(x, w - x) / 160); const Y = y0 - amp * y * 0.45 + (1 - e) * 60; pts.push([x, Y]); g.lineTo(x, Y); } g.lineTo(w, h); g.closePath(); g.fillStyle = fill; g.fill(); return pts; };
  if (o.snow) { const pk = o.peaks ?? 26; let x = -40; const P = [[-40, h]]; for (let i = 0; i < pk; i++) { const big = o.main === i ? 1 : 0, ww = big ? 260 : 50 + 70 * rnd(i + 3); const top = big ? 26 : 130 + 110 * rnd(i + 7); P.push([x + ww * 0.5, top, big]); x += ww; P.push([x, 240 + 40 * rnd(i + 9)]); } P.push([w + 60, h]);
    const rough = (A) => { let L = A; for (let k = 0; k < 4; k++) { const M = [L[0]]; for (let i = 1; i < L.length; i++) { const [a, b] = L[i - 1], [c, d] = L[i], len = Math.hypot(c - a, d - b); M.push([(a + c) / 2 + 0.1 * len * (rnd(i * 3 + k * 17) - 0.5), (b + d) / 2 + 0.24 * len * (rnd(i * 7 + k * 31) - 0.5)], L[i]); } L = M; } return L; };
    g.beginPath(); rough(P).forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); const gr = g.createLinearGradient(0, 20, 0, 330); gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.55, "#dfe9f4"); gr.addColorStop(1, "#a9bfd6"); g.fillStyle = gr; g.fill();
    for (let i = 1; i < P.length - 2; i += 2) { const [a, b] = P[i], [c, d] = P[i + 1]; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d + 40); g.lineTo(a + (c - a) * 0.25, d + 40); g.lineTo(a - 6, b + (d - b) * 0.5); g.closePath(); g.fillStyle = "rgba(120,148,186,0.42)"; g.fill(); for (let j = 0; j < 9; j++) { const t = 0.12 + 0.8 * rnd(i * 9 + j), y = b + (d - b) * t, x0 = a + (c - a) * (rnd(i + j * 5) * 1.7 - 0.8) * t; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + 10 + 20 * rnd(j), y + 26 + 30 * rnd(j + 2)); g.lineTo(x0 - 4, y + 22 + 18 * rnd(j + 4)); g.closePath(); g.fillStyle = `rgba(92,112,146,${0.28 + 0.3 * rnd(j + i)})`; g.fill(); } } }
  o.cols.forEach((c, i) => ridge(o.y0 + i * o.dy, 34 - i * 4, 1 + i * 0.7, 3.1 + i * 2.3, c)); });

export const CH = 0, LN = -300, FM = 300, CL = 600, CA = -600, TH = -900, GD = 900, AR = -1200;
export const SCALE = { x: CH, z: 2.9, top: 0.14, beamY: 0.70, arm: 0.5 };
export const SHOP = { x: LN, z: 6, w: 2.5, h: 2.15 };                 // opening; licences on the wall at screen right
export const LICS = [0, 1, 2].map((i) => [LN - 1.75 - 0.6 * i, 1.72, 5.86]);
export const ROAD = { z0: 7.2, z1: 11.4 };
export const RSIGN = [CH - 2.3, 0, 6.7];
export const TREAS = [CA, 0, 5];
export const TSHOP = { x: TH, z: 6, w: 2.6, h: 2.2 };
export const SCROLL = [GD + 0.2, 0, 7.5], RULE = [GD + 40, 0, 5.2];
export const DESK = { x: AR, z: 3.2, y: 0.74 };

export const buildWorld = (C) => {
  const { THREE, add, tbox, toon } = C, H = { lamps: C.lampLights };
  const T = (c, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; };
  const tm = (c, r = 0.92, e = {}) => toon(0xffffff, T(c), { roughness: r, ...e }), fm = (c, r = 0.85, e = {}) => toon(c, null, { roughness: r, ...e });
  const m = { brick: tm(brickTex()), brickB: tm(brickTex(18, 44)), brickD: tm(brickTex(8, 30)), plC: tm(plasterTex("#ecdcc0")), plP: tm(plasterTex("#dba894")), plB: tm(plasterTex("#9fb8c4")), plY: tm(plasterTex("#e2b860")), plW: tm(plasterTex("#f0ece2")), plG: tm(plasterTex("#a8c0a0")), teal: tm(plasterTex("#4a9a92")),
    wood: tm(woodTex("#7a4a2c"), 0.75), woodDk: tm(woodTex("#42261a"), 0.75), woodL: tm(woodTex("#b08050"), 0.75), carved: tm(carvedTex(), 0.8), tile: tm(tileTex()), tileR: tm(tileTex(8, 42)), tileO: tm(tileTex(26, 48)),
    pave: tm(paveTex()), paveR: tm(paveTex(14, 26, 44)), road: tm(roadTex()), grass: tm(groundTex("#7c9a4a", "170,190,90", "60,96,36")), dirt: tm(groundTex("#a8845a", "200,166,120", "110,80,50")), snow: tm(groundTex("#eef3f8", "255,255,255", "190,206,226")), paddy: tm(groundTex("#a6b84a", "220,214,110", "96,130,44")),
    shut: tm(shutterTex("#7f9298"), 0.5, { metalness: 0.3 }), shutG: tm(shutterTex("#3f8a78"), 0.5, { metalness: 0.3 }), awR: tm(stripeTex("#c8403a", "#f2e8d0"), 0.9, { side: THREE.DoubleSide }), awT: tm(stripeTex("#e88aa8", "#fbf3e0"), 0.9, { side: THREE.DoubleSide }), files: tm(filesTex()),
    white: fm(0xf2efe6, 0.6), black: fm(0x22222a, 0.6), grey: fm(0x8e9298, 0.7), dark: fm(0x1a1210), red: fm(0xc8323a, 0.5), blue: fm(0x2f62a8, 0.6), green: fm(0x3f7a3a), leaf: fm(0x4f8a3c), leafD: fm(0x2f6434), pine: fm(0x2a5548), clay: fm(0xb0603a), gold: fm(0xf0bc3e, 0.4, { metalness: 0.25 }), brass: fm(0xd8a850, 0.36, { metalness: 0.5 }), steel: fm(0x9aa6b2, 0.35, { metalness: 0.7 }), cable: fm(0x18181c), lamp: new THREE.MeshStandardMaterial({ color: 0xffe8b0, emissive: 0xffc860, emissiveIntensity: 1.6 }), water: new THREE.MeshStandardMaterial({ color: 0x5fa6c4, roughness: 0.16, metalness: 0.1 }) };
  C.stdMats.push(m.lamp, m.water);
  const at = (o, x, y, z, k = "world") => { const n = add(o, k); n.position.set(x, y, z); return n; };
  const bx = (w, h, d, x, y, z, mat, tile = 1, sh = true) => { const b = at(tbox(w, h, d, mat, tile), x, y, z); b.castShadow = sh; return b; };
  const cyl = (a, b, h, x, y, z, mat, s = 14) => at(new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, s), mat), x, y, z);
  const sph = (r, x, y, z, mat, sx = 1, sy = 1, sz = 1) => { const s = at(new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9), mat), x, y, z); s.scale.set(sx, sy, sz); return s; };
  const cone = (r, h, x, y, z, mat, s = 9) => at(new THREE.Mesh(new THREE.ConeGeometry(r, h, s), mat), x, y, z);
  const back = (x, o, z = 210, w = 420, h = 105, y = 34) => { const t = T(ridgeTex(o)); const b = at(new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateY(Math.PI), new THREE.MeshBasicMaterial({ map: t, transparent: true, fog: false, depthWrite: false })), x, y, z, "noink"); b.renderOrder = -5; return b; };
  const ground = (x, mat, tile = 3, w = 280, d = 260) => { const g = bx(w, 0.2, d, x, -0.1, d / 2 - 25, mat, tile, false); return g; };
  const flat = (w, d, x, z, mat, tile = 2, y = 0.02) => bx(w, 0.04, d, x, y, z, mat, tile, false);
  const win = (x, y, z, w = 0.8, h = 1.0) => { bx(w + 0.24, h + 0.2, 0.1, x, y, z - 0.04, m.woodDk, 1); bx(w, h, 0.06, x, y, z - 0.09, m.carved, w); bx(w + 0.5, 0.09, 0.24, x, y - h / 2 - 0.12, z - 0.1, m.wood, 1); bx(w + 0.4, 0.09, 0.2, x, y + h / 2 + 0.12, z - 0.08, m.wood, 1); };
  // a newari house facing -z: brick, carved windows, timber bands, a deep tiled eave with struts
  const newari = (x, z, w = 5, fl = 3, mat = m.brick, d = 5, y0 = 0) => { const h = fl * 2.55; bx(w, h, d, x, y0 + h / 2, z + d / 2, mat, 1.6);
    for (let f = 0; f < fl; f++) { bx(w + 0.08, 0.14, 0.12, x, y0 + (f + 1) * 2.55 - 0.12, z - 0.04, m.woodDk, 1); const n = Math.max(1, Math.floor(w / 1.75)); for (let i = 0; i < n; i++) { const wx = x - w / 2 + (i + 0.5) * w / n; if (f || y0) win(wx, y0 + f * 2.55 + 1.3, z, f === fl - 1 ? 0.95 : 0.72, f === fl - 1 ? 1.15 : 0.95); else { bx(0.95, 1.95, 0.1, wx, 0.98, z - 0.03, i % 2 ? m.woodDk : m.wood, 1); bx(1.2, 0.12, 0.2, wx, 2.05, z - 0.06, m.woodDk, 1); } } }
    const e = bx(w + 1.2, 0.14, 2.0, x, y0 + h + 0.1, z + 0.1, m.tile, 1.4); e.rotation.x = -0.42; for (let i = 0; i <= 4; i++) { const s = bx(0.09, 0.95, 0.09, x - w / 2 + 0.2 + i * (w - 0.4) / 4, y0 + h - 0.42, z - 0.3, m.wood, 1); s.rotation.x = -0.65; }
    bx(w + 0.6, 0.9, d - 1, x, y0 + h + 0.75, z + d / 2 + 0.4, m.tile, 1.4); };
  // a painted concrete house with a roof tank
  const pakka = (x, z, w, fl, mat, d = 5) => { const h = fl * 2.9; bx(w, h, d, x, h / 2, z + d / 2, mat, 3); for (let f = 0; f < fl; f++) { bx(w + 0.5, 0.14, 0.9, x, (f + 1) * 2.9 - 0.1, z - 0.2, m.white, 2); const n = Math.max(1, Math.floor(w / 1.9)); for (let i = 0; i < n; i++) { const wx = x - w / 2 + (i + 0.5) * w / n; bx(1.05, 1.15, 0.08, wx, f * 2.9 + 1.5, z - 0.03, m.white, 1); bx(0.9, 1.0, 0.08, wx, f * 2.9 + 1.5, z - 0.05, m.black, 1); bx(0.05, 1.0, 0.1, wx, f * 2.9 + 1.5, z - 0.06, m.white, 1); } if (f) for (let i = 0; i <= w * 2.4; i++) bx(0.03, 0.6, 0.03, x - w / 2 + i / 2.4, f * 2.9 + 0.25, z - 0.62, m.black, 1, false); }
    cyl(0.6, 0.6, 1.2, x + w * 0.2, h + 0.9, z + d / 2, m.black); };
  const pagoda = (x, z, s = 1, tiers = 3) => { for (let i = 0; i < 4; i++) bx((8 - i * 1.3) * s, 0.5 * s, (8 - i * 1.3) * s, x, (0.25 + i * 0.5) * s, z, m.brickD, 1.6); let y = 2 * s; for (let i = 0; i < tiers; i++) { const w = (3.6 - i * 0.95) * s, h = (2.3 - i * 0.45) * s; bx(w, h, w, x, y + h / 2, z, m.brick, 1.4); bx(w * 0.5, h * 0.7, 0.1, x, y + h * 0.42, z - w / 2 - 0.03, m.carved, 1); y += h; const r = cone((w * 0.5 + 1.25 * s) * 1.414, 1.5 * s, x, y + 0.45 * s, z, m.tileR, 4); r.rotation.y = Math.PI / 4; y += 0.85 * s; } cone(0.3 * s, 1.2 * s, x, y + 0.7 * s, z, m.gold, 10); };
  const leafGeo = new THREE.IcosahedronGeometry(1, 1); m.leafL = fm(0x7aa84c);
  const tree = (x, z, s = 1, mat = m.leaf) => { cyl(0.13 * s, 0.22 * s, 2.4 * s, x, 1.2 * s, z, m.woodDk, 8); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 1.25 * Math.sqrt((i + 0.5) / 26), l = at(new THREE.Mesh(leafGeo, [mat, m.leafD, m.leafL][i % 3]), x + Math.cos(a) * r * s, (2.75 + 1.25 * (1 - r * 0.6) * rnd(i + 3)) * s, z + Math.sin(a) * r * 0.8 * s); const k = (0.42 + 0.26 * rnd(i)) * s; l.scale.set(k, k * 0.85, k); l.rotation.set(i, i * 2, 0); } };
  const pot = (x, z, s = 1, y = 0) => { cyl(0.2 * s, 0.14 * s, 0.32 * s, x, y + 0.16 * s, z, m.clay, 12); for (let i = 0; i < 5; i++) sph(0.15 * s, x + 0.1 * s * Math.cos(i * 1.3), y + (0.42 + 0.06 * i) * s, z + 0.1 * s * Math.sin(i * 1.3), i % 2 ? m.leaf : m.leafD); };
  const wires = (x, y, z, n, span = 16) => { for (let i = 0; i < n; i++) { const pts = []; const sag = 0.4 + 0.9 * rnd(i + x), dy = 0.14 * i, dz = 2.6 * rnd(i + 7); for (let k = 0; k <= 10; k++) { const t = k / 10; pts.push(new THREE.Vector3(x - span / 2 + span * t, y + dy - sag * 4 * t * (1 - t), z + dz)); } const w = at(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, 0.016, 4), m.cable), 0, 0, 0); w.castShadow = false; } };
  const flags = (x0, y0, z0, x1, y1, z1, n = 12) => { const cs = [m.blue, m.white, m.red, m.green, m.plY]; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; const f = bx(0.32, 0.36, 0.02, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - 1.6 * t * (1 - t) - 0.2, z0 + (z1 - z0) * t, cs[i % 5], 1, false); f.rotation.z = 0.14 * Math.sin(i * 2.1); } };

  // ================= CHOWK =================
  { const X = CH; ground(X, m.pave, 2.4); flat(120, ROAD.z1 - ROAD.z0, X, (ROAD.z0 + ROAD.z1) / 2, m.road, 4, 0.03); for (const z of [ROAD.z0, ROAD.z1]) bx(120, 0.16, 0.24, X, 0.08, z, m.grey, 1);
    for (let i = 0; i < 6; i++) bx(1.9, 0.012, 0.34, X - 3.35, 0.058, ROAD.z0 + 0.5 + i * 0.66, m.white, 1, false);
    newari(X + 6.6, 14, 5.4, 3, m.brick); newari(X + 1.2, 15.5, 4.4, 4, m.brickB); newari(X - 8.4, 14, 5.6, 3, m.brickD); pakka(X - 3.4, 16, 4.2, 4, m.plP); pakka(X + 12.5, 14, 5.4, 3, m.plB); pakka(X - 14.4, 15, 5, 4, m.plY); newari(X + 18.5, 15, 6, 3); newari(X - 20, 15, 6, 3, m.brickB);
    pagoda(X - 5.5, 31, 1.35); pagoda(X + 9, 36, 1.1, 2); wires(X, 6.4, 11.8, 9, 22); for (const px of [X - 5.6, X + 5.2]) { cyl(0.09, 0.13, 7.6, px, 3.8, 12, m.grey, 10); bx(1.5, 0.08, 0.08, px, 7.2, 12, m.grey, 1); bx(0.5, 0.6, 0.3, px, 5.8, 11.9, m.steel, 1); }
    flags(X - 6, 7.4, 13, X + 5, 8.4, 13, 15); const aw = bx(4.6, 0.06, 1.6, X + 6.6, 2.5, 13.2, m.awR, 1.2); aw.rotation.x = -0.35; const a2 = bx(4, 0.06, 1.5, X - 8.4, 2.5, 13.2, m.awT, 1.2); a2.rotation.x = -0.35;
    for (let i = 0; i < 6; i++) { bx(0.6, 0.4, 0.5, X + 5 + i * 0.66, 0.45, 12.7, m.woodL, 1); for (let k = 0; k < 4; k++) sph(0.12, X + 4.85 + i * 0.66 + (k % 2) * 0.24, 0.72, 12.55 + 0.2 * (k > 1), [m.red, m.gold, m.leaf, m.clay][(i + k) % 4]); }
    for (const x of [X - 7.6, X - 9.2, X + 3.4]) pot(x, 12.8, 1.5);
    H.pole = cyl(0.05, 0.05, 3.2, RSIGN[0], 1.6, RSIGN[2] + 0.06, m.steel, 10); back(X, { cols: ["#8aa4b8", "#6f8f8c", "#5c7f62"], y0: 270, dy: 62, snow: 1 });
    // plinth + balance scale
    cyl(0.92, 1.0, 0.08, X, 0.04, SCALE.z, m.brickD, 28); cyl(0.84, 0.88, 0.06, X, 0.11, SCALE.z, m.pave, 28);
    cyl(0.17, 0.22, 0.05, X, SCALE.top + 0.025, SCALE.z, m.brass, 24); cyl(0.028, 0.04, 0.5, X, SCALE.top + 0.28, SCALE.z, m.brass, 14); sph(0.055, X, SCALE.beamY, SCALE.z, m.brass); cyl(0.15, 0.1, 0.035, X, SCALE.beamY + 0.06, SCALE.z, m.brass, 20);
    H.beam = at(new THREE.Mesh(new THREE.BoxGeometry(SCALE.arm * 2, 0.035, 0.035), m.brass), X, SCALE.beamY, SCALE.z);
    H.pans = [1, -1].map((s) => { const g = new THREE.Group(); C.scene.add(g); const reg = (o, x, y, z, rx = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, 0, rz); add(o, "world", g); }; reg(new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.13, 0.055, 24), m.brass), 0, -0.36, 0); for (const k of [-1, 1]) reg(new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.4, 5), m.brass), k * 0.095, -0.17, 0, 0, k * 0.5);
      if (s > 0) for (let i = 0; i < 9; i++) reg(new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.022, 16), m.gold), [-0.08, 0.05, 0.0][i % 3], -0.32 + 0.023 * Math.floor(i / 3), [0.0, 0.03, -0.07][i % 3]); else { reg(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.12, 18), m.red), 0, -0.27, 0); reg(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 12), m.black), 0, -0.19, 0); }
      return g; });
    H.book = bx(0.62, 0.66, 0.2, X, 5, SCALE.z - 0.3, m.red, 1); H.pages = bx(0.58, 0.62, 0.16, X + 0.035, 5, SCALE.z - 0.3, m.white, 1); }

  // ================= 1970s LANE =================
  { const X = LN, z = SHOP.z; ground(X, m.paveR, 2.4);
    // the shop: brick with a real opening, shelves of jars, a counter
    const L = 1.9, R = 4.2; bx(L - SHOP.w / 2, 2.6, 0.5, X + (L + SHOP.w / 2) / 2, 1.3, z + 0.15, m.brick, 1.6); bx(R - SHOP.w / 2, 2.6, 0.5, X - (R + SHOP.w / 2) / 2, 1.3, z + 0.15, m.brick, 1.6); bx(L + R, 0.42, 0.6, X + (L - R) / 2, 2.42, z + 0.15, m.woodDk, 1);
    for (const s of [-1, 1]) bx(0.16, SHOP.h, 0.6, X + s * (SHOP.w / 2 + 0.02), SHOP.h / 2, z + 0.1, m.wood, 1);
    bx(SHOP.w + 0.2, 2.4, 0.1, X, 1.2, z + 1.9, m.plC, 2); for (const s of [-1, 1]) bx(0.1, 2.4, 1.8, X + s * (SHOP.w / 2 + 0.06), 1.2, z + 1.1, m.plC, 2);
    for (let r = 0; r < 3; r++) { bx(SHOP.w, 0.05, 0.3, X, 0.95 + r * 0.45, z + 1.7, m.wood, 1); for (let i = 0; i < 9; i++) { const c = [m.brass, m.clay, m.leafD, m.plY, m.teal][(i + r * 2) % 5]; cyl(0.085, 0.085, 0.22 + 0.06 * rnd(i + r), X - 1.05 + i * 0.26, 1.09 + r * 0.45, z + 1.68, c, 10); cyl(0.05, 0.05, 0.04, X - 1.05 + i * 0.26, 1.24 + r * 0.45, z + 1.68, m.woodDk, 8); } }
    bx(1.3, 0.75, 0.5, X + 0.55, 0.38, z + 0.42, m.wood, 1); bx(1.4, 0.06, 0.6, X + 0.55, 0.78, z + 0.42, m.woodL, 1);
    H.shutter = bx(SHOP.w, 1, 0.08, X, 10, z - 0.06, m.shut, 1.6);
    newari(X - 1.15, z, 6.1, 2, m.brick, 5, 2.62);
    newari(X + 5.1, z - 0.6, 5.8, 3, m.brickB); newari(X + 11.2, z - 1, 5.8, 3, m.brickD); newari(X - 10.5, z - 0.6, 5.6, 3, m.brickD); newari(X - 16.6, z - 1, 5.6, 3, m.brickB); newari(X - 5.9, z + 11, 4, 3, m.brickB); pagoda(X - 6.6, z + 30, 1.3);
    const aw = bx(2.9, 0.05, 1.1, X, 2.32, z - 0.55, m.awR, 1); aw.rotation.x = -0.4; aw.position.y = 2.36; H.aw = aw;
    for (const [x, zz, s] of [[X + 1.75, z - 0.35, 1.2], [X + 2.35, z - 0.9, 1], [X - 4.3, z - 0.5, 1.2]]) pot(x, zz, s); for (let i = 0; i < 4; i++) cyl(0.22, 0.17, 0.3, X + 3.2 + 0.5 * i, 0.15, z - 1.1 + 0.2 * (i % 2), i % 2 ? m.brass : m.clay, 14);
    // a bicycle against the wall
    for (const s of [-0.48, 0.48]) { const w = at(new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.025, 6, 24), m.black), X + 3.4 + s, 0.34, z - 0.9); w.castShadow = true; } for (const [a, b, c, d] of [[-0.48, 0.34, -0.1, 0.72], [-0.1, 0.72, 0.36, 0.72], [0.48, 0.34, 0.34, 0.86], [-0.02, 0.34, 0.36, 0.72], [-0.48, 0.34, -0.02, 0.34], [-0.02, 0.34, -0.14, 0.84]]) { const l = Math.hypot(c - a, d - b), t = cyl(0.018, 0.018, l, X + 3.4 + (a + c) / 2, (b + d) / 2, z - 0.9, m.teal, 6); t.rotation.z = Math.atan2(-(c - a), d - b); }
    flags(X - 4, 7.6, z - 1, X + 6, 6.8, z - 2.4, 13); back(X, { cols: ["#b09a88", "#94826a", "#7a7250"], y0: 270, dy: 62, snow: 1 }); }

  // ================= HILL FARM =================
  const terr = (X, z0, n, w, step, rise, seed, mats) => { for (let i = 0; i < n; i++) { const d = step, sh = new THREE.Shape(), hw = w / 2; sh.moveTo(-hw, 0); for (let k = 0; k <= 24; k++) { const x = -hw + w * k / 24; sh.lineTo(x, 0.5 * Math.sin(x * 0.32 + seed + i * 0.5) + 0.35 * Math.sin(x * 0.7 + i)); } sh.lineTo(hw, step * n); sh.lineTo(-hw, step * n); const g = new THREE.ExtrudeGeometry(sh, { depth: rise * 0.98, bevelEnabled: false }); g.rotateX(Math.PI / 2); g.translate(0, rise, 0); const mt = [mats[i % mats.length], mats[(i + 1) % mats.length]]; for (const q of mt) if (q.map) q.map.repeat.set(0.35, 0.35); const o = at(new THREE.Mesh(g, mt), X, i * rise, z0 + i * d); o.castShadow = false; } };
  const gmA = tm(groundTex("#86a050", "176,192,108", "74,104,44")), gmB = tm(groundTex("#a4a65c", "206,200,124", "110,124,54")), gmC = tm(groundTex("#6f9444", "160,184,90", "56,90,34"));
  const farmhouse = (x, y, z, s = 1) => { bx(3.6 * s, 2 * s, 2.4 * s, x, y + s, z, m.clay, 2); bx(3.62 * s, 0.9 * s, 2.42 * s, x, y + 0.45 * s, z, m.plC, 2); for (const k of [-1, 1]) { const r = bx(4.4 * s, 0.14, 1.9 * s, x, y + 2.5 * s, z + k * 0.75 * s, m.tileO, 1.4); r.rotation.x = k * 0.62; } bx(0.7 * s, 1.3 * s, 0.05, x - 0.6 * s, y + 0.65 * s, z - 1.23 * s, m.woodDk, 1); bx(0.6 * s, 0.6 * s, 0.05, x + 0.8 * s, y + 1.2 * s, z - 1.23 * s, m.carved, 1); };
  { const X = FM; ground(X, m.grass, 4); flat(60, 3.2, X, 4.2, m.dirt, 3); terr(X, 8.5, 12, 70, 2.6, 0.62, 1.2, [gmA, gmB, gmC]); farmhouse(X + 4.6, 1.24, 13.2, 1); farmhouse(X - 7, 3.1, 20, 1); for (const [x, z, s] of [[X - 5.5, 7, 1.1], [X + 8.5, 9, 1.4], [X - 11, 13, 1.5]]) tree(x, z, s);
    for (let i = 0; i < 12; i++) { bx(0.07, 0.9, 0.07, X - 9 + i * 1.6, 0.45, 6.6, m.woodL, 1); } bx(18, 0.05, 0.05, X - 0.5, 0.72, 6.6, m.woodL, 1); bx(18, 0.05, 0.05, X - 0.5, 0.42, 6.6, m.woodL, 1);
    for (let i = 0; i < 3; i++) sph(0.55, X + 3.2 + i * 0.9, 0.3, 5.9, m.plY, 1, 0.8, 1); back(X, { cols: ["#8fb0c2", "#77a08e", "#668c56"], y0: 280, dy: 60, snow: 1 }); }
  // ================= CANADA (snow, pines, the treasury) =================
  { const X = CA; ground(X, m.snow, 5); for (let i = 0; i < 34; i++) { const x = X - 26 + 52 * rnd(i + 3), z = 11 + 32 * rnd(i + 4); if (Math.abs(x - X) < 2.4 && z < 15) continue; const s = 0.9 + 0.9 * rnd(i + 5); cyl(0.12 * s, 0.16 * s, 1 * s, x, 0.5 * s, z, m.woodDk, 7); for (let k = 0; k < 3; k++) { cone((1.35 - k * 0.34) * s, 1.7 * s, x, (1.5 + k * 1.0) * s, z, m.pine, 9); cone((0.9 - k * 0.24) * s, 0.7 * s, x, (2.03 + k * 1.0) * s, z, m.snow, 9); } }
    for (const [dx, dz] of [[6.2, 12], [-6.6, 13]]) { bx(4, 2.2, 3, X + dx, 1.1, dz, m.wood, 0.8); for (const k of [-1, 1]) { const r = bx(4.8, 0.3, 2.3, X + dx, 2.75, dz + k * 0.9, m.snow, 2); r.rotation.x = k * 0.62; } bx(0.8, 0.7, 0.05, X + dx, 1.2, dz - 1.53, m.lamp, 1); }
    const z = TREAS[2]; bx(2.7, 0.2, 1.9, X, 0.1, z + 0.2, m.grey, 1.5); bx(2.3, 1.7, 1.5, X, 1.05, z + 0.2, m.teal, 2); for (const s of [-1, 1]) for (const y of [0.32, 1.78]) bx(2.42, 0.13, 0.13, X, y, z - 0.56 + (s > 0 ? 0 : 1.5), m.brass, 1); for (const s of [-1, 1]) bx(0.13, 1.7, 0.13, X + s * 1.15, 1.05, z - 0.56, m.brass, 1); bx(2.5, 0.14, 1.7, X, 1.97, z + 0.2, m.brass, 1); bx(1.3, 0.06, 0.6, X, 2.04, z + 0.2, m.dark, 1);
    H.goldpile = sph(0.75, X, 1.95, z + 0.2, m.gold, 1.1, 0.01, 0.6); for (let i = 0; i < 6; i++) sph(0.7 + 0.5 * rnd(i), X - 6 + i * 2.6, 0.02, 7.6 + rnd(i + 2), m.snow, 1.3, 0.4, 1); back(X, { cols: ["#a8bdd0", "#8aa6b8"], y0: 330, dy: 60, snow: 1, peaks: 14 }); }
  // ================= HEALTH POST =================
  { const X = CL; ground(X, m.grass, 4); flat(60, 4.6, X, 4.6, m.pave, 2.4); bx(9.4, 3.1, 4, X + 0.6, 1.55, 11, m.plW, 3); bx(9.5, 0.9, 4.1, X + 0.6, 0.45, 11, m.teal, 3); for (const k of [-1, 1]) { const r = bx(10.4, 0.12, 2.9, X + 0.6, 3.75, 11 + k * 1.2, m.tileR, 1.4); r.rotation.x = k * 0.48; } bx(1.2, 2.2, 0.1, X - 1.2, 1.1, 8.97, m.wood, 1); for (const x of [X + 1.2, X + 3.6, X - 3.2]) { bx(1.4, 1.2, 0.1, x, 1.8, 8.97, m.white, 1); bx(1.2, 1.0, 0.1, x, 1.8, 8.95, m.plB, 1); bx(0.05, 1, 0.12, x, 1.8, 8.94, m.white, 1); }
    bx(0.7, 0.2, 0.06, X - 1.2, 2.75, 8.94, m.red, 1); bx(0.2, 0.7, 0.07, X - 1.2, 2.75, 8.94, m.red, 1); for (let i = 0; i < 5; i++) cyl(0.09, 0.09, 2.9, X - 3.6 + i * 2.1, 1.45, 7.9, m.white, 12); bx(9.4, 0.1, 1.3, X + 0.6, 2.95, 8.2, m.white, 2);
    for (const [x, z, s] of [[X - 6.4, 9, 1.4], [X + 7.8, 8.6, 1.5], [X - 9, 14, 1.7]]) tree(x, z, s); for (let i = 0; i < 5; i++) pot(X - 3.4 + i * 1.7, 7.3, 1.2); bx(1.9, 0.08, 0.5, X + 2.6, 0.46, 5.0, m.woodL, 1); for (const s of [-0.8, 0.8]) bx(0.08, 0.44, 0.44, X + 2.6 + s, 0.22, 5.0, m.woodDk, 1); bx(1.9, 0.4, 0.07, X + 2.6, 0.82, 5.25, m.woodL, 1); back(X, { cols: ["#8fb0c2", "#77a08e", "#668c56"], y0: 280, dy: 60, snow: 1 }); }
  // ================= THAILAND =================
  { const X = TH, z = TSHOP.z; ground(X, m.pave, 2.4); const W = TSHOP.w; for (const s of [-1, 1]) bx(1.5, 3.2, 0.5, X + s * (W / 2 + 0.75), 1.6, z + 0.2, m.teal, 3); bx(W + 3, 1.05, 0.5, X, 2.72, z + 0.2, m.teal, 3); bx(W + 0.1, 2.4, 0.1, X, 1.2, z + 1.8, m.plY, 2); for (const s of [-1, 1]) bx(0.1, 2.4, 1.6, X + s * (W / 2 + 0.05), 1.2, z + 1.1, m.plY, 2);
    for (let r = 0; r < 3; r++) { bx(W, 0.05, 0.3, X, 0.7 + r * 0.5, z + 1.6, m.white, 1); for (let i = 0; i < 6; i++) pot(X - 1.05 + i * 0.42, z + 1.58, 0.55, 0.72 + r * 0.5); } H.tshut = bx(W, 1, 0.08, X, 10, z - 0.02, m.shutG, 1.6);
    const aw = bx(W + 2.4, 0.05, 1.3, X, 3.62, z - 0.6, m.awT, 1); aw.rotation.x = -0.4; for (let i = 0; i < 9; i++) sph(0.06, X - 2.2 + i * 0.55, 3.3 - 0.1 * Math.sin(i / 8 * 3.14), z - 1.2, m.lamp);
    // palms + a stepped gilded temple roof
    for (const [x, zz, h] of [[X + 3.6, 5.4, 5.2], [X - 3.9, 5.6, 6], [X + 7, 10, 7.4], [X - 7.6, 11, 7], [X - 11, 16, 8]]) { const t = cyl(0.1, 0.17, h, x, h / 2, zz, m.woodL, 9); for (let i = 0; i < 9; i++) { const a = i * 0.7, f = sph(0.95, x + Math.cos(a) * 0.85, h - 0.12, zz + Math.sin(a) * 0.85, i % 2 ? m.leaf : m.leafD, 1.1, 0.08, 0.24); f.rotation.set(0, -a, -0.36); } }
    for (const [x, zz, s] of [[X - 3, 26, 1], [X + 12, 32, 1.1]]) { bx(9 * s, 5 * s, 7 * s, x, 2.5 * s, zz, m.white, 3); for (let i = 0; i < 3; i++) for (const k of [-1, 1]) { const r = bx(0.25, (5.6 - i) * s, (8.5 - i * 1.8) * s, x + k * (2.5 - i * 0.45) * s, (6.2 + i * 1.15) * s, zz, i % 2 ? m.gold : m.tileO, 1.4); r.rotation.z = k * 0.78; } cone(0.35 * s, 3.4 * s, x, 11.3 * s, zz, m.gold); }
    pakka(X + 6.8, 8, 4.6, 3, m.plP); pakka(X - 6.9, 8, 4.8, 3, m.plB); for (const x of [X + 2.2, X - 2.2]) pot(x, z - 0.7, 1.5); wires(X, 5.6, 5.4, 5, 14); }
  // ================= GANDAKI =================
  { const X = GD; ground(X, m.grass, 4); flat(150, 3.4, X + 20, 4.6, m.road, 4); for (let i = 0; i < 40; i++) bx(1.2, 0.01, 0.1, X - 40 + i * 3, 0.05, 4.6, m.white, 1, false);
    const lake = at(new THREE.Mesh(new THREE.PlaneGeometry(150, 26).rotateX(-Math.PI / 2), m.water), X, 0.06, 26, "noink"); lake.receiveShadow = true;
    const hill = (x, z, r, n, s = 1) => { for (let i = 0; i < n; i++) { const rr = r * (1 - i / (n + 0.6)), o = cyl(rr * 0.97, rr, 1.05 * s, x + 0.5 * Math.sin(i * 1.4), 0.5 * s + i * 1.05 * s, z + 0.4 * Math.cos(i), [gmA, gmB, gmC][i % 3], 30); o.scale.z = 0.72; o.castShadow = false; } };
    hill(X + 15, 48, 19, 13); hill(X - 17, 50, 21, 15); hill(X + 38, 60, 26, 18); hill(X - 42, 62, 26, 17); hill(X - 1, 74, 22, 9); hill(X + 62, 50, 22, 14);
    for (const [x, y, z, s] of [[X + 11, 3.2, 38, 0.8], [X - 13, 4.2, 38, 0.9], [X + 4.5, 0, 11.6, 0.9], [X - 6, 0, 12, 0.9]]) farmhouse(x, y, z, s); for (const [x, z, s] of [[X + 6, 8.6, 1.3], [X - 5.8, 8, 1.4], [X + 32, 9, 1.4], [X + 46, 9, 1.5], [X + 52, 8, 1.2], [X + 26, 8, 1.3]]) tree(x, z, s);
    for (let i = 0; i < 4; i++) { const b = sph(0.7, X - 9 + i * 5, 0.16, 18 + 1.5 * (i % 2), [m.red, m.blue, m.plY, m.teal][i], 1.3, 0.35, 0.45); }
    for (const s of [-1, 1]) cyl(0.06, 0.07, 3.7, SCROLL[0] + s * 1.18, 1.85, SCROLL[2] + 0.12, m.woodL, 10); flags(X - 5.5, 4.6, 9, X + 6, 4.4, 9, 15);
    // the sign on the road + a parked bus
    const R = RULE; for (const s of [-1, 1]) cyl(0.055, 0.06, 2.7, R[0] + s * 0.72, 1.35, R[2] + 0.1, m.steel, 10);
    { const bz = 8.4, bX = R[0] - 6.2; bx(5.4, 1.9, 2, bX, 1.55, bz, m.blue, 3); bx(5.5, 0.3, 2.05, bX, 1.15, bz, m.plY, 3); for (let i = 0; i < 5; i++) bx(0.8, 0.62, 0.06, bX - 2 + i, 1.95, bz - 1.01, m.black, 1); bx(5.3, 0.18, 1.8, bX, 2.6, bz, m.white, 2); for (const s of [-1.7, 1.7]) { const w = cyl(0.42, 0.42, 0.3, bX + s, 0.42, bz - 0.95, m.black, 18); w.rotation.x = Math.PI / 2; } for (let i = 0; i < 4; i++) bx(0.7, 0.4, 0.8, bX - 1.6 + i, 2.88, bz, [m.red, m.woodL, m.teal, m.clay][i], 1); }
    back(X, { cols: ["#9dbccc", "#86aca0", "#749c68"], y0: 300, dy: 60, snow: 1, main: 10, peaks: 22 }); back(X + 40 + 420, { cols: ["#9dbccc", "#86aca0", "#749c68"], y0: 300, dy: 60, snow: 1, peaks: 24 }, 212); }
  // ================= ARCHIVE =================
  { const X = AR; bx(12, 0.2, 14, X, -0.1, 4, m.wood, 1.4, false); bx(12, 4.2, 0.3, X, 2.1, 8.2, m.plB, 3, false); bx(12, 0.2, 14, X, 4.2, 4, m.woodDk, 2, false); for (const s of [-1, 1]) bx(0.3, 4.2, 14, X + s * 5.6, 2.1, 4, m.plB, 3, false);
    const shelf = (x, z, w, ry) => { const g = []; for (let r = 0; r < 6; r++) { g.push(bx(w, 0.05, 0.42, x, 0.12 + r * 0.6, z, m.woodDk, 1)); if (r < 5) g.push(bx(w - 0.08, 0.46, 0.3, x, 0.38 + r * 0.6, z + 0.02, m.files, 1.05)); } for (const s of [-1, 1]) g.push(bx(0.07, 3.2, 0.44, x + s * w / 2, 1.6, z, m.woodDk, 1)); };
    for (let i = 0; i < 5; i++) shelf(X - 4.2 + i * 2.1, 7.6, 2.0); for (const s of [-1, 1]) shelf(X + s * 3.6, 5.6, 1.9);
    bx(2.5, 0.09, 1.0, X, DESK.y - 0.05, DESK.z, m.wood, 1); bx(2.4, 0.68, 0.06, X, 0.35, DESK.z - 0.44, m.wood, 1); for (const d of [-0.78, 0, 0.78]) { bx(0.66, 0.46, 0.03, X + d, 0.36, DESK.z - 0.48, m.woodL, 1); } for (let i = 0; i < 7; i++) bx(0.42, 0.06, 0.32, X - 0.92 + 0.02 * (i % 3), DESK.y + 0.03 + i * 0.062, DESK.z + 0.1, [m.clay, m.plC, m.teal, m.plY][i % 4], 1);
    cyl(0.12, 0.14, 0.03, X + 0.92, DESK.y + 0.02, DESK.z, m.brass, 18); cyl(0.014, 0.014, 0.52, X + 0.92, DESK.y + 0.28, DESK.z, m.brass, 8); const sh = cyl(0.07, 0.19, 0.17, X + 0.86, DESK.y + 0.58, DESK.z, m.leafD, 20); sph(0.055, X + 0.86, DESK.y + 0.5, DESK.z, m.lamp); }
  return H;
};

export const applyWorld = (H, w, f) => {
  H.lamps.forEach((l, i) => { const s = w.lamps?.[i]; if (!s) { l.intensity = 0; return; } l.position.set(...s.pos); l.color.set(s.col); l.intensity = s.i; l.distance = s.d ?? 12; });
  const t = w.tilt ?? 0; H.beam.rotation.z = t; H.pans.forEach((g, i) => { const s = i ? -1 : 1; g.position.set(SCALE.x + s * SCALE.arm * Math.cos(t), SCALE.beamY + s * SCALE.arm * Math.sin(t), SCALE.z); });
  const by = w.bookY ?? 9; for (const b of [H.book, H.pages]) { b.position.y = by + 0.33; b.visible = by < 8; }
  H.pole.position.x = w.signX ?? RSIGN[0];
  const roll = (mesh, S, k) => { const h = Math.max(0.03, S.h * k); mesh.scale.y = h; mesh.position.y = S.h - h / 2; };
  roll(H.shutter, SHOP, w.shut ?? 0.03); roll(H.tshut, TSHOP, w.tshut ?? 1);
  H.goldpile.scale.y = 0.01 + 0.5 * (w.gold ?? 0);
};
