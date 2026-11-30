// ================= "The Dead Pope on Trial" (dead-pope-trial) cast, English; appended after meat.js (same module scope) =================
// Rules (scripts/dead-pope-trial.md): cartoon, never gruesome. Formosus = a calm, pale bean-head in papal robes with a fixed stare
// (no skeleton, no decay). Stephen = stout, red-faced, stomping. Nervous cardinals, a Roman crowd, a kind new pope. Generic
// medieval-church look, original characters only. Suffix P on every new name.

const rndP = (i, s = 1) => { const x = Math.sin(i * 73.3 + s * 19.7) * 43758.5453; return x - Math.floor(x); };
const GOLDP = "#e8b83a", GOLDPD = "#a87a22", PARCH = "#f2e2b8", PARCHD = "#d8c08a", WAXP = "#b8222e";

// ---------- faces ----------
FACE.shoutP = { eye: ["dot", "dot"], brow: [8, -4], mouth: "O" };
FACE.rageP = { eye: ["lid", "lid"], brow: [8, -3], mouth: "teeth" };
FACE.smugP = { eye: ["lid", "lid"], brow: [3, -3], mouth: "smirk" };
FACE.sulkP = { eye: ["lid", "lid"], brow: [-4, 3], mouth: "frown" };
FACE.kindP = { eye: ["happy", "happy"], brow: [-1, -2], mouth: "smile" };
FACE.mobP = { eye: ["dot", "dot"], brow: [7, -4], mouth: "teeth" };

// ---------- poses ----------
POSES.lapP = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.08 * c.T.a + 4 * c.u), S[1] + 0.42 * c.HH], [c.tcx + s * 0.62 * c.T.a, c.torsoBot + 0.02 * c.HH]], front: true }; });
POSES.armrestP = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.18 * c.T.a + 8 * c.u), S[1] + 0.4 * c.HH], [c.tcx + s * (1.3 * c.T.a + 16 * c.u), c.torsoBot - 0.04 * c.HH]], front: false }; });
POSES.stiffP = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.02 * c.T.a + 2 * c.u), S[1] + 0.48 * c.HH], [c.tcx + s * (0.98 * c.T.a), c.chin + 1.02 * c.HH]], front: false }; });
POSES.readP = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.12 * c.T.a + 8 * c.u), S[1] + 0.34 * c.HH], [c.tcx + s * 0.55 * c.T.a, c.chin + 0.3 * c.HH]], front: true }; });
POSES.tearP = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.25 * c.T.a + 18 * c.u), S[1] + 0.26 * c.HH], [c.tcx + s * (1.3 * c.T.a + 34 * c.u), c.chin + 0.22 * c.HH]], front: true }; });
POSES.stampUpP = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.2 * c.T.a + 16 * c.u, S[1] - 0.2 * c.HH], [c.tcx + 0.9 * c.T.a + 10 * c.u, S[1] - 0.62 * c.HH]], front: true }]; };
POSES.stampDnP = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.2 * c.T.a + 18 * c.u, S[1] + 0.4 * c.HH], [c.tcx + 0.7 * c.T.a + 10 * c.u, c.chin + 0.86 * c.HH]], front: true }]; };
POSES.propP = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.2 * c.T.a + 30 * c.u, S[1] + 0.08 * c.HH], [c.tcx + 1.2 * c.T.a + 70 * c.u, S[1] + 0.02 * c.HH]], front: false }]; };
POSES.propLP = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.2 * c.T.a - 30 * c.u, S[1] + 0.08 * c.HH], [c.tcx - 1.2 * c.T.a - 70 * c.u, S[1] + 0.02 * c.HH]], front: false }, { pts: c.hang(1, 0), front: false }]; };
POSES.torchP = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.15 * c.T.a + 12 * c.u, S[1] - 0.1 * c.HH], [c.tcx + 1.05 * c.T.a + 16 * c.u, S[1] - 0.42 * c.HH]], front: true }]; };
POSES.torchUpP = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.18 * c.T.a + 16 * c.u, S[1] - 0.34 * c.HH], [c.tcx + 1.0 * c.T.a + 18 * c.u, S[1] - 0.86 * c.HH]], front: true }]; };

// ---------- costume pieces ----------
/** tall papal mitre on the head (headExtra ctx); col body, band gold; tilt in radians about the head centre */
const mitreP = (p, c, col = "#fbf6e8", band = GOLDP, tilt = 0, dy = 0) => { const { cx, crown, HH, W, u, hc } = c, yb = crown + 0.26 * HH + dy, ht = 0.92 * HH, wb = 0.43 * W;
  const R = (pts) => rotPts(pts, tilt, cx, hc);
  const pts = R([[cx - wb, yb], [cx - wb * 1.04, yb - ht * 0.42], [cx - wb * 0.72, yb - ht * 0.8], [cx, yb - ht], [cx + wb * 0.72, yb - ht * 0.8], [cx + wb * 1.04, yb - ht * 0.42], [cx + wb, yb]]);
  p.poly(pts, col, 0);
  p.clip(pts, () => { p.band(R([[cx - wb * 1.2, yb - 0.07 * HH], [cx + wb * 1.2, yb - 0.07 * HH]]), band, 0.14 * HH, 1.2 * u);
    p.band(R([[cx, yb], [cx, yb - ht]]), band, 0.13 * W, 1.2 * u);
    p.g.fillStyle = "rgba(0,0,0,0.10)"; p.path(R([[cx + wb * 0.2, yb], [cx + wb * 1.1, yb], [cx + wb * 1.1, yb - ht], [cx + wb * 0.4, yb - ht]]), true); p.g.fill(); });
  p.poly(pts, null, 4.2 * u);
  const [gx, gy] = R([[cx, yb - 0.07 * HH]])[0]; p.ell(gx, gy, 4.2 * u, 4.2 * u, "#c8283a", 1.4 * u);
  const [tx, ty] = R([[cx, yb - ht - 7 * u]])[0]; p.stroke([[tx, ty - 7 * u], [tx, ty + 7 * u]], 2.6 * u, band); p.stroke([[tx - 5 * u, ty - 2 * u], [tx + 5 * u, ty - 2 * u]], 2.6 * u, band); };
