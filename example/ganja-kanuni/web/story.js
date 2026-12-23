// गाँजा कानुनी (ganja-kanuni): cameras, light and acting. Plan: work/PLAN.md. Pure functions of the frame.
import { clamp, lin, smooth, easeOut, back, q, camFromKeys, drift, kick, blinkAt } from "./motion.js";
import { CH, LN, FM, CL, CA, TH, GD, AR, SCALE, SHOP, LICS, RSIGN, TREAS, SCROLL, RULE, DESK } from "./world.js";
import * as T from "./toon.js";
export const TOTAL = 1429;
const frac = (x) => x - Math.floor(x), rr = (i, s = 1) => frac(Math.sin(i * 57.3 + s * 21.9) * 43758.5453);
const add3 = (a, b) => a.map((v, i) => v + b[i]), sub3 = (a, b) => a.map((v, i) => v - b[i]), sc3 = (a, k) => a.map((v) => v * k), dist = (a, b) => Math.hypot(...sub3(a, b)), norm = (a) => sc3(a, 1 / Math.hypot(...a));
const CUTS = [0, 44, 86, 146, 196, 238, 298, 314, 368, 435, 468, 492, 541, 588, 645, 700, 724, 760, 781, 806, 870, 904, 936, 992, 1026, 1080, 1126, 1178, 1238, 1270, 1336, 1385, 1429];
export const SHOTS = CUTS.slice(0, -1).map((f0, i) => ({ id: i + 1, f0, f1: CUTS[i + 1] }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.f0 && f < s.f1) ?? SHOTS[SHOTS.length - 1];

// ---------------- light ----------------
const B = { ink: 0, aces: 1, ao: 1.0, aoR: 0.5 };
export const LIGHTS = {
  day: { ...B, top: "#5f9ee0", hor: "#d6e6f0", bot: "#6a7a80", envGround: "#8a7660", fog: "#cfdde6", fogNear: 40, fogFar: 420, sun: "#fff0d2", sunI: 2.5, az: 215, el: 44, sunSky: "#fff2d8", hemiSky: "#cfe2ff", hemiGround: "#9a8068", hemiI: 0.95, envI: 0.9, envWarm: "#ffe2b8", card: "#fffaf2", sat: 1.08, vig: 0.28, expo: 1.05 },
  retro: { ...B, top: "#a8b0a8", hor: "#f2dfb8", bot: "#8a6a4a", envGround: "#8a6040", fog: "#efcf9a", fogNear: 24, fogFar: 230, sun: "#ffd6a0", sunI: 2.6, az: 222, el: 30, sunSky: "#ffe0a8", hemiSky: "#f2e6d0", hemiGround: "#7a5c48", hemiI: 0.95, envI: 0.8, envWarm: "#ffd0a0", card: "#fff0d6", sat: 0.86, vig: 0.42, expo: 1.06 },
  farm: { ...B, top: "#5a9ede", hor: "#f2e6c8", bot: "#6a7a50", envGround: "#7a7a48", fog: "#e2e2cc", fogNear: 50, fogFar: 520, sun: "#ffe6b4", sunI: 2.6, az: 220, el: 38, sunSky: "#fff0c8", hemiSky: "#d8e6f6", hemiGround: "#8a8a50", hemiI: 0.95, envI: 0.88, envWarm: "#ffe0a8", card: "#fffaee", sat: 1.06, vig: 0.28, expo: 1.05 },
  snow: { ...B, top: "#4f8ed0", hor: "#dcebf6", bot: "#a8bcd0", envGround: "#b8c8dc", fog: "#d4e2ee", fogNear: 26, fogFar: 260, sun: "#fff0dc", sunI: 2.1, az: 218, el: 30, sunSky: "#fff4e0", hemiSky: "#cfe2fa", hemiGround: "#a8b8d0", hemiI: 0.8, envI: 0.75, envWarm: "#ffd8a0", card: "#f8faff", sat: 1.08, vig: 0.3, expo: 0.98 },
  tropic: { ...B, top: "#3f8ad8", hor: "#ffe0b8", bot: "#7a6a50", envGround: "#8a6a48", fog: "#f4dcb8", fogNear: 34, fogFar: 330, sun: "#ffdca0", sunI: 2.8, az: 216, el: 40, sunSky: "#ffeac0", hemiSky: "#e2e8f6", hemiGround: "#9a7850", hemiI: 0.95, envI: 0.9, envWarm: "#ffd090", card: "#fff8ea", sat: 1.1, vig: 0.28, expo: 1.05 },
  morning: { ...B, top: "#5a96d8", hor: "#ffe4c0", bot: "#6a7a58", envGround: "#6a7a48", fog: "#f0dfc8", fogNear: 40, fogFar: 330, sun: "#ffdca8", sunI: 2.8, az: 232, el: 26, sunSky: "#ffe6b8", hemiSky: "#cfe0f6", hemiGround: "#7a8450", hemiI: 0.9, envI: 0.85, envWarm: "#ffd8a0", card: "#fff6e8", sat: 1.08, vig: 0.28, expo: 1.06 },
  low: { ...B, top: "#141a30", hor: "#26304c", bot: "#14121a", envGround: "#1a1518", fog: "#1a2034", fogNear: 14, fogFar: 60, sun: "#6a7cb8", sunI: 0.35, az: 180, el: 40, sunSky: "#3a4a80", hemiSky: "#5a6cb0", hemiGround: "#3a2a24", hemiI: 0.55, envI: 0.35, envWarm: "#ffc880", card: "#f0dcc4", sat: 1.02, vig: 0.52, expo: 1.08 } };
const place = (id) => (id <= 2 || (id >= 20 && id <= 24) ? "day" : id <= 8 ? "retro" : id <= 11 ? "farm" : id <= 13 ? "snow" : id <= 16 ? "farm" : id <= 19 ? "tropic" : id <= 29 ? "morning" : "low");
export const lightAt = (f) => LIGHTS[place(shotAt(f).id)];

// ---------------- camera ----------------
const K = (f, c, ease) => ({ f, ...c, ...(ease ? { ease } : {}) });
const C = (pos, look, fov = 44, roll = 0) => ({ pos, look, fov, roll });
const yaw = (c, deg) => { const d = sub3(c.look, c.pos), a = deg * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a); return { ...c, look: add3(c.pos, [d[0] * cs + d[2] * sn, d[1], -d[0] * sn + d[2] * cs]) }; };
const basis = (c) => { const fw = norm(sub3(c.look, c.pos)), r = norm([-fw[2], 0, fw[0]]), up = [r[1] * fw[2] - r[2] * fw[1], r[2] * fw[0] - r[0] * fw[2], r[0] * fw[1] - r[1] * fw[0]]; return { fw, r, up }; };
const HC = 1.44, MH = 2.6;
const MIDL = LICS[1][0] - 0.38;
// whipIn: arrive from a yaw; whipOut: leave with one
const IN = (f0, f1, a, b, deg = 26, n = 9) => [K(f0, yaw(a, deg)), K(f0 + n, a, "out"), K(f1, b, "lin")];
const OUT = (f0, f1, a, b, deg = -24, n = 7) => [K(f0, a), K(f1 - n, b, "lin"), K(f1, yaw(b, deg), "in")];
const c1 = C([0.1, 1.55, -2.9], [0, 1.5, 4]), c1b = C([0.05, 1.5, -2.2], [0, 1.45, 4]), cS = C([0.1, 1.25, -0.5], [0, 1.0, 2.9]), cS2 = C([0.05, 1.22, -0.2], [0, 0.98, 2.9]);
const c4 = C([LN - 0.1, 1.55, -0.4], [LN + 0.05, 1.72, 6]), c4b = C([LN - 0.05, 1.55, -0.1], [LN - 0.02, 1.72, 6]);
const c9 = C([FM + 0.1, 1.5, -0.5], [FM + 0.1, 1.45, 4.2]), c9b = C([FM + 0.15, 1.5, 0.05], [FM + 0.2, 1.48, 4.2]);
const c14 = C([CL - 0.1, 1.5, -0.5], [CL - 0.1, 1.45, 4.2]), c14b = C([CL - 0.15, 1.5, 0.05], [CL - 0.2, 1.48, 4.2]);
const c11 = C([FM, 1.55, -1.1], [FM, 1.4, 4.2]), c16 = C([CL, 1.55, -1.1], [CL, 1.4, 4.2]);
const runX = (f) => GD + 24 + 0.2 * (Math.min(f, 1157) - 1126) + (f > 1157 ? -1.0 * easeOut(lin(f, 1157, 1165)) : 0);
const KEYS = {
  1: [K(0, c1), K(44, c1b, "smooth")],
  2: [K(44, c1b), K(58, cS, "smooth"), K(77, cS2, "lin"), K(86, yaw(cS2, -28), "in")],
  3: [K(86, yaw(C([LN + 2.4, 3.3, -8.2], [LN - 0.6, 2.4, 6]), 26)), K(96, C([LN + 2.4, 3.2, -8.0], [LN - 0.6, 2.35, 6]), "out"), K(146, C([LN + 0.6, 1.9, -3.4], [LN - 0.1, 1.85, 6]), "smooth")],
  4: [K(146, C([LN + 0.6, 1.9, -3.4], [LN - 0.1, 1.85, 6])), K(162, c4, "smooth"), K(196, c4b, "lin")],
  5: [K(196, c4b), K(207, C([LICS[0][0] + 0.04, 1.7, 4.62], [LICS[0][0], 1.71, 5.86]), "smooth"), K(238, C([LICS[0][0], 1.71, 4.72], [LICS[0][0], 1.72, 5.86]), "lin")],
  6: [K(238, C([LICS[0][0], 1.71, 4.72], [LICS[0][0], 1.72, 5.86])), K(268, C([MIDL + 0.2, 1.6, 0.1], [MIDL, 1.55, 5.86]), "smooth"), K(298, C([MIDL + 0.1, 1.6, 0.4], [MIDL, 1.55, 5.86]), "lin")],
  7: [K(298, C([MIDL + 0.1, 1.6, 0.6], [MIDL, 1.58, 5.86])), K(314, C([MIDL + 0.05, 1.6, 0.9], [MIDL, 1.58, 5.86]), "lin")],
  8: [K(314, C([LN - 0.45, 1.75, 1.7], [LN - 0.5, 1.75, 6])), K(328, C([LN - 0.6, 0.95, 2.1], [LN - 0.66, 0.85, 6]), "smooth"), K(368, C([LN - 0.64, 0.88, 2.6], [LN - 0.68, 0.8, 6]), "lin")],
  9: [K(368, yaw(c9, 13)), K(377, c9, "out"), K(400, C([FM + 0.1, 1.5, -0.35], [FM + 0.12, 1.46, 4.2]), "lin"), K(407, C([FM + 0.15, 1.56, 0.95], [FM + 0.15, 1.52, 4.2]), "smooth"), K(414, C([FM + 0.15, 1.56, 1.05], [FM + 0.15, 1.52, 4.2]), "lin"), K(422, C([FM + 0.15, 1.6, -0.9], [FM + 0.15, 1.6, 4.2]), "smooth"), K(435, C([FM + 0.15, 1.6, -0.7], [FM + 0.15, 1.6, 4.2]), "lin")],
  10: [K(435, C([FM - 8.9, 1.5, 0.3], [FM - 9, 1.4, 4.6])), K(468, C([FM - 8.95, 1.5, 0.75], [FM - 9, 1.4, 4.6]), "lin")],
  11: OUT(468, 492, c11, C([FM, 1.55, -0.9], [FM, 1.4, 4.2])),
  12: IN(492, 541, C([CA + 1.1, 2.0, -4.2], [CA + 0.45, 1.85, 5]), C([CA + 0.7, 1.8, -3.2], [CA + 0.4, 1.8, 5]), 13),
  13: [K(541, C([CA + 0.7, 1.8, -3.2], [CA + 0.4, 1.8, 5])), K(556, C([CA + 0.12, 1.4, -0.15], [CA, 1.3, 5]), "smooth"), K(588, C([CA + 0.02, 1.38, 0.35], [CA, 1.27, 5]), "lin")],
  14: [K(588, yaw(c14, -13)), K(597, c14, "out"), K(614, C([CL - 0.1, 1.5, -0.35], [CL - 0.12, 1.46, 4.2]), "lin"), K(621, C([CL - 0.15, 1.56, 0.95], [CL - 0.15, 1.52, 4.2]), "smooth"), K(628, C([CL - 0.15, 1.56, 1.05], [CL - 0.15, 1.52, 4.2]), "lin"), K(636, C([CL - 0.15, 1.6, -0.9], [CL - 0.15, 1.6, 4.2]), "smooth"), K(645, C([CL - 0.15, 1.6, -0.75], [CL - 0.15, 1.6, 4.2]), "lin")],
  15: [K(645, C([CL + 2.4, 1.5, 0.2], [CL + 2.35, 1.5, 4.7])), K(700, C([CL + 2.45, 1.5, 0.7], [CL + 2.4, 1.5, 4.7]), "lin")],
  16: OUT(700, 724, c16, C([CL, 1.55, -0.9], [CL, 1.4, 4.2]), 24),
  17: IN(724, 760, C([TH - 0.5, 1.7, -1.6], [TH, 1.8, 6]), C([TH - 0.3, 1.65, -1.0], [TH, 1.75, 6]), -13),
  18: [K(760, C([TH - 0.3, 1.65, -1.0], [TH, 1.75, 6])), K(767, C([TH - 1.85, 1.6, 3.7], [TH - 1.95, 1.6, 6]), "smooth"), K(781, C([TH - 1.88, 1.6, 3.85], [TH - 1.95, 1.6, 6]), "lin")],
  19: [K(781, C([TH + 0.3, 1.6, -0.8], [TH, 1.72, 6])), K(806, C([TH + 0.25, 1.62, -0.35], [TH + 0.12, 1.78, 6]), "lin")],
  20: [K(806, C([-0.45, 1.6, -3.0], [0, 1.3, 3.6])), K(836, C([-0.2, 1.55, -2.6], [0, 1.28, 3.6]), "lin"), K(846, C([0.4, 1.3, -1.2], [0.05, 1.05, 3.2]), "smooth"), K(870, C([0.3, 1.3, -1.0], [0.05, 1.05, 3.2]), "lin")],
  21: [K(870, C([-0.35, 1.2, -0.7], [-0.05, 0.98, 3.0])), K(904, C([-0.1, 1.18, -0.35], [0, 0.98, 3.0]), "lin")],
  22: [K(904, C([0.05, 1.75, -0.75], [0, 0.98, 3.0])), K(936, C([0.02, 1.75, -0.5], [0, 0.98, 3.0]), "lin")],
  23: [K(936, C([0.02, 1.75, -0.5], [0, 0.98, 3.0])), K(966, C([-0.4, 4.0, -5.4], [-0.95, 1.95, 7.2]), "smooth"), K(992, C([-0.45, 4.1, -5.7], [-1.0, 2.0, 7.2]), "lin")],
  24: [K(992, C([0.25, 1.5, -0.1], [-0.05, 1.68, 4.8])), K(1026, C([0.28, 1.5, 0.3], [0.0, 1.66, 4.8]), "lin")],
  25: [K(1026, yaw(C([GD + 2.4, 1.5, -5], [GD + 1.2, 5.0, 30]), 24)), K(1036, C([GD + 2.4, 1.7, -5], [GD + 1.2, 5.0, 30]), "out"), K(1080, C([GD + 1.2, 6.2, -7.5], [GD + 0.4, 6.0, 30]), "smooth")],
  26: [K(1080, C([GD + 1.2, 6.2, -7.5], [GD + 0.4, 6.0, 30])), K(1096, C([GD + 0.8, 1.9, -1.0], [GD + 0.6, 2.05, 7.5]), "smooth"), K(1126, C([GD + 0.75, 1.9, -0.5], [GD + 0.58, 2.05, 7.5]), "lin")],
  28: [K(1178, C([RULE[0] + 0.06, 2.08, 1.95], [RULE[0], 2.1, 5.2])), K(1192, C([RULE[0] + 0.05, 2.06, 2.1], [RULE[0], 2.08, 5.2]), "lin"), K(1200, C([RULE[0] + 0.04, 1.8, 2.1], [RULE[0], 1.8, 5.2]), "smooth"), K(1214, C([RULE[0] + 0.04, 1.8, 2.15], [RULE[0], 1.8, 5.2]), "lin"), K(1224, C([RULE[0] + 0.03, 1.74, 1.55], [RULE[0], 1.76, 5.2]), "smooth"), K(1238, C([RULE[0] + 0.03, 1.74, 1.85], [RULE[0], 1.76, 5.2]), "lin")],
  29: [K(1238, C([RULE[0] + 0.03, 1.74, 1.85], [RULE[0], 1.76, 5.2])), K(1252, C([RULE[0], 1.6, -3.1], [RULE[0], 1.6, 5.2]), "smooth"), K(1270, C([RULE[0], 1.6, -2.9], [RULE[0], 1.6, 5.2]), "lin")],
  30: [K(1270, C([AR + 1.0, 1.75, -2.0], [AR, 1.5, 4.1])), K(1336, C([AR + 0.35, 1.55, -0.5], [AR, 1.4, 4.1]), "smooth")],
  31: [K(1336, C([AR + 0.35, 1.55, -0.5], [AR, 1.4, 4.1])), K(1347, C([AR + 1.0, 1.5, 0.95], [AR + 0.05, 1.36, 4.1]), "smooth"), K(1360, C([AR + 0.85, 1.5, 1.05], [AR + 0.05, 1.36, 4.1]), "lin"), K(1366, C([AR + 0.1, 1.56, 1.65], [AR, 1.5, 4.1]), "smooth"), K(1385, C([AR + 0.06, 1.56, 1.8], [AR, 1.5, 4.1]), "lin")],
  32: [K(1385, C([AR + 0.06, 1.56, 1.8], [AR, 1.5, 4.1])), K(1396, C([AR + 0.05, 1.47, 0.6], [AR, 1.38, 4.1]), "smooth"), K(1429, C([AR + 0.02, 1.46, 0.95], [AR, 1.4, 4.1]), "lin")] };
