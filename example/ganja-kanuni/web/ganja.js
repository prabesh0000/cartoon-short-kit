// ================= "गाँजा कानुनी" (ganja-kanuni) cast; appended after draco.js (same module scope). Suffix Gj on every name.
// Rules (scripts/ganja-kanuni.md): both sides equal, nobody smokes/buys, no emblems, no real shop names, no maple leaf.
const rndGj = (i, s = 1) => { const x = Math.sin(i * 83.1 + s * 29.3) * 43758.5453; return x - Math.floor(x); };
const WGJ = "#F4F3EF";
const tGj = (g, s, x, y, px, col, maxW = 0, stroke = null, sw = 0) => { let f = px; if (maxW) { g.save(); g.font = `bold ${f}px ${DEVA_KH}`; const w = g.measureText(s).width; if (w > maxW) f *= maxW / w; g.restore(); } txtKh(g, s, x, y, f, col, stroke, sw, "center", "bold"); };
BUILD.adGj = { a: 138, torso: 0.92, legs: 0.78, tw: 1.1 };
BUILD.wideGj = { a: 140, torso: 0.94, legs: 0.74, tw: 1.28 };
BUILD.teenGj = { a: 138, torso: 0.8, legs: 0.66, tw: 1.0 };

FACE.strainGj = { eye: ["squeeze", "squeeze"], brow: [7, 7], mouth: "teeth" };
FACE.panicGj = { eye: ["shock", "shock"], brow: [-9, -9], mouth: "wave" };
FACE.confGj = { eye: ["dot", "dot"], brow: [-5, -5], mouth: "grin" };
FACE.confTalkGj = { eye: ["dot", "dot"], brow: [-6, -6], mouth: "O" };
FACE.warnGj = { eye: ["dot", "dot"], brow: [5, 5], mouth: "frown" };
FACE.warnTalkGj = { eye: ["dot", "dot"], brow: [4, 4], mouth: "O" };
FACE.proudGj = { eye: ["happy", "happy"], brow: [-6, -6], mouth: "smileWide" };
FACE.sadGj = { eye: ["lid", "lid"], brow: [-6, -6], mouth: "frown" };
FACE.gaspGj = { eye: ["shock", "shock"], brow: [-9, -9], mouth: "O" };
FACE.maskGj = { eye: ["shock", "shock"], brow: [-9, -9], mouth: "none" };
FACE.maskSadGj = { eye: ["lid", "lid"], brow: [-6, -6], mouth: "none" };
FACE.dizzyGj = { eye: ["squeeze", "lid"], brow: [-4, 6], mouth: "wave" };
FACE.joyGj = { eye: ["happy", "happy"], brow: [-7, -7], mouth: "laugh" };
FACE.slyGj = { eye: ["lid", "dot"], brow: [1, -11], mouth: "smirk" };
FACE.deadGj = { eye: ["lid", "lid"], brow: [0, 0], mouth: "dash" };

// poses: index 0 = card left (screen left), 1 = card right
const twoGj = (l, r) => [l, r];
POSES.tugGj = (c) => [-1, 1].map((s) => { const S = c.sh(s), w = 8 * c.u * (c.wv ?? 0); return { pts: [S, [c.tcx + s * 1.35 * c.T.a, S[1] - 6 * c.u + w * 0.5], [c.tcx + s * 1.86 * c.T.a, S[1] - 2 * c.u + w * s]], front: false }; });
POSES.pullRGj = (c) => { const L = c.sh(-1), R = c.sh(1), y = L[1] + 1 * c.u; return twoGj({ pts: [L, [c.tcx + 0.1 * c.T.a, y + 0.32 * c.HH], [c.tcx + 1.45 * c.T.a, y + 9 * c.u]], front: true }, { pts: [R, [c.tcx + 1.25 * c.T.a, y + 0.16 * c.HH], [c.tcx + 1.8 * c.T.a, y - 1 * c.u]], front: false }); };
POSES.pullLGj = (c) => { const L = c.sh(-1), R = c.sh(1), y = L[1] + 1 * c.u; return twoGj({ pts: [L, [c.tcx - 1.25 * c.T.a, y + 0.16 * c.HH], [c.tcx - 1.8 * c.T.a, y - 1 * c.u]], front: false }, { pts: [R, [c.tcx - 0.1 * c.T.a, y + 0.32 * c.HH], [c.tcx - 1.45 * c.T.a, y + 9 * c.u]], front: true }); };
POSES.showGj = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * 1.3 * c.T.a, S[1] + 0.26 * c.HH], [c.tcx + s * 1.72 * c.T.a, S[1] - 0.08 * c.HH]], front: false }; });
POSES.upGj = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * 1.28 * c.T.a, S[1] - 0.04 * c.HH], [c.tcx + s * 1.36 * c.T.a, S[1] - 0.6 * c.HH]], front: false }; });
POSES.chestGj = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * 1.14 * c.T.a, S[1] + 0.36 * c.HH], [c.tcx + s * 0.62 * c.T.a, c.chin + 0.42 * c.HH]], front: true }; });
POSES.hipGj = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * 1.55 * c.T.a, S[1] + 0.34 * c.HH], [c.tcx + s * 0.98 * c.T.a, c.torsoBot - 0.16 * c.HH]], front: false }; });
POSES.fileGj = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * 1.4 * c.T.a, S[1] + 0.36 * c.HH], [c.tcx + s * 1.12 * c.T.a, c.chin + 0.5 * c.HH]], front: true }; });
POSES.gripGj = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * 1.45 * c.T.a, S[1] - 0.05 * c.HH], [c.tcx + s * 1.28 * c.T.a, c.crown + 0.14 * c.HH]], front: false }; });
POSES.runGj = (c) => { const w = Math.sin((c.wv ?? 0) * 6.283); return [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * 1.35 * c.T.a, S[1] + 0.3 * c.HH], [c.tcx + s * (1.2 + 0.25 * w * s) * c.T.a, S[1] + (0.1 + 0.2 * w * s) * c.HH]], front: false }; }); };
POSES.caseGj = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * 1.25 * c.T.a, S[1] + 0.3 * c.HH], [c.tcx + s * 1.38 * c.T.a, S[1] + 0.62 * c.HH]], front: false }; });

