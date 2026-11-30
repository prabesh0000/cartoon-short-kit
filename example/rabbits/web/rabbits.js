
// ================= "The Woman Who Gave Birth to Rabbits" (rabbits) cast, English; appended after thc.js (same module scope) =================
// Rules (scripts/rabbits.md): nothing graphic, rabbits are cartoon rabbits; Mary is a worried adult servant, never mocked; doctors are
// generic bean-heads in powdered wigs + 1720s coats (no names); the King is a silhouette. Suffix R on every name.
const rndR = (i, s = 1) => { const x = Math.sin(i * 53.1 + s * 29.3) * 43758.5453; return x - Math.floor(x); };
const WIG_R = "#eeebe3", WIGS_R = "#c9c4b8", GOLD_R = "#e2b33c";

FACE.faintR = { eye: ["squeeze", "squeeze"], brow: [-4, 2], mouth: "O" };
FACE.smugR = { eye: ["lid", "lid"], brow: [3, -4], mouth: "smirk" };
FACE.doubtR = { eye: ["dot", "lid"], brow: [4, -6], mouth: "frown" };
FACE.awedR = { eye: ["shock", "shock"], brow: [-7, -6], mouth: "grin" };
FACE.jawR = { eye: ["shock", "shock"], brow: [-7, -6], mouth: "laugh" };
FACE.quietR = { eye: ["small", "small"], brow: [-4, 3], mouth: "dash" };
FACE.sneakR = { eye: ["dot", "dot"], brow: [3, -3], mouth: "smirk" };
FACE.caughtR = { eye: ["shock", "shock"], brow: [-6, -6], mouth: "teeth" };
POSES.holdUpR = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.2 * c.T.a + 30 * c.u, S[1] + 0.05 * c.HH], [c.tcx + 1.15 * c.T.a + 46 * c.u, c.chin - 0.42 * c.HH]], front: false }]; };
POSES.holdUpL = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.2 * c.T.a - 30 * c.u, S[1] + 0.05 * c.HH], [c.tcx - 1.15 * c.T.a - 46 * c.u, c.chin - 0.42 * c.HH]], front: false }, { pts: c.hang(1, 0), front: false }]; };
POSES.writeR = (c) => { const S = c.sh(1); return [{ pts: [c.sh(-1), [c.tcx - 1.1 * c.T.a - 8 * c.u, c.sh(-1)[1] + 0.4 * c.HH], [c.tcx - 0.4 * c.T.a, c.chin + 0.62 * c.HH]], front: true }, { pts: [S, [c.tcx + 1.15 * c.T.a + 10 * c.u, S[1] + 0.36 * c.HH], [c.tcx + 0.5 * c.T.a, c.chin + 0.55 * c.HH]], front: true }]; };
POSES.grabR = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.25 * c.T.a + 30 * c.u, S[1] + 0.1 * c.HH], [c.tcx + 1.3 * c.T.a + 76 * c.u, S[1] + 0.08 * c.HH]], front: false }]; };
POSES.hugR2 = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.25 * c.T.a + 10 * c.u), S[1] + 0.42 * c.HH], [c.tcx + s * 0.78 * c.T.a, c.torsoBot - 0.18 * c.HH]], front: true }; });
POSES.stampR = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.2 * c.T.a + 20 * c.u, S[1] - 0.2 * c.HH], [c.tcx + 1.0 * c.T.a + 30 * c.u, S[1] - 0.66 * c.HH]], front: false }]; };