const KICKS = [[298, 0.012, 5], [303, 0.012, 5], [308, 0.016, 6], [326, 0.012, 6], [362, 0.014, 6], [789, 0.016, 8], [906, 0.018, 9], [1157, 0.012, 7], [1185, 0.006, 5], [1201, 0.006, 5], [1241, 0.01, 6], [1403, 0.012, 6]];
export const camAt = (f) => { const id = shotAt(f).id; let c;
  if (id === 27) { const x = GD + 24 + 0.2 * (Math.min(f, 1157) - 1126) - 1.0 * smooth(lin(f, 1155, 1168)) - 0.3 * smooth(lin(f, 1144, 1158)); c = C([x - 0.35, 1.5, -1.7], [x - 0.2, 1.45, 4.4], 44, f > 1157 && f < 1166 ? 1.5 * Math.sin((f - 1157) * 0.7) : 0); } else c = camFromKeys(KEYS[id], f);
  let look = c.look.slice(); for (const [a, amp, n] of KICKS) { const k = kick(f, a, amp, n); look = [look[0] + k[0], look[1] + k[1], look[2]]; }
  return { pos: add3(c.pos, drift(f, id === 5 || id === 18 || id === 28 ? 0.0025 : 0.006, 2)), look, fov: c.fov ?? 44, roll: c.roll ?? 0 }; };