// ---------- props in hands ----------
const clipGj = (p, x, y, u) => { rrDs(p, x - 27 * u, y - 36 * u, 50 * u, 64 * u, 4 * u, "#8a5a34", 2.6 * u); rrDs(p, x - 23 * u, y - 30 * u, 42 * u, 54 * u, 2 * u, "#ffffff", 1.4 * u); rrDs(p, x - 12 * u, y - 40 * u, 20 * u, 9 * u, 3 * u, "#b8c0c8", 2 * u); for (let i = 0; i < 4; i++) p.stroke([[x - 17 * u, y + (-18 + i * 11) * u], [x + (i % 2 ? 6 : 13) * u, y + (-18 + i * 11) * u]], 2.4 * u, i === 1 ? "#c8323a" : "#7a8494"); };
const ticketGj = (p, x, y, u, r = -0.2) => { const g = p.g; g.save(); g.translate(x + 6 * u, y - 12 * u); g.rotate(r); rrDs(p, -34 * u, -17 * u, 68 * u, 33 * u, 4 * u, "#ffe9a8", 2.6 * u); tGj(g, "पोखरा", 0, 0, 20 * u, "#a8322c", 58 * u); g.restore(); };
const caseGjF = (p, x, y, u) => { p.stroke([[x - 9 * u, y + 8 * u], [x - 9 * u, y - 1 * u], [x + 9 * u, y - 1 * u], [x + 9 * u, y + 8 * u]], 3.6 * u, INK); rrDs(p, x - 32 * u, y + 8 * u, 64 * u, 46 * u, 7 * u, "#d86a3a", 3 * u); for (const k of [-16, 16]) p.stroke([[x + k * u, y + 9 * u], [x + k * u, y + 53 * u]], 4 * u, "#7a3420"); };
const sackGj = (p, x, y, u, full) => { const w = (15 + 26 * full) * u, h = (44 + 22 * full) * u; p.poly([[x - 7 * u, y], [x + 7 * u, y], [x + w, y + h * 0.7], [x + w * 0.7, y + h], [x - w * 0.7, y + h], [x - w, y + h * 0.7]], "#a88a5c", 3 * u); p.stroke([[x - 9 * u, y + 5 * u], [x + 9 * u, y + 5 * u]], 4 * u, "#5a4024"); if (full < 0.3) p.stroke([[x - 4 * u, y + h * 0.4], [x + 5 * u, y + h * 0.7]], 2 * u, "rgba(40,25,10,0.5)"); };
/** the case file held in front: open 0 (shut, title showing) .. 1 (open, pages facing him) */
const fileGj = (p, a, b, u, open = 0) => { const g = p.g, cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2 - 6 * u, w = Math.abs(b[0] - a[0]) * 0.5 + 2 * u, h = 44 * u;
  const sp = open * 16 * u; p.poly([[cx - w, cy - h - sp * 0.35], [cx, cy - h + sp], [cx + w, cy - h - sp * 0.35], [cx + w, cy + h - sp * 0.35], [cx, cy + h + sp], [cx - w, cy + h - sp * 0.35]], "#b8823e", 3.4 * u);
  if (open > 0.1) { p.poly([[cx - w + 6 * u, cy - h - sp * 0.35 - 7 * u], [cx, cy - h + sp - 6 * u], [cx, cy - h + sp], [cx - w + 6 * u, cy - h - sp * 0.35]], "#fbf4e0", 2 * u); p.poly([[cx + w - 6 * u, cy - h - sp * 0.35 - 7 * u], [cx, cy - h + sp - 6 * u], [cx, cy - h + sp], [cx + w - 6 * u, cy - h - sp * 0.35]], "#fbf4e0", 2 * u); p.stroke([[cx, cy - h + sp], [cx, cy + h + sp]], 3 * u, "rgba(60,30,10,0.55)"); }
  rrDs(p, cx - w * 0.68, cy - 20 * u + sp * 0.4, w * 1.36, 40 * u, 4 * u, "#fbf4e0", 2.6 * u); tGj(g, "१९७३", cx, cy + 2 * u + sp * 0.4, 34 * u, "#a8282c", w * 1.2); };

