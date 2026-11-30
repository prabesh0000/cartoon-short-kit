
// ================= "गजेडीको आँखा किन रातो?" (thc) cast, Nepali; appended after chiya.js (same module scope) =================
// Rules (scripts/thc.md): nobody smokes or uses anything; no leaf; adults only; the red-eyed friend is never shown high
// (wide eyes, never droopy lids). Suffix T on every name.
const rndT = (i, s = 1) => { const x = Math.sin(i * 71.3 + s * 19.7) * 43758.5453; return x - Math.floor(x); };

// ---------- faces + poses ----------
FACE.redWide = { eye: ["wideR", "wideR"], brow: [-3, -3], mouth: "dash" };
FACE.redSmug = { eye: ["wideR", "wideR"], brow: [3, -4], mouth: "smirk" };
FACE.redSheep = { eye: ["wideR", "wideR"], brow: [-5, 3], mouth: "wave" };
FACE.redShock = { eye: ["wideR", "wideR"], brow: [-7, -6], mouth: "O" };
FACE.redGrin = { eye: ["wideR", "wideR"], brow: [-3, -3], mouth: "grin" };
FACE.redO = { eye: ["wideR", "wideR"], brow: [-4, -2], mouth: "o" };
FACE.stareT = { eye: ["shock", "shock"], brow: [-5, -3], mouth: "o" };
FACE.sternT = { eye: ["dot", "dot"], brow: [4, -2], mouth: "frown" };
FACE.aha = { eye: ["dot", "dot"], brow: [-5, -5], mouth: "grin" };
POSES.crossT = (c) => [{ pts: [c.sh(-1), [c.tcx - 1.15 * c.T.a - 6 * c.u, c.sh(-1)[1] + 0.44 * c.HH], [c.tcx + 0.55 * c.T.a, c.chin + 0.4 * c.HH]], front: true },
  { pts: [c.sh(1), [c.tcx + 1.15 * c.T.a + 6 * c.u, c.sh(1)[1] + 0.44 * c.HH], [c.tcx - 0.55 * c.T.a, c.chin + 0.44 * c.HH]], front: true }];
POSES.grabT = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.35 * c.T.a + 18 * c.u), S[1] + 0.4 * c.HH], [c.tcx + s * (1.45 * c.T.a + 26 * c.u), c.torsoBot + 0.1 * c.HH]], front: false }; });
POSES.wagT = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.2 * c.T.a + 22 * c.u, S[1] + 0.12 * c.HH], [c.tcx + 1.05 * c.T.a + 30 * c.u, S[1] - 0.45 * c.HH]], front: false }]; };
POSES.magT = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.2 * c.T.a - 26 * c.u, S[1] + 0.12 * c.HH], [c.tcx - 1.2 * c.T.a - 70 * c.u, S[1] - 0.1 * c.HH]], front: false }, { pts: c.hang(1, 0), front: false }]; };
POSES.steadyT = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.2 * c.T.a - 26 * c.u, S[1] + 0.3 * c.HH], [c.tcx - 1.3 * c.T.a - 64 * c.u, S[1] + 0.1 * c.HH]], front: false }, { pts: c.hang(1, 0), front: false }]; };

// ---------- the two friends ----------
const FRIEND_T = { a: { jacket: "#d89a2e", pants: "#2f3a5a", boots: INK, skin: WHITE_C, hat: "hair", hair: "#1a1412", ref: true, build: "ref", hoodie: true, hairCut: 0.27 },
                   b: { jacket: "#b23a30", pants: "#4a3a2e", boots: INK, skin: WHITE_C, hat: "hair", hair: "#241a17", moustache: "#241612", ref: true, build: "refStout", knit: true } };
/** A's mustard hoodie: hood rim at the neck, drawstrings, a kangaroo pocket, pencil hatching */
const hoodieT = (p, c) => { const { tcx, T, chin, HH, u, torsoBot, tp } = c;
  p.clip(tp, () => { const pk = [[tcx - 0.75 * T.a, torsoBot - 0.42 * HH], [tcx + 0.75 * T.a, torsoBot - 0.42 * HH], [tcx + 0.95 * T.a, torsoBot - 0.08 * HH], [tcx - 0.95 * T.a, torsoBot - 0.08 * HH]];
    p.poly(pk, shade("#d89a2e", 0.86), 2 * u); p.band([[tcx - 1.4 * T.a, torsoBot - 0.04 * HH], [tcx + 1.4 * T.a, torsoBot - 0.04 * HH]], shade("#d89a2e", 0.78), 0.09 * HH, 0);
    hatchC(p, tp, "rgba(36,23,38,0.13)", 9, 0.75, 1.4); });
  p.arc(tcx, chin + 0.02 * HH, 0.95 * T.a, 0.16 * HH, 0, 180, 9 * u, shade("#d89a2e", 0.8)); p.arc(tcx, chin + 0.02 * HH, 0.95 * T.a, 0.16 * HH, 0, 180, 2 * u, INK);
  for (const s of [-1, 1]) { p.stroke([[tcx + s * 0.22 * T.a, chin + 0.12 * HH], [tcx + s * 0.26 * T.a, chin + 0.42 * HH]], 2.2 * u, "#f4efe6"); p.dot(tcx + s * 0.26 * T.a, chin + 0.44 * HH, 2.4 * u, "#f4efe6"); } };
