

// ================= "Killed by His Own Fan Club" (draco-fan-club) cast, English roast; appended after batti.js (same module scope:
// bodyFront, seatedP, seatLegBs, armMixBs, handsBs, foreBs, hairBack, sweat, curve, mix, INK, FACE, POSES, BUILD, rrDs, txtKh,
// fxHeartSh, drawFlameP, drawPuffP, drawTingKh, WHITE_BT ...). Suffix Df on every name.
// Rules (scripts/draco-fan-club.md): legend framed as legend, nothing graphic (Draco vanishes under cloth, no struggle),
// the joke is his one-idea law code, not his looks. Diegetic text reads correctly.
const rndDf = (i, s = 1) => { const x = Math.sin(i * 91.7 + s * 37.3) * 43758.5453; return x - Math.floor(x); };
const SERIF_DF = "Georgia, 'Times New Roman', serif";
const txtDf = (g, s, x, y, px, col, stroke = null, sw = 0, align = "center", weight = "bold", font = SERIF_DF) => { g.save(); g.font = `${weight} ${px}px ${font}`; g.textAlign = align; g.textBaseline = "middle"; g.lineJoin = "round";
  if (stroke) { g.lineWidth = sw; g.strokeStyle = stroke; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); g.restore(); };
BUILD.greekDf = { a: 140, torso: 0.9, legs: 0.78, tw: 1.1 };
BUILD.stoutDf = { a: 140, torso: 0.94, legs: 0.74, tw: 1.32 };

// ---------- faces ----------
FACE.sternDf = { eye: ["dot", "dot"], brow: [7, 7], mouth: "frown" };
FACE.talkDf = { eye: ["dot", "dot"], brow: [7, 7], mouth: "O" };
FACE.glareDf = { eye: ["slit", "slit"], brow: [11, 11], mouth: "frown" };
FACE.pompDf = { eye: ["lid", "lid"], brow: [-6, -6], mouth: "frown" };
FACE.pompTalkDf = { eye: ["lid", "lid"], brow: [-6, -6], mouth: "O" };
FACE.bowDf = { eye: ["lid", "lid"], brow: [5, 5], mouth: "dash" };
FACE.puzzDf = { eye: ["dot", "dot"], brow: [-8, 3], mouth: "dash" };
FACE.cheerDf = { eye: ["happy", "happy"], brow: [-6, -6], mouth: "grin" };
FACE.laughDf = { eye: ["squeeze", "squeeze"], brow: [-5, -5], mouth: "laugh" };
FACE.loveDf = { eye: ["happy", "happy"], brow: [-4, -2], mouth: "smileWide" };
FACE.sneakDf = { eye: ["slit", "slit"], brow: [-8, 4], mouth: "smirk" };
FACE.preSneezeDf = { eye: ["lid", "lid"], brow: [-9, -9], mouth: "o" };
FACE.sneezeDf = { eye: ["squeeze", "squeeze"], brow: [-6, -6], mouth: "O" };
FACE.sleepDf = { eye: ["dash", "dash"], brow: [-2, -2], mouth: "o" };
FACE.flatDf = { eye: ["small", "small"], brow: [1, 1], mouth: "dash" };
FACE.nervDf = { eye: ["small", "small"], brow: [-5, 3], mouth: "wave" };
FACE.smugDf = { eye: ["lid", "lid"], brow: [-9, 3], mouth: "smirk" };
FACE.angryDf = { eye: ["dot", "dot"], brow: [9, 9], mouth: "teeth" };
FACE.grumpDf = { eye: ["slit", "slit"], brow: [9, 9], mouth: "frown" };
FACE.noDf = { eye: ["squeeze", "squeeze"], brow: [3, 3], mouth: "frown" };

// ---------- arm poses (index 0 = card left = screen left, 1 = card right) ----------
POSES.chiselDf = (c) => { const L = c.sh(-1), R = c.sh(1), w = c.wv ?? 0;
  return [{ pts: [L, [L[0] - 0.55 * c.T.a - 14 * c.u, L[1] + 0.26 * c.HH], [L[0] - 0.95 * c.T.a - 46 * c.u, L[1] + 0.1 * c.HH]], front: false },
    { pts: [R, [c.tcx + 0.4 * c.T.a, R[1] + 0.22 * c.HH - 0.1 * c.HH * w], [c.tcx - 0.55 * c.T.a - 10 * c.u + 12 * c.u * w, R[1] - 0.05 * c.HH - 0.32 * c.HH * w]], front: true }]; };
POSES.bowDf = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.08 * c.T.a + 6 * c.u), S[1] + 0.36 * c.HH], [c.tcx + s * 0.5 * c.T.a, c.torsoBot - 0.12 * c.HH]], front: true }; });
POSES.scrollHoldDf = (c) => { const L = c.sh(-1); return [{ pts: [L, [L[0] - 0.32 * c.T.a, L[1] + 0.34 * c.HH], [c.tcx - 0.42 * c.T.a, c.chin + 0.36 * c.HH]], front: true }, { pts: c.hang(1, 0), front: false }]; };
POSES.fingerDf = (c) => { const L = c.sh(-1), R = c.sh(1); return [{ pts: [L, [L[0] - 0.32 * c.T.a, L[1] + 0.34 * c.HH], [c.tcx - 0.42 * c.T.a, c.chin + 0.36 * c.HH]], front: true },
  { pts: [R, [c.tcx + 1.15 * c.T.a + 14 * c.u, R[1] + 0.02 * c.HH], [c.tcx + 0.9 * c.T.a + 20 * c.u, R[1] - 0.5 * c.HH]], front: false }]; };
POSES.slamDf = (c) => { const L = c.sh(-1), R = c.sh(1), w = c.wv ?? 0; return [{ pts: [L, [L[0] - 0.32 * c.T.a, L[1] + 0.34 * c.HH], [c.tcx - 0.42 * c.T.a, c.chin + 0.36 * c.HH]], front: true },
  { pts: [R, [c.tcx + 1.25 * c.T.a + 26 * c.u, R[1] - 0.3 * c.HH + 0.6 * c.HH * w], [c.tcx + 1.2 * c.T.a + 50 * c.u, R[1] - 0.7 * c.HH + 1.15 * c.HH * w]], front: false }]; };