// ---------- outfits ----------
const OGJ = (o) => ({ pants: "#3a3048", boots: INK, skin: WGJ, hat: "hair", hair: "#1a1412", hairCut: 0.35, ref: true, build: "adGj", vol: true, ...o });
export const OUT_GJ = {
  narr: OGJ({ jacket: "#2f6a9a", seed: 9301, k: "hoodie", topi: 1 }),
  farmer: OGJ({ jacket: "#e8dcc0", seed: 9311, k: "vest", vest: "#4f7a3a", patuka: "#c8503a", doko: 1, topi: 0, straw: 1 }),
  doctor: OGJ({ jacket: "#f6f6f2", seed: 9321, k: "coat", under: "#3f8f9a", bun: 1, hair: "#2a1a14" }),
  keeper: OGJ({ jacket: "#e6cf9a", seed: 9331, k: "vest", vest: "#7a3a2a", topi: 1, stache: 1, build: "wideGj" }),
  smug: OGJ({ jacket: "#3a3e4a", seed: 9341, k: "plain", mask: "#22242c", beanie: "#22242c" }),
  teen: OGJ({ jacket: "#e8963a", seed: 9351, k: "hoodie", build: "teenGj", cap: "#c8403a", pack: "#3a5a9a", hair: "#2a1a14" }),
  runner: OGJ({ jacket: "#f2b83a", seed: 9361, k: "floral", shades: 1, hair: "#3a2418", hairCut: 0.3 }),
};
const PEDC = ["#c8503e", "#3a7ab0", "#e0a03a", "#4a8a62", "#8a4a8a", "#d8728a", "#5aa8b0", "#7a6ab8", "#b8683a", "#8a9a4a"];
export const pedGj = (v, retro = 0) => { const fem = v % 3 === 1, o = OGJ({ jacket: retro ? ["#c87a3a", "#8a5a7a", "#d8b45a", "#6a8a5a", "#b8503a", "#e8dcc0"][v % 6] : PEDC[v % 10], seed: 9400 + v * 13, k: retro ? (v % 2 ? "floral" : "vest") : ["plain", "hoodie", "stripe", "floral"][v % 4], vest: ["#5a3a2a", "#3a4a5a"][v % 2], build: v % 5 === 2 ? "wideGj" : "adGj", hair: ["#1a1412", "#3a2418", "#2a1e1a"][v % 3], hairCut: 0.3 + 0.03 * (v % 3) }); if (fem) { o.bun = 1; o.dress = o.jacket; o.k = "sari"; o.sari = PEDC[(v + 4) % 10]; } else if (v % 4 === 0) o.topi = 1; else if (v % 4 === 3) o.cap = PEDC[(v + 2) % 10]; if (retro && v % 6 === 5) { o.long = "#6a4424"; o.band = "#c8403a"; o.k = "floral"; o.topi = 0; } return o; };

const clothGj = (p, c, o) => { const { tcx, T, chin, HH, u, torsoBot, tp } = c, bot = torsoBot;
  if (o.k === "hoodie") { p.poly([[tcx - 0.55 * T.a, bot - 0.22 * HH], [tcx + 0.55 * T.a, bot - 0.22 * HH], [tcx + 0.7 * T.a, bot - 0.05 * HH], [tcx - 0.7 * T.a, bot - 0.05 * HH]], mix(o.jacket, "#000000", 0.14), 2.6 * u); for (const s of [-1, 1]) { p.stroke([[tcx + s * 0.16 * T.a, chin + 0.04 * HH], [tcx + s * 0.2 * T.a, chin + 0.28 * HH]], 2.6 * u, "#f2ecdf"); p.dot(tcx + s * 0.2 * T.a, chin + 0.29 * HH, 3.2 * u, "#f2ecdf"); } }
  if (o.k === "vest") { p.clip(tp, () => { for (const s of [-1, 1]) p.poly([[tcx + s * 0.22 * T.a, chin - 0.1 * HH], [tcx + s * 0.34 * T.a, bot + 0.1 * HH], [tcx + s * 1.3 * T.a, bot + 0.1 * HH], [tcx + s * 1.3 * T.a, chin - 0.1 * HH]], o.vest, 3 * u); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) p.stroke([[tcx + s * (0.45 + 0.16 * i) * T.a, chin], [tcx + s * (0.5 + 0.16 * i) * T.a, bot]], 1.4 * u, "rgba(255,255,255,0.16)"); if (o.patuka) { p.band([[tcx - 1.3 * T.a, bot - 0.16 * HH], [tcx + 1.3 * T.a, bot - 0.16 * HH]], o.patuka, 0.14 * HH, 2.4 * u); for (let i = 0; i < 7; i++) p.dot(tcx + (-0.8 + i * 0.27) * T.a, bot - 0.16 * HH, 2.6 * u, "#f2d28a"); } }); }
  if (o.k === "coat") { p.clip(tp, () => { p.poly([[tcx - 0.3 * T.a, chin - 0.1 * HH], [tcx + 0.3 * T.a, chin - 0.1 * HH], [tcx, chin + 0.44 * HH]], o.under, 2.6 * u); p.stroke([[tcx, chin + 0.44 * HH], [tcx, bot + 0.1 * HH]], 2.4 * u, "#9aa4ac"); for (let i = 0; i < 2; i++) p.dot(tcx + 0.1 * T.a, chin + (0.54 + 0.17 * i) * HH, 2.8 * u, "#7a8490"); rrDs(p, tcx + 0.34 * T.a, chin + 0.5 * HH, 0.36 * T.a, 0.2 * HH, 3 * u, "#eceeec", 2 * u); });
    p.stroke(curve([tcx - 0.42 * T.a, chin + 0.0 * HH], [tcx - 0.44 * T.a, chin + 0.42 * HH], [tcx - 0.1 * T.a, chin + 0.44 * HH]), 4 * u, "#2a3440"); p.stroke(curve([tcx + 0.42 * T.a, chin + 0.0 * HH], [tcx + 0.44 * T.a, chin + 0.3 * HH], [tcx + 0.3 * T.a, chin + 0.4 * HH]), 4 * u, "#2a3440"); p.ell(tcx - 0.08 * T.a, chin + 0.46 * HH, 7 * u, 7 * u, "#c8d0d8", 2.6 * u); }
  if (o.k === "floral") p.clip(tp, () => { for (let i = 0; i < 16; i++) { const x = tcx + (rndGj(i) - 0.5) * 2 * T.a, y = chin + rndGj(i + 5) * (bot - chin), c1 = ["#ffffff", "#d8403a", "#2f7a8a"][i % 3]; for (let k = 0; k < 5; k++) p.dot(x + Math.cos(k * 1.257) * 5 * u, y + Math.sin(k * 1.257) * 5 * u, 3.4 * u, c1); p.dot(x, y, 2.6 * u, "#ffd23a"); } });
  if (o.k === "stripe") p.clip(tp, () => { for (let i = 0; i < 6; i++) p.band([[tcx - 1.3 * T.a, chin + (0.1 + 0.17 * i) * HH], [tcx + 1.3 * T.a, chin + (0.1 + 0.17 * i) * HH]], "rgba(255,255,255,0.75)", 0.065 * HH, 0); });
  if (o.k === "sari") p.band([[tcx - 0.9 * T.a, chin + 0.02 * HH], [tcx + 0.95 * T.a, bot - 0.05 * HH]], o.sari, 0.24 * HH, 2.4 * u); };