/** red skullcap (cardinals) */
const zucchettoP = (p, c, col = "#c8283a") => { const { cx, crown, HH, W, u } = c; p.ell(cx, crown + 0.07 * HH, 0.26 * W, 0.1 * HH, col, 3 * u, 180, 360); p.stroke([[cx - 0.26 * W, crown + 0.07 * HH], [cx + 0.26 * W, crown + 0.07 * HH]], 3 * u); };
/** white pallium (ring round the shoulders + strip down the front, small black crosses) */
const palliumP = (p, c) => { const { tcx, T, chin, HH, u, torsoBot } = c, y0 = chin + 0.1 * HH, col = "#fbfaf6";
  p.arc(tcx, y0, 0.7 * T.a, 0.2 * HH, 10, 170, 7 * u, INK); p.arc(tcx, y0, 0.7 * T.a, 0.2 * HH, 10, 170, 5 * u, col);
  p.band([[tcx, y0 + 0.18 * HH], [tcx, torsoBot - 0.02 * HH]], col, 8 * u, 1.3 * u);
  for (const y of [y0 + 0.36 * HH, y0 + 0.62 * HH]) if (y < torsoBot - 0.06 * HH) { p.stroke([[tcx, y - 3 * u], [tcx, y + 3 * u]], 1.8 * u); p.stroke([[tcx - 2.6 * u, y], [tcx + 2.6 * u, y]], 1.8 * u); }
  for (const s of [-1, 1]) { const x = tcx + s * 0.5 * T.a, y = y0 + 0.16 * HH; p.stroke([[x, y - 3 * u], [x, y + 3 * u]], 1.8 * u); p.stroke([[x - 2.6 * u, y], [x + 2.6 * u, y]], 1.8 * u); } };
/** gold orphrey stripes on the chasuble */
const orphreyP = (p, c, col = GOLDP) => { const { tcx, T, chin, HH, u, torsoBot, tp } = c; p.clip(tp, () => { for (const s of [-1, 1]) p.band([[tcx + s * 0.34 * T.a, chin], [tcx + s * 0.4 * T.a, torsoBot + 0.1 * HH]], col, 5 * u, 1 * u); }); };
/** long robe skirt for a SEATED figure (drawn behind the torso, over the legs) */
const seatRobeP = (p, c, col, hem = GOLDP, drop = 0) => { const { tcx, T, HH, u, hipY } = c, sole = c.sole + drop;
  const pts = [[tcx - 1.0 * T.a, hipY - 0.12 * HH], [tcx + 1.0 * T.a, hipY - 0.12 * HH], [tcx + 1.25 * T.a, sole - 14 * u], [tcx - 1.25 * T.a, sole - 14 * u]];
  p.gradFill(pts, col, mul(col, SH_CLOTH), DEF_LIGHT); p.poly(pts, null, 4 * u);
  p.band([[tcx - 1.18 * T.a, sole - 20 * u], [tcx + 1.18 * T.a, sole - 20 * u]], hem, 5 * u, 1 * u);
  p.stroke([[tcx - 0.2 * T.a, hipY + 0.1 * HH], [tcx - 0.3 * T.a, sole - 24 * u]], 1.6 * u, "rgba(36,23,38,0.4)"); p.stroke([[tcx + 0.35 * T.a, hipY + 0.1 * HH], [tcx + 0.5 * T.a, sole - 24 * u]], 1.6 * u, "rgba(36,23,38,0.4)"); };
/** the CLEARED sash across the chest */
const sashP = (p, c, k = 1) => { const { tcx, T, chin, HH, u, torsoBot } = c, a = [tcx - 1.0 * T.a, chin + 0.08 * HH], b = [tcx + 1.0 * T.a, torsoBot - 0.1 * HH];
  const g = p.g; g.save(); g.globalAlpha = k; p.band([a, b], "#2f6fd0", 0.2 * HH, 1.6 * u);
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  g.translate(m[0], m[1]); g.rotate(ang); txt(g, "CLEARED", 0, 0.05 * HH, 0.13 * HH, "#ffffff", "center", INK, 2 * u); g.restore(); };
/** rolled-up parchment scroll held by both hands, hanging down by `un` (0..1) */
const heldScrollP = (p, c, un = 1, title = "CHARGES") => { const a = c.arms[0]?.pts[2], b = c.arms[1]?.pts[2]; if (!a || !b) return; const u = c.u;
  const x0 = Math.min(a[0], b[0]) - 6 * u, x1 = Math.max(a[0], b[0]) + 6 * u, y0 = (a[1] + b[1]) / 2, len = 30 * u + un * Math.max(0, 990 - y0 - 30 * u);
  if (un > 0.02) { const pts = [[x0 + 4 * u, y0], [x1 - 4 * u, y0], [x1 - 2 * u, y0 + len], [x0 + 2 * u, y0 + len]]; p.poly(pts, PARCH, 2.4 * u);
    p.clip(pts, () => { txt(p.g, title, (x0 + x1) / 2, y0 + 26 * u, 12 * u, "#7a2a1a");
      for (let i = 0; i < 40; i++) { const y = y0 + 40 * u + i * 9 * u; if (y > y0 + len - 6 * u) break; p.stroke([[x0 + 10 * u, y], [x0 + 10 * u + (x1 - x0 - 20 * u) * (0.6 + 0.4 * rndP(i, 3)), y]], 2.2 * u, "rgba(70,40,20,0.6)"); } });
    p.ell((x0 + x1) / 2, y0 + len, (x1 - x0) / 2, 6 * u, PARCHD, 2 * u); }
  p.ell((x0 + x1) / 2, y0, (x1 - x0) / 2 + 4 * u, 7 * u, PARCHD, 2.4 * u);
  p.dot(a[0], a[1], 5.5 * u); p.dot(b[0], b[1], 5.5 * u); };