POSES.cheerDf = (c) => [-1, 1].map((s) => { const S = c.sh(s), w = (c.wv ?? 0) * s; return { pts: [S, [c.tcx + s * (1.2 * c.T.a + 18 * c.u), S[1] - (0.24 + 0.08 * w) * c.HH], [c.tcx + s * (0.95 * c.T.a + 30 * c.u), S[1] - (0.72 + 0.12 * w) * c.HH]], front: false }; });
POSES.throwDf = (c) => { const L = c.sh(-1), R = c.sh(1), w = c.wv ?? 0; return [{ pts: [L, [L[0] - 0.6 * c.T.a, L[1] - 0.1 * c.HH], [L[0] - 0.9 * c.T.a - 20 * c.u, L[1] - 0.42 * c.HH]], front: false },
  { pts: [R, [c.tcx + 1.2 * c.T.a + 10 * c.u, R[1] - 0.36 * c.HH], [c.tcx + (0.7 + 0.6 * w) * c.T.a + 14 * c.u, R[1] - (0.9 - 0.3 * w) * c.HH]], front: false }]; };
POSES.cloakUpDf = (c) => [-1, 1].map((s) => { const S = c.sh(s), w = (c.wv ?? 0); return { pts: [S, [c.tcx + s * (1.15 * c.T.a + 12 * c.u), S[1] - 0.3 * c.HH], [c.tcx + s * (0.85 * c.T.a + 20 * c.u + 10 * c.u * w), S[1] - 0.86 * c.HH]], front: false }; });
POSES.handUpDf = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.1 * c.T.a + 10 * c.u, S[1] - 0.2 * c.HH], [c.tcx + 0.95 * c.T.a + 12 * c.u, c.crown - 0.12 * c.HH]], front: false }]; };
POSES.grabDf = (c) => { const L = c.sh(-1); return [{ pts: [L, [L[0] - 0.35 * c.T.a, L[1] + 0.24 * c.HH], [L[0] - 0.5 * c.T.a, L[1] + 0.42 * c.HH]], front: false }, { pts: c.hang(1, 0), front: false }]; };
POSES.hugDf = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.05 * c.T.a + 4 * c.u), S[1] + 0.34 * c.HH], [c.tcx + s * 0.2 * c.T.a, c.chin + 0.42 * c.HH]], front: true }; });
POSES.coverDf = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.05 * c.T.a + 6 * c.u), S[1] + 0.2 * c.HH], [c.tcx + s * 0.2 * c.T.a, c.chin - 0.26 * c.HH]], front: true }; });
POSES.crossDf = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.05 * c.T.a + 4 * c.u), S[1] + 0.32 * c.HH], [c.tcx - s * 0.5 * c.T.a, S[1] + 0.26 * c.HH]], front: true }; });
POSES.torchDf = (c) => { const S = c.sh(1); return [{ pts: [c.sh(-1), [c.tcx - 1.1 * c.T.a, c.sh(-1)[1] + 0.3 * c.HH], [c.tcx - 0.6 * c.T.a, c.chin + 0.3 * c.HH]], front: true }, { pts: [S, [c.tcx + 1.18 * c.T.a + 16 * c.u, S[1] - 0.2 * c.HH], [c.tcx + 1.0 * c.T.a + 18 * c.u, S[1] - 0.66 * c.HH]], front: false }]; };
POSES.shrugDf = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (0.55 * c.T.a + 24 * c.u), S[1] + 0.3 * c.HH], [c.tcx + s * (1.05 * c.T.a + 46 * c.u), S[1] + 0.0 * c.HH]], front: false }; });
POSES.hoeDf = (c) => { const R = c.sh(1); return [{ pts: [c.sh(-1), [c.tcx - 1.05 * c.T.a, c.sh(-1)[1] + 0.36 * c.HH], [c.tcx - 0.2 * c.T.a, c.chin + 0.6 * c.HH]], front: true }, { pts: [R, [c.tcx + 1.2 * c.T.a + 10 * c.u, R[1] + 0.3 * c.HH], [c.tcx + 1.3 * c.T.a + 24 * c.u, R[1] + 0.32 * c.HH]], front: false }]; };

// ---------- props drawn in hands ----------
const scrollDf = (p, x, y, u, rot = 0.3) => { const g = p.g; g.save(); g.translate(x, y); g.rotate(rot); rrDs(p, -9 * u, -26 * u, 18 * u, 52 * u, 6 * u, "#f2e6c4", 2.6 * u);
  for (const sy of [-26, 26]) p.ell(0, sy * u, 11 * u, 4 * u, "#c8a46a", 2.2 * u); p.stroke([[-4 * u, -14 * u], [4 * u, -14 * u]], 1.4 * u, "#8a6a3a"); p.stroke([[-4 * u, -4 * u], [4 * u, -4 * u]], 1.4 * u, "#8a6a3a"); g.restore(); };
const chiselDf = (p, x, y, u) => { p.stroke([[x, y], [x - 30 * u, y + 4 * u]], 5 * u, "#8a5a34"); p.stroke([[x - 30 * u, y + 4 * u], [x - 44 * u, y + 6 * u]], 4 * u, "#b8bec6"); };
const malletDf = (p, x, y, u, w = 0) => { const g = p.g; g.save(); g.translate(x, y); g.rotate(-0.6 + 0.5 * w); p.stroke([[0, 0], [0, -38 * u]], 4.5 * u, "#8a5a34"); rrDs(p, -16 * u, -54 * u, 32 * u, 20 * u, 4 * u, "#a87a4a", 2.6 * u); g.restore(); };
const cabbageDf = (p, x, y, s) => { p.ell(x, y, 30 * s, 27 * s, "#8ac05a", 3 * s); for (let i = 0; i < 5; i++) { const a = -2.6 + i * 0.55; p.stroke(curve([x + Math.cos(a) * 8 * s, y + Math.sin(a) * 6 * s], [x + Math.cos(a) * 20 * s, y + Math.sin(a) * 20 * s - 6 * s], [x + Math.cos(a) * 28 * s, y + Math.sin(a) * 25 * s]), 2.2 * s, "#4a8a2a"); }
  p.ell(x - 9 * s, y - 10 * s, 7 * s, 4 * s, "rgba(255,255,255,0.45)", 0); };
