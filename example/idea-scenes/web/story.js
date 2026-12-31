// Three jokes as single scenes, not a finished reel (no hook, no voice): a proverb taken literally (the yard on a car jack), a proverb with a crow and an ear, and grandma's rule about nails at night.
// Look here for: a MUST list, props with buildProps(), a person on a slope, a 2D prop in the hand with extra().
import * as THREE from "three"; import { FINISH } from "./finish.js"; import { person, U, hold } from "./cast.js"; import { MOODS, FACE, over, SOLE, wrist } from "./manche.js"; import { moves, cut } from "./manche_moves.js"; import { PEOPLE as P } from "./people.js"; import { shots, from, push, E } from "./camera.js";
const O = [0, 0, 0], TILT = 0.215, PIV = [-1.12, 0.07], S = Math.sin, C = Math.cos; export const STYLE = FINISH;
const yard = (x) => PIV[1] + (x - PIV[0]) * Math.tan(TILT) + 0.105;
const SHOTS = [
  [0, "village", "golden", { tidy: true }, (u) => push([0.02, 0, 0], u, { a: -6, d0: 6.9, d1: 6.5, h0: 0.92, h1: 0.88, y0: 1.24, y1: 1.21 })],
  [60, "village", "day", { tidy: true }, (u) => push([0.10, 0, 0], u, { a: 3, d0: 5.6, d1: 5.4, h0: 0.75, h1: 0.72, y0: 1.18, y1: 1.16 })],
  [120, "bedroom", "lamp", {}, (u) => push([-0.02, 0, -0.4], u, { a: 0, d0: 5.2, d1: 4.8, h0: 1.12, h1: 1.12, y0: 1.24, y1: 1.24 })],
];
export const TOTAL = 180, SCENES = SHOTS.map(([a, set, look, opts], i) => ({ from: a, to: (SHOTS[i + 1]?.[0] ?? TOTAL) - 1, set, look, opts }));
const film = shots(SHOTS.map((s) => [s[0], s[4]]), TOTAL); export const camAt = film.camAt, sameShot = film.sameShot;
const crowAt = (t) => [0.46 + 0.10 * S(t * 2), 1.62 + 0.05 * S(t * 5), 0.25];
export const cardsAt = (f, c, look) => { const i = film.at(f), t = (f - SHOTS[i][0]) / 30, lens = c.position, who = (id, w, act, p, o = {}) => person(id, act, t, { at: p, look, who: w, c: lens, ...o });
  if (i === 0) return [who("kaka", P.kaka, (u) => moves.idle(u, { arms: "cross", seed: 3, f: MOODS.sus }), [-0.98, 0, -1.7], { dir: 14 }), who("aama", P.aama, (u) => moves.idle(u, { arms: "hip", seed: 5, f: MOODS.deadpan }), [1.02, 0, -1.7], { dir: -16 }),
    who("manche", undefined, (u) => { const p = moves.dance(u + 0.28); return { ...p, lean: p.lean - 7 }; }, [0.02, yard(0.02), 0.1])];
  if (i === 1) return [who("aama", P.aama, (u) => moves.point(u), [0.98, 0, -1.35], { dir: -20 }), who("manche", undefined, (u) => ({ ...moves.panicRun(u + 0.3), f: { ...MOODS.scream } }), [-0.36, 0, 0.1], { dir: 40 })];
  return [who("hajuraama", P.hajuraama, (u) => { const p = moves.idle(u, { arms: "hip", seed: 4, f: { ...MOODS.sus, gx: 0.7 } }); return { ...p, lean: 5, hd: { y: 14, p: 2, r: 4 }, B: { x: 118, y: -6, b: 1, h: "point", r: -30, z: 0.6 } }; }, [-0.50, 0, -0.85], { size: 0.90 }),
    who("manche", undefined, (u) => { const p = moves.idle(u, { seed: 2, f: { ...MOODS.shock, gx: -0.75, gy: -0.2 } }); return { ...p, hd: { y: -6, p: 0, r: -3 }, A: { x: -10, y: 60, b: 1, h: "open", r: 10, z: 0.9 }, B: { x: 112, y: 44, b: 1, h: "fist", r: 6, z: 1 } }; }, [0.36, 0, -0.1], { extra: (g, p) => { const w = wrist(p, "B"); g.save(); g.translate(310 + w.x - p.x + 26, SOLE - w.y - 58); g.rotate(1.98); g.scale(1.2, 1.2); g.lineWidth = 6; g.lineJoin = g.lineCap = "round"; g.strokeStyle = "#1a1220"; const q = g.createLinearGradient(0, -26, 0, 22); q.addColorStop(0, "#ffffff"); q.addColorStop(0.5, "#b4c2d0"); q.addColorStop(1, "#6f7e90"); g.fillStyle = q;
    const P2 = (d) => { const o = new Path2D(d); g.fill(o); g.stroke(o); }; P2("M62 10 L-48 14 Q-66 16 -70 4 L-62 2 Q-58 7 -46 6 L62 0 Z"); P2("M62 0 L-46 -10 Q-60 -12 -64 -2 L-72 -4 Q-68 -20 -48 -19 L62 -10 Z"); P2("M-40 -20 L58 -34 Q68 -34 66 -26 L-34 -14 Z"); g.beginPath(); g.arc(-36, -8, 7, 0, 7); g.fillStyle = "#5d6b7c"; g.fill(); g.stroke(); g.restore(); } })]; };
