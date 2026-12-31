// Camera, focus and people of "लाइसेन्स आउनुभन्दा अगाडि नै एक्सपायर". Shots, acting and props are in shots.js.
import { FINISH } from "./finish.js"; export const STYLE = FINISH;
import { person, cam, blend, ease, FPS } from "./cast.js";
import { SHOTS, SCENES, TOTAL, KEY, OPEN, shotAt, actorsAt, rideX } from "./shots.js";
import { buildProps } from "./props.js";
export { SCENES, TOTAL, buildProps };
const S = Math.sin, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), L = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); }, ek = (f, a, n) => ease.back(cl((f - a) / n));
/** a camera at pos looking at look, breathing a little so it never stands still */
const V = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll }), live = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.010 * k * S(f * 0.07), c.pos[1] + 0.008 * k * S(f * 0.093 + 1), c.pos[2]], roll: (c.roll || 0) + 0.005 * S(f * 0.05) });
const kick = (f, at, k) => { const d = f - at; return d >= 0 && d < 16 ? k * Math.exp(-d * 0.30) * S(d * 2.0 + 0.6) : 0; };
export const cardsAt = (f, c, look) => actorsAt(f).map(({ id, act, t, at, who, res = 1.5, dir }) => person(id, act, t, { at, look, who, res, ...(dir === undefined ? {} : { dir, c: c.position }), ...(shotAt(f).id === "officer" || (shotAt(f).id === "ask" && id === "officer") ? { contact: 0 } : {}) }));
const HOOK = V([0.02, 0.98, 4.35], [0.06, 1.10, 0.6], 40); // the first frame of opening a
const YEAR = V([0.02, 1.10, 4.55], [0.0, 1.12, -0.2], 40);
export const camAt = (f) => { const s = shotAt(f), k = f - s.from, u = k / (s.to - s.from + 1); let c;
  switch (s.id) {
    case "hook": return live(OPEN.cam(f), f, 0.6);
    case "loop": { const a = V([0.26, 1.02, 3.35], [0.36, 1.00, 0.3], 38), b = V([-0.02, 0.84, 3.75], [0.06, 0.80, 0.7], 38); c = blend(blend(a, b, ease.io(cl((f - 1138) / 14))), HOOK, ease.io(cl((f - 1158) / 38))); break; }
    case "ride": { const x = rideX(f); c = V([x * 0.55 + 0.25, 0.80, 3.3], [x * 0.86 + 0.10, 0.98, -0.9], 40, 0.03); break; }
    case "passed": c = blend(V([0.0, 0.52, 4.5], [0, 1.16, -0.2], 40), V([0.05, 1.02, 2.95], [0.02, 1.04, 0], 40), ek(f, 175, 8)); break;
    case "ask": c = blend(V([-0.12, 1.38, 2.85], [-0.18, 1.18, -1.2], 40), V([-0.16, 1.34, 2.35], [-0.16, 1.22, -1.2], 38), ease.io(cl((f - 206) / 10))); break;
    case "officer": c = blend(V([0.05, 1.56, 0.95], [0.02, 1.42, -1.8], 38), V([0.03, 1.60, 0.42], [0.02, 1.56, -1.8], 36), ek(f, 270, 7)); break;
    case "year1": case "year2": c = { ...YEAR, pos: [YEAR.pos[0], YEAR.pos[1], YEAR.pos[2] - 0.22 * u] }; break;
    case "year3": c = blend(V([-0.10, 0.96, 3.55], [-0.12, 0.90, -0.2], 40), V([-0.16, 0.74, 2.75], [-0.16, 0.66, -0.2], 40, 0.03), ek(f, KEY.mirror - 1, 9)); break;
    case "hair": c = V([0.28, 1.14, 2.10 - 0.10 * u], [0.29, 1.08, 0], 38); break;
    case "still": c = { ...YEAR, pos: [YEAR.pos[0], YEAR.pos[1], YEAR.pos[2] - 0.25 + 0.25 * u] }; break;
    case "stop": c = blend(V([0.10, 0.92, 4.6], [0.02, 0.92, 0], 40), V([-0.05, 1.02, 3.5], [-0.02, 0.98, 0], 40), ek(f, KEY.stop - 2, 9)); break;
    case "letters": c = V([0.1, 1.10, 1.78 + 0.22 * ease.io(cl((f - KEY.letters) / 34))], [0.1, 1.08 + 0.06 * ease.io(cl((f - KEY.letters - 6) / 30)), 0.05], 40); break;
    case "cop": c = blend(V([-0.10, 0.98, 3.05], [-0.06, 1.12, 0], 38), blend(V([0.02, 1.12, 2.86], [0.05, 1.08, 0], 38), V([0.04, 1.14, 2.58], [0.06, 1.10, 0], 38), ek(f, KEY.bill, 8)), ek(f, 649, 8)); break;
    case "arrive": c = blend(V([0.10, 0.46, 3.7], [0.0, 1.32, 0], 44), V([0.0, 0.70, 3.05], [0, 1.24, 0], 42), ease.io(cl((f - 712) / 46))); break;
    case "tremble": c = V([0.0, 1.08, 2.15 - 0.22 * u], [0, 1.03, 0], 38); break;
    case "touch": c = V([0.02, 1.32, 1.80 - 0.12 * u], [0.0, 1.00, 0.1], 38); break;
    case "sus": c = blend(blend(V([0.10, 1.12, 2.25], [0.08, 1.06, 0], 38), V([0.05, 1.12, 1.95], [0.06, 1.08, 0], 38), ek(f, KEY.limp, 8)), V([0.30, 1.10, 2.70], [0.26, 1.08, 0], 40), ease.io(cl((f - 908) / 12))); break;
    case "chase": { const x = -1.7 + 3.1 * k / FPS; c = V([x * 0.72 + 0.45, 0.34, 4.2], [x * 0.92 + 0.42, 1.12, 0.2], 40, -0.02) /* low: his whole body stands against the bright valley, not against the stones */; break; }
    case "compare": c = blend(V([0.0, 1.00, 3.45 - 0.35 * u], [0, 0.98, 0], 40), V([0.05, 1.08, 2.45], [0.05, 1.04, 0], 40), ek(f, 1034, 8)); break;
    case "another": c = blend(V([0, 1.08, 2.70], [0, 1.03, 0], 40), V([0, 1.04, 2.08], [0, 1.00, 0], 40), ek(f, KEY.twist - 1, 7)); c.look = [c.look[0], c.look[1] + kick(f, KEY.twist, 0.03), 0]; break;
  } return live(c, f); };
