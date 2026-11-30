// ================= "चिया र सुट्टा" (chiya) cast, Nepali; appended after pope.js (same module scope: seatedP, drawPuffP, drawFlameP, drawZP ...) =================
// Rules (scripts/chiya.md): harm-reduction tone, never glamour: the cigarette is a small prop (white stick, orange tip, a thin
// grey wisp), no lighting ritual, no brands or packs, no children. Generic Nepali bean-heads in dhaka topi. Suffix C on every name.

const rndC = (i, s = 1) => { const x = Math.sin(i * 61.7 + s * 23.9) * 43758.5453; return x - Math.floor(x); };
const TEA = "#b8692a", TEAD = "#8a4a1a", GLASSC = "rgba(225,240,250,0.55)";

// ---------- faces + poses ----------
FACE.blissC = { eye: ["happy", "happy"], brow: [-3, -2], mouth: "smile" };
FACE.wideC = { eye: ["shock", "shock"], brow: [-6, -4], mouth: "wave" };
FACE.rollC = { eye: ["lid", "lid"], brow: [2, -4], mouth: "frown" };
FACE.pointC = { eye: ["dot", "dot"], brow: [-2, -3], mouth: "grin" };
const LEG_C = 152;                                                                             // bench 0.45 m: hips sit on it
POSES.sipC = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.12 * c.T.a + 14 * c.u, S[1] + 0.3 * c.HH], [c.tcx + 0.17 * c.W, c.chin - 0.12 * c.HH]], front: true }]; };
POSES.glassC = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.06 * c.T.a + 8 * c.u, S[1] + 0.45 * c.HH], [c.tcx + 0.42 * c.T.a, c.chin + 0.62 * c.HH]], front: true }]; };
POSES.raiseC = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.25 * c.T.a + 18 * c.u, S[1] + 0.34 * c.HH], [c.tcx + 0.95 * c.T.a + 6 * c.u, c.chin + 0.04 * c.HH]], front: true }]; };
POSES.cigLowC = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.06 * c.T.a - 8 * c.u, S[1] + 0.45 * c.HH], [c.tcx - 0.42 * c.T.a, c.chin + 0.66 * c.HH]], front: true }, { pts: c.hang(1, 0), front: false }]; };
POSES.cigUpC = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.12 * c.T.a - 14 * c.u, S[1] + 0.3 * c.HH], [c.tcx - 0.17 * c.W, c.chin - 0.1 * c.HH]], front: true }, { pts: c.hang(1, 0), front: false }]; };
POSES.flickC = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.25 * c.T.a - 30 * c.u, S[1] - 0.1 * c.HH], [c.tcx - 1.3 * c.T.a - 64 * c.u, S[1] - 0.5 * c.HH]], front: false }, { pts: c.hang(1, 0), front: false }]; };
POSES.phoneOutC = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.15 * c.T.a + 16 * c.u, S[1] + 0.34 * c.HH], [c.tcx + 0.7 * c.T.a + 6 * c.u, c.chin + 0.48 * c.HH]], front: true }]; };
POSES.pourC = (c) => { const S = c.sh(1), L = c.sh(-1); return [{ pts: [L, [c.tcx - 1.15 * c.T.a - 12 * c.u, L[1] + 0.42 * c.HH], [c.tcx - 0.8 * c.T.a - 20 * c.u, c.torsoBot - 0.1 * c.HH]], front: true },
  { pts: [S, [c.tcx + 1.2 * c.T.a + 22 * c.u, S[1] - 0.2 * c.HH], [c.tcx + 1.0 * c.T.a + 26 * c.u, S[1] - 0.62 * c.HH]], front: true }]; };
POSES.puppetC = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.2 * c.T.a - 20 * c.u, S[1] - 0.3 * c.HH], [c.tcx - 1.0 * c.T.a - 22 * c.u, S[1] - 0.85 * c.HH]], front: false }, { pts: c.hang(1, 0), front: false }]; };

/** blend each arm on its own: L = [pose a, pose b, k] (uses the poses' left arm), R = same for the right arm */
const armMixC = (L, R) => (ctx) => { const c = { ...ctx, t: 0 }; c.sh = (side) => [ctx.tcx + side * 0.85 * ctx.T.a, ctx.chin + 0.12 * ctx.HH];
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  for (const [spec, i] of [[L, 0], [R, 1]]) { const A = POSES[spec[0]](c)[i], B = POSES[spec[1]](c)[i], k = spec[2];
    ctx.arms[i] = { pts: A.pts.map((q, j) => lerp(q, B.pts[j], k)), front: k > 0.5 ? B.front : A.front }; } };
// ---------- small props in the hands ----------
/** the classic small chiya glass: clear, tea level 0..1, steam phase (-1 = none) */
const glassAtC = (p, x, y, u, level = 0.8, steam = -1, tilt = 0) => { const g = p.g; g.save(); g.translate(x, y); g.rotate(tilt);
  const w0 = 13 * u, w1 = 10 * u, h = 30 * u, top = -h + 6 * u, lv = top + h * (1 - level);
  if (level > 0.02) p.poly([[-w1 + 1 * u, 6 * u], [w1 - 1 * u, 6 * u], [w0 - 1.2 * u - (w0 - w1) * (6 * u - lv) / h * 0, lv], [-w0 + 1.2 * u, lv]], TEA, 0);
  if (level > 0.02) p.ell(0, lv, w0 - 1.5 * u, 2.4 * u, "#d08a44", 0);
  p.poly([[-w1, 6 * u], [w1, 6 * u], [w0, top], [-w0, top]], GLASSC, 2.2 * u);
  p.stroke([[-w0 + 3 * u, top + 3 * u], [-w1 + 3 * u, 2 * u]], 1.6 * u, "rgba(255,255,255,0.8)");
  g.restore();
  if (steam >= 0) for (let i = 0; i < 3; i++) { const t = (steam + i / 3) % 1, sx = x + (i - 1) * 6 * u + 5 * u * Math.sin(t * 6 + i), sy = y - 26 * u - 40 * u * t;
    g.save(); g.globalAlpha = 0.6 * Math.sin(Math.PI * t); p.stroke([[sx, sy], [sx + 4 * u * Math.sin(t * 9), sy - 10 * u]], 3.2 * u, "#ffffff"); g.restore(); } };
