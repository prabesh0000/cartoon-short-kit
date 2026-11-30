// "The Woman Who 'Gave Birth' to Rabbits" (rabbits, English, YouTube) — pure functions of f (30 fps).
// Voice inbox/rabbits.wav 37.99 s = 1140 frames, loops (shot 20 replays the shot-1 camera into frame 0). Word captions (work/text.json).
// The take has no "newspapers" line; timed to what was said. Carried moves: pull-back (1-2), crane down over the village (3),
// push into the lit window (4), whip-pans for every place jump (6->7, 9->10, 19->20), follow the carriage (11), lateral glide (12),
// rack focus hat -> bed (13), follow the porter up the stairs (14), snap-zoom on the ears (15), whip-zoom home (20).
import * as T from "./toon.js";
import { clamp, lin, smooth, easeOut, easeIn, back, q, camFromKeys, drift, kick, idle, blinkAt, mixv } from "./motion.js";
import { COTTAGE, VILLAGE, ROYAL, LONDON, STAIRS, MARY_SEAT, TABLE, CANDLE, HEARTH, DOORWAY, TOFT_HOUSE, DATE_POST, SIGN, BED, PEDESTAL, THRONE } from "./world.js";

export const TOTAL = 1140;
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const inOut = (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

export const SHOTS = [
  { id: 1, f0: 0, f1: 46 },       // MCU: a doctor holds a rabbit up by the ears under the candle; another faints in the doorway (A woman was giving birth)
  { id: 2, f0: 46, f1: 108 },     // pull back: the cottage, Mary worried under her quilt; "Not a joke": the doctor turns to us (to rabbits. Not a joke.)
  { id: 3, f0: 108, f1: 160 },    // crane down over the village at dusk, the 1726 board swings in (England, 1726)
  { id: 4, f0: 160, f1: 226 },    // push into the lit window -> Mary, quiet; a rabbit peeks from her quilt (and her name was Mary Toft)
  { id: 5, f0: 226, f1: 272 },    // the local surgeon checks the rabbit with a magnifier (A local surgeon checked,)
  { id: 6, f0: 272, f1: 316 },    // he writes letters, they fly out of the window (wrote to England's greatest doctors,)
  { id: 7, f0: 316, f1: 372 },    // whip: a grand carriage stops, the royal household's surgeon steps out (and even the royal household surgeon)
  { id: 8, f0: 372, f1: 418 },    // insert: the GENUINE seal stamps down (declared it genuine.)
  { id: 9, f0: 418, f1: 482 },    // the doctors cheer; glide to the doubter in the doorway, arms crossed (But one surgeon wasn't buying it.)
  { id: 10, f0: 482, f1: 557 },   // whip: the King's chamber: he whispers to the silhouette, a "?" pops (He told the King he suspected a hoax.)
  { id: 11, f0: 557, f1: 605 },   // the carriage with Mary rolls past the LONDON sign (So Mary was moved to London,)
  { id: 12, f0: 605, f1: 672 },   // London, night: doctors in a row watching her bed, one taking notes (where she could be watched closely.)
  { id: 13, f0: 672, f1: 754 },   // an empty hat, the flat quilt; doctors look at each other (And suddenly, the rabbits stopped.)
  { id: 14, f0: 754, f1: 826 },   // the porter tiptoes up the stairs, a lump under his coat (Then a porter was caught sneaking)
  { id: 15, f0: 826, f1: 873 },   // the door opens, a doctor grabs him, the rabbit's ears pop out (a small rabbit into her room.)
  { id: 16, f0: 873, f1: 925 },   // insert: the page, "7 December 1726" written by a quill (On the 7th of December,)
  { id: 17, f0: 925, f1: 962 },   // the doctors' jaws drop (she confessed.)
  { id: 18, f0: 962, f1: 1040 },  // the row of doctors, the rabbit on a pedestal, FOOLED (England's best doctors had been fooled)
  { id: 19, f0: 1040, f1: 1087 }, // push in on the smug rabbit, glint (by a smuggled rabbit.)
  { id: 20, f0: 1087, f1: 1140 }, // whip home to frame 0 (And it all started when...)
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.f0 && f < s.f1) ?? SHOTS[SHOTS.length - 1];
const place = (id) => ([1, 2, 4, 5, 6, 9, 20].includes(id) ? (id === 4 && F < 178 ? "village" : "cottage") : [3, 7, 11].includes(id) ? "village" : id === 8 ? "seal" : id === 10 ? "royal" : id === 16 ? "confess" : [14, 15].includes(id) ? "stairs" : "london");
let F = 0;

export const LIGHTS = {
  candle: { top: "#141a3a", hor: "#3a3a6a", bot: "#1a1420", fog: "#2a2030", fogNear: 14, fogFar: 60, sun: "#8aa0e8", sunI: 0.3, az: 200, el: 70, sunSky: "#3a3a6a", hemiSky: "#a08068", hemiGround: "#3a2418", hemiI: 0.5, card: "#fff0dc", sat: 1.0, vig: 0.46 },
  dusk: { top: "#22306a", hor: "#f0905a", bot: "#3a3040", fog: "#8a6a7a", fogNear: 25, fogFar: 160, sun: "#ffb070", sunI: 1.5, az: 250, el: 9, sunSky: "#ffa060", hemiSky: "#6a82c8", hemiGround: "#4a3a30", hemiI: 0.8, card: "#fff0e4", sat: 1.0, vig: 0.38 },
  day: { top: "#4a7ac8", hor: "#ffd8a8", bot: "#7a8a60", fog: "#c8c0b0", fogNear: 40, fogFar: 260, sun: "#ffe0b0", sunI: 2.4, az: 230, el: 24, sunSky: "#ffd090", hemiSky: "#a8c0ec", hemiGround: "#6a6040", hemiI: 0.95, card: "#fff8ee", sat: 1.04, vig: 0.3 },
  royal: { top: "#100818", hor: "#2a1420", bot: "#100810", fog: "#1a0c14", fogNear: 14, fogFar: 60, sun: "#ffb070", sunI: 0.5, az: 200, el: 70, sunSky: "#2a1420", hemiSky: "#c88a5a", hemiGround: "#3a1a1a", hemiI: 0.6, card: "#fff0d8", sat: 1.02, vig: 0.48 },
  night: { top: "#060c24", hor: "#1a2a5a", bot: "#0a0c18", fog: "#101a3a", fogNear: 14, fogFar: 60, sun: "#8aa4ff", sunI: 0.55, az: 200, el: 70, sunSky: "#1a2a5a", hemiSky: "#5a70c0", hemiGround: "#1a1a2a", hemiI: 0.62, card: "#d8e0ff", sat: 1.0, vig: 0.5 },
  parch: { top: "#24140c", hor: "#3a2414", bot: "#1a0e08", fog: "#24140c", fogNear: 40, fogFar: 200, sun: "#ffffff", sunI: 1.0, az: 180, el: 50, sunSky: "#3a2414", hemiSky: "#ffffff", hemiGround: "#ffffff", hemiI: 1.0, card: "#ffffff", sat: 1.06, vig: 0.36 },
};
const lightName = (id) => { const p = place(id); return p === "cottage" ? "candle" : p === "village" ? (id === 11 ? "day" : "dusk") : p === "royal" ? "royal" : p === "seal" || p === "confess" ? "parch" : "night"; };
export const lightAt = (f) => { F = f; return LIGHTS[lightName(shotAt(f).id)]; };

// ---------------- positions ----------------
const DOC1 = [0.98, 0, -0.42], DOC2 = [1.9, 0, -2.95], LOCAL = [0.05, 0, -1.55], RABBIT_T = [-0.25, 0.815, -0.75];
const D_ROW = [[100.15, -0.75, "d1"], [100.95, -0.95, "d4"], [101.8, -0.85, "royal"], [102.6, -0.65, "d3"]];
const [SX, , SZ] = STAIRS;
const CARD = { seal: [300, 1.5, 0], confess: [400, 1.5, 0] };
const cardCam = (c, d = 3.6, dy = 0, dx = 0) => ({ pos: [c[0] + dx, c[1] + dy, c[2] + d], look: [c[0] + dx, c[1] + dy, c[2]], fov: 40 });
const arcK = (f, c, r, deg, y, ly = 0, fov = 40, ease) => { const a = deg * Math.PI / 180; return { f, pos: [c[0] + r * Math.sin(a), y, c[2] + r * Math.cos(a)], look: [c[0], c[1] + ly, c[2]], fov, ...(ease ? { ease } : {}) }; };
// frame-0 camera and the shot-1 move as a closed form of the hook time h (shot 20 replays it for h < 0 so the loop is seamless)
const CAM0 = { pos: [0.95, 1.55, 3.7], look: [1.12, 1.38, -0.8], fov: 40 }, CAM1E = { pos: [0.95, 1.54, 3.3], look: [1.14, 1.4, -0.8], fov: 40 };
const camHook = (h) => { const u = h / 46; return { pos: CAM0.pos.map((v, i) => v + (CAM1E.pos[i] - v) * u), look: CAM0.look.map((v, i) => v + (CAM1E.look[i] - v) * u), fov: 40 }; };
const porterAt = (f) => { const u = smooth(lin(f, 756, 822)), s = u * 10.6, z = SZ + 1.6 - 0.32 * s, y = Math.min(2.64, 0.24 * (Math.floor(s) + 1)) + 0.05 * Math.abs(Math.sin(Math.PI * (s % 1)));
  return f < 826 ? [SX - 0.05, y, z] : [SX - 0.05, 2.64, SZ - 1.95]; };
const coachX = (f, id) => (id === 7 ? -100.4 + 9 * (1 - smooth(lin(f, 316, 342))) : id === 11 ? -94 + 9.5 * lin(f, 557, 605) : -100.4);
const K = {
  2: [{ f: 46, ...camHook(46) }, { f: 72, pos: [0.5, 1.85, 6.0], look: [0.45, 1.1, -1.0], fov: 40, ease: "smooth" }, { f: 108, pos: [0.45, 1.9, 6.6], look: [0.45, 1.05, -1.0], fov: 40, ease: "lin" }],
  3: [{ f: 108, pos: [-103.5, 17, 14], look: [-100.5, 2.5, -4], fov: 40 }, { f: 150, pos: [-100.7, 2.2, 5.4], look: [-100.6, 2.0, -3.0], fov: 40, ease: "smooth" }, { f: 160, pos: [-100.7, 2.1, 4.9], look: [-100.65, 1.95, -3.0], fov: 40, ease: "lin" }],
  4: [{ f: 160, pos: [-100.5, 2.0, 4.6], look: [-100.6, 1.7, -4.4], fov: 40 }, { f: 178, pos: [-100.95, 1.5, -2.6], look: [-101.1, 1.45, -4.4], fov: 40, ease: "in" },
      { f: 178, pos: [-0.45, 1.36, 1.6], look: [-0.98, 1.16, -1.2], fov: 40 }, { f: 226, pos: [-0.6, 1.34, 1.25], look: [-0.98, 1.14, -1.2], fov: 40, ease: "lin" }],
  5: [arcK(226, [-0.25, 1.1, -1.0], 2.9, 12, 1.55, 0.0), arcK(272, [-0.25, 1.1, -1.0], 2.5, -4, 1.5, 0.0, 40, "lin")],
  6: [arcK(272, [-0.3, 1.35, -1.6], 3.2, 6, 1.6, 0.0), arcK(316, [-0.45, 1.45, -1.8], 3.0, -8, 1.65, 0.0, 40, "lin")],
  7: [{ f: 316, pos: [-99.2, 1.7, 8.6], look: [-99.6, 1.3, -0.6], fov: 40 }, { f: 372, pos: [-99.7, 1.55, 7.2], look: [-99.6, 1.35, -0.6], fov: 40, ease: "lin" }],
  8: [{ f: 372, ...cardCam(CARD.seal, 3.55, 0.05) }, { f: 418, ...cardCam(CARD.seal, 3.0, -0.25), ease: "lin" }],
  9: [{ f: 418, pos: [-0.4, 1.75, 5.4], look: [-0.3, 1.2, -1.0], fov: 40 }, { f: 432, pos: [-0.1, 1.72, 5.0], look: [-0.05, 1.22, -1.0], fov: 40, ease: "lin" }, { f: 458, pos: [1.3, 1.62, 1.1], look: [1.9, 1.5, -2.95], fov: 40 }, { f: 482, pos: [1.45, 1.6, 0.6], look: [1.9, 1.52, -2.95], fov: 40, ease: "lin" }],
  10: [{ f: 482, pos: [199.4, 1.75, 2.6], look: [200.0, 1.45, -1.9], fov: 40 }, { f: 557, pos: [199.65, 1.68, 1.35], look: [200.1, 1.55, -1.9], fov: 40, ease: "lin" }],
  12: [{ f: 605, pos: [99.2, 1.65, 3.9], look: [99.9, 1.2, -1.0], fov: 40 }, { f: 672, pos: [101.0, 1.62, 3.8], look: [101.1, 1.25, -0.9], fov: 40, ease: "lin" }],
  13: [{ f: 672, pos: [100.15, 1.05, 2.45], look: [98.95, 0.5, -1.2], fov: 40 }, { f: 722, pos: [100.0, 1.0, 2.2], look: [98.9, 0.52, -1.2], fov: 40, ease: "lin" }, { f: 754, pos: [100.6, 1.5, 3.3], look: [101.3, 1.55, -0.9], fov: 40, ease: "smooth" }],
  15: [{ f: 826, pos: [SX + 0.15, 3.9, SZ + 0.6], look: [SX - 0.02, 3.85, SZ - 2.6], fov: 40 }, { f: 834, pos: [SX + 0.08, 4.0, SZ + 0.1], look: [SX - 0.04, 3.95, SZ - 2.0], fov: 27 }, { f: 873, pos: [SX + 0.08, 4.0, SZ + 0.0], look: [SX - 0.04, 3.95, SZ - 2.0], fov: 26, ease: "lin" }],
  16: [{ f: 873, ...cardCam(CARD.confess, 3.5, 0.0) }, { f: 925, ...cardCam(CARD.confess, 2.9, -0.1, -0.1), ease: "lin" }],
  17: [{ f: 925, pos: [100.4, 1.62, 2.1], look: [100.6, 1.55, -0.9], fov: 40 }, { f: 962, pos: [101.2, 1.62, 4.1], look: [101.3, 1.35, -0.9], fov: 40, ease: "out" }],
  18: [{ f: 962, pos: [101.3, 1.3, 3.6], look: [101.35, 0.86, -0.9], fov: 40 }, { f: 1040, pos: [101.3, 1.25, 4.4], look: [101.35, 0.82, -0.9], fov: 40, ease: "lin" }],
  19: [{ f: 1040, pos: [101.3, 1.2, 2.4], look: [101.3, 0.9, -0.6], fov: 40 }, { f: 1087, pos: [101.28, 1.16, 1.3], look: [101.3, 0.98, -0.6], fov: 40, ease: "lin" }],
};
const blendCam = (a, b, t) => ({ pos: mixv(a.pos, b.pos, t), look: mixv(a.look, b.look, t), fov: a.fov + (b.fov - a.fov) * t });
const yaw = (c, deg) => { const fw = sub3(c.look, c.pos), r = norm(cross(norm(fw), [0, 1, 0])), L = Math.hypot(...fw); return { ...c, look: add3(c.look, r.map((v) => v * L * Math.tan(deg * Math.PI / 180))) }; };
const KICKS = [[44, 0.01, 6], [125, 0.008, 6], [389, 0.02, 8], [529, 0.008, 6], [834, 0.005, 6], [1021, 0.022, 8]];
// whip-pan pairs: [out start, cut, in end, direction]
const WHIPS = [[311, 316, 322, 1], [477, 482, 488, 1], [1082, 1087, 1094, -1]];
const baseCam = (f, id) => {
  if (id === 1) return camHook(f);
  if (id === 20) return camHook(f - 1140);
  if (id === 11) { const x = coachX(f, 11); return { pos: [x + 1.2, 1.6, 7.6], look: [x + 1.5, 1.25, -0.6], fov: 40 }; }
  if (id === 14) { const p = porterAt(f); return { pos: [SX + 0.35, p[1] + 1.25, p[2] + 2.6], look: [SX - 0.05, p[1] + 1.15, p[2] - 0.2], fov: 40 }; }
  if (id === 4) { const k = K[4]; return f < 178 ? camFromKeys(k.slice(0, 2), f) : camFromKeys(k.slice(2), f); }
  return camFromKeys(K[id], f); };
export const camAt = (f) => { F = f; const s = shotAt(f), id = s.id; let c = baseCam(f, id);
  for (const [a, cut, b, dir] of WHIPS) { if (f >= a && f < cut) c = yaw(c, dir * 24 * easeIn(lin(f, a, cut))); if (f >= cut && f < b) c = yaw(c, -dir * 24 * (1 - easeOut(lin(f, cut, b)))); }
  if (place(id) === "seal" || place(id) === "confess") c = { ...c, pos: [c.pos[0] + 0.06 * Math.sin((f - s.f0) * 0.03), c.pos[1], c.pos[2]] };
  const dr = id === 1 || id === 20 ? [0, 0, 0] : drift(f, 0.008, id);
  let look = c.look.slice(); for (const [a, amp, n] of KICKS) { const k = kick(f, a, amp, n); look = [look[0] + k[0], look[1] + k[1], look[2]]; }
  const roll = id === 2 ? -2 * smooth(lin(f, 46, 70)) * (1 - smooth(lin(f, 80, 108))) : id === 10 ? 3 * smooth(lin(f, 500, 550)) : 0;
  return { pos: add3(c.pos, dr), look, fov: c.fov ?? 40, roll }; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const id = shotAt(f).id, c = camAt(f);
  if (id === 1 || id === 20) return { focus: dist(c.pos, [DOC1[0], 1.5, DOC1[2]]), cInf: 1.3 };
  if (id === 2 || id === 9 && f < 440) return { focus: dist(c.pos, [-0.4, 1.2, -0.9]), cInf: 1.0 };
  if (id === 9) return { focus: dist(c.pos, [DOORWAY[0], 1.5, -2.85]), cInf: 1.3 };
  if (id === 4 && f >= 178) return { focus: dist(c.pos, [MARY_SEAT[0], 1.2, MARY_SEAT[2]]), cInf: 1.4 };
  if (id === 5 || id === 6) return { focus: dist(c.pos, [-0.2, 1.2, -1.2]), cInf: 1.2 };
  if (id === 10) return { focus: dist(c.pos, [199.6, 1.5, -1.6]), cInf: 1.3 };
  if (id === 12 || id === 17 || id === 18) return { focus: dist(c.pos, [101.0, 1.3, -0.8]), cInf: 1.0 };
  if (id === 13) { const k = smooth(lin(f, 696, 716)), a = dist(c.pos, [99.7, 0.1, 0.05]), b = dist(c.pos, [BED[0], 0.8, BED[2] + 0.4]); return { focus: f >= 722 ? dist(c.pos, [101.3, 1.5, -0.8]) : a + (b - a) * k, cInf: 1.6 }; }
  if (id === 14 || id === 15) return { focus: dist(c.pos, add3(porterAt(f), [0, 1.3, 0])), cInf: 1.2 };
  if (id === 19) return { focus: dist(c.pos, [PEDESTAL[0], 1.1, PEDESTAL[2]]), cInf: 1.6 };
  return { focus: 30, cInf: 0 }; };
export const flashAt = (f) => {
  const fl = (a, len, k = 0.2, col = "#ffffff") => (f >= a - 2 && f < a + len ? { k: k * (f < a ? lin(f, a - 2, a) : 1 - smooth(lin(f, a, a + len))), col } : null);
  const dip = f >= 389 && f < 391 ? { k: 0.3, col: "#1a0c06" } : f >= 1021 && f < 1023 ? { k: 0.25, col: "#140a10" } : null;
  return dip ?? fl(108, 8, 0.1, "#ffe8c8") ?? fl(178, 8, 0.12, "#ffd890") ?? fl(372, 8, 0.1, "#ffe8c8") ?? fl(557, 8, 0.1) ?? fl(605, 8, 0.08, "#c8d4ff") ?? fl(754, 8, 0.08, "#c8d4ff") ?? fl(873, 8, 0.08, "#ffe8c8") ?? fl(925, 8, 0.08, "#c8d4ff") ?? { k: 0 }; };

// ---------------- world state ----------------
const lampsAt = (f) => { const id = shotAt(f).id, p = place(id), fl = 1 + 0.06 * Math.sin(f * 0.9) + 0.03 * Math.sin(f * 2.3);
  if (p === "cottage") return [{ pos: [CANDLE[0], 1.15, CANDLE[2] + 0.1], col: "#ffb860", i: 5.5 * fl, d: 6 }, { pos: [HEARTH[0] - 0.7, 0.6, HEARTH[2]], col: "#ff8a3a", i: 7 * fl, d: 7 }, { pos: [-0.95, 1.8, -1.9], col: "#7a90ff", i: 1.8, d: 4 }];
  if (p === "royal") return [{ pos: [198.6, 2.0, -1.8], col: "#ffb860", i: 7 * fl, d: 7 }, { pos: [202.6, 2.0, -1.8], col: "#ffb860", i: 6 * fl, d: 7 }, { pos: [196.4, 2.2, -1.6], col: "#7a90ff", i: 3, d: 6 }];
  if (p === "london") return [{ pos: [BED[0] + 1.1, 1.05, BED[2] - 0.6], col: "#ffb060", i: 3.5 * fl, d: 5 }, { pos: [99.0, 2.0, -2.4], col: "#8aa4ff", i: 4, d: 7 }, { pos: [102.4, 2.4, 0.6], col: "#6a80d8", i: 2.5, d: 7 }];
  if (p === "stairs") return [{ pos: [SX - 0.5, 3.1, SZ - 1.4], col: "#ffb060", i: 4.5 * fl, d: 5 }, { pos: [SX, 4.2, SZ - 3.2], col: "#ffcf8a", i: f >= 828 && id === 15 ? 5 * smooth(lin(f, 828, 836)) : 0, d: 4 }, { pos: [SX, 2, SZ + 2], col: "#6a80d8", i: 2, d: 6 }];
  if (p === "village" && id !== 11) return [{ pos: [TOFT_HOUSE[0] - 1.1, 1.5, TOFT_HOUSE[2] + 2.2], col: "#ffb24a", i: 4, d: 5 }];
  return []; };
export const worldAt = (f) => { const id = shotAt(f).id; return { camPos: camAt(f).pos, lamps: lampsAt(f), quiltFlat: id >= 13 ? 1 : 0 }; };
export const shadowCenter = (f) => { const p = place(shotAt(f).id); return p === "village" ? [-99, 0, -1] : p === "royal" ? [200, 0, -1.5] : p === "london" ? [100.5, 0, -1] : p === "stairs" ? [SX, 1.5, SZ - 1] : [0, 0, -1]; };
export const shadowSize = (f) => (place(shotAt(f).id) === "village" ? 14 : 6);

// ---------------- cards ----------------
const keyOf = (o) => JSON.stringify(o, (k, v) => (typeof v === "number" ? Math.round(v * 1000) / 1000 : v));
const pop = (f, a, n = 10, s = 1.7) => (f < a ? 0 : Math.max(0.01, back(lin(f, a, a + n), s)));
const win = (f, a, b, n = 9) => smooth(lin(f, a, a + n)) * (1 - smooth(lin(f, b - n, b)));
const proxy = (id, pos, w, h) => ({ id, pos, h, key: "proxy", draw: () => {}, res: 0.05, design: [Math.round(1000 * w / h), 1000], anchor: "center", bill: "fixed", rotY: 0, noTint: true, protect: true });
const fx = (id, pos, h, key, draw, design = [300, 300], extra = {}) => ({ id, pos, h, key, draw, res: 0.8, design, noTint: true, anchor: "center", bill: "screen", ...extra });
const person = (id, pos, h, key, draw, design = [600, 1000], extra = {}) => ({ id, pos, h, key, draw, res: 1.3, design, blobR: 0.3, shadow: true, groundY: pos[1], protect: false, ...extra });
const big = (id, pos, key, draw, extra = {}) => ({ id, pos, h: 3.0, key, draw, res: 1, design: [1000, 1780], anchor: "center", bill: "fixed", rotY: 0, noTint: false, ...extra });
const halo = (id, pos, h, col = "255,200,120", op = 0.85) => fx(id, pos, h, "halo|" + col, (p) => { const g = p.g, gr = g.createRadialGradient(150, 150, 0, 150, 150, 148); gr.addColorStop(0, `rgba(${col},0.85)`); gr.addColorStop(0.3, `rgba(${col},0.25)`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(0, 0, 300, 300); }, [300, 300], { blend: "add", opacity: op });
const flame = (id, pos, h, f, seed = 0) => fx(id, pos, h, "fl|" + q(((f + seed * 7) * 0.08) % 1, 0.0625), (p) => { const g = p.g; g.translate(150, 300); g.scale(0.62, 0.62); g.translate(-100, -214); T.drawFlameP(p, q(((f + seed * 7) * 0.08) % 1, 0.0625), 1); }, [300, 320], { bill: "y" });

// ---- the cottage: hook time h (shots 1-2 use f, shot 20 uses f - 1140) ----
const cottage = (f, id, A, cam) => {
  const h = id === 20 ? f - 1140 : f;
  // Mary in her chair under the quilt
  const ms = { quilt: true, expr: id === 4 ? (f > 200 ? "quietR" : "nervous") : id === 9 ? "worry" : [5, 6].includes(id) ? "nervous" : "worry", blink: blinkAt(f, 11), look: id === 4 ? 0 : 0.5, headTilt: id === 4 ? -4 : 0 };
  A.push(person("mary", [MARY_SEAT[0], idle(f, 11).dy, MARY_SEAT[2] + 0.12], 2.15, "mary|" + keyOf(ms), (p) => T.drawMaryR(p, ms), [600, 1000], { blobR: 0 }));
  if ([4, 9].includes(id)) A.push(proxy("pxM", [MARY_SEAT[0], 1.22, MARY_SEAT[2] + 0.2], 0.46, 0.5));
  if (id === 4 && f >= 190) { const k = pop(f, 192, 12), ps = { mode: "peek", k: q(Math.min(1, k), 0.05) }; A.push({ id: "peek", pos: [MARY_SEAT[0] + 0.12, 0.62, MARY_SEAT[2] + 0.42], h: 0.36, key: "pk|" + keyOf(ps), draw: (p) => T.drawRabbitR(p, ps), res: 2, design: [400, 500], anchor: "center", protect: false }); }
  if ([1, 2, 20].includes(id)) {
    // doctor 1 holds the rabbit up by the ears; "Not a joke": turns to us with a raised finger (91-108)
    const nj = id === 2 && f >= 88, d1 = { L: ["hang", "holdUpL", 1], rabbitL: 1, rabbit: q((((h % 1140) + 1140) * 0.045) % 1, 0.05), expr: nj ? "sternT" : "awedR", blink: blinkAt(f, 12), look: nj ? 0 : 0.7, headTilt: nj ? 0 : 4, R: nj ? ["hang", "raise", q(smooth(lin(f, 90, 99)), 0.1)] : ["hang", "hang", 0] };
    const c1 = person("d1", [DOC1[0], idle(f, 12).dy, DOC1[2]], 2.3, "d1|" + keyOf(d1), (p) => T.drawDocR(p, "d1", d1)); A.push(c1);
    A.push(proxy("pxD1", [DOC1[0], 1.62, DOC1[2] + 0.06], 0.5, 0.56));
    // doctor 2 faints backwards in the doorway (h 8 -> 40, a little bounce on landing)
    const fk = clamp((h - 8) / 32), tilt = -1.45 * (fk < 1 ? easeIn(fk) : 1) + (h > 40 && h < 50 ? 0.08 * Math.sin(Math.PI * (h - 40) / 10) : 0);
    const d2 = { L: ["up", "up", q(smooth(lin(h, 2, 10)), 0.1)], R: ["up", "up", q(smooth(lin(h, 2, 10)), 0.1)], expr: h < 6 ? "shock" : "faintR", blink: 0 };
    A.push(person("d2", [DOC2[0], 0, DOC2[2]], 2.3, "d2|" + keyOf(d2), (p) => T.drawDocR(p, "d2", d2), [600, 1000], { bill: "fixed", rotY: -0.12, rotX: tilt * 0.93, blobR: 0 }));
    if (h >= 40 && h < 56) { const t = q((h - 40) / 16, 0.125); A.push(fx("dust", [DOC2[0], 0.25, DOC2[2] - 1.0], 0.9, "puff|" + t, (p) => T.drawPuffP(p, t, "#d8c8a8"), [300, 300], { noTint: false })); }
    // candle flame + halo on the table
    A.push(flame("cfl", [CANDLE[0], 1.11, CANDLE[2]], 0.14, f)); A.push(halo("chalo", [CANDLE[0], 1.12, CANDLE[2] + 0.05], 0.9));
    if (h < 30 && h > -20) A.push(fx("hq", [DOC1[0] - 0.55, 2.05 + 0.02 * Math.sin(f * 0.2), DOC1[2] + 0.1], 0.32 * (id === 20 ? 1 : 1 - smooth(lin(h, 20, 30))), "q", (p) => T.drawHookQM(p, 1), [300, 300], { rotZ: 0.1 * Math.sin(f * 0.15) }));
  } else { A.push(flame("cfl", [CANDLE[0], 1.11, CANDLE[2]], 0.14, f)); A.push(halo("chalo", [CANDLE[0], 1.12, CANDLE[2] + 0.05], 0.9)); }
  // the local surgeon (5-6): checks the rabbit on the table, then writes letters
  if (id === 5 || id === 6) { const wr = id === 6, ls = { L: wr ? ["writeR", "writeR", 1] : ["hang", "magL", q(smooth(lin(f, 228, 238)), 0.1)], R: wr ? ["writeR", "writeR", 1] : ["hang", "hang", 0], mag: !wr, quill: wr ? 1 : 0, expr: wr ? "smugR" : f > 252 ? "awedR" : "sneakR", blink: blinkAt(f, 13), look: wr ? -0.3 : -0.8, headTilt: wr ? 6 * Math.sin(f * 0.2) : -6 };
    A.push(person("local", [LOCAL[0], idle(f, 13).dy, LOCAL[2]], 2.3, "lo|" + keyOf(ls), (p) => T.drawDocR(p, "local", ls))); A.push(proxy("pxL", [LOCAL[0], 1.62, LOCAL[2] + 0.06], 0.5, 0.56));
    if (id === 5) { const rs = { mode: "sit", t: q((f * 0.04) % 1, 0.05) }; A.push({ id: "rab", pos: [RABBIT_T[0], RABBIT_T[1], RABBIT_T[2]], h: 0.34, key: "rb|" + keyOf(rs), draw: (p) => T.drawRabbitR(p, rs), res: 1.6, design: [400, 500], blobR: 0.1, shadow: true, groundY: RABBIT_T[1], protect: true }); }
    if (id === 6) for (let i = 0; i < 3; i++) { const a0 = 280 + i * 10, t = lin(f, a0, a0 + 22); if (t <= 0 || t >= 1) continue; const s = [LOCAL[0] - 0.2, 1.0, LOCAL[2] + 0.4], e = [-1.25, 1.85, -2.4], te = easeIn(t);
      A.push(fx("let" + i, [s[0] + (e[0] - s[0]) * te, s[1] + (e[1] - s[1]) * te + 0.5 * Math.sin(Math.PI * t), s[2] + (e[2] - s[2]) * te], 0.18 * (1 - 0.6 * t), "letter", (p) => T.drawLetterR(p), [300, 200], { rotZ: 0.6 * Math.sin(f * 0.4 + i), noTint: false })); }
    if (id === 6 && f >= 300) { const k = smooth(lin(f, 300, 316)), s = [LOCAL[0] - 0.3, 1.1, LOCAL[2] + 0.6], e = [cam[0] - 0.1, cam[1] + 0.05, cam[2] - 0.6]; A.push(fx("letC", [s[0] + (e[0] - s[0]) * k, s[1] + (e[1] - s[1]) * k, s[2] + (e[2] - s[2]) * k], 0.2, "letter", (p) => T.drawLetterR(p), [300, 200], { rotZ: 0.3 * Math.sin(f * 0.3), noTint: false })); }
  }
  // the celebrating doctors + the doubter in the doorway (9)
  if (id === 9) { const ch = (v, pos, seed, ex) => { const st = { L: ["hang", "cheer", q(win(f, 420 + seed, 470 + seed, 8), 0.1)], R: ["hang", v === "royal" ? "stampR" : "cheer", q(win(f, 418 + seed, 468 + seed, 8), 0.1)], expr: ex, blink: blinkAt(f, seed), scroll: v === "royal" ? 1 : 0, headTilt: 5 * Math.sin(f * 0.25 + seed) };
      A.push(person("c" + v, [pos[0], idle(f, seed).dy + 0.04 * Math.abs(Math.sin(f * 0.3 + seed)), pos[2]], 2.3, v + "|" + keyOf(st), (p) => T.drawDocR(p, v, st))); };
    ch("royal", [-0.25, 0, -0.35], 2, "smugR"); ch("d3", [-0.95, 0, 0.35], 5, "awedR"); ch("d4", [0.45, 0, 0.25], 8, "laugh");
    const ds = { L: ["crossT", "crossT", 1], R: ["crossT", "crossT", 1], expr: f > 444 ? "doubtR" : "sternT", blink: blinkAt(f, 14), look: -0.5, headTilt: f > 446 ? -6 : 0 };
    A.push(person("doubt", [DOC2[0], idle(f, 14).dy, DOC2[2]], 2.3, "db|" + keyOf(ds), (p) => T.drawDocR(p, "doubt", ds))); if (f >= 440) A.push(proxy("pxDb", [DOC2[0], 1.62, DOC2[2] + 0.06], 0.5, 0.56));
    if (f >= 446) A.push(fx("dq", [DOC2[0] + 0.32, 2.12, DOC2[2] + 0.1], 0.26 * pop(f, 446, 10), "q", (p) => T.drawHookQM(p, 1), [300, 300], { rotZ: 0.1 * Math.sin(f * 0.2) })); }
};
// ---- the village ----
const village = (f, id, A) => {
  for (let i = 0; i < 4; i++) { const sm = [[TOFT_HOUSE[0] + 1.7, 4.4, TOFT_HOUSE[2] - 0.3], [-105.0, 4.4, -6.8], [-90.3, 4.4, -6.5], [-113, 4.4, -6.6]][i], t = q(((f * 0.012) + i * 0.27) % 1, 0.0625);
    A.push(fx("smk" + i, [sm[0], sm[1] + 0.8 * t, sm[2]], 1.2, "puff|" + t, (p) => T.drawPuffP(p, t, "#c8c0c8", i + 1), [300, 300], { noTint: false, opacity: 0.8, blend: "alpha" })); }
  if (id === 3 || id === 4) { const sw = f < 120 ? 0 : 0.35 * Math.exp(-(f - 125) / 22) * Math.cos((f - 125) * 0.35), k = f < 120 ? 0 : pop(f, 120, 10, 1.4);
    if (k > 0) A.push({ id: "date", pos: [DATE_POST[0] + 0.85, 2.85 - 0.45 * k, DATE_POST[2]], h: 0.7 * Math.min(1, k), key: "date", draw: (p) => T.drawDateR(p), res: 1.2, design: [600, 300], anchor: "center", bill: "fixed", rotY: 0.1, rotZ: sw, protect: true, noTint: false }); }
  if (id === 7 || id === 11) { const x = coachX(f, id), moving = id === 11 || f < 342, cs = { spin: q(((x + 100) / 1.8) % 1, 0.02), trot: moving ? q((f * 0.07) % 1, 0.05) : 0, who: id === 11 ? "mary" : f < 348 ? "royal" : "", door: id === 7 ? q(smooth(lin(f, 344, 352)), 0.1) : 0 };
    A.push({ id: "coach", pos: [x, 0, -0.6], h: 2.35, key: "co|" + keyOf(cs), draw: (p) => T.drawCoachR(p, cs), res: 1, design: [1300, 700], bill: "fixed", rotY: 0, protect: false, noTint: false, blobR: 0 });
    if (moving) { const t = q((f * 0.1) % 1, 0.125); A.push(fx("cdust", [x - 1.2, 0.25, -0.3], 0.9, "puff|" + t, (p) => T.drawPuffP(p, t, "#d8c0a0"), [300, 300], { noTint: false })); }
    if (id === 7 && f >= 350) { const k = pop(f, 350, 12), rs = { L: ["hang", "clasp", 0.5], R: ["hang", "cheer", q(smooth(lin(f, 356, 366)), 0.1)], scroll: 1, expr: "smugR", blink: blinkAt(f, 15) };
      A.push(person("roy", [x + 0.4, 0, 0.35], 2.3 * Math.min(1, k), "ry|" + keyOf(rs), (p) => T.drawDocR(p, "royal", rs))); A.push(proxy("pxR", [x + 0.4, 1.62, 0.41], 0.5, 0.56));
      if (f < 364) { const t = q((f - 350) / 14, 0.1); A.push(fx("rspark", [x + 0.4, 1.5, 0.5], 1.2, "glit|" + t, (p) => T.fxGlitter(p, t, 18, "255,226,150"), [500, 500], { blend: "add" })); } } }
};
// ---- London ----
const london = (f, id, A) => {
  const stopped = id >= 13, ms = { noQuilt: 1, expr: stopped ? "quietR" : "worry", breathe: stopped ? 0 : q(0.5 + 0.5 * Math.sin(f * 0.12), 0.1) };
  A.push({ id: "mbed", pos: [BED[0], 0.62, BED[2] + 0.2], h: 0.82, key: "mb|" + keyOf(ms), draw: (p) => T.drawMaryBedR(p, ms), res: 1.3, design: [600, 400], bill: "fixed", rotY: 0.15, protect: false });
  A.push(flame("lfl", [BED[0] + 1.1, 0.83, BED[2] - 0.8], 0.12, f, 3)); A.push(halo("lhalo", [BED[0] + 1.1, 0.84, BED[2] - 0.75], 0.8));
  for (const [i, [x, z, v]] of D_ROW.entries()) { const seed = 20 + i, writer = v === "d4" && id === 12;
    let st = { L: ["crossT", "crossT", 1], R: ["crossT", "crossT", 1], expr: "sternT", blink: blinkAt(f, seed), look: -0.7, headTilt: q(3 * Math.sin(f * 0.06 + i), 1) };
    if (writer) st = { ...st, L: ["writeR", "writeR", 1], R: ["writeR", "writeR", 1], quill: 1, expr: "smugR", headTilt: q(5 * Math.sin(f * 0.3), 1) };
    if (id === 12) st.headTilt = q(-4 + 3 * Math.sin(f * 0.08 + i * 0.8), 1);                                                // nod in sync
    if (id === 13) { st.expr = f < 724 ? "sternT" : "worry"; st.look = f < 724 ? -0.7 : q(Math.sin(f * 0.12 + i * 1.6), 0.5); }
    if (id === 17) { st.expr = f >= 927 ? "jawR" : "sternT"; st.L = ["crossT", "up", q(smooth(lin(f, 927, 935)), 0.1)]; st.R = ["crossT", "up", q(smooth(lin(f, 928, 936)), 0.1)]; st.look = 0; }
    if (id === 18 || id === 19) { st.expr = f < 1021 ? "shock" : "faintR"; st.sweat = f >= 1021 ? 0.8 : 0; st.L = ["hang", "hang", 0]; st.R = ["hang", "hang", 0]; st.look = 0.2; }
    A.push(person("row" + i, [x, idle(f, seed).dy, z], 2.3, v + "r|" + keyOf(st), (p) => T.drawDocR(p, v, st)));
    if ([12, 17, 18].includes(id)) A.push(proxy("pxr" + i, [x, 1.62, z + 0.06], 0.5, 0.56)); }
  if (id === 13) A.push({ id: "hat", pos: [99.7, 0.09, 0.05], h: 0.24, key: "hat", draw: (p) => T.drawHatR(p), res: 2, design: [400, 200], anchor: "center", bill: "fixed", rotY: 0.3, protect: false, noTint: false });
  if (id >= 18) { const rs = { mode: "sit", t: q((f * 0.05) % 1, 0.05) }; A.push({ id: "prab", pos: [PEDESTAL[0], 0.92, PEDESTAL[2]], h: 0.46, key: "pr|" + keyOf(rs), draw: (p) => T.drawRabbitR(p, rs), res: 2.2, design: [400, 500], blobR: 0.12, shadow: true, groundY: 0.92, protect: false }); A.push(proxy("pxRb", [PEDESTAL[0], 1.17, PEDESTAL[2] + 0.06], 0.24, 0.24));
    if (f >= 1021) { const k = pop(f, 1021, 8, 2.2); A.push({ id: "fooled", pos: [PEDESTAL[0], 0.48, PEDESTAL[2] + 0.4], h: 0.26 * k, key: "fooled", draw: (p) => T.drawFooledR(p), res: 1.6, design: [600, 260], anchor: "center", bill: "fixed", rotY: 0, noTint: false, protect: true });
      if (f < 1036) { const t = q((f - 1021) / 15, 0.1); A.push(fx("fdust", [PEDESTAL[0], 0.5, PEDESTAL[2] + 0.5], 0.9, "puff|" + t, (p) => T.drawPuffP(p, t, "#e8dcc8"), [300, 300], { noTint: false })); } }
    if (id === 19 && f >= 1050 && f < 1075) { const t = q((f - 1050) / 25, 0.05); A.push(fx("rglint", [PEDESTAL[0], 1.12, PEDESTAL[2] + 0.12], 0.6, "glint|" + t, (p) => T.fxGlint(p, t), [500, 500], { blend: "add", opacity: 0.9 })); } }
};
// ---- the stairs ----
const stairs = (f, id, A) => { const pp = porterAt(f), caught = id === 15 && f >= 830;
  const st = { mode: caught ? "stand" : "stroll", phase: q(((f - 756) / 18) % 1, 0.0625), L: caught ? ["hugR2", "up", q(smooth(lin(f, 832, 840)), 0.1)] : ["hugR2", "hugR2", 1], R: caught ? ["hugR2", "up", q(smooth(lin(f, 832, 840)), 0.1)] : ["hugR2", "hugR2", 1],
    lump: caught && f >= 834 ? null : 1, peek: id === 15 ? q(smooth(lin(f, 830, 838)), 0.1) : 0, expr: caught ? "caughtR" : "sneakR", blink: blinkAt(f, 30), look: caught ? 0 : -0.4, t: q((f * 0.05) % 1, 0.1) };
  A.push(person("porter", [pp[0], pp[1] + (caught ? 0.06 * Math.max(0, Math.sin(Math.PI * lin(f, 830, 840))) : 0), pp[2]], 2.25, "po|" + keyOf(st), (p) => T.drawDocR(p, "porter", st), [600, 1000], { blobR: 0 }));
  A.push(proxy("pxP", [pp[0], pp[1] + 1.6, pp[2] + 0.06], 0.5, 0.56));
  A.push(flame("sfl", [SX - 0.62, 2.98, SZ - 1.4], 0.12, f, 5)); A.push(halo("shalo", [SX - 0.6, 3.0, SZ - 1.35], 0.8));
  if (id === 15 && f >= 828) { const k = smooth(lin(f, 828, 838)), ds = { R: ["hang", "grabR", q(smooth(lin(f, 830, 838)), 0.1)], expr: "sternT", blink: 0, look: -0.6 };
    A.push(person("catch", [SX + 0.28, 2.64, SZ - 2.55 - 0.6 * (1 - k)], 2.3, "ct|" + keyOf(ds), (p) => T.drawDocR(p, "d3", ds), [600, 1000], { blobR: 0 }));
    if (f >= 834 && f < 850) { const t = q((f - 834) / 16, 0.1); A.push(fx("ears", [pp[0], pp[1] + 1.35, pp[2] + 0.2], 0.9, "glit|" + t, (p) => T.fxGlitter(p, t, 14, "255,236,170"), [500, 500], { blend: "add" })); } }
  // the "?" stealth music notes: little sneaking footprints puffs on each step
  if (id === 14 && (f - 756) % 9 === 0) { /* step accents live in the sound */ }
};
// ---- the royal chamber ----
const royal = (f, id, A) => {
  A.push(proxy("pxK", [THRONE[0], 1.95, THRONE[2] + 0.2], 0.45, 0.5)); A.push({ id: "king", pos: [THRONE[0], THRONE[1] + 0.05, THRONE[2] + 0.15], h: 1.75, key: "king|" + (f >= 520 ? 1 : 0), draw: (p) => T.drawKingR(p, { lean: f >= 520 ? 1 : 0 }), res: 1.2, design: [500, 700], protect: false, noTint: true, bill: "fixed", rotY: 0.12 });
  const ds = { L: ["hang", "hang", 0], R: ["hang", "whisper", q(smooth(lin(f, 486, 496)), 0.1)], expr: f >= 520 ? "doubtR" : "sneakR", blink: blinkAt(f, 40), look: 1, headTilt: 8, tilt: 6 };
  A.push(person("dbr", [199.35, idle(f, 40).dy, -1.45], 2.3, "dbr|" + keyOf(ds), (p) => T.drawDocR(p, "doubt", ds))); A.push(proxy("pxDr", [199.35, 1.62, -1.39], 0.5, 0.56));
  for (const [i, c] of [[-1.4, -2.2], [2.6, -2.2], [-3.2, -1.0]].entries()) for (const [j, dx] of [-0.18, 0, 0.18].entries()) A.push(flame("rf" + i + j, [200 + c[0] + dx, 1.86, c[1]], 0.1, f, i * 3 + j));
  for (const [i, c] of [[-1.4, -2.2], [2.6, -2.2]].entries()) A.push(halo("rh" + i, [200 + c[0], 1.9, c[1] + 0.05], 1.3));
  if (f >= 527) A.push(fx("kq", [THRONE[0] + 0.05, 2.75 + 0.03 * Math.sin(f * 0.2), THRONE[2] + 0.3], 0.4 * pop(f, 527, 10), "q", (p) => T.drawHookQM(p, 1), [300, 300], { rotZ: 0.12 * Math.sin(f * 0.15) }));
  { const t = q((f * 0.01) % 1, 0.05); A.push(fx("motes", [199.8, 1.9, -1.2], 2.4, "glit|" + t, (p) => T.fxGlitter(p, t, 14, "255,214,150"), [500, 500], { blend: "add", opacity: 0.5 })); }
};
// ---- inserts ----
const inserts = (f, id, A) => {
  if (id === 8) { const ss = { stamp: q(f < 389 ? smooth(lin(f, 374, 389)) : 1 - smooth(lin(f, 396, 410)), 0.05), seal: f >= 389 ? q(Math.min(1, lin(f, 389, 395)), 0.25) : 0 };
    A.push(big("seal", CARD.seal, "seal|" + keyOf(ss), (p) => T.drawSealR(p, ss)));
    if (f >= 389 && f < 404) { const t = q((f - 389) / 15, 0.1); A.push(fx("sdust", [CARD.seal[0], 0.85, 0.2], 1.6, "puff|" + t, (p) => T.drawPuffP(p, t, "#e8d8b8"), [300, 300], { noTint: false })); } }
  if (id === 16) { const cs = { write: q(smooth(lin(f, 880, 914)), 0.02), sign: q(lin(f, 914, 924), 0.05) }; A.push(big("conf", CARD.confess, "cf|" + keyOf(cs), (p) => T.drawConfessR(p, cs))); }
  const C0 = CARD[id === 8 ? "seal" : "confess"]; for (let i = 0; i < 10; i++) { const z = 0.5 + 2.0 * rnd(i + 3), x = C0[0] + (rnd(i + 7) - 0.5) * 2.0, y = C0[1] + ((rnd(i + 11) * 3.0 + f * 0.003 * (1 + rnd(i))) % 3.0) - 1.5, h = 0.05 + 0.08 * rnd(i + 5);
    A.push(fx("dp" + i, [x, y, C0[2] + z], h, "dp", (p) => { const g = p.g, gr = g.createRadialGradient(150, 150, 0, 150, 150, 148); gr.addColorStop(0, "rgba(255,220,160,0.9)"); gr.addColorStop(0.45, "rgba(255,200,140,0.3)"); gr.addColorStop(1, "rgba(255,200,140,0)"); g.fillStyle = gr; g.fillRect(0, 0, 300, 300); }, [300, 300], { blend: "add", opacity: 0.7 })); }
};

export const actorsAt = (f) => { F = f; const s = shotAt(f), id = s.id, A = [], cam = camAt(f), p = place(id);
  if (p === "cottage") cottage(f, id, A, cam.pos); else if (p === "village") village(f, id, A); else if (p === "london") london(f, id, A); else if (p === "stairs") stairs(f, id, A); else if (p === "royal") royal(f, id, A); else inserts(f, id, A);
  return A; };
