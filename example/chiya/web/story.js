// "चिया र सुट्टा किन परफेक्ट लाग्छ?" (chiya, Nepali, Instagram/Facebook) — pure functions of f (30 fps).
// Voice inbox/chiya.mp3 57.89 s (1737 f) + 30 f outro = 1767 frames. No loop. Style A key-phrase overlays only (work/text.json).
// Carried moves: push-in hook (1-2), whips stall->brain (5) and back (6), dive into the liver (9->10), tilt down the clocks (12),
// orbit around the bench (13), whip to the bubble (21), whip stall->rooftop (23). Blur ranges in work/post.json.
import * as T from "./toon.js";
import { clamp, lin, smooth, smoother, easeOut, easeIn, back, q, camFromKeys, drift, kick, idle, blinkAt, mixv } from "./motion.js";
import { A_SEAT, B_SEAT, OWNER, KETTLE, ROOF, ROOF_SEAT, BULBS, LAMP, BED } from "./world.js";

export const TOTAL = 1767;
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const inOut = (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

export const SHOTS = [
  { id: 1, f0: 0, f1: 53 },       // hook: two friends at the chiya pasal, glass up, the "?" pops ("चिया र सुट्टा...")
  { id: 2, f0: 53, f1: 104 },     // push on: he sips, bliss; the owner pours in the back ("किन यति परफेक्ट लाग्छ?")
  { id: 3, f0: 104, f1: 144 },    // CU: a sly look, a bulb pops above his topi ("कहिले सोचेको छौ?")
  { id: 4, f0: 144, f1: 208 },    // the habit: sip, cigarette, sip, cigarette ("हरेकपटक चियासँगै सुट्टा तान्यो,")
  { id: 5, f0: 208, f1: 278 },    // whip into the brain: drawer, the "चिया + सुट्टा" folder, SAVED ✔ ("दिमागले ... सेभ गर्छ।")
  { id: 6, f0: 278, f1: 345 },    // whip back: the first sip ("अब चियाको पहिलो चुस्की,")
  { id: 7, f0: 345, f1: 375 },    // the brain shouts through a megaphone ("र दिमागले भन्छ...")
  { id: 8, f0: 375, f1: 420 },    // his hand is yanked up like a puppet, the cigarette appears ("ल, सुट्टा निकाल!")
  { id: 9, f0: 420, f1: 472 },    // the friend holds up glass + cigarette like two beakers, dive into the belly ("अर्को कुरा भने, केमिस्ट्री!")
  { id: 10, f0: 472, f1: 586 },   // the liver: smoke drifts in, the enzyme mechanic bolts on a turbo, TURBO ON ("सुट्टाको धुवाँले ... टर्बो मोडमा हाल्छ,")
  { id: 11, f0: 586, f1: 650 },   // tilt down: the turbo chops caffeine blobs fast ("जसले क्याफिन फटाफट भत्काउँछ।")
  { id: 12, f0: 650, f1: 790 },   // the two clocks: 6 h vs 3.5 h ("एउटा अध्ययनमा ... आधा भयो!")
  { id: 13, f0: 790, f1: 955 },   // the loop: battery drains, refill, cigarette, a looping arrow, orbit speeds up ("चियाको असर ... चलिरहन्छ चक्कर!")
  { id: 14, f0: 955, f1: 1022 },  // red alert: slow push on his face ("तर असली ट्विस्ट?")
  { id: 15, f0: 1022, f1: 1068 }, // he flicks the cigarette into the bin, the lid slams ("सुट्टा छोड्दा!")
  { id: 16, f0: 1068, f1: 1130 }, // the liver: turbo winds down, the mechanic yawns, TURBO OFF ("टर्बो बिस्तारै बन्द हुन्छ,")
  { id: 17, f0: 1130, f1: 1197 }, // the same glass looms giant over him ("अनि उही चियाले रगतमा क्याफिन चढाइदिन सक्छ...")
  { id: 18, f0: 1197, f1: 1262 }, // the blood vessel: caffeine level climbs to ×२, red alarm ("कतिपयमा दोब्बर वा बढी!")
  { id: 19, f0: 1262, f1: 1312 }, // jitters: shaking, sweat, wide eyes ("घबराहट, छटपटी,")
  { id: 20, f0: 1312, f1: 1342 }, // night: wide awake in bed at 2:00 ("निद्रै नलाग्ने...")
  { id: 21, f0: 1342, f1: 1400 }, // the friend + owner: "विथड्रअल!" bubble ("धेरैले भन्छन्, विथड्रअल हो!")
  { id: 22, f0: 1400, f1: 1497 }, // whip to his glass: "चिया ओभरडोज?" bubble, the first one is struck out ("तर केही हदसम्म ... हुन सक्छ!")
  { id: 23, f0: 1497, f1: 1582 }, // morning: he pours half his glass into his friend's ("त्यसैले छोड्दा, चिया आधा गर,")
  { id: 24, f0: 1582, f1: 1645 }, // a clock spins to a new time, whip to a rooftop at sunrise ("अनि चिया पिउने समय र ठाउँ बदल।")
  { id: 25, f0: 1645, f1: 1737 }, // he aims his phone at us, a SEND arrow flies ("आफ्नो चिया-सुट्टा पार्टनरलाई यो भिडियो पठाऊ!")
  { id: 26, f0: 1737, f1: 1767 }, // outro: the Curious Manche pops in and waves
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.f0 && f < s.f1) ?? SHOTS[SHOTS.length - 1];
const place = (id) => ([5, 7].includes(id) ? "brain" : [10, 11, 16].includes(id) ? "liver" : id === 12 ? "clock" : id === 18 ? "vessel" : id === 20 ? "bed" : id >= 24 && f24roof(id) ? "roof" : "stall");
let F = 0; const f24roof = (id) => id >= 25 || (id === 24 && F >= 1617);

export const LIGHTS = {
  day: { top: "#1a2a5a", hor: "#e8906a", bot: "#2a2a3a", fog: "#3a4470", fogNear: 14, fogFar: 90, sun: "#ffb07a", sunI: 1.1, az: 250, el: 12, sunSky: "#ff9a6a", hemiSky: "#5a72c8", hemiGround: "#2a2a40", hemiI: 0.72, card: "#f6f2ee", sat: 0.98, vig: 0.42 },
  alert: { top: "#14183a", hor: "#8a3a4a", bot: "#1a1a2a", fog: "#2a2240", fogNear: 12, fogFar: 80, sun: "#ff6a5a", sunI: 1.0, az: 250, el: 14, sunSky: "#c83a4a", hemiSky: "#4a5aa8", hemiGround: "#3a2228", hemiI: 0.7, card: "#ffe2dc", sat: 1.02, vig: 0.5 },
  morning: { top: "#4a7ac8", hor: "#ffc890", bot: "#8a7060", fog: "#c8b8b0", fogNear: 50, fogFar: 520, sun: "#ffd29a", sunI: 2.6, az: 115, el: 14, sunSky: "#ffcf8a", hemiSky: "#a8c0ec", hemiGround: "#7a6050", hemiI: 0.95, card: "#fff6ea", sat: 1.06, vig: 0.3 },
  brain: { top: "#2a1040", hor: "#4a2060", bot: "#1a0a28", fog: "#2a1040", fogNear: 40, fogFar: 200, sun: "#ffffff", sunI: 1.0, az: 180, el: 50, sunSky: "#4a2060", hemiSky: "#ffffff", hemiGround: "#ffffff", hemiI: 1.0, card: "#ffffff", sat: 1.1, vig: 0.32 },
  lab: { top: "#0a2a48", hor: "#1a4a6a", bot: "#06182a", fog: "#0a2a48", fogNear: 40, fogFar: 200, sun: "#ffffff", sunI: 1.0, az: 180, el: 50, sunSky: "#1a4a6a", hemiSky: "#ffffff", hemiGround: "#ffffff", hemiI: 1.0, card: "#f0f8ff", sat: 1.12, vig: 0.3 },
  paper: { top: "#e8dcc4", hor: "#f6efe0", bot: "#e8dcc4", fog: "#f6efe0", fogNear: 40, fogFar: 200, sun: "#ffffff", sunI: 1.0, az: 180, el: 50, sunSky: "#f6efe0", hemiSky: "#ffffff", hemiGround: "#ffffff", hemiI: 1.0, card: "#ffffff", sat: 1.1, vig: 0.22 },
  blood: { top: "#3a0a12", hor: "#5a1018", bot: "#1a0408", fog: "#3a0a12", fogNear: 40, fogFar: 200, sun: "#ffffff", sunI: 1.0, az: 180, el: 50, sunSky: "#5a1018", hemiSky: "#ffffff", hemiGround: "#ffffff", hemiI: 1.0, card: "#ffffff", sat: 1.12, vig: 0.38 },
  night: { top: "#0a1030", hor: "#1a2450", bot: "#0a1020", fog: "#0a1030", fogNear: 40, fogFar: 200, sun: "#9ab0e8", sunI: 0.8, az: 180, el: 50, sunSky: "#1a2450", hemiSky: "#b8c8f0", hemiGround: "#3a4060", hemiI: 0.9, card: "#c8d4f4", sat: 1.05, vig: 0.42 },
};
const lightName = (id, f) => { const p = place(id); return p === "brain" ? "brain" : p === "liver" ? "lab" : p === "clock" ? "paper" : p === "vessel" ? "blood" : p === "bed" ? "night" : p === "roof" ? "morning"
  : id >= 14 && id <= 22 ? "alert" : id >= 23 ? "morning" : "day"; };
export const lightAt = (f) => { F = f; return LIGHTS[lightName(shotAt(f).id, f)]; };

// ---------------- places ----------------
const FACE_A = [A_SEAT[0], 1.22, A_SEAT[2]], FACE_B = [B_SEAT[0], 1.2, B_SEAT[2]], MID = [0.02, 1.2, -0.5];
const CARD = { brain: [200, 1.5, 0], liver: [300, 1.5, 0], clock: [400, 1.5, 0], vessel: [500, 1.5, 0], bed: [-200, 1.5, 0] };
const cardCam = (c, d = 4.12, dy = 0, dx = 0) => ({ pos: [c[0] + dx, c[1] + dy, c[2] + d], look: [c[0] + dx, c[1] + dy, c[2]], fov: 40 });

// ---------------- cameras ----------------
const arcK = (f, c, r, deg, y, ly = 0, fov = 40, ease) => { const a = deg * Math.PI / 180; return { f, pos: [c[0] + r * Math.sin(a), y, c[2] + r * Math.cos(a)], look: [c[0], c[1] + ly, c[2]], fov, ...(ease ? { ease } : {}) }; };
const RF = 1.42;   // the references keep characters mid-size inside a readable set: every arc sits 42 % farther out
const arc3 = (f0, f1, c, r0, r1, d0, d1, y0, y1, ly = 0, fov = 40) => [arcK(f0, c, r0 * RF, d0, y0, ly, fov), arcK((f0 + f1) / 2, c, (r0 + r1) / 2 * RF, (d0 + d1) / 2, (y0 + y1) / 2, ly, fov, "lin"), arcK(f1, c, r1 * RF, d1, y1, ly, fov, "lin")];
const PAIR = [0.02, 1.28, -0.5], AH = [-0.42, 1.3, -0.5], BH = [0.46, 1.28, -0.5];
const TWO = { pos: [0.08, 1.42, 3.4], look: [0.02, 1.32, -0.5], fov: 40 };
const RS = ROOF_SEAT;
const K = {
  1: arc3(0, 53, PAIR, 4.6, 3.7, 20, 8, 1.62, 1.5, 0.1),
  2: arc3(53, 104, [-0.1, 1.28, -0.5], 3.6, 2.7, 8, -10, 1.5, 1.42, 0.06),
  3: arc3(104, 144, AH, 1.95, 1.55, -14, 4, 1.4, 1.38, 0.12),
  4: arc3(144, 208, [-0.35, 1.1, -0.6], 3.3, 2.8, -40, -24, 1.55, 1.45, 0.05),
  5: [{ f: 216, ...cardCam(CARD.brain, 4.0, 0.0) }, { f: 278, ...cardCam(CARD.brain, 3.5, -0.15), ease: "lin" }],
  6: arc3(286, 345, AH, 1.8, 1.45, 12, -4, 1.36, 1.34, -0.04),
  7: [{ f: 345, ...cardCam(CARD.brain, 3.6, 0.3) }, { f: 375, ...cardCam(CARD.brain, 3.0, 0.4), ease: "lin" }],
  8: arc3(375, 420, AH, 2.9, 2.3, -14, 6, 1.5, 1.45, 0.05),
  9: [...arc3(420, 452, BH, 2.8, 2.3, 24, 10, 1.45, 1.4, 0.0), { f: 472, pos: [-0.42, 0.8, -0.15], look: [-0.42, 0.76, -0.6], fov: 40, ease: "in" }],
  10: [{ f: 472, ...cardCam(CARD.liver, 3.3, 0.4) }, { f: 530, ...cardCam(CARD.liver, 3.9, 0.2), ease: "smooth" }, { f: 586, ...cardCam(CARD.liver, 3.6, 0.1), ease: "lin" }],
  11: [{ f: 586, ...cardCam(CARD.liver, 3.6, 0.1) }, { f: 650, ...cardCam(CARD.liver, 3.1, -0.6) }],
  12: [{ f: 650, ...cardCam(CARD.clock, 2.6, 0.72) }, { f: 718, ...cardCam(CARD.clock, 2.4, 0.72), ease: "lin" }, { f: 742, ...cardCam(CARD.clock, 2.6, -0.52) }, { f: 790, ...cardCam(CARD.clock, 3.3, -0.2), ease: "smooth" }],
  14: arc3(955, 1022, AH, 2.4, 1.5, 6, -10, 1.36, 1.34, 0.02),
  15: arc3(1022, 1068, [0.25, 1.0, -0.2], 4.3, 3.8, 16, 4, 1.5, 1.45, 0.0),
  16: [{ f: 1068, ...cardCam(CARD.liver, 3.4, 0.0) }, { f: 1130, ...cardCam(CARD.liver, 4.0, -0.1), ease: "lin" }],
  17: arc3(1130, 1197, [-0.3, 1.4, -0.5], 3.4, 3.9, -10, 8, 0.95, 0.9, 0.05, 42),
  18: [{ f: 1197, ...cardCam(CARD.vessel, 3.6, -0.2) }, { f: 1262, ...cardCam(CARD.vessel, 3.1, -0.3), ease: "lin" }],
  19: arc3(1262, 1312, [-0.5, 1.35, 0.05], 2.9, 2.5, -12, 12, 1.5, 1.45, 0.0),
  20: [{ f: 1312, pos: [BED[0] + 0.7, 2.15, BED[2] + 2.3], look: [BED[0], 0.95, BED[2] - 0.9], fov: 40 }, { f: 1342, pos: [BED[0] + 0.45, 1.95, BED[2] + 1.7], look: [BED[0], 0.92, BED[2] - 1.0], fov: 40, ease: "lin" }],
  21: arc3(1342, 1400, [0.5, 1.5, -0.8], 3.6, 3.1, 26, 14, 1.55, 1.52, 0.0, 42),
  22: arc3(1410, 1497, [-0.3, 1.36, -0.5], 2.4, 2.0, -16, -4, 1.4, 1.38, 0.02),
  23: arc3(1497, 1582, PAIR, 3.8, 3.1, 4, -12, 1.42, 1.38, -0.08),
  24: arc3(1582, 1612, [-0.42, 1.5, -0.5], 2.2, 1.9, -8, 4, 1.48, 1.48, 0.02),
  25: arc3(1645, 1737, [ROOF_SEAT[0] + 0.1, 1.25, ROOF_SEAT[2]], 3.1, 2.4, 16, 6, 1.42, 1.4, 0.0),
  26: arc3(1737, 1767, [ROOF_SEAT[0] + 0.4, 1.25, ROOF_SEAT[2]], 2.5, 3.0, 6, 14, 1.42, 1.48, 0.0),
};
const K2 = (f, c, r, deg, y, ly = 0, fov = 40) => arcK(f, c, r * RF, deg, y, ly, fov);
const ROOFC = [ROOF_SEAT[0] - 0.55, 1.3, ROOF_SEAT[2] + 0.4];
const SEGS = [
  [K2(0, PAIR, 4.6, 20, 1.62, 0.1), K2(53, PAIR, 3.7, 8, 1.5, 0.1), K2(104, AH, 2.0, -8, 1.42, 0.12), K2(144, AH, 1.6, 4, 1.38, 0.12), K2(176, [-0.35, 1.1, -0.6], 3.0, -30, 1.5, 0.05), K2(208, [-0.35, 1.1, -0.6], 2.8, -24, 1.45, 0.05)],
  [K2(286, AH, 1.8, 12, 1.36, -0.04), K2(345, AH, 1.45, -4, 1.34, -0.04)],
  [K2(375, AH, 2.9, -14, 1.5, 0.05), K2(410, AH, 2.4, 4, 1.46, 0.05), K2(436, BH, 2.6, 18, 1.45, 0), K2(452, BH, 2.3, 10, 1.4, 0)],
  [K2(1130, [-0.3, 1.4, -0.5], 3.4, -10, 0.95, 0.05, 42), K2(1197, [-0.3, 1.4, -0.5], 3.9, 8, 0.9, 0.05, 42)],
  [K2(1262, [-0.5, 1.35, 0.05], 2.9, -12, 1.5, 0), K2(1312, [-0.5, 1.35, 0.05], 2.5, 12, 1.45, 0)],
  [K2(1342, [0.5, 1.5, -0.8], 3.6, 26, 1.55, 0, 42), K2(1395, [0.5, 1.5, -0.8], 3.2, 16, 1.52, 0, 42), K2(1425, [-0.3, 1.36, -0.5], 2.4, -12, 1.4, 0.02), K2(1497, [-0.3, 1.36, -0.5], 2.1, -4, 1.38, 0.02),
   K2(1540, PAIR, 3.4, -2, 1.42, -0.08), K2(1582, PAIR, 3.1, -12, 1.38, -0.08), K2(1612, [-0.42, 1.5, -0.5], 2.0, 2, 1.48, 0.02)],
  [K2(1617, ROOFC, 3.4, 22, 1.45, 0), K2(1645, ROOFC, 3.1, 16, 1.42, 0), K2(1700, ROOFC, 2.7, 10, 1.4, 0), K2(1737, ROOFC, 2.4, 6, 1.4, 0), K2(1767, ROOFC, 2.6, 12, 1.42, 0)],
];
/** Catmull-Rom through camera keys by time: C1-smooth position, look and fov (no kinks at the keys) */
const camSpline = (keys, f) => { const n = keys.length; if (f <= keys[0].f) return keys[0]; if (f >= keys[n - 1].f) return keys[n - 1];
  let i = 0; while (i < n - 2 && f > keys[i + 1].f) i++; const u = (f - keys[i].f) / (keys[i + 1].f - keys[i].f);
  const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(n - 1, i + 2)];
  const cr = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
  const v = (k) => [...k.pos, ...k.look, k.fov]; const A = v(k0), B = v(k1), C = v(k2), D = v(k3), o = A.map((_, j) => cr(A[j], B[j], C[j], D[j]));
  return { pos: o.slice(0, 3), look: o.slice(3, 6), fov: o[6] }; };