const torchDf = (p, x, y, u, t) => { p.stroke([[x, y + 20 * u], [x + 4 * u, y - 40 * u]], 6 * u, "#6a4424"); rrDs(p, x - 7 * u, y - 52 * u, 18 * u, 16 * u, 3 * u, "#4a3a2a", 2 * u);
  const g = p.g; g.save(); g.translate(x + 4 * u - 100 * 0.45 * u, y - 54 * u - 210 * 0.45 * u); g.scale(0.45 * u, 0.45 * u); drawFlameP(p, t, 1); g.restore(); };
const hoeDf = (p, x, y, u) => { p.stroke([[x - 6 * u, y + 120 * u], [x + 10 * u, y - 90 * u]], 5 * u, "#8a5a34"); p.poly([[x + 6 * u, y - 92 * u], [x + 40 * u, y - 84 * u], [x + 42 * u, y - 70 * u], [x + 8 * u, y - 78 * u]], "#9aa0a8", 2.4 * u); };
// a held cloth between the hands (fans waving their cloaks overhead)
const clothDf = (p, a, b, col, u, t = 0) => { const mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]), f = 14 * u * Math.sin(t * 6.28);
  const pts = [a, [a[0] - 10 * u, a[1] - 40 * u - f], [mx, my - 62 * u + f], [b[0] + 10 * u, b[1] - 40 * u - f], b, [mx, my - 10 * u + f * 0.5]];
  p.poly(pts, col, 3 * u); p.clip(pts, () => { for (let i = -6; i <= 6; i++) p.stroke([[mx + i * 14 * u, my - 20 * u], [mx + i * 12 * u, my + 90 * u]], 3 * u, "rgba(0,0,0,0.12)"); p.stroke([[a[0], a[1] + 10 * u], [b[0], b[1] + 10 * u]], 6 * u, "rgba(255,255,255,0.35)"); }); };

// ---------- head accessories (point-based so the head tilt rotates them too) ----------
const xfDf = (pts, x, y, r = 0) => { const c = Math.cos(r), sn = Math.sin(r); return pts.map(([a, b]) => [x + a * c - b * sn, y + a * sn + b * c]); };
const ellPtsDf = (rx, ry, n = 14) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832; return [Math.cos(a) * rx, Math.sin(a) * ry]; });
const laurelDf = (p, c, back = false) => { const { cx, hc, W, HH, u } = c, crown = hc - HH / 2;
  const R = 0.5 * W * 1.0, y0 = crown + 0.17 * HH;
  p.stroke(Array.from({ length: 25 }, (_, i) => { const a = Math.PI * (1.02 + i / 24 * 0.96); return [cx + Math.cos(a) * R * 1.02, y0 + Math.sin(a) * 0.16 * HH]; }), 3 * u, "#7a6a2a");
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const t = i / 6, a = Math.PI * (s < 0 ? 1.04 + 0.44 * t : 1.96 - 0.44 * t), x = cx + Math.cos(a) * R * 1.03, y = y0 + Math.sin(a) * 0.17 * HH;
    const ang = a + s * 1.2 + Math.PI / 2; p.poly(xfDf(ellPtsDf(4.6 * u, 10 * u).map(([a2, b2]) => [a2, b2 - 7 * u]), x, y, ang), i % 2 ? "#7aa83a" : "#5a8a2a", 1.8 * u); }
  if (!back) { p.ell(cx - 0.44 * W, y0 + 0.02 * HH, 5 * u, 5 * u, "#c8a23a", 1.6 * u); p.ell(cx + 0.44 * W, y0 + 0.02 * HH, 5 * u, 5 * u, "#c8a23a", 1.6 * u); } };
const tuftsDf = (p, c, col) => { const { cx, hc, W, HH, u } = c; for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push([cx + s * (0.5 * W + 6 * u * Math.sin(t * 9)), hc - 0.18 * HH + t * 0.32 * HH]); }
  const outer = pts.map(([x, y]) => [x + s * 8 * u, y]); p.poly([...pts, ...outer.reverse()], col, 2.4 * u); } };
const beardDf = (p, c, col, talk = 0) => { const { cx, hc, W, HH, u } = c, top = hc + 0.1 * HH, bot = hc + 0.78 * HH;
  const pts = [[cx - 0.47 * W, hc + 0.02 * HH], [cx - 0.44 * W, hc + 0.3 * HH], [cx - 0.26 * W, bot - 0.12 * HH], [cx - 0.08 * W, bot], [cx, bot + 0.04 * HH], [cx + 0.08 * W, bot], [cx + 0.26 * W, bot - 0.12 * HH], [cx + 0.44 * W, hc + 0.3 * HH], [cx + 0.47 * W, hc + 0.02 * HH],
    [cx + 0.3 * W, hc + 0.2 * HH], [cx + 0.12 * W, hc + 0.16 * HH], [cx, hc + 0.18 * HH], [cx - 0.12 * W, hc + 0.16 * HH], [cx - 0.3 * W, hc + 0.2 * HH]];
  p.poly(pts, col, 3.2 * u); p.clip(pts, () => { for (let i = -5; i <= 5; i++) p.stroke(curve([cx + i * 0.07 * W, top + 0.12 * HH], [cx + i * 0.08 * W + 4 * u, top + 0.3 * HH], [cx + i * 0.05 * W, bot]), 1.6 * u, "rgba(90,85,80,0.35)"); });
  // moustache + the mouth under it
  const my = hc + 0.2 * HH; if (talk > 0) { p.ell(cx, my + 0.06 * HH, 9 * u, 9 * u * talk + 2 * u, "#5a1e28", 2.4 * u); }
  for (const s of [-1, 1]) p.poly(curve([cx, my - 0.03 * HH], [cx + s * 0.2 * W, my - 0.07 * HH], [cx + s * 0.3 * W, my + 0.05 * HH], 8).concat(curve([cx + s * 0.3 * W, my + 0.05 * HH], [cx + s * 0.16 * W, my + 0.03 * HH], [cx, my + 0.02 * HH], 8)), col, 2.6 * u); };