// ---------- the rabbit (400 x 500): "held" by the ears (grip at 200, 34), "sit", "peek" ----------
export const drawRabbitR = (p, st = {}) => { const g = p.g, mode = st.mode ?? "sit", t = st.t ?? 0, col = st.col ?? "#cbb8a2", belly = "#f3ece2", w = Math.sin(t * 6.28);
  const eye = (x, y, r = 11) => { p.ell(x, y, r, r * 1.15, "#ffffff", 4); p.dot(x + 2, y + 2, r * 0.55); };
  if (mode === "held") { g.save(); g.translate(200, 34); g.rotate(0.12 * w); g.translate(-200, -34);
    for (const s of [-1, 1]) { p.ell(200 + s * 18, 100, 22, 76, col, 6, 0, 360, s * -8); p.ell(200 + s * 18, 104, 9, 54, "#f2b6c0", 0, 0, 360, s * -8); }
    p.ell(200, 330, 96, 120, col, 7); p.ell(200, 352, 54, 80, belly, 0);
    for (const s of [-1, 1]) { const k = Math.sin(t * 6.28 * 2 + s); p.stroke([[200 + s * 50, 420], [200 + s * (58 + 10 * k), 470]], 24, INK); p.stroke([[200 + s * 50, 420], [200 + s * (58 + 10 * k), 470]], 16, col); p.ell(200 + s * (60 + 10 * k), 476, 22, 12, belly, 5); }
    for (const s of [-1, 1]) { p.stroke([[200 + s * 70, 280], [200 + s * (92 + 8 * w), 330]], 18, INK); p.stroke([[200 + s * 70, 280], [200 + s * (92 + 8 * w), 330]], 11, col); }
    p.ell(200, 210, 84, 74, col, 7); eye(170, 200, 15); eye(230, 200, 15); p.ell(200, 236, 10, 8, "#e88a9a", 3);
    p.arc(200, 246, 16, 10, 20, 160, 4); for (const s of [-1, 1]) for (const dy of [-6, 6]) p.stroke([[200 + s * 22, 238 + dy], [200 + s * 64, 232 + dy * 2]], 2.4, "rgba(36,23,38,0.6)");
    g.restore(); return; }
  if (mode === "peek") { const k = st.k ?? 1; g.save(); g.translate(0, 220 * (1 - k));
    for (const s of [-1, 1]) { p.ell(200 + s * 30, 170, 26, 90, col, 6, 0, 360, s * 10); p.ell(200 + s * 30, 176, 11, 62, "#f2b6c0", 0, 0, 360, s * 10); }
    p.ell(200, 330, 90, 76, col, 7); eye(168, 318, 15); eye(232, 318, 15); p.ell(200, 352, 10, 8, "#e88a9a", 3); g.restore(); return; }
  // sit: on its haunches, nose twitching, one ear flopping
  const nz = 2 * Math.sin(t * 6.28 * 3);
  p.ell(200, 400, 120, 86, col, 7); p.ell(200, 410, 70, 62, belly, 0); p.ell(300, 420, 30, 26, belly, 6);
  for (const s of [-1, 1]) p.ell(200 + s * 70, 478, 46, 16, col, 6);
  p.ell(200, 270, 96, 84, col, 7);
  p.ell(160, 120, 26, 86, col, 6, 0, 360, -8); p.ell(160, 126, 11, 60, "#f2b6c0", 0, 0, 360, -8);
  g.save(); g.translate(240, 196); g.rotate(0.5 + 0.08 * w); p.ell(0, -80, 26, 86, col, 6); p.ell(0, -74, 11, 60, "#f2b6c0", 0); g.restore();
  eye(165, 262, 14); eye(235, 262, 14); p.ell(200, 298 + nz, 11, 8, "#e88a9a", 3); p.arc(200, 306 + nz, 14, 9, 20, 160, 4);
  for (const s of [-1, 1]) for (const dy of [-6, 6]) p.stroke([[200 + s * 22, 300 + dy + nz], [200 + s * 70, 294 + dy * 2]], 2.4, "rgba(36,23,38,0.6)"); };

// ---------- 1720s people ----------
const COAT_R = { d1: ["#7a1f2e", "#e8d8b8"], d2: ["#2a4a7a", "#d8c89a"], d3: ["#2f6a4a", "#e8dcc0"], d4: ["#b8862e", "#f0e4c8"], local: ["#6a5038", "#c8b898"], royal: ["#4e1a62", "#e8c86a"], doubt: ["#24242c", "#4a4a54"], porter: ["#7a5a36", "#c8a878"] };
/** frock coat over a waistcoat, gold buttons, white cravat, hatching; the royal surgeon gets gold trim + a crest-like badge */
const coatR = (p, c, v) => { const { tcx, T, chin, HH, u, torsoBot, tp } = c, [coat, vest] = COAT_R[v];
  p.clip(tp, () => { p.poly([[tcx - 0.42 * T.a, chin], [tcx + 0.42 * T.a, chin], [tcx + 0.5 * T.a, torsoBot + 0.1 * HH], [tcx - 0.5 * T.a, torsoBot + 0.1 * HH]], vest, 2 * u);
    for (let i = 0; i < 5; i++) p.dot(tcx + 0.04 * T.a, chin + 0.2 * HH + i * 0.15 * HH, 2.3 * u, v === "porter" ? "#5a4028" : GOLD_R);
    if (v === "royal") for (const s of [-1, 1]) p.stroke([[tcx + s * 0.44 * T.a, chin], [tcx + s * 0.52 * T.a, torsoBot + 0.1 * HH]], 3.2 * u, GOLD_R);
    hatchC(p, tp, "rgba(36,23,38,0.12)", 9, 0.75, 1.4);
    for (const s of [-1, 1]) p.stroke([[tcx + s * 1.3 * T.a, torsoBot - 0.36 * HH], [tcx + s * 0.62 * T.a, torsoBot - 0.3 * HH]], 3 * u, shade(coat, 0.7)); });
  if (v !== "porter") { const cy = chin + 0.04 * HH; p.poly([[tcx - 10 * u, cy - 4 * u], [tcx + 10 * u, cy - 4 * u], [tcx + 6 * u, cy + 22 * u], [tcx, cy + 28 * u], [tcx - 6 * u, cy + 22 * u]], "#fbf8f0", 2 * u);
    for (let i = 0; i < 3; i++) p.arc(tcx, cy + 6 * u + i * 7 * u, 7 * u, 3 * u, 20, 160, 1.4 * u, "rgba(36,23,38,0.4)"); }
  if (v === "royal") { p.ell(tcx - 0.6 * T.a, chin + 0.36 * HH, 9 * u, 9 * u, GOLD_R, 2.2 * u); p.poly([[tcx - 0.6 * T.a, chin + 0.3 * HH], [tcx - 0.6 * T.a + 5 * u, chin + 0.36 * HH], [tcx - 0.6 * T.a, chin + 0.42 * HH], [tcx - 0.6 * T.a - 5 * u, chin + 0.36 * HH]], "#c8283a", 0); } };