export const dofAt = (f) => { const id = shotAt(f).id, c = camAt(f), D = (z, k) => ({ focus: Math.max(0.6, z - c.pos[2]), cInf: k });
  if (id === 1) return D(4, 0.9); if (id === 2) return D(f < 50 ? 4 : 2.9, 0.9); if (id === 3 || id === 25) return D(6, 0.15); if (id >= 4 && id <= 8) return D(5.9, 0.7);
  if (id === 12 || id === 13) return D(4.4, 0.6); if (id >= 17 && id <= 19) return D(5.8, 0.6); if (id >= 20 && id <= 22) return D(3.1, 0.7); if (id === 23) return D(7, 0.2); if (id === 24) return D(4.8, 0.7);
  if (id === 26) return D(7.3, 0.7); if (id === 28 || id === 29) return D(5.1, 0.8); if (id >= 30) return D(4.0, 1.0); return D(4.4, 0.85); };
export const flashAt = (f) => { const fl = (a, n, k, col) => (f >= a && f < a + n ? { k: k * (1 - smooth(lin(f, a, a + n))), col } : null); return fl(86, 9, 0.55, "#ffe6b0") ?? fl(368, 6, 0.35, "#ffffff") ?? fl(806, 6, 0.3, "#ffffff") ?? fl(1026, 7, 0.4, "#fff2d8") ?? { k: 0 }; };