const stampInHandP = (p, c, glint = -1) => { const h = c.arms[1]?.pts[2]; if (!h) return; const [x, y] = h, u = c.u;
  p.ell(x, y - 18 * u, 9 * u, 10 * u, "#7a4a24", 2.2 * u); p.band([[x, y - 10 * u], [x, y + 10 * u]], "#8a5a30", 7 * u, 1.4 * u);
  p.poly([[x - 20 * u, y + 8 * u], [x + 20 * u, y + 8 * u], [x + 20 * u, y + 22 * u], [x - 20 * u, y + 22 * u]], "#5a3a20", 2.2 * u);
  p.poly([[x - 20 * u, y + 22 * u], [x + 20 * u, y + 22 * u], [x + 20 * u, y + 27 * u], [x - 20 * u, y + 27 * u]], "#c8283a", 1.6 * u); p.dot(x, y, 5.5 * u); };
const torchP = (p, c, t, up = false) => { const h = c.arms[1]?.pts[2]; if (!h) return; const [x, y] = h, u = c.u;
  p.band([[x - 2 * u, y + 26 * u], [x + 3 * u, y - 52 * u]], "#6a4424", 5 * u, 1.4 * u, "round"); p.ell(x + 3 * u, y - 54 * u, 7 * u, 5 * u, "#3a2a20", 1.6 * u);
  const g = p.g; g.save(); g.translate(x + 3 * u - 100 * 0.42 * u, y - 54 * u - 215 * 0.42 * u); g.scale(0.42 * u, 0.42 * u); drawFlameP(p, t, 1.9); g.restore(); p.dot(x, y, 5.5 * u); };
const forkP = (p, c) => { const h = c.arms[1]?.pts[2]; if (!h) return; const [x, y] = h, u = c.u, top = y - 120 * u;
  p.band([[x, y + 90 * u], [x, top]], "#8a6a40", 4 * u, 1.3 * u, "round");
  p.band([[x - 14 * u, top], [x + 14 * u, top]], "#7a7a80", 3 * u, 1.2 * u, "round");
  for (const dx of [-14, 0, 14]) p.band([[x + dx * u, top], [x + dx * u, top - 30 * u]], "#8a8a90", 2.6 * u, 1.1 * u, "round"); p.dot(x, y, 5.5 * u); };

// ---------- seated on a chair: the body is raised by `leg` px and real shins hang down to the floor (soles at y 975) ----------
const seatedP = (p, o, leg, splay, draw) => { const H = headBlob(1, BUILD[o.build ?? "adult"].a, 0), u = (2 * H.a) / 100, legCol = o.ref ? INK : mix(o.pants, INK, 0.55), y0 = 975 - leg - 8 * u;
  for (const side of [-1, 1]) { const kx = 300 + side * 40 * u, ax = 300 + side * (46 + 10 * splay) * u, ay = 975 - 6 * u;
    if (o.ref) p.stroke([[kx, y0 - 6 * u], [ax, ay]], 7 * u, "rgba(236,230,220,0.5)");
    p.stroke([[kx, y0 - 6 * u], [ax, ay]], (o.ref ? 3.6 : 5.8) * u, legCol);
    footStroke(p, [ax - side * 3 * u, ay], [ax + side * (11 + 6 * splay) * u, ay - (2 + 5 * splay) * u], (o.ref ? 5.5 : 7.5) * u, o.ref ? INK : o.boots); }
  p.g.save(); p.g.translate(0, -leg); draw(); p.g.restore(); };
export const LEG_F = 126, LEG_S = 155;

// ---------- Formosus (600 x 1000): the calm dead pope ----------
const OUT_FORM = { jacket: "#f1e4c0", dress: "#fbf8ef", pants: "#e6e0d0", boots: "#b8282e", skin: "#bccfdb", hat: null, hair: "#dfe4e8" };
const OUT_FORM_T = { jacket: "#ebe5d6", dress: "#ebe5d6", pants: "#e6e0d0", boots: "#cfc8b8", skin: "#bccfdb", hat: null, hair: "#dfe4e8" };
/** st: { mode "sit"|"stand", robes 0/1, mitre 0/1, mitreDy, tilt (deg), headTilt, brow 0..1 (right brow lifts), look, blink, pose:[a,b,k], cleared 0..1, dust 0..1 } */
export const drawFormosusP = (p, st = {}) => { const robes = st.robes ?? 1, o = robes ? OUT_FORM : OUT_FORM_T, mode = st.mode ?? "sit", pose = st.pose ?? (mode === "sit" ? ["armrestP", "armrestP", 0] : ["stiffP", "stiffP", 0]);
  if (mode === "sit") return seatedP(p, o, LEG_F, 0.55, () => formBody(p, o, mode, pose, robes, st));
  formBody(p, o, mode, pose, robes, st); };