/** powdered wigs: "grand" (full-bottomed curls to the shoulders), "bob" (short side rolls), + optional tricorn */
const wigR = (p, c, kind = "grand", tricorn = false, col = WIG_R) => { const { cx, crown, HH, u, W, hc } = c, sh = shade(col, 0.82);
  const rows = kind === "grand" ? 5 : 2, r = kind === "grand" ? 13 * u : 11 * u;
  for (const s of [-1, 1]) for (let i = 0; i < rows; i++) { const x = cx + s * (0.5 * W + (kind === "grand" ? 4 : 0) * u + (i % 2) * 4 * u), y = hc - 0.22 * HH + i * (kind === "grand" ? 0.17 : 0.2) * HH;
    p.ell(x, y, r, r * 0.9, col, 3 * u); p.arc(x, y, r * 0.55, r * 0.5, 200, 520, 1.8 * u, sh); }
  p.ell(cx, crown + 0.15 * HH, 0.52 * W, 0.16 * HH, col, 3 * u, 180, 360); for (let i = 0; i < 5; i++) p.arc(cx - 0.36 * W + i * 0.18 * W, crown + 0.12 * HH, 0.07 * W, 0.04 * HH, 200, 340, 1.8 * u, sh);
  if (tricorn) { const yb = crown + 0.14 * HH; p.poly([[cx - 0.66 * W, yb], [cx - 0.2 * W, yb - 0.22 * HH], [cx + 0.2 * W, yb - 0.22 * HH], [cx + 0.66 * W, yb], [cx, yb + 0.06 * HH]], "#1e1a22", 3 * u);
    p.stroke([[cx - 0.6 * W, yb - 0.01 * HH], [cx + 0.6 * W, yb - 0.01 * HH]], 2.4 * u, GOLD_R); } };
const OUT_R = (v) => { const [coat] = COAT_R[v]; return { jacket: coat, pants: v === "porter" ? "#4a3a2a" : "#2a2630", boots: INK, skin: WHITE_C, hat: "hair", hair: v === "doubt" ? "#9a958c" : WIG_R, hairCut: 0.24, ref: true,
  build: v === "d3" || v === "porter" ? "refStout" : "ref" }; };
/** a doctor / surgeon / porter. v: d1..d4, local, royal, doubt, porter. st: { mode, L, R, expr, blink, look, facing, tilt, headTilt,
 *  rabbit (held-rabbit wiggle phase), quill, mag, scroll, bag, lump 0..1, peek 0..1, tricorn, wig } */