/** A messy fringe over the forehead (A has no topi: Gen Z hair) */
const fringeT = (p, c) => { const { cx, crown, HH, u, W } = c; for (let i = 0; i < 6; i++) { const x = cx - 0.36 * W + i * 0.14 * W; p.poly([[x - 9 * u, crown + 0.2 * HH], [x + 10 * u, crown + 0.2 * HH], [x + 4 * u + 3 * u * Math.sin(i), crown + 0.33 * HH]], "#1a1412", 0); } };
/** st: { mode, L, R (per-arm [a, b, k]), expr, blink, look, tilt, headTilt, red 0..1 (eye whites), glass, phone, sweat, blush, stars } */
export const drawFriendT = (p, who = "a", st = {}) => { const o = FRIEND_T[who];
  const body = () => { EYE_RED = who === "a" ? (st.red ?? 0.85) : 0;
    bodyFront(p, o, { mode: st.mode === "stand" ? "stand" : "sit", lift: 34, seed: who === "a" ? 3081 : 3082, expr: st.expr ?? "neutral", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0, tilt: st.tilt ?? 0, headTilt: st.headTilt ?? 0,
      armFn: armMixC(st.L ?? ["hang", "hang", 0], st.R ?? ["hang", "hang", 0]),
      front: (c) => (o.hoodie ? hoodieT(p, c) : clothesC(p, c, o)),
      afterHead: (c) => { const u = c.u, R = c.arms[1]?.pts[2], L = c.arms[0]?.pts[2];
        for (const a of c.arms) if (a && a.pts[2][1] < c.chin + 0.25 * c.HH) p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]).slice(4), 3.4 * u, INK);
        if (st.glass != null && R) glassAtC(p, R[0] + 4 * u, R[1] + 2 * u, u, st.glass, st.steam ?? -1, 0);
        if (st.phone && R) phoneAtC(p, R[0], R[1], u, st.phone);
        for (const H of [R, L]) if (H) { p.dot(H[0], H[1], 7.8 * u, "rgba(236,230,220,0.55)"); p.dot(H[0], H[1], 5.8 * u); } },
      headExtra: (c) => { if (who === "b") topi(p, c, TOPI.b); else fringeT(p, c);
        if (st.blush) for (const s of [-1, 1]) p.ell(c.cx + s * 0.27 * c.W, c.hc + 0.1 * c.HH, 9 * c.u, 4.5 * c.u, `rgba(240,110,120,${(0.55 * st.blush).toFixed(2)})`, 0);
        if (st.sweat) sweat(p, c, st.sweat);
        if (st.glowEyes) { const g = p.g; g.save(); g.globalCompositeOperation = "lighter"; for (const s of [-1, 1]) { const x = c.cx + s * 13 * c.u, gr = g.createRadialGradient(x, c.hc, 0, x, c.hc, 22 * c.u);
          gr.addColorStop(0, `rgba(255,60,60,${(0.55 * st.glowEyes).toFixed(2)})`); gr.addColorStop(1, "rgba(255,60,60,0)"); g.fillStyle = gr; g.fillRect(x - 22 * c.u, c.hc - 22 * c.u, 44 * c.u, 44 * c.u); } g.restore(); } } });
    EYE_RED = 0; };
  if (st.mode === "stand") body(); else seatedP(p, o, LEG_C, 0.2, body); };