const formBody = (p, o, mode, pose, robes, st) => {
  bodyFront(p, o, { mode, lift: 34, seed: 896, expr: "neutral", blink: 0, back: true, tilt: st.tilt ?? 0, headTilt: st.headTilt ?? 0,
    armFn: armBlend(pose[0], pose[1], pose[2]),
    behind: (c) => { if (mode === "sit") seatRobeP(p, c, robes ? "#fbf8ef" : "#ebe5d6", robes ? GOLDP : "#d8d0bc", 52); },
    front: (c) => { if (robes) { orphreyP(p, c); palliumP(p, c); } if (st.cleared > 0) sashP(p, c, st.cleared); },
    headExtra: (c) => { const { cx, hc, W, u, HH } = c;
      for (const s of [-1, 1]) p.ell(cx + s * 0.47 * W, hc + 0.02 * HH, 0.07 * W, 0.11 * HH, o.hair, 2.4 * u);                       // white side tufts
      // calm fixed stare: half-lidded eyes looking straight out, level brows, one brow can lift (the loop's knowing look)
      const lid = st.blink ?? 0;
      for (const side of [-1, 1]) { const x = cx + side * 13 * u; p.ell(x, hc + 1.5 * u, 12 * u, 10.5 * u, "rgba(70,78,128,0.32)", 0); p.ell(x, hc + 3 * u, 9 * u, 7 * u, "rgba(60,66,118,0.22)", 0);   // sunken, shadowed sockets
        p.arc(cx + side * 0.3 * W, hc + 0.2 * HH, 0.07 * W, 0.08 * HH, side > 0 ? 120 : -60, side > 0 ? 240 : 60, 1.6 * u, "rgba(80,90,130,0.45)"); }                // cheek hollows
      for (const side of [-1, 1]) { const x = cx + side * 13 * u, ey = hc; eye(p, lid >= 1 ? "dash" : "lid", x, ey, u, side, st.look ?? 0, o.skin);
        const lift = side > 0 ? 9 * (st.brow ?? 0) : 0, by = ey - 21 * u - lift; taper(p, [x - side * 8.5 * u, by + 0.5 * u], [x + side * 8.5 * u, by - (side > 0 ? 3 : 0.5) * (st.brow ?? 0) * u - 0.5 * u], 5 * u, 2.5 * u);
        p.arc(x, ey + 7 * u, 7 * u, 2.6 * u, 15, 165, 2 * u, "rgba(70,70,120,0.75)"); }
      p.stroke([[cx - 5.5 * u, hc + 20 * u], [cx + 6.5 * u, hc + 19.4 * u]], 4 * u, "#4a5578");                                         // grey-blue lips
      if (st.mitre) { mitreP(p, c, "#fbf6e8", GOLDP, (st.mitreTilt ?? 0), st.mitreDy ?? 0);
        if (!st.mitreDy) { const x0 = cx + 0.43 * W, y0 = c.crown + 0.26 * HH, g = p.g; g.save(); g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 1.2 * u;          // a cobweb from the mitre to the ear
          for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(x0 - 0.06 * W, y0 - 0.25 * HH); g.lineTo(x0 + 0.08 * W - k * 0.02 * W, y0 + 0.08 * HH + k * 0.04 * HH); g.stroke(); }
          for (let k = 1; k < 4; k++) { g.beginPath(); g.arc(x0 - 0.06 * W, y0 - 0.25 * HH, k * 0.08 * HH, 0.9, 1.9); g.stroke(); } g.restore(); } }
      if (st.dust > 0) for (let i = 0; i < 6; i++) p.ell(cx + (rndP(i, 4) - 0.5) * W, hc - 0.6 * HH + rndP(i, 5) * HH, 2.2 * u, 2.2 * u, `rgba(200,190,170,${(0.7 * st.dust).toFixed(2)})`, 0); } });
};

/** lying stiff for the crypt: a side view (turn the card +90 deg so he faces the ceiling) */
export const drawFormosusLyingP = (p) => { const sk = OUT_FORM_T.skin;
  // long plain tunic (head end at the top of the card), slippers at the bottom, hands crossed on the chest
  for (const dx of [-26, 26]) p.ell(300 + dx, 952, 30, 16, "#cfc8b8", 5);
  const body = [[220, 420], [380, 420], [400, 560], [392, 930], [208, 930], [200, 560]]; p.gradFill(body, "#ebe5d6", "#c8c0ae", DEF_LIGHT); p.poly(body, null, 9);
  p.stroke([[300, 600], [300, 920]], 3, "rgba(36,23,38,0.35)");
  p.stroke([[232, 470], [318, 560]], 14, "#d8d0bc"); p.stroke([[368, 470], [282, 560]], 14, "#d8d0bc"); p.ell(300, 560, 18, 16, sk, 4);                      // crossed arms + hands
  // head in profile, facing +x (the card is turned +90 deg so he faces the ceiling)
  p.ell(300, 300, 112, 118, sk, 10); p.ell(214, 260, 30, 44, OUT_FORM_T.hair, 6);
  p.ell(338, 270, 22, 16, "rgba(70,78,128,0.35)", 0); p.stroke([[322, 272], [356, 272]], 7);                                                    // closed, sunken eye
  p.stroke([[408, 292], [420, 316], [402, 318]], 6); p.stroke([[372, 352], [396, 350]], 6, "#4a5578");                                         // nose tick, grey lips
  p.arc(330, 290, 26, 10, 20, 160, 3, "rgba(70,70,120,0.7)"); };

// ---------- Stephen (800 x 1000, body at x 400): stout, red-faced ----------
const OUT_STEPH = { jacket: "#b8283a", dress: "#f4efe2", pants: "#3a2a2a", boots: "#7a2020", skin: "#f2b090", hat: "hair", hair: "#2a1a14", moustache: "#2a1a14", build: "stout" };
/** st: { mode, phase, pose:[a,b,k], expr, blink, look, facing, red 0..1, scroll 0..1 (unrolled), stamp (holds the stamp), mitre (default 1), mitreTilt, tilt, headTilt, sweat } */
export const drawStephenP = (p, st = {}) => { const pose = st.pose ?? ["hang", "hang", 0], red = st.red ?? 0.3;
  const o = { ...OUT_STEPH, skin: mix(OUT_STEPH.skin, "#e8604e", red), dress: st.mode === "sit" || st.mode === "fall" ? null : OUT_STEPH.dress };
  p.g.translate(100, 0);
  if (st.mode === "sit") { if (st.chain) chainP(p); return seatedP(p, o, LEG_S, 0.4, () => stephBody(p, o, { ...st, pose, red })); }
  stephBody(p, o, { ...st, pose, red }); };
const chainP = (p) => { for (let i = 0; i < 7; i++) p.ell(300 + 60 + i * 15, 960 - 4 * Math.sin(i * 0.9), 8, 5, "#5a5a64", 2.5);
  p.ell(300 + 175, 935, 42, 40, "#2a2a32", 5); p.ell(300 + 160, 920, 12, 9, "rgba(255,255,255,0.35)", 0); };