export const drawDocR = (p, v = "d1", st = {}) => { const o = OUT_R(v);
  const body = () => bodyFront(p, o, { mode: st.mode ?? "stand", phase: st.phase ?? 0, lift: 28, seed: 4000 + v.length * 7 + v.charCodeAt(1), expr: st.expr ?? "neutral", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0, tilt: st.tilt ?? 0, headTilt: st.headTilt ?? 0,
    armFn: armMixC(st.L ?? ["hang", "hang", 0], st.R ?? ["hang", "hang", 0]),
    front: (c) => { coatR(p, c, v); if (st.lump != null) { const { tcx, T, chin, HH, u } = c, k = st.lump, wb = 3 * u * Math.sin((st.t ?? 0) * 6.28 * 3);
        p.ell(tcx + wb, chin + 0.62 * HH, 0.75 * T.a, 0.26 * HH, COAT_R[v][0], 2.4 * u); p.arc(tcx + wb, chin + 0.62 * HH, 0.5 * T.a, 0.14 * HH, 200, 330, 1.6 * u, "rgba(36,23,38,0.4)"); } },
    afterHead: (c) => { const u = c.u, R = c.arms[1]?.pts[2], L = c.arms[0]?.pts[2], g = p.g;
      for (const a of c.arms) if (a && a.pts[2][1] < c.chin + 0.25 * c.HH) p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]).slice(4), 3.4 * u, INK);
      const RH = st.rabbitL ? L : R; if (st.rabbit != null && RH) { g.save(); g.translate(RH[0], RH[1] - 2 * u); g.scale(0.27 * u, 0.27 * u); g.translate(-200, -34); drawRabbitR(p, { mode: "held", t: st.rabbit }); g.restore(); }
      if (st.quill && R) { p.stroke([[R[0], R[1]], [R[0] + 26 * u, R[1] - 46 * u]], 2.2 * u, INK); p.ell(R[0] + 20 * u, R[1] - 38 * u, 7 * u, 24 * u, "#fbf8f0", 1.6 * u, 0, 360, 30); }
      if (st.mag && L) { const x = L[0] - 10 * u, y = L[1] - 22 * u; p.stroke([L, [x, y + 12 * u]], 4 * u, "#5a3a1a"); g.save(); g.globalAlpha = 0.35; p.ell(x, y, 13 * u, 13 * u, "#bfe6ff", 0); g.restore(); p.ell(x, y, 13 * u, 13 * u, null, 3 * u); }
      if (st.scroll && L) { p.poly([[L[0] - 10 * u, L[1] - 26 * u], [L[0] + 8 * u, L[1] - 26 * u], [L[0] + 8 * u, L[1] + 10 * u], [L[0] - 10 * u, L[1] + 10 * u]], "#f2e6c8", 2 * u); p.ell(L[0], L[1] + 4 * u, 5 * u, 5 * u, "#c8283a", 0); }
      if (st.bag && L) { p.poly([[L[0] - 18 * u, L[1] + 4 * u], [L[0] + 18 * u, L[1] + 4 * u], [L[0] + 20 * u, L[1] + 34 * u], [L[0] - 20 * u, L[1] + 34 * u]], "#3a2418", 2.4 * u); p.arc(L[0], L[1] + 4 * u, 8 * u, 6 * u, 180, 360, 2.4 * u); }
      if (st.peek != null && st.peek > 0) { g.save(); const k = st.peek; g.translate(c.tcx + 2 * u, c.chin + 0.1 * c.HH); g.scale(0.13 * u, 0.13 * u); g.translate(-200, -420); drawRabbitR(p, { mode: "peek", k }); g.restore(); }
      for (const H of [R, L]) if (H) { p.dot(H[0], H[1], 7.8 * u, "rgba(236,230,220,0.55)"); p.dot(H[0], H[1], 5.8 * u); } },
    headExtra: (c) => { if (v === "porter") { const { cx, crown, HH, W, u } = c; p.ell(cx, crown + 0.16 * HH, 0.55 * W, 0.14 * HH, "#4a3a2e", 3 * u, 180, 360); p.stroke([[cx - 0.2 * W, crown + 0.16 * HH], [cx + 0.7 * W, crown + 0.2 * HH]], 4 * u, "#3a2c22"); }
      else wigR(p, c, v === "local" || v === "doubt" ? "bob" : "grand", st.tricorn ?? v === "d3", v === "doubt" ? "#bdb8ae" : WIG_R);
      if (st.sweat) sweat(p, c, st.sweat); } });
  if (st.mode === "sit") seatedP(p, o, LEG_C, 0.2, body); else body(); };