const segAt = (f) => SEGS.find((k) => f >= k[0].f && f <= k[k.length - 1].f);
const blendCam = (a, b, t) => ({ pos: mixv(a.pos, b.pos, t), look: mixv(a.look, b.look, t), fov: a.fov + (b.fov - a.fov) * t });
const ORB_C = [0.02, 1.05, -0.6];
const orbit = (f) => { const sp = (u) => 0.4 * u + 1.6 * u * u * u, u = lin(f, 850, 955), a = -0.55 + 1.15 * sp(u) / 2.0, r = 2.9 - 0.4 * u;
  return { pos: [ORB_C[0] + (r + 1.2) * Math.sin(a), 1.55 + 0.2 * Math.sin(u * 3), ORB_C[2] + (r + 1.2) * Math.cos(a)], look: add3(ORB_C, [0, 0.25, 0]), fov: 42 }; };
const KICKS = [[262, 0.012, 6], [400, 0.012, 6], [553, 0.02, 7], [1040, 0.02, 7], [1150, 0.012, 6], [1225, 0.02, 7], [1622, 0.012, 6], [1718, 0.012, 6]];
export const camAt = (f) => {
  F = f; const s = shotAt(f), id = s.id; let c;
  const whip = (a0, a1, A, B) => blendCam(A, B, inOut(lin(f, a0, a1)));
  if (id === 5 && f < 216) c = whip(208, 216, camFromKeys(K[4], 208), cardCam(CARD.brain, 4.12));
  else if (id === 6 && f < 286) c = whip(278, 286, camFromKeys(K[5], 278), camFromKeys(K[6], 286));
  else if (segAt(f) && !(id === 5 || id === 7)) c = camSpline(segAt(f), f);
  else if (id === 13) c = f < 850 ? camFromKeys([{ f: 790, pos: [-0.1, 1.42, 3.0], look: [-0.2, 1.32, -0.5], fov: 42 }, { f: 850, ...orbit(850) }], f) : orbit(f);
  else if (id >= 14 && id <= 15) c = camSpline([{ f: 940, ...orbit(940) }, { f: 955, ...orbit(955) }, K2(1000, AH, 2.0, 2, 1.36, 0.02), K2(1022, AH, 1.6, -6, 1.34, 0.02), K2(1044, [0.25, 1.0, -0.2], 3.6, 10, 1.48, 0), K2(1068, [0.25, 1.0, -0.2], 3.8, 4, 1.45, 0)], f);
  else if (id === 25 && f < 1645) c = camFromKeys(K[25], 1645);
  else if (id === 24 && f >= 1612 && f < 1617) c = camSpline(SEGS[5], 1612);
  else c = camFromKeys(K[id], f);
  // whip pans for the place jumps: swing out, cut on the blur, swing in (never an empty frame)
  { const pan = f >= 1612 && f < 1617 ? 0.38 * easeIn(lin(f, 1612, 1617)) : f >= 1617 && f < 1623 ? -0.38 * (1 - easeOut(lin(f, 1617, 1623))) : 0;
    if (pan) { const fw = sub3(c.look, c.pos), r = norm(cross(norm(fw), [0, 1, 0])), L = Math.hypot(...fw); c = { ...c, look: add3(c.look, r.map((v) => v * L * Math.tan(pan))) }; } }
  if (["brain", "liver", "clock", "vessel"].includes(place(id))) c = { ...c, pos: [c.pos[0] + 0.45 * Math.sin((f - s.f0) * 0.025), c.pos[1], c.pos[2]] };
  const dr = drift(f, 0.008, id);
  let look = c.look.slice();
  for (const [a, amp, n] of KICKS) { const k = kick(f, a, amp, n); look = [look[0] + k[0], look[1] + k[1], look[2]]; }
  if (id === 19) { const sh = 0.004; look = [look[0] + sh * Math.sin(f * 0.9), look[1] + sh * Math.cos(f * 1.3), look[2]]; }
  const roll = id === 14 ? 3 * smooth(lin(f, 960, 1020)) : id === 17 ? -2 : id === 18 ? 2 * Math.sin(f * 0.2) : 0;
  return { pos: add3(c.pos, dr), look, fov: c.fov ?? 40, roll };
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const s = shotAt(f), c = camAt(f), id = s.id;
  if (id === 24 && f >= 1617 || id === 25 || id === 26) return { focus: dist(c.pos, [ROOF_SEAT[0] - 0.75, 1.6, ROOF_SEAT[2] + 0.45]), cInf: 1.1 };
  if ([3, 6, 8, 14, 19, 22, 24].includes(id)) return { focus: dist(c.pos, FACE_A), cInf: 1.6 };
  if ([1, 2, 23].includes(id)) return { focus: dist(c.pos, MID), cInf: 1.1 };
  if (id === 9 && f < 452) return { focus: dist(c.pos, FACE_B), cInf: 1.4 };
  if (id === 21) return { focus: dist(c.pos, FACE_B), cInf: 1.2 };
  if (id === 25 || id === 26) return { focus: dist(c.pos, [ROOF_SEAT[0], 1.2, ROOF_SEAT[2]]), cInf: 1.3 };
  return { focus: 30, cInf: 0 }; };
