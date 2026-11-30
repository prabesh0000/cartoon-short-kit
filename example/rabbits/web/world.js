// World for "rabbits" (England 1726). Places far apart on one ground:
//  COTTAGE (0,0,0): Mary's candlelit room, timber-framed plaster, hearth, leaded window, doorway, table + candle.
//  VILLAGE (-100,0,0): Godalming lane at dusk: thatched cottages, trees, fences, the date board, a signpost to London.
//  ROYAL (200,0,0): the King's chamber: red damask, gold pilasters, drapes, candelabra, a throne on a dais.
//  LONDON (100,0,0): the night-blue room where Mary is watched: panelled walls, a tall window, a bed, a pedestal.
//  STAIRS (130,0,0): a narrow stairwell rising to her door. Cut-away cards live in the void at x 300 / 400.
import { Pen, drawDateR } from "./toon.js";
const rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mkc = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); return c; };
const ct = (THREE, c, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; return t; };
const cardTex = (w, h, fn) => mkc(w, h, (g) => { g.lineJoin = g.lineCap = "round"; fn(new Pen(g)); });
const plaster = (base, dirt = "90,70,50") => mkc(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 80; i++) { g.fillStyle = `rgba(${rnd(i) > 0.5 ? "255,250,235" : dirt},0.08)`; g.beginPath(); g.arc(rnd(i + 1) * w, rnd(i + 2) * h, 8 + 26 * rnd(i + 3), 0, 6.3); g.fill(); } });
const thatch = () => mkc(256, 256, (g, w, h) => { g.fillStyle = "#b08a4a"; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const x = rnd(i) * w, y = rnd(i + 5) * h; g.strokeStyle = `hsl(${36 + 8 * rnd(i + 2)},${40 + 20 * rnd(i + 3)}%,${30 + 30 * rnd(i + 4)}%)`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3 * (rnd(i + 6) - 0.5), y + 14 + 10 * rnd(i + 7)); g.stroke(); }
  for (let r = 0; r < 6; r++) { g.fillStyle = "rgba(60,40,20,0.25)"; g.fillRect(0, r * 43 + 38, w, 5); } });
const damask = () => mkc(256, 256, (g, w, h) => { g.fillStyle = "#7a1e26"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(230,170,90,0.22)"; for (const [x, y] of [[64, 64], [192, 192], [192, 64], [64, 192]]) { g.beginPath(); g.ellipse(x, y, 22, 40, 0, 0, 6.3); g.fill(); g.beginPath(); g.ellipse(x, y, 40, 14, 0, 0, 6.3); g.fill(); } });
const panel = (base) => mkc(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(0,0,0,0.3)"; g.lineWidth = 6; g.strokeRect(24, 24, w - 48, h - 48); g.strokeStyle = "rgba(255,255,255,0.12)"; g.lineWidth = 3; g.strokeRect(32, 32, w - 64, h - 64); });
const checker = () => mkc(256, 256, (g, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? "#2a2028" : "#e8e0d0"; g.fillRect(i * 64, j * 64, 64, 64); } });
const leaded = (lit) => mkc(256, 320, (g, w, h) => { g.fillStyle = lit ? "#ffb24a" : "#2a3e7a"; g.fillRect(0, 0, w, h); if (!lit) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#4a5aa0"); gr.addColorStop(1, "#e88a5a"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
  g.strokeStyle = "#2a2020"; g.lineWidth = 5; for (let i = -8; i < 12; i++) { g.beginPath(); g.moveTo(i * 40, 0); g.lineTo(i * 40 + h, h); g.stroke(); g.beginPath(); g.moveTo(i * 40, 0); g.lineTo(i * 40 - h, h); g.stroke(); } g.lineWidth = 16; g.strokeRect(0, 0, w, h); });
const nightWin = () => mkc(300, 600, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0a1440"); gr.addColorStop(1, "#2a3a7a"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = "#fff6d8"; g.beginPath(); g.arc(200, 120, 34, 0, 6.3); g.fill(); g.fillStyle = "#0c1028"; g.fillRect(0, 470, w, 130); g.beginPath(); g.arc(120, 470, 60, Math.PI, 0); g.fill(); g.fillRect(114, 380, 12, 40); for (let i = 0; i < 6; i++) g.fillRect(i * 52, 430 - 30 * rnd(i), 40, 60);
  g.fillStyle = "#ffcf7a"; for (let i = 0; i < 9; i++) g.fillRect(10 + rnd(i + 3) * 270, 490 + rnd(i + 9) * 80, 6, 8); g.strokeStyle = "#e8e0d0"; g.lineWidth = 10; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); });