/** st: { expr, blink, look, L, R, wv, tilt, headTilt, squash, mode, phase, back, clip, ticket, case, sack, file(0..1), sweat, moneyIn } */
export const drawGj = (p, o, st = {}) => { const g = p.g, sq = st.squash ?? 0; g.save(); if (sq) { g.translate(300, 975); g.scale(1 + 0.06 * sq, 1 - 0.06 * sq); g.translate(-300, -975); }
  const run = () => bodyFront(p, o, { mode: st.mode ?? "stand", phase: st.phase ?? 0, lift: 46, seed: o.seed, expr: st.expr ?? "flatDf", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0, tilt: st.tilt ?? 0, headTilt: st.headTilt ?? 0, back: !!st.back,
    armFn: armMixBs(st.L ?? ["hang", "hang", 0], st.R ?? ["hang", "hang", 0], st.wv ?? 0),
    behind: (c) => { const { tcx, T, chin, HH, u, torsoBot, hc, W } = c;
      if (o.k === "hoodie") p.ell(tcx, chin + 0.02 * HH, 0.92 * T.a, 0.1 * HH, mix(o.jacket, "#000000", 0.25), 3.4 * u);
      if (o.doko) { const y0 = chin - 0.1 * HH, y1 = torsoBot, pts = [[tcx - 1.42 * T.a, y0], [tcx + 1.42 * T.a, y0], [tcx + 0.95 * T.a, y1], [tcx - 0.95 * T.a, y1]]; for (let i = 0; i < 9; i++) p.ell(tcx + (-1.2 + i * 0.3) * T.a, y0 - 4 * u, 15 * u, 12 * u, i % 2 ? "#5a9a3a" : "#7ab44a", 2.4 * u); p.poly(pts, "#c8964e", 3.4 * u); p.clip(pts, () => { for (let i = -10; i < 12; i++) { p.stroke([[tcx + i * 14 * u, y0], [tcx + i * 14 * u + 60 * u, y1]], 2.4 * u, "rgba(90,52,20,0.6)"); p.stroke([[tcx + i * 14 * u, y0], [tcx + i * 14 * u - 60 * u, y1]], 2.4 * u, "rgba(90,52,20,0.6)"); } }); p.stroke([pts[0], pts[1]], 6 * u, "#8a5a28"); }
      if (o.pack) rrDs(p, tcx - 1.2 * T.a, chin + 0.04 * HH, 2.4 * T.a, 0.72 * HH, 12 * u, o.pack, 3.2 * u);
      if (o.long) p.ell(300, hc + 0.12 * HH, 0.56 * W, 0.62 * HH, o.long, 3 * u); },
    front: (c) => { clothGj(p, c, o); if (o.pack) for (const s of [-1, 1]) p.band([[c.tcx + s * 0.58 * c.T.a, c.chin - 0.02 * c.HH], [c.tcx + s * 0.62 * c.T.a, c.torsoBot - 0.2 * c.HH]], o.pack, 9 * c.u, 2 * c.u); },
    afterHead: (c) => { const u = c.u, L = c.arms[0]?.pts[2], R = c.arms[1]?.pts[2]; foreBs(p, c);
      if (st.clip && L) clipGj(p, L[0] + 8 * u, L[1] - 4 * u, u); if (st.ticket && R) ticketGj(p, R[0], R[1], u); if (st.case && L) caseGjF(p, L[0], L[1], u); if (st.sack !== undefined && R) sackGj(p, R[0], R[1], u, st.sack); if (st.file !== undefined && L && R) fileGj(p, L, R, u, st.file);
      if (st.pin && R) { p.stroke([[R[0], R[1]], [R[0] + 3 * u, R[1] - 16 * u]], 5 * u, INK); }
      handsBs(p, c); },
    headExtra: (c) => { const { cx, hc, W, HH, u, crown } = c;
      if (st.back) { hairBack(p, c, o.hair, !!o.bun); if (o.topi) topiM(p, c); return; }
      if (o.long) for (const s of [-1, 1]) p.poly([[cx + s * 0.48 * W, hc - 0.2 * HH], [cx + s * 0.6 * W, hc + 0.5 * HH], [cx + s * 0.4 * W, hc + 0.52 * HH], [cx + s * 0.42 * W, hc - 0.05 * HH]], o.long, 2.6 * u);
      if (o.band) headbandDf(p, c, o.band); if (o.topi) topiM(p, c); if (o.straw) strawHatDf(p, c, -0.06);
      if (o.bun) p.ell(cx, hc - 0.53 * HH, 22 * u, 17 * u, o.hair, 3 * u);
      if (o.beanie) { const y = hc - 0.2 * HH, P = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * (1 + i / 14); P.push([cx + Math.cos(a) * 0.51 * W, y + Math.sin(a) * 0.36 * HH]); } p.poly(P, o.beanie, 3 * u); p.band([[cx - 0.52 * W, y], [cx + 0.52 * W, y]], mix(o.beanie, "#ffffff", 0.18), 11 * u, 2.4 * u, "round"); }
      if (o.cap) { const y = hc - 0.22 * HH, P = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * (1 + i / 14); P.push([cx + Math.cos(a) * 0.5 * W, y + Math.sin(a) * 0.33 * HH]); } p.poly(P, o.cap, 3 * u); p.poly([[cx - 0.5 * W, y], [cx + 0.3 * W, y], [cx + 0.1 * W, y + 11 * u], [cx - 0.66 * W, y + 9 * u]], mix(o.cap, "#000000", 0.2), 2.8 * u); }
      if (o.stache) for (const s of [-1, 1]) p.poly(curve([cx, hc + 0.14 * HH], [cx + s * 0.14 * W, hc + 0.1 * HH], [cx + s * 0.24 * W, hc + 0.19 * HH]).concat(curve([cx + s * 0.24 * W, hc + 0.19 * HH], [cx + s * 0.12 * W, hc + 0.2 * HH], [cx, hc + 0.18 * HH])), "#2a1a14", 2 * u);
      if (o.mask) { const y = hc + 0.1 * HH; p.poly([[cx - 0.49 * W, y], [cx + 0.49 * W, y], [cx + 0.36 * W, hc + 0.42 * HH], [cx, hc + 0.52 * HH], [cx - 0.36 * W, hc + 0.42 * HH]], o.mask, 3 * u); }
      if (st.sweat) sweat(p, c, st.sweat); } });
  if ((st.mode ?? "stand") === "sit") seatedP(p, o, seatLegBs(o), 0.2, run); else run();
  if (o.shades && !st.back) { /* pushed up on the head when he wilts */ const H = headBlob(1, BUILD[o.build].a, 0), W = 2 * H.a, HH = 2 * H.b, Bd = BUILD[o.build], hc = 975 - (Bd.legs + Bd.torso) * HH - H.b, u = W / 100, y = hc + (st.up ? -0.3 : 0.0) * HH; g.save(); g.translate(300, hc); g.rotate(((st.headTilt ?? 0) + (st.tilt ?? 0)) * Math.PI / 180); g.translate(-300, -hc); for (const s of [-1, 1]) { rrDs(p, 300 + s * 0.18 * W - 0.145 * W, y - 0.09 * W, 0.29 * W, 0.18 * W, 0.06 * W, "#14141c", 2.6 * u); p.stroke([[300 + s * 0.18 * W - 0.06 * W, y - 0.05 * W], [300 + s * 0.18 * W - 0.01 * W, y + 0.03 * W]], 3 * u, "rgba(255,255,255,0.6)"); } p.stroke([[300 - 0.05 * W, y - 0.03 * W], [300 + 0.05 * W, y - 0.03 * W]], 3.6 * u, "#14141c"); g.restore(); }
  g.restore(); };