// ---------------- world state ----------------
const signX = (f) => (f >= 992 && f < 1026 ? -0.88 : RSIGN[0]);
const wob = (f) => 0.07 * Math.sin(f * 0.23);
const tiltAt = (f) => { if (f < 86) return f < 58 ? wob(f) : wob(f) + (f < 72 ? -0.2 * smooth(lin(f, 59, 65)) * (1 - smooth(lin(f, 67, 72))) : 0.22 * smooth(lin(f, 71, 77)));
  const up = smooth(lin(f, 838, 846)) * (1 - smooth(lin(f, 853, 866))), dn = smooth(lin(f, 868, 876)) * (1 - smooth(lin(f, 888, 900))); return -0.3 * up + 0.3 * dn + (f < 898 ? 0.018 * Math.sin(f * 0.2) : f >= 906 && f < 930 ? 0.07 * Math.sin((f - 906) * 0.8) * (1 - lin(f, 906, 930)) : 0); };
const shutAt = (f) => (f < 314 ? 0.03 : f < 326 ? 0.03 + 0.5 * easeOut(lin(f, 314, 326)) : f < 357 ? 0.53 + 0.012 * Math.sin(f * 0.5) : 0.53 + 0.47 * smooth(lin(f, 357, 362)));
const tshutAt = (f) => (f < 738 ? 1 : f < 781 ? 1 - 0.97 * easeOut(lin(f, 738, 748)) : 0.03 + 0.72 * smooth(lin(f, 783, 789)));
const bookY = (f) => (f < 896 || f >= 1026 ? 9 : f < 906 ? 3.2 - (3.2 - SCALE.top) * lin(f, 896, 906) ** 2 : SCALE.top + 0.06 * Math.abs(Math.sin((f - 906) * 0.6)) * (1 - lin(f, 906, 915)));
export const worldAt = (f) => { const id = shotAt(f).id, w = { lamps: [], signX: signX(f), tilt: tiltAt(f), bookY: bookY(f), shut: shutAt(f), tshut: tshutAt(f), gold: smooth(lin(f, 500, 585)) };
  if (id >= 4 && id <= 8) w.lamps.push({ pos: [LN, 1.9, SHOP.z + 0.9], col: "#ffb860", i: 5, d: 5 });
  if (id === 17 || id === 18 || id === 19) w.lamps.push({ pos: [TH, 1.9, 6.9], col: "#ffd890", i: 5, d: 5 });
  if (id >= 30) w.lamps.push({ pos: [AR + 0.8, 1.22, 3.0], col: "#ffc070", i: 9 * (0.97 + 0.03 * Math.sin(f * 0.6)), d: 9 }, { pos: [AR - 3.4, 3.2, 5.0], col: "#6a86d8", i: 9, d: 11 }, { pos: [AR - 0.3, 1.0, 0.9], col: "#ffb070", i: 7, d: 6 });
  return w; };
export const shadowCenter = (f) => { const c = camAt(f), b = basis(c), p = add3(c.pos, sc3(norm([b.fw[0], 0, b.fw[2]]), 6)); return [p[0], 0, p[2]]; };
export const shadowSize = (f) => { const id = shotAt(f).id; return id === 25 ? 60 : id === 3 || id === 12 || id === 23 || id === 26 ? 18 : id === 2 || id === 5 ? 4 : 9; };

// ---------------- cards ----------------
const keyOf = (o) => JSON.stringify(o, (k, v) => (typeof v === "number" ? Math.round(v * 1000) / 1000 : v));
const sw = (f, a, n = 8) => q(smooth(lin(f, a, a + n)), 0.1), swO = (f, a, b, n = 7) => q(smooth(lin(f, a, a + n)) * (1 - smooth(lin(f, b - n, b))), 0.1);
const talk = (f, a, b, p = 4) => f >= a && f < b && Math.floor((f - a) / p) % 2 === 0;
const pulse = (f, a, n = 10) => (f < a || f >= a + n ? 0 : Math.sin(Math.PI * Math.pow((f - a) / n, 0.6)));
const pop = (f, a, n = 7) => (f < a ? 0 : q(back(lin(f, a, a + n), 1.8), 0.05)), hit = (f, a) => (f < a - 3 ? 0 : q(lin(f, a - 3, a), 0.1));
const idle = (f, s, a = 1.6) => q(a * Math.sin(f * 0.13 + s), 0.4);
const resFor = (f, p, b = 1.35) => q(clamp(b * 4.4 / Math.max(1, dist(camAt(f).pos, p)), 0.5, 2.6), 0.2);
const O = T.OUT_GJ;
const who = (A, f, id, pos, o, st, x = {}) => { st.squash = q(st.squash ?? 0, 0.05); A.push({ id, pos, h: MH, key: id + "|" + keyOf(st), draw: (p) => T.drawGj(p, o, st), res: resFor(f, pos), design: [600, 1000], blobR: 0.36, shadow: true, groundY: pos[1], ...x }); if (x.prot) A.push({ id: "px" + id, pos: [pos[0], pos[1] + HC + 0.02, pos[2]], h: 0.76, key: "proxy", draw: () => {}, res: 0.05, design: [860, 1000], anchor: "center", bill: "screen", noTint: true, protect: true }); };
const wall = (A, id, pos, h, design, key, draw, x = {}) => A.push({ id, pos, h, key, draw, res: x.res ?? 1, design, anchor: "center", bill: "fixed", rotY: Math.PI, ...x });
const fx = (A, id, pos, h, design, key, draw, x = {}) => A.push({ id, pos, h, key, draw, res: 0.9, design, anchor: "center", bill: "screen", noTint: true, ...x });
const TAGS = (A, f) => { const t = tiltAt(f); [["राम्रो", "#2f8a4a", 1], ["नराम्रो", "#c8323a", -1]].forEach(([s, c, d]) => wall(A, "tag" + d, [CH + d * SCALE.arm * Math.cos(t), SCALE.beamY + d * SCALE.arm * Math.sin(t) - 0.14, SCALE.z - 0.24], 0.135, [400, 130], "tag" + d, (p) => T.drawTagGj(p, s, c), { protect: f < 90, res: 1.2 })); };
const plant = (A, f) => { const hop = f < 906 ? 0 : easeOut(lin(f, 906, 912)), up = f >= 906 && f < 920 ? 0.42 * Math.sin(Math.PI * lin(f, 906, 920)) : 0, y0 = SCALE.beamY + 0.08; const st = { sway: q(Math.sin(f * 0.2) * (f < 90 ? 0.8 : 0.35) - 1.5 * tiltAt(f), 0.2), expr: f < 850 ? "worry" : f < 906 ? "worry" : f < 924 ? "flat" : "happy", sweat: f < 86 ? q(frac(f / 26), 0.125) + 0.05 : 0, look: f < 86 ? (Math.floor(f / 11) % 2 ? 1 : -1) : f < 866 ? -1 : 1 };
  const p = [CH, y0 + (0.8 - y0) * hop + up, SCALE.z - 0.02 - 0.28 * hop]; A.push({ id: "plant", pos: p, h: 0.44, key: "pl|" + keyOf(st), draw: (c) => T.drawPlantGj(c, st), res: 1.3, design: [400, 560], shadow: true, protect: f < 90 }); };