export const flashAt = (f) => {
  const fl = (a, len, k = 0.2, col = "#ffffff") => (f >= a - 2 && f < a + len ? { k: k * (f < a ? lin(f, a - 2, a) : 1 - smooth(lin(f, a, a + len))), col } : null);
  const dip = f >= 260 && f < 263 ? { k: 0.25, col: "#140818" } : null;
  return dip ?? fl(472, 10, 0.3, "#cfe8ff") ?? fl(650, 12, 0.35) ?? fl(1068, 18, 0.3, "#cfe8ff") ?? fl(1197, 18, 0.32, "#ffd0d0") ?? fl(1312, 12, 0.3, "#c8d4ff") ?? fl(1342, 20, 0.18) ?? fl(1497, 14, 0.45, "#fff0d0") ?? fl(955, 10, 0.25, "#ff9080") ?? { k: 0 };
};

// ---------------- world state ----------------
const lampsAt = (f) => { const id = shotAt(f).id; if (id === 20) return [{ pos: [BED[0] - 1.2, 1.9, BED[2] - 0.2], col: "#8fb0ff", i: 5, d: 5 }]; if (place(id) !== "stall") return [];
  const n = lightName(id, f), fl = 1 + 0.04 * Math.sin(f * 0.7);
  if (n === "alert") return [{ pos: [-0.5, 2.3, 0.8], col: "#ff4a3a", i: 6 + 2 * Math.sin(f * 0.25), d: 7 }, { pos: BULBS[1], col: "#ffb070", i: 2.5, d: 5 }, { pos: LAMP, col: "#7a9aff", i: 5, d: 12 }];
  if (n === "morning") return [{ pos: BULBS[1], col: "#ffd8a8", i: 1.2, d: 5 }];
  return [{ pos: BULBS[0], col: "#ffb060", i: 4.2 * fl, d: 5.5 }, { pos: BULBS[2], col: "#ffb060", i: 4.2 * fl, d: 5.5 }, { pos: LAMP, col: "#ffcf8a", i: 6, d: 10 }]; };