const flat = (geo) => { const g = geo.toNonIndexed(); g.computeVertexNormals(); return g; };

export const COTTAGE = [0, 0, 0], VILLAGE = [-100, 0, 0], ROYAL = [200, 0, 0], LONDON = [100, 0, 0], STAIRS = [130, 0, 0];
export const MARY_SEAT = [-0.98, 0, -1.2], TABLE = [-0.05, 0, -0.85], CANDLE = [0.38, 0.86, -0.72], HEARTH = [2.75, 0, -1.0], DOORWAY = [1.9, 0, -2.45];
export const TOFT_HOUSE = [-100, 0, -6], DATE_POST = [-101.75, 0, -2.6], SIGN = [-86, 0, -2.4];
export const BED = [98.6, 0, -1.6], PEDESTAL = [101.3, 0, -0.6];
export const THRONE = [200.6, 0.45, -2.2];

export const buildWorld = (C) => {
  const { THREE, add, tbox, toon, tex, P } = C;
  const H = { lamps: C.lampLights, smoke: [] };
  const T = (c, rx = 1, ry = 1) => ct(THREE, c, rx, ry);
  const box = (w, h, d, m, x, y, z, tile = 1, kind = "world") => { const b = add(tbox(w, h, d, m, tile), kind); b.position.set(x, y, z); return b; };
  const wallBox = (...a) => { const b = box(...a); b.castShadow = false; return b; };
  const mats = { floorW: toon(0xffffff, tex("floorR", () => P.wood("#6a4428"))), wood: toon(0xffffff, tex("woodR", () => P.wood("#5a3820"))), woodL: toon(0xffffff, tex("woodRL", () => P.wood("#8a5a32"))),
    beam: toon(0x3a2416), plasterC: toon(0xffffff, T(plaster("#d8c49a"), 2, 1)), thatch: toon(0xffffff, T(thatch(), 3, 2)), whitewash: toon(0xffffff, T(plaster("#efe6d2"), 2, 1)),
    grass: toon(0xffffff, T(P.grass("#6a8a3a"), 40, 40)), lane: toon(0xffffff, T(P.dirt("#a8865a"), 6, 30)), stone: toon(0xffffff, T(P.stone("#8a847a"), 2, 2)), brick: toon(0xffffff, T(P.brick("#9a4a32"), 1, 2)),
    leaf: toon(0x3a6a34), leaf2: toon(0x4a7a3a), trunk: toon(0x4a3020), fire: new THREE.MeshBasicMaterial({ color: 0xffa040, fog: false }), ember: new THREE.MeshBasicMaterial({ color: 0xff5a20, fog: false }),
    damask: toon(0xffffff, T(damask(), 3, 2)), gold: toon(0xe2b33c), red: toon(0xa8202c), checker: toon(0xffffff, T(checker(), 4, 4)), panelN: toon(0xffffff, T(panel("#34507a"), 4, 2)), linen: toon(0xf2ecdc), quilt: toon(0x4a6a9a),
    dark: toon(0x241c20), pot: toon(0xb8582e), pewter: toon(0x9aa0a8), cream: toon(0xf2e6c8), bulb: new THREE.MeshBasicMaterial({ color: 0xffd890, fog: false }) };

  // ===== ground for the whole world (grass), the lane in the village =====
  { const g = new THREE.PlaneGeometry(900, 900); g.rotateX(-Math.PI / 2); const m = add(new THREE.Mesh(g, mats.grass)); m.castShadow = false; m.position.y = -0.01; }

  // ===== COTTAGE =====
  { const [x0, , z0] = COTTAGE;
    wallBox(6.4, 0.1, 5.4, mats.floorW, x0, -0.04, z0 - 0.4, 1.2);
    { const dx = DOORWAY[0], a = dx - 0.5, b = dx + 0.5; wallBox(a + 3.2, 3.0, 0.2, mats.plasterC, x0 + (a - 3.2) / 2, 1.5, z0 - 2.6, 1); wallBox(3.2 - b, 3.0, 0.2, mats.plasterC, x0 + (b + 3.2) / 2, 1.5, z0 - 2.6, 1); wallBox(1.0, 0.85, 0.2, mats.plasterC, x0 + dx, 2.575, z0 - 2.6, 1); }
    wallBox(0.2, 3.0, 5.4, mats.plasterC, x0 - 3.1, 1.5, z0 - 0.4, 1); wallBox(0.2, 3.0, 5.4, mats.plasterC, x0 + 3.1, 1.5, z0 - 0.4, 1);
    wallBox(6.4, 0.12, 5.4, mats.wood, x0, 3.02, z0 - 0.4, 1);
    // timber frame on the back + side walls
    for (const x of [-2.9, -1.95, -0.6, 0.85, 2.95]) box(0.16, 3.0, 0.08, mats.beam, x0 + x, 1.5, z0 - 2.48);
    for (const y of [0.35, 1.55]) box(4.6, 0.14, 0.08, mats.beam, x0 - 0.8, y, z0 - 2.48); box(6.2, 0.14, 0.08, mats.beam, x0, 2.85, z0 - 2.48);
    for (const [a, b] of [[-2.9, -1.95]]) { const d = box(Math.hypot(b - a, 1.2), 0.12, 0.06, mats.beam, x0 + (a + b) / 2, 2.2, z0 - 2.46); d.rotation.z = Math.atan2(1.2, b - a) * (a < 0 ? 1 : -1); }
    for (const z of [-2.0, -0.6, 0.8]) { box(0.08, 3.0, 0.16, mats.beam, x0 - 2.98, 1.5, z0 + z); box(0.08, 3.0, 0.16, mats.beam, x0 + 2.98, 1.5, z0 + z); }
    for (const z of [-2.2, -1.0, 0.2, 1.4]) box(6.2, 0.18, 0.2, mats.beam, x0, 2.9, z0 + z);
    // the doorway (dark passage behind, a faint cool light)
    { const dx = DOORWAY[0];       box(0.12, 2.25, 0.14, mats.beam, x0 + dx - 0.56, 1.12, z0 - 2.44); box(0.12, 2.25, 0.14, mats.beam, x0 + dx + 0.56, 1.12, z0 - 2.44); box(1.24, 0.14, 0.14, mats.beam, x0 + dx, 2.25, z0 - 2.44);
      wallBox(1.2, 2.4, 0.1, mats.whitewash, x0 + dx, 1.2, z0 - 5.4); wallBox(0.1, 2.4, 2.9, mats.whitewash, x0 + dx - 0.6, 1.2, z0 - 3.95); wallBox(0.1, 2.4, 2.9, mats.whitewash, x0 + dx + 0.6, 1.2, z0 - 3.95); wallBox(1.2, 0.1, 2.9, mats.floorW, x0 + dx, 0.0, z0 - 3.95); }
    // leaded window with the dusk outside
    { const w = add(new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.15), new THREE.MeshBasicMaterial({ map: T(leaded(false)), fog: false })), "noink"); w.position.set(x0 - 0.95, 1.75, z0 - 2.47); box(1.2, 0.1, 0.2, mats.beam, x0 - 0.95, 1.12, z0 - 2.4); }
    // hearth on the right wall: stone surround, fire, pot on a hook
    { const hx = x0 + 2.85, hz = z0 + HEARTH[2]; box(0.5, 1.4, 1.6, mats.stone, hx, 0.7, hz); const opn = add(new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.8), new THREE.MeshBasicMaterial({ color: 0x140a06 })), "noink"); opn.position.set(hx - 0.26, 0.45, hz); opn.rotation.y = -Math.PI / 2;
      box(0.3, 1.6, 1.0, mats.brick, hx + 0.05, 2.2, hz); box(0.7, 0.12, 1.9, mats.beam, hx - 0.1, 1.45, hz);
      for (let i = 0; i < 3; i++) { const l = add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 6), mats.trunk)); l.position.set(hx - 0.35, 0.1, hz - 0.15 + 0.15 * i); l.rotation.x = Math.PI / 2; }
      H.fire = []; for (let i = 0; i < 4; i++) { const f = add(new THREE.Mesh(new THREE.ConeGeometry(0.09 + 0.03 * (i % 2), 0.35, 6), i % 2 ? mats.fire : mats.ember), "noink"); f.position.set(hx - 0.36, 0.3, hz - 0.2 + 0.13 * i); H.fire.push(f); }
      const pot = add(new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8), mats.dark)); pot.position.set(hx - 0.36, 0.62, hz); H.hearthGlow = [hx - 0.6, 0.5, hz]; }
    // table + bench + candle stick (3D) + bowl, bread, jug
    { const [tx, , tz] = TABLE; box(1.3, 0.07, 0.75, mats.woodL, x0 + tx, 0.78, z0 + tz, 0.6); for (const [a, b] of [[-0.55, -0.3], [0.55, -0.3], [-0.55, 0.3], [0.55, 0.3]]) box(0.07, 0.76, 0.07, mats.wood, x0 + tx + a, 0.38, z0 + tz + b, 0.5);
      const bowl = add(new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 6, 0, 6.3, Math.PI / 2, Math.PI / 2), mats.pot)); bowl.position.set(x0 + tx - 0.35, 0.9, z0 + tz + 0.05); bowl.rotation.x = Math.PI;
      const jug = add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.24, 12), mats.pewter)); jug.position.set(x0 + tx + 0.45, 0.94, z0 + tz - 0.15);
      const bread = add(new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 6), toon(0xc8883a))); bread.scale.set(1.4, 0.6, 1); bread.position.set(x0 + tx - 0.05, 0.86, z0 + tz - 0.2);
      const cs = add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.04, 12), mats.gold)); cs.position.set(CANDLE[0], 0.84, CANDLE[2]); const cw = add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.2, 10), mats.cream)); cw.position.set(CANDLE[0], 0.95, CANDLE[2]); }
    // Mary's chair, shelves with pots, hanging herbs, a broom, a rug, a spinning wheel
    { const [mx, , mz] = MARY_SEAT; box(0.55, 0.06, 0.5, mats.woodL, x0 + mx, 0.45, z0 + mz - 0.05, 0.5); box(0.55, 0.7, 0.06, mats.wood, x0 + mx, 0.8, z0 + mz - 0.3, 0.5); for (const [a, b] of [[-0.24, -0.27], [0.24, -0.27], [-0.24, 0.17], [0.24, 0.17]]) box(0.05, 0.45, 0.05, mats.wood, x0 + mx + a, 0.22, z0 + mz + b, 0.5); }
    for (const y of [1.1, 1.65]) { box(1.3, 0.05, 0.3, mats.wood, x0 - 2.3, y, z0 - 2.32, 0.5); for (let i = 0; i < 4; i++) { const pt = add(new THREE.Mesh(new THREE.CylinderGeometry(0.07 + 0.02 * (i % 2), 0.06, 0.18 + 0.06 * (i % 3), 10), [mats.pot, mats.pewter, mats.cream, mats.pot][i])); pt.position.set(x0 - 2.8 + i * 0.32, y + 0.12, z0 - 2.32); } }
    for (let i = 0; i < 5; i++) { const hb = add(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.25, 5), i % 2 ? mats.leaf : mats.leaf2)); hb.rotation.x = Math.PI; hb.position.set(x0 - 2.6 + i * 0.2, 2.65, z0 - 2.3); }
    { const rug = add(new THREE.Mesh(new THREE.CircleGeometry(0.75, 24), toon(0x5a3226)), "noink"); rug.rotation.x = -Math.PI / 2; rug.scale.set(1.4, 1, 1); rug.position.set(x0 - 0.2, 0.012, z0 - 0.4); }
    { const br = add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.4, 6), mats.wood)); br.position.set(x0 + 2.6, 0.7, z0 - 2.3); br.rotation.z = 0.2; const bh = add(new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.4, 8), toon(0xb08a4a))); bh.position.set(x0 + 2.73, 0.15, z0 - 2.3); }
    { const sw = add(new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.03, 6, 24), mats.wood)); sw.position.set(x0 - 2.5, 0.75, z0 - 0.3); sw.rotation.y = 1.2; box(0.5, 0.06, 0.15, mats.wood, x0 - 2.5, 0.35, z0 - 0.3, 0.5); }
  }

  // ===== VILLAGE (Godalming, dusk) =====
  { const [vx, , vz] = VILLAGE; const lane = add(new THREE.Mesh(new THREE.PlaneGeometry(60, 3.4), mats.lane)); lane.rotation.x = -Math.PI / 2; lane.position.set(vx + 10, 0.005, vz); lane.castShadow = false;
    const cottage = (x, z, w, d, ry, lit, id) => { const g = new THREE.Group(); const body = add(tbox(w, 2.4, d, mats.whitewash, 1), "world", g); body.position.y = 1.2;
      for (const s of [-1, 1]) { const bm = add(tbox(0.12, 2.4, 0.08, mats.beam, 0.5), "world", g); bm.position.set(s * (w / 2 - 0.1), 1.2, d / 2 + 0.03); }
      const bmh = add(tbox(w, 0.12, 0.08, mats.beam, 0.5), "world", g); bmh.position.set(0, 1.3, d / 2 + 0.03);
      const sh = new THREE.Shape(); sh.moveTo(-w / 2 - 0.4, 0); sh.lineTo(0, 1.9); sh.lineTo(w / 2 + 0.4, 0); sh.lineTo(-w / 2 - 0.4, 0);
      const rg = new THREE.ExtrudeGeometry(sh, { depth: d + 0.7, bevelEnabled: false }); rg.translate(0, 2.35, -(d + 0.7) / 2); const rf = add(new THREE.Mesh(rg, mats.thatch), "world", g);
      const ch = add(tbox(0.45, 1.6, 0.45, mats.brick, 0.5), "world", g); ch.position.set(w / 2 - 0.5, 3.5, -0.3);
      for (const [wx, li] of [[-w / 4, lit], [w / 4, false]]) { const wn = add(new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.7), new THREE.MeshBasicMaterial({ map: T(leaded(li)), fog: false })), "noink", g); wn.position.set(wx, 1.45, d / 2 + 0.02); }
      const dr = add(tbox(0.7, 1.55, 0.06, mats.wood, 0.5), "world", g); dr.position.set(w / 4 + 0.1 > 0 ? 0.05 : 0, 0.78, d / 2 + 0.03);
      g.position.set(x, 0, z); g.rotation.y = ry; C.scene.add(g); H.smoke.push([x + Math.cos(ry) * (w / 2 - 0.5), 4.4, z - Math.sin(ry) * (w / 2 - 0.5)]); };
    cottage(TOFT_HOUSE[0], TOFT_HOUSE[2], 4.4, 3.2, 0, true, 0); cottage(vx - 7, vz - 6.5, 4, 3, 0.1, false, 1); cottage(vx + 7.5, vz - 6.2, 4.6, 3, -0.08, true, 2);
    cottage(vx - 6, vz + 6.5, 4.2, 3, Math.PI, true, 3); cottage(vx + 6, vz + 7, 4, 3, Math.PI + 0.1, false, 4); cottage(vx + 16, vz - 6, 4, 3, 0, false, 5); cottage(vx - 15, vz - 6.3, 4.4, 3, 0.05, true, 6);
    for (let i = 0; i < 16; i++) { const x = vx - 22 + i * 3.2 + 1.2 * rnd(i), z = vz - 11 - 4 * rnd(i + 3), hgt = 3 + 2.5 * rnd(i + 7); const tr = add(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, hgt * 0.5, 6), mats.trunk)); tr.position.set(x, hgt * 0.25, z);
      const cr = add(new THREE.Mesh(flat(new THREE.IcosahedronGeometry(1.2 + 0.8 * rnd(i + 2), 0)), i % 2 ? mats.leaf : mats.leaf2)); cr.position.set(x, hgt * 0.5 + 0.9, z); }
    for (let i = 0; i < 26; i++) { const x = vx - 14 + i * 1.2; for (const z of [vz - 2.2, vz + 2.2]) { if (Math.abs(x - TOFT_HOUSE[0]) < 1.2 && z < vz) continue; const pst = add(tbox(0.08, 0.7, 0.08, mats.wood, 0.5)); pst.position.set(x, 0.35, z); const rl = add(tbox(1.2, 0.06, 0.04, mats.woodL, 0.5)); rl.position.set(x + 0.6, 0.55, z); } }
    // the date board on a post with an arm
    { const [px, , pz] = DATE_POST; box(0.14, 3.0, 0.14, mats.wood, px, 1.5, pz, 0.5); box(1.3, 0.1, 0.1, mats.wood, px + 0.6, 2.9, pz, 0.5); H.dateAt = [px + 0.75, 2.85, pz]; }
    // the signpost to London
    { const [sx, , sz] = SIGN; box(0.12, 2.2, 0.12, mats.wood, sx, 1.1, sz, 0.5); const sg = add(new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.34), toon(0xffffff, T(cardTex(520, 136, (p) => { p.poly([[4, 4], [440, 4], [516, 68], [440, 132], [4, 132]], "#7a4a26", 6); p.g.font = "bold 70px 'Avenir Next', sans-serif"; p.g.fillStyle = "#f2dca8"; p.g.textAlign = "center"; p.g.fillText("LONDON", 230, 92); })))), "noink");
      sg.position.set(sx + 0.55, 1.85, sz + 0.08); }
    for (let i = 0; i < 9; i++) { const a = -1.25 + i * 0.22, m = add(new THREE.Mesh(flat(new THREE.ConeGeometry(70 + 30 * rnd(i), 18 + 10 * rnd(i + 2), 7)), toon(i % 2 ? 0x5a7a5a : 0x6a8a68))); m.position.set(vx + 220 * Math.sin(a), 0, -220 * Math.cos(a)); m.castShadow = false; }
  }

  // ===== ROYAL chamber =====
  { const [rx, , rz] = ROYAL; wallBox(8, 0.1, 7, mats.checker, rx, -0.04, rz - 0.5, 1); wallBox(8, 4.5, 0.2, mats.damask, rx, 2.25, rz - 3.6, 1); wallBox(0.2, 4.5, 7, mats.damask, rx - 4, 2.25, rz - 0.5, 1); wallBox(0.2, 4.5, 7, mats.damask, rx + 4, 2.25, rz - 0.5, 1);
    for (const x of [-3.4, -1.6, 1.6, 3.4]) { box(0.3, 4.5, 0.2, mats.gold, rx + x, 2.25, rz - 3.45, 0.5); }
    box(3.0, 0.45, 2.0, mats.red, rx + 0.6, 0.22, rz - 2.4, 1); box(3.2, 0.06, 2.2, mats.gold, rx + 0.6, 0.46, rz - 2.4, 1);
    const th = new THREE.Group(); const seat = add(tbox(1.0, 0.5, 0.8, mats.red, 0.5), "world", th); seat.position.y = 0.25; const back = add(tbox(1.1, 1.8, 0.15, mats.red, 0.5), "world", th); back.position.set(0, 1.1, -0.4);
    const top = add(new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 6, 0, 6.3, 0, Math.PI / 2), mats.gold), "world", th); top.position.set(0, 2.0, -0.4); for (const s of [-1, 1]) { const arm = add(tbox(0.12, 0.6, 0.8, mats.gold, 0.5), "world", th); arm.position.set(s * 0.55, 0.55, 0); }
    th.position.set(THRONE[0], THRONE[1], THRONE[2] - 0.2); C.scene.add(th);
    for (const s of [-1, 1]) { const dr = add(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.7, 4.3, 12, 1, true, 0, Math.PI), toon(0x5a1018, null, { side: THREE.DoubleSide }))); dr.position.set(rx + 0.6 + s * 1.9, 2.15, rz - 3.3); dr.rotation.y = Math.PI; }
    H.royalCandles = []; for (const [x, z] of [[-1.4, -2.2], [2.6, -2.2], [-3.2, -1.0]]) { const st = add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.12, 1.6, 8), mats.gold)); st.position.set(rx + x, 0.8, rz + z);
      for (const dx of [-0.18, 0, 0.18]) { const c = add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.18, 8), mats.cream)); c.position.set(rx + x + dx, 1.68, rz + z); H.royalCandles.push([rx + x + dx, 1.84, rz + z]); } box(0.5, 0.04, 0.06, mats.gold, rx + x, 1.6, rz + z, 0.5); }
    for (let i = 0; i < 2; i++) { const w = add(new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.2), new THREE.MeshBasicMaterial({ map: T(nightWin()), fog: false })), "noink"); w.position.set(rx - 3.89, 2.2, rz - 2.2 + i * 2.2); w.rotation.y = Math.PI / 2; }
    const rug = add(new THREE.Mesh(new THREE.PlaneGeometry(2.2, 6), toon(0x8a1a24)), "noink"); rug.rotation.x = -Math.PI / 2; rug.position.set(rx + 0.6, 0.015, rz + 0.5); }

  // ===== LONDON room (night) =====
  { const [lx, , lz] = LONDON; wallBox(8, 0.1, 6.5, mats.floorW, lx, -0.04, lz - 0.3, 1.2); wallBox(8, 3.6, 0.2, mats.panelN, lx, 1.8, lz - 3.2, 1); wallBox(0.2, 3.6, 6.5, mats.panelN, lx - 4, 1.8, lz - 0.3, 1); wallBox(0.2, 3.6, 6.5, mats.panelN, lx + 4, 1.8, lz - 0.3, 1);
    box(8, 0.2, 0.1, mats.cream, lx, 0.1, lz - 3.08); box(8, 0.12, 0.1, mats.cream, lx, 3.3, lz - 3.08);
    const wn = add(new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.3), new THREE.MeshBasicMaterial({ map: T(nightWin()), fog: false })), "noink"); wn.position.set(lx - 1.0, 1.85, lz - 3.08);
    const [bx, , bz] = BED; box(1.5, 0.45, 2.3, mats.wood, bx, 0.225, bz, 0.6); box(1.6, 1.4, 0.12, mats.wood, bx, 0.7, bz - 1.15, 0.6); box(1.4, 0.18, 2.1, mats.linen, bx, 0.54, bz + 0.05, 0.6);
    for (const s of [-1, 1]) { const p = add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 8), mats.wood)); p.position.set(bx + s * 0.75, 1.2, bz - 1.15); }
    box(1.6, 0.08, 0.1, mats.wood, bx, 2.4, bz - 1.15, 0.6); H.quilt = box(1.42, 0.12, 1.5, mats.quilt, bx, 0.66, bz + 0.3, 0.6);
    box(0.5, 0.6, 0.45, mats.wood, bx + 1.1, 0.3, bz - 0.8, 0.5); const cn = add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.2, 8), mats.cream)); cn.position.set(bx + 1.1, 0.7, bz - 0.8); H.londonCandle = [bx + 1.1, 0.86, bz - 0.8];
    const [px, , pz] = PEDESTAL; const pd = add(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.85, 16), toon(0xe8e0d0))); pd.position.set(px, 0.425, pz); const pt = add(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.07, 16), mats.gold)); pt.position.set(px, 0.88, pz); H.pedestal = [pd, pt];
    for (let i = 0; i < 3; i++) { const fr = add(tbox(0.7, 0.9, 0.04, mats.gold, 0.5)); fr.position.set(lx + 1.2 + i * 1.0, 2.0, lz - 3.06); const pic = add(new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.74), toon([0x5a6a4a, 0x6a4a3a, 0x3a4a6a][i])), "noink"); pic.position.set(lx + 1.2 + i * 1.0, 2.0, lz - 3.03); }
    { const ch = add(tbox(0.6, 0.08, 0.55, mats.woodL, 0.5)); ch.position.set(lx + 3.0, 0.45, lz - 1.6); }
  }

  // ===== STAIRS (a narrow stairwell rising toward -z to her door) =====
  { const [sx, , sz] = STAIRS; for (let i = 0; i < 11; i++) { const s = box(1.4, 0.24 * (i + 1), 0.32, mats.wood, sx, 0.12 * (i + 1), sz + 1.6 - 0.32 * i, 0.5); s.castShadow = false; }
    wallBox(1.4, 0.1, 2.0, mats.floorW, sx, 2.6, sz - 2.9, 1); wallBox(0.2, 6, 7, mats.panelN, sx - 0.8, 2.4, sz - 0.6, 1); wallBox(0.2, 6, 7, mats.panelN, sx + 0.8, 2.4, sz - 0.6, 1); wallBox(1.6, 6, 0.2, mats.panelN, sx, 2.4, sz - 3.9, 1);
    const dr = box(0.9, 2.0, 0.08, mats.wood, sx, 3.65, sz - 3.78, 0.5); H.stairDoor = dr; const knob = add(new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), mats.gold)); knob.position.set(sx + 0.3, 3.55, sz - 3.72);
    for (let i = 0; i < 11; i++) { const bal = add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 6), mats.wood)); bal.position.set(sx + 0.62, 0.24 * (i + 1) + 0.45, sz + 1.6 - 0.32 * i); }
    const rail = add(tbox(0.06, 0.06, 3.9, mats.woodL, 0.5)); rail.position.set(sx + 0.62, 2.2, sz - 0.0); rail.rotation.x = Math.atan2(2.64, 3.52);
    H.sconce = [sx - 0.62, 2.9, sz - 1.4]; box(0.1, 0.22, 0.1, mats.gold, sx - 0.66, 2.7, sz - 1.4, 0.5); const sc = add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.16, 8), mats.cream)); sc.position.set(sx - 0.62, 2.85, sz - 1.4); }
  return H;
};

export const applyWorld = (H, w, f) => {
  if (H.lamps) H.lamps.forEach((l, i) => { const s = w.lamps?.[i]; if (!s) { l.intensity = 0; return; } l.position.set(s.pos[0], s.pos[1], s.pos[2]); l.color.set(s.col); l.intensity = s.i; l.distance = s.d ?? 12; });
  if (H.fire) H.fire.forEach((m, i) => { const k = 1 + 0.25 * Math.sin((f ?? 0) * 0.5 + i * 1.7); m.scale.set(1, k, 1); m.position.y = 0.3 + 0.08 * (k - 1); });
  if (H.quilt) { const fl = w.quiltFlat ?? 0; H.quilt.scale.y = 1 + 1.2 * (1 - fl); H.quilt.position.y = 0.66 + 0.06 * (1 - fl); }
};