// ---------- the potted plant with a face (400 x 560, sole at the bottom) ----------
const leafGj = (p, x, y, s, rot, col) => { const g = p.g; g.save(); g.translate(x, y); g.rotate(rot); for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.44, L = s * (1 - 0.13 * Math.abs(i - 3)), w = s * 0.12, pt = (d, o) => [Math.sin(a) * d + Math.cos(a) * o, -Math.cos(a) * d + Math.sin(a) * o]; const P = [[0, 0]]; for (let k = 1; k <= 5; k++) { const t = k / 6, ww = w * Math.sin(t * 3.14) * (k % 2 ? 1.15 : 0.85); P.push(pt(L * t, ww)); } P.push(pt(L, 0)); for (let k = 5; k >= 1; k--) { const t = k / 6, ww = w * Math.sin(t * 3.14) * (k % 2 ? 1.15 : 0.85); P.push(pt(L * t, -ww)); } p.poly(P, col, 4); p.stroke([[0, 0], pt(L * 0.85, 0)], 2, "rgba(20,60,20,0.5)"); } g.restore(); };
export const drawPlantGj = (p, st = {}) => { const sw = st.sway ?? 0, e = st.expr ?? "worry"; p.stroke(curve([200, 400], [200 + sw * 8, 260], [200 + sw * 26, 120]), 11, "#3a6a2c");
  for (const [x, y, s, r, c] of [[196, 330, 116, -1.25, "#4a8a3a"], [206, 330, 116, 1.25, "#4a8a3a"], [198, 240, 122, -0.85, "#5a9e42"], [206, 240, 122, 0.85, "#5a9e42"], [200, 150, 128, 0, "#6cb44e"]]) leafGj(p, x + sw * (400 - y) * 0.09, y, s, r + sw * 0.1, c);
  if (st.field) return;
  p.poly([[96, 372], [304, 372], [280, 548], [120, 548]], "#c8683c", 8); rrDs(p, 82, 344, 236, 46, 10, "#d87c4a", 8); const y = 452; for (const s of [-1, 1]) { const x = 200 + s * 36; if (e === "worry") { p.ell(x, y, 17, 19, "#ffffff", 5); p.dot(x + 5 * (st.look ?? 0), y + 3, 7, INK); p.stroke([[x - 16, y - 24 - s * 7], [x + 16, y - 24 + s * 7]], 6); } else if (e === "happy") p.stroke(curve([x - 14, y + 5], [x, y - 13], [x + 14, y + 5]), 7); else { p.stroke([[x - 14, y], [x + 14, y]], 7); } }
  if (e === "worry") p.stroke([[182, 494], [191, 488], [200, 494], [209, 488], [218, 494]], 6); else if (e === "happy") p.stroke(curve([176, 482], [200, 510], [224, 482]), 7); else p.stroke([[186, 492], [214, 492]], 7);
  if (st.sweat) for (const [x, yy] of [[300, 420], [96, 440]]) p.ell(x + 6, yy + 34 * st.sweat, 9, 13, "#9ad4f2", 4); };

