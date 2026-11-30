// "गजेडीको आँखा किन रातो?" (thc, Nepali, Instagram) — pure functions of f (30 fps).
// Voice inbox/thc.wav 27.93 s = 838 frames, loops (shot 15 lands on the frame-0 camera). Style A key-phrase overlays (work/text.json).
// Carried moves: pull-back (1-2, the cloud flies off toward the lineup), whip-pans street bench <-> lineup (3, 4, 5),
// push into THC + cool flash into the body (6-7), tilt down to the gauge (8), push into the eye (10), whip-zoom loop (15).
import * as T from "./toon.js";
import { clamp, lin, smooth, easeOut, easeIn, back, spring, q, camFromKeys, drift, kick, idle, blinkAt, mixv } from "./motion.js";
import { A_SEAT, B_SEAT, OWNER, KETTLE, BULBS, LAMP, LINEUP, SPOT } from "./world.js";

export const TOTAL = 838;
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const inOut = (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

export const SHOTS = [
  { id: 1, f0: 0, f1: 44 },     // XCU: A's wide red eyes, the cloud with "?" beside him (आखिर गजेडीको)
  { id: 2, f0: 44, f1: 110 },   // pull back: the bench, B stares at his eyes; the cloud flies off left (आँखा चाहिँ किन रातो हुन्छ?)
  { id: 3, f0: 110, f1: 178 },  // whip to the lineup: the detective points his magnifier at the धुवाँ cloud (तपाईंलाई ... धुवाँले आँखा पोलेर)
  { id: 4, f0: 178, f1: 236 },  // whip back: A + B nod smugly, arms crossed, thumbs up (हो जस्तो लाग्थ्यो, होइन?)
  { id: 5, f0: 236, f1: 277 },  // whip to the lineup: finger wag, the cloud shrugs and drifts off, the spot dies (असली दोषी हो…)
  { id: 6, f0: 277, f1: 314 },  // SNAP: the spot hits THC (THC)
  { id: 7, f0: 314, f1: 382 },  // body cut-away: vessels widen, valves open (यसले शरीरका रगतका नलीहरू खुला गरिदिन्छ)
  { id: 8, f0: 382, f1: 432 },  // tilt down: the blood-pressure needle drops (रक्तचाप घट्छ)
  { id: 9, f0: 432, f1: 483 },  // bench: A dizzy, grabs the bench, stars; B steadies him (जसले गर्दा कसैलाई रिँगटा पनि लाग्छ)
  { id: 10, f0: 483, f1: 578 }, // the eye XCU: tiny vessels fill red (आँखाका सानासाना नसाहरूमा रगत भरिन्छ)
  { id: 11, f0: 578, f1: 622 }, // A MCU: both eyes flash red (अनि आँखा रातो!)
  { id: 12, f0: 622, f1: 684 }, // two thought bubbles, crossed out: tired, burning (आँखा थाकेको या पोलेर होइन)
  { id: 13, f0: 684, f1: 748 }, // pull back + roll: sheepish A, the "inside" bubble pops out (भित्रको कुरा बाहिर आएको हो)
  { id: 14, f0: 748, f1: 806 }, // B tags him on the phone, the @ chip flies (आफ्नो गजेडी साथीलाई ट्याग गरेर)
  { id: 15, f0: 806, f1: 838 }, // whip-zoom into his red eyes = frame 0 (सुनाउनुस्, किन कि?)
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.f0 && f < s.f1) ?? SHOTS[SHOTS.length - 1];
const place = (id) => (id === 7 || id === 8 ? "body" : id === 10 ? "eye" : "street");
const atLineup = (id) => id === 3 || id === 5 || id === 6;

export const LIGHTS = {
  dusk: { top: "#1a2a5a", hor: "#e8906a", bot: "#2a2a3a", fog: "#3a4470", fogNear: 14, fogFar: 90, sun: "#ffb07a", sunI: 1.1, az: 250, el: 12, sunSky: "#ff9a6a", hemiSky: "#5a72c8", hemiGround: "#2a2a40", hemiI: 0.72, card: "#f6f2ee", sat: 0.98, vig: 0.42 },
  lineup: { top: "#0c1230", hor: "#34407a", bot: "#141428", fog: "#20284c", fogNear: 12, fogFar: 70, sun: "#8aa4ff", sunI: 0.55, az: 250, el: 22, sunSky: "#4a5aa8", hemiSky: "#4a5aa8", hemiGround: "#1e2036", hemiI: 0.5, card: "#dfe4ff", sat: 1.0, vig: 0.52 },
  alert: { top: "#14183a", hor: "#8a3a4a", bot: "#1a1a2a", fog: "#2a2240", fogNear: 12, fogFar: 80, sun: "#ff6a5a", sunI: 1.0, az: 250, el: 14, sunSky: "#c83a4a", hemiSky: "#4a5aa8", hemiGround: "#3a2228", hemiI: 0.7, card: "#ffe2dc", sat: 1.02, vig: 0.5 },
  lab: { top: "#0a2a48", hor: "#1a4a6a", bot: "#06182a", fog: "#0a2a48", fogNear: 40, fogFar: 200, sun: "#ffffff", sunI: 1.0, az: 180, el: 50, sunSky: "#1a4a6a", hemiSky: "#ffffff", hemiGround: "#ffffff", hemiI: 1.0, card: "#f0f8ff", sat: 1.12, vig: 0.3 },
  eye: { top: "#2a0a12", hor: "#4a1018", bot: "#1a0408", fog: "#3a0a12", fogNear: 40, fogFar: 200, sun: "#ffffff", sunI: 1.0, az: 180, el: 50, sunSky: "#5a1018", hemiSky: "#ffffff", hemiGround: "#ffffff", hemiI: 1.0, card: "#ffffff", sat: 1.08, vig: 0.34 },
};
const lightName = (id) => (place(id) === "body" ? "lab" : place(id) === "eye" ? "eye" : id === 5 || id === 6 ? "lineup" : id === 11 ? "alert" : "dusk");
export const lightAt = (f) => LIGHTS[lightName(shotAt(f).id)];

// ---------------- positions ----------------
const AX = A_SEAT[0], AZ = A_SEAT[2];
const EYES_A = [AX, 1.3, AZ];                       // A's eye line (seated); tuned on the stills
const PAIR = [0.02, 1.2, -0.5], BENCH_L = [0.02, 1.15, -0.5];
const LZ = LINEUP[2], CLOUD = [-4.85, 1.18, LZ + 0.45], THC = [-4.02, 0.08, LZ + 0.45], DET = [-3.42, 0, LZ + 1.0];
const LINE_L = [-4.05, 1.15, LZ + 0.5];
const CARD = { body: [300, 1.5, 0], eye: [400, 1.5, 0] };
const cardCam = (c, d = 4.12, dy = 0, dx = 0) => ({ pos: [c[0] + dx, c[1] + dy, c[2] + d], look: [c[0] + dx, c[1] + dy, c[2]], fov: 40 });
const arcK = (f, c, r, deg, y, ly = 0, fov = 40, ease) => { const a = deg * Math.PI / 180; return { f, pos: [c[0] + r * Math.sin(a), y, c[2] + r * Math.cos(a)], look: [c[0], c[1] + ly, c[2]], fov, ...(ease ? { ease } : {}) }; };
// the frame-0 camera: XCU of A's eyes (shot 15 must land exactly here)
const CAM0 = { pos: [AX + 0.1, EYES_A[1] - 0.06, AZ + 1.9], look: [AX + 0.09, EYES_A[1] - 0.1, AZ], fov: 40 };
const K = {
  1: [{ f: 0, ...CAM0 }, { f: 44, pos: [AX + 0.08, EYES_A[1] - 0.06, AZ + 1.65], look: [AX + 0.07, EYES_A[1] - 0.1, AZ], fov: 40, ease: "lin" }],
  2: [{ f: 44, pos: [AX + 0.08, EYES_A[1] - 0.06, AZ + 1.65], look: [AX + 0.07, EYES_A[1] - 0.1, AZ], fov: 40 },
      { f: 68, pos: [AX + 0.4, 1.36, AZ + 2.6], look: [AX + 0.25, 1.22, AZ], fov: 40, ease: "smooth" },
      arcK(110, PAIR, 4.4, 10, 1.45, 0.05, 40, "smooth")],
  3: [{ f: 120, pos: [-3.5, 1.5, 4.9], look: LINE_L, fov: 40 }, { f: 178, pos: [-3.92, 1.45, 4.4], look: [-3.98, 1.12, LZ + 0.5], fov: 40, ease: "lin" }],
  4: [arcK(188, BENCH_L, 4.0, -14, 1.45, 0.05), arcK(236, BENCH_L, 3.5, -2, 1.42, 0.05, 40, "lin")],
  5: [{ f: 246, pos: [-3.92, 1.45, 4.4], look: [-3.98, 1.12, LZ + 0.5], fov: 40 }, { f: 277, pos: [-4.1, 1.38, 3.6], look: [-4.15, 1.1, LZ + 0.5], fov: 40, ease: "lin" }],
  6: [{ f: 277, pos: [-4.1, 1.32, 3.3], look: [THC[0], 0.86, THC[2]], fov: 40 }, { f: 314, pos: [-4.04, 1.02, 1.85], look: [THC[0], 0.8, THC[2]], fov: 40, ease: "in" }],
  7: [{ f: 314, ...cardCam(CARD.body, 3.6, 0.12) }, { f: 382, ...cardCam(CARD.body, 3.2, 0.32), ease: "lin" }],
  8: [{ f: 382, ...cardCam(CARD.body, 3.2, 0.32) }, { f: 402, ...cardCam(CARD.body, 2.15, -0.72) }, { f: 432, ...cardCam(CARD.body, 1.95, -0.76), ease: "lin" }],
  9: [arcK(432, BENCH_L, 3.9, 14, 1.42, 0.05), arcK(483, BENCH_L, 3.5, -4, 1.4, 0.05, 40, "lin")],
  10: [{ f: 483, ...cardCam(CARD.eye, 3.7, -0.02) }, { f: 578, ...cardCam(CARD.eye, 2.7, -0.04), ease: "lin" }],
  11: [arcK(578, [AX, EYES_A[1] - 0.12, AZ], 1.9, -8, EYES_A[1] - 0.02), arcK(622, [AX, EYES_A[1] - 0.12, AZ], 1.5, 4, EYES_A[1] - 0.04, 0, 40, "lin")],
  12: [arcK(622, [AX + 0.02, 1.5, AZ], 2.9, 12, 1.52), arcK(684, [AX + 0.02, 1.5, AZ], 2.6, -2, 1.5, 0, 40, "lin")],
  13: [arcK(684, [AX + 0.1, 1.42, AZ], 2.0, -6, 1.45), arcK(748, PAIR, 4.4, 6, 1.45, 0.05, 40, "out")],
  14: [arcK(748, PAIR, 4.4, 6, 1.45, 0.05), arcK(806, [0.0, 1.2, -0.5], 3.8, -6, 1.42, 0.05, 40, "lin")],
};
const blendCam = (a, b, t) => ({ pos: mixv(a.pos, b.pos, t), look: mixv(a.look, b.look, t), fov: a.fov + (b.fov - a.fov) * t });
const KICKS = [[148, 0.008, 6], [277, 0.01, 6], [357, 0.01, 6], [405, 0.012, 7], [585, 0.024, 8], [648, 0.008, 6], [672, 0.008, 6], [786, 0.01, 6]];
export const camAt = (f) => {
  const s = shotAt(f), id = s.id; let c;
  const whip = (a0, a1, A, B) => blendCam(A, B, inOut(lin(f, a0, a1)));
  if (id === 3 && f < 120) c = whip(110, 120, camFromKeys(K[2], 110), camFromKeys(K[3], 120));
  else if (id === 4 && f < 188) c = whip(178, 188, camFromKeys(K[3], 178), camFromKeys(K[4], 188));
  else if (id === 5 && f < 246) c = whip(236, 246, camFromKeys(K[4], 236), camFromKeys(K[5], 246));
  else if (id === 15) { const A = camFromKeys(K[14], 806); c = blendCam(A, CAM0, easeIn(lin(f, 806, 838)) * 0.15 + 0.85 * inOut(lin(f, 810, 838))); }
  else c = camFromKeys(K[id], f);
  if (place(id) !== "street") c = { ...c, pos: [c.pos[0] + 0.07 * Math.sin((f - s.f0) * 0.03), c.pos[1], c.pos[2]] };
  const dr = id === 1 || id === 15 ? [0, 0, 0] : drift(f, 0.008, id);
  let look = c.look.slice();
  for (const [a, amp, n] of KICKS) { const k = kick(f, a, amp, n); look = [look[0] + k[0], look[1] + k[1], look[2]]; }
  if (id === 10) { const E = 838 / 96 * 2, ph = ((f - 0) % E), k = (ph < 4 ? 0.007 * Math.sin(ph * 0.8) : 0) + (ph >= 5 && ph < 9 ? 0.004 * Math.sin((ph - 5) * 0.8) : 0); look = [look[0], look[1] + k * (0.6 + 0.8 * lin(f, 483, 578)), look[2]]; }
  const roll = id === 9 ? 2.2 * Math.sin((f - 432) * 0.16) : id === 13 ? 3 * smooth(lin(f, 690, 740)) : 0;
  return { pos: add3(c.pos, dr), look, fov: c.fov ?? 40, roll };
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const id = shotAt(f).id, c = camAt(f);
  if (id === 1 || id === 15 || id === 11) return { focus: dist(c.pos, [AX, EYES_A[1], AZ + 0.05]), cInf: 1.4 };
  if (id === 2) return { focus: dist(c.pos, [AX + 0.2, 1.25, AZ]), cInf: 1.2 };
  if (id === 3 || id === 5) return { focus: dist(c.pos, [-3.9, 1.1, LZ + 0.6]), cInf: 1.0 };
  if (id === 6) return { focus: dist(c.pos, [THC[0], 0.8, THC[2]]), cInf: 1.2 };
  if ([4, 9, 14].includes(id)) return { focus: dist(c.pos, PAIR), cInf: 1.1 };
  if (id === 12 || id === 13) return { focus: dist(c.pos, [AX, 1.4, AZ]), cInf: 1.2 };
  return { focus: 30, cInf: 0 }; };
export const flashAt = (f) => {
  const fl = (a, len, k = 0.2, col = "#ffffff") => (f >= a - 2 && f < a + len ? { k: k * (f < a ? lin(f, a - 2, a) : 1 - smooth(lin(f, a, a + len))), col } : null);
  const dip = f >= 583 && f < 585 ? { k: 0.35, col: "#3a0408" } : null;
  return dip ?? fl(314, 8, 0.1, "#cfe8ff") ?? fl(432, 10, 0.1, "#ffe6d0") ?? fl(483, 8, 0.08, "#ffd0d0") ?? fl(585, 12, 0.16, "#ff6a6a") ?? fl(277, 10, 0.1, "#fff2c8") ?? { k: 0 };
};

// ---------------- world state ----------------
/** where the lineup spotlight points (x on the wall) and how bright it is */
const spotAt = (f) => { const id = shotAt(f).id;
  if (id === 3) return { x: CLOUD[0], k: 1 };
  if (id === 5) return { x: CLOUD[0] - 0.9 * smooth(lin(f, 252, 272)), k: 1 - 0.85 * smooth(lin(f, 258, 272)) };
  if (id === 6) return { x: THC[0], k: f < 277 ? 0.15 : 1 };
  return { x: CLOUD[0], k: 0.6 }; };
const lampsAt = (f) => { const id = shotAt(f).id; if (place(id) !== "street") return [];
  const fl = 1 + 0.04 * Math.sin(f * 0.7), sp = spotAt(f);
  if (atLineup(id)) return [{ pos: [sp.x, 1.7, LZ + 1.1], col: "#fff0c8", i: 9 * sp.k, d: 4 }, { pos: BULBS[0], col: "#ffb060", i: 3.5 * fl, d: 5.5 }, { pos: LAMP, col: "#9ab4ff", i: 4, d: 12 }];
  if (id === 11) return [{ pos: [AX, 1.6, AZ + 0.8], col: "#ff4a3a", i: 4 + 2.5 * Math.max(0, 1 - (f - 585) / 20) * (f >= 585 ? 1 : 0), d: 5 }, { pos: BULBS[1], col: "#ffb070", i: 2.5, d: 5 }, { pos: LAMP, col: "#7a9aff", i: 5, d: 12 }];
  return [{ pos: BULBS[0], col: "#ffb060", i: 4.2 * fl, d: 5.5 }, { pos: BULBS[2], col: "#ffb060", i: 4.2 * fl, d: 5.5 }, { pos: LAMP, col: "#ffcf8a", i: 6, d: 10 }]; };
export const worldAt = (f) => ({ camPos: camAt(f).pos, lamps: lampsAt(f) });
export const shadowCenter = (f) => (atLineup(shotAt(f).id) ? [-3.6, 0, -1.0] : [0, 0, -1.2]);
export const shadowSize = () => 6;

// ---------------- cards ----------------
const keyOf = (o) => JSON.stringify(o, (k, v) => (typeof v === "number" ? Math.round(v * 1000) / 1000 : v));
const pop = (f, a, n = 10, s = 1.7) => (f < a ? 0 : Math.max(0.01, back(lin(f, a, a + n), s)));
const win = (f, a, b, n = 9) => smooth(lin(f, a, a + n)) * (1 - smooth(lin(f, b - n, b)));
const proxy = (id, pos, w, h) => ({ id, pos, h, key: "proxy", draw: () => {}, res: 0.05, design: [Math.round(1000 * w / h), 1000], anchor: "center", bill: "fixed", rotY: 0, noTint: true, protect: true });
const fx = (id, pos, h, key, draw, design = [300, 300], extra = {}) => ({ id, pos, h, key, draw, res: 0.8, design, noTint: true, anchor: "center", bill: "screen", ...extra });
const person = (id, pos, h, key, draw, design = [600, 1000], extra = {}) => ({ id, pos, h, key, draw, res: 1.2, design, blobR: 0.32, shadow: true, groundY: pos[1], protect: false, ...extra });
const big = (id, pos, key, draw, extra = {}) => ({ id, pos, h: 3.0, key, draw, res: 1, design: [1000, 1780], anchor: "center", bill: "fixed", rotY: 0, noTint: false, ...extra });
const HEAD_Y0 = 200, HEAD_H = 500;                   // the hi-res head crop of a seated 2.25 m card (design rows 200-700)
/** a hi-res copy of the top of a person card, a hair in front of it (XCU without blur) */
const headCard = (id, base, cam, draw, res = 4) => { const h = base.h * HEAD_H / 1000, cy = base.pos[1] + 0.975 * base.h - ((HEAD_Y0 + HEAD_H / 2) / 1000) * base.h;
  const dir = norm(sub3(cam, [base.pos[0], cy, base.pos[2]])), pos = add3([base.pos[0], cy, base.pos[2]], dir.map((v) => v * 0.02));
  return { id, pos, h, key: base.key + "|hd", draw: (p) => { p.g.translate(0, -HEAD_Y0); draw(p); }, res, design: [600, HEAD_H], anchor: "center", protect: false }; };

// ---- A, the red-eyed friend ----
const aState = (f, id) => { const bl = blinkAt(f, 3);
  const st = { L: ["hang", "hang", 0], R: ["glassC", "glassC", 0], expr: "redWide", blink: bl, red: 0.85, glass: 0.7, steam: q((f * 0.03) % 1, 0.1), look: 0, tilt: 0, headTilt: 0 };
  if (id === 1 || id === 15 || id === 11) { st.steam = -1; } if (id === 1 || id === 15) { st.look = q(0.3 * Math.sin(f * 0.08), 0.1); st.headTilt = 0; st.blink = 0; }
  if (id === 2) { st.expr = f < 70 ? "redWide" : "redO"; st.look = f > 70 ? 0.6 : 0; }
  if (id === 4) { const cr = q(smooth(lin(f, 186, 196)), 0.1), th = q(smooth(lin(f, 204, 213)), 0.1); st.L = ["hang", "crossT", cr]; st.R = th > 0 ? ["crossT", "thumb", th] : ["glassC", "crossT", cr]; st.glass = null;
    st.expr = f < 200 ? "redSmug" : "redGrin"; st.headTilt = q(5 * Math.sin((f - 188) * 0.32) * (f < 230 ? 1 : 0), 1); st.look = 0.4; }
  if (id === 9) { const g = q(smooth(lin(f, 436, 446)), 0.1); st.L = ["hang", "grabT", g]; st.R = ["glassC", "grabT", g]; st.glass = null; st.expr = f > 440 ? "dazed" : "redShock"; st.headTilt = q(7 * Math.sin((f - 432) * 0.2), 1); st.sweat = 0.6; }
  if (id === 11) { st.expr = "redShock"; st.red = f < 585 ? 0.85 : 1; st.glowEyes = q(f < 585 ? 0 : 0.5 + 0.5 * Math.max(0, 1 - (f - 585) / 30), 0.1); st.blink = 0; }
  if (id === 12) { st.expr = f < 640 ? "redO" : "redSheep"; st.red = 1; st.headTilt = f > 646 ? q(5 * Math.sin((f - 646) * 0.35), 1) : 0; st.look = f < 650 ? -0.6 : 0.6; }
  if (id === 13) { st.expr = "redSheep"; st.red = 1; st.blush = q(smooth(lin(f, 690, 704)), 0.25); st.sweat = 0.7; st.glowEyes = q(0.3 + 0.2 * Math.sin(f * 0.3), 0.1); st.R = ["glassC", "cheek", q(win(f, 700, 744, 10), 0.1)]; st.glass = st.R[2] > 0.5 ? null : 0.6; }
  if (id === 14) { st.expr = f < 790 ? "redO" : "redGrin"; st.red = 1; st.look = 0.8; st.glass = 0.5; }
  if (id === 15) { st.expr = "redWide"; st.red = 0.85; st.look = 0; }
  return st; };
const bState = (f, id) => { const sb = { L: ["hang", "hang", 0], R: ["glassC", "glassC", 0], expr: "smile", blink: blinkAt(f, 4), glass: 0.7, look: -0.6 };
  if (id === 1 || id === 2) { const lean = q(smooth(lin(f, 50, 62)), 0.1); sb.expr = f > 56 ? "stareT" : "smile"; sb.headTilt = -6 * lean; sb.R = ["glassC", "point", q(win(f, 62, 104, 10), 0.1)]; sb.look = -1; }
  if (id === 4) { const cr = q(smooth(lin(f, 190, 200)), 0.1); sb.L = ["hang", "crossT", cr]; sb.R = ["glassC", "crossT", cr]; sb.glass = null; sb.expr = "smile"; sb.headTilt = q(-5 * Math.sin((f - 190) * 0.32) * (f < 230 ? 1 : 0), 1); }
  if (id === 9) { sb.L = ["hang", "steadyT", q(smooth(lin(f, 444, 454)), 0.1)]; sb.expr = "worry"; sb.look = -1; }
  if (id === 12) sb.expr = "smile";
  if (id === 13) { sb.expr = f > 700 ? "laugh" : "smile"; sb.headTilt = f > 700 ? 6 : 0; }
  if (id === 14) { const ph = q(smooth(lin(f, 752, 764)), 0.1); sb.R = ["glassC", "phoneOutC", ph]; sb.glass = null; sb.phone = ph > 0.5 ? "@" : null; sb.expr = f > 786 ? "laugh" : "sly"; sb.look = f > 786 ? -1 : 0; }
  if (id === 15) { sb.expr = "laugh"; sb.R = ["phoneOutC", "glassC", q(smooth(lin(f, 806, 818)), 0.1)]; sb.glass = 0.7; }
  return sb; };
const street = (f, id, A, cam) => { if (place(id) !== "street") return;
  // A + B on the bench
  const st = aState(f, id), wob = id === 9 ? 0.07 * Math.sin((f - 432) * 0.18) * smooth(lin(f, 434, 444)) : 0;
  const ap = [AX, idle(f, 3).dy, AZ];
  const aCard = person("A", ap, 2.25, "A|" + keyOf(st), (p) => T.drawFriendT(p, "a", st), [600, 1000], { rotZ: wob });
  A.push(aCard);
  if ([1, 2, 11, 15].includes(id) && !(id === 2 && f > 72) && !(id === 15 && f < 816)) A.push(headCard("Ahd", aCard, cam, (p) => T.drawFriendT(p, "a", st)));
  A.push(proxy("pxA", [AX, 1.27, AZ + 0.06], 0.46, 0.46));
  const sb = bState(f, id), bp = [B_SEAT[0], idle(f, 4).dy, B_SEAT[2]];
  A.push(person("B", bp, 2.25, "B|" + keyOf(sb), (p) => T.drawFriendT(p, "b", sb)));
  if ([4, 9, 13, 14].includes(id)) A.push(proxy("pxB", [bp[0], 1.28, bp[2] + 0.06], 0.5, 0.56));
  // the owner pours on a loop behind the counter
  const pr = ((f + 20) % 90) / 90, pouring = pr > 0.25 && pr < 0.7;
  const so = { pour: q(pouring ? lin(pr, 0.25, 0.7) : pr < 0.25 ? 0 : 1, 0.05), expr: id === 11 ? "shock" : id === 13 ? "laugh" : "smile", blink: blinkAt(f, 5), pose: id === 11 ? ["clasp", "clasp", 0] : ["pourC", "pourC", 0] };
  A.push(person("own", [OWNER[0], idle(f, 5).dy, OWNER[2]], 2.25, "own|" + keyOf(so), (p) => T.drawOwnerC(p, so), [600, 1000], { blobR: 0 }));
  const sd = { wag: q((f * 0.09) % 1, 0.125), beg: id === 14 ? q(0.5 + 0.5 * Math.sin(f * 0.15), 0.25) : 0, tongue: f % 60 < 40 ? 1 : 0 };
  A.push({ id: "dog", pos: [1.25, 0, 0.1], h: 0.62, key: "dog|" + keyOf(sd), draw: (p) => T.drawDogC(p, sd), res: 1, design: [500, 500], blobR: 0.22, shadow: true, groundY: 0, protect: false });
  // the detective at the lineup (seen from the street cameras)
  const ds = { L: ["hang", "magT", 0], R: ["hang", "hang", 0], expr: "sly", blink: blinkAt(f, 6), mag: 1, look: -0.6 };
  if (id === 3) { ds.L = ["hang", "magT", q(smooth(lin(f, 138, 148)), 0.1)]; ds.expr = f > 148 ? "aha" : "sly"; }
  if (id === 5) { ds.L = ["magT", "hang", q(smooth(lin(f, 238, 246)), 0.1)]; ds.R = ["hang", "wagT", q(smooth(lin(f, 240, 248)), 0.1)]; ds.wag = q(((f - 240) / 10) % 1, 0.1); ds.expr = "sternT"; }
  if (id === 6) { ds.L = ["hang", "hang", 0]; ds.expr = "stareT"; ds.look = -1; }
  A.push(person("D", [DET[0], idle(f, 6).dy, DET[2]], 2.3, "D|" + keyOf(ds), (p) => T.drawDetT(p, ds)));
  if (atLineup(id)) A.push(proxy("pxD", [DET[0], 1.62, DET[2] + 0.06], 0.5, 0.56));
  // the cloud suspect: beside A's head (1-2, 15), flies off to the lineup (2), stands there (3-5), drifts off (5)
  { let pos = null, cs = { q: 0, shrug: 0, expr: "worry", look: 0, t: q((f * 0.02) % 1, 0.05), placard: true }, h = 0.9;
    const besideA = [AX + 0.3, 1.47 + 0.02 * Math.sin(f * 0.15), AZ + 0.1];
    if (id === 1 || (id === 2 && f < 92)) { pos = besideA; h = 0.3; cs.q = 1; cs.placard = false; cs.look = -1; }
    else if (id === 2) { const t = easeIn(lin(f, 92, 110)); pos = [besideA[0] - 3.4 * t, besideA[1] + 0.4 * Math.sin(Math.PI * t), besideA[2] - 0.4 * t]; h = 0.3 + 0.3 * t; cs.placard = false; }
    else if (id === 3 || id === 4) { pos = [CLOUD[0], CLOUD[1] + 0.03 * Math.sin(f * 0.12), CLOUD[2]]; cs.expr = f > 150 ? "worry" : "grin"; }
    else if (id === 5) { const t = smooth(lin(f, 254, 276)); cs.shrug = q(win(f, 240, 262, 6), 0.1); cs.expr = "grin"; pos = [CLOUD[0] - 1.4 * t, CLOUD[1] + 0.25 * t, CLOUD[2]]; }
    else if (id === 15 && f >= 816) { const k = pop(f, 816, 12); pos = besideA; h = 0.3 * k; cs.q = 1; cs.placard = false; cs.look = -1; }
    if (pos) A.push({ id: "cloud", pos, h, key: "cl|" + keyOf(cs), draw: (p) => T.drawCloudT(p, cs), res: h < 0.5 ? 2.2 : 1.2, design: [500, 600], anchor: "center", protect: false, rotZ: 0.06 * Math.sin(f * 0.1) }); }
  // THC: drops in on the reveal (5 -> 6), glint
  if (id === 6 || (id === 5 && f >= 268)) { const k = f < 277 ? -1 + 0 * f : 0; const drop = 1.2 * (1 - smooth(lin(f, 266, 275))) + (f >= 275 && f < 281 ? -0.03 * Math.sin(Math.PI * (f - 275) / 6) : 0); const gl = id === 6 && f >= 286 && f < 306 ? q(lin(f, 286, 306), 0.05) : -1;
    const ts = { glint: gl, t: q((f * 0.02) % 1, 0.05) };
    A.push({ id: "thc", pos: [THC[0], THC[1] + drop, THC[2]], h: 1.25, key: "thc|" + keyOf(ts), draw: (p) => T.drawThcT(p, ts), res: 1.6, design: [500, 700], blobR: 0.2, shadow: true, groundY: THC[1], protect: true }); }
};

// ---- effects + props ----
const fxs = (f, id, A, cam) => {
  const pl = place(id);
  if (pl === "street") { const t = q((f * 0.025) % 1, 0.0625); A.push(fx("ksteam", [KETTLE[0] - 0.05, 1.75, KETTLE[2]], 0.6, "steam|" + t, (p) => T.drawSteamM(p, t), [300, 300], { blend: "alpha", opacity: 0.8 }));
    for (let i = 0; i < 3; i++) A.push(fx("halo" + i, BULBS[i], 0.55, "halo", (p) => { const g = p.g, gr = g.createRadialGradient(150, 150, 0, 150, 150, 148); gr.addColorStop(0, "rgba(255,210,140,0.8)"); gr.addColorStop(0.3, "rgba(255,170,90,0.25)"); gr.addColorStop(1, "rgba(255,150,60,0)"); g.fillStyle = gr; g.fillRect(0, 0, 300, 300); }, [300, 300], { blend: "add", opacity: 0.9 }));
    // the spotlight pool on the lineup wall
    const sp = spotAt(f); if (sp.k > 0.05) A.push({ id: "pool", pos: [sp.x, 1.25, LZ + 0.02], h: 1.9, key: "pool", draw: (p) => T.drawPoolT(p), res: 0.6, design: [400, 400], anchor: "center", bill: "fixed", rotY: 0, blend: "add", opacity: 0.85 * sp.k, noTint: true }); }
  // depth particles in front of the cut-away cards
  if (pl === "body" || pl === "eye") { const C0 = CARD[pl], col = pl === "body" ? "150,210,255" : "255,120,120";
    for (let i = 0; i < 12; i++) { const z = 0.5 + 2.2 * rnd(i + 3), x = C0[0] + (rnd(i + 7) - 0.5) * 2.4, y = C0[1] + ((rnd(i + 11) * 3.2 + f * 0.004 * (1 + rnd(i))) % 3.2) - 1.6, h = 0.06 + 0.1 * rnd(i + 5);
      A.push(fx("dp" + i, [x, y, C0[2] + z], h, "dp|" + col, (p) => { const g = p.g, gr = g.createRadialGradient(150, 150, 0, 150, 150, 148); gr.addColorStop(0, `rgba(${col},0.95)`); gr.addColorStop(0.45, `rgba(${col},0.35)`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(0, 0, 300, 300); }, [300, 300], { blend: "add", opacity: 0.8 })); } }
  // the body card: hook 316-345, open on खुला (348-362), the gauge drops on घट्छ (403-416)
  if (pl === "body") { const bs = { open: q(lin(f, 340, 376), 0.02), hook: q(lin(f, 316, 344), 0.02), bp: q(id === 8 ? 1 - 0.85 * clamp(spring(f - 403, 0.5, 0.16)) : 1, 0.02), arrow: q(smooth(lin(f, 412, 420)), 0.25), t: q((f * 0.02) % 1, 0.02) };
    A.push(big("body", CARD.body, "body|" + keyOf(bs), (p) => T.drawBodyT(p, bs)));
    if (id === 8) A.push(proxy("pxG", [CARD.body[0], 0.42, CARD.body[2] + 0.02], 0.72, 0.72)); }
  if (pl === "eye") { const es = { fill: q(smooth(lin(f, 496, 568)), 0.02), look: q(0.25 * Math.sin((f - 483) * 0.05), 0.05) };
    A.push(big("eye", CARD.eye, "eye|" + keyOf(es), (p) => T.drawEyeT(p, es))); A.push(proxy("pxE", [CARD.eye[0], 1.5, CARD.eye[2] + 0.02], 1.4, 1.1)); }
  // THC glint sparkle + the spot snap glitter
  if (id === 6 && f >= 277 && f < 300) { const t = q((f - 277) / 23, 0.05); A.push(fx("snap", [THC[0], 0.9, THC[2] + 0.15], 1.0, "glit|" + t, (p) => T.fxGlitter(p, t, 22, "255,236,170"), [500, 500], { blend: "add" })); }
  // dizzy stars over A (9)
  if (id === 9 && f >= 440) { const t = q(((f - 440) * 0.04) % 1, 0.04); A.push(fx("stars", [AX, 1.72, AZ + 0.1], 0.5 * pop(f, 440, 8), "stars|" + t, (p) => T.fxStars(p, t), [420, 220], { noTint: false })); }
  // thought bubbles: tired + burning, crossed on थाकेको / पोलेर (12)
  if (id === 12) { const c1 = q(smooth(lin(f, 646, 656)), 0.1), c2 = q(smooth(lin(f, 668, 678)), 0.1);
    A.push(fx("bubT", [AX - 0.3, 1.86, AZ + 0.1], 0.44 * pop(f, 624, 10), "bubT|" + c1, (p) => T.drawIconBubT(p, "tired", c1), [500, 460], { noTint: false, protect: true }));
    if (f >= 648) A.push(fx("bubB", [AX + 0.3, 1.9, AZ + 0.1], 0.44 * pop(f, 648, 10), "bubB|" + c2, (p) => T.drawIconBubT(p, "burn", c2), [500, 460], { noTint: false, protect: true })); }
  // the "inside" bubble pops out of his eyes (13)
  if (id === 13 && f >= 694) { const k = pop(f, 694, 12), rise = 0.25 * easeOut(lin(f, 694, 712));
    A.push(fx("bubI", [AX + 0.25, 1.62 + rise, AZ + 0.14], 0.42 * k, "bubI", (p) => T.drawIconBubT(p, "inside", 0), [500, 460], { noTint: false, protect: true }));
    if (f < 706) { const t = q((f - 694) / 12, 0.1); A.push(fx("popI", [AX, 1.34, AZ + 0.12], 0.5, "glit|" + t, (p) => T.fxGlitter(p, t, 14, "255,150,150"), [500, 500], { blend: "add" })); } }
  // the @ tag flies from B's phone to A (14)
  if (id === 14 && f >= 784 && f < 798) { const t = easeOut(lin(f, 784, 800)), a = [B_SEAT[0] + 0.15, 1.15, B_SEAT[2] + 0.2], b = [AX + 0.05, 1.6, AZ + 0.2];
    A.push(fx("tag", [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + 0.35 * Math.sin(Math.PI * t), a[2]], 0.16 + 0.06 * t, "tag", (p) => T.drawTagT(p), [420, 200], { noTint: false })); }
  if (id === 14 && f >= 798) { const t = q(((f - 798) * 0.06) % 1, 0.1); A.push(fx("ding", [AX + 0.05, 1.6, AZ + 0.16], 0.36, "ding|" + t, (p) => T.drawDingC(p, t), [300, 300], { noTint: false }));
    A.push(fx("tagOn", [AX + 0.05, 1.68 + 0.02 * Math.sin(f * 0.2), AZ + 0.2], 0.22 * pop(f, 798, 8), "tag", (p) => T.drawTagT(p), [420, 200], { noTint: false })); }
};

export const actorsAt = (f) => { const s = shotAt(f), id = s.id, A = [], cam = camAt(f); street(f, id, A, cam.pos); fxs(f, id, A, cam); return A; };