const hoodDf = (p, c, col, front) => { const { cx, hc, W, HH, u } = c; if (!front) { p.ell(cx, hc + 0.02 * HH, 0.62 * W, 0.6 * HH, col, 3 * u); return; }
  const pts = [[cx - 0.6 * W, hc + 0.36 * HH], [cx - 0.62 * W, hc - 0.1 * HH], [cx - 0.4 * W, hc - 0.48 * HH], [cx, hc - 0.6 * HH], [cx + 0.4 * W, hc - 0.48 * HH], [cx + 0.62 * W, hc - 0.1 * HH], [cx + 0.6 * W, hc + 0.36 * HH], [cx + 0.48 * W, hc + 0.36 * HH], [cx + 0.47 * W, hc - 0.12 * HH], [cx + 0.3 * W, hc - 0.38 * HH], [cx, hc - 0.45 * HH], [cx - 0.3 * W, hc - 0.38 * HH], [cx - 0.47 * W, hc - 0.12 * HH], [cx - 0.48 * W, hc + 0.36 * HH]];
  p.poly(pts, col, 3 * u); };
const hatPtsDf = (p, x, y, rot, W, HH, u, brim, crown, band) => { const X = (pts) => xfDf(pts, x, y, rot);
  p.poly(X(ellPtsDf(0.84 * W, 0.12 * HH, 24).map(([a, b]) => [a, b + 6 * u])), brim, 3 * u); p.poly(X([[-0.32 * W, 6 * u], [-0.24 * W, -0.22 * HH], [0.24 * W, -0.22 * HH], [0.32 * W, 6 * u]]), crown, 3 * u);
  p.stroke(X([[-0.31 * W, -3 * u], [0.31 * W, -3 * u]]), 6 * u, band); };
const strawHatDf = (p, c, rot = 0) => { const { cx, hc, W, HH, u } = c; hatPtsDf(p, cx, hc - 0.42 * HH, rot, W, HH, u, "#e2c46a", "#d8b458", "#a8582e"); };
const headbandDf = (p, c, col) => { const { cx, hc, W, HH, u } = c, y = hc - 0.3 * HH; p.stroke(curve([cx - 0.5 * W, y + 4 * u], [cx, y - 6 * u], [cx + 0.5 * W, y + 4 * u]), 9 * u, INK); p.stroke(curve([cx - 0.5 * W, y + 4 * u], [cx, y - 6 * u], [cx + 0.5 * W, y + 4 * u]), 6 * u, col);
  p.poly([[cx + 0.48 * W, y + 2 * u], [cx + 0.68 * W, y + 22 * u], [cx + 0.6 * W, y + 28 * u], [cx + 0.46 * W, y + 10 * u]], col, 2.2 * u); };
const qDf = (p, x, y, s, col = "#ffd23a") => { txtDf(p.g, "?", x, y, 90 * s, col, INK, 9 * s, "center", "900", "Arial Black, Arial"); };

// ---------- the generic Greek citizen (and Draco) ----------
/** o: outfit (bodyFront fields + ext: { beard, tufts, laurel, hood, straw, band, bun, hairCol }).
 *  st: { expr, blink, look, L, R, wv, tilt, headTilt, back, squash, mode, phase, scroll, chisel, mallet, cabbage, torch, hoe, cloth, clothCol, t, sweat, q, hatOn, shirtOn, talk } */