// ---------- signs, papers, boards ----------
const boardGj = (p, w, h, col, ol = 9, r = 14) => { rrDs(p, 10, 10, w - 20, h - 20, r, col, ol); rrDs(p, 26, 26, w - 52, h - 52, r * 0.7, null, 4, "rgba(255,240,210,0.55)"); };
export const drawTagGj = (p, s, col) => { boardGj(p, 400, 130, col, 8); tGj(p.g, s, 200, 70, 78, "#fff8e8", 340); };
export const drawShopGj = (p) => { boardGj(p, 1100, 230, "#2f6a4a", 11); for (let i = 0; i < 70; i++) { p.g.fillStyle = `rgba(240,225,190,${0.16 * rndGj(i)})`; p.g.fillRect(30 + 1040 * rndGj(i + 1), 30 + 170 * rndGj(i + 2), 14 * rndGj(i + 3), 4); } tGj(p.g, "गाँजा पसल", 550, 122, 138, "#ffe7a8", 900, "#1a2a20", 10); };
export const drawLicGj = (p, st = {}) => { const g = p.g; rrDs(p, 10, 10, 580, 740, 12, "#8a5a2e", 10); rrDs(p, 34, 34, 532, 692, 6, "#5a3418", 5); rrDs(p, 48, 48, 504, 664, 4, "#f6e8c4", 3); rrDs(p, 68, 68, 464, 624, 4, null, 5, "#a8823a"); rrDs(p, 80, 80, 440, 600, 4, null, 2, "#a8823a");
  tGj(g, "सरकारी", 300, 150, 60, "#7a4a1c", 380); tGj(g, "लाइसेन्स", 300, 236, 98, "#a8282c", 420); p.stroke([[150, 300], [450, 300]], 4, "#a8823a"); tGj(g, "गाँजा बिक्री अनुमति", 300, 346, 44, "#4a3220", 410); for (let i = 0; i < 4; i++) p.stroke([[116, 404 + i * 36], [i === 3 ? 300 : 484, 404 + i * 36]], 5, "rgba(90,64,40,0.42)");
  const cx = 432, cy = 600; for (let i = 0; i < 18; i++) { const a = i * 0.349; p.dot(cx + Math.cos(a) * 52, cy + Math.sin(a) * 52, 12, "#c8323a"); } p.ell(cx, cy, 52, 52, "#c8323a", 4); p.ell(cx, cy, 36, 36, null, 4); p.stroke([[cx - 16, cy + 2], [cx - 4, cy + 14], [cx + 18, cy - 14]], 8, "#ffe9c8"); p.stroke(curve([120, 620], [180, 560], [220, 624]).concat(curve([220, 624], [250, 590], [290, 612])), 5, "#2a3a7a");
  if (st.gl) { g.save(); g.beginPath(); g.rect(48, 48, 504, 664); g.clip(); const x = -200 + 1000 * st.gl; g.fillStyle = "rgba(255,255,255,0.5)"; g.beginPath(); g.moveTo(x, 48); g.lineTo(x + 90, 48); g.lineTo(x - 120, 712); g.lineTo(x - 210, 712); g.fill(); g.restore(); }
  if (st.k > 0) { const k = st.k, sc = 1 + 1.3 * (1 - k); g.save(); g.translate(300, 400); g.rotate(-0.3); g.scale(sc, sc); g.globalAlpha = Math.min(1, k * 1.5); rrDs(p, -236, -92, 472, 184, 18, "rgba(214,36,44,0.14)", 15, "#d6242c"); tGj(g, "खारेज", 0, 6, 142, "#d6242c", 420); g.restore(); } };