const stephBody = (p, o, st) => { const pose = st.pose, red = st.red;
  bodyFront(p, o, { mode: st.mode ?? "stand", phase: st.phase ?? 0, lift: 34, seed: 897, expr: st.expr ?? "rageP", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0, tilt: st.tilt ?? 0, headTilt: st.headTilt ?? 0,
    armFn: armBlend(pose[0], pose[1], pose[2]),
    behind: (c) => { if (st.mode === "sit") seatRobeP(p, c, "#f4efe2", GOLDP, 40); },
    front: (c) => { orphreyP(p, c); palliumP(p, c); if (st.scroll != null) heldScrollP(p, c, st.scroll); if (st.stamp) stampInHandP(p, c);
      if (st.sign) { const { tcx, chin, HH, u } = c, y = chin + 0.3 * HH; p.stroke([[tcx - 22 * u, chin + 0.02 * HH], [tcx - 30 * u, y], [tcx + 30 * u, y], [tcx + 22 * u, chin + 0.02 * HH]], 1.6 * u, "#3a2a20");
        p.poly([[tcx - 40 * u, y], [tcx + 40 * u, y], [tcx + 40 * u, y + 26 * u], [tcx - 40 * u, y + 26 * u]], "#e8d8b0", 2.2 * u); txt(p.g, st.sign, tcx, y + 18 * u, 10.5 * u, "#7a1a1a"); } },
    headExtra: (c) => { const { cx, hc, W, u, HH } = c;
      if (red > 0.5) for (const s of [-1, 1]) p.ell(cx + s * 0.3 * W, hc + 0.18 * HH, 0.09 * W, 0.05 * HH, `rgba(220,60,50,${(0.5 * (red - 0.5) * 2).toFixed(2)})`, 0);
      if (st.mitre !== 0) mitreP(p, c, "#c8283a", GOLDP, st.mitreTilt ?? 0, st.mitreDy ?? 0);
      if (st.sweat) sweat(p, c, st.sweat); } });
};
POSES.jabLP = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.1 * c.T.a - 40 * c.u, S[1] - 0.12 * c.HH], [c.tcx - 1.1 * c.T.a - 92 * c.u, S[1] - 0.3 * c.HH]], front: false }, { pts: c.hang(1, 0), front: false }]; };
POSES.fistP = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.25 * c.T.a + 14 * c.u), S[1] + 0.16 * c.HH], [c.tcx + s * (1.0 * c.T.a + 8 * c.u), S[1] - 0.22 * c.HH]], front: false }; });
POSES.fanP = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.15 * c.T.a + 10 * c.u, S[1] + 0.3 * c.HH], [c.tcx + 0.45 * c.T.a, c.chin - 0.08 * c.HH]], front: true }]; };
POSES.biteP = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.1 * c.T.a + 6 * c.u, S[1] + 0.36 * c.HH], [c.tcx + 0.12 * c.T.a, c.chin + 0.02 * c.HH]], front: true }]; };
/** the pointing arm that swings into the hook frame (600 x 300, sleeve from the right edge, finger to the left) */
export const drawArmP = (p, k = 1) => { const u = 2.2, y = 150;
  p.band([[640, y + 30], [300, y + 6]], "#b8283a", 70, 4, "round");
  p.band([[330, y + 8], [300, y + 6]], GOLDP, 74, 4, "butt");
  p.ell(255, y + 4, 44, 36, "#f0a088", 8);                                                                             // fist
  p.band([[230, y - 10], [120, y - 22]], "#f0a088", 22, 4, "round");                                                   // the pointing finger
  p.stroke([[262, y + 18], [282, y + 30]], 4); p.stroke([[248, y + 26], [268, y + 36]], 4); };

// ---------- cardinals (600 x 1000) ----------
const CARD_SKIN = ["#f0c49c", "#e8b98e", "#f5d0aa", "#d9a57a", "#ecc39a"], CARD_HAIR = ["#8a8a8a", "#5a3a2a", "#d8d8d8", "#2a2020", "#a08060"];
export const cardinalOut = (v) => ({ jacket: v % 2 ? "#9a2a34" : "#8e2430", dress: v % 2 ? "#9a2a34" : "#8e2430", pants: "#4a2a2a", boots: "#2a1a1a", skin: CARD_SKIN[v % 5], hat: "hair", hair: CARD_HAIR[v % 5], moustache: v % 3 === 1 ? CARD_HAIR[v % 5] : null });
/** st: { pose:[a,b,k], expr, blink, look, facing, sweat, mode, phase, tilt } */
export const drawCardinalP = (p, v = 0, st = {}) => { const o = cardinalOut(v), pose = st.pose ?? ["clasp", "clasp", 0];
  bodyFront(p, o, { mode: st.mode ?? "stand", phase: st.phase ?? 0, lift: 30, seed: 900 + v, expr: st.expr ?? "nervous", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0, tilt: st.tilt ?? 0, headTilt: st.headTilt ?? 0,
    armFn: armBlend(pose[0], pose[1], pose[2]),
    front: (c) => { const { tcx, chin, HH, u } = c; p.poly([[tcx - 12 * u, chin - 0.01 * HH], [tcx + 12 * u, chin - 0.01 * HH], [tcx + 10 * u, chin + 0.06 * HH], [tcx - 10 * u, chin + 0.06 * HH]], "#fbfaf4", 1.6 * u);
      for (let i = 0; i < 4; i++) p.dot(tcx, chin + 0.14 * HH + i * 0.12 * HH, 2.2 * u, "#2a1a1a"); },
    headExtra: (c) => { zucchettoP(p, c); if (st.sweat) sweat(p, c, st.sweat); } });
};