export const drawGreekDf = (p, o, st = {}) => { const g = p.g, sq = st.squash ?? 0, x = o.ext ?? {};
  g.save(); if (sq) { g.translate(300, 975); g.scale(1 + 0.06 * sq, 1 - 0.06 * sq); g.translate(-300, -975); }
  const run = () => bodyFront(p, o, { mode: st.mode ?? "stand", phase: st.phase ?? 0, lift: 40, seed: o.seed ?? 4400, expr: st.expr ?? "sternDf", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0,
    tilt: st.tilt ?? 0, headTilt: st.headTilt ?? 0, back: !!st.back, armFn: armMixBs(st.L ?? ["hang", "hang", 0], st.R ?? ["hang", "hang", 0], st.wv ?? 0),
    behind: (c) => { if (x.hood) hoodDf(p, { ...c, cx: c.cx ?? 300, hc: c.hc }, mix(x.hood, "#000000", 0.2), false);
      if (x.cape) { const { tcx, T, chin, HH, u, torsoBot } = c; p.poly([[tcx - 1.0 * T.a, chin], [tcx - 1.3 * T.a, torsoBot + 0.25 * HH], [tcx + 1.3 * T.a, torsoBot + 0.25 * HH], [tcx + 1.0 * T.a, chin]], x.cape, 3 * u); } },
    front: (c) => { const { tcx, T, chin, HH, u, torsoBot } = c;
      if (x.drape) { p.band([[tcx - 1.0 * T.a, chin + 0.02 * HH], [tcx + 1.05 * T.a, torsoBot - 0.05 * HH]], x.drape, 0.2 * HH, 2.2 * u); p.band([[tcx - 1.0 * T.a, chin + 0.02 * HH], [tcx + 1.05 * T.a, torsoBot - 0.05 * HH]], "rgba(255,255,255,0.18)", 0.05 * HH, 0); }
      if (x.meander) { const y = torsoBot + 0.12 * HH; for (let i = -4; i <= 4; i++) { const xx = tcx + i * 0.24 * T.a; p.stroke([[xx, y], [xx, y - 8 * u], [xx + 8 * u, y - 8 * u], [xx + 8 * u, y - 3 * u]], 2 * u, x.meander); } } },
    afterHead: (c) => { const u = c.u, L = c.arms[0]?.pts[2], R = c.arms[1]?.pts[2];
      foreBs(p, c);
      if (st.cloth && L && R) clothDf(p, L, R, st.clothCol ?? "#c8402e", u, st.t ?? 0);
      if (st.scroll && L) scrollDf(p, L[0] + 4 * u, L[1] - 6 * u, u, 0.35);
      if (st.chisel && L) chiselDf(p, L[0], L[1], u);
      if (st.mallet && R) malletDf(p, R[0], R[1], u, st.wv ?? 0);
      if (st.cabbage) { const at = st.cabbage === "L" && L ? L : st.cabbage === "R" && R ? R : L && R ? [(L[0] + R[0]) / 2, (L[1] + R[1]) / 2] : null; if (at) cabbageDf(p, at[0], at[1] - 6 * u, u * (st.cabbage === "hug" ? 1.4 : 1.0)); }
      if (st.torch && R) torchDf(p, R[0], R[1], u, st.t ?? 0);
      if (st.hoe && R) hoeDf(p, R[0] + 6 * u, R[1] - 10 * u, u);
      handsBs(p, c); },
    headExtra: (c) => { const { cx, hc, W, HH, u } = c;
      if (st.back) { if (o.hat === "hair" || x.hairCol) hairBack(p, c, x.hairCol ?? o.hair, !!x.bun); if (x.tufts) tuftsDf(p, c, x.tufts); if (x.laurel) laurelDf(p, c, true); if (x.hood) hoodDf(p, c, x.hood, false); return; }
      if (x.tufts) tuftsDf(p, c, x.tufts);
      if (x.beard) beardDf(p, c, x.beard, st.talk ?? 0);
      if (x.laurel) laurelDf(p, c);
      if (x.hood) hoodDf(p, c, x.hood, true);
      if (x.straw) strawHatDf(p, c, st.hatRot ?? -0.08);
      if (x.band) headbandDf(p, c, x.band);
      if (x.bun) p.ell(cx, hc - 0.52 * HH, 22 * u, 17 * u, o.hair, 3 * u);
      if (st.hatOn) hatPtsDf(p, cx + 0.1 * W, hc - 0.5 * HH, 0.22, W, HH, u, "#e2c46a", "#d8b458", "#c8402e");
      if (st.sweat) sweat(p, c, st.sweat);
      if (st.q) qDf(p, cx + 0.55 * W, hc - 0.62 * HH, 0.9 * st.q); } });
  if ((st.mode ?? "stand") === "sit") seatedP(p, o, seatLegBs(o), 0.2, run); else run();
  // shirt draped over the shoulder (thrown at him), drawn over everything
  if (st.shirtOn) { const u = 2.8; p.poly([[200, 470], [300, 430], [390, 470], [410, 560], [360, 540], [350, 640], [240, 650], [230, 545], [180, 565]], "#e8a030", 3 * u); p.stroke([[262, 450], [300, 480], [338, 450]], 2.4 * u, INK); }
  g.restore(); };

const WHITE_DF = "#F4F3EF";
export const OUT_DF = {
  draco: { jacket: "#f4efe2", dress: "#f4efe2", pants: "#3a3048", boots: INK, skin: WHITE_DF, hat: null, ref: true, build: "greekDf", vol: true, belt: "#c8a23a", seed: 4401,
    ext: { beard: "#d8d4cc", tufts: "#d8d4cc", laurel: 1, meander: "#c8a23a", drape: "#e8e0cc" } },
  thief: { jacket: "#6a4a30", pants: "#3a3048", boots: INK, skin: WHITE_DF, hat: null, ref: true, build: "greekDf", vol: true, belt: "#3a2a1a", seed: 4407, ext: { hood: "#5a3a24" } },
  farmer: { jacket: "#a8b068", pants: "#3a3048", boots: INK, skin: WHITE_DF, hat: "hair", hair: "#3a2a1a", hairCut: 0.32, ref: true, build: "greekDf", vol: true, belt: "#6a4a24", seed: 4410, ext: { straw: 1 } },
  sneezer: { jacket: "#4a9a7a", pants: "#3a3048", boots: INK, skin: WHITE_DF, hat: "hair", hair: "#2a1a14", hairCut: 0.36, ref: true, build: "stoutDf", vol: true, belt: "#e2c27a", seed: 4413, ext: { drape: "#e8d8a0" } },
  asker: { jacket: "#4a72b0", pants: "#3a3048", boots: INK, skin: WHITE_DF, hat: "hair", hair: "#5a3a22", hairCut: 0.34, ref: true, build: "greekDf", vol: true, belt: "#e2c27a", seed: 4417 },
  bystander: { jacket: "#c8b89a", pants: "#3a3048", boots: INK, skin: WHITE_DF, hat: "hair", hair: "#1a1412", hairCut: 0.3, ref: true, build: "greekDf", vol: true, belt: "#7a5a3a", seed: 4421 },
  rebel: { jacket: "#3a3a40", pants: "#2a2a30", boots: INK, skin: WHITE_DF, hat: "hair", hair: "#1a1412", hairCut: 0.38, ref: true, build: "greekDf", vol: true, belt: "#8a2a2a", seed: 4425, ext: { band: "#c8282e" } },
  rival: { jacket: "#f0e8d8", dress: "#f0e8d8", pants: "#3a3048", boots: INK, skin: WHITE_DF, hat: "hair", hair: "#3a2a22", hairCut: 0.4, ref: true, build: "greekDf", vol: true, belt: "#c8a23a", seed: 4429, ext: { drape: "#7a3a9a", beard: "#3a2a22" } },
};
const FAN_COLS_DF = ["#c8402e", "#2f6aa8", "#e8a030", "#3a8a5a", "#8a3a8a", "#d86a8a", "#4ab0c0", "#a8582e", "#6a7ab8", "#c8a23a", "#e8e0cc", "#5a9a3a"];
const FAN_HAIR_DF = ["#1a1412", "#3a2a1a", "#5a3a22", "#2a1e1a", "#8a6a3a", "#1a1a22"];
/** a fan in the theatre crowd: v variant (outfit), pose cheer|throw|cloak|clap|love|peek, k = pose phase (quantised by the caller) */
export const fanOutDf = (v) => { const fem = v % 3 === 1; const o = { jacket: FAN_COLS_DF[v % FAN_COLS_DF.length], pants: "#3a3048", boots: INK, skin: WHITE_DF, hat: fem ? null : "hair", hair: FAN_HAIR_DF[v % FAN_HAIR_DF.length], hairCut: 0.3 + 0.04 * (v % 3),
  ref: true, build: v % 5 === 3 ? "stoutDf" : "greekDf", vol: true, belt: v % 2 ? "#e2c27a" : "#6a4a24", seed: 4500 + v * 13, ext: {} };
  if (fem) { o.dress = o.jacket; o.ext.bun = 1; o.ext.hairCol = o.hair; o.hat = "hair"; }
  if (v % 4 === 2) o.ext.drape = FAN_COLS_DF[(v + 5) % FAN_COLS_DF.length];
  if (v % 7 === 5) o.ext.beard = "#3a2a1a";
  return o; };