export const drawPlateGj = (p, s, col = "#22384a", fg = "#ffe7a8") => { boardGj(p, 900, 220, col, 11); tGj(p.g, s, 450, 116, 138, fg, 780); };
export const drawCountGj = (p, v = 0) => { const g = p.g; rrDs(p, 10, 10, 780, 330, 24, "#14222e", 12); rrDs(p, 32, 32, 736, 286, 14, "#0c161e", 4, "#e2b03a"); tGj(g, npDs(v.toFixed(1)), 400, 128, 170, "#ffd25a", 660); tGj(g, "अर्ब डलर / वर्ष", 400, 262, 72, "#f4efe6", 640); };
export const drawYearGj = (p, n = 1, fl = 0) => { const g = p.g; rrDs(p, 14, 40, 472, 540, 14, "#fbf6ea", 9); p.poly([[14, 60], [486, 60], [486, 176], [14, 176]], "#c8323a", 8); for (const x of [130, 370]) { p.ell(x, 48, 15, 24, "#9aa2aa", 6); } tGj(g, "वर्ष", 250, 122, 88, "#fff2dc"); tGj(g, npDs(n), 250, 392, 330, n === 3 ? "#c8323a" : "#22283a"); if (fl > 0 && fl < 1) { const h = 400 * Math.cos(fl * 1.5708); p.poly([[14, 176], [486, 176], [486 - 24 * fl, 176 + h], [14 + 24 * fl, 176 + h]], "#efe6d2", 7); } };
export const drawThaiGj = (p, st = {}) => { const g = p.g, k = st.k ?? 0; if (k < 0.5) { boardGj(p, 700, 260, "#2f9a5a", 11); tGj(g, "खुला", 350, 136, 170, "#ffffff", 560); } else { boardGj(p, 700, 260, "#c8323a", 11); tGj(g, "डाक्टरको पर्ची", 350, 92, 92, "#fff2dc", 600); tGj(g, "चाहिन्छ", 350, 182, 92, "#ffe08a", 600); } };
export const drawRuleSignGj = (p) => { boardGj(p, 900, 440, "#1f5a9a", 13, 22); tGj(p.g, "नियम पालना", 450, 156, 148, "#ffffff", 760); tGj(p.g, "गर्नुस्", 450, 310, 148, "#ffe08a", 700); };
export const drawBookGj = (p) => { const g = p.g; rrDs(p, 8, 8, 604, 644, 12, "#b8282e", 11); p.poly([[10, 12], [70, 12], [70, 648], [10, 648]], "#8a1a22", 7); rrDs(p, 98, 40, 486, 580, 8, null, 7, "#f2cf7a"); tGj(g, "नियम", 342, 330, 220, "#ffe7a8", 430, "#5a1016", 12); for (const [x, y] of [[128, 70], [554, 70], [128, 590], [554, 590]]) p.dot(x, y, 12, "#f2cf7a"); };
export const drawScrollGj = (p, k = 1) => { const g = p.g, h = 90 + 800 * k; const pts = [[70, 60], [830, 60], [830, h], [70, h]]; p.poly(pts, "#f8ebc8", 9); g.save(); g.beginPath(); g.rect(74, 64, 752, h - 70); g.clip(); rrDs(p, 100, 110, 700, 740, 8, null, 5, "#b88a3a"); tGj(g, "गण्डकी", 450, 220, 150, "#1f5a7a", 620); tGj(g, "खेतीको", 450, 400, 130, "#3a2a1c", 620); tGj(g, "कानुन", 450, 560, 180, "#a8282c", 640); tGj(g, "२०८३", 450, 736, 96, "#4a7a3a", 400); g.restore(); for (const y of [60, h]) { rrDs(p, 24, y - 34, 852, 68, 30, "#a8683a", 9); for (const x of [24, 876]) p.ell(x, y, 22, 40, "#c8923a", 8); } };
/** the hero sign: rows tick/cross pops k1 k2 k3 */
export const drawUseGj = (p, k = [0, 0, 0]) => { const g = p.g; boardGj(p, 900, 1000, "#f6efdc", 14, 26); const rows = [["औषधि", 0], ["उद्योग", 0], ["तान्न", 1]]; rows.forEach(([s, bad], i) => { const y = 200 + i * 300; if (i) p.stroke([[80, y - 150], [820, y - 150]], 5, "rgba(60,50,40,0.35)"); tGj(g, s, 310, y, 178, "#22283a", 440); const kk = k[i]; rrDs(p, 610, y - 92, 184, 184, 22, "#ffffff", 8); if (kk > 0) { const sc = 1 + 1.2 * (1 - kk); g.save(); g.translate(702, y); g.scale(sc, sc); g.globalAlpha = Math.min(1, kk * 1.5); if (bad) { p.stroke([[-58, -58], [58, 58]], 34, "#d6242c"); p.stroke([[58, -58], [-58, 58]], 34, "#d6242c"); } else p.stroke([[-62, 4], [-18, 52], [70, -60]], 34, "#2f9a4a"); g.restore(); } }); };
export const drawPoster = (p) => { boardGj(p, 500, 200, "#ffffff", 8); };
export const drawHealthGj = (p) => { boardGj(p, 1100, 190, "#1f7a7a", 10); tGj(p.g, "स्वास्थ्य चौकी", 550, 102, 124, "#ffffff", 900); };
/** the brain bubble: ok 0 = bright idea brain, 1 = scribbled static */
export const drawBrainGj = (p, st = {}) => { const g = p.g, k = st.k ?? 1, z = st.z ?? 0, t = st.t ?? 0; g.save(); g.translate(260, 240); g.scale(k, k); g.translate(-260, -240); const cl = [[260, 210, 190, 140], [130, 220, 80, 76], [390, 220, 80, 76], [200, 110, 92, 70], [330, 110, 92, 70], [260, 300, 130, 60]]; for (const s of [[150, 400, 24, 18], [108, 440, 14, 11]]) p.ell(...s, "#ffffff", 7); for (const c of cl) p.ell(...c, null, 13); for (const c of cl) p.ell(...c, "#ffffff", 0);
  const col = mix("#f7a8b4", "#a8a4b4", z); for (const [x, y, rx, ry] of [[196, 180, 66, 56], [320, 180, 66, 56], [180, 240, 60, 50], [336, 240, 60, 50], [258, 160, 56, 48], [258, 250, 70, 54]]) p.ell(x, y, rx, ry, null, 12); for (const [x, y, rx, ry] of [[196, 180, 66, 56], [320, 180, 66, 56], [180, 240, 60, 50], [336, 240, 60, 50], [258, 160, 56, 48], [258, 250, 70, 54]]) p.ell(x, y, rx, ry, col, 0); p.stroke(curve([258, 118], [250, 200], [260, 296]), 6, "rgba(120,40,60,0.6)"); for (const [x, y, s] of [[190, 180, 1], [320, 176, -1], [186, 246, 1], [330, 248, -1]]) p.stroke(curve([x - 34, y + 8 * s], [x, y - 26 * s], [x + 34, y + 8 * s]), 6, "rgba(120,40,60,0.55)");
  if (z > 0) { const S = []; for (let i = 0; i < 26; i++) S.push([140 + 240 * rndGj(i + Math.floor(t * 8) * 31), 110 + 200 * rndGj(i + 7 + Math.floor(t * 8) * 17)]); g.globalAlpha = Math.min(1, z * 1.2); p.stroke(S, 8, "#22242e"); g.globalAlpha = 1; } else { for (let i = 0; i < 8; i++) { const a = i * 0.785 + t, r = 122; p.stroke([[258 + Math.cos(a) * r, 205 + Math.sin(a) * r * 0.78], [258 + Math.cos(a) * (r + 24), 205 + Math.sin(a) * (r + 24) * 0.78]], 8, "#ffc93a"); } } g.restore(); };
