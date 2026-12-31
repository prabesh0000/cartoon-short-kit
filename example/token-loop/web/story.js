// "टोकन ३०३": a six second loop without a voice, the model for loops. The board counts 301, 302 ... and goes back to 301. He never gets there; the joke is the loop itself.
// Three things make it seamless: loop() melts the last half second of the acting into its beginning, the camera moves on full waves, and audio.py uses Session(TOTAL, loop=True).
// A loop has no first frame, so choose the one that catches people: START puts the ding eight frames after the beginning.
import * as THREE from "three"; import { FINISH } from "./finish.js"; import { person } from "./cast.js"; import { MOODS, FACE, mix, SOLE, wrist } from "./manche.js"; import { keys, loop } from "./manche_moves.js"; import { PEOPLE as P } from "./people.js"; import { from, E } from "./camera.js";
export const STYLE = { ...FINISH }, TOTAL = 180, SCENES = [{ from: 0, to: TOTAL - 1, set: "office", look: "tube", opts: { glass: false, counters: ["१", "२", "३"], note: "खाजा", note2: "बन्द छ", token: " ", counter: 0xe8dcb4 } }];
const T = TOTAL / 30, S = Math.sin, W = 6.2832 / TOTAL, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), io = (u) => u * u * (3 - 2 * u);
export const UP = 40, DOWN = 106, START = 32; // the story clock: frames where the board changes, and where the film begins
const clock = (f) => (f + START) % TOTAL;
const BORED = { x: 0, hy: 182, sq: 1, yaw: 4, lean: 1, nk: 0, hd: { y: 5, p: 5, r: -3 }, f: { ...MOODS.deadpan, lidA: 0.46, lidB: 0.46 }, A: { x: -58, y: 146, b: -1, h: "fist", r: 0, z: 0.9 }, B: { x: 78, y: 152, b: 1, h: "relax", r: 0, z: 0.2 } };
const ACT = keys([
  [-1, 0.01, "lin", BORED],
  [0.72, 0.22, "io", { hd: { y: -4, p: -9, r: 3 }, f: { ...MOODS.deadpan, lidA: 0.34, lidB: 0.34, gx: -0.35, gy: -0.85 } }],                       // looks at the board
  [1.36, 0.12, "io", { sq: 0.94, hy: 170, hd: { p: 2 }, f: { ...MOODS.shock, gx: -0.2, gy: -0.7 } }],                                              // 302!
  [1.52, 0.16, "back", { sq: 1.04, hy: 192, nk: 8, lean: -3, hd: { y: 6, p: -6, r: 5 }, f: { ...MOODS.laugh, lidA: 0, lidB: 0, low: 0.4, mo: 0.7, gx: 0, gy: 0 }, A: { x: -34, y: 104, b: -1, h: "fist", r: -7, z: 0.95 }, B: { x: 148, y: -30, b: 1, h: "fist", r: 6, z: 0.5 } }],
  [1.80, 0.22, "io", { sq: 1, hy: 186, nk: 0 }],
  [2.10, 0.22, "io", { lean: 3, hd: { y: 12, p: 3, r: -7 }, f: { ...MOODS.smug, mo: 0 }, A: { x: -78, y: 132, r: 5 }, B: { x: 34, y: 88, b: -1, h: "flat", r: -20, z: 1 } }],   // straightens his jacket
  [2.42, 0.10, "io", { B: { y: 104 } }], [2.60, 0.10, "io", { B: { y: 88 } }],
  [2.86, 0.24, "io", { lean: -1, hy: 188, hd: { y: 2, p: -3, r: 4 }, f: { ...MOODS.laugh, lidA: 0.1, lidB: 0.1, low: 0.5, mo: 0.25, gx: 0.1, gy: 0 }, A: { x: -40, y: 112, r: -5 }, B: { x: 92, y: 118, b: 1, h: "relax", r: 0, z: 0.4 } }],  // ready to be called
  [3.86, 0.05, "lin", { f: { ...MOODS.laugh, lidA: 0.05, lidB: 0.05, low: 0.3, mo: 0.22, gx: -0.25, gy: -0.9 } }],                                                        // only the eyes go up
  [4.20, 0.26, "io", { sq: 0.97, hy: 178, lean: 4, nk: -10, hd: { y: -3, p: 2, r: -2 }, f: { ...MOODS.deadpan, lidA: 0.2, lidB: 0.2, mo: 0, gx: -0.2, gy: -0.6, ms: -0.4 }, A: { x: -66, y: 158, r: 16 }, B: { x: 80, y: 156, z: 0.2 } }],
  [4.72, 0.24, "io", { nk: -6, hd: { y: 5, p: 7, r: -5 }, f: { ...MOODS.fedup, gx: 0, gy: 0 } }],                                                   // looks at us
  [5.20, 0.30, "io", BORED],
]);
const breathe = (p, t, k = 1) => ({ ...p, hy: p.hy + 1.6 * k * S(t * 6.2832 / 2), nk: (p.nk || 0) + 1.2 * k * S(t * 6.2832 / 2 - 0.6), hd: { ...p.hd, y: p.hd.y + 1.5 * S(t * 6.2832 / 3 + 1) } });
const blinkF = (p, t, at) => { let k = 0; for (const a of at) { const u = (t - a) / 0.16; if (u > 0 && u < 1) k = S(u * Math.PI); } return k ? { ...p, f: { ...p.f, lidA: Math.max(p.f.lidA, k), lidB: Math.max(p.f.lidB, k) } } : p; };
const me = loop((t) => blinkF(breathe(ACT(t), t), t, [0.34, 2.36, 5.62]), T);
const SIR = keys([[-1, 0.01, "lin", { yaw: -4, lean: 2, hd: { y: -8, p: 13, r: 3 }, f: { ...MOODS.deadpan, lidA: 0.55, lidB: 0.55, gy: 0.5 }, A: { x: -40, y: 96, b: 1, h: "fist", z: 0.8 }, B: { x: 44, y: 92, b: -1, h: "relax", z: 0.9 } }],
  [3.10, 0.24, "io", { hd: { y: 8, p: 2, r: -3 }, f: { gy: -0.1, gx: 0.3 }, B: { x: 96, y: 20, b: 1, h: "relax", r: -20 } }], [3.46, 0.09, "io", { lean: 5, hd: { p: 9 }, B: { x: 92, y: 70, b: 1, h: "flat", r: 0 } }], [3.80, 0.24, "io", { lean: 2, hd: { y: 6, p: 3 }, f: { ...MOODS.deadpan, lidA: 0.5, lidB: 0.5, gx: 0.5, gy: 0.1 } }],
  [4.90, 0.40, "io", { yaw: -4, lean: 2, hd: { y: -8, p: 13, r: 3 }, f: { ...MOODS.deadpan, lidA: 0.55, lidB: 0.55, gx: 0, gy: 0.5 }, A: { x: -40, y: 96, b: 1, h: "fist", z: 0.8 }, B: { x: 44, y: 92, b: -1, h: "relax", r: 0, z: 0.9 } }]]);