export const drawFanDf = (p, v, pose = "cheer", k = 0) => { const o = fanOutDf(v), c2 = FAN_COLS_DF[(v + 3) % FAN_COLS_DF.length];
  const st = { expr: pose === "love" ? "loveDf" : (v % 3 === 0 ? "laughDf" : "cheerDf"), blink: 0, wv: k };
  if (pose === "cheer") { st.L = ["cheerDf", "cheerDf", 1]; st.R = ["cheerDf", "cheerDf", 1]; }
  if (pose === "throw") { st.L = ["throwDf", "throwDf", 1]; st.R = ["throwDf", "throwDf", 1]; }
  if (pose === "cloak") { st.L = ["cloakUpDf", "cloakUpDf", 1]; st.R = ["cloakUpDf", "cloakUpDf", 1]; st.cloth = 1; st.clothCol = c2; st.t = k; }
  if (pose === "clap") { st.L = ["hang", "hugDf", 0.6 + 0.4 * k]; st.R = ["hang", "hugDf", 0.6 + 0.4 * k]; }
  if (pose === "love") { st.L = ["hang", "hugDf", 1]; st.R = ["hang", "hugDf", 1]; }
  if (pose === "banner") { st.L = ["cloakUpDf", "cloakUpDf", 1]; st.R = ["cloakUpDf", "cloakUpDf", 1]; }
  drawGreekDf(p, o, st); };

// ---------- the stone tablet: "LAWS OF DRACO" + four DEATH lines (500 x 750) ----------
/** st: { rows 0..4 (carved lines, fractional = carving the next one), chips 0..1 } */
export const drawTabletDf = (p, st = {}) => { const g = p.g, rows = st.rows ?? 4;
  rrDs(p, 18, 18, 464, 714, 10, "#d9d2c2", 6, "#5a4e44"); rrDs(p, 40, 40, 420, 670, 6, null, 3, "rgba(90,78,68,0.6)");
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(110,100,90,${0.1 * rndDf(i)})`; g.fillRect(30 + 440 * rndDf(i + 1), 30 + 690 * rndDf(i + 2), 3, 3); }
  const carve = (s, y, px, k = 1) => { if (k <= 0) return; g.save(); g.beginPath(); g.rect(0, y - px, 60 + 380 * k + (k >= 1 ? 1000 : 0), px * 2); g.clip();
    txtDf(g, s, 252, y + 2, px, "rgba(255,255,255,0.6)"); txtDf(g, s, 250, y, px, "#4a3e36"); g.restore(); };
  carve("LAWS", 108, 48); carve("OF DRACO", 162, 40);
  p.stroke([[110, 205], [390, 205]], 3, "#6a5e54");
  const R = ["I", "II", "III", "IV"]; for (let i = 0; i < 4; i++) { const k = Math.max(0, Math.min(1, rows - i)); carve(`${R[i]}. DEATH`, 290 + i * 108, 54, k); }
  if (st.chips) for (let i = 0; i < 6; i++) { const a = rndDf(i + 9) * 6.28, d = 30 * st.chips; p.ell(380 + Math.cos(a) * d, 290 + Math.floor(rows) * 108 + Math.sin(a) * d, 4, 3, "#bfb6a6", 1.4); } };
// the idea bubble with a single oil lamp (420 x 420), k pop
export const drawIdeaDf = (p, k = 1, t = 0) => { const g = p.g; if (k <= 0) return; g.save(); g.translate(210, 230); g.scale(k, k); g.translate(-210, -230);
  for (const [x, y, rx, ry] of [[210, 200, 150, 120], [110, 180, 70, 62], [310, 180, 70, 62], [170, 100, 70, 52], [260, 100, 70, 52], [150, 290, 70, 46], [270, 290, 70, 46]]) p.ell(x, y, rx, ry, "#ffffff", 6);
  for (const [x, y, rx, ry] of [[210, 200, 144, 114], [110, 180, 64, 56], [310, 180, 64, 56], [170, 100, 64, 46], [260, 100, 64, 46], [150, 290, 64, 40], [270, 290, 64, 40]]) p.ell(x, y, rx, ry, "#ffffff", 0);
  p.ell(110, 370, 24, 18, "#ffffff", 5); p.ell(70, 405, 12, 10, "#ffffff", 4);
  const gr = g.createRadialGradient(225, 150, 4, 225, 150, 90); gr.addColorStop(0, "rgba(255,220,120,0.85)"); gr.addColorStop(1, "rgba(255,220,120,0)"); g.fillStyle = gr; g.fillRect(130, 60, 190, 180);
  p.poly([[150, 230], [270, 230], [300, 205], [250, 190], [170, 196]], "#c8823a", 5); p.ell(210, 236, 64, 14, "#a8682e", 5); p.poly([[290, 208], [318, 196], [322, 206]], "#c8823a", 4);
  p.g.save(); p.g.translate(318 - 100 * 0.42, 200 - 212 * 0.42); p.g.scale(0.42, 0.42); drawFlameP(p, t, 1.0); p.g.restore();
  g.restore(); };
// the red DEATH stamp slamming onto the frame (640 x 320), k 0..1 (big + faint -> landed)
export const drawStampDf = (p, k = 1) => { const g = p.g; if (k <= 0) return; g.save(); g.translate(320, 160); g.rotate(-0.14); const sc = 1 + 1.4 * Math.max(0, 1 - k * 1.25); g.scale(sc, sc); g.globalAlpha = Math.min(1, k * 1.6);
  rrDs(p, -270, -110, 540, 220, 22, "rgba(216,40,46,0.1)", 14, "#d8282e"); rrDs(p, -248, -90, 496, 180, 14, null, 5, "#d8282e");
  txtDf(g, "DEATH", 0, 8, 138, "#d8282e", null, 0, "center", "900", "Georgia, serif");
  g.globalCompositeOperation = "destination-out"; for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(0,0,0,${0.5 * rndDf(i)})`; g.beginPath(); g.ellipse(-260 + 520 * rndDf(i + 1), -100 + 200 * rndDf(i + 2), 3 + 8 * rndDf(i + 3), 2 + 4 * rndDf(i + 4), 0, 0, 6.3); g.fill(); }
  g.restore(); };