/** a plain white cigarette with an orange tip and a thin grey wisp (no brand, no glamour) */
const cigAtC = (p, x, y, u, ang = -0.4, wisp = 0) => { const g = p.g; g.save(); g.translate(x, y); g.rotate(ang);
  p.band([[-4 * u, 0], [22 * u, 0]], "#f6f2ea", 3.6 * u, 1 * u, "butt"); p.band([[-4 * u, 0], [2 * u, 0]], "#d8a86a", 3.6 * u, 1 * u, "butt"); p.ell(22.5 * u, 0, 2.2 * u, 2.4 * u, "#ff7a2a", 0); g.restore();
  if (wisp > 0) { const tx = x + 22 * u * Math.cos(ang), ty = y + 22 * u * Math.sin(ang); g.save(); g.globalAlpha = 0.45 * wisp;
    const pts = []; for (let i = 0; i < 12; i++) pts.push([tx + 5 * u * Math.sin(i * 0.7 + wisp * 6), ty - i * 4.5 * u]); p.stroke(pts, 2.2 * u, "#c8ccd4"); g.restore(); } };
const phoneAtC = (p, x, y, u, screen = "") => { p.poly([[x - 14 * u, y - 30 * u], [x + 14 * u, y - 30 * u], [x + 14 * u, y + 10 * u], [x - 14 * u, y + 10 * u]], "#22222c", 2.4 * u);
  p.poly([[x - 10 * u, y - 26 * u], [x + 10 * u, y - 26 * u], [x + 10 * u, y + 6 * u], [x - 10 * u, y + 6 * u]], "#8fd4ff", 0);
  if (screen) { txt(p.g, screen, x, y - 6 * u, 7 * u, "#17306a"); } };

// ---------- the two friends + the owner ----------
const WHITE_C = "#F4F3EF";
const FRIEND = { a: { jacket: "#e8dfc8", pants: "#3b3f52", boots: INK, skin: WHITE_C, hat: "hair", hair: "#1f1816", ref: true, build: "ref", vest: "#1f3a6a" },
                 b: { jacket: "#b23a30", pants: "#4a3a2e", boots: INK, skin: WHITE_C, hat: "hair", hair: "#241a17", moustache: "#241612", ref: true, build: "refStout", knit: true } };
/** pencil hatching clipped to a shape: the hand-drawn texture of the references */
const hatchC = (p, pts, col = "rgba(36,23,38,0.16)", gap = 9, ang = 0.7, w = 1.6) => p.clip(pts, () => { const g = p.g; g.save(); g.strokeStyle = col; g.lineWidth = w;
  for (let k = -1200; k < 1200; k += gap) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 1000 * Math.cos(ang), 1000 * Math.sin(ang) + 0); g.stroke(); } g.restore(); });
/** clothing detail: A's daura + navy waistcoat, B's cable-knit sweater */
const clothesC = (p, c, o) => { const { tcx, T, chin, HH, u, torsoBot, tp } = c;
  if (o.vest) { p.clip(tp, () => { for (const s of [-1, 1]) { const pts = [[tcx + s * 0.12 * T.a, chin + 0.02 * HH], [tcx + s * 1.3 * T.a, chin], [tcx + s * 1.3 * T.a, torsoBot + 0.1 * HH], [tcx + s * 0.1 * T.a, torsoBot + 0.1 * HH]];
      p.poly(pts, o.vest, 2 * u); hatchC(p, pts, "rgba(255,255,255,0.10)", 7, 0.9, 1.4); }
    for (let i = 0; i < 4; i++) p.dot(tcx + 0.16 * T.a, chin + 0.16 * HH + i * 0.16 * HH, 2.4 * u, "#e8b83a"); });
    p.stroke([[tcx - 0.08 * T.a, chin + 0.02 * HH], [tcx + 0.25 * T.a, chin + 0.3 * HH]], 1.6 * u, "rgba(36,23,38,0.45)"); }
  if (o.knit) p.clip(tp, () => { for (let k = -3; k <= 3; k++) { const x = tcx + k * 0.3 * T.a, pts = []; for (let j = 0; j < 14; j++) pts.push([x + (j % 2 ? 4 : -4) * u, chin + j * 0.075 * HH]); p.stroke(pts, 1.6 * u, "rgba(36,23,38,0.28)"); }
    p.band([[tcx - 1.3 * T.a, torsoBot - 0.05 * HH], [tcx + 1.3 * T.a, torsoBot - 0.05 * HH]], shade(o.jacket, 0.78), 0.1 * HH, 0); p.band([[tcx - 0.5 * T.a, chin + 0.03 * HH], [tcx + 0.5 * T.a, chin + 0.03 * HH]], shade(o.jacket, 0.78), 0.07 * HH, 0); });
  hatchC(p, tp, "rgba(36,23,38,0.10)", 10, 0.75, 1.4); };