const sir = loop((t) => breathe(SIR(t), t + 0.7, 0.8), T);
/** jumps in on the ding, creeps closer while he hopes, sinks back when the board does */
export const camAt = (f) => { f = clock(f); const wave = S((f - 20) * W), hit = E.back(cl((f - UP) / 6)), hope = io(cl((f - UP - 6) / 58)), back = io(cl((f - DOWN - 4) / 46)), q = (0.62 * hit + 0.38 * hope) * (1 - back), d = f - UP, jolt = d >= 0 && d < 14 ? 0.03 * Math.exp(-d * 0.32) * S(d * 2.1 + 0.8) : 0; return from([0.10 + 0.05 * q, 0, -0.1], { a: 2.0 * wave, d: 4.95 - 1.05 * q, h: 1.16, y: 1.44 + 0.03 * q + jolt, fov: 40, roll: 1.6 * jolt / 0.03 * 0.4 }); };
const ticket = (g, p) => { const w = wrist(p, "A"); g.save(); g.translate(310 + w.x - p.x, SOLE - w.y - 34); g.rotate((p.A.r || 0) * 0.017 - 0.06); g.fillStyle = "#fffaf0"; g.strokeStyle = "#1a1220"; g.lineWidth = 7; g.lineJoin = "round"; g.beginPath(); g.rect(-74, -58, 148, 104); g.fill(); g.stroke(); g.fillStyle = "#c8281e"; g.fillRect(-70, -54, 140, 22); g.fillStyle = "#1a1220"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = '800 64px "Kohinoor Devanagari","Noto Sans Devanagari",sans-serif'; g.fillText("३०३", 0, 12); g.restore(); };
export const cardsAt = (f, c, look) => { const t = clock(f) / 30, o = { look, c: c.position }; return [person("sir", sir, t, { ...o, at: [-0.34, 0.30, -1.86], who: P.officer }), person("manche", me, t, { ...o, at: [0.34, 0, 0], extra: ticket })]; };
export const sameShot = () => true;
let BOARD; /** what the joke needs (tools/check.mjs) */
export const MUST = [{ name: "the token board", from: 0, to: TOTAL - 1, obj: () => BOARD }];
export const buildProps = ({ scene, toolkit }) => { const T = toolkit({ opts: {} }), F = '"Kohinoor Devanagari","Noto Sans Devanagari",sans-serif';
  BOARD = new THREE.Group(); scene.add(BOARD); const board = ["३०१", "३०२", "– –"].map((n) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.46), new THREE.MeshBasicMaterial({ map: T.canv(1024, 380, (g, w, h) => { g.fillStyle = "#15090a"; g.fillRect(0, 0, w, h); g.fillStyle = "#ff4a2e"; g.shadowColor = "#ff3a1e"; g.shadowBlur = 34; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `800 210px ${F}`; g.fillText("टोकन " + n, w / 2, h * 0.55); }), color: new THREE.Color(1.6, 1.6, 1.6) })); m.position.set(-0.08, 2.66, -0.92); BOARD.add(m); return m; });
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.56, 0.10), new THREE.MeshStandardMaterial({ color: 0x23212a, roughness: 0.5 })); back.position.set(-0.08, 2.66, -0.98); back.castShadow = true; BOARD.add(back);
  return (f) => { f = clock(((f % TOTAL) + TOTAL) % TOTAL); const n = f >= DOWN ? 0 : f >= DOWN - 6 ? (f % 4 < 2 ? 2 : 1) : f >= UP ? 1 : 0; board.forEach((b, i) => { b.visible = i === n; b.material.color.setScalar(1.6 + 2.2 * Math.max(0, 1 - Math.abs(f - UP - 1) / 5)); }); /* the board flares up when it changes */ }; };