// ---------- Mary: a worried young servant woman (adult), mob cap, shawl, a quilt over her lap when seated ----------
const OUT_MARY = { jacket: "#8a7a68", dress: "#8a7a68", pants: "#4a3a30", boots: INK, skin: WHITE_C, hat: "hair", hair: "#5a3a26", hairCut: 0.3, ref: true, build: "ref" };
/** st: { mode "sit"|"bed", L, R, expr, blink, look, quilt (bool), flat (blanket lies flat: bed mode), signing } */
export const drawMaryR = (p, st = {}) => {
  const body = () => bodyFront(p, OUT_MARY, { mode: st.mode === "stand" ? "stand" : "sit", lift: 28, seed: 4100, expr: st.expr ?? "quietR", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0, headTilt: st.headTilt ?? 0,
    armFn: armMixC(st.L ?? ["clasp", "clasp", 0], st.R ?? ["clasp", "clasp", 0]),
    front: (c) => { const { tcx, T, chin, HH, u, torsoBot, tp } = c;
      p.clip(tp, () => { p.poly([[tcx - 0.8 * T.a, chin + 0.3 * HH], [tcx + 0.8 * T.a, chin + 0.3 * HH], [tcx + 0.9 * T.a, torsoBot + 0.2 * HH], [tcx - 0.9 * T.a, torsoBot + 0.2 * HH]], "#efe8da", 2 * u); hatchC(p, tp, "rgba(36,23,38,0.1)", 9, 0.75, 1.4); });
      for (const s of [-1, 1]) p.poly([[tcx + s * 1.25 * T.a, chin + 0.02 * HH], [tcx + s * 0.05 * T.a, chin + 0.02 * HH], [tcx + s * 0.1 * T.a, chin + 0.42 * HH]], "#7a2a2e", 2.2 * u);
      if (st.quilt) { const q0 = [[tcx - 1.7 * T.a, torsoBot - 0.34 * HH], [tcx + 1.7 * T.a, torsoBot - 0.34 * HH], [tcx + 2.0 * T.a, torsoBot + 0.75 * HH], [tcx - 2.0 * T.a, torsoBot + 0.75 * HH]];
        p.poly(q0, "#4a6a9a", 2.6 * u); p.clip(q0, () => { for (let i = -6; i <= 6; i++) { p.stroke([[tcx + i * 0.4 * T.a, torsoBot - 0.4 * HH], [tcx + i * 0.4 * T.a + 0.3 * T.a, torsoBot + 0.8 * HH]], 2 * u, "rgba(255,240,210,0.35)"); p.stroke([[tcx - 2 * T.a, torsoBot - 0.3 * HH + i * 0.1 * HH], [tcx + 2 * T.a, torsoBot - 0.3 * HH + i * 0.1 * HH]], 1.4 * u, "rgba(255,240,210,0.2)"); } }); } },
    afterHead: (c) => { const u = c.u, R = c.arms[1]?.pts[2], L = c.arms[0]?.pts[2];
      if (st.signing && R) { p.stroke([[R[0], R[1]], [R[0] + 22 * u, R[1] - 40 * u]], 2.2 * u, INK); p.ell(R[0] + 18 * u, R[1] - 32 * u, 6 * u, 20 * u, "#fbf8f0", 1.6 * u, 0, 360, 30); }
      for (const H of [R, L]) if (H) { p.dot(H[0], H[1], 7.8 * u, "rgba(236,230,220,0.55)"); p.dot(H[0], H[1], 5.8 * u); } },
    headExtra: (c) => { const { cx, crown, HH, u, W } = c, yb = crown + 0.26 * HH;           // white mob cap with a frill + ribbon
      p.ell(cx, yb - 0.04 * HH, 0.56 * W, 0.2 * HH, "#fbf8f0", 3 * u, 180, 360); for (let i = 0; i < 9; i++) p.ell(cx - 0.54 * W + i * 0.135 * W, yb + 0.01 * HH, 0.075 * W, 0.04 * HH, "#fbf8f0", 2 * u);
      p.stroke([[cx - 0.5 * W, yb - 0.02 * HH], [cx + 0.5 * W, yb - 0.02 * HH]], 3 * u, "#7a2a2e"); if (st.sweat) sweat(p, c, st.sweat); } });
  seatedP(p, OUT_MARY, LEG_C, 0.15, body); };