// the punishment board (720 x 600): k_q pops the "?"
export const drawBoardDf = (p, kq = 0) => { const g = p.g; rrDs(p, 20, 20, 680, 560, 14, "#a8784a", 8); for (let i = 0; i < 7; i++) p.stroke([[34, 40 + i * 80], [686, 40 + i * 80]], 3, "rgba(60,30,10,0.35)");
  rrDs(p, 50, 50, 620, 500, 8, "#f2e6c4", 5); txtDf(g, "PUNISHMENTS", 360, 118, 62, "#4a2a1a");
  p.stroke([[110, 160], [610, 160]], 4, "#8a5a3a");
  txtDf(g, "SMALL CRIME", 90, 252, 38, "#3a2a1a", null, 0, "left"); txtDf(g, "DEATH", 630, 252, 44, "#c8282e", null, 0, "right", "900");
  txtDf(g, "BIG CRIME", 90, 372, 38, "#3a2a1a", null, 0, "left"); txtDf(g, "DEATH", 630, 372, 44, "#c8282e", null, 0, "right", "900");
  p.stroke([[90, 300], [630, 300]], 2, "rgba(90,60,40,0.4)"); p.stroke([[90, 420], [630, 420]], 2, "rgba(90,60,40,0.4)");
  if (kq > 0) { g.save(); g.translate(560, 480); g.scale(kq, kq); qDf(p, 0, 0, 1.1, "#c8282e"); g.restore(); txtDf(g, "(SORRY)", 280, 486, 34, `rgba(90,60,40,${Math.min(1, kq)})`); } };
// the DEATH plate on the button pedestal (420 x 140)
export const drawPlateDf = (p) => { rrDs(p, 14, 14, 392, 112, 12, "#c8a23a", 6, "#5a3a10"); rrDs(p, 30, 28, 360, 84, 8, null, 3, "rgba(90,58,16,0.6)"); txtDf(p.g, "DEATH", 210, 74, 68, "#5a1a14", null, 0, "center", "900"); };
// the fan-club banner (1400 x 380)
export const drawBannerDf = (p, t = 0) => { const g = p.g, w = (x) => 10 * Math.sin(x * 0.012 + t * 6.28);
  const top = [], bot = []; for (let x = 40; x <= 1360; x += 40) { top.push([x, 60 + w(x)]); bot.push([x, 320 + w(x) * 1.4]); }
  const pts = [...top, ...bot.reverse()]; p.poly(pts, "#f4ead2", 8); p.clip(pts, () => { for (let x = 40; x <= 1360; x += 80) p.stroke([[x, 50], [x + 20, 340]], 3, "rgba(160,120,80,0.18)"); });
  for (const s of [80, 1320]) { p.stroke([[s, 40], [s, 360]], 12, "#7a4e2e"); }
  txtDf(g, "DRACO FAN CLUB", 700, 196 + w(680) * 1.2, 96, "#c8282e", INK, 5, "center", "900");
  for (const [x, y, s] of [[170, 190, 0.9], [1230, 190, 0.9]]) { g.save(); g.translate(x, y + w(x)); g.scale(s, s); g.beginPath(); g.moveTo(0, 34); g.bezierCurveTo(-64, -10, -40, -62, 0, -30); g.bezierCurveTo(40, -62, 64, -10, 0, 34); g.fillStyle = "#ff5a7a"; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.restore(); } };