const TOPI = { a: "#7a2f52", b: "#2f5a3a" };
/** st: { mode "sit"|"stand", pose:[a,b,k], expr, blink, look, facing, tilt, headTilt, glass 0..1 level (null = none), steam, cig 0..1 wisp (null = none), phone, bags, sweat, shake } */
export const drawFriendC = (p, who = "a", st = {}) => { const o = FRIEND[who], pose = st.pose ?? ["cigLowC", "glassC", 0], u0 = 2.36;
  const body = () => bodyFront(p, o, { mode: st.mode === "stand" ? "stand" : st.mode === "walk" ? "stroll" : "sit", phase: st.phase ?? 0, lift: 34, seed: who === "a" ? 2081 : 2082, expr: st.expr ?? "neutral", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0, tilt: st.tilt ?? 0, headTilt: st.headTilt ?? 0,
    armFn: st.L || st.R ? armMixC(st.L ?? ["hang", "hang", 0], st.R ?? ["hang", "hang", 0]) : armBlend(pose[0], pose[1], pose[2]),
    front: (c) => clothesC(p, c, o),
    afterHead: (c) => { const u = c.u, aR = c.arms[1], aL = c.arms[0], R = aR?.pts[2], L = aL?.pts[2];
      const nearFace = (a) => a && a.pts[2][1] < c.chin + 0.25 * c.HH;
      for (const a of [aR, aL]) if (nearFace(a)) p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]).slice(4), 3.4 * u, INK);       // the forearm reaching the mouth stays visible
      if (st.glass != null && R) glassAtC(p, R[0] + 4 * u, R[1] + 2 * u, u, st.glass, st.steam ?? -1, st.glassTilt ?? 0);
      if (st.cig != null && L) { const k = Math.max(0, Math.min(1, (c.chin + 0.6 * c.HH - L[1]) / (0.7 * c.HH))); cigAtC(p, L[0] - 1 * u, L[1] - 1 * u, u, Math.PI + 0.3 + (Math.PI / 2 - 0.6) * k, st.cig); }
      if (st.phone && R) phoneAtC(p, R[0], R[1], u, st.phone);
      for (const H of [R, L]) if (H) { p.dot(H[0], H[1], 7.8 * u, "rgba(236,230,220,0.55)"); p.dot(H[0], H[1], 5.8 * u); } },
    headExtra: (c) => { topi(p, c, TOPI[who]); if (st.sweat) sweat(p, c, st.sweat);
      if (st.bags) for (const s of [-1, 1]) { p.arc(c.cx + s * 13 * c.u, c.hc + 8 * c.u, 8 * c.u, 3 * c.u, 10, 170, 2.6 * c.u, "rgba(90,70,110,0.8)"); p.arc(c.cx + s * 13 * c.u, c.hc + 12 * c.u, 7 * c.u, 3 * c.u, 10, 170, 2 * c.u, "rgba(90,70,110,0.5)"); } } });
  if (st.mode === "stand" || st.mode === "walk") body(); else seatedP(p, o, LEG_C, 0.2, body); };
const OUT_OWNC = { jacket: "#cfdbe6", pants: "#3a3a44", boots: INK, skin: WHITE_C, hat: "hair", hair: "#2a2424", moustache: "#2a1d18", build: "refStout", ref: true };
/** the tea-stall owner, standing behind the counter. st: { pour 0..1 (kettle up, stream), expr, blink, pose } */
export const drawOwnerC = (p, st = {}) => { const pose = st.pose ?? ["pourC", "pourC", 0], pr = st.pour ?? 0;
  bodyFront(p, OUT_OWNC, { mode: "stand", lift: 30, seed: 2090, expr: st.expr ?? "smile", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0,
    armFn: armBlend(pose[0], pose[1], pose[2]),
    front: (c) => { const u = c.u, { tcx, T, HH, chin, torsoBot } = c;
      p.clip(c.tp, () => { for (let k = -6; k <= 6; k++) { p.stroke([[tcx + k * 0.22 * T.a, chin - 0.1 * HH], [tcx + k * 0.22 * T.a, torsoBot + 0.2 * HH]], 2.2 * u, "rgba(60,90,140,0.35)"); p.stroke([[tcx - 1.5 * T.a, chin + 0.1 * HH + k * 0.12 * HH], [tcx + 1.5 * T.a, chin + 0.1 * HH + k * 0.12 * HH]], 2.2 * u, "rgba(160,60,60,0.25)"); } });
      const ap = [[tcx - 0.7 * T.a, chin + 0.35 * HH], [tcx + 0.7 * T.a, chin + 0.35 * HH], [tcx + 0.85 * T.a, torsoBot + 0.4 * HH], [tcx - 0.85 * T.a, torsoBot + 0.4 * HH]];
      p.poly(ap, "#d8c49a", 2.2 * u); hatchC(p, ap, "rgba(90,60,30,0.18)", 8, 0.8, 1.4); p.ell(tcx + 0.2 * T.a, chin + 0.7 * HH, 9 * u, 6 * u, "rgba(140,80,30,0.35)", 0); p.ell(tcx - 0.3 * T.a, chin + 0.95 * HH, 6 * u, 4 * u, "rgba(140,80,30,0.3)", 0);
      const R = c.arms[1]?.pts[2], L = c.arms[0]?.pts[2]; if (!R || !L || pose[0] !== "pourC") return;
      // kettle up in the right hand, glass low in the left; the tea stream between them while pouring
      p.poly([[R[0] - 14 * u, R[1] - 4 * u], [R[0] + 14 * u, R[1] - 4 * u], [R[0] + 17 * u, R[1] + 22 * u], [R[0] - 17 * u, R[1] + 22 * u]], "#b8b8c0", 2.4 * u);
      p.band([[R[0] - 14 * u, R[1] + 6 * u], [R[0] - 30 * u, R[1] + 16 * u]], "#a8a8b0", 3.4 * u, 1 * u, "round");
      glassAtC(p, L[0] + 2 * u, L[1] + 4 * u, u, 0.2 + 0.6 * pr, -1);
      if (pr > 0 && pr < 1) { const a = [R[0] - 30 * u, R[1] + 16 * u], b = [L[0] + 2 * u, L[1] - 20 * u]; p.stroke([a, [(a[0] + b[0]) / 2 - 4 * u, (a[1] + b[1]) / 2], b], 3.2 * u, TEA); }
      p.dot(R[0], R[1], 5.5 * u); p.dot(L[0], L[1], 5.5 * u); },
    headExtra: (c) => topi(p, c, "#4a3a6a") });
};
/** a friendly stray dog, sitting and begging (500 x 500, soles at y 480). st: { wag phase, beg 0..1, tongue } */
export const drawDogC = (p, st = {}) => { const wg = Math.sin((st.wag ?? 0) * 6.28) * 14, bg = st.beg ?? 0, col = "#c89a5a";
  p.stroke([[330, 380], [380 + wg, 330 - 10 * Math.abs(Math.sin((st.wag ?? 0) * 6.28))]], 16, col);
  p.ell(260, 380, 95, 90, col, 6); p.ell(240, 420, 40, 26, "#e8d2aa", 0);
  for (const dx of [-30, 30]) p.ell(220 + dx, 470, 22, 12, col, 5);
  if (bg > 0) for (const dx of [-24, 24]) p.stroke([[230 + dx, 330], [222 + dx, 300 - 30 * bg]], 18, col);
  p.ell(230, 250 - 20 * bg, 80, 72, col, 6); p.ell(178, 210 - 20 * bg, 26, 46, "#8a5a2a", 5, 0, 360, 20); p.ell(286, 210 - 20 * bg, 26, 46, "#8a5a2a", 5, 0, 360, -20);
  p.ell(230, 282 - 20 * bg, 30, 22, "#e8d2aa", 4); p.ell(230, 270 - 20 * bg, 11, 8, INK, 0);
  for (const dx of [-26, 26]) { p.ell(230 + dx, 238 - 20 * bg, 10, 12, "#ffffff", 3); p.dot(230 + dx, 240 - 20 * bg, 5); }
  if (st.tongue) p.ell(234, 304 - 20 * bg, 9, 13, "#e86a7a", 3); };