export const worldAt = (f) => ({ camPos: camAt(f).pos, lamps: lampsAt(f), toss: shotAt(f).id === 20 ? Math.sin((f - 1312) * 0.32) : 0 });
export const shadowCenter = (f) => (place(shotAt(f).id) === "roof" ? [ROOF[0], 0, ROOF[2] - 0.5] : [0, 0, -1.2]);
export const shadowSize = (f) => 6;

// ---------------- cards ----------------
const keyOf = (o) => JSON.stringify(o, (k, v) => (typeof v === "number" ? Math.round(v * 1000) / 1000 : v));
const pop = (f, a, n = 10, s = 1.7) => (f < a ? 0 : Math.max(0.01, back(lin(f, a, a + n), s)));
const proxy = (id, pos, w, h) => ({ id, pos, h, key: "proxy", draw: () => {}, res: 0.05, design: [Math.round(1000 * w / h), 1000], anchor: "center", bill: "fixed", rotY: 0, noTint: true, protect: true });
const fx = (id, pos, h, key, draw, design = [300, 300], extra = {}) => ({ id, pos, h, key, draw, res: 0.8, design, noTint: true, anchor: "center", bill: "screen", ...extra });
const person = (id, pos, h, key, draw, design = [600, 1000], extra = {}) => ({ id, pos, h, key, draw, res: 1.2, design, blobR: 0.32, shadow: true, groundY: pos[1], protect: false, ...extra });
const big = (id, pos, key, draw, extra = {}) => ({ id, pos, h: 3.0, key, draw, res: 1, design: [1000, 1780], anchor: "center", bill: "fixed", rotY: 0, noTint: false, ...extra });

