// World for "चिया र सुट्टा" (chiya): a Kathmandu street corner around (0,0,0) with a chiya pasal (plaster walls, tin roof,
// sign, shelves of jars, a stove + kettle, counter with glasses), a bench out front, a chalkboard menu, brick houses with carved
// wooden windows, power poles with tangled wires, prayer flags, blue hills. A rooftop at x = -300 (morning, Himalaya) for the
// advice, a dark void at x = 200..500 for the cut-away cards (their light preset paints the backdrop).
import { Pen, drawSignC, drawChalkC, drawLineupT } from "./toon.js";
const rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mkc = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); return c; };
const ct = (THREE, c, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; return t; };
const cardTex = (w, h, fn) => mkc(w, h, (g) => { g.lineJoin = g.lineCap = "round"; fn(new Pen(g)); });

const plaster = (base) => mkc(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${rnd(i) > 0.5 ? "255,250,235" : "90,70,50"},0.08)`; g.beginPath(); g.arc(rnd(i + 1) * w, rnd(i + 2) * h, 8 + 26 * rnd(i + 3), 0, 6.3); g.fill(); }
  g.fillStyle = "rgba(90,70,50,0.25)"; g.fillRect(0, h - 26, w, 26); });
const tinTex = () => mkc(256, 256, (g, w, h) => { for (let i = 0; i < 16; i++) { const gr = g.createLinearGradient(i * 16, 0, i * 16 + 16, 0); gr.addColorStop(0, "#5a7a9a"); gr.addColorStop(0.5, "#9ab4cc"); gr.addColorStop(1, "#4a6a8a"); g.fillStyle = gr; g.fillRect(i * 16, 0, 16, h); }
  for (let i = 0; i < 12; i++) { g.fillStyle = "rgba(160,80,40,0.25)"; g.fillRect(rnd(i) * w, rnd(i + 4) * h, 20 + 30 * rnd(i + 2), 8); } });
const brickTex = () => mkc(512, 512, (g, w, h) => { g.fillStyle = "#8a4a32"; g.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let c = 0; c < 8; c++) { const x = c * 64 + (r % 2) * 32, y = r * 32;
  g.fillStyle = `hsl(${12 + 8 * rnd(r * 9 + c)},${45 + 15 * rnd(r + c)}%,${34 + 10 * rnd(r * 3 + c * 7)}%)`; g.fillRect(x + 2, y + 2, 60, 28); } });
const paveTex = () => mkc(512, 512, (g, w, h) => { g.fillStyle = "#9a8a76"; g.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { g.fillStyle = `hsl(28,${14 + 10 * rnd(r * 8 + c)}%,${46 + 10 * rnd(r + c * 5)}%)`; g.fillRect(c * 64 + 3, r * 64 + 3, 58, 58); }
  for (let i = 0; i < 50; i++) { g.fillStyle = "rgba(60,40,20,0.15)"; g.beginPath(); g.arc(rnd(i) * w, rnd(i + 7) * h, 10 + 20 * rnd(i + 3), 0, 6.3); g.fill(); } });
const windowTex = (lit = false) => mkc(256, 320, (g, w, h) => { g.fillStyle = "#4a2a18"; g.fillRect(0, 0, w, h); g.fillStyle = lit ? "#ffb24a" : "#1a1210"; g.fillRect(40, 60, 176, 220);
  g.strokeStyle = "#7a4a28"; g.lineWidth = 8; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(40 + i * 35, 60); g.lineTo(40 + i * 35, 280); g.stroke(); } for (let j = 0; j < 7; j++) { g.beginPath(); g.moveTo(40, 60 + j * 36); g.lineTo(216, 60 + j * 36); g.stroke(); }
  g.fillStyle = "#6a3a20"; for (let i = 0; i < 9; i++) g.fillRect(10 + i * 27, 10, 18, 40); });
const flagCols = ["#2a5ad0", "#ffffff", "#d0302a", "#2a9a4a", "#e8c43a"];

export const BENCH = [0, 0, -0.75], A_SEAT = [-0.42, 0, -0.5], B_SEAT = [0.46, 0, -0.5], OWNER = [-0.15, 0, -2.45], KETTLE = [1.15, 1.02, -1.95];
export const BULBS = [[-1.1, 2.35, -1.25], [0.3, 2.4, -1.3], [1.4, 2.35, -1.25]], LAMP = [2.2, 4.05, 1.2];
export const BED = [-200, 0, 0];
export const LINEUP = [-4.1, 0, -1.5], SPOT = [-6.1, 0, 0.4];
export const ROOF = [-300, 0, 0], ROOF_SEAT = [-300.2, 0, -0.5];

export const buildWorld = (C) => {
  const { THREE, add, tbox, toon, tex, P } = C;
  const H = { clouds: [], lamps: C.lampLights };
  const T = (c, rx = 1, ry = 1) => ct(THREE, c, rx, ry);
  const flat = (geo) => { const g = geo.toNonIndexed(); g.computeVertexNormals(); return g; };
  const mats = { pave: toon(0x8a94a8, T(paveTex(), 30, 30)), plasterO: toon(0xffffff, T(plaster("#3a7a96"), 2, 1)), plasterB: toon(0xffffff, T(plaster("#2f5a86"), 2, 1)), paintB: toon(0xffffff, T(plaster("#24557a"), 2, 1)), tin: toon(0xffffff, T(tinTex(), 3, 2)),
    brick: toon(0xffffff, T(brickTex(), 2, 2)), wood: toon(0xffffff, tex("woodC", () => P.wood("#7a4a28"))), woodL: toon(0xffffff, tex("woodCL", () => P.wood("#9a6a3a"))), win: toon(0xffffff, T(windowTex(), 1, 1)),
    winLit: new THREE.MeshBasicMaterial({ map: T(windowTex(true), 1, 1), fog: false }), bulb: new THREE.MeshBasicMaterial({ color: 0xffd890, fog: false }), red: toon(0xc8283a), blue: toon(0x2f6fd0), green: toon(0x3a9a4a), yellow: toon(0xe8b83a), cyl: toon(0xc83a2a), metal: toon(0x9aa4b0), tire: toon(0x1a1a1e),
    counter: toon(0xffffff, T(plaster("#b84a3a"), 2, 1)), steel: toon(0xb8bcc4), dark: toon(0x2a2a30), pole: toon(0x8a8a84), hill: toon(0x7a9ac0), hill2: toon(0x9ab4d0), snow: toon(0xf4f6fa), peak: new THREE.MeshBasicMaterial({ color: 0x6a7fae, fog: false }), peakSnow: new THREE.MeshBasicMaterial({ color: 0xf2f4fa, fog: false }),
    roofS: toon(0xffffff, T(plaster("#c8b8a0"), 4, 4)), pot: toon(0xb8582e), leaf: toon(0x4a9a3e), tank: toon(0x2a2a30), glass: toon(0xd8ecf4, null, { transparent: true, opacity: 0.6 }), tea: toon(0xb8692a) };

  // ===== the street =====
  { const g = new THREE.PlaneGeometry(200, 200); g.rotateX(-Math.PI / 2); const m = add(new THREE.Mesh(g, mats.pave)); m.castShadow = false; }
  // the chiya pasal: back + side walls, floor step, tin roof (sloped, overhanging), sign, shelves, stove + kettle, counter with glasses
  { const box = (w, h, d, m, x, y, z, tile = 1) => { const b = add(tbox(w, h, d, m, tile)); b.position.set(x, y, z); return b; };
    box(3.6, 2.7, 0.2, mats.plasterB, 0, 1.35, -3.55); box(0.2, 2.7, 2.2, mats.plasterO, -1.8, 1.35, -2.5); box(0.2, 2.7, 2.2, mats.plasterO, 1.8, 1.35, -2.5);
    box(3.6, 0.12, 2.2, mats.woodL, 0, 0.06, -2.5);
    const roof = box(4.4, 0.06, 3.4, mats.tin, 0, 2.95, -2.1, 2); roof.rotation.x = -0.12;
    box(4.4, 0.12, 0.12, mats.wood, 0, 2.78, -0.42);
    for (const x of [-2.0, 2.0]) box(0.1, 2.8, 0.1, mats.wood, x, 1.4, -0.45);
    const sign = add(new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.75), toon(0xffffff, T(cardTex(900, 260, (p) => drawSignC(p)), 1, 1)))); sign.position.set(0, 3.25, -0.36);
    for (const y of [1.45, 1.95]) { box(3.2, 0.05, 0.35, mats.wood, 0, y, -3.3); for (let i = 0; i < 9; i++) { const j = add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.24, 10), toon([0xe8b83a, 0xc8283a, 0x2a9a6a, 0xe8862a][i % 4]))); j.position.set(-1.4 + i * 0.35, y + 0.15, -3.3); } }
    box(3.2, 1.0, 0.5, mats.paintB, 0, 0.5, -1.7); box(3.3, 0.06, 0.6, mats.woodL, 0, 1.03, -1.7);
    for (let i = 0; i < 6; i++) { const gl = add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.028, 0.09, 10), mats.glass), "noink"); gl.position.set(-1.2 + i * 0.12, 1.105, -1.6); }
    const st = box(0.5, 0.08, 0.35, mats.dark, KETTLE[0], 1.08, KETTLE[2]);
    const prof = [[0.001, 0], [0.14, 0.0], [0.17, 0.08], [0.16, 0.2], [0.1, 0.27], [0.06, 0.3]].map(([r, y]) => new THREE.Vector2(r, y));
    const k = add(new THREE.Mesh(new THREE.LatheGeometry(prof, 20), mats.steel)); k.position.set(KETTLE[0], 1.12, KETTLE[2]);
    const sp = add(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.025, 0.2, 6), mats.steel)); sp.rotation.z = 0.9; sp.position.set(KETTLE[0] - 0.2, 1.26, KETTLE[2]);
    H.kettleTop = [KETTLE[0], 1.45, KETTLE[2]]; }
  // set dressing: hanging bulbs, string lights, stools, gas cylinder, crates, tumblers, snack strips, motorbike, neighbour shop, street lamp
  H.bulbs = [[-1.1, 2.35, -1.25], [0.3, 2.4, -1.3], [1.4, 2.35, -1.25]];
  for (const [x, y, z] of H.bulbs) { const w = add(new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.45, 4), mats.dark), "noink"); w.position.set(x, y + 0.3, z);
    const b = add(new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), mats.bulb), "noink"); b.position.set(x, y, z); }
  H.string = []; for (let i = 0; i < 16; i++) { const t = i / 15, x = -2.0 + 4.0 * t, y = 2.72 - 0.25 * Math.sin(Math.PI * t), b = add(new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: [0xffd06a, 0xff7a5a, 0x7ad0ff, 0xb8ff7a][i % 4], fog: false })), "noink"); b.position.set(x, y, -0.5); H.string.push(b); }
  for (const [x, z, m] of [[-2.4, 0.4, "red"], [-2.0, 0.9, "blue"], [2.6, -0.2, "red"], [2.3, 0.6, "green"]]) { const st = add(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.42, 12), mats[m])); st.position.set(x, 0.21, z); const tp = add(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.03, 12), mats[m])); tp.position.set(x, 0.43, z); }
  { const c = add(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.6, 14), mats.cyl)); c.position.set(1.55, 0.36, -2.9); const v = add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 8), mats.metal)); v.position.set(1.55, 0.7, -2.9); }
  for (let i = 0; i < 3; i++) { const cr = add(tbox(0.5, 0.3, 0.38, mats.woodL, 0.4)); cr.position.set(-2.55 + (i % 2) * 0.06, 0.15 + i * 0.3, -1.4); }
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3 - (i % 2); j++) { const tm = add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.1, 10), mats.metal)); tm.position.set(0.5 + i * 0.1, 1.11 + j * 0.1, -1.55); }
  { const g = new THREE.Group(); const w1 = add(new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.07, 8, 20), mats.tire), "world", g); w1.position.set(-0.6, 0.3, 0); const w2 = add(new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.07, 8, 20), mats.tire), "world", g); w2.position.set(0.65, 0.3, 0);
    const bd = add(tbox(1.0, 0.3, 0.3, mats.red, 0.5), "world", g); bd.position.set(0, 0.62, 0); const st = add(tbox(0.55, 0.1, 0.32, mats.dark, 0.5), "world", g); st.position.set(-0.15, 0.82, 0); const hb = add(tbox(0.06, 0.06, 0.7, mats.metal, 0.5), "world", g); hb.position.set(0.55, 1.0, 0);
    const hl = add(new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), mats.bulb), "noink", g); hl.position.set(0.68, 0.85, 0); g.position.set(-5.6, 0, 1.2); g.rotation.y = 0.5; C.scene.add(g); }
  // the lineup wall (thc): a slate wall with height lines + "सन्दिग्ध", a spotlight on a stand aimed at it
  { const [lx, , lz] = LINEUP; const back = add(tbox(3.4, 3.0, 0.2, mats.plasterB, 1)); back.position.set(lx, 1.5, lz - 0.12);
    const wall = add(new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.6), toon(0xffffff, T(cardTex(900, 780, (p) => drawLineupT(p)), 1, 1))), "noink"); wall.position.set(lx, 1.32, lz);
    const ped = add(tbox(3.4, 0.08, 1.0, mats.woodL, 0.5)); ped.position.set(lx, 0.04, lz + 0.45);
    const st = add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 2.6, 8), mats.dark)); st.position.set(SPOT[0], 1.3, SPOT[2]);
    for (const a of [0, 2.1, 4.2]) { const leg = add(tbox(0.04, 0.04, 0.5, mats.dark, 0.5)); leg.position.set(SPOT[0] + 0.2 * Math.sin(a), 0.05, SPOT[2] + 0.2 * Math.cos(a)); leg.rotation.y = a; }
    const head = add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.42, 14), mats.dark)); head.position.set(SPOT[0], 2.65, SPOT[2]); head.rotation.set(Math.PI / 2 - 0.35, 0, -0.75); H.spotHead = head;
    const lens = add(new THREE.Mesh(new THREE.CircleGeometry(0.2, 18), mats.bulb), "noink", head); lens.position.set(0, -0.215, 0); lens.rotation.x = Math.PI / 2; }
  { const lp = add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.2, 8), mats.pole)); lp.position.set(3.0, 2.1, 1.2); const arm = add(tbox(0.9, 0.06, 0.06, mats.pole, 0.5)); arm.position.set(2.6, 4.15, 1.2);
    const lb = add(new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), mats.bulb), "noink"); lb.position.set(2.2, 4.05, 1.2); H.lamp = [2.2, 4.05, 1.2]; }
  // the bench out front
  { const [x, , z] = BENCH; const top = add(tbox(2.0, 0.07, 0.38, mats.woodL, 0.5)); top.position.set(x, 0.43, z);
    for (const dx of [-0.85, 0.85]) for (const dz of [-0.14, 0.14]) { const l = add(tbox(0.06, 0.42, 0.06, mats.wood, 0.5)); l.position.set(x + dx, 0.21, z + dz); } }
  // chalkboard menu on an easel
  { const cb = add(new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.74), toon(0xffffff, T(cardTex(500, 600, (p) => drawChalkC(p, 0)), 1, 1)))); cb.position.set(1.95, 0.95, -0.95); cb.rotation.set(-0.08, -0.35, 0);
    for (const dx of [-0.25, 0.25]) { const l = add(tbox(0.04, 1.3, 0.04, mats.wood, 0.5)); l.position.set(1.95 + dx * 0.94, 0.62, -0.98 + dx * 0.33); l.rotation.x = -0.08; } }
  // brick houses with carved windows (left, right, across the street behind)
  const house = (x, z, w, h, ry = 0) => { const b = add(tbox(w, h, 4, mats.brick, 2)); b.position.set(x, h / 2, z); b.rotation.y = ry;
    const r = add(tbox(w + 0.6, 0.3, 4.6, toon(0x6a3a28), 1)); r.position.set(x, h + 0.15, z); r.rotation.y = ry;
    for (let fl = 0; fl < Math.floor(h / 2.6); fl++) for (let i = 0; i < Math.floor(w / 2); i++) { const wn = add(new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.25), rnd(x * 3 + z + fl * 7 + i) > 0.45 ? mats.winLit : mats.win), "noink");
      const lx = -w / 2 + 1 + i * 2, ly = 1.6 + fl * 2.6; wn.position.set(x + lx * Math.cos(ry) + 2.02 * Math.sin(ry), ly, z - lx * Math.sin(ry) + 2.02 * Math.cos(ry)); wn.rotation.y = ry; } };
  house(-5.8, -3.6, 6, 8.4); house(5.8, -3.6, 6, 7.0); house(-1.5, -9.2, 8, 9.6); house(7.5, -11, 6, 11); house(-9, -11, 6, 7.8);
  house(-9.5, 3, 5, 7, Math.PI / 2); house(9.5, 3, 5, 8.4, -Math.PI / 2);
  // power poles + sagging tangled wires
  const poles = [[-3.2, -0.2], [3.4, -0.2], [-3.4, 7], [3.6, 7]];
  for (const [x, z] of poles) { const p = add(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 7.5, 8), mats.pole)); p.position.set(x, 3.75, z); const cr = add(tbox(1.4, 0.08, 0.08, mats.pole, 0.5)); cr.position.set(x, 7.0, z); }
  const wire = (a, b, sag, col = 0x1a1a1e) => { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t)); }
    const m = add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.018, 4), toon(col)), "noink"); return m; };
  for (let i = 0; i < 6; i++) { wire([-3.2 + (i % 3) * 0.4 - 0.5, 6.9 - 0.15 * i, -0.2], [3.4 + (i % 2) * 0.3 - 0.4, 6.8 - 0.1 * i, -0.2], 0.5 + 0.25 * i); wire([-3.2, 6.9 - 0.12 * i, -0.2], [-3.4, 6.7 - 0.1 * i, 7], 0.4 + 0.2 * i); }
  // prayer flags from the stall roof to the left pole
  { const a = [1.9, 2.95, -0.5], b = [-3.2, 5.2, -0.2]; for (let i = 0; i < 18; i++) { const t = (i + 0.5) / 18, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t - 0.5 * 4 * t * (1 - t), z = a[2] + (b[2] - a[2]) * t;
    const f = add(new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.28), new THREE.MeshBasicMaterial({ color: flagCols[i % 5], side: THREE.DoubleSide })), "noink"); f.position.set(x, y - 0.14, z); f.rotation.y = 0.2; H.flags = H.flags || []; H.flags.push(f); }
    wire(a, b, 0.5, 0x6a5a4a); }
  // far blue hills
  for (let i = 0; i < 10; i++) { const a = -1.3 + i * 0.29, m = add(new THREE.Mesh(flat(new THREE.ConeGeometry(60 + 30 * rnd(i), 40 + 25 * rnd(i + 2), 6)), i % 2 ? mats.hill : mats.hill2)); m.position.set(200 * Math.sin(a), 8, -200 * Math.cos(a) - 30); m.castShadow = false; }

  // ===== the bedroom at night (x -200): bed along z, head end at the back wall, moonlit window, side table =====
  { const [x, , z] = BED, room = (w, h, d, px, py, pz, m) => { const b = add(tbox(w, h, d, m, 1)); b.position.set(px, py, pz); b.castShadow = false; return b; };
    const wallN = toon(0xffffff, T(plaster("#34406e"), 2, 1)), floorN = toon(0xffffff, tex("woodN", () => P.wood("#4a3428")));
    room(6, 0.1, 6, x, -0.05, z, floorN); room(6, 3.0, 0.2, x, 1.5, z - 1.6, wallN); room(0.2, 3.0, 6, x - 1.6, 1.5, z, wallN);
    const win = add(new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.1), new THREE.MeshBasicMaterial({ color: 0x8fb0ff, fog: false })), "noink"); win.position.set(x - 1.48, 1.8, z - 0.2); win.rotation.y = Math.PI / 2;
    for (const [dy, dz, w, h] of [[0, 0, 0.06, 1.2], [0, 0, 1.0, 0.06]]) { const bar = add(tbox(0.04, h, w, mats.wood, 0.5)); bar.position.set(x - 1.46, 1.8 + dy, z - 0.2 + dz); }
    const moon = add(new THREE.Mesh(new THREE.CircleGeometry(0.16, 24), new THREE.MeshBasicMaterial({ color: 0xfff6d8, fog: false })), "noink"); moon.position.set(x - 1.47, 2.05, z - 0.4); moon.rotation.y = Math.PI / 2;
    const frame = add(tbox(1.3, 0.35, 2.2, mats.wood, 0.5)); frame.position.set(x, 0.18, z - 0.4); const head = add(tbox(1.4, 1.0, 0.08, mats.wood, 0.5)); head.position.set(x, 0.55, z - 1.5);
    const mat = add(tbox(1.2, 0.16, 2.1, toon(0xe8e4dc), 0.5)); mat.position.set(x, 0.43, z - 0.4);
    const pil = add(new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 10), toon(0xf4f2ec))); pil.scale.set(1.5, 0.35, 0.8); pil.position.set(x, 0.58, z - 1.22);
    const stripes = mkc(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = ["#2f5f9e", "#c8283a", "#e8b83a", "#2f5f9e"][i % 4]; g.fillRect(i * 32, 0, 32, h); } });
    const bl = new THREE.Group(); const blM = add(tbox(1.3, 0.2, 1.55, toon(0xffffff, T(stripes, 1, 1)), 1), "world", bl); blM.position.set(0, 0, 0); bl.position.set(x, 0.58, z - 0.05); C.scene.add(bl); H.blanket = bl;
    const tb = add(tbox(0.45, 0.55, 0.4, mats.wood, 0.5)); tb.position.set(x + 1.05, 0.28, z - 1.2); const gl = add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.1, 10), mats.glass), "noink"); gl.position.set(x + 1.0, 0.61, z - 1.15); }

  // ===== the rooftop (morning) =====
  { const [x, , z] = ROOF; const s = add(tbox(10, 0.3, 10, mats.roofS, 2)); s.position.set(x, -0.15, z); s.castShadow = false;
    for (const [dx, dz, w, d] of [[0, -5, 10, 0.25], [-5, 0, 0.25, 10], [5, 0, 0.25, 10]]) { const p = add(tbox(w, 1.0, d, mats.roofS, 1)); p.position.set(x + dx, 0.5, z + dz); }
    const tank = add(new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 1.3, 16), mats.tank)); tank.position.set(x + 3.4, 1.3, z - 3.6); const st = add(tbox(1.4, 0.65, 1.4, mats.roofS, 1)); st.position.set(x + 3.4, 0.33, z - 3.6);
    for (let i = 0; i < 5; i++) { const px = x - 4 + i * 0.6, pot = add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.3, 10), mats.pot)); pot.position.set(px, 1.15, z - 4.75); const lf = add(new THREE.Mesh(flat(new THREE.IcosahedronGeometry(0.22, 0)), mats.leaf)); lf.position.set(px, 1.42, z - 4.75); }
    const stool = add(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.45, 12), mats.woodL)); stool.position.set(ROOF_SEAT[0], 0.225, ROOF_SEAT[2] - 0.22);
    const tb = add(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 14), mats.woodL)); tb.position.set(x + 0.55, 0.6, z - 0.6); const tl = add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.58, 6), mats.wood)); tl.position.set(x + 0.55, 0.3, z - 0.6);
    for (let i = 0; i < 9; i++) { const a = -1.0 + i * 0.25, h = 70 + 50 * rnd(i + 30), r = 40 + 22 * rnd(i), m = add(new THREE.Mesh(flat(new THREE.ConeGeometry(r, h, 4 + (i % 3))), mats.peak)); m.position.set(x + 300 * Math.sin(a), h / 2 - 10, z - 300 * Math.cos(a)); m.rotation.y = rnd(i + 9) * 3; m.castShadow = false;
      const sn = add(new THREE.Mesh(flat(new THREE.ConeGeometry(r * 0.5, h * 0.5, 4 + (i % 3))), mats.peakSnow)); sn.position.set(m.position.x, h - 10 - h * 0.25 + 0.5, m.position.z); sn.rotation.y = m.rotation.y; sn.castShadow = false; }
    for (let i = 0; i < 8; i++) { const hb = add(tbox(4 + 2 * rnd(i), 3 + 4 * rnd(i + 2), 4, mats.brick, 2)); hb.position.set(x - 14 + i * 4, -2 + 1.5 * rnd(i + 5), z - 14 - 6 * rnd(i + 8)); } }
  return H;
};

export const applyWorld = (H, w, f) => {
  if (H.lamps) H.lamps.forEach((l, i) => { const s = w.lamps?.[i]; if (!s) { l.intensity = 0; return; } l.position.set(s.pos[0], s.pos[1], s.pos[2]); l.color.set(s.col); l.intensity = s.i; l.distance = s.d ?? 12; });
  if (H.blanket) { const t = w.toss ?? 0; H.blanket.rotation.z = 0.12 * t; H.blanket.position.y = 0.58 + 0.04 * Math.abs(t); }
  if (H.flags) H.flags.forEach((m, i) => { m.rotation.y = 0.2 + 0.35 * Math.sin((f ?? 0) * 0.12 + i * 0.7); m.rotation.x = 0.15 * Math.sin((f ?? 0) * 0.09 + i); });
};