// ---------- 2D cutaway cards (portrait 1000 x 1780: fills the frame at d = h / 0.728) ----------
const cardBgC = (p, top, bot) => { const g = p.g, gr = g.createLinearGradient(0, 0, 0, 1780); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, 1000, 1780);
  g.fillStyle = "rgba(255,255,255,0.05)"; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(rndC(i) * 1000, rndC(i, 2) * 1780, 6 + 20 * rndC(i, 3), 0, 6.3); g.fill(); } };
/** the brain filing cabinet. st: { drawer 0..1, folder 0..1 (drops in), saved 0/1 (stamp), boss 0..1 (shouting face + megaphone), t } */
export const drawBrainC = (p, st = {}) => { const g = p.g; cardBgC(p, "#3a1a4a", "#1a0e2a"); g.save(); g.translate(500, 300); g.scale(1.32, 1.32); g.translate(-500, -560);
  const cx = 500, cy = 700, t = st.t ?? 0, wob = 6 * Math.sin(t * 6.28);
  // the brain: two pink hemispheres with folds
  for (const s of [-1, 1]) { p.ell(cx + s * 150, cy + wob * 0.3, 230, 250, "#f2a6b8", 10); }
  g.save(); g.strokeStyle = "#c86a86"; g.lineWidth = 10; g.lineCap = "round";
  for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, x = cx + s * (60 + 120 * rndC(i, 4)), y = cy - 180 + i * 42; g.beginPath(); g.moveTo(x - 60, y); g.bezierCurveTo(x - 20, y - 40, x + 20, y + 40, x + 60, y); g.stroke(); }
  g.beginPath(); g.moveTo(cx, cy - 240); g.lineTo(cx, cy + 240); g.stroke(); g.restore();
  // a face on the brain (bossy when it shouts)
  const bs = st.boss ?? 0;
  for (const s of [-1, 1]) { p.ell(cx + s * 90, cy - 20, 34, bs > 0.5 ? 24 : 34, "#ffffff", 6); p.dot(cx + s * 90 + 6, cy - 14, 13); p.stroke([[cx + s * 60, cy - 70 - 14 * bs * (s > 0 ? 1 : -1) * -1], [cx + s * 125, cy - 80 + 14 * bs]], 12); }
  if (bs > 0.5) { p.ell(cx, cy + 80, 60, 40, "#5a1e28", 7); p.poly([[cx + 210, cy + 40], [cx + 380, cy - 40], [cx + 380, cy + 160], [cx + 210, cy + 100]], "#e8c84a", 8); p.ell(cx + 380, cy + 60, 30, 100, "#f6dc6a", 8); }
  else p.arc(cx, cy + 60, 50, 22, 20, 160, 10);
  // the filing drawer slides out of the bottom
  const dr = st.drawer ?? 0, dy = cy + 250 + 230 * dr;
  p.poly([[cx - 230, cy + 230], [cx + 230, cy + 230], [cx + 230, dy + 120], [cx - 230, dy + 120]], "#7a8a9a", 9);
  p.poly([[cx - 210, dy - 20], [cx + 210, dy - 20], [cx + 210, dy + 100], [cx - 210, dy + 100]], "#9aaabb", 8); p.ell(cx, dy + 40, 40, 14, "#4a5a6a", 6);
  // the folder with the two icons, labelled "चिया + सुट्टा"
  const fo = st.folder ?? 0; if (fo > 0) { const fy = dy - 380 * (1 - fo) - 160;
    p.poly([[cx - 200, fy], [cx - 70, fy], [cx - 40, fy - 30], [cx + 200, fy - 30], [cx + 200, fy + 170], [cx - 200, fy + 170]], "#f2c84a", 8);
    txt(g, "चिया + सुट्टा", cx, fy + 70, 64, "#5a3a08"); glassAtC(p, cx - 90, fy + 150, 2.4, 0.8, -1); cigAtC(p, cx + 40, fy + 130, 2.4, -0.2, 0); }
  if (st.saved) { g.save(); g.translate(cx + 170, dy - 250); g.rotate(-0.18); g.strokeStyle = "rgba(40,170,90,0.95)"; g.lineWidth = 16; g.beginPath(); g.arc(0, 0, 95, 0, 6.3); g.stroke();
    g.lineWidth = 26; g.lineCap = "round"; g.beginPath(); g.moveTo(-45, 0); g.lineTo(-10, 38); g.lineTo(52, -42); g.stroke(); g.restore(); } g.restore(); };