// ---- friend A (the hero) ----
const habit = (f) => { const ph = ((f - 144) / 32) % 1; return ph < 0.5 ? "sip" : "cig"; };                     // shot 4: sip, cigarette, sip, cigarette
/** a smooth 0 -> 1 -> 0 window: rises over n frames from a, falls over n frames into b */
const win = (f, a, b, n = 9) => smooth(lin(f, a, a + n)) * (1 - smooth(lin(f, b - n, b)));
const aState = (f, id) => { const bl = blinkAt(f, 3);
  // default: right hand holds the glass in front of the belly, left hand rests on the lap (no cigarette unless the line is about it)
  const st = { L: ["cigLowC", "cigUpC", 0], R: ["glassC", "sipC", 0], expr: "neutral", blink: bl, glass: 0.8, steam: q((f * 0.03) % 1, 0.1), cig: null, look: 0, tilt: 0, headTilt: 0 };
  const sip = (a, b) => { st.R = ["glassC", "sipC", q(win(f, a, b), 0.1)]; };
  const puff = (a, b) => { st.L = ["cigLowC", "cigUpC", q(win(f, a, b), 0.1)]; };
  if (id === 1) { st.R = ["glassC", "raiseC", q(smooth(lin(f, 4, 16)), 0.1)]; st.cig = 0.35; st.expr = "pointC"; }
  if (id === 2) { st.R = ["raiseC", "sipC", q(win(f, 56, 92, 10), 0.1)]; if (f >= 92) st.R = ["glassC", "raiseC", q(1 - smooth(lin(f, 92, 102)), 0.1)]; st.cig = 0.35;
    st.expr = f >= 64 && f < 94 ? "blissC" : "pointC"; st.glass = 0.8 - 0.1 * smooth(lin(f, 66, 82)); }
  if (id === 3) { st.expr = "sly"; st.look = 0.6; st.headTilt = -4; st.glass = 0.7; }
  if (id === 4) { sip(146, 172); puff(176, 202); st.cig = 0.6; st.expr = f < 174 ? (f > 152 ? "blissC" : "smile") : "smile_closed"; st.glass = 0.7 - 0.2 * lin(f, 146, 172); }
  if (id === 6) { sip(294, 330); st.expr = f >= 304 ? "blissC" : "neutral"; st.glass = 0.85 - 0.08 * lin(f, 300, 320); }
  if (id === 8) { st.L = ["cigLowC", "cigUpC", q(smooth(lin(f, 394, 402)), 0.1)]; st.expr = "shock"; st.cig = f >= 398 ? 0.4 : null; st.glass = 0.7; st.hop = 0.06 * Math.max(0, Math.sin(Math.PI * lin(f, 396, 408))); }
  if (id === 9 || id === 21 || id === 23) st.glass = 0.6;
  if (id === 13) { const drain = f < 850; st.expr = drain ? (f > 820 ? "dazed" : "neutral") : f >= 905 ? "smile_closed" : "blissC";
    sip(870, 892); puff(894, 918); st.glass = f < 868 ? 0.15 : 0.85 - 0.25 * lin(f, 872, 892); st.cig = 0.5; st.headTilt = drain ? -6 * smooth(lin(f, 800, 845)) : 0; }
  if (id === 14) { st.expr = "wideC"; st.cig = 0.4; st.sweat = smooth(lin(f, 985, 1000)); st.glass = 0.5; }
  if (id === 15) { const fl = smooth(lin(f, 1024, 1032)); st.mode = "stand"; st.L = ["cigLowC", "flickC", q(fl * (1 - smooth(lin(f, 1040, 1050))), 0.1)]; st.cig = f < 1030 ? 0.3 : null; st.glass = 0.5;
    st.expr = f >= 1040 ? "grin" : "stern"; st.tilt = -8 * fl * (1 - smooth(lin(f, 1036, 1046))); }
  if (id === 17) { st.expr = f >= 1150 ? "shock" : "neutral"; st.headTilt = 4; st.glass = null; st.R = ["hang", "hang", 0]; st.L = ["hang", "hang", 0]; }
  if (id === 19) { st.expr = "wideC"; st.bags = 1; st.sweat = 0.8; st.glass = 0.4; st.mode = "walk"; st.phase = q(((f - 1262) / 14) % 1, 0.0625); }
  if (id === 21 || id === 22) { st.expr = id === 22 ? (f >= 1440 ? "shock" : "nervous") : "nervous"; st.bags = 1; st.glass = 0.6; }
  if (id === 23) { const pr = q(win(f, 1514, 1560, 10), 0.1); st.R = ["glassC", "raiseC", pr]; st.glass = 0.85 - 0.42 * smooth(lin(f, 1522, 1550)); st.glassTilt = 1.0 * pr; st.expr = f >= 1552 ? "relief" : "neutral"; }
  if (id === 24) { st.expr = "smile"; st.glass = 0.43; st.look = 0.6; if (f >= 1596) { st.mode = "walk"; st.phase = q(((f - 1596) / 14) % 1, 0.0625); } }
  if (id === 25 || id === 26) { st.mode = "stand"; st.L = ["hang", "hang", 0]; st.R = ["glassC", "phoneOutC", q(smooth(lin(f, 1648, 1660)), 0.1)]; st.glass = null; st.phone = "SEND"; st.expr = f >= 1700 ? "laugh" : "pointC"; st.headTilt = f >= 1700 ? 6 : 3; }
  return st; };