const pots = (A, id, list) => list.forEach(([x, y, z, h, e], i) => A.push({ id: id + i, pos: [x, y, z], h, key: "pot|" + (e ?? "happy"), draw: (c) => T.drawPlantGj(c, { expr: e ?? "happy" }), res: 0.9, design: [400, 560], shadow: true }));

const chowk = (A, f, id) => { plant(A, f); TAGS(A, f); const tug = id <= 2;
  if (tug) { const s = Math.sin(f * 0.3), x = 0.07 * s; who(A, f, "farmer", [0.98 + x * 0.6 + 0.03, 0, 3.9], O.farmer, { expr: "strainGj", L: ["pullRGj", "pullRGj", 1], R: ["pullRGj", "pullRGj", 1], tilt: q(-9 - 4 * s, 0.5), headTilt: q(-3 * s, 0.5) }, { prot: 1 }); who(A, f, "doctor", [-0.98 + x * 0.6 - 0.03, 0, 3.9], O.doctor, { expr: "strainGj", L: ["pullLGj", "pullLGj", 1], R: ["pullLGj", "pullLGj", 1], tilt: q(9 - 4 * s, 0.5), headTilt: q(-3 * s, 0.5) }, { prot: 1 });
    who(A, f, "narr", [x, 0, 4.05], O.narr, { expr: f < 17 ? "panicGj" : f < 44 ? (talk(f, 17, 44) ? "gaspGj" : "panicGj") : "panicGj", L: ["tugGj", "tugGj", 1], R: ["tugGj", "tugGj", 1], wv: q(s, 0.25), tilt: q(5 * s, 0.5), headTilt: q(-7 * s, 0.5), sweat: q(0.4 + 0.6 * frac(f / 20), 0.2) }, { prot: 1 }); }
  if (id >= 20 && id <= 23) { const t = tiltAt(f), land = pulse(f, 906, 12); const F = f < 836 ? "confGj" : f < 853 ? "joyGj" : f < 906 ? (f < 872 ? "sadGj" : "warnGj") : "gaspGj", D = f < 868 ? "warnGj" : f < 888 ? "warnTalkGj" : f < 906 ? "sadGj" : "gaspGj";
    who(A, f, "farmer", [1.12, 0, 3.75], O.farmer, { expr: f >= 924 ? "flatDf" : F, look: -1.1, L: ["hang", "hang", 0], R: ["chestGj", "showGj", swO(f, 832, 860)], headTilt: q(6 - 10 * (t < 0 ? -t : 0) + (f < 906 ? idle(f, 1) : 0), 0.5), squash: -0.5 * land, blink: blinkAt(f, 11) });
    who(A, f, "doctor", [-1.12, 0, 3.75], O.doctor, { expr: f >= 924 ? "flatDf" : D, look: 1.1, clip: 1, L: ["chestGj", "chestGj", 1], R: ["hang", "upGj", swO(f, 868, 896)], headTilt: q(-6 + (f < 906 ? idle(f, 3) : 0), 0.5), squash: -0.5 * land, blink: blinkAt(f, 19) });
    who(A, f, "narr", [0, 0, 4.3], O.narr, { expr: f < 904 ? (talk(f, 806, 899, 5) ? "askBt" : "sideBt") : f < 926 ? "deadBt" : "sarcBt", look: f < 852 ? -1 : f < 895 ? 1 : 0, L: ["hang", "shrugBt", swO(f, 851, 868)], R: ["hang", "shrugBt", swO(f, 886, 903)], headTilt: q(-9 * t * 2 + idle(f, 5, 1), 0.5), squash: -0.5 * land, blink: blinkAt(f, 5) }); }
  if (id >= 22) wall(A, "bookc", [CH, bookY(f) + 0.33, SCALE.z - 0.405], 0.66, [620, 660], "book", (p) => T.drawBookGj(p), { res: 1.2, protect: true });
  if (false) { const t = q(lin(f, 906, 926), 0.05); fx(A, "dust", [CH, 0.5, SCALE.z - 0.62], 0.85, [800, 400], "du|" + t, (p) => T.drawDustGj(p, t), { noTint: false }); }
  if (id >= 20) wall(A, "rsign", [signX(f), 2.72, RSIGN[2]], 0.85, [900, 440], "rs", (p) => T.drawRuleSignGj(p), { res: 1 });
  // street life: nobody follows the sign from the wide on; before that they stroll past at the back
  const n = id >= 20 ? 15 : 6; for (let i = 0; i < n; i++) { const dir = i % 2 ? 1 : -1, sp = 0.028 + 0.016 * rr(i, 3), z = id >= 20 ? 7.7 + 3.4 * rr(i, 5) : 12.0 + 0.6 * rr(i, 5), x = (((rr(i, 7) * 13 + dir * sp * (f - (id >= 20 ? 940 : 0))) % 13) + 13) % 13 - 6.5, o = T.pedGj(i), run = i % 4 === 1;
    const st = { mode: run ? "march" : "stroll", phase: q(frac(f / (run ? 14 : 22) + rr(i)), 0.0625), expr: ["proudGj", "flatDf", "joyGj", "coolBt"][i % 4], facing: -dir, look: -dir * 0.8, wv: q(frac(f / 14), 0.125), ...(run ? { L: ["runGj", "runGj", 1], R: ["runGj", "runGj", 1] } : {}) }; if (id >= 22) { const g = i % 2 ? 1 : -1; who(A, f, "ped" + i, [2.6 - 4.5 * ((i * 0.618) % 1), 0.04, (g > 0 ? 7.1 + 0.7 * rr(i, 5) : 11.9 - 0.7 * rr(i, 5)) + g * (run ? 0.042 : 0.03) * (f - 904)], o, { ...st, facing: 0, look: i % 3 ? 0.8 : -0.8 }, { res: 0.7 }); } else who(A, f, "ped" + i, [x, 0.04, z], o, st, { res: 0.7 }); }
  if (id >= 23) { const u = lin(f, 940, 1060); A.push({ id: "dog", pos: [-3.35, 0.05, 7.6 + 2.6 * u], h: 0.95, key: "dog|" + q(frac(f / 12), 0.125), draw: (p) => T.drawDogC(p, { wag: frac(f / 12) }), res: 0.9, design: [500, 500], shadow: true, blobR: 0.4 }); }
  if (id === 24) who(A, f, "narr", [0.62, 0, 4.8], O.narr, { expr: f < 1008 ? "deadBt" : "sarcBt", look: f < 1000 ? -1.2 : 0, R: ["hang", "shrugBt", swO(f, 1004, 1024)], L: ["hang", "shrugBt", swO(f, 1004, 1024)], headTilt: q(5 * sw(f, 1002, 7), 0.5), blink: f === 1014 || f === 1015 ? 1 : 0 }, { prot: 1 }); };