/** the liver turbo (hero cutaway). st: { gauge 0..1, spin phase, smoke 0..1, chop phase (-1 none), sleepy 0..1, fire 0..1, bolt 0..1 (mechanic bolting on), t } */
export const drawLiverC = (p, st = {}) => { const g = p.g; cardBgC(p, "#0e3a5a", "#06182a");
  const t = st.t ?? 0;
  // liver silhouette (cross-section) with lobules
  const L = [[120, 560], [420, 430], [760, 420], [900, 520], [880, 700], [640, 900], [380, 1000], [160, 900], [100, 720]];
  p.poly(L, "#a8443a", 12); p.clip(L, () => { for (let i = 0; i < 26; i++) p.ell(140 + rndC(i, 7) * 760, 450 + rndC(i, 8) * 540, 40, 34, "rgba(255,170,150,0.22)", 0); });
  txt(g, "कलेजो", 330, 650, 70, "#ffe6d8");
  // smoke wisps drifting in from the top (from the cigarette)
  const sm = st.smoke ?? 0; if (sm > 0) { g.save(); g.globalAlpha = 0.6 * sm; for (let i = 0; i < 4; i++) { const pts = []; for (let k = 0; k < 14; k++) pts.push([560 + i * 60 + 30 * Math.sin(k * 0.6 + t * 8 + i), 80 + k * 26]); p.stroke(pts, 14, "#b8c0cc"); } g.restore(); }
  // the turbo: housing, spinning fan, exhaust flames
  const tx = 640, ty = 640, sp = st.spin ?? 0;
  p.ell(tx, ty, 150, 150, "#9aa4b0", 12); p.ell(tx, ty, 112, 112, "#3a4250", 8);
  for (let i = 0; i < 6; i++) { const a = sp * 6.28 + i * 1.047; p.poly([[tx, ty], [tx + 105 * Math.cos(a), ty + 105 * Math.sin(a)], [tx + 100 * Math.cos(a + 0.45), ty + 100 * Math.sin(a + 0.45)]], "#d8dee6", 5); }
  p.ell(tx, ty, 26, 26, "#e8b83a", 6);
  const fi = st.fire ?? 0; if (fi > 0) { g.save(); g.translate(tx + 150, ty + 30); g.rotate(1.57); g.scale(1.6 * fi, 1.6 * fi); g.translate(-100, -214); drawFlameP(p, t * 3, 1.3); g.restore(); }
  // the tiny enzyme mechanic (bean in overalls with a wrench)
  const mx = 360, my = 1000, sl = st.sleepy ?? 0, bolt = st.bolt ?? 0;
  p.ell(mx, my - 60, 70, 74, "#f0c49c", 8);
  for (const s of [-1, 1]) { if (sl > 0.5) p.stroke([[mx + s * 26 - 12, my - 70], [mx + s * 26 + 12, my - 70]], 7); else { p.ell(mx + s * 26, my - 72, 9, 12, INK, 0); } }
  if (sl > 0.5) p.ell(mx, my - 30, 16, 20, "#5a1e28", 5); else p.arc(mx, my - 40, 18, 9, 20, 160, 6);
  if (sl > 0.5) for (let k = 0; k < 3; k++) { const u = (t * 1.5 + k / 3) % 1; g.save(); g.globalAlpha = Math.sin(Math.PI * u); txt(g, "Z", mx + 70 + 60 * u + k * 6, my - 150 - 140 * u, 36 + 40 * u, "#ffffff", "center", INK, 5); g.restore(); }
  p.poly([[mx - 60, my], [mx + 60, my], [mx + 66, my + 150], [mx - 66, my + 150]], "#2f6fd0", 8); p.poly([[mx - 30, my - 6], [mx + 30, my - 6], [mx + 30, my + 50], [mx - 30, my + 50]], "#2a5ab0", 6);
  p.ell(mx, my - 118, 64, 24, "#e8b83a", 6); txt(g, "एन्जाइम", mx, my + 210, 46, "#bfe0ff");
  const wa = bolt > 0 ? -0.9 + 0.9 * Math.sin(bolt * 18) : sl > 0.5 ? 0.6 : -0.3;                       // wrench arm
  g.save(); g.translate(mx + 50, my + 30); g.rotate(wa); p.stroke([[0, 0], [110, 0]], 14, "#f0c49c"); p.band([[100, 0], [190, 0]], "#9aa4b0", 16, 4); p.ell(200, 0, 22, 22, "#9aa4b0", 6); g.restore();
  // caffeine blobs on a conveyor: chopped into bits by the fan when chop >= 0
  const ch = st.chop ?? -1; if (ch >= 0) for (let i = 0; i < 5; i++) { const u = (ch + i / 5) % 1, x = 120 + 600 * u, y = 1260;
    if (u < 0.82) { p.ell(x, y, 46, 42, "#7a4a2a", 7); txt(g, "C", x, y + 16, 46, "#ffe6c8"); } else for (let k = 0; k < 4; k++) p.ell(x + 30 * k * (u - 0.8) * 10, y - 60 * (u - 0.82) * 10 * (k % 2 ? 1 : -1), 12, 10, "#7a4a2a", 4); }
  if (ch >= 0) { p.band([[90, 1310], [910, 1310]], "#4a5260", 18, 5); for (let i = 0; i < 9; i++) p.ell(120 + i * 95, 1310, 12, 12, "#9aa4b0", 4); }
  // the TURBO gauge
  const gx = 790, gy = 1480, gv = st.gauge ?? 0; p.ell(gx, gy, 150, 150, "#f4efe6", 10); p.arc(gx, gy, 118, 118, 150, 390, 18, "#5ab06a"); p.arc(gx, gy, 118, 118, 330, 390, 18, "#e0453a");
  txt(g, "TURBO", gx, gy + 80, 40, "#2a2a34"); const a = (150 + 240 * gv) * Math.PI / 180; p.stroke([[gx, gy], [gx + 110 * Math.cos(a), gy + 110 * Math.sin(a)]], 12, "#c8283a"); p.ell(gx, gy, 18, 18, "#2a2a34", 0); };