// thrown garments (300 x 300, centre anchor): kind hat|shirt|cloak|sock|scarf, col
export const drawGarmentDf = (p, kind = "cloak", col = "#c8402e", t = 0) => { const g = p.g, f = Math.sin(t * 6.28);
  if (kind === "hat") { p.ell(150, 180, 120, 34, "#e2c46a", 7); p.poly([[96, 178], [110, 104], [190, 104], [204, 178]], "#d8b458", 7); p.stroke([[98, 160], [202, 160]], 12, col); return; }
  if (kind === "shirt") { p.poly([[70, 110], [120, 80], [150, 96], [180, 80], [230, 110], [250, 160], [215, 165], [210, 240], [90, 240], [85, 165], [50, 160]], col, 7); p.stroke([[128, 86], [150, 110], [172, 86]], 5, INK); return; }
  if (kind === "sock") { p.poly([[120, 50], [180, 50], [182, 170], [220, 200], [218, 240], [150, 240], [120, 200]], "#f2f0ea", 7); for (let i = 0; i < 3; i++) p.stroke([[121, 70 + i * 22], [181, 70 + i * 22]], 9, "#c8282e"); return; }
  if (kind === "scarf") { p.poly([[40, 140 + 10 * f], [150, 110], [260, 140 - 10 * f], [250, 170 - 10 * f], [150, 145], [50, 170 + 10 * f]], col, 6); return; }
  const pts = [[40, 90 + 14 * f], [150, 60], [260, 90 - 14 * f], [270, 160], [240, 250 + 10 * f], [150, 228], [60, 250 - 10 * f], [30, 160]];
  p.poly(pts, col, 7); p.clip(pts, () => { for (let i = 0; i < 6; i++) p.stroke(curve([60 + i * 38, 70], [70 + i * 38 + 12 * f, 150], [60 + i * 38, 250]), 5, "rgba(0,0,0,0.14)"); p.stroke([[40, 100 + 14 * f], [260, 100 - 14 * f]], 12, "rgba(255,255,255,0.3)"); });
  p.stroke([[40, 92 + 14 * f], [150, 62], [260, 92 - 14 * f]], 9, mix(col, "#ffd27a", 0.6)); };
// the laundry pile (900 x 700, sole anchor at the bottom): k growth 0..1, sock on top, hearts drift
const PILE_COLS_DF = ["#c8402e", "#2f6aa8", "#e8a030", "#3a8a5a", "#8a3a8a", "#d86a8a", "#4ab0c0", "#a8582e", "#6a7ab8", "#c8a23a", "#5a9a3a", "#e8e0cc"];
export const drawPileDf = (p, k = 1, sock = 0) => { const g = p.g; if (k <= 0) return; const H = 560 * k, W = 300 + 520 * Math.min(1, k * 1.3);
  const n = Math.round(8 + 34 * k);
  for (let i = 0; i < n; i++) { const t = i / Math.max(1, n - 1), y = 690 - t * H * 0.92, ww = W * (1 - 0.72 * t) * (0.6 + 0.3 * rndDf(i)), x = 450 + (rndDf(i + 3) - 0.5) * W * (1 - t) * 0.7;
    const col = PILE_COLS_DF[i % PILE_COLS_DF.length], h = 70 + 50 * rndDf(i + 5), r = (rndDf(i + 7) - 0.5) * 0.5;
    g.save(); g.translate(x, y); g.rotate(r); const pts = [[-ww / 2, 0], [-ww / 2 + 20, -h * 0.8], [-ww * 0.1, -h], [ww * 0.2, -h * 0.85], [ww / 2, -h * 0.6], [ww / 2 - 10, 0]];
    p.poly(pts, col, 6); p.clip(pts, () => { for (let j = 0; j < 4; j++) p.stroke(curve([-ww / 2 + j * ww / 4, 0], [-ww / 2 + j * ww / 4 + 18, -h * 0.5], [-ww / 2 + j * ww / 4 + 6, -h]), 4, "rgba(0,0,0,0.13)"); });
    if (i % 5 === 2) p.stroke([[-ww / 2 + 6, -h * 0.4], [ww / 2 - 10, -h * 0.35]], 8, mix(col, "#ffd27a", 0.6)); g.restore(); }
  if (sock > 0) { g.save(); g.translate(470, 690 - H * 0.92 - 70 + 50 * (1 - sock)); g.rotate(0.3); g.scale(0.55, 0.55); g.translate(-150, -150); drawGarmentDf(p, "sock"); g.restore(); } };
export const drawQDf = (p, k = 1) => { if (k <= 0) return; const g = p.g; g.save(); g.translate(150, 150); g.scale(k, k); g.translate(-150, -150); qDf(p, 150, 160, 2.2); g.restore(); };
export const drawZDf = (p, t = 0) => { const g = p.g; for (let i = 0; i < 3; i++) { const k = (t + i / 3) % 1; g.save(); g.globalAlpha = Math.min(1, (1 - k) * 2.5) * Math.min(1, k * 5); txtDf(g, "z", 90 + i * 40 + Math.sin(k * 6) * 12, 250 - k * 190, 50 + 50 * k, "#ffffff", INK, 8, "center", "900", "Arial Black, Arial"); g.restore(); } };
/** sneeze spray (400 x 300): t 0..1 */
export const drawSneezeDf = (p, t = 0) => { const g = p.g; if (t <= 0 || t >= 1) return; g.save(); g.globalAlpha = Math.pow(1 - t, 1.2);
  for (let i = 0; i < 9; i++) { const a = -0.5 + i * 0.12, d = 40 + 230 * t * (0.7 + 0.3 * rndDf(i)); p.ell(60 + Math.cos(a) * d, 150 + Math.sin(a) * d, (10 + 12 * t) * (0.6 + 0.6 * rndDf(i + 2)), (8 + 10 * t), "#e8f6ff", 4); }
  txtDf(g, "ACHOO!", 220, 60, 56 * (0.7 + 0.3 * Math.min(1, t * 4)), "#ffffff", INK, 8, "center", "900", "Arial Black, Arial"); g.restore(); };
/** cheer lines around a crowd member / burst (300 x 300) */
export const drawCheerDf = (p, t = 0) => { const g = p.g; const a = Math.sin(Math.PI * Math.min(1, t)); g.save(); g.globalAlpha = a; for (let i = 0; i < 6; i++) { const an = -Math.PI / 2 + (i - 2.5) * 0.4, r0 = 70 + 30 * t, r1 = r0 + 40; p.stroke([[150 + Math.cos(an) * r0, 170 + Math.sin(an) * r0], [150 + Math.cos(an) * r1, 170 + Math.sin(an) * r1]], 8, "#fff4c8"); } g.restore(); };