const lane = (A, f, id) => { const z = SHOP.z; wall(A, "shop", [LN, 2.98, z - 0.18], 0.52, [1100, 230], "shop", (p) => T.drawShopGj(p), { res: 1 });
  LICS.forEach((p, i) => { const k = hit(f, [298, 303, 308][i]), gl = i === 0 && f > 212 && f < 232 ? q(lin(f, 212, 232), 0.05) : 0; wall(A, "lic" + i, p, 0.68, [600, 760], "lic|" + k + "|" + gl, (c) => T.drawLicGj(c, { k, gl }), { res: id === 5 ? 1.9 : 1, protect: id >= 5 && id <= 7 }); });
  if (f < 314) pots(A, "sp", [[LN + 0.25, 0.81, z + 0.34, 0.62], [LN + 0.92, 0.81, z + 0.34, 0.7], [LN + 1.62, 0, z - 0.75, 0.85], [LN - 1.55, 0, z - 0.55, 0.8]]);
  if (id === 3) [[2.6, 2.2, 1, 5], [-2.2, 3.4, -1, 1], [3.9, 4.2, -1, 3], [-3.4, 1.9, 1, 4], [-1.5, 3.0, -1, 2], [4.4, 3.4, -1, 6], [-4.3, 4.3, 1, 7], [2.0, 4.7, 1, 8]].forEach(([x, zz, d, v], i) => who(A, f, "old" + i, [LN + x + d * 0.022 * (f - 86), 0, zz], T.pedGj(v, 1), { mode: "stroll", phase: q(frac(f / 24 + i * 0.3), 0.0625), expr: i % 2 ? "proudGj" : "flatDf", facing: -d, look: -d * 0.8 }));
  if (id === 3 || id === 4 || id === 5) { const w = swO(f, 152, 186); who(A, f, "keeper", [LN - 0.72, 0, z - 0.55], O.keeper, { expr: talk(f, 161, 184, 5) ? "joyGj" : "proudGj", L: ["hipGj", "hipGj", 1], R: ["hipGj", "waveHiBt", w], wv: q(frac(f / 12), 0.125), headTilt: idle(f, 1, 3), squash: 0.25 * Math.sin(f * 0.25) }); }
  if (id <= 5 && f >= 180) { const k = back(lin(f, 180, 189), 1.4); who(A, f, "narr", [LN + 1.9 - 1.3 * k, 0, z - 1.35], O.narr, { expr: "gaspGj", L: ["hang", "hang", 0], R: ["hang", "showGj", sw(f, 184, 6)], headTilt: q(-6 * k, 0.5), look: -1 }); }
  if (id === 6 || id === 7) { const s = f >= 298; who(A, f, "keeper", [LICS[2][0] - 0.66, 0, z - 0.6], O.keeper, { expr: s ? "gaspGj" : f < 262 ? "proudGj" : "nervDf", L: s ? ["gripGj", "gripGj", 1] : ["hipGj", "gripGj", sw(f, 284, 8)], R: s ? ["gripGj", "gripGj", 1] : ["hipGj", "gripGj", sw(f, 284, 8)], sweat: q(lin(f, 266, 280), 0.25), look: s ? -1.1 : 0, headTilt: q(s ? 3 * Math.sin(f) : -4, 0.5), squash: s ? -0.4 * pulse(f, 298 + 5 * Math.floor((f - 298) / 5), 5) : 0 }); }
  if (id === 8) { const up = smooth(lin(f, 322, 330)) * (1 - smooth(lin(f, 356, 361))), y = 0.42 - 1.1 * (1 - up) - HC; if (up > 0.02) who(A, f, "narr", [LN - 0.72, y, z + 0.32], O.narr, { expr: f < 336 ? "askBt" : f < 350 ? "sideBt" : "slyGj", look: f < 336 ? (f < 330 ? -1 : 1) : 0, headTilt: q(f < 336 ? -7 : 7 * sw(f, 340, 8) - 4, 0.5), blink: blinkAt(f, 3) }, { blobR: 0, prot: 1 }); }
  if (false) { const a = 362, t = q(lin(f, a, a + 14), 0.07); fx(A, "dust", [LN - 0.68, 0.14, z - 0.25], 0.7, [800, 400], "du|" + t, (p) => T.drawDustGj(p, t), { noTint: false }); } };