/** two clocks (6 h vs 3.5 h). st: { t 0..1 (hands sweep), n6 0/1, n35 0/1 } */
export const drawClocksC = (p, st = {}) => { const g = p.g; cardBgC(p, "#f6efe0", "#e8dcc4");
  const t = st.t ?? 0;
  const clock = (cy, label, hours, show, k, tag) => { p.ell(500, cy, 260, 260, "#ffffff", 12); for (let i = 0; i < 12; i++) { const a = i * 0.5236; p.stroke([[500 + 225 * Math.sin(a), cy - 225 * Math.cos(a)], [500 + 245 * Math.sin(a), cy - 245 * Math.cos(a)]], i % 3 ? 5 : 10); }
    // the drained wedge: the time it takes to fall to half
    const sw = Math.min(1, k) * hours / 12 * 6.283; g.save(); g.fillStyle = tag === "s" ? "rgba(232,140,40,0.35)" : "rgba(90,140,220,0.3)"; g.beginPath(); g.moveTo(500, cy); g.arc(500, cy, 220, -1.5708, -1.5708 + sw); g.fill(); g.restore();
    p.stroke([[500, cy], [500 + 200 * Math.sin(sw), cy - 200 * Math.cos(sw)]], 14, "#2a2a34"); p.ell(500, cy, 18, 18, "#c8283a", 0);
    txt(g, label, 500, cy - 300, 58, "#3a2a20");
    if (show) { p.poly([[330, cy + 290], [670, cy + 290], [670, cy + 390], [330, cy + 390]], tag === "s" ? "#e8862a" : "#4a7ad0", 8); txt(g, (tag === "s" ? "३.५" : "६") + " घण्टा", 500, cy + 362, 66, "#ffffff"); } };
  clock(440, "सुट्टा नतान्ने", 6, st.n6, t * 1.0, "n"); clock(1260, "सुट्टा तान्ने", 3.5, st.n35, t * 1.7, "s"); };
/** the blood vessel with the caffeine level. st: { level 0..1.2, alarm 0..1, t } */
export const drawVesselC = (p, st = {}) => { const g = p.g; cardBgC(p, "#3a0a12", "#1a0408");
  const al = st.alarm ?? 0, t = st.t ?? 0, lv = st.level ?? 0;
  if (al > 0) { g.save(); g.globalAlpha = 0.25 * al * (0.6 + 0.4 * Math.sin(t * 6.28 * 2)); g.fillStyle = "#ff2a2a"; g.fillRect(0, 0, 1000, 1780); g.restore(); }
  // the vessel (a wide red tube) with drifting caffeine blobs, count grows with the level
  p.poly([[0, 300], [1000, 360], [1000, 820], [0, 760]], "#c8343e", 12); p.clip([[0, 300], [1000, 360], [1000, 820], [0, 760]], () => { for (let i = 0; i < 14; i++) p.ell(((rndC(i) * 1000 + t * 300 * (1 + rndC(i, 2))) % 1100) - 50, 380 + rndC(i, 3) * 360, 40, 26, "rgba(255,120,120,0.4)", 0); });
  const n = Math.round(4 + 14 * Math.min(1.2, lv)); for (let i = 0; i < n; i++) { const x = ((rndC(i, 5) * 1000 + t * 220) % 1080) - 40, y = 420 + rndC(i, 6) * 280; p.ell(x, y, 34, 30, "#7a4a2a", 6); txt(g, "C", x, y + 12, 34, "#ffe6c8"); }
  txt(g, "रगत", 500, 250, 66, "#ffd6d6");
  // the level meter
  const mx = 500, y0 = 1650, y1 = 980; p.poly([[mx - 90, y1 - 30], [mx + 90, y1 - 30], [mx + 90, y0], [mx - 90, y0]], "#f4efe6", 10);
  const ly = y0 - (y0 - y1) * Math.min(1.15, lv) / 1.15; p.poly([[mx - 70, ly], [mx + 70, ly], [mx + 70, y0 - 20], [mx - 70, y0 - 20]], lv > 0.6 ? "#e0453a" : "#e8862a", 0);
  const m1 = y0 - (y0 - y1) * 0.5 / 1.15, m2 = y0 - (y0 - y1) * 1.0 / 1.15; p.stroke([[mx - 110, m1], [mx + 110, m1]], 6, "#2a2a34"); p.stroke([[mx - 110, m2], [mx + 110, m2]], 8, "#c8283a");
  txt(g, "×१", mx + 200, m1 + 22, 60, "#ffe6c8"); if (st.x2) txt(g, "×२", mx + 200, m2 + 24, 78, "#ff6a5a"); txt(g, "क्याफिन", mx - 250, y0 - 40, 54, "#ffe6c8"); };