const friends = (f, id, A) => { const pl = place(id); if (pl !== "stall" && pl !== "roof") return;
  if (pl === "roof") { const st = aState(f, id), sp = st.mode === "stand" ? [ROOF_SEAT[0] - 0.75, idle(f, 3).dy, ROOF_SEAT[2] + 0.45] : [ROOF_SEAT[0], idle(f, 3).dy, ROOF_SEAT[2]];
    A.push(person("A", sp, 2.25, "A|" + keyOf(st), (p) => T.drawFriendC(p, "a", st)));
    A.push(proxy("pxA", [sp[0], st.mode === "stand" ? 1.62 : 1.3, sp[2] + 0.06], 0.55, 0.62)); return; }
  const st = aState(f, id), jit = id === 19 ? [0.006 * Math.sin(f * 1.6), 0.005 * Math.cos(f * 1.9), 0] : [0, 0, 0];
  let ap = [A_SEAT[0], idle(f, 3).dy + (st.hop ?? 0), A_SEAT[2]], headY = 1.3;
  if (id === 15) ap = [-0.5, idle(f, 3).dy, 0.15];
  if (id === 19) ap = [-0.5 + 0.35 * Math.sin((f - 1262) * 0.09), idle(f, 3).dy, 0.05];
  if (id === 24 && f >= 1596) ap = [A_SEAT[0] + 0.03 * (f - 1596), idle(f, 3).dy, A_SEAT[2] + 0.4 * smooth(lin(f, 1596, 1606))];
  if (st.mode === "stand" || st.mode === "walk") headY = 1.62;
  delete st.hop;
  if (id === 24 && f >= 1594 && f < 1606) A.push(fx("upp2", [A_SEAT[0], 0.3, A_SEAT[2] + 0.5], 0.8, "puff|" + q((f - 1594) / 12, 0.125), (p) => T.drawPuffP(p, q((f - 1594) / 12, 0.125)), [300, 300], { noTint: false }));
  if (id === 15 && f >= 1022 && f < 1034) A.push(fx("upp", [ap[0], 0.25, ap[2] + 0.1], 0.7, "puff|" + q((f - 1022) / 12, 0.125), (p) => T.drawPuffP(p, q((f - 1022) / 12, 0.125)), [300, 300], { noTint: false }));
  A.push(person("A", add3(ap, jit), 2.25, "A|" + keyOf(st), (p) => T.drawFriendC(p, "a", st)));
  A.push(proxy("pxA", [ap[0], headY, ap[2] + 0.06], 0.55, 0.62));
  // friend B
  const bl = blinkAt(f, 4); let sb = { L: ["cigLowC", "cigLowC", 0], R: ["glassC", "sipC", 0], expr: "smile", blink: bl, glass: 0.7, cig: null, look: -0.5 };
  if (id === 1 || id === 2) sb = { ...sb, expr: "laugh", tilt: 4, headTilt: 6 };
  if (id === 9) { const up = q(smooth(lin(f, 426, 438)), 0.1); sb = { ...sb, mode: f >= 428 ? "stand" : undefined, L: ["cigLowC", "cigUpC", up], R: ["glassC", "raiseC", up], expr: f >= 452 ? "pointC" : "sly", cig: 0.4, look: 0 }; }
  if (id === 13) sb = { ...sb, expr: f >= 905 ? "laugh" : "smile", glass: f < 870 ? 0.2 : 0.8, R: ["glassC", "sipC", q(win(f, 878, 900), 0.1)] };
  if (id === 15) sb = { ...sb, expr: f >= 1036 ? "shock" : "neutral", look: -1 };
  if (id === 21) sb = { ...sb, mode: "stand", L: ["hang", "hang", 0], R: ["glassC", "point", q(smooth(lin(f, 1346, 1358)), 0.1)], expr: "sly", look: -1 };
  if (id === 22) sb = { ...sb, expr: f >= 1440 ? "shock" : "sly" };
  if (id === 23) sb = { ...sb, cig: null, glass: 0.45 + 0.4 * smooth(lin(f, 1522, 1550)), expr: f >= 1550 ? "grin" : "smile", look: -1 };
  const bp = sb.mode === "stand" ? [B_SEAT[0] + 0.1, idle(f, 4).dy, B_SEAT[2] + 0.45] : [B_SEAT[0], idle(f, 4).dy, B_SEAT[2]];
  if (id === 9 && f >= 426 && f < 438) A.push(fx("bpuff", [bp[0], 0.25, bp[2] + 0.1], 0.7, "puff|" + q((f - 426) / 12, 0.125), (p) => T.drawPuffP(p, q((f - 426) / 12, 0.125)), [300, 300], { noTint: false }));
  A.push(person("B", bp, 2.25, "B|" + keyOf(sb), (p) => T.drawFriendC(p, "b", sb)));
  if ([9, 21].includes(id)) A.push(proxy("pxB", [bp[0], sb.mode === "stand" ? 1.6 : 1.28, bp[2] + 0.06], 0.55, 0.62));
  // the owner behind the counter: pours on a loop (pull-pour from height), rolls his eyes at the chakkar
  const pr = ((f + 20) % 90) / 90, pouring = pr > 0.25 && pr < 0.7, roll = id === 13 && f >= 905;
  const so = { pour: q(pouring ? lin(pr, 0.25, 0.7) : pr < 0.25 ? 0 : 1, 0.05), expr: roll ? "rollC" : id >= 14 && id <= 22 ? "worry" : "smile", blink: blinkAt(f, 5), pose: roll || id === 21 ? ["clasp", "clasp", 0] : ["pourC", "pourC", 0] };
  A.push(person("own", [OWNER[0], idle(f, 5).dy, OWNER[2]], 2.25, "own|" + keyOf(so), (p) => T.drawOwnerC(p, so), [600, 1000], { blobR: 0 }));
  // the stray dog begging by the bench
  const sd = { wag: q((f * 0.09) % 1, 0.125), beg: id === 13 || id === 2 ? q(0.5 + 0.5 * Math.sin(f * 0.15), 0.25) : 0, tongue: f % 60 < 40 ? 1 : 0 };
  A.push({ id: "dog", pos: [-1.35, 0, 0.05], h: 0.62, key: "dog|" + keyOf(sd), draw: (p) => T.drawDogC(p, sd), res: 1, design: [500, 500], blobR: 0.22, shadow: true, groundY: 0, protect: false });
};
// ---- effects + props ----
const fxs = (f, id, A, cam) => {
  const pl = place(id);
  if (pl === "stall") { const t = q((f * 0.025) % 1, 0.0625); A.push(fx("ksteam", [KETTLE[0] - 0.05, 1.75, KETTLE[2]], 0.6, "steam|" + t, (p) => T.drawSteamM(p, t), [300, 300], { blend: "alpha", opacity: 0.8 })); }
  if (pl === "stall" && lightName(id, f) !== "morning") for (let i = 0; i < 3; i++) A.push(fx("halo" + i, BULBS[i], 0.55, "halo", (p) => { const g = p.g, gr = g.createRadialGradient(150, 150, 0, 150, 150, 148); gr.addColorStop(0, "rgba(255,210,140,0.8)"); gr.addColorStop(0.3, "rgba(255,170,90,0.25)"); gr.addColorStop(1, "rgba(255,150,60,0)"); g.fillStyle = gr; g.fillRect(0, 0, 300, 300); }, [300, 300], { blend: "add", opacity: 0.9 }));
  // hook: the "?" pops above them
  if (id <= 2) A.push(fx("q", [0.02, 1.76 + 0.03 * Math.sin(f * 0.2), -0.45], 0.5 * pop(f, 6, 10), "q", (p) => T.drawHookQM(p, 1), [300, 300], { rotZ: 0.12 * Math.sin(f * 0.15), protect: false }));
  // the bulb over his topi
  if (id === 3) { const on = f >= 118 ? (f < 126 ? (f % 4 < 2 ? 1 : 0.2) : 1) : 0; A.push(fx("bulb", [A_SEAT[0] + 0.05, 1.72, A_SEAT[2] + 0.05], 0.36 * pop(f, 110, 8), "bulb|" + on, (p) => T.drawBulbC(p, on), [300, 400], { blend: on > 0.5 ? "alpha" : undefined })); }
  // depth particles drifting in front of the cut-away cards (parallax with the camera drift; DOF blurs the near ones)
  { const pl2 = place(id); if (["brain", "liver", "vessel", "clock"].includes(pl2)) { const C0 = CARD[pl2], col = pl2 === "brain" ? "255,150,220" : pl2 === "liver" ? "150,210,255" : pl2 === "vessel" ? "255,90,90" : "255,230,170";
    for (let i = 0; i < 12; i++) { const z = 0.5 + 2.2 * rnd(i + 3), x = C0[0] + (rnd(i + 7) - 0.5) * 2.4, y = C0[1] + ((rnd(i + 11) * 3.2 + f * 0.004 * (1 + rnd(i))) % 3.2) - 1.6, h = 0.06 + 0.1 * rnd(i + 5);
      A.push(fx("dp" + i, [x, y, C0[2] + z], h, "dp|" + col, (p) => { const g = p.g, gr = g.createRadialGradient(150, 150, 0, 150, 150, 148); gr.addColorStop(0, `rgba(${col},0.95)`); gr.addColorStop(0.45, `rgba(${col},0.35)`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(0, 0, 300, 300); }, [300, 300], { blend: "add", opacity: 0.8 })); } } }
  // brain card
  if (id === 5 || id === 7) { const bs = { drawer: id === 5 ? smooth(lin(f, 218, 236)) : 0.25, folder: id === 5 ? easeOut(lin(f, 236, 254)) : 0, saved: id === 5 && f >= 262 ? 1 : 0, boss: id === 7 ? 1 : 0, t: q((f * 0.02) % 1, 0.05) };
    A.push(big("brain", CARD.brain, "brain|" + keyOf(bs), (p) => T.drawBrainC(p, bs)));
    if (id === 5 && f >= 262 && f < 276) A.push(fx("bpuff", [CARD.brain[0] + 0.4, 0.9, 0.05], 0.9, "puff|" + q((f - 262) / 14, 0.125), (p) => T.drawPuffP(p, q((f - 262) / 14, 0.125), "#d8f0e0"), [300, 300], { noTint: false })); }
  // puppet string pulling his hand up
  if (false) A.push(fx("string", [A_SEAT[0] - 0.33, 2.2, A_SEAT[2] + 0.02], 1.6, "string", (p) => { p.stroke([[150, 0], [150, 600]], 5, "#f4efe6"); }, [300, 600], { bill: "fixed", rotY: 0, anchor: "center" }));
  if (id === 8 && f >= 396) A.push(fx("bang", [A_SEAT[0] + 0.28, 1.72, A_SEAT[2] + 0.06], 0.3 * pop(f, 396, 8), "bang", (p) => { p.poly([[130, 40], [170, 40], [160, 200], [140, 200]], "#ffd84a", 8); p.ell(150, 250, 22, 22, "#ffd84a", 8); }, [300, 300], { noTint: false }));
  // chemistry sparkle between the beakers
  if (id === 9 && f >= 436 && f < 472) { const t = q(((f - 436) * 0.04) % 1, 0.05); A.push(fx("chem", [B_SEAT[0], 1.35, B_SEAT[2] + 0.1], 0.8, "glit|" + t, (p) => T.fxGlitter(p, t, 22, "180,230,255"), [500, 500], { blend: "add" })); }
  // the liver
  if (id === 10 || id === 11 || id === 16) { const on = id !== 16, gauge = id === 10 ? 0.08 + 0.87 * smooth(lin(f, 553, 568)) + 0.03 * Math.sin(f * 0.9) * (f > 568 ? 1 : 0) : id === 11 ? 0.93 + 0.03 * Math.sin(f * 0.9) : 0.95 - 0.88 * smooth(lin(f, 1072, 1120));
    const spinRate = id === 16 ? 0.12 * (1 - smooth(lin(f, 1072, 1120))) + 0.005 : id === 10 && f < 553 ? 0.03 : 0.14;
    const ls = { gauge: q(gauge, 0.02), spin: q(spinPhase(f, id), 0.02), smoke: id === 10 ? q(smooth(lin(f, 476, 500)), 0.1) : 0, chop: id === 11 || (id === 10 && f > 570) ? q(((f - 560) * (id === 11 ? 0.03 : 0.02)) % 1, 0.02) : -1,
      sleepy: id === 16 ? q(smooth(lin(f, 1090, 1100)), 1) : 0, fire: q(id === 10 ? smooth(lin(f, 553, 562)) : id === 11 ? 1 : 1 - smooth(lin(f, 1072, 1090)), 0.1), bolt: id === 10 && f >= 515 && f < 553 ? q(lin(f, 515, 553), 0.02) : 0, t: q((f * 0.03) % 1, 0.05) };
    A.push(big("liver", CARD.liver, "liver|" + keyOf(ls), (p) => T.drawLiverC(p, ls)));
    if (id === 10 && f >= 562 && f < 586) { const t = q((f - 562) / 24, 0.05); A.push(fx("gglint", [CARD.liver[0] + 0.49, CARD.liver[1] - 0.99, 0.05], 0.7, "glint|" + t, (p) => T.fxGlint(p, t), [500, 500], { blend: "add", opacity: 0.9 })); } }
  // the clocks
  if (id === 12) { const cs = { t: q(smooth(lin(f, 700, 775)), 0.01), n6: f >= 701 ? 1 : 0, n35: f >= 735 ? 1 : 0 }; A.push(big("clocks", CARD.clock, "clocks|" + keyOf(cs), (p) => T.drawClocksC(p, cs))); }
  // the loop: battery drains, a looping arrow spins faster
  if (id === 13) { if (f < 870) { const lv = q(1 - smooth(lin(f, 800, 848)) * 0.9, 0.05); A.push(fx("bat", [A_SEAT[0], 1.75, A_SEAT[2] + 0.05], 0.22, "bat|" + lv, (p) => T.drawBatteryC(p, lv), [300, 160], { protect: false })); }
    if (f >= 876) { const t = q(((f - 876) * (0.012 + 0.0009 * (f - 876))) % 1, 0.02); A.push(fx("loop", [0.02, 1.2, -0.95], 1.9 * pop(f, 876, 10), "loop|" + t, (p) => T.drawLoopC(p, t), [600, 600], { noTint: false })); }
    if (false) A.push(fx("refill", [A_SEAT[0] + 0.2, 1.35, A_SEAT[2] + 0.1], 0.35, "puff|" + q((f - 868) / 14, 0.125), (p) => T.drawPuffP(p, q((f - 868) / 14, 0.125), "#f2d8b0"), [300, 300], { noTint: false })); }
  // the bin + the flicked cigarette (15)
  if (pl === "stall") { const lid = id === 15 ? (f < 1030 ? 0 : f < 1040 ? 0.9 : Math.max(0, 0.9 - (f - 1040) * 0.3)) : 0;
    A.push({ id: "bin", pos: [1.0, 0, 0.2], h: 0.55, key: "bin|" + q(lid, 0.1), draw: (p) => T.drawBinC(p, lid), res: 1, design: [400, 500], blobR: 0.18, shadow: true, groundY: 0, protect: false });
    if (id === 15 && f >= 1030 && f < 1040) { const t = lin(f, 1030, 1040), a = [-0.88, 1.78, 0.18], b = [1.0, 0.55, 0.2];
      A.push(fx("fly", [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + 0.6 * Math.sin(Math.PI * t), a[2]], 0.18, "cigfly", (p) => { const g = p.g; g.translate(150, 150); g.rotate(f * 0.6); p.band([[-60, 0], [60, 0]], "#f6f2ea", 18, 4); p.ell(62, 0, 9, 10, "#ff7a2a", 0); }, [300, 300], { noTint: false })); }
    if (id === 15 && f >= 1040 && f < 1056) { const t = q(((f - 1040) * 0.05) % 1, 0.05); A.push(fx("binspark", [1.0, 0.75, 0.25], 0.6, "glit|" + t, (p) => T.fxGlitter(p, t, 16, "255,236,170"), [500, 500], { blend: "add" })); } }
  // the giant glass looming (17)
  if (id === 17) { const k = back(lin(f, 1136, 1160), 1.6), t = q((f * 0.03) % 1, 0.1); A.push(fx("giant", [A_SEAT[0] + 0.45, 1.0 + 0.65 * k, A_SEAT[2] + 0.9], 1.1 * k, "giant|" + t, (p) => T.drawGiantGlassC(p, t), [300, 360], { noTint: false, protect: true })); }
  // the vessel (18)
  if (id === 18) { const vs = { level: q(0.45 + 0.7 * smooth(lin(f, 1205, 1240)), 0.02), alarm: q(smooth(lin(f, 1222, 1232)), 0.1), x2: f >= 1224 ? 1 : 0, t: q((f * 0.02) % 1, 0.02) }; A.push(big("vessel", CARD.vessel, "vessel|" + keyOf(vs), (p) => T.drawVesselC(p, vs))); }
  // jitter buzz lines (19)
  if (id === 19) { const t = q((f * 0.15) % 1, 0.25); A.push(fx("buzz", [A_SEAT[0], 1.3, A_SEAT[2] + 0.04], 0.9, "buzz|" + t, (p) => { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.arc(150 + s * (90 + 14 * i + 6 * t), 150, 20, 50, s > 0 ? -60 : 120, s > 0 ? 60 : 240, 5, "#ffffff"); }, [300, 300], { noTint: false })); }
  // night bed (20)
  if (id === 20) { const t = q((f * 0.05) % 1, 0.05), toss = Math.sin((f - 1312) * 0.32);
    A.push({ id: "insom", pos: [BED[0] + 0.02 + 0.06 * toss, 0.86, BED[2] - 1.12], h: 0.62, key: "insom|" + t, draw: (p) => T.drawInsomniaC(p, { t }), res: 1, design: [500, 500], anchor: "center", bill: "screen", rotZ: 0.38 * toss, noTint: false, protect: true });
    A.push({ id: "wclock", pos: [BED[0] + 0.5, 2.05, BED[2] - 1.48], h: 0.42, key: "wclk|" + q(((f - 1312) / 30) % 1, 0.0333), draw: (p) => T.drawWallClockC(p, q(((f - 1312) / 30) % 1, 0.0333)), res: 1, design: [300, 300], anchor: "center", bill: "fixed", rotY: 0, noTint: false }); }
  // bubbles (21-22)
  if (id === 21 || id === 22) { const cr = id === 22 ? q(smooth(lin(f, 1452, 1462)), 0.1) : 0;
    A.push(fx("bub1", [B_SEAT[0] + 0.25, 1.85, B_SEAT[2] + 0.1], 0.5 * smooth(lin(f, 1346, 1358)), "bub1|" + cr, (p) => T.drawBubbleC(p, "विथड्रअल!", { cross: cr }), [800, 500], { noTint: false }));
    if (id === 22 && f >= 1418) A.push(fx("bub2", [A_SEAT[0] + 0.05, 1.8, A_SEAT[2] + 0.12], 0.46 * pop(f, 1418, 10), "bub2", (p) => T.drawBubbleC(p, "चिया ओभरडोज?", { tail: "r", col: "#a8470a" }), [800, 500], { noTint: false, protect: true })); }
  // the pour of half a glass (23)
  if (id === 23 && f >= 1524 && f < 1550) { const a = [A_SEAT[0] + 0.3, 1.22, A_SEAT[2] + 0.06], b = [B_SEAT[0] + 0.12, 0.92, B_SEAT[2] + 0.06];
    A.push(fx("stream", [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]], 0.42, "stream", (p) => { p.stroke([[30, 120], [150, 90], [270, 190]], 10, "#b8692a"); }, [300, 300], { noTint: false })); }
  // time change: a clock spins above his head (24)
  if (id === 24 && f < 1617) { const t = q(lin(f, 1592, 1612), 0.02); A.push(fx("tclock", [A_SEAT[0] + 0.05, 1.78, A_SEAT[2] + 0.05], 0.36 * pop(f, 1586, 8), "tclk|" + t, (p) => { p.ell(150, 150, 120, 120, "#ffffff", 9); const a = t * 6.28 * 3, b = t * 6.28 * 0.25; p.stroke([[150, 150], [150 + 90 * Math.sin(a), 150 - 90 * Math.cos(a)]], 9); p.stroke([[150, 150], [150 + 60 * Math.sin(b + 1.2), 150 - 60 * Math.cos(b + 1.2)]], 12); }, [300, 300], { noTint: false })); }
  // the SEND arrow + ding (25)
  if (id === 25 && f >= 1724) { const t = easeIn(lin(f, 1724, 1737)); A.push(fx("send", [ROOF_SEAT[0] + 0.2 + 1.6 * t, 1.25 + 0.25 * t, ROOF_SEAT[2] + 0.25], 0.22, "send", (p) => T.drawSendC(p), [500, 260], { noTint: false })); }
  if (id === 25 && f >= 1700) { const t = q(((f - 1700) * 0.06) % 1, 0.1); A.push(fx("ding", [ROOF_SEAT[0] + 0.12, 1.32, ROOF_SEAT[2] + 0.08], 0.3, "ding|" + t, (p) => T.drawDingC(p, t), [300, 300], { noTint: false })); }
  // outro: the Curious Manche pops in and waves (26)
  if (false) { A.push({ id: "manche", pos: [ROOF_SEAT[0] + 0.85, 0, ROOF_SEAT[2] - 0.1], h: 2.1 * pop(f, 1740, 10), key: "manche", draw: (p) => T.drawManche(p, {}), res: 1.1, design: [600, 1000], blobR: 0.3, shadow: true, groundY: 0, protect: false }); A.push(proxy("pxM", [ROOF_SEAT[0] + 0.85, 1.4, ROOF_SEAT[2] - 0.04], 0.5, 0.55));
    A.push(fx("mq", [ROOF_SEAT[0] + 0.85, 2.15, ROOF_SEAT[2] - 0.05], 0.35 * pop(f, 1748, 8), "q", (p) => T.drawHookQM(p, 1), [300, 300], { rotZ: 0.12 * Math.sin(f * 0.2) })); }
};
let SP = { f: -1, v: 0 };
const spinPhase = (f, id) => { // integrate the turbo spin rate so it speeds up and winds down smoothly (pure: recomputed from the shot start)
  const rate = (g) => (g < 553 ? 0.03 : g < 1068 ? 0.14 : 0.12 * (1 - smooth(lin(g, 1072, 1120))) + 0.005); let v = 0; const a = id === 16 ? 1068 : 472; for (let g = a; g < f; g++) v += rate(g); return v % 1; };

export const actorsAt = (f) => { F = f; const s = shotAt(f), id = s.id, A = [], cam = camAt(f); friends(f, id, A); fxs(f, id, A, cam); return A; };