/** Mary in bed (600 x 400): head on the pillow, the quilt pulled up; flat = 1: the quilt lies flat and still */
export const drawMaryBedR = (p, st = {}) => { const g = p.g, b = st.breathe ?? 0;
  p.ell(170, 190, 120, 60, "#f4f0e6", 6); const hx = 170, hy = 160; p.ell(hx, hy, 74, 70, WHITE_C, 7);
  p.ell(hx, hy - 34, 76, 40, "#fbf8f0", 5, 180, 360); for (let i = 0; i < 7; i++) p.ell(hx - 66 + i * 22, hy - 30, 12, 8, "#fbf8f0", 3);
  const sleep = st.expr === "sleep"; for (const s of [-1, 1]) { if (sleep) p.arc(hx + s * 22, hy + 8, 10, 6, 20, 160, 4); else { p.ell(hx + s * 22, hy + 6, 6, 8, INK, 0); } p.stroke([[hx + s * 12, hy - 14 + (st.expr === "quietR" ? -3 : 0)], [hx + s * 34, hy - 10]], 5); }
  p.stroke([[hx - 8, hy + 34], [hx + 8, hy + 33]], 4);
  if (st.noQuilt) return; const top = 200 - 14 * b; p.poly([[150, top + 10], [560, top], [580, 380], [130, 380]], "#4a6a9a", 7); p.clip([[150, top + 10], [560, top], [580, 380], [130, 380]], () => { for (let i = 0; i < 9; i++) p.stroke([[150 + i * 52, top], [130 + i * 52, 380]], 3, "rgba(255,240,210,0.35)"); });
  p.poly([[150, top + 10], [560, top], [560, top + 30], [150, top + 40]], "#efe8da", 4); };

// ---------- the King: a silhouette on a throne (500 x 700), no face ----------
export const drawKingR = (p, st = {}) => { const g = p.g; p.poly([[90, 680], [410, 680], [380, 300], [120, 300]], "#120c16", 0);
  p.ell(250, 230, 86, 92, "#120c16", 0); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.ell(250 + s * (80 + i * 6), 230 + i * 44, 30, 28, "#120c16", 0);
  const cr = [[176, 150], [176, 92], [204, 122], [226, 76], [250, 114], [274, 76], [296, 122], [324, 92], [324, 150]]; p.poly(cr, "#120c16", 0); p.stroke([...cr, cr[0]], 4, "rgba(255,210,120,0.85)");
  p.stroke([[90, 680], [120, 300]], 3, "rgba(255,190,110,0.55)"); for (const x of [176, 226, 274, 324]) p.dot(x, x % 2 ? 92 : 76, 7, "#ffd88a");
  if (st.lean) p.ell(338, 228, 26, 34, "#120c16", 0); };

// ---------- props + inserts ----------
/** candle in a brass holder (240 x 520), flame phase t */
export const drawCandleR = (p, t = 0) => { const g = p.g; p.ell(120, 500, 90, 18, "#b8862e", 6); p.poly([[100, 500], [140, 500], [132, 420], [108, 420]], "#c89a3a", 5); p.ell(120, 420, 40, 10, "#d8aa4a", 5);
  p.poly([[96, 420], [144, 420], [144, 250], [96, 250]], "#f6efdc", 6); p.ell(120, 250, 24, 6, "#fff8e6", 3); p.stroke([[120, 250], [120, 236]], 4, INK);
  g.save(); g.translate(120, 238); g.scale(0.42, 0.42); g.translate(-100, -214); drawFlameP(p, t, 1); g.restore(); };
/** the 1726 date board (600 x 300), hanging from two chains */
export const drawDateR = (p) => { p.stroke([[120, 0], [120, 70]], 7, "#3a3a40"); p.stroke([[480, 0], [480, 70]], 7, "#3a3a40");
  p.poly([[40, 70], [560, 70], [560, 280], [40, 280]], "#7a4a26", 9); p.poly([[64, 92], [536, 92], [536, 258], [64, 258]], null, 4); hatchC(p, [[40, 70], [560, 70], [560, 280], [40, 280]], "rgba(36,23,38,0.18)", 12, 0.2, 2);
  txt(p.g, "1726", 300, 228, 150, "#f2dca8"); };
