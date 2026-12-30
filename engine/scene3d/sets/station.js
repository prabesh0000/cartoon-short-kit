// An invented railway station. Two sides of the same place:
//   opts.side "out" (default): the forecourt. He stands at the origin facing +z; brick station with a clock behind him, the track on arches above it, empty bus stop on the left (x -1.75), signpost on the right (x 1.15).
//   opts.side "platform": the platform runs along x, its edge is at z -0.95; the reel brings the train (vehicles.js train(), door side at z -1.0). Pillars, benches, lamps along x -30..12, name board and hanging clock at x 0.
// opts: { far: "अफिस\n२ कि.मि." (signpost), name: "स्टेसन", ride: "१० मिनेट" (platform board) }. Looks: day, morning, golden.
import * as THREE from "three"; import { FONT } from "../parts.js";
export default { look: "day", stage: [0, 0, 0], shadow: 9, style: { gobo: "cloud", goboK: 0.12 }, tune: {
  day: { sun: { dir: [-0.62, 0.62, 0.48], i: 9.0, col: 0xffe6b8 }, hemi: [0xb4d0ff, 0xc0a080, 1.35], envI: 0.55, fog: [0xc4d8ea, .010], air: { a: .08, c: [1, .92, .76], h: 6, far: 26 }, card: { vol: { a: 0.8, lit: [1.12, 1.07, 1.0], sh: [.66, .66, .82] } } },
  morning: { sun: { dir: [0.66, 0.50, 0.56], i: 7.6, col: 0xffd294 }, hemi: [0xa4c2f2, 0xa8805e, 1.0], envI: 0.6, fog: [0xecd6b8, .010], air: { a: .12, c: [1, .80, .50], h: 6, far: 24 }, card: { vol: { a: 0.85, lit: [1.16, 1.07, .92], sh: [.66, .64, .80] } } },
  golden: { sun: { dir: [-0.72, 0.46, 0.40], i: 8.5, col: 0xffa85c } } }, build: (T) => {
  const { M, put, bx, cyl, ball, rbox, rnd, paint, tone, opts, TEX } = T, brick = paint("brick", new THREE.Color(1.75, 1.25, 1.0)), cream = paint("plaster", 0xf6e8cc), green = tone(0x1f8f6c, { roughness: 0.45 }), steel = tone(0x3a5a58, { roughness: 0.5 }), dry = (t, c) => new THREE.MeshStandardMaterial({ ...TEX[t], roughness: 1, color: c });
  if (opts.side === "platform") {
    T.floor(dry("concrete", new THREE.Color(1.6, 1.4, 1.15)), { w: 60, d: 7.0, x: -12, z: 2.55, uv: 1.9 }); put(bx(60, 0.012, 0.16), tone(0xf4b81e, { roughness: 0.8 }), -12, 0.008, -0.62); put(bx(60, 0.10, 0.22), cream, -12, -0.04, -0.84); put(bx(60, 1.1, 0.1), M.concrete, -12, -0.6, -0.92);
    put(bx(70, 0.1, 4), dry("asphalt", 0xb8a894), -12, -1.12, -2.9); for (const z of [-1.75, -2.75]) put(bx(70, 0.12, 0.07), M.metal, -12, -0.98, z);
    // canopy over the platform edge, pillars, benches and lamps: they fly past while the train comes in
    T.inst(cyl(0.075, 3.5, 16), steel, Array.from({ length: 13 }, (_, i) => ({ p: [5.4 - i * 3.6, 1.75, 1.55] })), false); // no cast shadow: it strobes on the passing train
    for (let i = 0; i < 13; i++) { const x = 5.4 - i * 3.6; put(cyl(0.14, 0.20, 16, 0.10), steel, x, 0.10, 1.55); for (const s of [-1, 1]) put(bx(0.9, 0.05, 0.05), steel, x + s * 0.36, 3.18, 1.55, 0, 0, s * 0.7); }
    put(bx(60, 0.10, 0.10), steel, -12, 3.45, 1.55); put(bx(60, 0.05, 2.3), paint("tin", 0x5fb09a), -12, 3.62, 1.2, 0, 0.10);
    for (let i = 0; i < 6; i++) { T.bench(-3.4 - i * 7.2, 1.05, 1.3, Math.PI); T.pot(-6.9 - i * 7.2, 0, 1.0, 1.1, i); }
    // far side of the line: low houses, trees, hills
    for (let i = 0; i < 9; i++) T.house(-38 + i * 6.4, -9.5 - 2 * rnd(i), 0, 5.8, 1 + Math.floor(3 * rnd(i + 3)), [0xe9a06a, 0xf0d9a0, 0xe48f9c, 0x9cc9c2, 0xf6cf9c][i % 5], { shops: ["shutter", "shutter"], seed: i + 60, tank: i % 2 }); for (let i = 0; i < 8; i++) T.tree(-34 + i * 6.3, -6.4, 4 + rnd(i), { seed: i + 5, n: 500 });
    // the board that proves it: hangs at the place where the door stops
    T.sign(opts.name || "स्टेसन", { w: 1.5, h: 0.42, bg: "#1f7f62", fg: "#fff3d6", x: 1.15, y: 2.80, z: 1.2 }); for (const x of [0.6, 1.7]) put(cyl(0.014, 0.6, 6), steel, x, 3.3, 1.2);
    T.himalaya({ base: 40, amp: 54 }); T.motes(60, { box: [-4, 4, 0.2, 3, -0.5, 4], c: [1.6, 1.35, 1.0], size: 0.8 }); return T.done();
  }
  // ---------- forecourt ----------
  T.floor(dry("concrete", new THREE.Color(1.7, 1.5, 1.25)), { w: 40, d: 34, z: 2, uv: 3 }); for (let i = 0; i < 9; i++) put(bx(40, 0.007, 0.03), tone(0xb09a84, { roughness: 1 }), 0, 0.004, 6 - i * 1.4);
  const Z = -5.2; for (let i = 0; i < 4; i++) put(bx(6.4 - i * 0.3, 0.15, 0.36), M.concrete, 0, 0.075 + i * 0.15, Z + 1.75 - i * 0.36); put(bx(9.4, 0.60, 1.0), M.concrete, 0, 0.30, Z + 0.2);
  for (const x of [-2.9, 0, 2.9]) { const l = new THREE.PointLight(0xffb468, x ? 5 : 9, 5, 1.6); l.position.set(x, 1.75, -5.75); T.scene.add(l); } // warm hall behind the arches
  // front: brick, three arches, a clock gable
  { const s = new THREE.Shape(); s.moveTo(-4.7, 0); s.lineTo(4.7, 0); s.lineTo(4.7, 3.5); s.lineTo(1.7, 3.5); s.lineTo(1.7, 4.2); s.quadraticCurveTo(0, 5.7, -1.7, 4.2); s.lineTo(-1.7, 3.5); s.lineTo(-4.7, 3.5); for (const x of [-2.9, 0, 2.9]) { const h = new THREE.Path(), w = x ? 0.72 : 0.95, y = x ? 1.55 : 1.85; h.moveTo(x - w, 0.02); h.lineTo(x - w, y); h.absarc(x, y, w, Math.PI, 0, true); h.lineTo(x + w, 0.02); s.holes.push(h);
      for (let a = 0; a <= 12; a++) { const q = a / 12 * Math.PI; put(bx(0.20, 0.16, 0.12), cream, x + Math.cos(q) * (w + 0.07), 0.6 + y + Math.sin(q) * (w + 0.07), Z + 0.42, 0, 0, q); } for (const k of [-1, 1]) put(bx(0.16, y, 0.12), cream, x + k * (w + 0.07), 0.6 + y / 2, Z + 0.42); }
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: false }), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 1.6, u.getY(i) / 1.6); put(g, brick, 0, 0.6, Z); }
  put(bx(9.6, 0.16, 0.6), cream, 0, 4.16, Z + 0.2); put(bx(9.4, 3.4, 0.1), tone(0x8a6a58, { roughness: 1 }), 0, 2.3, Z - 1.3); for (const x of [-2.9, 0, 2.9]) { put(ball(0.12), M.lit, x, 2.6, Z - 0.6); }
  T.clock(0, 4.72, Z + 0.45, 0.42, 0, 9, 10); T.sign(opts.name || "स्टेसन", { w: 2.3, h: 0.56, bg: "#1f7f62", fg: "#fff3d6", x: 0, y: 3.72, z: Z + 0.48 });
  // the line on arches over the station, a train waiting on it
  const V = -8.6; put(bx(60, 0.5, 3), paint("concrete", 0xe6d6c4), 0, 5.6, V); put(bx(60, 0.5, 0.12), cream, 0, 6.0, V + 1.5); for (let i = -4; i <= 4; i++) put(bx(0.9, 5.6, 2), paint("concrete", 0xd8c8b6), 7 * i + 3.5, 2.8, V);
  // empty bus stop: shelter, bench, a web where the queue should be
  T.at(-2.05, 0, -1.7, 0.42, 1, () => { for (const x of [-0.9, 0.9]) for (const z of [-0.45, 0.30]) put(cyl(0.035, 2.25, 10), steel, x, 1.12, z); put(rbox(2.2, 0.09, 1.15, 0.04), paint("tin", 0x4f93c4), 0, 2.28, 0, 0, 0.06); put(bx(1.8, 1.0, 0.04), tone(0x9fc4d4, { roughness: 0.25 }), 0, 1.25, -0.46); put(bx(1.5, 0.06, 0.34), M.woodL, 0, 0.46, -0.22); for (const x of [-0.6, 0.6]) put(bx(0.06, 0.44, 0.28), steel, x, 0.22, -0.22);
    T.sign("बस स्टप", { w: 1.3, h: 0.32, bg: "#1f5fa8", x: 0, y: 2.50, z: 0.52 }); T.panel(0.52, 0.66, (g, w, h) => { g.fillStyle = "#fff8e4"; g.fillRect(0, 0, w, h); g.fillStyle = "#c8281e"; g.textAlign = "center"; g.font = `800 ${h * 0.15}px ${FONT}`; g.fillText("अर्को बस", w / 2, h * 0.24); g.fillStyle = "#23262b"; g.font = `800 ${h * 0.24}px ${FONT}`; g.fillText("भोलि?", w / 2, h * 0.62); }, { x: 0.45, y: 1.32, z: -0.425 }); });
  // a signpost that gives the bad news
  put(cyl(0.040, 2.4, 14), steel, 0.74, 1.20, -1.1); put(cyl(0.12, 0.10, 16), steel, 0.74, 0.05, -1.1); T.sign(opts.far || "अफिस २ कि.मि. →", { w: 1.06, h: 0.34, bg: "#1f5fa8", fg: "#fff3d6", x: 0.50, y: 2.14, z: -1.03, rz: -0.04 });
  for (const [x, z, s] of [[3.3, -2.6, 1.5], [-4.2, -3.2, 1.5]]) T.pot(x, 0, z, s, x); T.tree(4.6, -1.8, 4.6, { seed: 9, n: 1100 }); T.tree(-5.0, -4.3, 5, { seed: 12, n: 1100 }); 
  T.house(8.2, -4, -0.9, 5.6, 3, 0xe8b070, { shops: ["open", "shutter"], seed: 71 }); T.house(-8.8, -5, 0.9, 5.6, 2, 0xe48f9c, { shops: ["shutter", "open"], seed: 72 }); T.pole(3.0, -4.2, { h: 5.4, wires: 7, to: -9 });
  T.himalaya({ base: 40, amp: 54 }); T.motes(50, { box: [-2.4, 3, 0.2, 3, -4, 4], c: [1.5, 1.4, 1.2], size: 0.8 });
  return T.done();
} };