/** speech bubble (800 x 500): text, crossed 0..1 (a red line through it), tail side */
export const drawBubbleC = (p, text, st = {}) => { const g = p.g; p.ell(400, 220, 360, 170, "#ffffff", 10); p.poly(st.tail === "r" ? [[540, 360], [640, 470], [470, 380]] : [[260, 360], [160, 470], [330, 380]], "#ffffff", 0);
  p.stroke(st.tail === "r" ? [[540, 372], [640, 470], [470, 386]] : [[260, 372], [160, 470], [330, 386]], 10);
  g.font = "bold 84px 'Kohinoor Devanagari', sans-serif"; const fs = Math.min(84, 84 * 600 / Math.max(1, g.measureText(text).width)); txt(g, text, 400, 220 + 0.36 * fs, fs, st.col ?? "#2a2a34");
  const cr = st.cross ?? 0; if (cr > 0) p.stroke([[120, 330], [120 + 560 * cr, 330 - 220 * cr]], 18, "#e0453a"); };
/** light bulb (300 x 400), on 0..1 */
export const drawBulbC = (p, on = 1) => { const g = p.g; if (on > 0.3) { const gr = g.createRadialGradient(150, 150, 0, 150, 150, 150); gr.addColorStop(0, `rgba(255,236,140,${0.7 * on})`); gr.addColorStop(1, "rgba(255,236,140,0)"); g.fillStyle = gr; g.fillRect(0, 0, 300, 300); }
  p.ell(150, 150, 90, 95, on > 0.3 ? "#ffe88a" : "#e8e4d8", 8); p.poly([[110, 230], [190, 230], [180, 300], [120, 300]], "#9aa4b0", 7); for (const y of [255, 280]) p.stroke([[115, y], [185, y]], 5);
  if (on > 0.3) for (let i = 0; i < 6; i++) { const a = -2.6 + i * 0.4; p.stroke([[150 + 115 * Math.cos(a), 150 + 115 * Math.sin(a)], [150 + 140 * Math.cos(a), 150 + 140 * Math.sin(a)]], 8, "#ffd84a"); } };
/** the looping arrow (600 x 600), phase t */
export const drawLoopC = (p, t = 0) => { const g = p.g; g.save(); g.translate(300, 300); g.rotate(t * 6.28); g.lineCap = "round";
  g.strokeStyle = INK; g.lineWidth = 34; g.beginPath(); g.arc(0, 0, 220, 0.3, 5.6); g.stroke(); g.strokeStyle = "#e8862a"; g.lineWidth = 22; g.beginPath(); g.arc(0, 0, 220, 0.3, 5.6); g.stroke();
  const a = 5.6; g.translate(220 * Math.cos(a), 220 * Math.sin(a)); g.rotate(a + 1.57); g.beginPath(); g.moveTo(-40, 10); g.lineTo(40, 10); g.lineTo(0, -50); g.closePath(); g.fillStyle = "#e8862a"; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.restore(); };
/** energy battery (300 x 160), level 0..1 */
export const drawBatteryC = (p, lv = 1) => { p.poly([[20, 30], [250, 30], [250, 130], [20, 130]], "#ffffff", 8); p.poly([[250, 60], [280, 60], [280, 100], [250, 100]], "#ffffff", 6);
  if (lv > 0.02) p.poly([[34, 44], [34 + 202 * lv, 44], [34 + 202 * lv, 116], [34, 116]], lv > 0.5 ? "#5ab06a" : lv > 0.25 ? "#e8b83a" : "#e0453a", 0); };
/** wide awake in bed at night (1000 x 700): eyes wide, eyebags, a clock at 2:00 */
export const drawBedC = (p, st = {}) => { const g = p.g, t = st.t ?? 0;
  p.poly([[60, 300], [940, 300], [940, 640], [60, 640]], "#6a4a30", 10); p.ell(250, 330, 150, 70, "#f4efe6", 8);
  const hx = 260, hy = 270; p.ell(hx, hy, 110, 100, FRIEND.a.skin, 9); p.ell(hx, hy - 55, 104, 52, FRIEND.a.hair, 8, 180, 360);
  for (const s of [-1, 1]) { p.ell(hx + s * 38, hy - 4, 24, 26, "#ffffff", 6); p.dot(hx + s * 38 + 3 * Math.sin(t * 9), hy - 2, 9); p.arc(hx + s * 38, hy + 26, 20, 6, 10, 170, 5, "rgba(90,70,110,0.85)"); }
  p.stroke([[hx - 18, hy + 52], [hx + 18, hy + 50]], 6);
  p.poly([[300, 300], [940, 300], [960, 600], [280, 600]], "#2f5f9e", 10); p.clip([[300, 300], [940, 300], [960, 600], [280, 600]], () => { for (let i = 0; i < 8; i++) p.band([[300 + i * 90, 300], [280 + i * 90, 600]], i % 2 ? "#e8b83a" : "#c8283a", 14, 0); });
  p.ell(820, 150, 80, 80, "#ffffff", 8); p.stroke([[820, 150], [820, 92]], 8); p.stroke([[820, 150], [866, 128]], 8); txt(g, "२:००", 820, 270, 44, "#ffffff"); };