/** a carriage, side view (1300 x 700): horse + coach, wheels turning; door 0..1 open; who = "" | "mary" | "royal" in the window */
export const drawCoachR = (p, st = {}) => { const g = p.g, sp = st.spin ?? 0, tr = st.trot ?? 0, b = 6 * Math.sin(tr * 6.28 * 2);
  // horse (left), simple and friendly
  const hx = 260, hy = 360 + b; for (let i = 0; i < 4; i++) { const ph = Math.sin(tr * 6.28 + i * 1.6), x = hx - 110 + i * 70; p.stroke([[x, hy + 70], [x + 18 * ph, hy + 230]], 22, INK); p.stroke([[x, hy + 70], [x + 18 * ph, hy + 230]], 14, "#7a4a2a"); }
  p.ell(hx, hy + 30, 160, 90, "#8a5430", 8); p.poly([[hx + 120, hy - 10], [hx + 190, hy - 150], [hx + 250, hy - 120], [hx + 170, hy + 40]], "#8a5430", 8); p.ell(hx + 250, hy - 130, 60, 40, "#8a5430", 8, 0, 360, 30);
  p.ell(hx + 270, hy - 135, 8, 9, INK, 0); p.poly([[hx + 200, hy - 170], [hx + 210, hy - 215], [hx + 228, hy - 168]], "#8a5430", 6); for (let i = 0; i < 5; i++) p.stroke([[hx + 150 + i * 16, hy - 120 + i * 18], [hx + 120 + i * 14, hy - 100 + i * 18]], 10, "#3a2418");
  p.stroke([[hx - 150, hy], [hx - 210, hy + 80 + b]], 16, "#3a2418"); p.stroke([[hx + 140, hy - 20], [560, 330]], 6, "#3a2418");
  // coach
  const cx = 860, cy = 300; p.poly([[cx - 260, cy - 140], [cx + 260, cy - 140], [cx + 290, cy + 150], [cx - 290, cy + 150]], "#1e1a26", 9);
  p.poly([[cx - 280, cy - 170], [cx + 280, cy - 170], [cx + 260, cy - 140], [cx - 260, cy - 140]], "#2a2434", 7); for (const s of [-1, 1]) p.ell(cx + s * 230, cy - 182, 16, 16, GOLD_R, 5);
  p.stroke([[cx - 280, cy + 100], [cx + 280, cy + 100]], 6, GOLD_R); p.stroke([[cx - 270, cy - 120], [cx + 270, cy - 120]], 6, GOLD_R);
  const dr = st.door ?? 0; p.poly([[cx - 90, cy - 110], [cx + 90, cy - 110], [cx + 90, cy + 140], [cx - 90, cy + 140]], "#2a2434", 6);
  p.poly([[cx - 70, cy - 90], [cx + 70, cy - 90], [cx + 70, cy + 10], [cx - 70, cy + 10]], "#f2c86a", 5);
  if (st.who) { const wx = cx, wy = cy - 30; p.ell(wx, wy + 20, 46, 46, WHITE_C, 5); if (st.who === "mary") { p.ell(wx, wy - 8, 48, 22, "#fbf8f0", 4, 180, 360); for (const s of [-1, 1]) p.stroke([[wx + s * 10, wy + 12], [wx + s * 22, wy + 14]], 4); p.stroke([[wx - 8, wy + 36], [wx + 8, wy + 35]], 3); }
    else { for (const s of [-1, 1]) p.ell(wx + s * 40, wy + 20, 16, 16, WIG_R, 4); p.dot(wx - 14, wy + 18, 5); p.dot(wx + 14, wy + 18, 5); } }
  if (dr > 0) { g.save(); g.translate(cx + 90, cy - 110); g.scale(1 - 0.9 * dr, 1); p.poly([[0, 0], [-180, 0], [-180, 250], [0, 250]], "#2a2434", 6); p.ell(-30, 130, 10, 10, GOLD_R, 3); g.restore(); }
  for (const x of [cx - 190, cx + 200]) { p.ell(x, cy + 210, 92, 92, "#3a2418", 9); p.ell(x, cy + 210, 72, 72, null, 5); for (let k = 0; k < 8; k++) { const a = sp * 6.28 + k * 0.785; p.stroke([[x, cy + 210], [x + 70 * Math.cos(a), cy + 210 + 70 * Math.sin(a)]], 6, GOLD_R); } p.ell(x, cy + 210, 14, 14, GOLD_R, 4); } };