const crops = (A, X, seed) => { for (let i = 0; i < 15; i++) { const x = X - 4.2 + (i % 8) * 1.2 + (i > 7 ? 0.6 : 0), z = i > 7 ? 8.3 : 7.3; A.push({ id: "cr" + seed + i, pos: [x, i > 7 ? 0.1 : -0.25, z], h: 1.9 + 0.3 * rr(i), key: "crop", draw: (p) => T.drawPlantGj(p, { field: 1 }), res: 0.7, design: [400, 560], shadow: true }); } };
const farm = (A, f, id) => { crops(A, FM, "a"); if (id === 10) crops(A, FM - 9.6, "b"); const tk = talk(f, 402, 434);
  if (id === 9 || id === 11) { const n = id === 11; who(A, f, "farmer", [FM + (n ? 0.62 : 0.15), 0, 4.2], O.farmer, { expr: n ? "proudGj" : f < 398 ? "confGj" : tk ? "confTalkGj" : "confGj", L: ["hang", "chestGj", 1], R: ["hang", "showGj", f < 398 ? 0 : n ? 0.4 : sw(f, 398, 7)], headTilt: idle(f, 2, 4), squash: 0.3 * Math.sin(f * 0.3), blink: blinkAt(f, 21) }, { prot: 1 });
    if (!n) for (let i = 0; i < 9; i++) { const a = 417 + i * 2, t = lin(f, a, a + 20); if (t > 0 && t < 1) { const d = (i % 2 ? 1 : -1) * (0.45 + 0.4 * rr(i)); fx(A, "fc" + i, [FM + 0.15 + d * (0.7 + t), 1.25 + 3.4 * t * (1 - t) * 1.1 - 0.5 * t, 4.0 + 0.1 * (i % 3)], 0.24, [200, 200], "co|" + q(frac(t * 2 + i * 0.3), 0.125), (p) => T.drawCoinGj(p, q(frac(t * 2 + i * 0.3), 0.125))); } }
    if (n) who(A, f, "narr", [FM - 0.62, 0, 4.2], O.narr, { expr: "sideBt", look: -1, headTilt: q(4 + 6 * Math.sin((f - 468) * 0.5), 0.5), L: ["chestGj", "chestGj", 0.6] }); }
  if (id === 10) { const d = sw(f, 449, 8); who(A, f, "smug", [FM - 9, 0, 4.6], O.smug, { expr: f < 449 ? "sideBt" : f < 460 ? "maskGj" : "maskSadGj", look: f < 443 ? -1.2 : f < 449 ? 1.2 : 0, R: ["chestGj", "chestGj", 1], L: ["hang", "shrugBt", d], sack: q(1 - 0.95 * smooth(lin(f, 444, 454)), 0.1), headTilt: q(8 * d, 0.5), squash: 0.6 * d });
    if (f >= 451) { const t = lin(f, 451, 468); fx(A, "moth", [FM - 9.35 - 0.5 * t + 0.08 * Math.sin(f * 0.7), 0.95 + 1.35 * t, 4.35], 0.46, [200, 200], "mo|" + q(frac(f / 6), 0.125), (p) => T.drawMothGj(p, q(frac(f / 6), 0.125))); } } };
const canada = (A, f, id) => { const z = 4.35; wall(A, "ca", [CA, 1.45, z], 0.42, [900, 220], "ca", (p) => T.drawPlateGj(p, "क्यानडा"), { res: 1.1 }); const v = f < 533 ? 0.4 * lin(f, 500, 533) : 0.4 + 2.1 * smooth(lin(f, 533, 562)); wall(A, "cnt", [CA, 0.85, z], 0.66, [800, 350], "cn|" + v.toFixed(1), (p) => T.drawCountGj(p, v), { res: 1.2 });
  for (let i = 0; i < 34; i++) { const a = 486 + (i * 53 % 34) * 2.7, t = lin(f, a, a + 22); if (t > 0 && t < 1) { const dx = (rr(i) - 0.5) * 1.3; fx(A, "cc" + i, [CA + dx * (1.5 - 0.6 * t), 5.4 - 3.35 * t * t, TREAS[2] - 0.15 + 0.5 * rr(i, 2)], 0.3, [200, 200], "co|" + q(frac(t * 2 + i * 0.3), 0.125), (p) => T.drawCoinGj(p, q(frac(t * 2 + i * 0.3), 0.125))); } }
  who(A, f, "narr", [CA + (id === 12 ? 1.62 : 1.3), 0, id === 12 ? 3.9 : 4.9], O.narr, { expr: f < 505 ? "askBt" : "gaspGj", look: 0.9, R: ["hang", "gripGj", sw(f, 508, 8)], L: ["hang", "gripGj", sw(f, 508, 8)], headTilt: idle(f, 1, 4), squash: 0.3 * Math.sin(f * 0.5) }); };
const clinic = (A, f, id) => { wall(A, "hs", [CL + 0.6, 2.95, 7.5], 0.44, [1100, 190], "hs", (p) => T.drawHealthGj(p)); const tk = talk(f, 618, 645);
  if (id === 14 || id === 16) { const n = id === 16; who(A, f, "doctor", [CL - (n ? 0.62 : 0.15), 0, 4.2], O.doctor, { expr: n ? "warnGj" : tk ? "warnTalkGj" : "warnGj", clip: 1, L: ["hang", "chestGj", 1], R: ["hang", "upGj", f < 606 ? 0 : n ? 0 : sw(f, 610, 7)], headTilt: idle(f, 2, 4), squash: 0.3 * Math.sin(f * 0.3), blink: blinkAt(f, 23) }, { prot: 1 }); if (n) who(A, f, "narr", [CL + 0.62, 0, 4.2], O.narr, { expr: "sideBt", look: 1, headTilt: q(4 + 6 * Math.sin((f - 700) * 0.5), 0.5), L: ["chestGj", "chestGj", 0.6] }); }
  if (id === 15) { const z = q(smooth(lin(f, 670, 682)), 0.1); who(A, f, "teen", [CL + 2.6, 0, 4.62], O.teen, { mode: "sit", expr: f < 668 ? "proudGj" : "dizzyGj", headTilt: q(f < 668 ? idle(f, 1, 3) : 9 * Math.sin((f - 668) * 0.25), 0.5), L: ["chestGj", "chestGj", 1], R: ["chestGj", "chestGj", 1] }); const k = pop(f, 656, 8); if (k) fx(A, "brain", [CL + 2.02, 2.42, 4.4], 1.05, [520, 480], "br|" + k + "|" + z + "|" + q(frac(f / 24), 0.125), (p) => T.drawBrainGj(p, { k, z, t: q(frac(f / 24), 0.125) }), { res: 1.2 }); } };
const thai = (A, f, id) => { wall(A, "th", [TH, 2.76, 5.9], 0.52, [900, 220], "th", (p) => T.drawPlateGj(p, "थाइल्यान्ड", "#a8324a"), { res: 1.1 }); const closed = f >= 788, fl = f >= 739 ? pop(f, closed ? 788 : 739, 7) : 0; if (fl) wall(A, "op", [TH + (closed ? -0.3 : -0.62), closed ? 1.35 : 2.12, closed ? 5.86 : 5.7], (closed ? 0.74 : 0.44) * Math.max(0.05, fl), [700, 260], "op" + closed, (p) => T.drawThaiGj(p, { k: closed ? 1 : 0 }), { res: 1.2 });
  const n = f < 764 ? 1 : f < 772 ? 2 : 3, a = f < 772 ? 761 : 769, flp = q(lin(f, a, a + 6), 0.17); wall(A, "yr", [TH - 1.95, 1.6, 5.9], 1.06, [500, 600], "yr" + n + "|" + flp, (p) => T.drawYearGj(p, n, flp), { res: 1.2 });
  if (f < 781) [[-1.0, 5.0, 5], [1.45, 4.7, 9]].forEach(([dx, z, v], i) => who(A, f, "tt" + i, [TH + dx, 0, z], T.pedGj(v), { expr: f >= 739 ? "joyGj" : "coolBt", look: i ? -0.8 : 0.8, R: ["hang", "upGj", sw(f, 741 + 3 * i, 7)], headTilt: idle(f, i * 2, 4), squash: 0.35 * Math.sin(f * 0.5 + i) }, { res: 0.8 }));
  const s = f >= 783; who(A, f, "tk", [TH + (s ? 1.3 : 0.6), 0, s ? 5.4 : 5.3], T.pedGj(3), { expr: s ? "gaspGj" : f >= 739 ? "joyGj" : "proudGj", L: ["hang", s ? "gripGj" : "upGj", s ? 1 : sw(f, 738, 7)], R: ["hang", s ? "gripGj" : "upGj", s ? 1 : sw(f, 738, 7)], headTilt: idle(f, 1, 4), squash: s ? -0.6 * pulse(f, 787, 10) : 0.4 * Math.sin(f * 0.5) });
  if (false) { const t = q(lin(f, 789, 803), 0.07); fx(A, "dust", [TH, 0.66, 5.7], 0.9, [800, 400], "du|" + t, (p) => T.drawDustGj(p, t), { noTint: false }); } };