/** chalkboard menu (500 x 600): "चिया ३०" + tally marks */
export const drawChalkC = (p, tally = 0) => { const g = p.g; p.poly([[20, 20], [480, 20], [480, 580], [20, 580]], "#7a5232", 10); p.poly([[44, 44], [456, 44], [456, 556], [44, 556]], "#2a3a30", 0);
  txt(g, "चिया ३०", 250, 160, 84, "#f4efe6"); txt(g, "दूध चिया ४०", 250, 270, 56, "#e8dcc4");
  for (let i = 0; i < tally; i++) { const x = 90 + (i % 5) * 34 + Math.floor(i / 5) * 200, y = 420; if (i % 5 === 4) p.stroke([[x - 140, y + 30], [x + 4, y - 30]], 7, "#f4efe6"); else p.stroke([[x, y - 40], [x, y + 40]], 7, "#f4efe6"); } };
/** the shop sign (900 x 260) */
export const drawSignC = (p) => { p.poly([[10, 10], [890, 10], [890, 250], [10, 250]], "#c8283a", 10); p.poly([[34, 34], [866, 34], [866, 226], [34, 226]], null, 5); txt(p.g, "चिया पसल", 450, 168, 124, "#fff2c8"); };
/** the SEND arrow (500 x 260) flying to the partner */
export const drawSendC = (p) => { p.poly([[30, 90], [300, 90], [300, 30], [470, 130], [300, 230], [300, 170], [30, 170]], "#e8862a", 10); txt(p.g, "SEND", 180, 152, 64, "#ffffff"); };
/** a ding (300 x 300): the partner's phone buzz lines */
export const drawDingC = (p, t = 0) => { for (let i = 0; i < 3; i++) { const r = 50 + 40 * i + 30 * t; p.arc(150, 150, r, r, 210, 330, 8, `rgba(255,255,255,${(1 - t).toFixed(2)})`); } };
/** the dustbin (400 x 500), lid 0..1 open */
export const drawBinC = (p, lid = 0) => { p.poly([[90, 140], [310, 140], [290, 480], [110, 480]], "#4a7a5a", 10); for (let i = 0; i < 4; i++) p.stroke([[130 + i * 45, 170], [140 + i * 40, 450]], 6, "rgba(0,0,0,0.25)");
  const g = p.g; g.save(); g.translate(90, 140); g.rotate(-1.2 * lid); p.poly([[-10, -30], [230, -30], [230, 0], [-10, 0]], "#5a8a6a", 9); g.restore(); };
/** the chiya glass looming giant (300 x 360), steam phase t */
export const drawGiantGlassC = (p, t = 0) => { glassAtC(p, 150, 300, 7.4, 0.85, t); };
/** can't sleep: his head on the pillow (500 x 500): wide darting eyes, eye-bags, hair messed, a little sweat */
export const drawInsomniaC = (p, st = {}) => { const g = p.g, t = st.t ?? 0, hx = 250, hy = 270;
  p.ell(hx, hy, 150, 140, WHITE_C, 11); p.ell(hx, hy - 70, 146, 74, FRIEND.a.hair, 10, 180, 360);
  for (let i = 0; i < 5; i++) p.stroke([[hx - 90 + i * 45, hy - 128], [hx - 100 + i * 45 + 20 * Math.sin(i * 2 + t * 6), hy - 168]], 9, FRIEND.a.hair);
  const dx = 7 * Math.sin(t * 6.28 * 2.3), dy = 3 * Math.cos(t * 6.28 * 3.1);
  for (const s of [-1, 1]) { p.ell(hx + s * 52, hy, 34, 36, "#ffffff", 7); p.dot(hx + s * 52 + dx, hy + 4 + dy, 12); p.arc(hx + s * 52, hy + 42, 28, 9, 10, 170, 7, "rgba(90,70,110,0.85)"); p.arc(hx + s * 52, hy + 54, 22, 7, 10, 170, 5, "rgba(90,70,110,0.5)");
    p.stroke([[hx + s * 30, hy - 50 - 6 * Math.abs(dx) / 7], [hx + s * 80, hy - 44]], 11); }
  const wv = []; for (let i = 0; i <= 10; i++) wv.push([hx - 26 + i * 5.2, hy + 78 + 4 * Math.sin(i * 1.4 + t * 9)]); p.stroke(wv, 7);
  p.poly([[hx + 120, hy - 60], [hx + 132, hy - 34], [hx + 120, hy - 22], [hx + 108, hy - 34]], "#bfe6ff", 4); };
/** a wall clock (300 x 300) with moving hands */
export const drawWallClockC = (p, t = 0) => { p.ell(150, 150, 120, 120, "#f4efe6", 10); for (let i = 0; i < 12; i++) { const a = i * 0.5236; p.stroke([[150 + 95 * Math.sin(a), 150 - 95 * Math.cos(a)], [150 + 108 * Math.sin(a), 150 - 108 * Math.cos(a)]], 6); }
  p.stroke([[150, 150], [150 + 60 * Math.sin(1.05 + t * 0.2), 150 - 60 * Math.cos(1.05 + t * 0.2)]], 12); p.stroke([[150, 150], [150 + 90 * Math.sin(t * 6.28), 150 - 90 * Math.cos(t * 6.28)]], 7, "#c8283a"); p.ell(150, 150, 10, 10, INK, 0); };