// ---------- the detective (adult, trench coat, fedora, magnifier) ----------
const OUT_DET = { jacket: "#c8a26a", pants: "#3a3440", boots: INK, skin: WHITE_C, hat: "hair", hair: "#2a2020", moustache: "#2a1d18", ref: true, build: "ref" };
/** st: { pose: L/R, expr, blink, look, mag (magnifier in the left hand), wag phase } */
export const drawDetT = (p, st = {}) => {
  bodyFront(p, OUT_DET, { mode: "stand", lift: 30, seed: 3090, expr: st.expr ?? "sly", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0, tilt: st.tilt ?? 0, headTilt: st.headTilt ?? 0,
    armFn: armMixC(st.L ?? ["hang", "hang", 0], st.R ?? ["hang", "hang", 0]),
    front: (c) => { const { tcx, T, chin, HH, u, torsoBot, tp } = c;
      p.clip(tp, () => { for (const s of [-1, 1]) p.poly([[tcx, chin + 0.05 * HH], [tcx + s * 0.9 * T.a, chin], [tcx + s * 0.5 * T.a, chin + 0.42 * HH]], shade("#c8a26a", 0.82), 2 * u);
        p.band([[tcx - 1.4 * T.a, chin + 0.72 * HH], [tcx + 1.4 * T.a, chin + 0.72 * HH]], "#8a6a3a", 0.07 * HH, 1.6 * u);
        for (let i = 0; i < 3; i++) for (const s of [-1, 1]) p.dot(tcx + s * 0.32 * T.a, chin + 0.5 * HH + i * 0.22 * HH, 2.6 * u, "#4a3420");
        hatchC(p, tp, "rgba(60,40,20,0.16)", 8, 0.8, 1.4); }); },
    afterHead: (c) => { const u = c.u, L = c.arms[0]?.pts[2], R = c.arms[1]?.pts[2];
      if (st.mag && L) { const x = L[0] + 26 * u, y = L[1] - 22 * u; p.band([[L[0], L[1]], [x, y]], "#5a3a1a", 4 * u, 1 * u, "round");
        const g = p.g; g.save(); g.globalAlpha = 0.35; p.ell(x - 14 * u, y - 8 * u, 15 * u, 15 * u, "#bfe6ff", 0); g.restore(); p.ell(x - 14 * u, y - 8 * u, 15 * u, 15 * u, null, 3.4 * u); p.arc(x - 18 * u, y - 12 * u, 8 * u, 8 * u, 200, 260, 2.2 * u, "#ffffff"); }
      if (R && st.wag != null) { const a = -1.57 + 0.45 * Math.sin(st.wag * 6.28); p.stroke([[R[0], R[1]], [R[0] + 14 * u * Math.cos(a), R[1] + 14 * u * Math.sin(a)]], 3 * u); }
      for (const H of [R, L]) if (H) { p.dot(H[0], H[1], 7.8 * u, "rgba(236,230,220,0.55)"); p.dot(H[0], H[1], 5.8 * u); } },
    headExtra: (c) => { const { cx, crown, HH, u, W } = c, yb = crown + 0.24 * HH;   // fedora
      p.ell(cx, yb, 0.62 * W, 0.07 * HH, "#4a3a2e", 3 * u); p.poly([[cx - 0.36 * W, yb], [cx - 0.3 * W, yb - 0.3 * HH], [cx, yb - 0.24 * HH], [cx + 0.3 * W, yb - 0.3 * HH], [cx + 0.36 * W, yb]], "#5a4636", 3.4 * u);
      p.band([[cx - 0.35 * W, yb - 0.05 * HH], [cx + 0.35 * W, yb - 0.05 * HH]], "#2a2020", 0.06 * HH, 0); } });
};

// ---------- suspects ----------
/** the grey puff-cloud suspect (500 x 600): placard "धुवाँ", st: { q (a ? above), shrug 0..1, expr "worry"|"grin"|"sly", look, t } */
export const drawCloudT = (p, st = {}) => { const g = p.g, t = st.t ?? 0, sh = st.shrug ?? 0, cx = 250, cy = 230;
  // stick arms (behind the placard when low, up and out when it shrugs)
  for (const s of [-1, 1]) { const S = [cx + s * 95, cy + 60], H = [cx + s * (120 + 60 * sh), cy + 140 - 170 * sh]; p.stroke([S, [cx + s * (140 + 20 * sh), cy + 110 - 60 * sh], H], 9); p.dot(H[0], H[1], 13); }
  const puffs = [[-120, 20, 70], [-60, -50, 85], [30, -70, 95], [110, -20, 78], [125, 50, 62], [40, 60, 80], [-60, 60, 78]];
  for (const [dx, dy, r] of puffs) p.ell(cx + dx + 3 * Math.sin(t * 6.28 + dx), cy + dy, r, r * 0.9, "#c9ccd6", 9);
  for (const [dx, dy, r] of puffs) p.ell(cx + dx + 3 * Math.sin(t * 6.28 + dx), cy + dy, r - 9, r * 0.9 - 9, "#c9ccd6", 0);
  p.ell(cx - 40, cy - 60, 40, 26, "rgba(255,255,255,0.45)", 0);
  const lk = (st.look ?? 0) * 8;
  for (const s of [-1, 1]) { p.ell(cx + s * 38, cy - 6, 20, 24, "#ffffff", 6); p.dot(cx + s * 38 + lk, cy, 9);
    const worry = (st.expr ?? "worry") === "worry"; p.stroke([[cx + s * 18, cy - 44 + (worry ? -8 : 6)], [cx + s * 58, cy - 44 + (worry ? 6 : -6)]], 9); }
  if ((st.expr ?? "worry") === "grin") p.arc(cx, cy + 40, 30, 14, 10, 170, 8); else { const pts = []; for (let i = 0; i <= 10; i++) pts.push([cx - 28 + i * 5.6, cy + 46 + 5 * Math.sin(i * 1.4)]); p.stroke(pts, 7); }
  // the placard on a string
  if (st.placard !== false) { const py = 420 + 30 * sh; p.stroke([[cx - 60, cy + 70], [cx - 90, py]], 4); p.stroke([[cx + 60, cy + 70], [cx + 90, py]], 4);
    p.poly([[cx - 150, py], [cx + 150, py], [cx + 150, py + 130], [cx - 150, py + 130]], "#f4efe6", 8); txt(g, "धुवाँ", cx, py + 92, 78, "#2a2a34"); }
  if (st.q) drawQ(p, cx + 150, cy - 140, 110, "#ffffff"); };