export const animalsAt = (f) => { const i = film.at(f), t = (f - SHOTS[i][0]) / 30; if (i === 0) return [{ id: "r", kind: "rooster", at: [-0.72, yard(-0.72), 0.55], ry: 0.5, act: "hop", t, s: 0.95, face: "shock" }]; if (i === 1) return [{ id: "c", kind: "crow", at: crowAt(t), ry: 0.95, act: "fly", t: t + 0.05, s: 1.75, face: { lid: 0.5, brow: -0.4 } }]; return []; };
const OBJ = {};
export const buildProps = ({ scene, toolkit }) => {
  const g = new THREE.Group(), q = new THREE.Group(); scene.add(g); g.add(q); const T = toolkit({ group: q, opts: {} }), { put, bx, rbox, rnd, tone, paint, cyl } = T;
  // the yard: stone tiles on a slab of earth, hinged on the left
  q.position.set(PIV[0], PIV[1], 0.05); q.rotation.z = TILT; put(bx(2.02, 0.13, 1.7), tone(0x8a5a3a, { roughness: 1 }), 1.00, 0.0, 0); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) put(rbox(0.385, 0.05, 0.40, 0.02), tone([0xc98a5e, 0xb8754a, 0xd79c70, 0xc07f56][Math.floor(4 * rnd(i * 7 + j * 3))], { roughness: 0.85 }), 0.20 + i * 0.40, 0.075, -0.63 + j * 0.42);
  put(rbox(2.06, 0.10, 0.08, 0.02), tone(0xa8623c, { roughness: 0.9 }), 1.00, 0.06, 0.86); T.done();
  // the car jack under the right edge, with its handle
  const j = new THREE.Group(), J = toolkit({ group: j, opts: {} }), red = J.tone(0xd8281e, { roughness: 0.35, metalness: 0.2 }), st = J.M.steel; g.add(j); j.position.set(0.70, 0, 0.62); const h = yard(0.70) - 0.19; J.put(J.rbox(0.30, 0.04, 0.16, 0.01), red, 0, 0.02, 0); J.put(J.rbox(0.18, 0.035, 0.12, 0.01), red, 0, h, 0); const l = Math.hypot(0.13, h / 2), a = Math.atan2(h / 2, 0.13); for (const s of [-1, 1]) for (const z of [-0.04, 0.04]) { J.put(J.bx(l, 0.036, 0.02), red, s * 0.065, h * 0.26, z, 0, 0, s * a * -1); J.put(J.bx(l, 0.036, 0.02), red, s * 0.065, h * 0.74, z, 0, 0, s * a); } J.put(J.cyl(0.014, 0.40, 10), st, 0, h / 2, 0, 0, 0, Math.PI / 2); J.put(J.cyl(0.012, 0.42, 10), st, 0.20, h / 2, 0.20, 0, Math.PI / 2); J.put(J.cyl(0.020, 0.14, 12), J.tone(0x26242c), 0.20, h / 2 - 0.07, 0.41); J.done(); j.scale.set(1.25, 1, 1.25);
  // the ear the crow is supposed to have
  const ear = new THREE.Group(), sk = new THREE.MeshPhysicalMaterial({ color: 0xe39a68, roughness: 0.55, clearcoat: 0.2 }), sd = new THREE.MeshStandardMaterial({ color: 0xb8683e, roughness: 0.7 }), ink = new THREE.MeshBasicMaterial({ color: 0x1a1018, side: THREE.BackSide }); const m = (geo, mt, x, y, z, r = 0, k = 1) => { const o = new THREE.Mesh(geo, mt); o.position.set(x, y, z); o.rotation.z = r; o.scale.multiplyScalar(k); o.castShadow = true; ear.add(o); return o; };
  const E1 = new THREE.Shape(); E1.moveTo(-0.045, -0.135); E1.bezierCurveTo(0.02, -0.16, 0.055, -0.10, 0.060, -0.05); E1.bezierCurveTo(0.135, 0.0, 0.135, 0.15, 0.02, 0.165); E1.bezierCurveTo(-0.07, 0.17, -0.095, 0.09, -0.085, 0.03); E1.bezierCurveTo(-0.08, -0.03, -0.095, -0.12, -0.045, -0.135);
  const ex = (d, bv) => { const q = new THREE.ExtrudeGeometry(E1, { depth: d, bevelEnabled: true, bevelSize: bv, bevelThickness: bv, bevelSegments: 5, curveSegments: 20 }); q.translate(0, 0, -d / 2); return q; }; m(ex(0.03, 0.014), sk, 0, 0, 0); m(ex(0.03, 0.026), ink, 0, 0, -0.004);
  const cv = new THREE.CatmullRomCurve3([[-0.045, 0.04], [-0.03, 0.115], [0.03, 0.115], [0.065, 0.05], [0.03, -0.02], [0.012, -0.07]].map(([x, y]) => new THREE.Vector3(x, y, 0.030))); m(new THREE.TubeGeometry(cv, 40, 0.010, 8), sd, 0, 0, 0); m(new THREE.SphereGeometry(0.030, 18, 12).scale(0.9, 1.3, 0.35), sd, -0.018, 0.025, 0.028); scene.add(ear); OBJ.jack = j; OBJ.ear = ear;
  return (f) => { const i = film.at(f), t = (f - SHOTS[i][0]) / 30; g.visible = i === 0; ear.visible = i === 1; const p = crowAt(t); ear.position.set(p[0] + 0.37, p[1] + 0.155, p[2] + 0.16); ear.scale.setScalar(1.25); ear.rotation.set(0, 0.1, 0.35 + 0.15 * S(t * 9)); }; };
export const MUST = [
  { name: "the car jack", from: 6, to: 59, obj: () => OBJ.jack },
  { name: "the ear in the beak", from: 62, to: 119, obj: () => OBJ.ear },
];