/** a bright pulse when the card's light washes three years off him */
export const expoAt = (f, base) => base * (1 + 0.8 * Math.max(0, 1 - Math.abs(f - KEY.glow) / 7));
const focus = (f) => { const c = camAt(f), id = shotAt(f).id; if (id === "year3") return Math.hypot(c.pos[0] + 0.52, c.pos[1] - 0.6, c.pos[2] + 0.3); if (id === "ride") return c.pos[2] + 0.9; if (id === "officer") return c.pos[2] + L(1.86, 0.7, ss(250, 262, f) * (1 - ss(268, 274, f))); if (id === "ask") return c.pos[2] + 1.1; if (id === "hook") return Math.max(0.6, Math.hypot(c.pos[0] - OPEN.place(f)[0], c.pos[2] - OPEN.place(f)[2])); if (id === "loop") return c.pos[2] - 0.60; return Math.hypot(...[0, 1, 2].map((i) => c.pos[i] - [c.look[0], c.look[1], 0.05][i])); };
const wide = { ask: 5, hook: 13, loop: 9, still: 8, year1: 9, year2: 9 };
export const dofAt = (f) => ({ focus: focus(f), amt: wide[shotAt(f).id] ?? 13, mx: 17 });
export const sharpAt = (f) => [focus(f), 0.6];
export const sameShot = (a, b) => b >= 0 && shotAt(a) === shotAt(b);
export const splashAt = (f) => [];
/** the letters fly off the receipt right past his eyes: that is the gag (tools/check.mjs) */
export const FACE_OK = [[KEY.letters, 629, "the letters fly past his face"]];