/** the THC suspect (500 x 700): a sly purple hexagon molecule with a chain tail, holding a "THC" placard. st: { expr, glint -1..1, t, hop } */
export const drawThcT = (p, st = {}) => { const g = p.g, cx = 250, cy = 250, t = st.t ?? 0, R = 120;
  for (const s of [-1, 1]) { p.stroke([[cx + s * 40, cy + 110], [cx + s * 55, 560], [cx + s * 80, 640]], 9); p.stroke([[cx + s * 80, 640], [cx + s * 110, 640]], 10); }
  const hex = []; for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.52 + 0.05 * Math.sin(t * 6.28); hex.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); }
  const tail = []; for (let i = 0; i < 5; i++) tail.push([cx + R + 20 + i * 34, cy + 30 + (i % 2 ? 26 : -4)]);
  p.stroke([[cx + R * 0.87, cy + 30], ...tail], 16, INK); p.stroke([[cx + R * 0.87, cy + 30], ...tail], 9, "#9a6ae0");
  p.poly(hex, "#8a5ad8", 10); p.clip(hex, () => hatchC(p, hex, "rgba(255,255,255,0.12)", 9, 0.7, 2));
  const inner = hex.map(([x, y]) => [cx + (x - cx) * 0.66, cy + (y - cy) * 0.66]); p.poly(inner, null, 5);
  for (const s of [-1, 1]) { p.ell(cx + s * 34, cy - 10, 18, 14, "#ffffff", 5); p.dot(cx + s * 34 - 6, cy - 6, 7); p.stroke([[cx + s * 14, cy - 34 + (s < 0 ? 4 : -6)], [cx + s * 56, cy - 40 + (s < 0 ? -4 : 6)]], 8); }
  p.arc(cx + 6, cy + 30, 30, 14, 10, 150, 8);
  // arms hold the placard up in front of the legs
  for (const s of [-1, 1]) { p.stroke([[cx + s * 100, cy + 60], [cx + s * 130, cy + 150], [cx + s * 115, 440]], 9); p.dot(cx + s * 115, 440, 12); }
  p.poly([[cx - 160, 410], [cx + 160, 410], [cx + 160, 540], [cx - 160, 540]], "#f4efe6", 8); txt(g, "THC", cx, 505, 104, "#c8283a");
  const gl = st.glint ?? -1; if (gl >= 0) { g.save(); p.path([[cx - 160, 410], [cx + 160, 410], [cx + 160, 540], [cx - 160, 540]], true); g.clip(); const x = cx - 220 + 440 * gl, gr = g.createLinearGradient(x - 60, 0, x + 60, 0);
    gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, "rgba(255,255,255,0.85)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(cx - 160, 410, 320, 130); g.restore(); } };
/** the lineup wall (900 x 780): slate wall, height lines + numbers, header "सन्दिग्ध" */
export const drawLineupT = (p) => { const g = p.g; p.poly([[0, 0], [900, 0], [900, 780], [0, 780]], "#3c4c62", 0);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${rndT(i) > 0.5 ? "255,255,255" : "0,0,0"},0.05)`; g.beginPath(); g.arc(rndT(i, 2) * 900, rndT(i, 3) * 780, 10 + 30 * rndT(i, 4), 0, 6.3); g.fill(); }
  for (let k = 0; k <= 7; k++) { const y = 740 - k * 80; p.stroke([[60, y], [900, y]], k % 2 ? 3 : 6, "rgba(240,236,226,0.75)"); if (k % 2 === 0) txt(g, ["०", "", "२", "", "४", "", "६", ""][k] + (k ? "'" : ""), 34, y + 14, 38, "#f0ece2"); }
  p.poly([[250, 8], [650, 8], [650, 90], [250, 90]], "#c8283a", 6); txt(g, "सन्दिग्ध", 450, 72, 62, "#fff2c8"); };
/** a spotlight pool on the wall (400 x 400), additive */
export const drawPoolT = (p, col = "255,236,190") => { const g = p.g, gr = g.createRadialGradient(200, 200, 0, 200, 200, 196); gr.addColorStop(0, `rgba(${col},0.6)`); gr.addColorStop(0.55, `rgba(${col},0.32)`); gr.addColorStop(0.8, `rgba(${col},0.08)`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(0, 0, 400, 400); };

// ---------- the body cut-away (1000 x 1780): an X-ray of the friend; a widening wave runs from the heart out along the artery
// tree (to the eyes and arms), blood cells speed up, THC docks onto receptors; the blood-pressure dial sits below (1300-1760) ----------
const crT = (pts, per = 6) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
  for (let k = 0; k < per; k++) { const u = k / per, c = (a, b, cc, d) => 0.5 * (2 * b + (-a + cc) * u + (2 * a - 5 * b + 4 * cc - d) * u * u + (-a + 3 * b - 3 * cc + d) * u * u * u); out.push([c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])]); } }
  out.push(pts[pts.length - 1]); return out; };
const HEART_T = [452, 760], EYE_LT = [432, 330], EYE_RT = [568, 330];
const SIL_T = (() => { const pts = []; for (let a = 107; a <= 433; a += 6) { const r = a * Math.PI / 180; pts.push([500 + 185 * Math.cos(r), 320 + 185 * Math.sin(r)]); }
  const R = [[556, 505], [562, 545], [700, 575], [792, 618], [838, 722], [862, 900], [878, 1130], [818, 1152], [800, 960], [776, 805], [762, 1195]];
  return [...pts, ...R, ...R.slice().reverse().map(([x, y]) => [1000 - x, y])]; })();
const VESS2_T = (() => { const out = [], hy = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const path = (raw, w0, w1, d0, depth, seed, smooth = true) => { const pts = smooth ? crT(raw, 5) : raw, ds = [d0];
    for (let i = 1; i < pts.length; i++) ds.push(ds[i - 1] + hy(pts[i], pts[i - 1]));
    out.push({ pts, w0, w1, ds, depth }); if (depth >= 3) return;
    const step = [70, 46, 30][depth]; let acc = 0, side = rndT(seed, 2) > 0.5 ? 1 : -1;
    for (let i = 2; i < pts.length - 1; i++) { acc += hy(pts[i], pts[i - 1]); if (acc < step) continue; acc = 0; seed += 7;
      if (rndT(seed, 3) > [0.8, 0.7, 0.6][depth]) continue;
      const dir = Math.atan2(pts[i + 1][1] - pts[i - 1][1], pts[i + 1][0] - pts[i - 1][0]); side = -side; let ang = dir + side * (0.55 + 0.5 * rndT(seed, 4));
      const L = [[80, 150], [45, 85], [22, 40]][depth], len = L[0] + (L[1] - L[0]) * rndT(seed, 5), w = w0 + (w1 - w0) * i / pts.length, br = [pts[i]];
      for (let k = 1; k <= 4; k++) { ang += (rndT(seed + k, 6) - 0.5) * 0.5; const q0 = br[k - 1]; br.push([q0[0] + len / 4 * Math.cos(ang), q0[1] + len / 4 * Math.sin(ang)]); }
      path(br, w * 0.55, Math.max(1.6, w * 0.2), ds[i], depth + 1, seed * 3 + i, true); } };
  path([[470, 712], [478, 650], [500, 612]], 26, 24, 0, 0, 11);                                                   // aortic arch
  path([[488, 612], [480, 560], [470, 505], [462, 450], [452, 398], [440, 340], [450, 250], [470, 175]], 17, 5, 60, 0, 21);   // left carotid -> scalp
  path([[512, 612], [520, 560], [530, 505], [538, 450], [548, 398], [560, 340], [550, 250], [530, 175]], 17, 5, 60, 0, 31);   // right carotid
  path([[458, 440], [442, 400], [434, 362]], 8, 4, 225, 2, 41); path([[542, 440], [558, 400], [566, 362]], 8, 4, 225, 2, 43); // to the eyes
  path([[480, 612], [380, 596], [270, 625], [208, 700], [185, 850], [170, 1000], [160, 1110]], 18, 6, 50, 0, 51);    // left arm
  path([[520, 612], [620, 596], [730, 625], [792, 700], [815, 850], [830, 1000], [840, 1110]], 18, 6, 50, 0, 61);    // right arm
  path([[470, 800], [482, 880], [494, 980], [500, 1080], [500, 1190]], 22, 12, 40, 0, 71);                          // descending aorta
  return out; })();
const LMAX_T = Math.max(...VESS2_T.map((v) => v.ds[v.ds.length - 1]));
const DOCKS_T = [[466, 520], [536, 470], [300, 612], [700, 612], [200, 760], [812, 790], [492, 930], [452, 420]];
export const drawBodyT = (p, st = {}) => { const g = p.g, op = st.open ?? 0, t = st.t ?? 0, hk = st.hook ?? 0, W = op * (LMAX_T + 220) - 60;
  const kAt = (d) => Math.max(0, Math.min(1, (W - d) / 160)), kk = (k) => k * k * (3 - 2 * k);
  // X-ray backdrop: navy radial, grid, a slow scan band
  const bg = g.createRadialGradient(500, 700, 80, 500, 800, 1300); bg.addColorStop(0, "#14386a"); bg.addColorStop(1, "#040b18"); g.fillStyle = bg; g.fillRect(0, 0, 1000, 1780);
  g.strokeStyle = "rgba(120,190,255,0.07)"; g.lineWidth = 2; for (let x = 0; x <= 1000; x += 62) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1780); g.stroke(); } for (let y = 0; y <= 1780; y += 62) { g.beginPath(); g.moveTo(0, y); g.lineTo(1000, y); g.stroke(); }
  { const sy = ((t * 1.4) % 1) * 1300, sb = g.createLinearGradient(0, sy - 60, 0, sy + 60); sb.addColorStop(0, "rgba(120,220,255,0)"); sb.addColorStop(0.5, "rgba(120,220,255,0.10)"); sb.addColorStop(1, "rgba(120,220,255,0)"); g.fillStyle = sb; g.fillRect(0, sy - 60, 1000, 120); }
  // the friend as an X-ray silhouette: translucent body, cyan rim, fringe + hoodie strings as hints
  p.poly(SIL_T, "rgba(150,205,255,0.10)", 0); g.save(); g.shadowColor = "rgba(120,210,255,0.8)"; g.shadowBlur = 18; p.poly(SIL_T, null, 0); p.stroke([...SIL_T, SIL_T[0]], 7, "#8fd0ff"); g.restore();
  p.clip(SIL_T, () => hatchC(p, SIL_T, "rgba(160,215,255,0.06)", 14, 0.7, 2));
  p.arc(500, 528, 120, 34, 0, 180, 5, "rgba(143,208,255,0.5)"); for (const s of [-1, 1]) p.stroke([[500 + s * 30, 556], [500 + s * 34, 640]], 4, "rgba(220,240,255,0.35)");
  // the eyes: they redden when the wave arrives
  const eyeK = kk(kAt(290));
  for (const [ex, ey] of [EYE_LT, EYE_RT]) { p.ell(ex, ey, 46, 34, mix("#f4f8ff", "#ff8088", 0.8 * eyeK), 6, 0, 360); p.clip([[ex - 46, ey - 34], [ex + 46, ey - 34], [ex + 46, ey + 34], [ex - 46, ey + 34]], () => {
      if (eyeK > 0.05) for (let i = 0; i < 6; i++) { const a = i * 1.05; p.stroke([[ex + 44 * Math.cos(a), ey + 32 * Math.sin(a)], [ex + 26 * Math.cos(a + 0.15), ey + 18 * Math.sin(a + 0.15)]], 2.4, `rgba(200,20,40,${(0.9 * eyeK).toFixed(2)})`); } });
    p.ell(ex, ey + 2, 15, 15, INK, 0); }
  // vessels: glow underlay, dark rim, red body, bright core; width grows where the wave has passed
  const wOf = (v, i) => (v.w0 + (v.w1 - v.w0) * i / (v.pts.length - 1)) * (1 + 0.85 * kk(kAt(v.ds[i])));
  g.save(); p.path(SIL_T, true); g.clip(); g.lineCap = "round"; g.lineJoin = "round";
  const layer = (fn) => { for (const v of VESS2_T) for (let i = 0; i < v.pts.length - 1; i++) fn(v, i, wOf(v, i)); };
  layer((v, i, w) => { const k = kAt(v.ds[i]); if (k <= 0.02 || v.depth > 1) return; g.strokeStyle = `rgba(255,60,80,${(0.18 * k).toFixed(3)})`; g.lineWidth = w * 2.6; g.beginPath(); g.moveTo(...v.pts[i]); g.lineTo(...v.pts[i + 1]); g.stroke(); });
  layer((v, i, w) => { g.strokeStyle = "#4a0812"; g.lineWidth = w + (v.depth ? 2.5 : 5); g.beginPath(); g.moveTo(...v.pts[i]); g.lineTo(...v.pts[i + 1]); g.stroke(); });
  layer((v, i, w) => { g.strokeStyle = mix("#c41e32", "#ff3a4e", 0.6 * kAt(v.ds[i])); g.lineWidth = w; g.beginPath(); g.moveTo(...v.pts[i]); g.lineTo(...v.pts[i + 1]); g.stroke(); });
  layer((v, i, w) => { if (v.depth > 1 || w < 6) return; g.strokeStyle = "rgba(255,170,175,0.55)"; g.lineWidth = w * 0.26; const o = -w * 0.18; g.beginPath(); g.moveTo(v.pts[i][0] + o, v.pts[i][1]); g.lineTo(v.pts[i + 1][0] + o, v.pts[i + 1][1]); g.stroke(); });
  g.restore();
  // blood cells streaming along the bigger vessels (faster where open)
  for (const [vi, v] of VESS2_T.entries()) { if (v.depth > 1) continue; const n = v.pts.length - 1, cnt = v.depth ? 3 : 7;
    for (let c = 0; c < cnt; c++) { const u = (t * (0.9 + 1.6 * op) * (v.depth ? 1.4 : 1) + c / cnt + vi * 0.137) % 1, x = u * n, j = Math.min(n - 1, Math.floor(x)), fr = x - j, w = wOf(v, j);
      const px = v.pts[j][0] + (v.pts[j + 1][0] - v.pts[j][0]) * fr, py = v.pts[j][1] + (v.pts[j + 1][1] - v.pts[j][1]) * fr; if (w < 7) continue;
      p.ell(px, py, 0.34 * w, 0.26 * w, "#ff5a68", 0); p.ell(px, py, 0.14 * w, 0.1 * w, "#b01428", 0); } }
  // width arrows on three main vessels while they widen
  for (const [x, y, a] of [[468, 520, 0], [812, 790, 0.15], [494, 960, 0]]) { const k = kk(kAt(Math.hypot(x - HEART_T[0], y - HEART_T[1]) * 1.15)); if (k < 0.05) continue;
    g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = Math.min(1, k * 1.5) * (op < 1 ? 1 : 0.8); const L = 26 + 30 * k;
    for (const s of [-1, 1]) { p.stroke([[s * 14, 0], [s * L, 0]], 6, "#ffffff"); p.poly([[s * (L + 14), 0], [s * L, -10], [s * L, 10]], "#ffffff", 0); } g.restore(); }
  // the heart (pulses faster as the vessels open)
  { const pu = 1 + 0.07 * Math.max(0, Math.sin(t * 6.28 * (4 + 3 * op))) ** 4; g.save(); g.translate(...HEART_T); g.scale(pu, pu); g.rotate(-0.25);
    const hp = [[0, 46], [-62, -6], [-58, -46], [-24, -60], [0, -36], [24, -60], [58, -46], [62, -6]]; p.poly(crT([...hp, hp[0]], 4), "#e0263a", 7); p.ell(-24, -30, 14, 10, "rgba(255,200,205,0.6)", 0); g.restore(); }
  // receptors on the vessel walls + THC molecules docking onto them
  for (const [i, [x, y]] of DOCKS_T.entries()) { const dk = Math.max(0, Math.min(1, hk * 1.5 - i * 0.07));
    p.arc(x + 14, y, 9, 9, 270, 450, 4, "#7ff0ff");
    if (hk <= 0) continue; const sx = i % 2 ? 1080 : -80, sy = 140 + i * 150, e = 1 - (1 - dk) ** 3, mx = sx + (x + 26 - sx) * e, my = sy + (y - sy) * e + 24 * Math.sin(Math.PI * e) * (i % 2 ? -1 : 1);
    const hx = []; for (let m = 0; m < 6; m++) hx.push([mx + 17 * Math.cos(m * 1.047 + t * 3), my + 17 * Math.sin(m * 1.047 + t * 3)]); p.poly(hx, "#a678ff", 4);
    if (dk >= 1) { const ring = (hk * 1.5 - i * 0.07 - 1) * 4; if (ring < 1) { g.save(); g.globalAlpha = 1 - ring; p.arc(mx, my, 20 + 40 * ring, 20 + 40 * ring, 0, 360, 4, "#e0d4ff"); g.restore(); } } }
  // the blood-pressure dial (sphygmomanometer): label under the pivot, never under the arc
  const gx = 500, gy = 1545, bp = st.bp ?? 1, R0 = 165;
  p.poly([[300, 1320], [700, 1320], [700, 1760], [300, 1760]], "#1a2a44", 8);
  p.ell(gx, gy, R0 + 30, R0 + 30, "#c8ccd4", 9); p.ell(gx, gy, R0 + 12, R0 + 12, "#f4efe4", 6);
  p.arc(gx, gy, R0 - 14, R0 - 14, 180, 300, 20, "#5ab06a"); p.arc(gx, gy, R0 - 14, R0 - 14, 300, 335, 20, "#e8b83a"); p.arc(gx, gy, R0 - 14, R0 - 14, 335, 360, 20, "#e0453a");
  for (let i = 0; i <= 12; i++) { const a = Math.PI + i * Math.PI / 12; p.stroke([[gx + (R0 - 46) * Math.cos(a), gy + (R0 - 46) * Math.sin(a)], [gx + (R0 - 30) * Math.cos(a), gy + (R0 - 30) * Math.sin(a)]], i % 3 ? 3 : 6); }
  txt(g, "रक्तचाप", gx, gy + 96, 50, "#2a2a34");
  const na = Math.PI + (0.1 + 0.78 * bp) * Math.PI; p.stroke([[gx - 22 * Math.cos(na), gy - 22 * Math.sin(na)], [gx + (R0 - 24) * Math.cos(na), gy + (R0 - 24) * Math.sin(na)]], 10, "#c8283a"); p.ell(gx, gy, 18, 18, "#2a2a34", 0);
  p.band([[gx + R0 + 26, gy + 40], [gx + R0 + 40, gy + 120], [gx + R0 - 10, gy + 190]], "#3a3a44", 12, 3, "round");
  if ((st.arrow ?? 0) > 0) { g.save(); g.globalAlpha = st.arrow; p.poly([[606, 1586], [630, 1586], [630, 1616], [646, 1616], [618, 1650], [590, 1616], [606, 1616]], "#e0453a", 4); g.restore(); } };

// ---------- the eye surface XCU (1000 x 1780): tiny vessels fill with red, spreading like a map ----------
const VEINS_T = (() => { const out = []; const grow = (x, y, a, len, w, d, seed) => { let px = x, py = y; const pts = [[x, y]];
    for (let i = 0; i < len; i++) { a += (rndT(seed + i, 3) - 0.5) * 0.7; px += 26 * Math.cos(a); py += 26 * Math.sin(a); pts.push([px, py]);
      if (d < 2 && i > 1 && rndT(seed + i, 5) > 0.62) grow(px, py, a + (rndT(seed + i, 7) > 0.5 ? 0.8 : -0.8), Math.max(2, len - i - 2), w * 0.62, d + 1, seed * 7 + i); }
    out.push({ pts, w, d }); };
  for (let r = 0; r < 11; r++) { const a = r * 0.571 + 0.2, x = 500 + 380 * Math.cos(a), y = 880 + 300 * Math.sin(a); grow(x, y, a + Math.PI + (rndT(r, 9) - 0.5) * 0.5, 8, 9, 0, r * 13 + 1); }
  return out; })();
export const drawEyeT = (p, st = {}) => { const g = p.g, fill = st.fill ?? 0, fl = st.flash ?? 0, lk = st.look ?? 0;
  g.fillStyle = "#f4f3ef"; g.fillRect(0, 0, 1000, 1780); const sg = g.createRadialGradient(500, 880, 300, 500, 880, 1100); sg.addColorStop(0, "rgba(0,0,0,0)"); sg.addColorStop(1, "rgba(60,50,70,0.35)"); g.fillStyle = sg; g.fillRect(0, 0, 1000, 1780);
  hatchC(p, [[0, 0], [1000, 0], [1000, 1780], [0, 1780]], "rgba(36,23,38,0.05)", 14, 0.75, 2);
  taper(p, [170, 400], [820, 360], 70, 30);                                     // the brow
  const E = []; for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283; E.push([500 + 410 * Math.cos(a), 880 + 330 * Math.sin(a)]); }
  p.poly(E, mix("#ffffff", "#ff7f86", Math.min(1, 0.45 * fill + 0.55 * fl)), 0);
  p.clip(E, () => { for (const v of VEINS_T) { const n = v.pts.length - 1, lim = Math.min(n, Math.round(n * Math.min(1, fill * 1.25 - v.d * 0.12))); if (lim < 1) continue;
      p.stroke(v.pts.slice(0, lim + 1), v.w * (0.8 + 0.5 * fill), "#c81e2c"); }
    if (fl > 0) { g.save(); g.globalAlpha = 0.5 * fl; g.fillStyle = "#e0303e"; g.fillRect(0, 0, 1000, 1780); g.restore(); }
    p.ell(500 + 40 * lk, 900, 150, 150, "#4a2a1e", 0); p.ell(500 + 40 * lk, 900, 82, 82, INK, 0);
    g.fillStyle = "rgba(36,23,38,0.18)"; g.fillRect(0, 550, 1000, 70); });
  p.poly(E, null, 18); p.arc(500, 880, 420, 345, 195, 345, 30); };

// ---------- thought bubbles with icons (500 x 460): "tired", "burn", "inside"; cross 0..1 draws a red X ----------
export const drawIconBubT = (p, kind, cross = 0) => { const g = p.g;
  for (const [x, y, r] of [[110, 430, 14], [150, 395, 22]]) p.ell(x, y, r, r, "#ffffff", 6);
  const B = []; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; B.push([260 + (205 + 14 * Math.sin(i * 1.57)) * Math.cos(a), 190 + (160 + 12 * Math.sin(i * 1.57)) * Math.sin(a)]); } p.poly(B, "#ffffff", 8);
  if (kind === "tired") { p.ell(260, 200, 90, 62, "#ffffff", 9); p.ell(260, 206, 34, 34, INK, 0); p.poly([[168, 200], [352, 200], [352, 130], [168, 130]], "#ffffff", 0); p.stroke([[166, 200], [354, 200]], 10);
    for (let k = 0; k < 3; k++) txt(g, "z", 380 + k * 22, 140 - k * 30, 40 + k * 12, "#4a5aa8"); }
  if (kind === "burn") { p.ell(250, 210, 88, 66, "#ffffff", 9); p.ell(250, 214, 32, 32, INK, 0); g.save(); g.translate(360, 140); g.scale(0.5, 0.5); g.translate(-100, -214); drawFlameP(p, 0.3, 1); g.restore();
    p.poly([[205, 286], [218, 318], [205, 334], [192, 318]], "#9fd4ff", 4); }
  if (kind === "inside") { p.band([[160, 270], [230, 250], [280, 190], [330, 170]], "#e23a48", 22, 5, "round");      // heart -> vessel -> a red eye
    g.save(); g.translate(150, 270); p.poly([[0, 30], [-44, -8], [-40, -38], [-14, -44], [0, -26], [14, -44], [40, -38], [44, -8]], "#e0303e", 6); g.restore();
    p.ell(355, 160, 78, 58, "#ff9aa0", 8); for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; p.stroke([[355 + 74 * Math.cos(a), 160 + 54 * Math.sin(a)], [355 + 44 * Math.cos(a + 0.12), 160 + 32 * Math.sin(a + 0.12)]], 4, "#cc1e2c"); }
    p.ell(355, 162, 26, 26, INK, 0); }
  if (cross > 0) { const k1 = Math.min(1, cross * 2), k2 = Math.max(0, cross * 2 - 1); p.stroke([[110, 70], [110 + 300 * k1, 70 + 250 * k1]], 22, "#e0453a"); if (k2 > 0) p.stroke([[410, 70], [410 - 300 * k2, 70 + 250 * k2]], 22, "#e0453a"); } };
/** the "@" tag chip that flies to the friend (420 x 200) */
export const drawTagT = (p) => { p.poly([[20, 30], [400, 30], [400, 170], [20, 170]], "#24408E", 8); txt(p.g, "@साथी", 210, 128, 84, "#ffffff"); };