// ---------- the new pope (600 x 1000): white robes, kind ----------
const OUT_THEO = { jacket: "#eef2fa", dress: "#fbfbf6", pants: "#d8d8d8", boots: "#b8282e", skin: "#f0c49c", hat: "hair", hair: "#e4e4e4", moustache: "#e0e0e0" };
/** st: { pose:[a,b,k], expr, blink, look, scroll (held verdict), tear 0..1 } */
export const drawTheodoreP = (p, st = {}) => { const pose = st.pose ?? ["readP", "tearP", st.tear ?? 0];
  bodyFront(p, OUT_THEO, { mode: st.mode ?? "stand", phase: st.phase ?? 0, lift: 30, seed: 898, expr: st.expr ?? "kindP", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0,
    armFn: armBlend(pose[0], pose[1], pose[2]),
    front: (c) => { orphreyP(p, c, "#5a8ad8"); palliumP(p, c); if (st.scroll) verdictInHandsP(p, c, st.tear ?? 0); },
    headExtra: (c) => mitreP(p, c, "#fbfbf6", "#e8b83a") });
};
/** the GUILTY verdict held at the chest, torn in two halves by `tear` */
const verdictInHandsP = (p, c, tear) => { const a = c.arms[0]?.pts[2], b = c.arms[1]?.pts[2]; if (!a || !b) return; const u = c.u, g = p.g;
  const mx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2 - 10 * u, h = 64 * u, xl = mx - 34 * u, xr = mx + 34 * u;
  const body = () => { g.save(); g.translate(mx, cy); g.rotate(-0.12); txt(g, "GUILTY", 0, 6 * u, 15 * u, "#c8283a"); g.restore();
    for (let i = 0; i < 3; i++) p.stroke([[xl + 8 * u, cy - 0.34 * h + i * 5 * u], [xr - 12 * u, cy - 0.34 * h + i * 5 * u]], 1.6 * u, "rgba(70,40,20,0.55)"); };
  if (tear < 0.02) { const pts = [[xl, cy - h / 2], [xr, cy - h / 2], [xr, cy + h / 2], [xl, cy + h / 2]]; p.poly(pts, PARCH, 2.2 * u); p.clip(pts, body); }
  else for (const s of [-1, 1]) { const zig = [[mx + 3 * u, cy - h / 2], [mx - 3 * u, cy - h / 4], [mx + 3 * u, cy], [mx - 3 * u, cy + h / 4], [mx + 2 * u, cy + h / 2]];
    const pts = s < 0 ? [[xl, cy - h / 2], ...zig, [xl, cy + h / 2]] : [[xr, cy - h / 2], ...zig, [xr, cy + h / 2]];
    g.save(); g.translate(s * 16 * u * tear, 4 * u * tear); g.translate(mx, cy); g.rotate(s * 0.3 * tear); g.translate(-mx, -cy);
    p.poly(pts, PARCH, 2.2 * u); p.clip(pts, body); g.restore(); }
  p.dot(a[0], a[1], 5.5 * u); p.dot(b[0], b[1], 5.5 * u); };

// ---------- the Roman crowd (600 x 1000) ----------
const ROM_COL = ["#6a7a4a", "#8a5a3a", "#4a5a7a", "#9a7a4a", "#7a4a5a", "#5a6a6a"], ROM_SKIN = ["#f0c49c", "#d9a57a", "#e8b98e", "#c99067", "#f5d0aa"], ROM_HAIR = ["#2a1a14", "#5a3a22", "#1a1412", "#7a5232", "#3a2a20"];
/** st: { pose:[a,b,k], expr, blink, prop "torch"|"fork"|null, t (fire phase), mode, phase, facing } */
export const drawRomanP = (p, v = 0, st = {}) => { const o = { jacket: ROM_COL[v % 6], pants: "#4a3a2a", boots: "#3a2a1a", skin: ROM_SKIN[(v * 3) % 5], hat: "hair", hair: ROM_HAIR[(v * 2) % 5], moustache: v % 4 === 1 ? ROM_HAIR[(v * 2) % 5] : null, build: v % 3 === 2 ? "stout" : "adult", ...(v % 5 === 3 ? { dress: ROM_COL[(v + 2) % 6] } : {}) };
  const pose = st.pose ?? ["hang", st.prop === "torch" ? "torchP" : st.prop === "fork" ? "spear" : "hang", 1], fem = v % 5 === 3;
  bodyFront(p, o, { mode: st.mode ?? "stand", phase: st.phase ?? 0, lift: 34, seed: 1100 + v, expr: st.expr ?? "shock", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0, tilt: st.tilt ?? 0, back: !!st.back,
    armFn: armBlend(pose[0], pose[1], pose[2]),
    front: (c) => { const { tcx, T, torsoBot, HH, u } = c; if (!fem) p.band([[tcx - 1.0 * T.a, torsoBot - 0.16 * HH], [tcx + 1.0 * T.a, torsoBot - 0.16 * HH]], "#5a3a20", 4 * u, 1 * u);
      if (st.prop === "torch") torchP(p, c, st.t ?? 0); if (st.prop === "fork") forkP(p, c); },
    headExtra: (c) => { if (st.back) { p.clip(c.hp, () => p.ell(c.cx, c.hc - 0.1 * c.HH, 0.62 * c.W, 0.5 * c.HH, o.hair, 0)); p.poly(c.hp, null, c.ow); }
      if (fem) p.poly([[c.cx - 0.6 * c.W, c.hc + 0.15 * c.HH], [c.cx - 0.5 * c.W, c.crown], [c.cx, c.crown - 0.1 * c.HH], [c.cx + 0.5 * c.W, c.crown], [c.cx + 0.6 * c.W, c.hc + 0.15 * c.HH], [c.cx + 0.46 * c.W, c.crown + 0.16 * c.HH], [c.cx - 0.46 * c.W, c.crown + 0.16 * c.HH]], "#d8c8a8", 3 * c.u); } });
};