const gandaki = (A, f, id) => { if (id <= 27) [[2.6, 9.6, 26, "#e0483c", 1], [-1.6, 8.2, 22, "#f0b030", -1], [0.9, 11.6, 34, "#3f8ad0", 1]].forEach(([dx, y, z, col, d], i) => { const c = q(Math.sin(f * 0.12 + i), 0.5); A.push({ id: "para" + i, pos: [GD + dx - d * 0.018 * (f - 1050), y - 0.012 * (f - 1050) + 0.15 * Math.sin(f * 0.07 + i), z], h: 2.4, key: "pg" + i + "|" + c, draw: (p) => T.drawParaGj(p, col, c), res: 0.7, design: [400, 400], anchor: "center" }); });
  if (id <= 26 && f < 1104) [[-0.1, 6.9, 5], [0.9, 6.6, 7]].forEach(([dx, z, v], i) => who(A, f, "gp" + i, [GD + dx - 0.036 * (f - 1026), 0.02, z], T.pedGj(v), { mode: "stroll", phase: q(frac(f / 20 + i * 0.4), 0.0625), expr: i ? "joyGj" : "proudGj", look: 0.8, facing: 0 }, { res: 0.7 }));
  if (id === 25) who(A, f, "farmer", [GD + 1.72 + 0.022 * (1080 - f), 0, 6.2], O.farmer, { mode: f < 1078 ? "stroll" : "stand", phase: q(frac(f / 22), 0.0625), expr: "confGj", look: -1, headTilt: idle(f, 1, 4), squash: 0.5 * Math.sin(f * 0.55) });
  if (id <= 26) { const k = q(smooth(lin(f, 1088, 1104)), 0.04); wall(A, "scr", [SCROLL[0], 2.28, SCROLL[2]], 2.44, [900, 940], "sc|" + k, (p) => T.drawScrollGj(p, k), { res: 1.1, shadow: true });
    if (id === 26) { const u = sw(f, 1100, 8); who(A, f, "farmer", [GD + 1.72, 0, 6.2], O.farmer, { expr: f > 1100 ? "joyGj" : "confGj", L: ["hang", "upGj", u], R: ["hang", "upGj", u], look: -1, squash: 0.5 * Math.sin(f * 0.55), headTilt: idle(f, 1, 4) }); } }
  if (id === 27) { const x = runX(f), y = f >= 1157; who(A, f, "runner", [x, 0.04 + (y ? 0.22 * Math.sin(Math.PI * lin(f, 1157, 1165)) : 0), 4.4], O.runner, { expr: y ? "gaspGj" : "joyGj", mode: y && f > 1166 ? "stand" : "march", phase: q(frac(f / 9), 0.0625), facing: 0, tilt: q(-10 + 24 * smooth(lin(f, 1153, 1160)) * (1 - 0.35 * lin(f, 1162, 1174)), 1), L: ["caseGj", "caseGj", 1], R: ["upGj", "upGj", 1], case: 1, ticket: 1, up: y ? 1 : 0, headTilt: q(y ? -8 : 3 * Math.sin(f * 0.7), 0.5) });
    if (f >= 1148) { const k = easeOut(lin(f, 1148, 1156)); who(A, f, "narr", [x - 1.02 - 1.6 * (1 - k), 0.04, 4.6], O.narr, { expr: f < 1160 ? "strainGj" : "deadBt", L: ["pullLGj", "pullLGj", 1], R: ["pullLGj", "pullLGj", 1], tilt: q(10 - 6 * lin(f, 1162, 1172), 1) }); } }
  if (id >= 28) { const k = [hit(f, 1185), hit(f, 1201), hit(f, 1241)]; wall(A, "use", [RULE[0], 1.78, RULE[2]], 1.72, [900, 1000], "us|" + k.join(), (p) => T.drawUseGj(p, k), { res: 1.3, shadow: true });
    if (id === 29 || f > 1230) { const w = sw(f, 1246, 9); who(A, f, "runner", [RULE[0] + 1.18, 0.04, 4.4], O.runner, { expr: "sadGj", up: 1, case: 1, L: ["caseGj", "caseGj", 1], R: ["hang", "hang", 0], headTilt: q(12 * w, 0.5), squash: 0.8 * w }); who(A, f, "narr", [RULE[0] - 1.18, 0.04, 4.4], O.narr, { expr: "sarcBt", look: -1, L: ["hang", "showGj", 1], headTilt: idle(f, 1, 3) }); } } };
const archive = (A, f) => { const op = q(f < 1286 ? 0 : f < 1399 ? smooth(lin(f, 1286, 1297)) : 1 - lin(f, 1399, 1403), 0.1), g = f >= 1362 && f < 1399; const e = f < 1286 ? "askBt" : f < 1336 ? (talk(f, 1295, 1330, 6) ? "askBt" : "sideBt") : f < 1362 ? "sideBt" : g ? "gaspGj" : f < 1403 ? "gaspGj" : "slyGj";
  who(A, f, "narr", [AR, 0, 4.1], O.narr, { expr: e, L: ["fileGj", "fileGj", 1], R: ["fileGj", "fileGj", 1], file: op, look: f < 1403 && f > 1336 && !g ? (Math.floor(f / 7) % 2 ? 0.8 : -0.8) : 0, headTilt: q((f < 1403 ? idle(f, 2, 3) : -6 * sw(f, 1405, 7)) + (g ? -3 : 0), 0.5), squash: -0.45 * pulse(f, 1403, 9) + (g ? -0.2 : 0), blink: f >= 1418 && f < 1421 ? 0.5 : f > 1403 || g ? 0 : blinkAt(f, 9) }, { prot: 1 });
};
export const actorsAt = (f) => { const id = shotAt(f).id, A = []; const L = id <= 2 || (id >= 20 && id <= 24) ? chowk : id <= 8 ? lane : id <= 11 ? farm : id <= 13 ? canada : id <= 16 ? clinic : id <= 19 ? thai : id <= 29 ? gandaki : archive; L(A, f, id); return A; };