/** a letter with a red wax seal (300 x 200) */
export const drawLetterR = (p) => { p.poly([[20, 30], [280, 30], [280, 170], [20, 170]], "#f6ecd4", 6); p.stroke([[20, 30], [150, 110], [280, 30]], 4); p.ell(150, 110, 20, 20, "#c8283a", 4); };
/** a sealed report (1000 x 1780 insert): parchment, lines, the GENUINE seal stamped on. st: { stamp 0..1 (handle comes down), seal 0/1, t } */
export const drawSealR = (p, st = {}) => { const g = p.g; const bg = g.createRadialGradient(500, 900, 100, 500, 900, 1100); bg.addColorStop(0, "#5a3a22"); bg.addColorStop(1, "#24140c"); g.fillStyle = bg; g.fillRect(0, 0, 1000, 1780);
  const pg = [[130, 220], [870, 200], [900, 1500], [110, 1520]]; p.poly(pg, "#f2e4c0", 10); hatchC(p, pg, "rgba(120,80,30,0.08)", 12, 0.3, 2);
  txt(g, "Report", 500, 380, 96, "#3a2410"); for (let i = 0; i < 9; i++) { const y = 480 + i * 70, pts = []; for (let k = 0; k <= 20; k++) pts.push([200 + k * 30, y + 6 * Math.sin(k * 1.7 + i)]); p.stroke(pts, 4, "rgba(58,36,16,0.6)"); }
  if (st.seal) { g.save(); g.translate(500, 1210); g.rotate(-0.12); const s = 1 + 0.2 * (1 - Math.min(1, st.seal)); g.scale(s, s);
    p.ell(0, 0, 230, 220, "#b81e2c", 0); for (let i = 0; i < 16; i++) { const a = i * 0.393; p.ell(220 * Math.cos(a), 210 * Math.sin(a), 30, 30, "#b81e2c", 0); } p.ell(0, 0, 175, 170, null, 6); p.stroke([[-180, 0], [180, 0]], 0.1);
    txt(g, "GENUINE", 0, 34, 94, "#ffe2c8"); g.restore(); }
  const sk = st.stamp ?? 0; if (sk > 0) { const y = 1210 - 260 * (1 - sk); g.save(); g.translate(500, y); p.poly([[-150, -40], [150, -40], [150, 20], [-150, 20]], "#6a3a1e", 8); p.poly([[-40, -260], [40, -260], [50, -40], [-50, -40]], "#8a5430", 8); p.ell(0, -280, 70, 50, "#8a5430", 8); g.restore(); } };
/** the confession page (1000 x 1780): a quill writes "7 December 1726"; write 0..1 */
export const drawConfessR = (p, st = {}) => { const g = p.g, w = st.write ?? 0; const bg = g.createRadialGradient(500, 900, 100, 500, 900, 1100); bg.addColorStop(0, "#3a2a40"); bg.addColorStop(1, "#140c1a"); g.fillStyle = bg; g.fillRect(0, 0, 1000, 1780);
  const pg = [[140, 240], [880, 230], [890, 1480], [120, 1500]]; p.poly(pg, "#f4ead2", 10); hatchC(p, pg, "rgba(120,80,30,0.07)", 12, 0.3, 2);
  txt(g, "Confession", 500, 410, 92, "#3a2410"); for (let i = 0; i < 6; i++) { const y = 520 + i * 66, pts = []; for (let k = 0; k <= 20; k++) pts.push([210 + k * 29, y + 5 * Math.sin(k * 1.9 + i)]); p.stroke(pts, 4, "rgba(58,36,16,0.55)"); }
  const tx = 190, ty = 1080; g.save(); g.font = "bold 74px 'Snell Roundhand', 'Apple Chancery', cursive"; const tw = g.measureText("7 December 1726").width; g.beginPath(); g.rect(tx - 10, ty - 120, (tw + 20) * w, 180); g.clip();
  g.fillStyle = "#2a1a40"; g.textAlign = "left"; g.fillText("7 December 1726", tx, ty); g.restore();
  const qx = tx + tw * w, qy = ty - 10 + 12 * Math.sin(w * 40); g.save(); g.translate(qx, qy); g.rotate(-0.7); p.stroke([[0, 0], [0, -260]], 6, INK); p.ell(18, -170, 34, 120, "#fbf8f0", 4, 0, 360, 8); g.restore();
  if ((st.sign ?? 0) > 0) { const pts = []; for (let k = 0; k <= 30 * st.sign; k++) pts.push([560 + k * 9, 1290 - 20 * Math.sin(k * 0.5)]); if (pts.length > 1) p.stroke(pts, 6, "#2a1a40"); } };
/** the FOOLED stamp mark (600 x 260) */
export const drawFooledR = (p) => { const g = p.g; g.save(); g.translate(300, 130); g.rotate(-0.12); p.poly([[-260, -90], [260, -90], [260, 90], [-260, 90]], null, 12); g.strokeStyle = "#d42a36"; g.lineWidth = 14; g.strokeRect(-260, -90, 520, 180); txt(g, "FOOLED", 0, 46, 130, "#d42a36"); g.restore(); };
/** a tricorn hat lying on the floor (400 x 200) */
export const drawHatR = (p) => { p.poly([[30, 150], [200, 60], [370, 150], [200, 185]], "#2a2430", 7); p.stroke([[60, 150], [340, 150]], 7, GOLD_R); p.arc(200, 120, 90, 30, 200, 340, 5, "rgba(255,230,180,0.5)"); };