// ---------- props ----------
/** the mitre on its own (300 x 300, centred) for the drop onto his head */
export const drawMitreCardP = (p) => { const c = { cx: 150, crown: 150, HH: 160, W: 230, u: 2.3, hc: 230 }; mitreP(p, { ...c, crown: 120 }, "#fbf6e8", GOLDP); };
/** the robe flying in (600 x 600): a cream chasuble with a gold cross band + speed lines; t 0..1 flutter */
export const drawRobeFlyP = (p, t = 0) => { const w = 18 * Math.sin(t * 6.28);
  const pts = [[300, 90], [380, 110 + w], [500, 380], [470, 520 - w], [300, 540], [130, 520 + w], [100, 380], [220, 110 - w]];
  p.poly(pts, "#f1e4c0", 8); p.clip(pts, () => { p.band([[300, 80], [300, 560]], GOLDP, 44, 4); p.band([[150, 250], [450, 250]], GOLDP, 40, 4); });
  p.ell(300, 100, 50, 20, "#e0d0a8", 6);
  for (let i = 0; i < 4; i++) p.stroke([[560, 180 + i * 80], [600 - 10 * i, 180 + i * 80]], 8, "rgba(255,255,255,0.8)"); };
/** the big verdict scroll on the table (700 x 900, top-down): st { stamp 0/1, crack 0..1, glint } */
export const drawVerdictP = (p, st = {}) => { const g = p.g;
  p.poly([[70, 90], [630, 90], [640, 820], [60, 820]], PARCH, 8); p.ell(350, 90, 290, 26, PARCHD, 7); p.ell(350, 820, 296, 26, PARCHD, 7);
  txt(g, "FORMOSUS", 350, 200, 64, "#5a2a1a"); txt(g, "the charges", 350, 260, 34, "#7a4a2a");
  for (let i = 0; i < 9; i++) p.stroke([[120, 320 + i * 38], [120 + 460 * (0.55 + 0.45 * rndP(i, 7)), 320 + i * 38]], 7, "rgba(70,40,20,0.5)");
  // the papal seal (crossed keys) at the bottom, cracks in half on the stamp
  const cr = st.crack ?? 0;
  for (const s of [-1, 1]) { g.save(); g.translate(s * 26 * cr, 18 * cr * (s > 0 ? 1 : 0.4)); g.translate(350, 700); g.rotate(s * 0.22 * cr); g.translate(-350, -700);
    g.beginPath(); g.rect(s < 0 ? 200 : 350, 600, 150, 200); g.clip();
    p.ell(350, 700, 78, 74, WAXP, 7); p.ell(350, 700, 52, 50, null, 4);
    p.stroke([[320, 670], [380, 730]], 8, "#7a1018"); p.stroke([[380, 670], [320, 730]], 8, "#7a1018"); p.ell(316, 666, 12, 12, null, 5); p.ell(384, 666, 12, 12, null, 5); g.restore(); }
  if (cr > 0) p.stroke([[350, 618], [340, 660], [360, 700], [344, 744], [352, 784]], 6, "#3a0a10");
  if (st.stamp) { g.save(); g.translate(350, 470); g.rotate(-0.16); p.poly([[-250, -80], [250, -80], [250, 80], [-250, 80]], null, 0);
    g.strokeStyle = "rgba(200,30,40,0.92)"; g.lineWidth = 14; g.strokeRect(-245, -82, 490, 164); txt(g, "GUILTY", 0, 46, 132, "rgba(200,30,40,0.92)"); g.restore(); }
  if ((st.glint ?? -1) >= 0) fxGlintP(p, st.glint, 700, 900);
};
/** a sweeping glint on any card size */
const fxGlintP = (p, t, w, h) => { const g = p.g, x = -0.2 * w + 1.4 * w * t; g.save(); g.globalCompositeOperation = "source-atop";
  const gr = g.createLinearGradient(x - 0.12 * w, 0, x + 0.12 * w, h * 0.3); gr.addColorStop(0, "rgba(255,248,220,0)"); gr.addColorStop(0.5, "rgba(255,248,220,0.6)"); gr.addColorStop(1, "rgba(255,248,220,0)");
  g.fillStyle = gr; g.fillRect(0, 0, w, h); g.restore(); };
/** the hero stamp (500 x 700): turned wooden handle, iron block, red ink face; glint 0..1 */
export const drawStampP = (p, st = {}) => {
  p.ell(250, 120, 74, 70, "#8a5a30", 8); p.ell(228, 100, 22, 16, "rgba(255,240,210,0.6)", 0);
  p.poly([[220, 180], [280, 180], [296, 380], [204, 380]], "#9a6a3a", 8);
  p.ell(250, 390, 120, 26, "#6a4424", 7);
  p.poly([[110, 400], [390, 400], [400, 560], [100, 560]], "#4a4a54", 8);
  p.poly([[100, 560], [400, 560], [400, 600], [100, 600]], "#c8283a", 7);
  p.stroke([[130, 430], [370, 430]], 6, "rgba(255,255,255,0.35)");
  if ((st.glint ?? -1) >= 0) fxGlintP(p, st.glint, 500, 700); };
/** one of the documents of his papacy (300 x 380), stamped VOID */
export const drawDocP = (p, st = {}) => { const g = p.g;
  p.poly([[30, 20], [270, 20], [274, 360], [26, 360]], PARCH, 6);
  txt(g, "FORMOSUS", 150, 70, 30, "#5a2a1a"); for (let i = 0; i < 5; i++) p.stroke([[60, 110 + i * 28], [60 + 180 * (0.6 + 0.4 * rndP(i, st.seed ?? 1)), 110 + i * 28]], 5, "rgba(70,40,20,0.5)");
  p.ell(150, 300, 30, 28, WAXP, 5);
  if (st.void) { g.save(); g.translate(150, 200); g.rotate(-0.25); g.strokeStyle = "rgba(200,30,40,0.92)"; g.lineWidth = 9; g.strokeRect(-110, -46, 220, 92); txt(g, "VOID", 0, 28, 80, "rgba(200,30,40,0.92)"); g.restore(); } };