export const drawCoinGj = (p, t = 0) => { const k = Math.abs(Math.cos(t * 3.1416)); p.ell(100, 100, 12 + 64 * k, 76, "#f2c23a", 8); if (k > 0.35) { p.ell(100, 100, 44 * k, 54, null, 5); txtKh(p.g, "$", 100, 104, 74 * Math.max(0.5, k), "#8a5a10"); } };
export const drawMothGj = (p, t = 0) => { const f = 0.35 + 0.65 * Math.abs(Math.sin(t * 6.28)); for (const s of [-1, 1]) { p.ell(100 + s * 34 * f, 84, 34 * f, 40, "#d8ccb0", 6); p.ell(100 + s * 28 * f, 124, 24 * f, 26, "#c8b890", 5); } p.ell(100, 104, 10, 34, "#6a5a44", 5); for (const s of [-1, 1]) p.stroke(curve([100, 72], [100 + s * 10, 52], [100 + s * 24, 46]), 4); };
export const drawDustGj = (p, t = 0) => { const P = []; for (let i = 0; i < 12; i++) { const a = Math.PI * (1 + i / 11), r = 90 + 230 * Math.sqrt(t); P.push([400 + Math.cos(a) * r * 1.1, 330 + Math.sin(a) * r * 0.34, (46 + 26 * rndGj(i)) * (1 - 0.5 * t), (36 + 20 * rndGj(i + 3)) * (1 - 0.5 * t)]); } for (const e of P) p.ell(...e, null, 9); for (const e of P) p.ell(...e, "#e8d8bc", 0); for (const e of P) p.ell(e[0] - 6, e[1] - 8, e[2] * 0.6, e[3] * 0.5, "#f6ecd8", 0); };

/** a paraglider over the lake (400 x 400). st: { col, kick } */
export const drawParaGj = (p, col, kick = 0) => {
  p.poly([[60, 130], [198, 262], [70, 126]], "#2a2230", 2); p.poly([[340, 130], [202, 262], [330, 126]], "#2a2230", 2); p.poly([[200, 60], [203, 250], [197, 250]], "#2a2230", 2);
  p.poly([[30, 140], [50, 86], [110, 46], [200, 32], [290, 46], [350, 86], [370, 140], [310, 112], [200, 98], [90, 112]], col, 9);
  p.poly([[140, 40], [200, 32], [260, 40], [248, 102], [200, 98], [152, 102]], "#fff4dc", 5);
  p.poly([[186, 330], [180 - 10 * kick, 372], [190 - 10 * kick, 372], [196, 330]], "#1c1826", 3); p.poly([[208, 330], [214 + 10 * kick, 372], [224 + 10 * kick, 372], [216, 330]], "#1c1826", 3);
  p.ell(200, 312, 26, 32, "#2f6fae", 6); p.ell(200, 266, 26, 26, "#F4F3EF", 6); p.ell(192, 264, 3, 4, "#1c1826", 0); p.ell(208, 264, 3, 4, "#1c1826", 0); p.ell(200, 276, 6, 5, "#7a2028", 0); };