/** wax seal crumbs / torn paper bits (300 x 300); t 0..1 */
export const drawBitsP = (p, t = 0, col = PARCH) => { for (let i = 0; i < 9; i++) { const a = rndP(i, 2) * 6.28, d = 30 + 110 * t * (0.5 + rndP(i, 3)), x = 150 + Math.cos(a) * d, y = 150 + Math.sin(a) * d * 0.7 + 80 * t * t;
  p.poly([[x - 10, y - 6], [x + 9, y - 9], [x + 11, y + 7], [x - 8, y + 9]].map(([px, py]) => [x + (px - x) * Math.cos(i + t * 4) - (py - y) * Math.sin(i + t * 4), y + (px - x) * Math.sin(i + t * 4) + (py - y) * Math.cos(i + t * 4)]), col, 3); } };
/** spit droplets flying from a shout (300 x 300); t loops */
export const drawSpitP = (p, t = 0) => { for (let i = 0; i < 6; i++) { const u = (t + i / 6) % 1, a = -0.5 + rndP(i, 9) * 1.0, x = 40 + 220 * u, y = 150 + Math.sin(a) * 120 * u + 60 * u * u;
  p.ell(x, y, 7 * (1 - u) + 2, 9 * (1 - u) + 2, `rgba(190,230,255,${(1 - u).toFixed(2)})`, 2); } };
/** a candle flame with a soft halo (200 x 300); t loops */
export const drawFlameP = (p, t = 0, big = 1) => { const g = p.g, k = big, ph = t * 6.28;
  const gr = g.createRadialGradient(100, 170, 0, 100, 170, 95); gr.addColorStop(0, "rgba(255,190,100,0.5)"); gr.addColorStop(1, "rgba(255,150,60,0)"); g.fillStyle = gr; g.fillRect(5, 75, 190, 190);
  const tongue = (h, w, col, sway) => { const tip = [100 + sway, 212 - h]; g.beginPath(); g.moveTo(100 - w, 200); g.quadraticCurveTo(100 - w * 1.1, 200 - h * 0.45, tip[0], tip[1]);
    g.quadraticCurveTo(100 + w * 1.1, 200 - h * 0.45, 100 + w, 200); g.quadraticCurveTo(100, 220, 100 - w, 200); g.fillStyle = col; g.fill(); };
  tongue(k * (92 + 10 * Math.sin(ph * 3)), k * 26, "#ff7a1e", k * 7 * Math.sin(ph * 2));
  tongue(k * (70 + 8 * Math.sin(ph * 4 + 1)), k * 19, "#ffb42e", k * 5 * Math.sin(ph * 2 + 0.6));
  tongue(k * (44 + 6 * Math.sin(ph * 5 + 2)), k * 11, "#fff2b0", k * 3 * Math.sin(ph * 2 + 1.2)); };
/** a big "?" chip for the loop question */
export const drawQP = (p) => drawQ(p, 150, 150, 200, "#ffffff");
/** the gold FORMOSUS nameplate on the throne (512 x 128) with a glint */
export const drawPlateP = (p, glint = -1) => { const g = p.g; p.poly([[4, 4], [508, 4], [508, 124], [4, 124]], "#d8a838", 8);
  g.font = "bold 74px Georgia, serif"; g.textAlign = "center"; g.fillStyle = "#4a2a08"; g.fillText("FORMOSUS", 256, 92); if (glint >= 0) fxGlintP(p, glint, 512, 128); };

/** cartoon dust puff (300 x 300): inked cream cloud balls that swell and fade; t 0..1 */
export const drawPuffP = (p, t = 0, col = "#efe4cf", seed = 1) => { const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - t) ** 1.3;
  for (let i = 0; i < 7; i++) { const a = Math.PI + (i / 6) * Math.PI, d = 40 + 70 * t, r = (28 + 12 * rndP(i, seed)) * (0.7 + 0.6 * t);
    p.ell(150 + Math.cos(a) * d * 1.3, 200 + Math.sin(a) * d * 0.55 - 30 * t, r, r * 0.85, col, 4); }
  p.ell(150, 185 - 30 * t, 46 * (0.8 + 0.5 * t), 38 * (0.8 + 0.5 * t), col, 4); g.restore(); };
/** a small rain cloud with falling drops (400 x 500); t loops */
export const drawRainCloudP = (p, t = 0) => { for (let i = 0; i < 6; i++) { const x = 110 + i * 36, y = 360 + ((t * 300 + i * 53) % 130);
    p.stroke([[x, y], [x - 6, y + 22]], 6, "#8ab8e8"); }
  for (const [x, y, r] of [[130, 300, 62], [205, 270, 78], [285, 300, 62], [205, 330, 70]]) p.ell(x, y, r, r * 0.8, "#8a92a4", 6);
  p.ell(185, 262, 26, 14, "rgba(255,255,255,0.35)", 0); };
/** a floating "Z" (200 x 200) */
export const drawZP = (p, t = 0) => { const g = p.g; g.save(); g.globalAlpha = Math.sin(Math.PI * t); txt(g, "z", 60 + 60 * t, 160 - 90 * t, 50 + 40 * t, "#ffffff", "center", INK, 6); g.restore(); };
/** a tapestry (400 x 700): deep blue cloth, gold border, crossed keys, fringe */
export const drawTapestryP = (p) => { p.poly([[20, 20], [380, 20], [380, 640], [200, 680], [20, 640]], "#24407a", 8);
  p.poly([[44, 44], [356, 44], [356, 620], [200, 652], [44, 620]], null, 6); p.g.save(); p.g.strokeStyle = "#e8b83a"; p.g.lineWidth = 10; p.g.strokeRect(44, 44, 312, 560); p.g.restore();
  for (const s of [-1, 1]) { p.stroke([[200 - s * 90, 200], [200 + s * 90, 470]], 18, "#e8b83a"); p.ell(200 - s * 100, 185, 34, 34, null, 12); p.g.save(); p.g.strokeStyle = "#e8b83a"; p.g.lineWidth = 12; p.g.beginPath(); p.g.arc(200 - s * 100, 185, 34, 0, 6.3); p.g.stroke(); p.g.restore();
    p.stroke([[200 + s * 90, 470], [200 + s * 62, 470]], 14, "#e8b83a"); }
  p.ell(200, 335, 30, 30, "#c8283a", 6); };
