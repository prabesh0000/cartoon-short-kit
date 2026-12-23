// Our own flat 2D cartoon cast (riflemen, officer, townsfolk, kid, parent) + 2D effects, drawn on a canvas.
// Construction v2 (characters.md, our own cast): superellipse heads (pointed crown 1.75 / full jaw 2.3, chin taper,
// seeded side bulge + tilt), bean torsos, single-stroke limbs with ink-dot hands, a thick-thin plum outline weighted
// away from the light, soft painted crescents, deadpan lidded eyes, no blush, no catchlights.
// Design space 600 x 1000 units (soles at y = 975); the canvas transform scales it.
export const INK = "#241726";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
                                   
const SH_SKIN     = [0.96, 0.86, 0.84]; // measured shadow/lit ratio on skin heads
const SH_CLOTH     = [0.64, 0.66, 0.74]; // torsos: lit side -> far side ~0.65
const SH_FELT     = [0.62, 0.62, 0.7];

                                              
                      
                                                                                                                             
                                                                                                                                
                
  
                           

const rad = (d        ) => (d * Math.PI) / 180;
const clamp = (x        , a        , b        ) => Math.max(a, Math.min(b, x));
export const mul = (c        , m    ) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v        , k        ) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c        , k        ) => mul(c, [k, k, k]);
export const mix = (a        , b        , t        ) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s        ) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
/** deterministic per-character random in [0, 1) */
const rnd = (seed        , k        ) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rotPts = (pts      , a        , cx        , cy        )       =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const rotAbout = (q    , a        , c    )     => rotPts([q], a, c[0], c[1])[0];
const lerp2 = (a    , b    , t        )     => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** smooth curve from a through (near) k to b, as a polyline */
const curve = (a    , k    , b    , n = 10)       => {
  const c     = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out       = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

export const RIFLEMAN         = { jacket: "#357650", pants: "#3d4440", boots: INK, hat: "shako", belt: "#f1efe6", buttons: "#d9dde0", rifle: true };
export const OFFICER         = { ...RIFLEMAN, hat: "shako_tall", buttons: "#e8c45a", sash: "#c0353a", sword: true, moustache: "#4a3020", rifle: false, belt: null, build: "stout" };
export const KID         = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid" };
export const PARENT         = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a" };
export const SKINS = [SKIN, "#f5c9a0", "#ecd0b6", "#c99067"];

export const soldier = (v = 0, extra                  = {})         => {
  const o         = { ...RIFLEMAN, skin: SKINS[v % 4] };
  if (v % 4 === 1) o.moustache = "#4a3426";
  if (v % 4 === 3) o.moustache = "#2a201a";
  return { ...o, ...extra };
};

export const townsfolk = (v = 0)         => {
  const coats = ["#3f6fb5", "#8c3b4a", "#5d7a3a", "#b5653f", "#2f5f6a", "#7b5ac9"];
  const o         = { jacket: coats[v % 6], pants: "#3b3f52", boots: "#4a3426", skin: SKINS[v % 4] };
  return v % 2 ? { ...o, hat: "bonnet", dress: ["#d9a441", "#c25a7a", "#5a8fc2"][v % 3] } : { ...o, hat: "tophat" };
};

export class Pen {
  g                          ;
  ol = 12;
  /** [angle, cx, cy] rotation about (cx, cy), optional post-translation [.., dx, dy] */
  rot                  = null;
  constructor(g                          ) { this.g = g; }
  P(x        , y        )     {
    if (!this.rot) return [x, y];
    const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts      , close         ) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = this.P(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (close) g.closePath();
  }
  /** filled shape with an ink outline; fill=null draws the outline only */
  poly(pts      , fill               , ol         ) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx        , cy        , rx        , ry        , fill               , ol         , a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  /** thick round-capped limb with an ink rim (effects, rope) */
  line(pts      , fill        , w        , ink = true) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    if (ink) { this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * this.ol * 0.9; g.stroke(); }
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  stroke(pts      , w        , fill = INK) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  arc(cx        , cy        , rx        , ry        , a0        , a1        , w        , fill = INK) {
    const pts       = [];
    for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    this.stroke(pts, w, fill);
  }
  dot(cx        , cy        , r        , fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fillStyle = fill; this.g.fill();
  }
  /** draw with a closed shape as clip */
  clip(pts      , fn            ) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  /** flat fill + soft crescent on the side away from the light (light = canvas angle the light comes FROM).
   *  Radial ramp centred `shift` R toward the light: flat out to ~0.6 R on the far side, full shadow by ~0.8 R. */
  shadedFill(pts      , base        , shadow        , light        , R        , shift = 0.45, r0 = 1.05, r1 = 1.25) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base); gr.addColorStop(r0 / r1, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** broad gradient across a shape along the light: lit edge = base, far edge = shadow (torsos, coats) */
  gradFill(pts      , base        , shadow        , light        , flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base); gr.addColorStop(flat, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** thick-thin ink ring: w(θ) = w0 (1 + k cos(θ − thick)), θ from the contour centroid (canvas angles) */
  inkRing(pts      , w0        , thick        , k = 0.45, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out       = [], inn       = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0]; // outward normal for clockwise-on-screen contours
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r      ) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
  }
  /** flat strap with a thin ink rim (cross belts, sash, rifle, handles) */
  band(pts      , fill        , w        , rim        , cap                = "butt") {
    const g = this.g; g.lineCap = cap; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * rim; g.stroke();
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    g.lineCap = "round";
  }
}

const ellPts = (cx        , cy        , rx        , ry        , a0 = 0, a1 = 360, rot = 0, n = 48)       => {
  const r = rad(rot), pts       = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};

const rrect = (x0        , y0        , x1        , y1        , r        , n = 8)       => {
  const pts       = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) pts.push([cx + r * Math.cos(rad(a + (90 * i) / n)), cy + r * Math.sin(rad(a + (90 * i) / n))]);
  return pts;
};

/** tapered stroke, thick end at a: brows, moustache halves */
const taper = (p     , a    , b    , wa        , wb        , col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

// ---------------- contours ----------------
                                                                                                                                             

/** superellipse "bean": separate crown / jaw exponents, egg taper (neg = narrower chin), one-side bulge, soft noise.
 *  Points run right -> down -> left -> up (clockwise on screen). */
export const blobPts = (cx        , cy        , B      , n = 72)       => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts       = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};

/** measured head: H/W 0.94, slightly pointed crown (1.75), fuller jaw (2.3), chin taper -0.12, 8 % bulge to the facing side */
export const headBlob = (seed        , a = 118, facing = 0)       => ({
  a, b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
  nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5), nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
  egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
  asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
  rot: rad(8 * (rnd(seed, 7) - 0.5)), noise: 0.008, seed,
});

/** thickest outline direction: away from the light, pulled toward the ground (64 deg measured for upper-left light) */
export const thickAngle = (light        ) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);

// ---------------- faces ----------------
                                                                                                                                
                                                 
                                                                                                               
                                                                                                                            
/** eyes [back, front], brows [inner, outer] offsets in u (+ = down), mouth kind */
const FACE                                                                             = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  stern: { eye: ["lid", "lid"], brow: [3, -2], mouth: "frown" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  whistle: { eye: ["dash", "dash"], brow: [-2, -4], mouth: "o" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  relief: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" },
  relief_open: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "grin" },
  dazed: { eye: ["spiral", "spiral"], brow: [-3, 2], mouth: "wave" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
  lick: { eye: ["dot", "dot"], brow: [0, -1], mouth: "lick" },
};
let EYE_RED = 0;
const halfLid = (k      )       => (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k === "wideR" ? "wideRHalf" : k);
const eyeKind = (k      , lid        )       =>
  lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b                              ) => (b === true ? 1 : Number(b) || 0);

const eye = (p     , kind      , x        , ey        , u        , side        , look        , skin        ) => {
  const lx = x + look * 3 * u, lw = 3.8 * u;
  switch (kind) {
    case "dot": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); break;
    case "small": p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0); break;
    case "lid": p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw); break;
    case "slit": p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "dash": p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    case "wideR": case "wideRHalf": { // thc: wide eyes whose whites go red (EYE_RED 0..1), veins from the rim
      const r = 12 * u, k = EYE_RED;
      p.ell(x, ey, r, r, mix(WHITE, "#ff7f86", 0.72 * k), 2.6 * u);
      if (k > 0.02) { const g = p.g; g.save(); g.globalAlpha = Math.min(1, 0.35 + 0.75 * k);
        for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.5 + side * 0.3, len = 0.4 + 0.18 * k * ((i * 7) % 3) / 2, pts = []; for (let j = 0; j <= 6; j++) { const rr = r * (0.95 - len * j / 6), aa = a + 0.1 * Math.sin(j * 1.2 + i * 2); pts.push([x + rr * Math.cos(aa), ey + rr * Math.sin(aa)]); }
          p.stroke(pts, (0.55 + 0.35 * k) * u, "#cc1e2c"); const m = pts[3], ab = a + (i % 2 ? 0.5 : -0.5); p.stroke([m, [m[0] - 0.22 * r * Math.cos(ab), m[1] - 0.22 * r * Math.sin(ab)]], 0.45 * u, "#cc1e2c"); }
        g.restore(); }
      p.dot(lx - side * 1.2 * u, ey + 1.2 * u, 3.4 * u);
      if (kind === "wideRHalf") { p.ell(x, ey, r, r, skin, 0, 180, 360); p.stroke([[x - r, ey], [x + r, ey]], 2.6 * u); }
      break; }
    case "shock": case "shockHalf":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u); p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
      if (kind === "shockHalf") { p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360); p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.6 * u); }
      break;
    default: {
      const s       = [];
      for (let t = 1; t < 15; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]);
      p.stroke(s, 2.4 * u);
    }
  }
};

/** open "D" mouth with a white teeth band (+ tongue) */
const dmouth = (p     , mx        , y        , rx        , ry        , u        , tongue = false) => {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};

const mouth = (p     , kind        , mx        , my        , u        , k = 1) => {
  const mw = 4 * u;
  switch (kind) {
    case "dash": p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u * k, 8 * u, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u * k, 11 * u, u, true); break;
    case "o": p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u); break;
    case "wave": { const s       = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3)]); p.stroke(s, 3 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u);
      break;
    case "lick": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u); break;
  }
};

/** face v2 (front / 3-4). u = 1 % of the head path width W. Eyes 26u apart on the centre line, brows 20u up, mouth 20u
 *  down, everything slid toward the facing side. No blush, no catchlights. */
const faceFront = (p     , cx        , cy        , W        , expr      , facing        , look        , lid        , brim         ,
  skin        , moustache         , stout = false) => {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing;
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
    eye(p, kind, x, ey, u, side, look, skin);
    const [dI, dO] = F.brow, by = ey - (brim ? 17 : 20) * u;
    if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [x - side * 8.5 * u, by + dI * u - (kind.startsWith("wideR") ? 3 * u : 0)], [x + side * 8.5 * u, by + dO * u - (kind.startsWith("wideR") ? 3 * u : 0)], 5 * u, 2.5 * u);
  }
  const mx = cx + 8 * u * facing, my = cy + 20 * u;
  mouth(p, F.mouth, mx, my, u);
  if (moustache) for (const s of [-1, 1])
    taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * (stout ? 19 : 15) * u, cy + (stout ? 10.5 : 15) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous") p.ell(cx + 40 * u * (facing || 1), cy - 22 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

/** profile face (facing screen-right): one eye, brow, nose tick, mouth near the front edge; no skin bump nose, no ear */
const faceSide = (p     , hx        , hy        , W        , expr      , lid        , brim         , skin        , moustache         , stout = false) => {
  const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
  const kind = eyeKind(F.eye[1], lid);
  eye(p, kind, ex, ey, u, 1, 0.6, skin);
  const by = ey - (brim ? 17 : 20) * u, [dI, dO] = F.brow;
  if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
  else taper(p, [ex + 8 * u, by + dI * u], [ex - 7 * u, by - u + dO * u], 5 * u, 2.5 * u);
  p.stroke([[hx + 44 * u, hy + 4 * u], [hx + 47.5 * u, hy + 9 * u], [hx + 43 * u, hy + 10 * u]], 3 * u);
  mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
  if (moustache) taper(p, [hx + 41 * u, hy + 13.5 * u], [hx + 25 * u, hy + (stout ? 11.5 : 16) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous") p.ell(hx - 30 * u, hy - 24 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

// ---------------- hats ----------------
const BONNET = "#e9cf8f", BONNET_BRIM = "#d6b46a";
/** parts of a hat that sit behind the head (bonnet) */
const hatBehind = (p     , o        , H      , cx        , hc        , light        , thick        , ow        , side         ) => {
  if (o.hat !== "bonnet") return;
  const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, { ...H, a: H.a * 1.17, b: H.b * 1.13, asym: 0, egg: 0.04, seed: H.seed + 3 });
  p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
  p.inkRing(bb, ow * 0.85, thick);
};

const hatOn = (p     , o        , hp      , H      , cx        , hc        , light        , seed        , facing        , side         ) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
  const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5)); // tilt with the head, +-2 deg extra
  const R = (pts      ) => rotPts(pts, a, cx, hc);
  const sag = (yb        , wb        )       => {
    const base       = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; base.push([cx + wb * (2 * t - 1), yb + 3 * u * (1 - (2 * t - 1) ** 2)]); }
    return base;
  };
  if (o.hat === "shako" || o.hat === "shako_tall") {
    const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
    if (tall) p.clip(body, () => p.band(R([[cx - wt - 5 * u, yb - ht + 0.07 * HH], [cx + wt + 5 * u, yb - ht + 0.07 * HH]]), "#e8c45a", 0.06 * HH, 1.5 * u));
    p.poly(body, null, ow);
    const deg = (a * 180) / Math.PI;
    if (side) {
      p.poly(R([[cx + 36 * u, yb - 1 * u], [cx + 60 * u, yb + 8 * u], [cx + 34 * u, yb + 6 * u]]), "#16171b", 2.5 * u);
      const [tx, ty] = R([[cx + 24 * u, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
    } else {
      const [px, py] = R([[cx + 3 * u * facing, yb + 3 * u]])[0];
      p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, deg); // peak
      const [bx, by] = R([[cx, yb - 0.45 * ht]])[0];
      p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg); // badge plate
      p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
      const [tx, ty] = R([[cx, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u); // green tuft
    }
  } else if (o.hat === "cap" || o.hat === "hair") {
    const cut = crown + (o.hairCut ?? (o.hat === "cap" ? 0.3 : 0.42)) * HH;
    const keep = (x        , y        ) => y < cut || (side && o.hat === "hair" && x < cx - 6 * u && y < hc + 0.42 * H.b);
    // start the arc at the first kept point after a dropped one, so the kept run is contiguous and the cut closes it
    const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
      .map(([x, y]) => [cx + (x - cx) * 1.03, hc + (y - hc) * 1.03]      );
    if (arc.length < 3) return;
    if (o.hat === "hair") { // scalloped lower edge
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
      for (let i = 1; i < 6; i++) arc.push([x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6 + (i % 2 ? 4 * u : 0)]);
    }
    const col = o.hat === "cap" ? o.cap  : o.hair ;
    p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
    p.poly(arc, null, ow);
    if (o.hat === "hair") {
      const s = side ? -1 : facing || 1;
      p.stroke([[cx + s * 10 * u, cut - 30 * u], [cx + s * 2 * u, cut - 12 * u]], 1.2 * u);
    }
    if (o.hat === "cap") {
      const deg = (a * 180) / Math.PI;
      if (side) p.poly(R([[cx + 40 * u, cut - 2 * u], [cx + 74 * u, cut + 4 * u], [cx + 40 * u, cut + 6 * u]]), shade(col, 0.8), ow);
      else {
        const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([[cx + s * 4 * u, cut + 1.5 * u]])[0];
        p.ell(px, py, 32 * u, 0.06 * HH, shade(col, 0.8), ow, 0, 180, deg);
      }
    }
  } else if (o.hat === "tophat") {
    const yb = crown + 0.22 * HH, ht = 0.8 * HH, wb = 0.31 * W, wt = 0.33 * W, col = "#2e2a36";
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[cx - wt - 4 * u, yb - 0.13 * HH], [cx + wt + 4 * u, yb - 0.13 * HH]]), shade(o.jacket, 0.9), 0.14 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.45 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "bonnet") {
    const [bx, by] = R([[cx + (side ? 6 * u : 0), crown + 0.16 * HH]])[0];
    p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
    p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
    const cy = hc + H.b * 0.98;
    p.stroke([[cx - 14 * u, cy - 4 * u], [cx, cy + 2 * u], [cx + 14 * u, cy - 4 * u]], 2 * u, BONNET_BRIM);
  }
};

// ---------------- bodies ----------------
                                
/** held prop; for the hammer the number is the strike 0 (raised) .. 1 (struck) */
                                                                    

const BUILD                                                                        = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  ref: { a: 132, torso: 0.95, legs: 1.12, tw: 0.66 },        // reference look: bigger head, narrow body, long stick legs
  refStout: { a: 132, torso: 0.98, legs: 1.06, tw: 0.78 },
  refBs: { a: 150, torso: 0.86, legs: 0.8, tw: 0.86 },       // bus v2: big head (~38 %), chunky body, short legs
  refBsStout: { a: 150, torso: 0.9, legs: 0.76, tw: 1.0 },
  kidBs: { a: 138, torso: 0.72, legs: 0.62, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 },
  kid: { a: 112, torso: 0.85, legs: 1.0, tw: 0.72 },
};

                         
                                                                                                                                            
                                                               
                                                                                      
                                                     
  

const footStroke = (p     , a    , b    , w        , col        ) => {
  if (col !== INK) p.stroke([a, b], w + 3, INK);
  p.stroke([a, b], w, col);
};

export const bodyFront = (p     , o        , opts           ) => {
  const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave,
    light = DEF_LIGHT, facing = 0, seed = 1 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  // body bob 5 % (march) / 3 % (stroll) of the height, lowest at contact (phase 0 and 0.5)
  const bob = mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase) : 0;
  const torsoBot = mode === "sit" ? sole - 0.2 * HH : sole - Bd.legs * HH + bob;
  const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u;
  const legCol = o.ref ? INK : mix(o.pants, INK, 0.55), armCol = o.ref ? INK : mix(o.jacket, INK, 0.5), footCol = o.ref ? INK : o.boots;
  const legW = (o.ref ? 3.6 : 5.8) * u, footW = (o.ref ? 5.5 : 7.5) * u;
  // ---- legs + feet (not rotated) ----
  p.rot = null;
  if (mode === "sit") {
    for (const side of [-1, 1]) {
      const h     = [300 + side * 15 * u, hipY], k     = [300 + side * 36 * u, hipY + 0.2 * HH], f     = [300 + side * 44 * u, sole - 8 * u];
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, [f[0] - side * 2 * u, f[1]], [f[0] + side * 12 * u, f[1] - 5 * u], footW, footCol);
    }
  } else if (mode === "fall") {
    const legs                 = [
      [[300 - 15 * u, hipY], [300 - 46 * u, hipY + 0.5 * HH], [300 - 70 * u, hipY + 0.72 * HH]],
      [[300 + 15 * u, hipY], [300 + 50 * u, hipY + 0.45 * HH], [300 + 76 * u, hipY + 0.22 * HH]],
    ];
    legs.forEach(([h, k, f], i) => {
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, f, [f[0] + (i ? 14 : -14) * u, f[1] + (i ? -6 : 4) * u], footW, footCol);
    });
  } else if (o.dress) {
    for (const side of [-1, 1]) {
      const fx = 300 + side * 12 * u, fy = sole - 4 * u;
      p.stroke([[fx, sole - 0.4 * HH], [fx + side * u, fy]], legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 12 * u, fy + u], footW, footCol);
    }
  } else {
    const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]]         ) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
      const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;
      const k     = [(hx + fx) / 2 + side * (1.5 * u + up * 0.16), (hipY + fy) / 2 - up * 0.08];
      if (o.ref) p.stroke(curve([hx, hipY], k, [fx, fy]), legW + 3.4 * u, "rgba(236,230,220,0.5)");
      p.stroke(curve([hx, hipY], k, [fx, fy]), legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u], footW, footCol);
    }
  }
  // ---- upper body: rotates about the hips (tilt + a small weight-shift sway on every step) ----
  const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const dress = !!o.dress && mode !== "sit" && mode !== "fall";
  const T       = { a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: o.build === "stout" ? 0.17 : 0.12,
    asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side        )     => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const hang = (side        , fwd        )               => {
    const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
    const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
    return [S, [ex, S[1] + 0.48 * HH], [hx, chin + 1.04 * HH - Math.abs(fwd) * 9 * u]];
  };
  const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
  // rifle at the order: butt by the right hip, held by the hanging right hand, muzzle past the crown
  const R0     = [300 + 47 * u, torsoBot + 0.12 * HH], R1     = [300 + 64 * u, crown - 0.32 * HH];
  const rifle = !!o.rifle && (mode === "march" || mode === "stand" || mode === "stroll");
                                                   
  const arms        = [];
  if (mode === "sit" && !opts.armFn) for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.1 * T.a + 6 * u), sh(side)[1] + 0.4 * HH], [tcx + side * (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH]], front: false });
  else if (mode === "fall") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.15 * T.a + 12 * u), sh(side)[1] - 0.25 * HH], [tcx + side * (1.3 * T.a + 24 * u), sh(side)[1] - 0.68 * HH]], front: false });
  else if (opts.armFn) { opts.armFn({ sh, tcx, T, HH, u, chin, torsoBot, hang, sw, arms, crown, hc, W, hipY }); }
  else {
    arms.push({ pts: prop === "shako" ? hang(-1, 0) : hang(-1, -sw), front: false });
    if (rifle) {
      const G = lerp2(R0, R1, 0.1);
      arms.push({ pts: [sh(1), [tcx + 1.12 * T.a + 5 * u, sh(1)[1] + 0.45 * HH], G], front: false });
    } else if (wave !== undefined) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.6 * HH]], front: false });
    } else if (prop === "icecream") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.05 * T.a + 4 * u, S[1] + 0.45 * HH], [tcx + 0.5 * T.a, S[1] + 0.4 * HH]], front: true });
    } else if (Array.isArray(prop)) {
      const S = sh(1), k = clamp(prop[1], 0, 1);
      const E = lerp2([tcx + 1.1 * T.a + 10 * u, S[1] - 0.15 * HH], [tcx + 1.2 * T.a + 10 * u, S[1] + 0.3 * HH], k);
      const Hd = lerp2([tcx + 1.15 * T.a + 14 * u, S[1] - 0.55 * HH], [tcx + 1.45 * T.a + 22 * u, S[1] + 0.35 * HH], k);
      arms.push({ pts: [S, E, Hd], front: true });
    } else arms.push({ pts: hang(1, sw), front: false });
  }
  const drawArm = (a     ) => { const cv = curve(a.pts[0], a.pts[1], a.pts[2]); if (o.ref) { p.stroke(cv, 7 * u, "rgba(236,230,220,0.55)"); p.dot(a.pts[2][0], a.pts[2][1], 7.8 * u, "rgba(236,230,220,0.55)"); }
    p.stroke(cv, (o.ref ? 3.4 : 5.2) * u, armCol); p.dot(a.pts[2][0], a.pts[2][1], (o.ref ? 5.8 : 5.5) * u); };
  // behind the body: rifle, sword, arms
  if (rifle) {
    p.band([R0, R1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(R0, R1, 0.6), R1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  if (o.sword && mode !== "sit") {
    const s0     = [tcx - 0.75 * T.a, torsoBot - 0.2 * HH];
    p.band([s0, [s0[0] - Math.sin(rad(25)) * 0.8 * HH, s0[1] + Math.cos(rad(25)) * 0.8 * HH]], "#c9ccd2", 3 * u, 1.2 * u, "round");
  }
  if (opts.behind) opts.behind({ p, tcx, T, HH, u, chin, torsoBot, hipY, crown, hc, W, sole, sw });
  for (const a of arms) if (!a.front) drawArm(a);
  // torso / dress: shaded fill -> clothing clipped to it -> thick-thin ink ring
  if (dress) {
    const D       = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0.03 * facing, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, o.dress , mul(o.dress , SH_CLOTH), light);
    p.inkRing(dp, ow, thick);
    const Sw       = { a: 0.37 * W, b: 0.3 * HH, nTop: 2.2, nBot: 2.4, egg: 0.1, asym: 0, rot: 0, noise: 0.006, seed: seed + 8 };
    const sp = blobPts(300, chin + 0.12 * HH, Sw);
    p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.inkRing(sp, ow * 0.9, thick);
  } else {
    p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.clip(tp, () => {
      if (o.belt) {
        for (const s of [-1, 1]) p.band([[tcx - s * 0.75 * T.a, chin - 0.05 * HH], [tcx + s * 0.8 * T.a, torsoBot - 0.1 * HH]], o.belt , 5.5 * u, 1.8 * u);
        const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
        p.poly([[xc - 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc + 3.5 * u], [xc - 3.5 * u, yc + 3.5 * u]], "#d9dde0", 1.5 * u);
      }
      if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
      for (let i = 0; i < 4; i++) {
        const y = chin + 0.12 * HH + i * 0.2 * HH;
        if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
        p.dot(tcx + 2 * u * facing, y, 2.2 * u + 0.8 * u, INK); p.dot(tcx + 2 * u * facing, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
      }
    });
    if (o.sash) { const s = facing || 1; p.poly([[tcx + s * 0.55 * T.a, torsoBot - 0.3 * HH], [tcx + s * 0.75 * T.a, torsoBot + 0.05 * HH], [tcx + s * 0.45 * T.a, torsoBot + 0.02 * HH]], o.sash, 1.6 * u); }
    p.inkRing(tp, ow, thick);
  }
  // in front of the body: hands holding props
  for (const a of arms) if (a.front) {
    drawArm(a);
    const [hx, hy] = a.pts[2];
    if (prop === "icecream") {
      p.poly([[hx - 8 * u, hy - 12 * u], [hx + 8 * u, hy - 12 * u], [hx, hy + 7 * u]], "#e0a35a", 1.8 * u);
      p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop)) {
      const ang = rad(-70 + 105 * clamp(prop[1], 0, 1));
      const Rh = (pts      ) => rotPts(pts, ang, hx, hy);
      p.band(Rh([[hx, hy + 12 * u], [hx, hy - 44 * u]]), "#8a5a34", 5 * u, 1.5 * u, "round");
      p.poly(Rh([[hx - 12 * u, hy - 58 * u], [hx + 20 * u, hy - 58 * u], [hx + 20 * u, hy - 42 * u], [hx - 12 * u, hy - 42 * u]]), "#7d848c", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    }
  }
  if (opts.front) opts.front({ p, tcx, T, HH, u, chin, torsoBot, hipY, crown, hc, W, sole, arms, tp });
  if (o.vol && !dress) { const g = p.g; p.clip(tp, () => { const gr = g.createLinearGradient(tcx - T.a, 0, tcx + T.a, 0);
      gr.addColorStop(0, "rgba(20,14,40,0.34)"); gr.addColorStop(0.42, "rgba(20,14,40,0.06)"); gr.addColorStop(0.75, "rgba(255,250,235,0.0)"); gr.addColorStop(1, "rgba(255,250,235,0.16)");
      g.fillStyle = gr; g.fillRect(tcx - T.a - 20, chin - 0.4 * HH, 2 * T.a + 40, torsoBot - chin + 0.8 * HH);
      const ng = g.createRadialGradient(tcx, chin, 0, tcx, chin, 0.5 * T.a + 20 * u); ng.addColorStop(0, "rgba(20,14,40,0.38)"); ng.addColorStop(1, "rgba(20,14,40,0)");
      g.fillStyle = ng; g.fillRect(tcx - T.a - 20, chin - 0.3 * HH, 2 * T.a + 40, 0.7 * HH); }); p.inkRing(tp, ow, thick); }
  if (prop === "shako") { // carried by the left hand
    const [hx, hy] = arms[0].pts[2];
    p.poly([[hx - 14 * u, hy + 3 * u], [hx + 14 * u, hy + 3 * u], [hx + 16 * u, hy + 30 * u], [hx - 16 * u, hy + 30 * u]], "#3a3d47", 2.2 * u);
    p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
    p.dot(hx, hy, 5.5 * u);
  }
  // ---- head: rotates with the body, plus its own tilt about the chin ----
  const Ah = A + headTilt, [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  hatBehind(p, o, H, 300, hc, light, thick, ow, false);
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, skin, mul(skin, o.vol ? [0.76, 0.79, 0.88] : o.ref ? [0.9, 0.91, 0.95] : SH_SKIN), light, H.a, o.vol ? 0.38 : 0.45);
  p.inkRing(hp, o.ref ? ow * 1.2 : ow, thick);
  hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);
  if (opts.headExtra) opts.headExtra({ p, cx: 300, hc, H, W, u, crown, HH, hp, thick, ow, light });
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
  if (!opts.back) faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout");
  if (opts.afterHead) { p.rot = A ? [rad(A), 300, hipY] : null; opts.afterHead({ p, tcx, T, HH, u, chin, torsoBot, hipY, crown, hc, W, sole, arms, tp }); }
  p.rot = null;
};

                        
                                                                                                                                    
                                                                                                                         
                                                 
                                                                                                     
                          
  

/** two-bone leg, knee bending forward (+x) */
const ik = (hip    , ank    , l1        , l2        )     => {
  const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
  return [hip[0] + l1 * Math.cos(k), hip[1] + l1 * Math.sin(k)];
};

/** hip height of the seated kid in `swing` mode (design units); swingKid seats the torso bottom on the plank */
const SWING_HIP = 733;

/** side view facing screen-right; march footfalls land at phase 0 (near foot) and 0.5 (far foot), like the front view.
 *  The stance foot is planted: it slides back at exactly the walking speed while the hip rises and falls over it. */
export const bodySide = (p     , o        , opts          ) => {
  const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, pose = 0, stride = 1, light = DEF_LIGHT, seed = 1 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H       = { ...headBlob(seed, Bd.a, 1), asym: 0.12, rot: rad(3 + 3 * (rnd(seed, 7) - 0.5)) };
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
  const thick = thickAngle(light), ow = 5 * u;
  const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
  const nearCol = mix(o.pants, INK, 0.55), farCol = mix(o.pants, INK, 0.75), footCol = o.boots;
                                                        
  const legs         = [];
  let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
  if (mode === "march") {
    const S = 370 * stride, liftH = Math.max(22, 40 + 70 * (stomp - 1));
    const st = (ph        ) => {
      const c = (((phase + ph) % 1) + 1) % 1;
      if (c < 0.5) { const s = c / 0.5; return { x: S / 2 - S * s, h: 0, stance: true, s }; }
      const s = (c - 0.5) / 0.5; // swing: cycloid in world space, so the foot leaves and lands at zero ground speed
      return { x: -S / 2 + S * s - (S / Math.PI) * Math.sin(2 * Math.PI * s), h: liftH * Math.sin(Math.PI * s), stance: false, s };
    };
    const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
    const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s));
    hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
    for (const [L, near] of [[fL, false], [nL, true]]         )
      legs.push({ ank: [300 + L.x, ankY - L.h], pitch: L.stance ? 0 : rad(35 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)), near });
    lean = 4 + 3 * Math.cos(2 * two * phase); // 7 deg at contact, 1 deg at passing
    nearFwd = nL.x / (S / 2);
  } else if (mode === "push") {
    hipY = ankY - 0.87 * legLen;
    legs.push({ ank: [300 - 0.5 * legLen, ankY], pitch: rad(-8), near: false }, { ank: [300 + 0.32 * legLen, ankY], pitch: 0, near: true });
    lean = 14 * pose;
  } else if (mode === "swing") {
    hipY = SWING_HIP;
    const a = rad(60 * pose);
    for (const [dx, near] of [[-6, false], [0, true]]         ) {
      const knee     = [300 + l1 * 0.98 + dx * u, hipY + 6 * u];
      legs.push({ ank: [knee[0] + l2 * Math.sin(a), knee[1] + l2 * Math.cos(a)], pitch: -a * 0.5, near });
    }
  } else {
    legs.push({ ank: [300 - 4 * u, ankY], pitch: 0, near: false }, { ank: [300 + 4 * u, ankY], pitch: 0, near: true });
  }
  const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hip     = [300, hipY];
  p.rot = null;
  for (const L of legs) {
    const knee = mode === "swing" ? ([300 + l1 * 0.98 + (L.near ? 0 : -6 * u), hipY + 6 * u]      ) : ik(hip, L.ank, l1, l2);
    const hp0     = [300 + (L.near ? 0 : -5 * u), hipY];
    p.stroke([hp0, knee, L.ank], 5.8 * u, L.near ? nearCol : farCol);
    const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
    footStroke(p, [L.ank[0] - 3 * u * c, L.ank[1] - 3 * u * s], [L.ank[0] + 13 * u * c, L.ank[1] + 13 * u * s + 0.5 * u],
      7.5 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
  }
  // ---- upper body leans about the hip ----
  p.rot = lean ? [rad(lean), 300, hipY] : null;
  const T       = { a: (o.build === "stout" ? 0.36 : 0.31) * W, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.5, egg: 0.1, asym: 0.06,
    rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const armCol = mix(o.jacket, INK, 0.5), farArm = mix(o.jacket, INK, 0.68);
  const S     = [tcx + 0.05 * T.a, chin + 0.14 * HH], aLen = 0.95 * HH;
  const swingArm = (ang        )               => {
    const e     = [S[0] + Math.sin(ang) * aLen * 0.5, S[1] + Math.cos(ang) * aLen * 0.5], a2 = ang + rad(16) * Math.sign(ang || 1);
    return [S, e, [e[0] + Math.sin(a2) * aLen * 0.5, e[1] + Math.cos(a2) * aLen * 0.5]];
  };
  const rifle = !!o.rifle && (mode === "march" || mode === "stand");
  const B0     = [tcx + 0.72 * T.a, chin + 0.58 * HH], B1     = [tcx - 0.95 * T.a - 22 * u, crown - 0.4 * HH];
  let near              , far                     ;
  if (mode === "swing") { near = [S, [S[0] + 12 * u, S[1] - 0.16 * HH], [300 + 6 * u, chin - 0.3 * HH]]; far = [S, [S[0] + 8 * u, S[1] - 0.18 * HH], [300 + 2 * u, chin - 0.36 * HH]]; }
  else if (mode === "push") {
    const reach = 0.55 * HH + 0.45 * HH * pose;
    let hN     = [S[0] + reach, S[1] + 0.06 * HH];
    if (opts.hand) {
      // target is in final canvas units; the arm is drawn inside the lean rotation, so undo it
      const th = -rad(lean), dx = opts.hand[0] - 300, dy = opts.hand[1] - hipY;
      const tg     = [300 + dx * Math.cos(th) - dy * Math.sin(th), hipY + dx * Math.sin(th) + dy * Math.cos(th)];
      hN = [hN[0] + (tg[0] - hN[0]) * pose, hN[1] + (tg[1] - hN[1]) * pose];
    }
    near = [S, [(S[0] + hN[0]) / 2, (S[1] + hN[1]) / 2 + 0.06 * HH], hN];
    far = [S, [(S[0] + hN[0]) / 2 - 4 * u, (S[1] + hN[1]) / 2 - 0.02 * HH], [hN[0] - 6 * u, hN[1] - 0.08 * HH]];
  } else if (rifle) { near = [S, [S[0] - 4 * u, S[1] + 0.42 * HH], B0]; far = mode === "march" ? swingArm(rad(30) * nearFwd) : swingArm(0); }
  else { near = swingArm(rad(-30) * nearFwd); far = mode === "march" ? swingArm(rad(30) * nearFwd) : null; }
  if (far) { p.stroke(curve(far[0], far[1], far[2]), 5.2 * u, farArm); p.dot(far[2][0], far[2][1], 5.5 * u); }
  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (o.belt) p.band([[tcx - 0.65 * T.a, chin - 0.05 * HH], [tcx + 0.75 * T.a, torsoBot - 0.1 * HH]], o.belt , 5.5 * u, 1.8 * u);
    if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
    if (!o.dress) for (let i = 0; i < 3; i++) { const y = chin + 0.16 * HH + i * 0.24 * HH; p.dot(tcx + 0.8 * T.a, y, 3 * u, INK); p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7)); }
  });
  p.inkRing(tp, ow, thick);
  if (rifle) {
    p.band([B0, B1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(B0, B1, 0.6), B1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  p.stroke(curve(near[0], near[1], near[2]), 5.2 * u, armCol); p.dot(near[2][0], near[2][1], 5.5 * u);
  // ---- head ----
  const hx = 300 + 4 * u;
  hatBehind(p, o, H, hx, hc, light, thick, ow, true);
  const hp = blobPts(hx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
  faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout");
  p.rot = null;
};

/** rope + seat + seated kid on a 700 x 2300 canvas; the pivot is design (350, 20); kid drawn at 0.92 scale */
export const swingKid = (p     , o        , kick        , expr      , light = DEF_LIGHT, blink         = 0) => {
  const rope = 1830, k = 1.1, HH = 2 * headBlob(5, BUILD[o.build ?? "adult"].a, 1).b;
  // two ropes from the pivot to the ends of a wide plank, the kid framed between them: a single rope behind the kid
  // ended at the cap and read as a hanging. Far rope behind the kid, near rope drawn over (clear of the face).
  const seat = rope + 18, x0 = 150, x1 = 550;
  p.line([[350, 20], [x0 + 16, seat + 4]], "#a07a4c", 10);
  p.poly(rrect(x0, seat, x1, seat + 36, 10), "#b5653f", 9);
  const g = p.g;
  g.save();
  g.translate(350 - 300 * k, rope + 18 - (SWING_HIP + 0.12 * HH) * k);
  g.scale(k, k);
  bodySide(new Pen(g), o, { expr, mode: "swing", pose: kick, light, seed: 5, blink });
  g.restore();
  p.line([[350, 20], [x1 - 16, seat + 4]], "#a07a4c", 10);
};

// ---------------- effects ----------------
export const fxNote = (p     , kind        , col = "#1f2a44") => {
  p.ell(70, 200, 46, 34, col, 8, 0, 360, -20);
  p.stroke([[110, 190], [110, 40]], 14);
  if (kind === 0) p.poly([[110, 40], [170, 70], [170, 110], [110, 82]], col, 8);
  else {
    p.ell(150, 170, 40, 30, col, 8, 0, 360, -20);
    p.stroke([[186, 160], [186, 20]], 14);
    p.poly([[110, 40], [186, 20], [186, 50], [110, 70]], col, 8);
  }
};

/** spark / impact star on a 500 x 500 canvas; t in 0..1 */
export const fxBurst = (p     , t        , col = "#fff3b0", rays = 10, r0 = 40, r1 = 230) => {
  const c = 250, e = 1 - (1 - t) ** 3;
  for (let i = 0; i < rays; i++) {
    const a = rad((i * 360) / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
    p.poly([[c + r0 * 0.5 * Math.cos(a + 0.18), c + r0 * 0.5 * Math.sin(a + 0.18)], [c + ra * Math.cos(a), c + ra * Math.sin(a)],
      [c + r0 * 0.5 * Math.cos(a - 0.18), c + r0 * 0.5 * Math.sin(a - 0.18)]], col, Math.max(3, 8 * (1 - t)));
  }
  if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};

/** water splash crown on an 800 x 800 canvas; t in 0..1 */
export const fxSplash = (p     , t        ) => {
  const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
  const blue = "#bfe8ff", deep = "#6cc0f0";
  if (rise > 0.02) {
    const pts       = [];
    for (let i = 0; i < 19; i++) {
      const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
      pts.push([c - 330 + (660 * i) / 18, size - 120 - h]);
    }
    p.poly([...pts, [c + 330, size - 90], [c - 330, size - 90]], blue, 10);
    p.ell(c, size - 100, 360, 46, deep, 10);
  }
  for (let i = 0; i < 8; i++) {
    const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
    if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
  }
};

/** dust puff on a 300 x 300 canvas; t in 0..1 */
export const fxPuff = (p     , t        ) => {
  for (let i = 0; i < 5; i++) {
    const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
    p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${(1 - t).toFixed(3)})`, 0);
  }
};

/** circling stars on a 420 x 210 canvas */
export const fxStars = (p     , t        ) => {
  for (let i = 0; i < 4; i++) {
    const a = t * Math.PI * 2 + (i * Math.PI) / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts       = [];
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90); pts.push([x + r * Math.cos(b), y + r * Math.sin(b)]); }
    p.poly(pts, "#ffd84a", 6);
  }
};

/** three jittering strain ticks on a 300 x 300 canvas */
export const fxCreak = (p     , t        ) => {
  const j = 6 * Math.sin(t * 40);
  for (const a of [-30, 0, 30]) {
    const b = rad(a - 90);
    p.stroke([[150 + 70 * Math.cos(b) + j, 230 + 70 * Math.sin(b)], [150 + 100 * Math.cos(b) + 10 + j, 230 + 100 * Math.sin(b)],
      [150 + 130 * Math.cos(b) + j, 230 + 130 * Math.sin(b)]], 10);
  }
};

/** flat water ring (drawn top-down) on a 600 x 600 canvas; t in 0..1 */
export const fxRing = (p     , t        ) => {
  // thin light water rings (white crest, pale blue trailing rings), thinning as they spread
  const g = p.g;
  for (let k = 0; k < 3; k++) {
    const u = t - k * 0.22;
    if (u <= 0 || u >= 1) continue;
    g.beginPath(); g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
    g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa"; g.lineWidth = 9 * (1 - u) + 3; g.stroke();
  }
};

/** text-free sign on a 700 x 520 canvas: "no marching in step on the bridge". A bridge (deck + arch + piers), four
 *  identical pairs of marching legs in the same stride (in step), a bold red X over all of it. */
export const fxSign = (p     ) => {
  const g = p.g, RED = "#d42f2f";
  p.poly(rrect(14, 14, 686, 506, 40), "#f6ecd2", 0);
  p.poly(rrect(14, 14, 686, 506, 40), null, 14);
  // bridge: deck, stone arch underneath, two piers
  p.poly(rrect(70, 352, 630, 384, 8), "#8a5a3a", 9);
  g.beginPath(); g.moveTo(112, 470); g.quadraticCurveTo(350, 300, 588, 470);
  g.strokeStyle = INK; g.lineWidth = 16; g.lineCap = "round"; g.stroke();
  for (const x of [88, 612]) p.poly(rrect(x - 16, 384, x + 16, 470, 4), "#8a5a3a", 9);
  // four identical soldiers' legs mid-stride: same leg forward on every one = in step
  for (const x of [150, 278, 406, 534]) {
    p.poly(rrect(x - 30, 150, x + 30, 214, 14), "#357650", 9);                  // coat hem
    p.stroke([[x - 8, 210], [x + 34, 262], [x + 46, 338]], 15, INK);           // front leg
    p.stroke([[x + 6, 210], [x - 12, 274], [x - 36, 336]], 15, INK);           // back leg
    p.poly(rrect(x + 30, 330, x + 74, 350, 9), INK, 0);                          // boots point forward
    p.poly(rrect(x - 52, 328, x - 8, 348, 9), INK, 0);
  }
  // big red X
  for (const [a, b] of [[[96, 70], [604, 452]], [[604, 70], [96, 452]]]                                          ) {
    p.stroke([a, b], 58, "#ffffff");
    p.stroke([a, b], 42, RED);
  }
};

/** soft cartoon cloud on a 600 x 300 canvas */
export const fxCloud = (p     , seed        ) => {
  const blobs                             = [[150, 190, 80], [250, 150, 105], [360, 160, 95], [450, 195, 70], [300, 210, 90]];
  for (const [x, y, r] of blobs) p.ell(x + ((seed * 37) % 20) - 10, y, r, r * 0.8, "#ffffff", 0);
  p.ell(300, 235, 230, 40, "#ffffff", 0);
};

/** cast shadow on a 128 x 256 canvas: dark soft contact pool at the feet (y 205) and a softer tail that runs up the
 *  canvas = away from the sun, fading with distance; multiply colour (sRGB-encoded linear ratio), white = no change */
export const fxShadow = (p     , col        ) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 256);
  g.save(); g.filter = "blur(9px)";
  const lg = g.createLinearGradient(0, 205, 0, 22);
  lg.addColorStop(0, mix(col, WHITE, 0.08)); lg.addColorStop(0.55, mix(col, WHITE, 0.3)); lg.addColorStop(1, mix(col, WHITE, 0.85));
  g.fillStyle = lg;
  g.beginPath(); g.moveTo(40, 205); g.bezierCurveTo(36, 120, 46, 50, 64, 30); g.bezierCurveTo(82, 50, 92, 120, 88, 205); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2); g.fill();
  g.restore();
};

/** tight contact shadow right under the feet on a 128 x 128 canvas: dark core, short fall-off (multiply colour) */
export const fxContact = (p     , col        ) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.32, 0.02], [0.5, 0.22], [0.66, 0.58], [0.82, 0.88], [1, 1]]         ) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

/** floating wooden plank, side-on, on a 320 x 110 canvas */
export const fxPlank = (p     ) => {
  p.poly(rrect(14, 30, 306, 78, 10), "#a8744a", 9);
  p.line([[40, 46], [150, 44], [270, 50]], "#7d5234", 4);
  p.line([[60, 62], [200, 64], [284, 60]], "#7d5234", 4);
  p.dot(36, 54, 5, INK); p.dot(284, 54, 5, INK);
};

/** floating marching drum (no text) on a 260 x 240 canvas: white shell, red hoops, ink zig-zag cord */
export const fxDrum = (p     ) => {
  p.poly(rrect(40, 70, 220, 190, 16), "#f1ece0", 9);
  p.poly(rrect(32, 58, 228, 86, 12), "#c9373a", 8);
  p.poly(rrect(32, 176, 228, 204, 12), "#c9373a", 8);
  p.line([[52, 88], [82, 172], [112, 88], [142, 172], [172, 88], [202, 172]], INK, 6);
  p.ell(130, 58, 98, 18, "#f7f3ea", 8);
};

/** soft ground contact blob on a 128 x 128 canvas, multiply colour (sRGB-encoded linear ratio) in the centre */
export const fxBlob = (p     , col        ) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  // soft contact shadow: flat core, then a long smooth (roughly gaussian) fall-off to white = no change
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.5, 0.04], [0.64, 0.18], [0.76, 0.42], [0.87, 0.72], [0.95, 0.92], [1, 1]]         ) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};
FACE.snore = { eye: ["dash", "dash"], brow: [0, -1], mouth: "o" };
FACE.stubborn = { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.squint = { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };

// ---------------- Roman-era cast (our own designs), built on the Pen / blob / face helpers above ----------------
const STEEL = "#aeb6bf", BRASS = "#d9a845", LEATHER = "#7a4a2a";
export const OUTFITS = {
  legion: { tunic: "#b8322f", cape: "#8f2228", skin: SKIN, helmet: true, armor: true, spear: true, shield: true },
  old: { tunic: "#9c4a3c", cape: "#6e3330", skin: "#f3d6bb", helmet: "old", armor: true, spear: true, shield: false, beard: "#f4f1ea", brows: "#f4f1ea" },
  toga: { tunic: "#f1ead8", skin: "#f5c9a0", toga: "#6b3c8f", hair: "#3b2a20", stout: true },
  civA: { tunic: "#4f7fb8", skin: "#f5c9a0", hair: "#5a3b2a" },
  civB: { tunic: "#d9a441", skin: SKIN, hair: "#2b211c", dress: "#c25a7a" },
  civC: { tunic: "#5d8a3a", skin: "#c99067", hair: "#1e1714", stout: true },
  workA: { tunic: "#8a5d3b", skin: "#f5c9a0", cap: "#c2733a", apron: "#d8c9a6" },
  workB: { tunic: "#3f6a6f", skin: "#ecd0b6", cap: "#5b4a8a", moustache: "#4a3020" },
};

/** galea: iron bowl, brass brow band, cheek guards, transverse red crest */
const galea = (p, H, cx, hc, light, thick, ow, old, u) => {
  const crest = old ? "#8d4b3f" : "#d2372f", bowl = old ? "#8f8a7e" : STEEL;
  // crest (behind the bowl top)
  const cy0 = hc - H.b * 0.98;
  const cr = ellPts(cx, cy0, 0.66 * 2 * H.a, 0.42 * 2 * H.b, 180, 360, 0, 40);
  cr.push([cx + 0.66 * 2 * H.a * 0.98, cy0 + 4 * u], [cx - 0.66 * 2 * H.a * 0.98, cy0 + 4 * u]);
  const crP = [...ellPts(cx, cy0 + 2 * u, 0.62 * 2 * H.a, 0.36 * 2 * H.b, 180, 360, 0, 40)];
  p.shadedFill(crP, crest, mul(crest, [0.7, 0.62, 0.7]), light, 0.62 * 2 * H.a, 0.3);
  p.clip(crP, () => { for (let i = -9; i <= 9; i++) p.stroke([[cx + i * 7.4 * u, cy0], [cx + i * 9.4 * u, cy0 - 0.62 * H.b * Math.cos(i / 11)]], 1.4 * u, mul(crest, [0.62, 0.55, 0.62])); });
  if (old) p.clip(crP, () => { for (let i = 0; i < 6; i++) p.ell(cx + (i - 3) * 22 * u, cy0 - 18 * u - (i % 2) * 10 * u, 9 * u, 5 * u, "#6f6a5e", 0); });
  p.inkRing(crP, ow * 0.85, thick);
  p.poly(rrect(cx - 10 * u, cy0 - 6 * u, cx + 10 * u, cy0 + 6 * u, 3 * u), BRASS, 2 * u);
  // bowl: upper head cap
  const bandY = hc - H.b * 0.42;
  const bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  p.shadedFill(bp, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => {
    p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 4 * u, "#ffffff55");
    if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (3 + (i % 3) * 2) * u, (2 + (i % 2)) * u, "#8a4b22", 0);
  });
  p.inkRing(bp, ow * 0.9, thick);
  p.band([[cx - H.a * 1.04, bandY], [cx + H.a * 1.04, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
  for (const s of [-1, 1]) p.dot(cx + s * 0.55 * H.a, bandY, 2.2 * u, "#fff3c4");
};
const cheeks = (p, H, cx, hc, light, ow, old, u) => {
  const bowl = old ? "#8f8a7e" : STEEL;
  for (const s of [-1, 1]) {
    const x0 = cx + s * 0.78 * H.a, x1 = cx + s * 1.07 * H.a, y0 = hc - H.b * 0.42, y1 = hc + H.b * 0.48;
    const pts = [[x0, y0], [x1, y0], [x1 - s * 0.04 * H.a, y1 - 0.1 * H.b], [x0 + s * 0.06 * H.a, y1], [x0 - s * 0.05 * H.a, (y0 + y1) / 2]];
    p.shadedFill(pts, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, 0.2 * H.a, 0.3);
    p.poly(pts, null, ow * 0.8);
    p.dot((x0 + x1) / 2, (y0 + y1) / 2 - 0.05 * H.b, 2.2 * u, BRASS);
  }
};
const cobweb = (p, cx, cy, r, u) => {
  const g = p.g; g.save(); g.globalAlpha = 0.8;
  for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); p.stroke([[cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]], 1.1 * u, "#f2f2f2"); }
  for (let k = 1; k <= 4; k++) { const rr = r * k / 4.3, pts = []; for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } p.stroke(pts, 1 * u, "#f2f2f2"); }
  g.restore();
};

/** front-facing Roman-era character. opts: expr, blink, look, facing, seed, L/R arm poses, tilt, headTilt, bob, nohelmet, light */
export const romanFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? OUTFITS[key] : key;
  const { expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3, L = "hang", R = O.spear ? "spear" : "hang", tilt = 0, headTilt = 0,
    bob = 0, nohelmet = false, light = rad(-120), web = false, step = 0 } = opts;
  const lid = lidOf(blink), skin = O.skin ?? SKIN;
  const H = headBlob(seed, 118, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.stout ? 1.12 : 1.08, legsL = 1.38, sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const legCol = mix(O.tunic, INK, 0.62), armCol = mix(O.tunic, INK, 0.5);
  const helmet = !!O.helmet && !nohelmet, old = O.helmet === "old";
  p.rot = null;
  // ---- cape behind everything ----
  if (O.cape) {
    const cp = [[cx - 0.48 * W, chin + 0.08 * HH], [cx + 0.48 * W, chin + 0.08 * HH], [cx + 0.62 * W, sole - 0.55 * HH], [cx + 0.2 * W, sole - 0.45 * HH], [cx - 0.2 * W, sole - 0.5 * HH], [cx - 0.62 * W, sole - 0.55 * HH]];
    p.gradFill(cp, O.cape, mul(O.cape, [0.6, 0.6, 0.7]), light); p.inkRing(cp, ow * 0.8, thick);
  }
  // ---- legs ----
  const dress = !!O.dress;
  for (const side of [-1, 1]) {
    const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 30 * (step ? 1 : 0);
    const hx = cx + side * 16 * u, fx = cx + side * 22 * u, fy = sole - 4 * u - up;
    p.stroke(curve([hx, hipY], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2], [fx, fy]), 5.8 * u, legCol);
    const sandal = O.helmet ? LEATHER : "#5a3b2a";
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u + 3, INK);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u, sandal);
    if (O.helmet) for (let k = 1; k <= 3; k++) p.stroke([[fx - 4 * u, fy - k * 0.07 * HH], [fx + 4 * u, fy - k * 0.07 * HH - 2 * u]], 2 * u, LEATHER);
  }
  // ---- upper body ----
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = { a: (0.4 * W) / 1.06 * (O.stout ? 1.12 : 1), b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.17 : 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const S = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.1 + k * u);
    switch (pose) {
      case "spear": return { pts: [s, [X(6), s[1] + 0.42 * HH], [X(10), s[1] + 0.2 * HH]], front: false };
      case "point": return { pts: [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.1 * HH]], front: false, finger: true };
      case "up": return { pts: [s, [X(14), s[1] - 0.3 * HH], [X(22), s[1] - 0.75 * HH]], front: false };
      case "wave": return { pts: [s, [X(16), s[1] - 0.2 * HH], [X(30 + 10 * Math.sin(opts.wv || 0)), s[1] - 0.62 * HH]], front: false };
      case "hip": return { pts: [s, [X(22), s[1] + 0.3 * HH], [tcx + side * T.a * 0.95, torsoBot - 0.3 * HH]], front: false };
      case "belly": return { pts: [s, [X(8), s[1] + 0.45 * HH], [tcx + side * 0.25 * T.a, torsoBot - 0.35 * HH]], front: true };
      case "temple": return { pts: [s, [X(26), s[1] + 0.05 * HH], [cx + side * (H.a + 16 * u), hc - 0.1 * HH]], front: false, swirl: true };
      case "lift": return { pts: [s, [X(20), s[1] - 0.25 * HH], [X(4), s[1] - 0.82 * HH]], front: false };
      case "shield": return { pts: [s, [X(4), s[1] + 0.4 * HH], [tcx + side * 0.6 * T.a, torsoBot - 0.1 * HH]], front: true };
      case "cross": return { pts: [s, [X(2), s[1] + 0.38 * HH], [tcx - side * 0.45 * T.a, s[1] + 0.32 * HH]], front: true };
      case "reach": { const lf = (opts.lift || 0) * 0.62 * HH; return { pts: [s, [X(42), s[1] - 0.12 * HH - lf * 0.6], [X(82), s[1] - 0.5 * HH - lf]], front: false }; }
      case "cheek": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]], front: false };
      case "thumb": return { pts: [s, [X(20), s[1] + 0.12 * HH], [X(44), s[1] - 0.12 * HH]], front: false, thumb: true };
      default: return { pts: [s, [X(4), s[1] + 0.48 * HH], [X(3), chin + 1.04 * HH]], front: false };
    }
  };
  const arms = [arm(-1, L), arm(1, R)];
  const drawArm = (a) => {
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol);
    const [hx, hy] = a.pts[2];
    p.dot(hx, hy, 5.5 * u);
    if (a.finger) { const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy); p.stroke([[hx, hy], [hx + dx / l * 14 * u, hy + dy / l * 14 * u]], 2.6 * u); }
    if (a.thumb) p.stroke([[hx, hy], [hx + Math.sign(hx - cx) * 6 * u, hy - 12 * u]], 2.6 * u);
  };
  // spear behind
  if (O.spear && R === "spear") {
    const [hx, hy] = arms[1].pts[2], s0 = [hx + 2 * u, sole - 2 * u], s1 = [hx - 3 * u, 70];
    p.band([s0, s1], old ? "#6d5236" : "#8a5a34", 4.2 * u, 1.4 * u, "round");
    const tip = [[s1[0] - 7 * u, s1[1] + 6 * u], [s1[0], s1[1] - 34 * u], [s1[0] + 7 * u, s1[1] + 6 * u], [s1[0], s1[1] + 14 * u]];
    p.poly(tip, old ? "#8b7c6a" : "#c9cfd6", 2 * u);
    if (web) cobweb(p, s1[0] - 2 * u, s1[1] + 60 * u, 70 * u, u);
  }
  for (const a of arms) if (!a.front) drawArm(a);
  // torso
  if (dress) {
    const D = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(cx, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, O.dress, mul(O.dress, SH_CLOTH), light); p.inkRing(dp, ow, thick);
  }
  // skirt / pteruges below the torso
  if (!dress) {
    const sk = [[tcx - 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 1.0 * T.a, torsoBot + 0.3 * HH], [tcx - 1.0 * T.a, torsoBot + 0.3 * HH]];
    p.gradFill(sk, O.tunic, mul(O.tunic, SH_CLOTH), light); p.poly(sk, null, ow * 0.8);
    if (O.armor) for (let i = -3; i <= 3; i++) { const x = tcx + i * 0.27 * T.a, st = [[x - 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot + 0.22 * HH], [x - 9 * u, torsoBot + 0.22 * HH]]; p.poly(st, old ? "#5e4632" : LEATHER, 1.6 * u); }
  }
  p.gradFill(tp, O.tunic, mul(O.tunic, SH_CLOTH), light);
  p.clip(tp, () => {
    if (O.armor) {
      const top = chin - 0.1 * HH, bot = torsoBot - 0.25 * HH, n = 5;
      for (let i = 0; i < n; i++) {
        const y0 = top + (bot - top) * i / n, y1 = top + (bot - top) * (i + 1) / n;
        const c = old ? (i % 2 ? "#8d8679" : "#9a9384") : (i % 2 ? "#a7b0ba" : "#bcc4cc");
        p.poly([[tcx - 1.5 * T.a, y0], [tcx + 1.5 * T.a, y0 + 3 * u], [tcx + 1.5 * T.a, y1 + 3 * u], [tcx - 1.5 * T.a, y1]], c, 1.8 * u);
      }
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.2 * HH], [tcx + 1.4 * T.a, torsoBot - 0.2 * HH]], LEATHER, 0.08 * HH, 1.5 * u);
      for (let i = -2; i <= 2; i++) p.dot(tcx + i * 0.3 * T.a, torsoBot - 0.2 * HH, 2.4 * u, BRASS);
      if (old) for (let i = 0; i < 5; i++) p.ell(tcx + Math.sin(i * 1.7) * 0.7 * T.a, top + (bot - top) * ((i * 0.31) % 1), 6 * u, 3 * u, "#8a4b22", 0);
    } else {
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.24 * HH], [tcx + 1.4 * T.a, torsoBot - 0.24 * HH]], O.apron ? "#5a3b2a" : "#e2c27a", 0.05 * HH, 1.2 * u);
      if (O.toga) p.band([[tcx - 1.0 * T.a, chin - 0.1 * HH], [tcx + 1.1 * T.a, torsoBot - 0.1 * HH]], O.toga, 0.16 * HH, 1.6 * u);
      if (O.apron) p.poly([[tcx - 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.6 * T.a, torsoBot + 0.2 * HH], [tcx - 0.6 * T.a, torsoBot + 0.2 * HH]], O.apron, 1.6 * u);
      p.stroke([[tcx - 0.2 * T.a, chin + 0.02 * HH], [tcx, chin + 0.16 * HH], [tcx + 0.2 * T.a, chin + 0.02 * HH]], 2 * u);
    }
  });
  p.inkRing(tp, ow, thick);
  if (O.armor) for (const s of [-1, 1]) { // shoulder plates
    const sp = ellPts(tcx + s * 0.72 * T.a, chin + 0.1 * HH, 0.42 * T.a, 0.13 * HH, 180, 360, s * 8, 20);
    p.poly(sp, old ? "#9a9384" : "#c5ccd3", 1.8 * u);
  }
  if (O.moss) {/* reserved */}
  for (const a of arms) if (a.front) drawArm(a);
  // shield in front, held by the left hand
  if (O.shield && L === "shield") {
    const sx = tcx - 0.55 * T.a, sy = torsoBot + 0.05 * HH, sw = 0.36 * W, sh = 0.78 * HH;
    const sp = rrect(sx - sw, sy - sh, sx + sw, sy + sh, 8 * u);
    p.gradFill(sp, "#c0302c", "#7d1d22", light);
    p.clip(sp, () => {
      p.band([[sx - sw, sy], [sx + sw, sy]], BRASS, 6 * u, 1.2 * u);
      p.band([[sx, sy - sh], [sx, sy + sh]], BRASS, 6 * u, 1.2 * u);
      for (const s of [-1, 1]) { p.stroke([[sx + s * 12 * u, sy - 14 * u], [sx + s * 34 * u, sy - 46 * u], [sx + s * 22 * u, sy - 44 * u], [sx + s * 46 * u, sy - 74 * u]], 3.5 * u, BRASS); p.stroke([[sx + s * 12 * u, sy + 14 * u], [sx + s * 34 * u, sy + 46 * u], [sx + s * 22 * u, sy + 44 * u], [sx + s * 46 * u, sy + 74 * u]], 3.5 * u, BRASS); }
      p.stroke(ellPts(sx - sw * 0.5, sy - sh * 0.7, sw * 0.3, sh * 0.1, 200, 320, 0, 10), 3 * u, "#ffffff44");
    });
    p.ell(sx, sy, 13 * u, 13 * u, "#e6c068", 2.2 * u);
    p.inkRing(sp, ow, thick);
  }
  // ---- head ----
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  const Ah = tilt + headTilt;
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  if (helmet) galea(p, H, cx, hc, light, thick, ow, old, u);
  const hp = blobPts(cx, hc, H);
  if (O.hair && !helmet) { const hb = blobPts(cx, hc - 0.03 * HH, { ...H, a: H.a * 1.04, b: H.b * 1.05 }); p.poly(hb, O.hair, 0); }
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (helmet) {
    const bandY = hc - H.b * 0.42, bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
    p.shadedFill(bp, old ? "#8f8a7e" : STEEL, mul(old ? "#8f8a7e" : STEEL, [0.62, 0.64, 0.72]), light, H.a, 0.4);
    p.clip(bp, () => { p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 5 * u, "#ffffff66");
      if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
    p.poly(bp, null, ow * 0.9);
    p.band([[cx - H.a * 1.05, bandY], [cx + H.a * 1.05, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
    p.poly(rrect(cx - 4 * u, bandY - 0.55 * H.b, cx + 4 * u, bandY - 3 * u, 2 * u), old ? "#a88a4a" : BRASS, 1.5 * u);
    cheeks(p, H, cx, hc, light, ow, old, u);
  } else if (O.cap) hatOn(p, { hat: "cap", cap: O.cap, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.hair) hatOn(p, { hat: "hair", hair: O.hair, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.helmet && nohelmet) { // bald old head with white side tufts
    for (const s of [-1, 1]) p.ell(cx + s * 0.9 * H.a, hc - 0.1 * H.b, 0.22 * H.a, 0.3 * H.b, "#f4f1ea", 3 * u);
  }
  if (O.beard) {
    const bd = blobPts(cx + 6 * u * facing, hc + 0.85 * H.b, { a: 0.62 * H.a, b: 0.75 * H.b, nTop: 2.4, nBot: 1.6, egg: -0.35, asym: 0, rot: 0, noise: 0.02, seed: seed + 4 });
    p.shadedFill(bd, O.beard, mul(O.beard, [0.86, 0.86, 0.92]), light, 0.6 * H.a, 0.3);
    p.clip(bd, () => { for (let i = -3; i <= 3; i++) p.stroke([[cx + i * 9 * u, hc + 0.45 * H.b], [cx + i * 7 * u, hc + 1.35 * H.b]], 1.2 * u, "#c9c4bb"); });
    p.inkRing(bd, ow * 0.8, thick);
  }
  faceFront(p, cx, hc, W, expr, facing, look, lid, helmet, skin, O.beard ? O.beard : O.moustache, !!O.stout);
  if (O.brows) for (const s of [-1, 1]) p.ell(cx + 7 * u * facing + s * 14 * u, hc - 20 * u, 11 * u, 5 * u, O.brows, 2 * u);
  if (O.beard) { // re-draw the mouth over the beard for open mouths
    if (expr === "shock" || expr === "snore") p.ell(cx + 8 * u * facing, hc + 22 * u, 6 * u, 7 * u, "#5a1e28", 2 * u);
  }
  p.rot = null;
  if (arms.some((a) => a.swirl)) { // cuckoo swirl next to the temple
    const a = arms.find((x) => x.swirl), [hx, hy] = a.pts[2], ph = opts.swirl || 0, pts = [];
    for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 4 + ph, r = (4 + i * 0.7) * u; pts.push([hx + Math.cos(t) * r, hy - 40 * u + Math.sin(t) * r]); }
    p.stroke(pts, 3 * u, "#ffffff"); p.stroke(pts, 1.4 * u, INK);
  }
};

/** loose helmet prop card (lifted off the old soldier) */
export const helmetCard = (p) => {
  const H = headBlob(3, 118, 0), u = 2 * H.a / 100, hc = 560, light = rad(-120), thick = thickAngle(light), ow = 5 * u;
  galea(p, H, 300, hc, light, thick, ow, true, u);
  const bandY = hc - H.b * 0.42, bp = ellPts(300, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  // dark inside visible from below
  p.ell(300, bandY, H.a * 1.05, 0.12 * H.b, "#2a221e", 0);
  p.shadedFill(bp, "#8f8a7e", mul("#8f8a7e", [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => { for (let i = 0; i < 9; i++) p.ell(300 + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
  p.poly(bp, null, ow * 0.9);
  p.band([[300 - H.a * 1.05, bandY], [300 + H.a * 1.05, bandY]], "#a88a4a", 7 * u, 1.8 * u, "round");
  cheeks(p, H, 300, hc, light, ow, true, u);
};

/** ZZZ for the sleeping guard */
export const fxZ = (p, t) => {
  const g = p.g; g.save(); g.font = "900 120px Arial Black, Arial"; g.lineJoin = "round";
  for (let i = 0; i < 3; i++) {
    const k = (t + i / 3) % 1, x = 220 + i * 70 + Math.sin(k * 6) * 20, y = 700 - k * 500, s = 0.5 + k * 0.7;
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = Math.min(1, (1 - k) * 2.5);
    g.lineWidth = 16; g.strokeStyle = INK; g.strokeText("Z", 0, 0); g.fillStyle = "#ffffff"; g.fillText("Z", 0, 0); g.restore();
  }
  g.restore();
};
/** falling leaf */
export const fxLeaf = (p, col) => { p.poly([[300, 380], [420, 470], [300, 620], [180, 470]], col, 14); p.stroke([[300, 400], [300, 600]], 8); };
/** dust cloud puff (k 0..1 growth) */
export const fxDust = (p, k, col = "#e8dcc4") => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = 90 + 150 * k; p.ell(300 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.6, 120 + 60 * k, 100 + 50 * k, col, 12); }
  p.ell(300, 520, 170 + 110 * k, 140 + 80 * k, col, 0);
  g.restore();
};
export const fxDrip = (p) => p.ell(300, 500, 40, 64, "#9fd4ff", 10);
export const fxWood = (p, seed) => { p.poly([[200, 420], [400, 400], [420, 560], [230, 600]], "#5b3d22", 14); p.stroke([[240, 450], [380, 440]], 6, "#3a2614"); p.ell(330, 520, 26, 18, "#4d7a32", 0); };

export const headCenter = (seed = 3) => { const H = headBlob(seed, 118, 0), HH = 2 * H.b; return 975 - 1.38 * HH - 1.08 * HH - H.b; };
// ================= Nepal cast (from "यलम्बरको शिर"): Kirat king + warriors, two armies, Krishna (back view), townsfolk with dhaka topi, Akash Bhairav mask, Sudarshan chakra, props + fx. Needs tools/patch_toon.py hooks. =================
// ================= cast for "यलम्बरको शिर" (appended to toonbase.js, same module scope) =================
const lerpP = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

export const headCenterO = (o, seed = 1, facing = 0) => {
  const Bd = BUILD[o.build ?? "adult"], H = headBlob(seed, Bd.a, facing), HH = 2 * H.b;
  const torsoBot = 975 - Bd.legs * HH, chin = torsoBot - Bd.torso * HH;
  return { hc: chin - H.b, H, HH, chin, torsoBot, u: (2 * H.a) / 100, crown: chin - 2 * H.b };
};

// ---------- arm poses (canvas design units, side -1 = screen left) ----------
const POSES = {
  hang: (c) => [c.hang(-1, 0), c.hang(1, 0)].map((pts) => ({ pts, front: false })),
  hip: (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.25 * c.T.a + 16 * c.u), S[1] + 0.3 * c.HH], [c.tcx + s * 0.88 * c.T.a, c.torsoBot - 0.28 * c.HH]], front: false }; }),
  up: (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.12 * c.T.a + 12 * c.u), S[1] - 0.38 * c.HH], [c.tcx + s * 0.62 * c.T.a, c.crown - 0.12 * c.HH]], front: false }; }),
  cheer: (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.2 * c.T.a + 18 * c.u), S[1] - 0.32 * c.HH], [c.tcx + s * (1.3 * c.T.a + 34 * c.u), S[1] - 0.78 * c.HH]], front: false }; }),
  point: (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.1 * c.T.a + 34 * c.u, S[1] - 0.04 * c.HH], [c.tcx + 1.1 * c.T.a + 78 * c.u, S[1] - 0.14 * c.HH]], front: false }]; },
  pointL: (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.1 * c.T.a - 34 * c.u, S[1] - 0.04 * c.HH], [c.tcx - 1.1 * c.T.a - 78 * c.u, S[1] - 0.14 * c.HH]], front: false }, { pts: c.hang(1, 0), front: false }]; },
  thumb: (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.18 * c.T.a + 12 * c.u, S[1] + 0.36 * c.HH], [c.tcx + 0.12 * c.T.a, c.chin + 0.22 * c.HH]], front: true }]; },
  shrug: (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.2 * c.T.a + 8 * c.u), S[1] + 0.36 * c.HH], [c.tcx + s * (1.3 * c.T.a + 30 * c.u), S[1] + 0.06 * c.HH]], front: false }; }),
  flail: (c) => [-1, 1].map((s) => { const S = c.sh(s), w = Math.sin(c.t * 2 + s) * 14 * c.u; return { pts: [S, [c.tcx + s * (1.25 * c.T.a + 22 * c.u), S[1] - 0.25 * c.HH + w], [c.tcx + s * (1.35 * c.T.a + 40 * c.u), S[1] - 0.7 * c.HH - w]], front: false }; }),
  namaste: (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.05 * c.T.a + 6 * c.u), S[1] + 0.42 * c.HH], [c.tcx + s * 5 * c.u, c.chin + 0.3 * c.HH]], front: true }; }),
  spear: (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.15 * c.T.a + 8 * c.u, S[1] + 0.32 * c.HH], [c.tcx + 1.1 * c.T.a + 22 * c.u, c.chin + 0.38 * c.HH]], front: true }]; },
  raise: (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.15 * c.T.a + 14 * c.u, S[1] - 0.18 * c.HH], [c.tcx + 1.05 * c.T.a + 22 * c.u, S[1] - 0.6 * c.HH]], front: false }]; },
};

/** armFn blending pose a -> b by k (0..1) */
const armBlend = (a, b, k, t = 0) => (ctx) => {
  const c = { ...ctx, t };
  c.sh = (side) => [ctx.tcx + side * 0.85 * ctx.T.a, ctx.chin + 0.12 * ctx.HH];
  const A = POSES[a](c), B = POSES[b](c);
  A.forEach((x, i) => ctx.arms.push({ pts: x.pts.map((q, j) => lerpP(q, B[i].pts[j], k)), front: k > 0.5 ? B[i].front : x.front }));
};

// ---------- outfits ----------
export const YAL = { jacket: "#b8322e", pants: "#3e2c26", boots: "#5a3b2a", skin: "#f0c49c", moustache: "#241612", hat: "hair", hair: "#241a17", sash: "#e8b440", build: "stout" };
const KIRAT_SKIN = ["#f0c49c", "#e8b98e", "#f5d0aa", "#dcae84"];
export const kiratWarrior = (v) => ({ jacket: ["#efe7d6", "#e9dfc9", "#f2ecdf"][v % 3], pants: "#3a302c", boots: "#5a3b2a", skin: KIRAT_SKIN[v % 4], hat: "hair", hair: "#221a17", sash: "#c8332f", moustache: v % 3 === 1 ? "#2a1d18" : undefined });
const ARMY_SKIN = ["#f0c49c", "#d9a57a", "#c99067", "#e8b98e", "#b97f55"];
export const redSoldier = (v) => ({ jacket: ["#b04a2c", "#a6402a", "#b85634"][v % 3], pants: "#4a3226", boots: "#3b2a22", skin: ARMY_SKIN[v % 5], belt: "#e3c27a", moustache: v % 4 === 1 ? "#2a1d18" : undefined, side: "red" });
export const blueSoldier = (v) => ({ jacket: ["#2f5f9e", "#2b5590", "#3a6aaa"][v % 3], pants: "#2c3446", boots: "#262a33", skin: ARMY_SKIN[(v + 2) % 5], belt: "#e3c27a", moustache: v % 4 === 2 ? "#2a1d18" : undefined, side: "blue" });
const DAURA = ["#efe7d6", "#e6dcc6", "#f3eee3", "#d9cfb8"];
export const townsfolk2 = (v) => {
  const man = v % 2 === 0;
  const o = { jacket: man ? DAURA[v % 4] : ["#c0303a", "#e07b2a", "#8a2f6a", "#2f7a5a", "#d4a12a"][v % 5], pants: man ? "#e9e2d2" : "#3b2f2a", boots: "#4a3426", skin: KIRAT_SKIN[(v * 3) % 4], hat: "hair", hair: "#1f1816", man };
  if (!man) o.dress = o.jacket;
  if (man && v % 6 === 2) o.moustache = "#2a1d18";
  if (v % 7 === 3) o.build = "kid";
  return o;
};

// ---------- head extras ----------
const topi = (p, c, col1 = "#7a2f52") => {
  const { cx, crown, HH, u } = c, yb = crown + 0.2 * HH, ht = 0.3 * HH;
  const pts = [[cx - 46 * u, yb], [cx + 46 * u, yb + 2 * u], [cx + 40 * u, yb - ht * 0.75], [cx - 36 * u, yb - ht]];
  p.poly(pts, col1, 0);
  p.clip(pts, () => {
    const cols = ["#e2b33c", "#2f7a5a", "#d4483c", "#f2ecdf", "#2f5f9e"];
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++)
      p.ell(cx - 46 * u + i * 12 * u + (j % 2) * 6 * u, yb - 4 * u - j * 9 * u, 3.2 * u, 3.2 * u, cols[(i + j * 2) % 5], 0);
  });
  p.poly(pts, null, 4 * u);
};
const helmet = (p, c, crest) => {
  const { cx, crown, HH, u } = c, yb = crown + 0.36 * HH;
  p.ell(cx, yb, 56 * u, 0.42 * HH, "#c99a45", 4.5 * u, 180, 360);
  p.band([[cx - 58 * u, yb], [cx + 58 * u, yb]], "#a87a32", 7 * u, 2 * u, "round");
  p.ell(cx, yb - 0.3 * HH, 7 * u, 7 * u, "#e8c45a", 2.5 * u);
  const pl = [[cx - 8 * u, yb - 0.4 * HH], [cx + 30 * u, yb - 0.62 * HH], [cx + 52 * u, yb - 0.5 * HH], [cx + 10 * u, yb - 0.36 * HH]];
  p.poly(pl, crest, 3.5 * u);
};
const kiratBand = (p, c, king) => {
  const { cx, crown, HH, u } = c, yb = crown + 0.3 * HH;
  if (king) {
    // tall feather plume behind the band (white + red)
    p.poly([[cx - 8 * u, yb - 4 * u], [cx - 26 * u, yb - 0.75 * HH], [cx - 4 * u, yb - 0.62 * HH], [cx + 6 * u, yb - 4 * u]], "#f6f1e6", 3.5 * u);
    p.poly([[cx + 4 * u, yb - 4 * u], [cx + 18 * u, yb - 0.66 * HH], [cx + 30 * u, yb - 0.5 * HH], [cx + 14 * u, yb - 4 * u]], "#d23a33", 3.5 * u);
  }
  p.band([[cx - 54 * u, yb + 3 * u], [cx, yb - 2 * u], [cx + 54 * u, yb + 3 * u]], king ? "#e8b440" : "#c8332f", (king ? 13 : 9) * u, 2 * u, "round");
  if (king) { p.ell(cx, yb - 1 * u, 9 * u, 10 * u, "#d23a33", 2.5 * u); p.ell(cx, yb - 1 * u, 3.5 * u, 4 * u, "#ffd9d9", 0); }
};
const hairBack = (p, c, col, bun) => {
  p.shadedFill(c.hp, col, shade(col, 0.75), c.light, c.H.a);
  p.inkRing(c.hp, c.ow, c.thick);
  if (bun) p.ell(c.cx, c.hc + 0.25 * c.HH, 22 * c.u, 18 * c.u, col, 3 * c.u);
};

// ---------- body extras ----------
const cape = (col) => (c) => {
  const { p, tcx, T, chin, HH, u, sole } = c;
  p.poly([[tcx - 0.8 * T.a, chin + 0.05 * HH], [tcx + 0.8 * T.a, chin + 0.05 * HH], [tcx + 1.45 * T.a, sole - 60 * u], [tcx - 1.45 * T.a, sole - 54 * u]], col, 5 * u);
};
const bowBack = (c) => {
  const { p, tcx, T, chin, HH, u } = c;
  const bx = tcx + 0.55 * T.a, by = chin + 0.6 * HH, r = 0.8 * HH;
  p.arc(bx, by, r, r, 125, 235, 6 * u, "#7a4b2a");
  p.stroke([[bx + r * Math.cos(rad(125)), by + r * Math.sin(rad(125))], [bx + r * Math.cos(rad(235)), by + r * Math.sin(rad(235))]], 1.6 * u, INK);
};
const spearBehind = (c) => {
  const { p, tcx, T, chin, HH, u, crown, sole } = c;
  const x = tcx + 1.1 * T.a + 22 * c.u;
  p.band([[x, sole - 6 * u], [x, crown - 0.55 * HH]], "#7a4b2a", 5 * u, 1.5 * u, "round");
  p.poly([[x - 9 * u, crown - 0.5 * HH], [x, crown - 0.85 * HH], [x + 9 * u, crown - 0.5 * HH]], "#c9ccd2", 2.5 * u);
};
const shieldFront = (col) => (c) => {
  const { p, tcx, T, chin, HH, u } = c;
  const x = tcx - 0.95 * T.a, y = chin + 0.5 * HH;
  p.ell(x, y, 40 * u, 44 * u, col, 4.5 * u); p.ell(x, y, 22 * u, 24 * u, "#e3c27a", 3 * u); p.ell(x, y, 7 * u, 7 * u, shade(col, 0.6), 2 * u);
};
const khukuri = (c) => {
  const { p, tcx, T, torsoBot, HH, u } = c;
  const x = tcx + 0.35 * T.a, y = torsoBot - 0.3 * HH;
  p.poly([[x, y], [x + 10 * u, y + 6 * u], [x + 26 * u, y + 36 * u], [x + 30 * u, y + 52 * u], [x + 20 * u, y + 44 * u], [x + 4 * u, y + 14 * u]], "#3b2a22", 2.5 * u);
  p.poly([[x - 4 * u, y - 10 * u], [x + 8 * u, y - 6 * u], [x + 6 * u, y + 6 * u], [x - 6 * u, y + 2 * u]], "#e3c27a", 2 * u);
};
const lampFront = (c) => {
  const { p, tcx, chin, HH, u } = c, y = chin + 0.36 * HH;
  p.ell(tcx, y, 18 * u, 8 * u, "#c98a3a", 2.5 * u, 0, 180);
  p.ell(tcx, y - 10 * u, 6 * u, 11 * u, "#ffd35a", 1.5 * u);
  p.ell(tcx, y - 12 * u, 3 * u, 6 * u, "#fff6c8", 0);
};

// ---------- the drawers (6:10 canvas, design 600 x 1000, soles at 975) ----------
/** Yalambar. st: { expr, arms:[a,b,k], mode, phase, look, blink, tilt, headTilt, back } */
export const drawYalambar = (p, st) => {
  const t = st.t ?? 0;
  bodyFront(p, YAL, { expr: st.expr ?? "neutral", mode: st.mode ?? "stand", phase: st.phase ?? 0, look: st.look ?? 0, blink: st.blink ?? 0, tilt: st.tilt ?? 0, headTilt: st.headTilt ?? 0,
    facing: st.facing ?? 0, seed: 11, back: !!st.back,
    armFn: armBlend(...(st.arms ?? ["hang", "hang", 0]), t),
    behind: (c) => { cape("#7e1f22")(c); },
    front: (c) => { if (!st.back) khukuri(c); },
    headExtra: (c) => { if (st.back) hairBack(p, c, YAL.hair, false); kiratBand(p, c, true); } });
};
export const drawKirat = (p, v, st = {}) => {
  const o = kiratWarrior(v);
  bodyFront(p, o, { expr: st.expr ?? "stern", mode: st.mode ?? "stand", phase: st.phase ?? 0, seed: 20 + v, back: !!st.back,
    armFn: armBlend(v % 2 ? "spear" : "hang", v % 2 ? "spear" : "hang", 0),
    behind: (c) => { if (v % 2) spearBehind(c); else bowBack(c); },
    headExtra: (c) => { if (st.back) hairBack(p, c, o.hair, false); kiratBand(p, c, false); } });
};
export const drawSoldier = (p, side, v, st = {}) => {
  const o = side === "red" ? redSoldier(v) : blueSoldier(v);
  const col = side === "red" ? "#b5342c" : "#2d5fae";
  bodyFront(p, o, { expr: st.expr ?? "stern", mode: st.mode ?? "stand", phase: st.phase ?? 0, seed: 40 + v + (side === "red" ? 0 : 50), blink: st.blink ?? 0, tilt: st.tilt ?? 0,
    armFn: armBlend(st.arms?.[0] ?? "spear", st.arms?.[1] ?? "spear", st.arms?.[2] ?? 0, st.t ?? 0),
    behind: (c) => { if ((st.arms?.[1] ?? "spear") === "spear" && (st.arms?.[2] ?? 0) < 0.5) spearBehind(c); },
    front: (c) => { if (!st.noShield) shieldFront(col)(c); },
    headExtra: (c) => helmet(p, c, col) });
};
export const drawTown = (p, v, st = {}) => {
  const o = townsfolk2(v);
  bodyFront(p, o, { expr: st.expr ?? "smile", mode: "stand", seed: 70 + v, back: !!st.back, look: st.look ?? 0, blink: st.blink ?? 0,
    armFn: armBlend(st.arms?.[0] ?? "hang", st.arms?.[1] ?? "hang", st.arms?.[2] ?? 0, st.t ?? 0),
    front: (c) => { if (st.lamp && !st.back) lampFront(c); },
    headExtra: (c) => { if (st.back) hairBack(p, c, o.hair, !o.man); if (o.man && o.build !== "kid") topi(p, c, ["#7a2f52", "#2f3f6a", "#5a2a2a"][v % 3]); else if (!st.back && !o.man) p.ell(c.cx, c.crown + 6 * c.u, 20 * c.u, 14 * c.u, o.hair, 3 * c.u); } });
};

/** Krishna, seen from behind: blue skin, yellow garment, crown with a peacock feather, soft golden aura. g = glow 0..1, arm 0..1 */
export const drawKrishna = (p, st = {}) => {
  const g = p.g, glow = st.glow ?? 0.6;
  g.save(); g.translate(300, 520); g.scale(1, 1.65);
  const gr = g.createRadialGradient(0, 0, 20, 0, 0, 295);
  gr.addColorStop(0, `rgba(255,236,160,${0.8 * glow})`); gr.addColorStop(0.5, `rgba(255,214,110,${0.4 * glow})`); gr.addColorStop(1, "rgba(255,214,110,0)");
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 295, 0, Math.PI * 2); g.fill(); g.restore();
  const o = { jacket: "#e9b92c", pants: "#e9b92c", boots: "#3a5fb0", skin: "#4a72c4", dress: "#efc23a", hat: "hair", hair: "#141018" };
  bodyFront(p, o, { mode: "stand", seed: 7, back: true, facing: 0,
    armFn: armBlend("hang", "raise", st.arm ?? 0),
    behind: (c) => {}, front: (c) => {
      // flowing scarf across the back
      const { p: q, tcx, T, chin, HH, u } = c;
      q.band([[tcx - 1.1 * T.a, chin + 0.15 * HH], [tcx, chin + 0.35 * HH], [tcx + 1.1 * T.a, chin + 0.1 * HH]], "#e0533a", 9 * u, 2 * u, "round");
    },
    headExtra: (c) => {
      hairBack(p, c, "#3a2f5c", false);
      for (const s of [-1, 0, 1]) p.stroke([[c.cx + s * 30 * c.u, c.hc - 0.25 * c.HH], [c.cx + s * 38 * c.u, c.hc + 0.3 * c.HH]], 2.2 * c.u, "#5a4a8a");
      p.band([[c.cx - 50 * c.u, c.hc + 0.05 * c.HH], [c.cx + 50 * c.u, c.hc + 0.05 * c.HH]], "#f0c63c", 5 * c.u, 1.5 * c.u, "round");
      const { cx, crown, HH, u } = c, yb = crown + 0.22 * HH;
      // golden crown (mukut) with a peacock feather
      p.poly([[cx - 40 * u, yb], [cx - 34 * u, yb - 0.32 * HH], [cx - 14 * u, yb - 0.2 * HH], [cx, yb - 0.42 * HH], [cx + 14 * u, yb - 0.2 * HH], [cx + 34 * u, yb - 0.32 * HH], [cx + 40 * u, yb]], "#f0c63c", 4 * c.u);
      p.dot(cx, yb - 0.2 * HH, 6 * u, "#d23a33");
      p.stroke([[cx + 6 * u, yb - 0.36 * HH], [cx + 22 * u, yb - 0.78 * HH]], 3 * u, "#2f7a3a");
      p.ell(cx + 24 * u, yb - 0.84 * HH, 15 * u, 22 * u, "#2a9a6a", 3 * u, 0, 360, 20);
      p.ell(cx + 24 * u, yb - 0.84 * HH, 8 * u, 12 * u, "#3a6fd0", 0, 0, 360, 20);
      p.ell(cx + 24 * u, yb - 0.85 * HH, 3.5 * u, 5 * u, "#141018", 0, 0, 360, 20);
    } });
};

/** Akash Bhairav mask on a 900 x 1100 canvas (face centre 450, 640) */
export const drawMask = (p, st = {}) => {
  p.ol = 10;
  const cx = 450, cy = 650, gold = "#f0c03a", goldD = "#c48a22";
  // crown back plate
  const crown = [[cx - 300, 470], [cx - 330, 300], [cx - 250, 330], [cx - 210, 170], [cx - 120, 250], [cx, 60], [cx + 120, 250], [cx + 210, 170], [cx + 250, 330], [cx + 330, 300], [cx + 300, 470]];
  p.poly(crown, gold, 12);
  for (const [x, y] of [[cx - 200, 300], [cx, 200], [cx + 200, 300]]) { p.ell(x, y, 34, 40, "#d23a33", 8); p.ell(x, y - 6, 12, 14, "#ffb0a8", 0); }
  for (const [x, y] of [[cx - 110, 360], [cx + 110, 360]]) p.ell(x, y, 22, 26, "#2f9a5a", 7);
  // ear rings
  for (const s of [-1, 1]) { p.arc(cx + s * 300, cy + 130, 44, 56, 0, 360, 16, goldD); p.arc(cx + s * 300, cy + 130, 44, 56, 0, 360, 9, gold); }
  // face
  const F = { a: 285, b: 300, nTop: 2.1, nBot: 2.4, egg: -0.08, asym: 0, rot: 0, noise: 0.004, seed: 3 };
  const fp = blobPts(cx, cy, F);
  p.shadedFill(fp, "#3a74d6", "#24519f", rad(-120), 285, 0.4);
  p.inkRing(fp, 16, thickAngle(rad(-120)));
  // crown band over the forehead
  p.band([[cx - 270, 450], [cx, 410], [cx + 270, 450]], gold, 46, 6, "round");
  for (let i = -3; i <= 3; i++) p.ell(cx + i * 70, 432 + Math.abs(i) * 6, 13, 13, i % 2 ? "#d23a33" : "#2f9a5a", 5);
  // third eye
  p.ell(cx, 515, 22, 40, "#ffffff", 7); p.ell(cx, 520, 9, 16, INK, 0);
  // brows
  for (const s of [-1, 1]) p.poly([[cx + s * 50, 590], [cx + s * 210, 520], [cx + s * 240, 560], [cx + s * 70, 615]], "#1d1a2a", 0);
  // eyes
  const look = st.look ?? 0;
  for (const s of [-1, 1]) { p.ell(cx + s * 130, 650, 72, 58, "#ffffff", 9); p.ell(cx + s * 130 + look * 22, 655, 30, 32, INK, 0); p.ell(cx + s * 130 + look * 22 - 10, 642, 8, 8, "#ffffff", 0); }
  // nose
  p.poly([[cx - 22, 690], [cx + 22, 690], [cx + 48, 770], [cx, 790], [cx - 48, 770]], "#3168c8", 8);
  // moustache
  for (const s of [-1, 1]) p.poly([[cx, 805], [cx + s * 120, 790], [cx + s * 210, 740], [cx + s * 200, 790], [cx + s * 120, 835], [cx, 830]], "#1d1a2a", 0);
  // mouth: wide open grin, teeth + two small fangs
  p.ell(cx, 850, 175, 95, "#7a1a26", 9, 0, 180);
  p.clip(ellPts(cx, 850, 175, 95, 0, 180), () => {
    p.poly([[cx - 175, 850], [cx + 175, 850], [cx + 175, 885], [cx - 175, 885]], "#ffffff", 0);
    for (const s of [-1, 1]) p.poly([[cx + s * 95, 850], [cx + s * 125, 850], [cx + s * 110, 905]], "#ffffff", 5);
    p.ell(cx, 935, 80, 30, "#e86e78", 0);
  });
  p.ell(cx, 850, 175, 95, null, 10, 0, 180);
  p.stroke([[cx - 180, 848], [cx + 180, 848]], 10, "#d23a33");
};

/** Sudarshan chakra on a 600 x 600 canvas */
export const drawChakra = (p) => {
  const c = 300, n = 24, pts = [];
  for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? 250 : 290; pts.push([c + r * Math.cos(a), c + r * Math.sin(a)]); }
  p.poly(pts, "#f3c63e", 10);
  p.ell(c, c, 215, 215, "#ffdf72", 9);
  p.ell(c, c, 170, 170, "#e8a92a", 8);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; p.band([[c + 40 * Math.cos(a), c + 40 * Math.sin(a)], [c + 165 * Math.cos(a), c + 165 * Math.sin(a)]], "#fff0b0", 14, 4, "round"); }
  p.ell(c, c, 52, 52, "#fff6d0", 8);
  p.ell(c, c, 18, 18, "#d23a33", 5);
};

/** soft additive glow on a 256 x 256 canvas */
export const drawGlow = (p, col = "255,226,140") => {
  const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, `rgba(${col},1)`); gr.addColorStop(0.3, `rgba(${col},0.55)`); gr.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
};

/** round helmet lying on the ground (300 x 200) */
export const drawHelmetProp = (p, col) => {
  p.ell(150, 150, 110, 80, "#c99a45", 9, 180, 360);
  p.band([[38, 150], [262, 150]], "#a87a32", 18, 6, "round");
  p.poly([[150, 75], [210, 30], [250, 50], [170, 92]], col, 7);
};
/** fallen banner on the ground (500 x 200) */
export const drawFallenFlag = (p, col) => {
  p.band([[30, 170], [470, 120]], "#7a4b2a", 12, 4, "round");
  p.poly([[300, 128], [470, 108], [440, 60], [470, 20], [300, 50]], col, 7);
};
/** rolling tumbleweed (300 x 300) */
export const drawTumble = (p) => {
  for (let i = 0; i < 9; i++) p.arc(150, 150, 120 - i * 6, 110 - i * 9, i * 40, i * 40 + 300, 7, i % 2 ? "#a8854a" : "#8a6a3a");
};
/** dust puff (300 x 300), t 0..1 */
export const drawPuff = (p, t) => {
  for (let i = 0; i < 7; i++) {
    const a = rad(140 + i * 40), d = 30 + 90 * t, r = (46 + 18 * (i % 2)) * (1 - 0.55 * t);
    p.ell(150 + d * Math.cos(a), 170 + d * 0.6 * Math.sin(a), r, r * 0.85, `rgba(240,228,206,${(1 - t * t).toFixed(3)})`, Math.max(0, 6 * (1 - t * 1.6)));
  }
};
// ================= "The Curious Manche" channel mascot (profile photo + intro host). Needs tools/patch_toon.py hooks. Draw with drawManche(p, {outfit:{jacket}, topi}); drawQ(p,x,y,size,col) = toon question mark. =================
// ================= "The Curious Manche" mascot =================
export const MANCHE = { jacket: "#24408E", pants: "#2b2b38", boots: "#3a2a22", skin: "#F0C49C", hat: null, hair: "#1f1816" };
const curiousFace = (p, c) => {
  const { cx, hc, W, u } = c;
  // blush
  p.ell(cx - 0.3 * W, hc + 0.13 * W, 0.07 * W, 0.04 * W, "rgba(235,120,110,0.45)", 0);
  p.ell(cx + 0.3 * W, hc + 0.13 * W, 0.07 * W, 0.04 * W, "rgba(235,120,110,0.45)", 0);
  // short hair peeking out under the topi
  p.poly([[cx - 0.47 * W, hc - 0.2 * W], [cx - 0.36 * W, hc - 0.36 * W], [cx - 0.1 * W, hc - 0.4 * W], [cx - 0.2 * W, hc - 0.3 * W], [cx - 0.42 * W, hc - 0.05 * W]], "#1f1816", 0);
  p.poly([[cx + 0.47 * W, hc - 0.2 * W], [cx + 0.36 * W, hc - 0.36 * W], [cx + 0.12 * W, hc - 0.4 * W], [cx + 0.24 * W, hc - 0.32 * W], [cx + 0.43 * W, hc - 0.06 * W]], "#1f1816", 0);
  // eyes: big, looking up-right
  for (const s of [-1, 1]) {
    const ex = cx + s * 0.19 * W, ey = hc + 0.02 * W, r = s > 0 ? 0.098 : 0.088;
    p.ell(ex, ey, r * W, (r + 0.016) * W, "#ffffff", 3.2 * u);
    p.ell(ex + 0.03 * W, ey - 0.032 * W, 0.048 * W, 0.054 * W, "#1b1420", 0);
    p.ell(ex + 0.045 * W, ey - 0.05 * W, 0.016 * W, 0.016 * W, "#ffffff", 0);
  }
  // brows: left lowered & tilted, right raised high (the curious look)
  p.band([[cx - 0.31 * W, hc - 0.09 * W], [cx - 0.1 * W, hc - 0.11 * W]], "#1f1816", 10 * u, 0, "round");
  p.band([[cx + 0.07 * W, hc - 0.15 * W], [cx + 0.19 * W, hc - 0.24 * W], [cx + 0.32 * W, hc - 0.2 * W]], "#1f1816", 10 * u, 0, "round");
  // mouth: small "o", slightly off-centre
  p.ell(cx + 0.05 * W, hc + 0.23 * W, 0.045 * W, 0.055 * W, "#8a2a35", 3 * u);
  p.ell(cx + 0.05 * W, hc + 0.255 * W, 0.025 * W, 0.018 * W, "#e8707a", 0);
};
const topiM = (p, c, base = "#7a2f52") => {
  const { cx, crown, HH, u } = c, yb = crown + 0.2 * HH, ht = 0.3 * HH;
  const pts = [[cx - 48 * u, yb], [cx + 48 * u, yb + 2 * u], [cx + 42 * u, yb - ht * 0.75], [cx - 38 * u, yb - ht]];
  p.poly(pts, base, 0);
  p.clip(pts, () => {
    const cols = ["#e2b33c", "#2f9a6a", "#e2483c", "#f2ecdf", "#3a6fd0"];
    for (let i = 0; i < 10; i++) for (let j = 0; j < 4; j++)
      p.ell(cx - 48 * u + i * 11 * u + (j % 2) * 5.5 * u, yb - 4 * u - j * 9 * u, 3.4 * u, 3.4 * u, cols[(i + j * 2) % 5], 0);
  });
  p.poly(pts, null, 4.5 * u);
};
export const drawManche = (p, o = {}) => {
  const out = { ...MANCHE, ...(o.outfit || {}) };
  bodyFront(p, out, { mode: "stand", seed: 5, back: true,
    headExtra: (c) => { curiousFace(p, c); topiM(p, c, o.topi || "#7a2f52"); } });
};
/** toon question mark, centred at x,y, size s (height) */
export const drawQ = (p, x, y, s, col = "#ffffff") => {
  const w = s * 0.13;
  const curve = []; for (let i = 0; i <= 24; i++) { const a = Math.PI * (1.05 - 1.55 * i / 24); curve.push([x + Math.cos(a) * s * 0.25, y - s * 0.22 - Math.sin(a) * s * 0.22]); }
  curve.push([x + s * 0.02, y + s * 0.12]);
  p.band(curve, col, w, s * 0.03, "round");
  p.ell(x + s * 0.02, y + s * 0.38, w * 0.62, w * 0.62, col, s * 0.03);
};
// ================= Manjushri-lake cast (appended after nepal.js + mascot.js, same module scope): back-view deity with flaming sword + halo (drawManjushri), lotus, slashes, glowing crack + cracked rock, fish, bubbles, god rays, phone walker, modern pedestrians, scientist with magnifier (drawScientist), glowing Devanagari overlays (drawOverlay), hook question card (drawHook), seismograph trace (drawSeismo). =================
// Manjushri (back view only: golden robe, blue-green scarf, five-point crown, topknot, flaming sword + halo),
// lotus, slash arc, crack, fish, bubbles, phone walker, modern pedestrians, overlay text.

POSES.swordUp = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.2 * c.T.a + 18 * c.u, S[1] - 0.42 * c.HH], [c.tcx + 0.9 * c.T.a + 16 * c.u, c.crown - 0.35 * c.HH]], front: true }]; };
POSES.strike = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.3 * c.T.a + 34 * c.u, S[1] + 0.1 * c.HH], [c.tcx + 1.4 * c.T.a + 78 * c.u, S[1] + 0.42 * c.HH]], front: true }]; };
POSES.magL = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.15 * c.T.a - 16 * c.u, S[1] + 0.2 * c.HH], [c.tcx - 1.0 * c.T.a - 34 * c.u, c.chin - 0.05 * c.HH]], front: true }, { pts: c.hang(1, 0), front: false }]; };
POSES.phone = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.12 * c.T.a + 6 * c.u, S[1] + 0.42 * c.HH], [c.tcx + 0.25 * c.T.a, c.chin + 0.26 * c.HH]], front: true }]; };

/** flaming sword (Chandrahasa) drawn from hilt point (x,y), angle a (rad, 0 = up), length L */
const flameSword = (p, x, y, a, L, glow = 1) => {
  const g = p.g; g.save(); g.translate(x, y); g.rotate(a);
  // flame aura around the blade
  if (glow > 0) {
    const gr = g.createRadialGradient(0, -L * 0.55, 10, 0, -L * 0.55, L * 0.7);
    gr.addColorStop(0, `rgba(255,236,160,${0.75 * glow})`); gr.addColorStop(0.5, `rgba(255,170,60,${0.35 * glow})`); gr.addColorStop(1, "rgba(255,150,40,0)");
    g.fillStyle = gr; g.beginPath(); g.ellipse(0, -L * 0.55, L * 0.32, L * 0.7, 0, 0, Math.PI * 2); g.fill();
  }
  const w = L * 0.045;
  // flames licking along the blade
  for (let i = 0; i < 9; i++) {
    const t = 0.18 + i * 0.09, s = i % 2 ? 1 : -1, fy = -L * t, fh = L * (0.13 + 0.04 * Math.sin(i * 2.1));
    p.poly([[s * w * 0.6, fy + fh * 0.2], [s * (w * 3.4 + 6), fy - fh * 0.35], [s * w * 1.6, fy - fh], [s * w * 0.4, fy - fh * 0.5]], i % 3 === 0 ? "#ffb02e" : "#ff7a1c", 3);
  }
  p.poly([[0, -L * 1.06], [w * 1.6, -L * 0.98], [w, -L * 0.14], [0, -L * 0.1], [-w, -L * 0.14], [-w * 1.6, -L * 0.98]], "#f4f2ea", 4); // blade
  p.stroke([[0, -L * 1.0], [0, -L * 0.16]], 3, "#b8c2cc");
  p.band([[-w * 3.4, -L * 0.13], [w * 3.4, -L * 0.13]], "#e3b23c", 9, 3, "round"); // guard
  p.band([[0, -L * 0.12], [0, L * 0.03]], "#7a3a1c", 9, 3, "round"); // grip
  p.dot(0, L * 0.05, 8, "#e3b23c");
  // flame tip
  p.poly([[0, -L * 1.25], [w * 2.2, -L * 1.06], [0, -L * 0.98], [-w * 2.2, -L * 1.06]], "#ffd24a", 3);
  g.restore();
};

/** Manjushri from behind. design [1400,1400]; st: { pose:[a,b,k], glow 0..1, swordAng (rad), sword: bool } */
export const drawManjushri = (p, st = {}) => {
  const g = p.g, glow = st.glow ?? 0.6;
  // halo / aura behind everything
  g.save(); g.translate(700, 760); g.scale(1, 1.45);
  const gr = g.createRadialGradient(0, 0, 30, 0, 0, 330);
  gr.addColorStop(0, `rgba(255,236,170,${0.75 * glow})`); gr.addColorStop(0.5, `rgba(255,205,110,${0.32 * glow})`); gr.addColorStop(1, "rgba(255,205,110,0)");
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 330, 0, Math.PI * 2); g.fill(); g.restore();
  g.save(); g.translate(400, 390);
  const o = { jacket: "#e8a432", pants: "#d88a2a", boots: "#e0aa7a", skin: "#e8b98e", dress: "#e89a2c", hat: "hair", hair: "#22305a" };
  const pose = st.pose ?? ["swordUp", "swordUp", 1];
  let hand = null;
  bodyFront(p, o, { mode: "stand", seed: 21, back: true, facing: 0,
    armFn: (ctx) => { armBlend(pose[0], pose[1], pose[2])(ctx); hand = ctx.arms[1] ? ctx.arms[1].pts[2] : null; },
    behind: (c) => { // scarf ends flowing behind the shoulders
      const { p: q, tcx, T, chin, HH, u } = c;
      q.band([[tcx - 0.9 * T.a, chin + 0.1 * HH], [tcx - 1.5 * T.a, chin + 0.7 * HH], [tcx - 1.9 * T.a, chin + 1.4 * HH]], "#2f8a7a", 16 * u, 3 * u, "round");
      q.band([[tcx + 0.9 * T.a, chin + 0.1 * HH], [tcx + 1.4 * T.a, chin + 0.8 * HH], [tcx + 1.7 * T.a, chin + 1.5 * HH]], "#2f6fb0", 16 * u, 3 * u, "round");
    },
    front: (c) => { // scarf draped across the back + a jewelled belt
      const { p: q, tcx, T, chin, HH, u, torsoBot } = c;
      q.band([[tcx - 1.0 * T.a, chin + 0.12 * HH], [tcx, chin + 0.3 * HH], [tcx + 1.0 * T.a, chin + 0.1 * HH]], "#2f8a7a", 11 * u, 2.5 * u, "round");
      q.band([[tcx - 1.0 * T.a, torsoBot - 0.05 * HH], [tcx + 1.0 * T.a, torsoBot - 0.05 * HH]], "#c8323e", 8 * u, 2 * u, "round");
      for (let i = -2; i <= 2; i++) q.dot(tcx + i * 14 * u, torsoBot - 0.05 * HH, 3 * u, "#f2c23c");
      if (hand && st.sword !== false) flameSword(q, hand[0], hand[1], st.swordAng ?? 0.1, 1.75 * HH, glow);
    },
    headExtra: (c) => {
      const { cx, hc, H, HH, u, crown } = c;
      hairBack(p, c, "#22305a", false);
      // topknot (ushnisha) with a jewel
      p.ell(cx, crown + 0.02 * HH, 26 * u, 22 * u, "#22305a", 4 * u);
      p.dot(cx, crown - 0.08 * HH, 6 * u, "#f2c23c");
      // five-point golden crown band (back of the crown)
      const yb = crown + 0.3 * HH;
      const pts = [[cx - 54 * u, yb]];
      for (let i = 0; i < 5; i++) { const x = cx - 44 * u + i * 22 * u; pts.push([x - 10 * u, yb - 0.08 * HH], [x, yb - (i === 2 ? 0.3 : 0.22) * HH], [x + 10 * u, yb - 0.08 * HH]); }
      pts.push([cx + 54 * u, yb]);
      p.poly(pts, "#f0c63c", 4 * u);
      for (let i = 0; i < 5; i++) p.dot(cx - 44 * u + i * 22 * u, yb - 0.12 * HH, 4.5 * u, i % 2 ? "#2f8a7a" : "#d23a33");
      p.band([[cx - 56 * u, yb + 2 * u], [cx + 56 * u, yb + 2 * u]], "#f0c63c", 8 * u, 2 * u, "round");
      // crown ribbons
      for (const s of [-1, 1]) p.band([[cx + s * 50 * u, yb + 4 * u], [cx + s * 60 * u, yb + 0.5 * HH], [cx + s * 74 * u, yb + 0.95 * HH]], "#d23a33", 6 * u, 1.5 * u, "round");
    } });
  g.restore();
};

/** lotus in bloom (600 x 420); open 0..1, glow 0..1 */
export const drawLotus = (p, open = 1, glow = 1) => {
  const g = p.g;
  if (glow > 0) { const gr = g.createRadialGradient(300, 250, 10, 300, 250, 200); gr.addColorStop(0, `rgba(255,240,190,${0.9 * glow})`); gr.addColorStop(1, "rgba(255,220,160,0)"); g.fillStyle = gr; g.beginPath(); g.arc(300, 250, 200, 0, Math.PI * 2); g.fill(); }
  p.ell(300, 360, 250, 44, "#3f8a4a", 5); p.ell(300, 352, 200, 26, "#5aa85a", 0);  // pad
  const petal = (ang, len, wid, col) => { const a = ang * Math.PI / 180, tx = 300 + Math.sin(a) * len, ty = 330 - Math.cos(a) * len;
    const nx = Math.cos(a) * wid, ny = Math.sin(a) * wid;
    p.poly([[300, 330], [300 + Math.sin(a) * len * 0.5 + nx, 330 - Math.cos(a) * len * 0.5 + ny], [tx, ty], [300 + Math.sin(a) * len * 0.5 - nx, 330 - Math.cos(a) * len * 0.5 - ny]], col, 4.5); };
  const sp = 0.35 + 0.65 * open;
  for (const a of [-80, 80, -60, 60]) petal(a * sp, 150, 34, "#f2a8bf");
  for (const a of [-38, 38, -18, 18]) petal(a * sp, 175, 36, "#f7c0d0");
  petal(0, 185, 38, "#fbd6e0");
  p.ell(300, 300, 34, 18, "#f2c23c", 4);
};

/** additive slash arc (800 x 800), t 0..1 sweep */
export const drawSlash = (p, t) => {
  const g = p.g, a0 = -2.4, a1 = a0 + 2.6 * t;
  for (let k = 0; k < 3; k++) { g.strokeStyle = ["rgba(255,200,90,0.35)", "rgba(255,236,170,0.7)", "rgba(255,255,240,1)"][k]; g.lineWidth = [70, 34, 12][k]; g.lineCap = "round";
    g.beginPath(); g.arc(400, 400, 320, a0, a1); g.stroke(); }
};

/** jagged glowing crack (400 x 1000), k 0..1 how far it has run down */
export const drawCrack = (p, k) => {
  const pts = [[200, 40]]; let x = 200;
  for (let i = 1; i <= 14; i++) { x += (Math.sin(i * 7.3) * 0.5) * 70; pts.push([Math.max(60, Math.min(340, x)), 40 + i * 66]); }
  const n = Math.max(2, Math.round(pts.length * k)), seg = pts.slice(0, n);
  p.stroke(seg, 34, "rgba(255,150,60,0.45)"); p.stroke(seg, 14, "#ffcf6a"); p.stroke(seg, 5, "#fff6d8");
  for (let i = 3; i < n; i += 4) p.stroke([seg[i], [seg[i][0] + (i % 8 ? 50 : -50), seg[i][1] + 40]], 6, "#ffcf6a");
};

/** dark rock with a glowing crack, for the last shot (700 x 640) */
export const drawCrackRock = (p, k = 1) => {
  const r = [[60, 620], [40, 420], [120, 220], [260, 90], [420, 60], [560, 160], [650, 360], [660, 620]];
  p.poly(r, "#7a6a5c", 7);
  p.clip(r, () => { p.poly([[360, 60], [700, 60], [700, 640], [430, 640]], "#5e5048", 0); for (let i = 0; i < 6; i++) p.stroke([[80 + i * 100, 640], [140 + i * 90, 260 + (i % 2) * 80]], 4, "rgba(40,30,30,0.35)"); });
  p.poly(r, null, 7);
  p.ell(200, 160, 50, 18, "#6f9e46", 4); p.ell(470, 90, 60, 20, "#6f9e46", 4); // moss on top
  const g = p.g; g.save(); g.translate(150, -60); g.scale(1, 0.72); drawCrack(p, k); g.restore();
};

/** big flaming sword alone (400 x 1000) for the question shot */
export const drawSwordCard = (p, glow = 1) => flameSword(p, 200, 900, 0, 700, glow);

/** fish (300 x 160), v = colour variant, t = tail phase */
export const drawFish = (p, v = 0, t = 0) => {
  const col = ["#f08a3c", "#f2c23c", "#7ab8e0", "#e8606a"][v % 4];
  const tw = 18 * Math.sin(t * Math.PI * 2);
  p.poly([[70, 80], [10, 40 + tw], [24, 80], [10, 120 + tw]], shade(col, 0.8), 5);
  p.ell(150, 80, 95, 52, col, 6);
  p.poly([[120, 34], [170, 14], [190, 36]], shade(col, 0.8), 4);
  p.arc(110, 80, 20, 40, -60, 60, 4, shade(col, 0.6));
  p.ell(205, 70, 14, 14, "#ffffff", 4); p.dot(209, 70, 7, INK);
};
export const drawBubble = (p) => { p.ell(50, 50, 40, 40, "rgba(220,245,255,0.35)", 4); p.ell(36, 36, 10, 8, "rgba(255,255,255,0.9)", 0); }; // 100 x 100

/** god rays from the water surface, additive (512 x 1024) */
export const drawRays = (p) => {
  const g = p.g;
  for (let i = 0; i < 6; i++) { const x = 40 + i * 85 + (i % 2) * 20, w = 30 + (i * 37) % 40;
    const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, "rgba(220,250,255,0.55)"); gr.addColorStop(1, "rgba(220,250,255,0)");
    g.fillStyle = gr; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.lineTo(x + w * 2.2 + 60, 1024); g.lineTo(x + 40, 1024); g.closePath(); g.fill(); }
};

/** modern walker with a phone. st: { phase, look, expr, back, up } */
export const drawWalker = (p, st = {}) => {
  const o = { jacket: "#d9532c", pants: "#34496e", boots: "#f2f2f2", skin: "#e8b98e", hat: "hair", hair: "#1a1414" };
  const k = st.up ?? 0;
  bodyFront(p, o, { mode: "stroll", phase: st.phase ?? 0, expr: st.expr ?? "neutral", seed: 77, look: st.look ?? 0, blink: st.blink ?? 0, back: !!st.back, headTilt: st.headTilt ?? 0,
    armFn: armBlend("phone", "phone", 1),
    front: (c) => { // hoodie strings + phone in the right hand
      const { p: q, tcx, chin, HH, u, arms } = c;
      if (!st.back) { q.stroke([[tcx - 8 * u, chin + 0.04 * HH], [tcx - 9 * u, chin + 0.3 * HH]], 2.5 * u, "#f2f2f2"); q.stroke([[tcx + 8 * u, chin + 0.04 * HH], [tcx + 9 * u, chin + 0.3 * HH]], 2.5 * u, "#f2f2f2"); }
      const [hx, hy] = arms[1].pts[2];
      q.poly([[hx - 12 * u, hy - 30 * u], [hx + 12 * u, hy - 30 * u], [hx + 12 * u, hy + 6 * u], [hx - 12 * u, hy + 6 * u]], "#22222c", 2.5 * u);
      if (st.back) q.poly([[hx - 8 * u, hy - 26 * u], [hx + 8 * u, hy - 26 * u], [hx + 8 * u, hy + 2 * u], [hx - 8 * u, hy + 2 * u]], "#8fd4ff", 0);
      q.dot(hx, hy, 5.5 * u);
    },
    headExtra: (c) => { if (st.back) hairBack(p, c, o.hair, false); } });
};

/** modern pedestrian (jeans, jackets, kurta), v variant, walking */
export const drawPed = (p, v, st = {}) => {
  const woman = v % 3 === 1;
  const o = { jacket: ["#2f6fb0", "#c0303a", "#2f7a5a", "#e2a83a", "#6a4a8a", "#3a3f52"][v % 6], pants: ["#34496e", "#2b2b38", "#5a4a3a"][v % 3], boots: "#3a2a22", skin: ["#e8b98e", "#d9a57a", "#f0c49c", "#c99067"][v % 4], hat: "hair", hair: "#1a1414" };
  if (woman) o.dress = o.jacket;
  bodyFront(p, o, { mode: "stroll", phase: st.phase ?? 0, expr: "neutral", seed: 120 + v, back: !!st.back, blink: 0,
    headExtra: (c) => { if (st.back) hairBack(p, c, o.hair, woman); else if (v % 4 === 0) topi(p, c, "#2f3f6a"); } });
};

const DEVA = "'Kohinoor Devanagari', 'Devanagari Sangam MN', sans-serif";
/** glowing outlined text; fill = [colors top->bottom] */
const glowText = (g, text, x, y, size, fill, glow, a = 1) => {
  if (a <= 0.01) return;
  g.save(); g.globalAlpha = a; g.font = `bold ${size}px ${DEVA}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.shadowColor = glow; g.shadowBlur = size * 0.35; g.lineWidth = size * 0.13; g.strokeStyle = "#1e1226"; g.strokeText(text, x, y);
  g.shadowBlur = 0; const gr = g.createLinearGradient(0, y - size * 0.5, 0, y + size * 0.5); fill.forEach((c, i) => gr.addColorStop(i / Math.max(1, fill.length - 1), c));
  g.fillStyle = gr; g.fillText(text, x, y);
  g.restore();
};
const GOLD = ["#fff6c8", "#f6c94a", "#d9821e"], ICE = ["#ffffff", "#cdeeff", "#6fb4e6"];
/** hook question card (1000 x 560): "तरवार" / "कि" / "भूकम्प?"  a, b, c = reveal 0..1 per word, j = shake */
export const drawHook = (p, a, b, c, j = 0) => {
  const g = p.g;
  if (a > 0.01) {
    g.save(); g.globalAlpha = a; g.translate(155, 175); g.rotate(-0.35); g.scale(0.62, 0.62); flameSword(p, 0, 120, 0, 230, 0.9); g.restore();
    glowText(g, "तरवार", 520, 150 + 30 * (1 - a), 150, GOLD, "rgba(255,200,90,0.95)", a);
  }
  glowText(g, "कि", 500, 292, 78, ["#ffffff", "#f2e6d8"], "rgba(255,255,255,0.6)", b);
  if (c > 0.01) {
    const jx = j * 9 * Math.sin(j * 40), jy = j * 6 * Math.cos(j * 33);
    glowText(g, "भूकम्प?", 470 + jx, 430 + jy, 150, ICE, "rgba(140,200,255,0.95)", c);
    g.save(); g.globalAlpha = c; g.translate(790 + jx, 345 + jy); g.scale(0.3, 0.19); drawCrack(p, 1); g.restore();
  }
  // thin gold rule between the words
  if (b > 0.01) { g.save(); g.globalAlpha = b * 0.8; g.strokeStyle = "#f6c94a"; g.lineWidth = 4; g.lineCap = "round";
    g.beginPath(); g.moveTo(330 - 60 * (1 - b), 292); g.lineTo(440, 292); g.moveTo(560, 292); g.lineTo(670 + 60 * (1 - b), 292); g.stroke(); g.restore(); }
};
/** beat overlay (1000 x 240): glowing outlined text, no box. style "gold" | "ice" */
export const drawOverlay = (p, text, style = "gold") => glowText(p.g, text, 500, 120, 110, style === "ice" ? ICE : GOLD, style === "ice" ? "rgba(140,200,255,0.95)" : "rgba(255,200,90,0.95)");

/** downward sword slash from upper-left to lower-right (800 x 800), t 0..1 */
export const drawSlash2 = (p, t) => {
  const g = p.g, pts = []; const n = Math.max(2, Math.round(30 * t));
  for (let i = 0; i <= n; i++) { const u = i / 30; pts.push([90 + 620 * u + 90 * Math.sin(Math.PI * u), 80 + 640 * u - 60 * Math.sin(Math.PI * u)]); }
  for (const [w, col] of [[90, "rgba(255,190,80,0.30)"], [44, "rgba(255,226,150,0.75)"], [16, "rgba(255,255,240,1)"]]) {
    g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
};

/** seismograph trace (1000 x 220): vals = amplitudes (0..1) oldest -> newest */
export const drawSeismo = (p, vals) => {
  const g = p.g;
  g.strokeStyle = "rgba(255,255,255,0.18)"; g.lineWidth = 2;
  for (let y = 40; y <= 180; y += 35) { g.beginPath(); g.moveTo(40, y); g.lineTo(960, y); g.stroke(); }
  const n = vals.length, pts = vals.map((v, i) => [40 + (920 * i) / (n - 1), 110 + v * 90]);
  for (const [w, col] of [[14, "rgba(255,150,70,0.35)"], [5, "#ffb060"], [2, "#fff2d8"]]) { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = "round"; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
  const [lx, ly] = pts[n - 1]; g.fillStyle = "#fff2d8"; g.beginPath(); g.arc(lx, ly, 9, 0, Math.PI * 2); g.fill();
};

/** scientist: lab coat, round glasses, magnifier. st: { pose:[a,b,k], expr, blink, look } */
export const drawScientist = (p, st = {}) => {
  const o = { jacket: "#f2f2ee", pants: "#3a4a6a", boots: "#3a2a22", skin: "#d9a57a", hat: "hair", hair: "#2a2020", buttons: "#9aa4b0" };
  const pose = st.pose ?? ["magL", "magL", 1];
  bodyFront(p, o, { mode: "stand", seed: 88, expr: st.expr ?? "whistle", blink: st.blink ?? 0, look: st.look ?? -0.5,
    armFn: armBlend(pose[0], pose[1], pose[2]),
    front: (c) => { const { p: q, tcx, chin, HH, u, arms } = c;
      q.band([[tcx - 4 * u, chin + 0.02 * HH], [tcx - 10 * u, chin + 0.9 * HH]], "#dcdcd6", 3 * u, 0, "round");   // coat edge
      q.poly([[tcx + 14 * u, chin + 0.22 * HH], [tcx + 30 * u, chin + 0.22 * HH], [tcx + 30 * u, chin + 0.34 * HH], [tcx + 14 * u, chin + 0.34 * HH]], "#c8d4e0", 1.5 * u); // pocket
      q.stroke([[tcx + 18 * u, chin + 0.2 * HH], [tcx + 18 * u, chin + 0.3 * HH]], 2.5 * u, "#2f6fb0");          // pen
      const [hx, hy] = arms[0].pts[2]; // magnifier in the left hand
      q.band([[hx, hy], [hx - 4 * u, hy - 20 * u]], "#5a3a24", 6 * u, 1.5 * u, "round");
      q.ell(hx - 6 * u, hy - 38 * u, 19 * u, 19 * u, "rgba(200,235,255,0.55)", 4.5 * u); q.ell(hx - 11 * u, hy - 43 * u, 5 * u, 4 * u, "rgba(255,255,255,0.9)", 0);
      q.dot(hx, hy, 5.5 * u); },
    headExtra: (c) => { const { cx, hc, W, u } = c; // round glasses + tidy hair
      for (const s of [-1, 1]) p.ell(cx + s * 0.19 * W, hc + 0.02 * W, 0.12 * W, 0.12 * W, null, 3 * u);
      p.stroke([[cx - 0.07 * W, hc], [cx + 0.07 * W, hc]], 3 * u); } });
};
// ================= "आइस चुरोटको बल" cast (appended after manjushri.js, same module scope) =================
// Plain, unbranded props only (white filter + paper). Adults only. Symbols instead of organs.

POSES.whisper = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.15 * c.T.a + 10 * c.u, S[1] + 0.3 * c.HH], [c.tcx + 0.62 * c.T.a, c.chin - 0.1 * c.HH]], front: true }]; };
POSES.cheek = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.1 * c.T.a + 8 * c.u), S[1] + 0.32 * c.HH], [c.tcx + s * 0.55 * c.T.a, c.chin - 0.04 * c.HH]], front: true }; });
POSES.hold = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.1 * c.T.a + 6 * c.u), S[1] + 0.42 * c.HH], [c.tcx + s * 0.35 * c.T.a, c.chin + 0.5 * c.HH]], front: true }; });
POSES.phoneLow = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.1 * c.T.a + 6 * c.u, S[1] + 0.45 * c.HH], [c.tcx + 0.3 * c.T.a, c.chin + 0.42 * c.HH]], front: true }]; };
POSES.tap = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.1 * c.T.a + 6 * c.u), S[1] + 0.44 * c.HH], [c.tcx + s * 0.18 * c.T.a, c.chin + (s > 0 ? 0.42 : 0.36) * c.HH]], front: true }; });
FACE.worry = { eye: ["small", "small"], brow: [-4, 3], mouth: "frown" };
FACE.sad = { eye: ["lid", "lid"], brow: [-4, 3], mouth: "frown" };
FACE.sly = { eye: ["lid", "lid"], brow: [2, -3], mouth: "smirk" };

const mkPuff = (p, cx, cy, r, col, a) => { const g = p.g, gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(0.6, `rgba(${col},${a * 0.6})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(cx - r, cy - r, 2 * r, 2 * r); };
/** soft cloud (300 x 300): col "r,g,b", t 0..1 grows + fades, seed */
export const drawCloud = (p, col, t, seed = 0) => {
  for (let i = 0; i < 6; i++) { const a = i * 1.1 + seed, d = 18 + 60 * t, r = (60 + 16 * ((i + seed) % 3)) * (0.75 + 0.35 * t);
    mkPuff(p, 150 + d * Math.cos(a), 150 + d * 0.8 * Math.sin(a), Math.min(r, 140 - d * 0.5), col, 0.55 * (1 - t * 0.6)); }
};
/** heavy, dull smoke puff (300 x 300): lumpy grey with a dark ink rim, not pretty */
export const drawSmoke = (p, t, seed = 0) => {
  const g = p.g;
  for (let i = 0; i < 5; i++) { const a = i * 1.3 + seed, d = 22 + 40 * t, r = 46 + 10 * ((i + seed) % 3);
    p.ell(150 + d * Math.cos(a), 160 + d * 0.7 * Math.sin(a), r, r * 0.86, `rgba(92,92,100,${(0.92 - 0.4 * t).toFixed(3)})`, 0); }
  g.globalAlpha = 0.5 * (1 - t); for (let i = 0; i < 5; i++) { const a = i * 1.3 + seed, d = 22 + 40 * t, r = 46 + 10 * ((i + seed) % 3); p.arc(150 + d * Math.cos(a), 160 + d * 0.7 * Math.sin(a), r, r * 0.86, 200, 340, 4, "#4a4a52"); }
  g.globalAlpha = 1;
};

/** giant cartoon fingertip (400 x 800), pointing up; nail on the tip */
export const drawFinger = (p, thumb = false) => {
  const sk = "#e8b98e", w = thumb ? 140 : 120, top = 40;
  const pts = []; for (let i = 0; i <= 24; i++) { const a = Math.PI + (Math.PI * i) / 24; pts.push([200 + w * Math.cos(a), top + w + w * Math.sin(a)]); }
  const body = [[200 - w, 820], ...pts, [200 + w, 820]];
  p.poly(body, sk, 9);
  p.g.save(); p.path(body, true); p.g.clip(); p.poly([[200 + w * 0.45, 0], [400, 0], [400, 820], [200 + w * 0.45, 820]], "rgba(170,100,70,0.22)", 0); p.poly([[200 - w, 0], [200 - w * 0.6, 0], [200 - w * 0.6, 820], [200 - w, 820]], "rgba(255,240,220,0.35)", 0); p.g.restore();
  // nail (back of the finger faces the camera): a rounded plate from the tip down
  const nw = w * 0.62, n0 = top + 26, n1 = top + w * 1.55, nail = [];
  for (let i = 0; i <= 12; i++) { const a = Math.PI + (Math.PI * i) / 12; nail.push([200 + nw * Math.cos(a), n0 + nw * 0.9 + nw * 0.9 * Math.sin(a)]); }
  nail.push([200 + nw, n1], [200 - nw, n1]);
  p.poly(nail, "#f6d6cc", 6); p.poly([[200 - nw * 0.55, n0 + 40], [200 - nw * 0.3, n0 + 30], [200 - nw * 0.3, n1 - 30], [200 - nw * 0.55, n1 - 30]], "rgba(255,255,255,0.7)", 0);
  for (const y of [n1 + 150, n1 + 175, n1 + 330]) p.stroke([[200 - w * 0.35, y], [200 + w * 0.35, y]], 5, "rgba(150,90,60,0.55)");
};

/** the capsule crack burst (600 x 600): t 0..1 */
export const drawBurst = (p, t) => {
  const g = p.g; mkPuff(p, 300, 300, 120 + 160 * t, "200,255,230", 0.9 * (1 - t));
  g.strokeStyle = `rgba(240,255,250,${(1 - t).toFixed(3)})`; g.lineCap = "round";
  for (let i = 0; i < 10; i++) { const a = i * 0.63 + 0.2, r0 = 40 + 120 * t, r1 = r0 + 70 + 40 * (i % 3); g.lineWidth = 10 * (1 - t) + 2; g.beginPath(); g.moveTo(300 + r0 * Math.cos(a), 300 + r0 * Math.sin(a)); g.lineTo(300 + r1 * Math.cos(a), 300 + r1 * Math.sin(a)); g.stroke(); }
};
/** green capsule ball (300 x 300); crack 0..1 */
export const drawCapsule = (p, crack = 0) => {
  mkPuff(p, 150, 150, 148, "120,255,190", 0.55);
  p.ell(150, 150, 82, 82, "#2fbf7f", 7); p.ell(150, 150, 82, 82, null, 0);
  p.ell(124, 120, 30, 22, "rgba(255,255,255,0.75)", 0, 0, 360, -30); p.ell(170, 185, 46, 30, "rgba(10,90,60,0.35)", 0, 0, 360, -30);
  if (crack > 0) p.stroke([[110, 92], [134, 128], [122, 150], [150, 176], [140, 214]].slice(0, 2 + Math.round(crack * 3)), 5);
};
/** shell halves flying apart (400 x 300), t 0..1 */
export const drawShell = (p, t) => {
  for (const s of [-1, 1]) { const x = 200 + s * (30 + 120 * t), y = 150 - 40 * t + 60 * t * t; p.g.save(); p.g.translate(x, y); p.g.rotate(s * t * 1.4);
    p.ell(0, 0, 60, 60, "#2fbf7f", 6, s < 0 ? 90 : 270, s < 0 ? 270 : 450); p.g.restore(); }
};
/** mint "menthol" tag (520 x 180) */
export const drawTag = (p, text) => {
  const g = p.g; g.save(); g.font = `bold 92px ${DEVA}`; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineJoin = "round"; g.lineWidth = 14; g.strokeStyle = "#0f2b2a"; g.strokeText(text, 260, 96); g.fillStyle = "#b8ffe0"; g.fillText(text, 260, 96); g.restore();
};

/** rumour bubble (500 x 420): a cradle with a red cross + "?" */
export const drawRumour = (p) => {
  const g = p.g;
  p.poly([[60, 60], [440, 60], [440, 300], [180, 300], [110, 390], [130, 300], [60, 300]], "#fffaf0", 8);
  g.save(); g.translate(250, 200); g.scale(0.42, 0.42); drawCradleShape(p, 0); g.restore();
  p.stroke([[160, 110], [340, 270]], 14, "#d23a33"); p.stroke([[340, 110], [160, 270]], 14, "#d23a33");
  g.font = "bold 90px sans-serif"; g.fillStyle = "#24408E"; g.textAlign = "center"; g.fillText("?", 400, 140);
};
export const drawCradleShape = (p, glow = 0) => {
  const wd = "#a8703c", dk = "#7a4a22";
  p.arc(0, -40, 330, 150, 20, 160, 22, dk); // rocker
  p.poly([[-250, 40], [250, 40], [280, -150], [-280, -150]], wd, 9);
  for (let i = -4; i <= 4; i++) p.stroke([[i * 56, 20], [i * 61, -140]], 8, dk);
  p.band([[-300, -160], [300, -160]], "#c08a52", 26, 8, "round");
  p.poly([[-180, -150], [180, -150], [150, -110], [-150, -110]], "#f2ecdf", 5); // blanket edge
};
/** empty wooden cradle (800 x 560), drawn so the rocker touches the bottom */
export const drawCradle = (p) => { const g = p.g; g.save(); g.translate(400, 330); drawCradleShape(p); g.restore(); };

/** bar chart (800 x 760): k 0..1 = the smoker bar rising */
export const drawChart = (p, k) => {
  const g = p.g, base = 600, h0 = 260, h1 = h0 * (1 + 0.4 * k) + 30 * Math.sin(Math.PI * Math.min(1, k * 1.2)) * 0;
  p.poly([[40, 20], [760, 20], [760, 740], [40, 740]], "rgba(255,250,240,0.94)", 7);
  p.stroke([[110, base], [700, base]], 7);
  p.poly([[160, base], [330, base], [330, base - h0], [160, base - h0]], "#8fb4c8", 6);
  p.poly([[460, base], [630, base], [630, base - h1], [460, base - h1]], "#d9533c", 6);
  if (k > 0.05) { g.save(); g.setLineDash([16, 12]); g.strokeStyle = "rgba(36,23,38,0.6)"; g.lineWidth = 5; g.beginPath(); g.moveTo(150, base - h0); g.lineTo(640, base - h0); g.stroke(); g.restore(); }
  g.font = `bold 58px ${DEVA}`; g.fillStyle = "#241726"; g.textAlign = "center"; g.fillText("नखाने", 245, base + 80); g.fillText("खाने", 545, base + 80);
  if (k > 0.3) { g.globalAlpha = Math.min(1, (k - 0.3) / 0.3); g.font = `bold 78px ${DEVA}`; g.fillStyle = "#b8281e"; g.fillText("+४०%", 545, base - h1 - 34); g.globalAlpha = 1; }
};
/** report paper (600 x 760) with "WHO" header + a source line */
export const drawReport = (p) => {
  const g = p.g;
  p.poly([[50, 30], [520, 30], [560, 80], [560, 730], [50, 730]], "#fbf8f0", 8);
  p.poly([[520, 30], [520, 80], [560, 80]], "#e2dccd", 5);
  g.fillStyle = "#2f6fb0"; g.font = "bold 110px sans-serif"; g.textAlign = "center"; g.fillText("WHO", 300, 170);
  g.font = `bold 48px ${DEVA}`; g.fillStyle = "#241726"; g.fillText("रिपोर्ट, २०२६", 300, 250);
  for (let i = 0; i < 6; i++) p.stroke([[110, 330 + i * 60], [i % 3 === 2 ? 340 : 500, 330 + i * 60]], 8, "rgba(36,23,38,0.35)");
};

/** classroom board diagram (1000 x 1200): side-view bean-head, airway, cold mist on top, smoke deeper; m = mist 0..1, d = depth 0..1 */
export const drawDiagram = (p, m, d) => {
  const g = p.g, chalk = "rgba(245,245,235,0.92)";
  p.poly([[0, 0], [1000, 0], [1000, 1200], [0, 1200]], "#8a5a32", 0);
  p.poly([[30, 30], [970, 30], [970, 1170], [30, 1170]], "#24433a", 6);
  for (let i = 0; i < 40; i++) p.ell(60 + ((i * 337) % 880), 60 + ((i * 521) % 1080), 40, 8, "rgba(255,255,255,0.025)", 0);
  // head in profile (facing left), neck, chest outline
  g.strokeStyle = chalk; g.lineWidth = 10; g.lineCap = "round"; g.lineJoin = "round";
  g.beginPath(); g.ellipse(560, 300, 200, 190, 0, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(370, 330); g.lineTo(330, 345); g.lineTo(368, 372); g.stroke(); // nose
  g.beginPath(); g.ellipse(470, 260, 14, 18, 0, 0, Math.PI * 2); g.fillStyle = chalk; g.fill(); // eye
  g.beginPath(); g.moveTo(480, 480); g.lineTo(470, 620); g.moveTo(640, 480); g.lineTo(650, 620); g.stroke(); // neck
  g.beginPath(); g.moveTo(470, 620); g.quadraticCurveTo(240, 640, 230, 900); g.lineTo(230, 1110); g.moveTo(650, 620); g.quadraticCurveTo(880, 640, 890, 900); g.lineTo(890, 1110); g.stroke();
  // airway: mouth -> throat -> chest (a simple tube)
  const air = [[390, 420], [470, 440], [540, 520], [555, 640], [560, 800], [560, 1060]];
  g.lineWidth = 64; g.strokeStyle = "rgba(255,255,255,0.10)"; g.beginPath(); air.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
  g.lineWidth = 6; g.strokeStyle = "rgba(245,245,235,0.5)"; g.setLineDash([18, 14]); g.beginPath(); air.forEach(([x, y], i) => (i ? g.lineTo(x + 32, y) : g.moveTo(x, y - 30))); g.stroke(); g.beginPath(); air.forEach(([x, y], i) => (i ? g.lineTo(x - 32, y) : g.moveTo(x, y + 30))); g.stroke(); g.setLineDash([]);
  // smoke: dark blobs travelling down the tube to depth d
  const yMax = 520 + 540 * d;
  for (let i = 0; i < 9; i++) { const y = 470 + i * 64; if (y > yMax) break; const x = y < 520 ? 470 + (y - 440) : 553; p.ell(x + ((i * 37) % 30) - 15, y, 34, 28, "rgba(70,70,78,0.95)", 0); }
  // cold mist layer on top (blue) sits over the smoke in the mouth + throat
  if (m > 0) { for (let i = 0; i < 6; i++) mkPuff(p, 410 + i * 30, 420 + i * 22, 70, "150,220,255", 0.75 * m);
    g.font = `bold 60px ${DEVA}`; g.fillStyle = `rgba(170,230,255,${m})`; g.textAlign = "left"; g.fillText("चिसो", 160, 520); }
  g.font = `bold 60px ${DEVA}`; g.fillStyle = "rgba(200,200,205,0.95)"; g.textAlign = "left"; g.fillText("धुवाँ", 650, Math.min(yMax, 1000));
  // arrow down to the depth
  if (d > 0.02) { const ya = 560 + 500 * d; g.strokeStyle = "#ffcf4a"; g.lineWidth = 14; g.beginPath(); g.moveTo(720, 560); g.lineTo(720, ya); g.stroke();
    p.poly([[690, ya - 6], [750, ya - 6], [720, ya + 46]], "#ffcf4a", 0); }
};

/** phone held in a hand, screen facing the camera (600 x 1000); scr 0 = chat with the tag, 1 = the reel (filter) */
export const drawPhoneBig = (p, tag = 0, scr = 0) => {
  const g = p.g;
  p.poly([[110, 40], [490, 40], [490, 820], [110, 820]], "#1c1c24", 10);
  const S = [[134, 80], [466, 80], [466, 780], [134, 780]];
  p.clip(S, () => {
    if (scr < 0.5) { p.poly(S, "#f4f6fa", 0);
      for (let i = 0; i < 4; i++) p.poly([[160, 130 + i * 120], [i % 2 ? 440 : 380, 130 + i * 120], [i % 2 ? 440 : 380, 210 + i * 120], [160, 210 + i * 120]], i % 2 ? "#cfe6ff" : "#e6e8ee", 0);
      if (tag > 0) { const s = tag; g.save(); g.translate(300, 650); g.scale(s, s); p.poly([[-150, -60], [150, -60], [150, 60], [-150, 60]], "#24408E", 0); g.font = `bold 64px ${DEVA}`; g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("@साथी", 0, 4); g.restore(); }
    } else { p.poly(S, "#123038", 0); mkPuff(p, 300, 430, 260, "120,255,190", 0.6); p.poly([[180, 380], [420, 380], [420, 480], [180, 480]], "#f5f2ea", 6); p.ell(300, 430, 34, 34, "#2fbf7f", 5); }
  });
  // hand under the phone
  p.poly([[60, 1000], [80, 760], [150, 700], [180, 820], [420, 820], [520, 760], [560, 1000]], "#e8b98e", 9);
  p.ell(500, 640, 46, 70, "#e8b98e", 9); // thumb tapping
};
/** "@" tag pop (300 x 300) */
export const drawTagPop = (p) => { p.ell(150, 150, 110, 110, "#24408E", 8); const g = p.g; g.font = "bold 150px sans-serif"; g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("@", 150, 160); };

// ---------- people (adults only) ----------
const ADULT = (v) => {
  const woman = v % 2 === 1;
  const o = { jacket: ["#2f6fb0", "#c0303a", "#2f7a5a", "#e2a83a", "#6a4a8a", "#3a3f52"][v % 6], pants: ["#34496e", "#2b2b38", "#5a4a3a"][v % 3], boots: "#3a2a22", skin: ["#e8b98e", "#d9a57a", "#f0c49c", "#c99067"][v % 4], hat: "hair", hair: "#1a1414" };
  if (woman) o.dress = o.jacket; else if (v % 4 === 0) o.moustache = "#2a1d18";
  return { o, woman };
};
/** standing adult. st: { v, pose:[a,b,k], expr, blink, look, back, topi } */
export const drawAdult = (p, st = {}) => {
  const v = st.v ?? 0, { o, woman } = ADULT(v), pose = st.pose ?? ["hang", "hang", 0];
  bodyFront(p, o, { mode: "stand", seed: 200 + v, expr: st.expr ?? "neutral", blink: st.blink ?? 0, look: st.look ?? 0, back: !!st.back, headTilt: st.headTilt ?? 0,
    armFn: armBlend(pose[0], pose[1], pose[2]),
    front: st.phone ? (c) => { const { p: q, u, arms } = c, [hx, hy] = arms[1].pts[2];
      q.poly([[hx - 13 * u, hy - 32 * u], [hx + 13 * u, hy - 32 * u], [hx + 13 * u, hy + 6 * u], [hx - 13 * u, hy + 6 * u]], "#22222c", 2.5 * u);
      q.poly([[hx - 9 * u, hy - 28 * u], [hx + 9 * u, hy - 28 * u], [hx + 9 * u, hy + 2 * u], [hx - 9 * u, hy + 2 * u]], "#8fd4ff", 0); q.dot(hx, hy, 5.5 * u); } : undefined,
    headExtra: (c) => { if (st.back) hairBack(p, c, o.hair, woman); else { if (woman) p.ell(c.cx + 0.42 * c.W, c.hc - 0.25 * c.HH, 22 * c.u, 20 * c.u, o.hair, 3 * c.u); if (st.topi) topi(p, c, "#2f3f6a"); } } });
};

const ICE_GOLD = GOLD, ICE_ICE = ICE, RED = ["#ffe2d8", "#ff7a5a", "#c8281e"];
/** overlay that fits its text into the card (1000 x 240) */
export const drawOverlay2 = (p, text, style = "gold") => {
  const g = p.g; g.font = `bold 110px ${DEVA}`; const w = g.measureText(text).width, s = Math.min(110, (110 * 900) / Math.max(1, w));
  glowText(g, text, 500, 120, s, style === "ice" ? ICE : style === "red" ? RED : GOLD, style === "ice" ? "rgba(140,200,255,0.95)" : style === "red" ? "rgba(255,110,80,0.95)" : "rgba(255,200,90,0.95)");
};
/** hook card (1000 x 560): "बल फुटाउँदा" (ice, capsule icon) / "बच्चा हुँदैन?" (gold); a, b reveal, j shake */
export const drawHookIce = (p, a, b, j = 0) => {
  const g = p.g;
  if (a > 0.01) { g.save(); g.globalAlpha = a; g.translate(120, 165); g.scale(0.5, 0.5); g.translate(-150, -150); drawCapsule(p, 1); g.restore();
    glowText(g, "बल फुटाउँदा", 560, 165 + 24 * (1 - a), 128, ICE, "rgba(140,220,255,0.95)", a); }
  if (b > 0.01) { const jx = j * 8 * Math.sin(j * 40); glowText(g, "बच्चा हुँदैन?", 500 + jx, 380, 150, GOLD, "rgba(255,200,90,0.95)", b); }
};

// ---------- inhalation diagram (1000 x 1300): a person with a see-through chest, windpipe, bronchi, lungs ----------
// st: { m: cold mist 0..1, d: how deep the smoke reaches 0..1, br: breath 0 (out) .. 1 (full in), ph: particle phase 0..1, cmp: show the shallow marker }
const LUNG_TIPS = [[330, 770], [700, 770], [292, 905], [722, 905], [330, 1075], [680, 1075]];
const lungPath = (k) => { const L = k % 2 === 0, sx = L ? -1 : 1, bx = 500 + sx * 78, tip = LUNG_TIPS[k];
  return [[500, 352], [500, 470], [500, 600], [500, 742], [bx, 800], [(bx + tip[0]) / 2 + sx * 10, (800 + tip[1]) / 2], tip]; };
const polyAt = (pts, u) => { const seg = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); tot += l; }
  let r = u * tot; for (let i = 0; i < seg.length; i++) { if (r <= seg[i]) { const t = r / seg[i]; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t]; } r -= seg[i]; } return pts[pts.length - 1]; };
export const drawLungs = (p, st = {}) => {
  const g = p.g, m = st.m ?? 0, d = st.d ?? 0.2, br = st.br ?? 0.3, ph = st.ph ?? 0, sk = "#e8b98e", INKc = "#241726";
  // panel
  const bg = g.createLinearGradient(0, 0, 0, 1300); bg.addColorStop(0, "#1b2b44"); bg.addColorStop(1, "#0f1a2c"); g.fillStyle = bg; g.fillRect(0, 0, 1000, 1300);
  g.strokeStyle = "rgba(255,255,255,0.05)"; g.lineWidth = 2; for (let x = 0; x <= 1000; x += 50) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1300); g.stroke(); } for (let y = 0; y <= 1300; y += 50) { g.beginPath(); g.moveTo(0, y); g.lineTo(1000, y); g.stroke(); }
  const chest = 1 + 0.035 * br;
  // body: shoulders + torso (shirt), neck
  g.save(); g.translate(500, 640); g.scale(chest, 1); g.translate(-500, -640);
  p.poly([[180, 1300], [190, 700], [240, 610], [400, 565], [600, 565], [760, 610], [810, 700], [820, 1300]], "#3a6fb0", 9);
  g.restore();
  p.poly([[435, 470], [565, 470], [575, 590], [425, 590]], sk, 8);
  // see-through chest window
  g.save(); g.beginPath(); g.ellipse(500, 935, 300 * chest, 330, 0, 0, Math.PI * 2); g.closePath(); g.fillStyle = "#f6dcc8"; g.fill(); g.lineWidth = 7; g.strokeStyle = INKc; g.stroke(); g.clip();
  g.fillStyle = "rgba(255,255,255,0.18)"; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(500, 700 + i * 70, 260, 18, 0, Math.PI * 0.05, Math.PI * 0.95); g.lineWidth = 10; g.strokeStyle = "rgba(220,170,150,0.35)"; g.stroke(); } // ribs, faint
  // lungs (expand with the breath)
  const s = 0.9 + 0.13 * br, lob = (cx, sx) => { const pts = []; for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, r = 1 + 0.08 * Math.sin(3 * a); let x = Math.cos(a) * 150 * r, y = Math.sin(a) * 250 * r; if (sx * x < 0) x *= 0.55; if (y < 0) x *= 0.8 + 0.2 * (1 + y / 250); pts.push([cx + x * s, 925 + y * s + 30 * (s - 1)]); } return pts; };
  for (const [cx, sx] of [[355, 1], [645, -1]]) { const pts = lob(cx, sx); p.poly(pts, "#f0928e", 7); g.save(); p.path(pts, true); g.clip(); g.fillStyle = "rgba(255,255,255,0.22)"; g.beginPath(); g.ellipse(cx - 40 * sx, 820, 50, 120, -0.3 * sx, 0, 7); g.fill(); g.fillStyle = "rgba(150,40,50,0.18)"; g.beginPath(); g.ellipse(cx + 60 * sx, 1050, 120, 110, 0, 0, 7); g.fill(); g.restore(); }
  // diaphragm
  g.beginPath(); g.moveTo(230, 1210 + 40 * br); g.quadraticCurveTo(500, 1110 + 70 * br, 770, 1210 + 40 * br); g.lineWidth = 10; g.strokeStyle = "#c8706a"; g.stroke();
  // bronchial tree
  g.lineCap = "round"; g.lineJoin = "round";
  for (let k = 0; k < 6; k++) { const pts = lungPath(k).slice(3); g.strokeStyle = "#c2575a"; g.lineWidth = 16; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    const tip = LUNG_TIPS[k]; for (let j = 0; j < 4; j++) { const a = j * 1.6 + k; g.lineWidth = 6; g.beginPath(); g.moveTo(tip[0], tip[1]); g.lineTo(tip[0] + 38 * Math.cos(a), tip[1] + 38 * Math.sin(a)); g.stroke(); p.ell(tip[0] + 44 * Math.cos(a), tip[1] + 44 * Math.sin(a), 11, 11, "#f6b2ae", 3); } }
  // smoke haze settling where it reached: upper always, deeper with d
  for (let k = 0; k < 6; k++) { const tip = LUNG_TIPS[k], reach = tip[1] <= 790 + 330 * d ? 1 : clamp((790 + 330 * d - tip[1] + 120) / 120, 0, 1); if (reach > 0.02) mkPuff(p, tip[0], tip[1], 95, "70,70,80", 0.75 * reach * (0.4 + 0.6 * d)); }
  g.restore();
  // windpipe (rings) from the mouth down to the split
  g.lineCap = "round"; g.strokeStyle = INKc; g.lineWidth = 56; g.beginPath(); g.moveTo(500, 380); g.lineTo(500, 745); g.stroke();
  g.strokeStyle = "#f2c4b4"; g.lineWidth = 42; g.beginPath(); g.moveTo(500, 380); g.lineTo(500, 745); g.stroke();
  for (let y = 420; y < 740; y += 28) p.stroke([[480, y], [520, y]], 5, "#d39a8c");
  for (const sx of [-1, 1]) { g.strokeStyle = INKc; g.lineWidth = 46; g.beginPath(); g.moveTo(500, 742); g.lineTo(500 + sx * 78, 800); g.stroke(); g.strokeStyle = "#f2c4b4"; g.lineWidth = 32; g.beginPath(); g.moveTo(500, 742); g.lineTo(500 + sx * 78, 800); g.stroke(); }
  // head (front view, breathing in through the open mouth)
  p.ell(500, 250, 150, 165, sk, 9);
  p.poly([[352, 220], [372, 130], [450, 88], [560, 92], [630, 135], [650, 220], [600, 168], [500, 150], [400, 170]], "#1f1816", 0);
  for (const sx of [-1, 1]) { p.stroke([[500 + sx * 78, 262], [500 + sx * 40, 262]], 9); p.stroke([[500 + sx * 82, 222], [500 + sx * 38, 214]], 8); }
  p.ell(500, 340, 30 + 8 * br, 26 + 10 * br, "#7a2a35", 7);
  // smoke coming in from the left, then particles travelling down the airway
  mkPuff(p, 250, 345, 110, "90,90,100", 0.7); mkPuff(p, 180, 300, 80, "90,90,100", 0.5);
  const limitY = 790 + 330 * d;
  for (let i = 0; i < 30; i++) { const k = i % 6, path = lungPath(k), tip = LUNG_TIPS[k], u = (ph + i * 0.137) % 1;
    let pos = polyAt(path, u); if (pos[1] > limitY) pos = polyAt(path, Math.max(0, u - 0.25)); if (pos[1] > limitY) continue;
    const a = Math.sin(Math.PI * u); p.ell(pos[0], pos[1], 13, 13, `rgba(60,60,70,${(0.85 * a + 0.1).toFixed(2)})`, 0); }
  // cold menthol mist over the mouth + throat: it numbs the feel of the smoke
  if (m > 0) { for (let i = 0; i < 6; i++) mkPuff(p, 500 + (i % 2 ? 22 : -22), 345 + i * 42, 82, "150,225,255", 0.6 * m);
    g.font = `bold 58px ${DEVA}`; g.textAlign = "right"; g.lineJoin = "round"; g.lineWidth = 10; g.strokeStyle = "#0f1a2c"; g.strokeText("चिसो मेन्थोल", 430, 440); g.fillStyle = `rgba(170,230,255,${m})`; g.fillText("चिसो मेन्थोल", 430, 440);
    g.strokeStyle = `rgba(170,230,255,${m})`; g.lineWidth = 6; g.beginPath(); g.moveTo(436, 425); g.lineTo(468, 375); g.stroke(); }
  // depth gauge (left): how far down the smoke goes
  g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(125, 640, 40, 520); const gy = 640 + 520 * clamp((limitY - 640) / 520, 0, 1);
  g.fillStyle = "#ffcf4a"; g.fillRect(125, 640, 40, gy - 640); p.poly([[105, gy - 4], [185, gy - 4], [145, gy + 40]], "#ffcf4a", 0);
  if (false) { g.strokeStyle = "rgba(255,255,255,0.7)"; g.setLineDash([12, 10]); g.lineWidth = 5; g.beginPath(); g.moveTo(80, 830); g.lineTo(870, 830); g.stroke(); g.setLineDash([]); }
  g.font = `bold 52px ${DEVA}`; g.textAlign = "left"; g.lineWidth = 9; g.strokeStyle = "#0f1a2c"; g.strokeText("धुवाँ", 618, 520); g.fillStyle = "#d8d8de"; g.fillText("धुवाँ", 618, 520);
  g.strokeStyle = "#d8d8de"; g.lineWidth = 5; g.beginPath(); g.moveTo(612, 505); g.lineTo(528, 540); g.stroke();
  if (st.deep > 0.01) { g.globalAlpha = st.deep; g.font = `bold 54px ${DEVA}`; g.textAlign = "left"; g.lineWidth = 10; g.strokeStyle = "#0f1a2c"; g.strokeText("गहिरो तान", 120, 548); g.fillStyle = "#ffcf4a"; g.fillText("गहिरो तान", 120, 548); g.globalAlpha = 1; }
};

// ---------- the filter cut open (1000 x 1400): upright tube, fibres, menthol capsule; b = burst 0..1, ph = smoke phase,
// tag = "मेन्थोल" label 0..1, cold = thermometer drop 0..1, light = "हल्का" label 0..1 ----------
const snow = (g, x, y, r, a) => { g.save(); g.globalAlpha = a; g.strokeStyle = "#e6f8ff"; g.lineWidth = Math.max(2, r * 0.18); g.lineCap = "round";
  for (let k = 0; k < 3; k++) { const t = (k * Math.PI) / 3; g.beginPath(); g.moveTo(x - r * Math.cos(t), y - r * Math.sin(t)); g.lineTo(x + r * Math.cos(t), y + r * Math.sin(t)); g.stroke();
    for (const s of [-1, 1]) { const cx = x + s * r * 0.55 * Math.cos(t), cy = y + s * r * 0.55 * Math.sin(t); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + r * 0.3 * Math.cos(t + s * 2.4), cy + r * 0.3 * Math.sin(t + s * 2.4)); g.moveTo(cx, cy); g.lineTo(cx + r * 0.3 * Math.cos(t - s * 2.4), cy + r * 0.3 * Math.sin(t - s * 2.4)); g.stroke(); } }
  g.restore(); };
const label = (g, text, x, y, col, size = 62, align = "left", a = 1) => { if (a <= 0.01) return; g.save(); g.globalAlpha = a; g.font = `bold ${size}px ${DEVA}`; g.textAlign = align; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = size * 0.2; g.strokeStyle = "#0b1d24"; g.strokeText(text, x, y); g.fillStyle = col; g.fillText(text, x, y); g.restore(); };
export const drawFilterCut = (p, st = {}) => {
  const g = p.g, b = st.b ?? 0, ph = st.ph ?? 0, X0 = 350, X1 = 770, CX = 560, Y0 = 250, Y1 = 1400, CY = 780, INKc = "#241726";
  const bg = g.createRadialGradient(CX, CY, 50, CX, CY, 900); bg.addColorStop(0, "#1d4a52"); bg.addColorStop(1, "#08171c"); g.fillStyle = bg; g.fillRect(0, 0, 1000, 1400);
  // the tube: back wall (inside, darker paper) + fibres
  p.poly([[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]], "#d9d2c2", 0);
  g.save(); g.beginPath(); g.rect(X0, Y0, X1 - X0, Y1 - Y0); g.clip();
  const shade = g.createLinearGradient(X0, 0, X1, 0); shade.addColorStop(0, "rgba(0,0,0,0.28)"); shade.addColorStop(0.35, "rgba(0,0,0,0)"); shade.addColorStop(0.7, "rgba(0,0,0,0)"); shade.addColorStop(1, "rgba(0,0,0,0.3)"); g.fillStyle = shade; g.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  g.lineCap = "round";
  for (let i = 0; i < 46; i++) { const x = X0 + 10 + ((i * 53) % (X1 - X0 - 20)), w = 3 + (i % 3) * 2; g.strokeStyle = i % 2 ? "rgba(255,255,255,0.75)" : "rgba(170,160,140,0.55)"; g.lineWidth = w; g.beginPath();
    for (let y = Y0; y <= Y1; y += 20) { const xx = x + 9 * Math.sin(y * 0.02 + i); y === Y0 ? g.moveTo(xx, y) : g.lineTo(xx, y); } g.stroke(); }
  // frost creeping over the fibres from the capsule
  if (b > 0) { const R = 80 + 560 * b; const fr = g.createRadialGradient(CX, CY, 0, CX, CY, R); fr.addColorStop(0, "rgba(200,240,255,0.65)"); fr.addColorStop(0.7, "rgba(170,225,255,0.35)"); fr.addColorStop(1, "rgba(170,225,255,0)"); g.fillStyle = fr; g.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
    for (let i = 0; i < 26; i++) { const a = i * 2.39, r = 40 + ((i * 97) % 520); if (r > R) continue; snow(g, CX + r * 0.55 * Math.cos(a), CY + r * Math.sin(a), 12 + (i % 3) * 5, 0.9 * Math.min(1, (R - r) / 80)); } }
  // smoke rising from the tobacco end (bottom): dark + heavy below the capsule, pale + soft above it once the menthol is out
  if (st.smoke) for (let i = 0; i < 16; i++) { const u = (ph + i / 16) % 1, y = Y1 + 60 - u * (Y1 - Y0 + 260), x = CX + 120 * Math.sin(i * 2.1 + u * 3);
    const soft = b > 0.05 ? Math.min(1, Math.max(0, (CY + 60 - y) / 160)) * Math.min(1, b * 2) : 0, r = 36 + 22 * soft + 8 * (i % 3);
    if (soft < 1) mkPuff(p, x, y, r * 1.2, "52,52,60", 0.95 * (1 - soft));
    if (soft > 0) { mkPuff(p, x, y, r * 1.45, "235,248,255", 0.95 * soft); if (i % 3 === 0) snow(g, x, y, 10, soft); } }
  g.restore();
  // capsule (menthol liquid inside) or its shell bursting
  if (b <= 0) {
    mkPuff(p, CX, CY, 260, "120,255,190", 0.45);
    p.ell(CX, CY, 125, 125, "#2fbf7f", 8);
    g.save(); g.beginPath(); g.ellipse(CX, CY, 118, 118, 0, 0, Math.PI * 2); g.clip();
    const lq = CY + 20 + 8 * Math.sin(ph * 30); g.fillStyle = "rgba(170,255,215,0.75)"; g.beginPath(); g.moveTo(CX - 130, lq); for (let x = -130; x <= 130; x += 10) g.lineTo(CX + x, lq + 6 * Math.sin(x * 0.06 + ph * 40)); g.lineTo(CX + 130, CY + 130); g.lineTo(CX - 130, CY + 130); g.fill();
    for (let k = 0; k < 5; k++) p.ell(CX - 50 + k * 25, lq + 40 + (k % 2) * 25, 7, 7, "rgba(255,255,255,0.7)", 0);
    g.restore();
    p.ell(CX - 40, CY - 48, 40, 26, "rgba(255,255,255,0.85)", 0, 0, 360, -30);
  } else {
    const t = Math.min(1, b * 1.6);
    const bl = g.createRadialGradient(CX, CY, 0, CX, CY, 140 + 420 * t); bl.addColorStop(0, `rgba(235,252,255,${0.95 * (1 - 0.5 * t)})`); bl.addColorStop(1, "rgba(170,225,255,0)"); g.fillStyle = bl; g.fillRect(0, 0, 1000, 1400);
    for (let k = 0; k < 6; k++) { const a = k * 1.05 + 0.3, d = 40 + 260 * t, x = CX + d * Math.cos(a), y = CY + d * Math.sin(a); if (t >= 1 && b > 0.9) continue;
      g.save(); g.translate(x, y); g.rotate(a + t * 2); g.globalAlpha = 1 - Math.max(0, (t - 0.6) / 0.4); p.ell(0, 0, 46, 30, "#2fbf7f", 6, 200, 340); g.restore(); }
  }
  // cut edges of the paper wrap + the open mouth end at the top (pores)
  for (const x of [X0, X1]) { p.poly([[x - 16, Y0], [x + 16, Y0], [x + 16, Y1], [x - 16, Y1]], "#f6f2e8", 6); }
  p.ell(CX, Y0, (X1 - X0) / 2 + 16, 46, "#efe9dc", 7);
  for (let i = 0; i < 40; i++) p.ell(CX - 150 + ((i * 37) % 300), Y0 - 30 + ((i * 23) % 60), 4, 3, "rgba(150,140,120,0.5)", 0);
  // pale, light wisps leaving the top once the menthol is out
  if (b > 0.2) for (let i = 0; i < 4; i++) { const u = (ph * 1.3 + i / 4) % 1; mkPuff(p, CX - 60 + i * 40 + 30 * Math.sin(u * 6), Y0 - 40 - 220 * u, 50 + 30 * u, "220,242,255", 0.7 * (1 - u) * Math.min(1, (b - 0.2) * 3)); }
  // labels (kept inside the safe area of the frame)
  if ((st.tag ?? 0) > 0.01) { const a = st.tag; g.save(); g.globalAlpha = a; g.strokeStyle = "#b8ffe0"; g.lineWidth = 6; g.beginPath(); g.restore(); label(g, "मेन्थोल", CX, CY - 185, "#b8ffe0", 70, "center", a); }
  if ((st.cold ?? 0) > 0.01 || b > 0) { const c = st.cold ?? 0, a = Math.min(1, b * 3); // thermometer
    g.save(); g.globalAlpha = a; p.poly([[200, 380], [244, 380], [244, 610], [200, 610]], "#f4f6fa", 6); p.ell(222, 640, 40, 40, c > 0.5 ? "#59b8ff" : "#e2483c", 6);
    const top = 400 + 200 * c; p.poly([[212, top], [232, top], [232, 640], [212, 640]], c > 0.5 ? "#59b8ff" : "#e2483c", 0); p.ell(222, 640, 30, 30, c > 0.5 ? "#59b8ff" : "#e2483c", 0);
    for (let k = 0; k < 5; k++) p.stroke([[244, 410 + k * 44], [262, 410 + k * 44]], 4, "#f4f6fa"); g.restore();
    label(g, "चिसो", 222, 730, "#aee4ff", 62, "center", a * Math.min(1, c * 2)); }
  if ((st.light ?? 0) > 0.01) { const a = st.light; g.save(); g.globalAlpha = a; g.strokeStyle = "#e6f6ff"; g.lineWidth = 8; g.lineCap = "round"; g.beginPath(); g.moveTo(180, 320); g.lineTo(180, 225); g.moveTo(156, 250); g.lineTo(180, 225); g.lineTo(204, 250); g.stroke(); g.restore(); label(g, "हल्का", 205, 268, "#e6f6ff", 54, "left", a); }
};
// ================= "आखिर सुन किन घट्यो?" cast (appended after ice.js, same module scope) =================
// Generic people only: no real brands, banks, officials or flags. Adults only. No buy/sell advice anywhere.

const GOLDC = ["#fff2b0", "#f2c84a", "#c98a1e"];
const NUMF = (px) => `bold ${px}px ${DEVA}`;
const txt = (g, s, x, y, px, col, align = "center", stroke = null, sw = 0) => {
  g.save(); g.font = NUMF(px); g.textAlign = align; g.textBaseline = "middle";
  if (stroke) { g.lineJoin = "round"; g.lineWidth = sw; g.strokeStyle = stroke; g.strokeText(s, x, y); }
  g.fillStyle = col; g.fillText(s, x, y); g.restore();
};
POSES.shrug = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.25 * c.T.a + 16 * c.u), S[1] + 0.18 * c.HH], [c.tcx + s * (1.35 * c.T.a + 30 * c.u), S[1] - 0.12 * c.HH]], front: false }; });
POSES.clasp = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.1 * c.T.a + 4 * c.u), S[1] + 0.36 * c.HH], [c.tcx + s * 0.08 * c.T.a, c.chin + 0.3 * c.HH]], front: true }; });
POSES.lift = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.15 * c.T.a + 8 * c.u), S[1] + 0.1 * c.HH], [c.tcx + s * 0.4 * c.T.a, c.chin - 0.05 * c.HH]], front: true }; });

// ---------- props drawn in the hands ----------
const goldBar = (p, x, y, s) => { // trapezoid ingot centred at (x, y), s = scale (u)
  p.poly([[x - 26 * s, y + 9 * s], [x + 26 * s, y + 9 * s], [x + 19 * s, y - 9 * s], [x - 19 * s, y - 9 * s]], GOLDC[1], 2.4 * s);
  p.poly([[x - 19 * s, y - 9 * s], [x + 19 * s, y - 9 * s], [x + 15 * s, y - 13 * s], [x - 15 * s, y - 13 * s]], GOLDC[0], 2 * s);
  p.stroke([[x - 14 * s, y - 2 * s], [x - 4 * s, y - 2 * s]], 2 * s, "rgba(255,255,255,0.8)");
};
const marigold = (p, c, y0 = 0.08, drop = 0.42) => { const { tcx, T, chin, HH, u } = c, n = 15;
  for (let i = 0; i <= n; i++) { const t = i / n, x = tcx + (t - 0.5) * 1.5 * T.a, y = chin + y0 * HH + drop * HH * Math.sin(Math.PI * t);
    p.ell(x, y, 6.5 * u, 6.5 * u, i % 3 ? "#f29a1e" : "#f6c93a", 1.6 * u); } };
const necklace = (p, c, k = 1) => { const { tcx, T, chin, HH, u } = c, n = 11;
  p.arc(tcx, chin + 0.02 * HH, 0.55 * T.a, 0.22 * HH, 20, 160, 3 * u, GOLDC[2]);
  for (let i = 0; i <= n; i++) { const a = (20 + (140 * i) / n) * Math.PI / 180; p.ell(tcx + 0.55 * T.a * Math.cos(a), chin + 0.02 * HH + 0.22 * HH * Math.sin(a), 4.2 * u * k, 4.2 * u * k, GOLDC[1], 1.4 * u); }
  p.ell(tcx, chin + 0.26 * HH, 9 * u, 11 * u, GOLDC[1], 2 * u); p.ell(tcx, chin + 0.26 * HH, 4 * u, 5 * u, "#c8281e", 0); };
const sariDrape = (p, c, col, border = GOLDC[1]) => { const { tcx, T, chin, HH, u, torsoBot } = c;
  const pts = [[tcx + 0.55 * T.a, chin + 0.02 * HH], [tcx + 0.95 * T.a, chin + 0.12 * HH], [tcx - 0.55 * T.a, torsoBot - 0.05 * HH], [tcx - 0.95 * T.a, torsoBot - 0.2 * HH]];
  p.poly(pts, col, 2.5 * u); p.stroke([pts[1], pts[2]], 4 * u, border); };
const tie = (p, c) => { const { tcx, chin, HH, u } = c;
  p.poly([[tcx - 0.18 * 100 * u, chin + 0.01 * HH], [tcx, chin + 0.2 * HH], [tcx + 0.18 * 100 * u, chin + 0.01 * HH]], "#f4f2ec", 2 * u);
  p.poly([[tcx - 4 * u, chin + 0.04 * HH], [tcx + 4 * u, chin + 0.04 * HH], [tcx + 6 * u, chin + 0.36 * HH], [tcx, chin + 0.42 * HH], [tcx - 6 * u, chin + 0.36 * HH]], "#b8322c", 2 * u); };
const sweat = (p, c, k) => { const { cx, hc, W, HH, u } = c; for (const [dx, dy, s] of [[0.42, -0.25, 1], [-0.46, -0.1, 0.8], [0.5, 0.05, 0.7]]) {
  const x = cx + dx * W, y = hc + dy * HH + 10 * u * k; p.poly([[x, y - 12 * u * s], [x + 6 * u * s, y + 2 * u * s], [x, y + 8 * u * s], [x - 6 * u * s, y + 2 * u * s]], "#bfe6ff", 1.8 * u); } };
const handsMid = (c) => { const a = c.arms[0]?.pts[2], b = c.arms[1]?.pts[2]; return a && b ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] : [c.tcx, c.chin + 0.4 * c.HH]; };

// ---------- people ----------
/** generic person. o = outfit, st: { mode, phase, pose:[a,b,k], expr, blink, look, topi, bun, extra:[...], seed } */
export const drawPerson = (p, o, st = {}) => {
  const pose = st.pose ?? ["hang", "hang", 0], ex = st.extra ?? [];
  bodyFront(p, o, { mode: st.mode ?? "stand", phase: st.phase ?? 0, lift: 34, seed: st.seed ?? 500, expr: st.expr ?? "neutral", blink: st.blink ?? 0, look: st.look ?? 0, headTilt: st.headTilt ?? 0,
    armFn: armBlend(pose[0], pose[1], pose[2]),
    front: (c) => {
      if (ex.includes("sari")) sariDrape(p, c, st.sari ?? "#e8a21e");
      if (ex.includes("tie")) tie(p, c);
      if (ex.includes("necklace")) necklace(p, c, 1);
      if (ex.includes("garland")) marigold(p, c);
      const [hx, hy] = handsMid(c), u = c.u;
      if (ex.includes("dhol")) { p.poly([[hx - 46 * u, hy - 22 * u], [hx + 46 * u, hy - 22 * u], [hx + 46 * u, hy + 22 * u], [hx - 46 * u, hy + 22 * u]], "#b8322c", 2.5 * u);
        p.line([[hx - 40 * u, hy - 18 * u], [hx - 24 * u, hy + 18 * u], [hx - 8 * u, hy - 18 * u], [hx + 8 * u, hy + 18 * u], [hx + 24 * u, hy - 18 * u], [hx + 40 * u, hy + 18 * u]], "#f2ecdf", 2 * u, false);
        p.ell(hx - 46 * u, hy, 8 * u, 24 * u, "#f2e8d0", 2.5 * u); p.ell(hx + 46 * u, hy, 8 * u, 24 * u, "#f2e8d0", 2.5 * u); }
      if (ex.includes("horn")) { p.line([[hx - 4 * u, hy - 30 * u], [hx + 30 * u, hy - 4 * u]], GOLDC[1], 5 * u); p.ell(hx + 36 * u, hy + 2 * u, 12 * u, 14 * u, GOLDC[1], 2 * u, 0, 360, 40); }
      if (ex.includes("bar")) goldBar(p, hx, hy - 4 * u, 1.3 * u);
      if (ex.includes("bag")) { p.poly([[hx - 26 * u, hy + 22 * u], [hx + 26 * u, hy + 22 * u], [hx + 20 * u, hy - 14 * u], [hx + 8 * u, hy - 22 * u], [hx - 8 * u, hy - 22 * u], [hx - 20 * u, hy - 14 * u]], "#c8a46a", 2.5 * u);
        p.stroke([[hx - 9 * u, hy - 20 * u], [hx + 9 * u, hy - 20 * u]], 3 * u, "#7a5a2a"); txt(p.g, "रु", hx, hy + 6 * u, 22 * u, "#5a3a10"); }
      if (ex.includes("bagHand") && c.arms[1]) { const [bx, by0] = c.arms[1].pts[2], by = by0 + 18 * u;
        p.poly([[bx - 26 * u, by + 22 * u], [bx + 26 * u, by + 22 * u], [bx + 20 * u, by - 14 * u], [bx + 8 * u, by - 22 * u], [bx - 8 * u, by - 22 * u], [bx - 20 * u, by - 14 * u]], "#c8a46a", 2.5 * u);
        p.stroke([[bx - 9 * u, by - 20 * u], [bx + 9 * u, by - 20 * u]], 3 * u, "#7a5a2a"); txt(p.g, "रु", bx, by + 6 * u, 22 * u, "#5a3a10"); }
      if (ex.includes("coinbox")) { p.poly([[hx - 30 * u, hy - 16 * u], [hx + 30 * u, hy - 16 * u], [hx + 30 * u, hy + 14 * u], [hx - 30 * u, hy + 14 * u]], "#8a2a3a", 2.5 * u);
        for (let i = 0; i < 3; i++) p.ell(hx - 14 * u + i * 14 * u, hy - 18 * u, 8 * u, 4 * u, GOLDC[1], 1.6 * u); }
      if (ex.includes("necklaceHand")) { p.arc(hx, hy + 2 * u, 26 * u, 22 * u, 10, 170, 3 * u, GOLDC[2]);
        for (let i = 0; i <= 8; i++) { const a = (10 + 20 * i) * Math.PI / 180; p.ell(hx + 26 * u * Math.cos(a), hy + 2 * u + 22 * u * Math.sin(a), 3.6 * u, 3.6 * u, GOLDC[1], 1.2 * u); }
        p.ell(hx, hy + 27 * u, 7 * u, 8 * u, GOLDC[1], 1.6 * u); }
      if (st.phone && c.arms[1]) { const [px, py] = c.arms[1].pts[2];
        p.poly([[px - 13 * u, py - 32 * u], [px + 13 * u, py - 32 * u], [px + 13 * u, py + 6 * u], [px - 13 * u, py + 6 * u]], "#22222c", 2.5 * u);
        p.poly([[px - 9 * u, py - 28 * u], [px + 9 * u, py - 28 * u], [px + 9 * u, py + 2 * u], [px - 9 * u, py + 2 * u]], "#8fd4ff", 0); p.dot(px, py, 5.5 * u); }
    },
    headExtra: (c) => {
      if (st.bun) p.ell(c.cx + 0.42 * c.W, c.hc - 0.25 * c.HH, 22 * c.u, 20 * c.u, o.hair, 3 * c.u);
      if (st.topi) topi(p, c, st.topi);
      if (ex.includes("veil")) p.poly([[c.cx - 0.62 * c.W, c.hc + 0.1 * c.HH], [c.cx - 0.5 * c.W, c.crown - 0.04 * c.HH], [c.cx, c.crown - 0.12 * c.HH], [c.cx + 0.5 * c.W, c.crown - 0.04 * c.HH], [c.cx + 0.62 * c.W, c.hc + 0.1 * c.HH], [c.cx + 0.5 * c.W, c.crown + 0.12 * c.HH], [c.cx - 0.5 * c.W, c.crown + 0.12 * c.HH]], "rgba(214,40,50,0.92)", 2.5 * c.u);
      if (ex.includes("tika")) p.ell(c.cx, c.hc - 0.22 * c.HH, 3.5 * c.u, 5 * c.u, "#d0202a", 0);
      if (st.sweat) sweat(p, c, st.sweat);
    } });
};
// outfits
export const OUT = {
  keeper: { jacket: "#f2ecdf", pants: "#3a3f52", boots: "#3a2a22", skin: "#d9a57a", hat: "hair", hair: "#2a2424", moustache: "#2a1d18", build: "stout" },
  buyer: { jacket: "#3a6a8a", pants: "#2b2b38", boots: "#3a2a22", skin: "#e8b98e", hat: "hair", hair: "#1a1414" },
  mother: { jacket: "#2f7a5a", dress: "#2f7a5a", pants: "#2b2b38", boots: "#5a3b2a", skin: "#d9a57a", hat: "hair", hair: "#4a4040" },
  bride: { jacket: "#c8202e", dress: "#c8202e", pants: "#2b2b38", boots: "#5a3b2a", skin: "#f0c49c", hat: "hair", hair: "#1a1414" },
  sari1: { jacket: "#d0263a", dress: "#d0263a", pants: "#2b2b38", boots: "#5a3b2a", skin: "#e8b98e", hat: "hair", hair: "#1a1414" },
  sari2: { jacket: "#b8205e", dress: "#b8205e", pants: "#2b2b38", boots: "#5a3b2a", skin: "#c99067", hat: "hair", hair: "#1a1414" },
  band: { jacket: "#c8302e", pants: "#f2ecdf", boots: "#2a2024", skin: "#d9a57a", hat: "hair", hair: "#1a1414", buttons: "#e8c45a" },
  dhol: { jacket: "#f2ecdf", pants: "#f2ecdf", boots: "#3a2a22", skin: "#c99067", hat: "hair", hair: "#1a1414", moustache: "#2a1d18" },
  groom: { jacket: "#e8d8b0", pants: "#e8d8b0", boots: "#5a3b2a", skin: "#e8b98e", hat: "hair", hair: "#1a1414", buttons: "#c8a040" },
  suit: { jacket: "#2b2f3a", pants: "#2b2f3a", boots: "#1a1a20", skin: "#f0c49c", hat: "hair", hair: "#3a3030" },
  suit2: { jacket: "#3a3442", pants: "#3a3442", boots: "#1a1a20", skin: "#c99067", hat: "hair", hair: "#1a1414" },
  friendA: { jacket: "#2f6fb0", pants: "#34496e", boots: "#3a2a22", skin: "#e8b98e", hat: "hair", hair: "#1a1414" },
  friendB: { jacket: "#e07b2a", pants: "#3a3f52", boots: "#3a2a22", skin: "#d9a57a", hat: "hair", hair: "#1a1414" },
};
/** procession member i (cycled): returns [outfit, st extras] */
export const PROC = [
  [OUT.dhol, { pose: ["hold", "hold", 1], extra: ["dhol"], topi: "#2f3f6a", seed: 610 }],
  [OUT.band, { pose: ["hold", "hold", 1], extra: ["horn"], seed: 611 }],
  [OUT.sari1, { extra: ["sari", "garland"], bun: true, seed: 612, sari: "#e8a21e" }],
  [OUT.groom, { extra: ["garland", "tika"], topi: "#7a2f52", seed: 613 }],
  [OUT.band, { pose: ["hold", "hold", 1], extra: ["horn"], seed: 614 }],
  [OUT.sari2, { extra: ["sari", "garland"], bun: true, seed: 615, sari: "#f2c84a" }],
];

// ---------- the price board (1000 x 760) ----------
const OLD = "२,५७,६००", NEW = "२,४५,४००";
/** st: { flip 0..1 (old -> new, split-flap per digit), arrow 0..1 (slam), dip } */
export const drawPriceBoard = (p, st = {}) => {
  const g = p.g, flip = st.flip ?? 1, arrow = st.arrow ?? 0;
  p.poly([[0, 0], [1000, 0], [1000, 760], [0, 760]], "#6a4428", 0);
  p.poly([[26, 26], [974, 26], [974, 734], [26, 734]], "#1f1a22", 7);
  p.poly([[26, 26], [974, 26], [974, 150], [26, 150]], "#8a1e26", 7);
  txt(g, "आजको सुनको भाउ", 500, 92, 72, "#ffe9a8");
  txt(g, "छापावाल · प्रति तोला", 500, 212, 52, "rgba(240,232,214,0.85)");
  // split-flap tiles, the whole row (रु. + digits) centred on the board
  const chars = [...NEW], olds = [...OLD], n = chars.length, tw = 100, cw = 34, gap = 8, th = 190, y0 = 290, rw = 92;
  const widths = chars.map((c) => (c === "," ? cw : tw)), total = rw + widths.reduce((s, w) => s + w + gap, 0) - gap;
  let x = 500 - total / 2;
  txt(g, "रु.", x + rw / 2 - 6, y0 + th / 2 + 6, 66, "#f2e8d0"); x += rw;
  for (let i = 0; i < n; i++) {
    if (chars[i] === ",") { txt(g, ",", x + cw / 2, y0 + th * 0.8, 86, "#f2e8d0"); x += cw + gap; continue; }
    const ki = clamp(flip * 1.5 - (i / n) * 0.5, 0, 1), change = chars[i] !== olds[i];
    const showNew = !change || ki >= 0.5, sq = change ? Math.abs(1 - 2 * ki) : 1;
    p.poly([[x, y0], [x + tw, y0], [x + tw, y0 + th], [x, y0 + th]], "#2e2a32", 4);
    g.save(); g.translate(x + tw / 2, y0 + th / 2); g.scale(1, Math.max(0.04, sq)); txt(g, showNew ? chars[i] : olds[i], 0, 8, 146, showNew && change && flip > 0.02 ? "#ff6a4a" : "#ffe9a8"); g.restore();
    p.stroke([[x + 4, y0 + th / 2], [x + tw - 4, y0 + th / 2]], 4, "rgba(0,0,0,0.6)");
    x += tw + gap;
  }
  txt(g, "मंसिर ४, २०८३", 500, 590, 50, "rgba(240,232,214,0.72)");
  // the red down-arrow slams in at the right of the date line
  if (arrow > 0) { const a = Math.min(1, arrow), yo = (1 - a) * -240, sc = arrow > 1 ? 1 + 0.08 * (arrow - 1) : 1;
    g.save(); g.translate(845, 600 + yo); g.scale(0.6 * sc, 0.6 * sc);
    p.poly([[-38, -170], [38, -170], [38, -10], [86, -10], [0, 90], [-86, -10], [-38, -10]], "#e0302a", 8); g.restore(); }
};
/** "माग ↑" demand arrow (400 x 420) */
export const drawDemand = (p) => {
  p.poly([[110, 410], [290, 410], [290, 200], [370, 200], [200, 20], [30, 200], [110, 200]], "#2fae5a", 9);
  txt(p.g, "माग", 200, 318, 76, "#ffffff");
};

// ---------- the chalkboard chart (1000 x 900). k: line draws to today ----------
export const drawGoldChart = (p, k = 1) => {
  const g = p.g, chalk = "rgba(245,245,235,0.95)";
  p.poly([[0, 0], [1000, 0], [1000, 900], [0, 900]], "#8a5a32", 0);
  p.poly([[30, 30], [970, 30], [970, 870], [30, 870]], "#26392f", 6);
  txt(g, "सुन / तोला", 950, 92, 52, "rgba(245,245,235,0.75)", "right");
  const X0 = 110, X1 = 900, Y0 = 760, yv = (v) => Y0 - (v - 150000) / (360000 - 150000) * 560;
  p.stroke([[X0, 170], [X0, Y0], [X1 + 20, Y0]], 5, "rgba(245,245,235,0.6)");
  // schematic path: rise into the Magh peak, then a bumpy slide to today (only the two labelled points are data)
  const pts = [[X0, yv(205000)], [190, yv(240000)], [255, yv(339300)], [330, yv(286600)], [420, yv(300000)], [520, yv(275000)], [620, yv(285000)], [720, yv(268000)], [810, yv(257600)], [870, yv(245400)]];
  const N = pts.length - 1, upto = k * N, cut = []; for (let i = 0; i <= N; i++) { if (i <= upto) cut.push(pts[i]); else { const a = pts[i - 1], b = pts[i], t = upto - (i - 1); cut.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); break; } }
  // shaded drop (peak level down to the line), after the peak
  if (k > 0.25) { const sh = cut.filter((q) => q[0] >= 255); if (sh.length > 1) { const yP = yv(339300); p.poly([[255, yP], ...sh, [sh[sh.length - 1][0], yP]], "rgba(224,60,50,0.28)", 0);
    g.save(); g.setLineDash([14, 12]); p.stroke([[255, yP], [sh[sh.length - 1][0], yP]], 4, "rgba(245,245,235,0.55)"); g.restore(); } }
  p.stroke(cut, 10, "#ffcf4a");
  // peak flag
  const pk = [255, yv(339300)]; p.dot(pk[0], pk[1], 13, "#ffcf4a");
  p.stroke([[pk[0], pk[1]], [pk[0], pk[1] - 70]], 5, chalk); p.poly([[pk[0], pk[1] - 70], [pk[0] + 70, pk[1] - 56], [pk[0], pk[1] - 42]], "#e0302a", 3);
  txt(g, "३,३९,३००", pk[0] + 200, pk[1] - 50, 58, "#ffe9a8");
  txt(g, "माघ", pk[0], Y0 + 50, 50, chalk);
  if (k > 0.97) { const e = pts[N]; p.dot(e[0], e[1], 15, "#ff6a4a"); txt(g, "२,४५,४००", e[0] - 30, e[1] + 70, 58, "#ff8a6a"); }
  txt(g, "आज", 870, Y0 + 50, 50, chalk);
};

// ---------- globe (1000 x 1000). r 0..1 turns Nepal -> America; th 0..1 thread; us 0..1 skyline pop ----------
const landBlob = (p, cx, cy, rx, ry, seed, col) => { const pts = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, w = 1 + 0.18 * Math.sin(a * 3 + seed) + 0.1 * Math.sin(a * 5 + seed * 2); pts.push([cx + rx * w * Math.cos(a), cy + ry * w * Math.sin(a)]); } p.poly(pts, col, 0); };
export const drawGlobe = (p, st = {}) => {
  const g = p.g, r = st.r ?? 0, th = st.th ?? 0, us = st.us ?? 0, C = [500, 520], R = 400;
  const halo = g.createRadialGradient(C[0], C[1], R * 0.9, C[0], C[1], R * 1.2); halo.addColorStop(0, "rgba(120,190,255,0.35)"); halo.addColorStop(1, "rgba(120,190,255,0)"); g.fillStyle = halo; g.fillRect(0, 0, 1000, 1000);
  const disc = []; for (let i = 0; i < 72; i++) { const a = (i / 72) * Math.PI * 2; disc.push([C[0] + R * Math.cos(a), C[1] + R * Math.sin(a)]); }
  const oc = g.createRadialGradient(C[0] - 140, C[1] - 160, 40, C[0], C[1], R); oc.addColorStop(0, "#5fb0e8"); oc.addColorStop(1, "#1f5a9a");
  p.path(disc, true); g.fillStyle = oc; g.fill();
  // longitude position -> x on the disc (orthographic): lon in radians relative to the view centre
  const proj = (lon, lat) => [C[0] + R * Math.cos(lat) * Math.sin(lon), C[1] - R * Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
  const view = 0.05 + r * 0.95; // radians the globe has turned
  const pins = {};
  p.clip(disc, () => {
    const land = [[0.0, 0.42, 1.0, 0.5, 1], [-0.55, 0.3, 0.45, 0.35, 2], [0.35, -0.05, 0.4, 0.3, 3], [1.95, 0.5, 0.75, 0.45, 4], [2.25, -0.25, 0.35, 0.55, 5], [-1.2, -0.35, 0.4, 0.4, 6]];
    for (const [lon, lat, w, h, s] of land) { const [x, y, z] = proj(lon - view, lat); if (z < -0.1) continue; landBlob(p, x, y, R * w * 0.55 * Math.max(0.15, z), R * h * 0.55, s, "#5aa04a"); }
    for (let i = -3; i <= 3; i++) { const lon = i * 0.5 - (view % 0.5); const pts = []; for (let j = -10; j <= 10; j++) { const q = proj(lon, j * 0.15); if (q[2] > 0) pts.push([q[0], q[1]]); } if (pts.length > 1) p.stroke(pts, 2, "rgba(255,255,255,0.14)"); }
  });
  p.ell(C[0], C[1], R, R, null, 8);
  // Nepal (lon 0 in our frame) and the USA (lon 1.95)
  const np = proj(0.05 - view, 0.36), am = proj(1.9 - view, 0.52);
  if (np[2] > 0.05) pins.np = np; if (am[2] > 0.05) pins.am = am;
  if (pins.np && pins.am && th > 0) { const a = pins.np, b = pins.am, n = 30, pts = [];
    for (let i = 0; i <= n * th; i++) { const t = i / n; pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 230 * Math.sin(Math.PI * t)]); }
    if (pts.length > 1) { p.stroke(pts, 12, "rgba(255,220,120,0.4)"); p.stroke(pts, 5, "#ffd24a"); } }
  const pin = (q, label, col) => { p.stroke([[q[0], q[1]], [q[0], q[1] - 60]], 6, INK); p.ell(q[0], q[1] - 70, 22, 22, col, 5); txt(g, label, q[0], q[1] - 130, 56, "#ffffff", "center", "#14243a", 10); };
  if (pins.am && us > 0) { const k = Math.min(1, us), x = pins.am[0] - 10, y = pins.am[1] - 96;
    g.save(); g.translate(x, y); g.scale(0.62, 0.62 * k);
    for (const [dx, w, h] of [[-90, 40, 120], [-46, 36, 190], [-6, 44, 150], [42, 30, 230], [76, 40, 130]]) p.poly([[dx, 0], [dx + w, 0], [dx + w, -h], [dx, -h]], "#3a4a6a", 5);
    g.restore(); }
  if (pins.np) pin(pins.np, "नेपाल", "#e0302a");
  if (pins.am && us > 0) { const q = pins.am; p.stroke([[q[0], q[1]], [q[0], q[1] - 40]], 6, INK); p.ell(q[0], q[1] - 46, 18, 18, "#2f6fb0", 5);
    if (us > 0.3) txt(g, "USA", q[0], q[1] + 52, 60, "#ffffff", "center", "#14243a", 12); }
  // a pulse of light travelling along the thread
  if (pins.np && pins.am && th >= 1 && st.ph != null) { const a = pins.np, b = pins.am, t = st.ph;
    const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t - 230 * Math.sin(Math.PI * t);
    const gr = g.createRadialGradient(x, y, 0, x, y, 40); gr.addColorStop(0, "rgba(255,240,170,0.95)"); gr.addColorStop(1, "rgba(255,210,80,0)"); g.fillStyle = gr; g.fillRect(x - 40, y - 40, 80, 80); }
};

// ---------- the seesaw (1000 x 800). t: -1..1 (1 = "%" side up, gold side down) ----------
export const drawSeesaw = (p, st = {}) => {
  const g = p.g, t = st.t ?? 0, bars = st.bars ?? 6, ang = 0.26 * t, pv = [500, 600];
  p.poly([[430, 760], [570, 760], [500, 600]], "#8a6a4a", 7);
  g.save(); g.translate(pv[0], pv[1]); g.rotate(ang);
  p.poly([[-430, -16], [430, -16], [430, 16], [-430, 16]], "#c08a52", 7);
  // left: the big "%" block (ब्याजदर)
  p.poly([[-420, -16], [-250, -16], [-250, -186], [-420, -186]], "#2f6fb0", 7);
  txt(g, "%", -335, -110, 150, "#ffffff", "center", "#14305a", 10);
  // right: the gold pile
  const slots = [[260, -26], [320, -26], [380, -26], [290, -52], [350, -52], [320, -78]];
  for (let i = 0; i < Math.min(bars, slots.length); i++) goldBar(p, slots[i][0], slots[i][1] - 2, 1.15);
  g.restore();
  // labels follow the ends
  const L = [pv[0] - 335 * Math.cos(ang), pv[1] - 335 * Math.sin(ang) - 210], Rr = [pv[0] + 320 * Math.cos(ang), pv[1] + 320 * Math.sin(ang) - 150];
  txt(g, "ब्याजदर", L[0], L[1] - 50, 58, "#ffffff", "center", "#14243a", 10);
  txt(g, "सुन", Rr[0], Rr[1] - 20, 58, "#ffffff", "center", "#14243a", 10);
};
/** generic bank vault (700 x 800): columns, a "%" in the pediment, a "ब्याज" banner, round vault door */
export const drawVault = (p, open = 0) => {
  const g = p.g;
  p.poly([[60, 220], [350, 60], [640, 220]], "#e8e0cc", 7);
  txt(g, "%", 350, 165, 100, "#2f6fb0");
  p.poly([[50, 220], [650, 220], [650, 260], [50, 260]], "#d8cfb8", 6);
  for (let i = 0; i < 4; i++) { const x = 90 + i * 160; p.poly([[x, 260], [x + 40, 260], [x + 40, 700], [x, 700]], "#f2ecdf", 5); }
  p.poly([[40, 700], [660, 700], [660, 780], [40, 780]], "#cfc6ae", 6);
  p.ell(350, 520, 120, 120, "#8a9098", 8); p.ell(350, 520, 80, 80, "#a8aeb6", 5);
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + open * 2; p.stroke([[350, 520], [350 + 70 * Math.cos(a), 520 + 70 * Math.sin(a)]], 8, "#5a6068"); }
  p.ell(350, 520, 20, 20, "#5a6068", 4);
  p.poly([[160, 330], [540, 330], [540, 400], [160, 400]], "#2f6fb0", 5); txt(g, "ब्याज", 350, 368, 58, "#ffffff");
};
/** the gold bar character (800 x 640). tag 0..1 swings in; shrug 0..1 */
export const drawBarGuy = (p, st = {}) => {
  const g = p.g, tag = st.tag ?? 0, sh = st.shrug ?? 0, cx = 360, cy = 420;
  // arms (stick, shrug lifts the hands)
  for (const s of [-1, 1]) { const sx = cx + s * 210, sy = cy - 10, hx = cx + s * (300 + 20 * sh), hy = cy - 20 - 120 * sh;
    p.line([[sx, sy], [cx + s * 280, cy + 10 - 40 * sh], [hx, hy]], GOLDC[2], 14); p.ell(hx, hy, 20, 20, GOLDC[1], 6); }
  p.poly([[cx - 250, cy + 110], [cx + 250, cy + 110], [cx + 190, cy - 90], [cx - 190, cy - 90]], GOLDC[1], 9);
  p.poly([[cx - 190, cy - 90], [cx + 190, cy - 90], [cx + 150, cy - 140], [cx - 150, cy - 140]], GOLDC[0], 8);
  p.stroke([[cx - 160, cy - 50], [cx - 60, cy - 50]], 10, "rgba(255,255,255,0.8)");
  // face
  p.ell(cx - 70, cy + 10, 16, 22, INK, 0); p.ell(cx + 70, cy + 10, 16, 22, INK, 0);
  if (sh > 0.3) { p.arc(cx, cy + 75, 40, 10, 200, 340, 8); p.stroke([[cx - 100, cy - 40], [cx - 40, cy - 30]], 7); p.stroke([[cx + 100, cy - 40], [cx + 40, cy - 30]], 7); }
  else p.arc(cx, cy + 60, 34, 14, 20, 160, 8);
  // the "० ब्याज" tag on a string from the corner
  if (tag > 0) { const k = Math.min(1, tag), ang = (1 - k) * -1.2 + 0.12 * Math.sin(k * 6) * (1 - k);
    g.save(); g.translate(cx + 190, cy - 110); g.rotate(ang);
    p.stroke([[0, 0], [60, 90]], 5, INK);
    g.translate(60, 90); g.rotate(-0.15);
    p.poly([[-24, 0], [250, 0], [272, 60], [250, 120], [-24, 120]], "#fff6e0", 6); p.dot(-2, 60, 9, INK);
    txt(g, st.label ?? "शून्य ब्याज", 124, 64, st.label ? 64 : 54, "#c8281e"); g.restore(); }
};
/** coin slipping off (200 x 200) */
export const drawCoin = (p) => { p.ell(100, 100, 70, 70, GOLDC[1], 7); p.ell(100, 100, 46, 46, null, 4); txt(p.g, "रु", 100, 106, 54, GOLDC[2]); };
/** price tag (500 x 300). s 0..1 = smaller-and-green after the flip */
export const drawPriceTag = (p, k = 0) => {
  p.poly([[50, 30], [470, 30], [530, 150], [470, 270], [50, 270]], k > 0.5 ? "#dff6e4" : "#fff6e0", 7); p.dot(470, 150, 14, INK);
  if (k > 0.5) { txt(p.g, "सस्तो", 215, 152, 96, "#1f7a3a"); p.poly([[352, 82], [398, 82], [398, 160], [428, 160], [375, 222], [322, 160], [352, 160]], "#2fae5a", 5); }
  else txt(p.g, "महँगो", 250, 152, 96, "#b8281e");
};
/** sparkle burst (300 x 300) */
export const drawSpark = (p, t) => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r0 = 30 + 80 * t, r1 = r0 + 40 * (1 - t); p.stroke([[150 + r0 * Math.cos(a), 150 + r0 * Math.sin(a)], [150 + r1 * Math.cos(a), 150 + r1 * Math.sin(a)]], 9 * (1 - t) + 2, "#ffe27a"); } };

/** interest-rate gauge (800 x 1000). k 0..1 fill rises from 30% to 72%; fc 0..1 the dashed forecast line appears */
export const drawRateGauge = (p, st = {}) => {
  const g = p.g, k = st.k ?? 0, fc = st.fc ?? 0, X0 = 300, X1 = 500, T0 = 190, B0 = 800;
  p.poly([[40, 30], [760, 30], [760, 980], [40, 980]], "rgba(255,252,244,0.97)", 7);
  txt(g, "ब्याजदर", 400, 110, 78, "#1f3a6a");
  // tube + bulb
  p.poly([[X0, T0], [X1, T0], [X1, B0], [X0, B0]], "#eef2f6", 7);
  for (let i = 0; i <= 8; i++) { const y = B0 - 30 - i * 70; p.stroke([[X1, y], [X1 + (i % 2 ? 26 : 44), y]], 5, "#5a6a80"); }
  const lvl = 0.3 + 0.42 * k, yF = B0 - (B0 - T0) * lvl;
  p.poly([[X0 + 18, yF], [X1 - 18, yF], [X1 - 18, B0], [X0 + 18, B0]], "#2f6fb0", 0);
  p.ell(400, 880, 120, 90, "#2f6fb0", 7); txt(g, "%", 400, 888, 130, "#ffffff");
  // forecast: dashed line + "अनुमान"
  if (fc > 0) { const yT = B0 - (B0 - T0) * 0.72; g.save(); g.globalAlpha = Math.min(1, fc); g.setLineDash([22, 14]); p.stroke([[X0 - 70, yT], [X1 + 70, yT]], 7, "#e07b2a"); g.restore();
    g.save(); g.globalAlpha = Math.min(1, fc); txt(g, "अनुमान", 170, yT - 6, 52, "#a8470a"); g.restore(); }
  // green arrow rides the level
  if (k > 0.05) { const ay = yF + 10; g.save(); g.translate(650, ay); g.scale(0.7, 0.7);
    p.poly([[-40, 120], [40, 120], [40, 10], [90, 10], [0, -90], [-90, 10], [-40, 10]], "#2fae5a", 8); g.restore(); }
};
/** gold pile (700 x 640): n bars (0..10) + red price arrow */
export const drawGoldPile = (p, st = {}) => {
  const g = p.g, n = st.n ?? 10, ar = st.arrow ?? 0;
  const slots = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - r; i++) slots.push([140 + i * 140 + r * 70, 590 - r * 64]);
  for (let i = 0; i < Math.min(n, slots.length); i++) goldBar(p, slots[i][0], slots[i][1], 2.6);
  txt(g, "सुन", 350, 250, 90, "#7a4a0a");
  if (ar > 0) { const a = Math.min(1, ar); g.save(); g.translate(600, 200 - (1 - a) * 140); g.globalAlpha = a; g.scale(0.7, 0.7);
    p.poly([[-38, -170], [38, -170], [38, -10], [86, -10], [0, 90], [-86, -10], [-38, -10]], "#e0302a", 8); g.restore(); }
};
/** soft radial light (400 x 400) for additive glows */
export const drawSoftGlow = (p, col = "255,220,150", a = 0.8) => { const g = p.g, gr = g.createRadialGradient(200, 200, 0, 200, 200, 200);
  gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(0.45, `rgba(${col},${a * 0.35})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(0, 0, 400, 400); };
/** marigold petal (100 x 100) */
export const drawPetal = (p, v = 0) => { p.ell(50, 50, 30, 18, v % 2 ? "#f6b52a" : "#f2861e", 4, 0, 360, 25); };
// ================= "के सुन फेरि दुई लाखभन्दा तल झर्ला?" cast (appended after gold.js, same module scope) =================
// Generic only: no real bank names or logos, no flags. No buy/sell advice. Every forecast is marked "अनुमान".

const RED2 = "#e0302a", GREEN2 = "#2fae5a", CHALK2 = "rgba(245,245,235,0.95)";
const upArrow2 = (p, x, y, s, col) => p.poly([[x - 38 * s, y + 120 * s], [x + 38 * s, y + 120 * s], [x + 38 * s, y + 10 * s], [x + 88 * s, y + 10 * s], [x, y - 90 * s], [x - 88 * s, y + 10 * s], [x - 38 * s, y + 10 * s]], col, 8 * s);
const downArrow2 = (p, x, y, s, col) => p.poly([[x - 38 * s, y - 120 * s], [x + 38 * s, y - 120 * s], [x + 38 * s, y - 10 * s], [x + 88 * s, y - 10 * s], [x, y + 90 * s], [x - 88 * s, y - 10 * s], [x - 38 * s, y - 10 * s]], col, 8 * s);
const dashed2 = (p, pts, w, col, d = [22, 14]) => { p.g.save(); p.g.setLineDash(d); p.stroke(pts, w, col); p.g.restore(); };

// ---------- the price board v2 (1000 x 760) ----------
// st: { flip 0..1 (२,४५,४०० -> २,४२,६००), choice 0..1 (whole board flips to the "तल / माथि" card), hl 0 none / 1 तल / 2 माथि }
const OLD2 = "२,४५,४००", NEW2 = "२,४२,६००";
const boardPrice = (p, flip) => {
  const g = p.g;
  p.poly([[26, 26], [974, 26], [974, 734], [26, 734]], "#1f1a22", 7);
  p.poly([[26, 26], [974, 26], [974, 150], [26, 150]], "#8a1e26", 7);
  txt(g, "आजको सुनको भाउ", 500, 92, 72, "#ffe9a8");
  txt(g, "छापावाल · प्रति तोला", 500, 212, 52, "rgba(240,232,214,0.85)");
  const chars = [...NEW2], olds = [...OLD2], n = chars.length, tw = 100, cw = 34, gap = 8, th = 200, y0 = 300, rw = 92;
  const widths = chars.map((c) => (c === "," ? cw : tw)), total = rw + widths.reduce((s, w) => s + w + gap, 0) - gap;
  let x = 500 - total / 2;
  txt(g, "रु.", x + rw / 2 - 6, y0 + th / 2 + 6, 66, "#f2e8d0"); x += rw;
  for (let i = 0; i < n; i++) {
    if (chars[i] === ",") { txt(g, ",", x + cw / 2, y0 + th * 0.8, 86, "#f2e8d0"); x += cw + gap; continue; }
    const ki = clamp(flip * 1.5 - (i / n) * 0.5, 0, 1), change = chars[i] !== olds[i];
    const showNew = !change || ki >= 0.5, sq = change ? Math.abs(1 - 2 * ki) : 1;
    p.poly([[x, y0], [x + tw, y0], [x + tw, y0 + th], [x, y0 + th]], "#2e2a32", 4);
    g.save(); g.translate(x + tw / 2, y0 + th / 2); g.scale(1, Math.max(0.04, sq)); txt(g, showNew ? chars[i] : olds[i], 0, 8, 150, showNew && change && flip > 0.02 ? "#ff6a4a" : "#ffe9a8"); g.restore();
    p.stroke([[x + 4, y0 + th / 2], [x + tw - 4, y0 + th / 2]], 4, "rgba(0,0,0,0.6)");
    x += tw + gap;
  }
  // small "down today" marker under the digits
  txt(g, "आज  −२,८००", 500, 600, 54, "#ff8a6a");
};
const boardChoice = (p, hl) => {
  const g = p.g;
  p.poly([[26, 26], [974, 26], [974, 734], [26, 734]], "#1f1a22", 7);
  p.poly([[26, 26], [974, 26], [974, 150], [26, 150]], "#8a1e26", 7);
  txt(g, "तपाईंको अनुमान?", 500, 92, 70, "#ffe9a8");
  // two halves
  const half = (x0, lab, col, on, up) => {
    p.poly([[x0, 200], [x0 + 420, 200], [x0 + 420, 690], [x0, 690]], on ? (up ? "#1f6a3a" : "#8a2a26") : "#2e2a32", 5);
    if (on) { p.poly([[x0 - 6, 194], [x0 + 426, 194], [x0 + 426, 696], [x0 - 6, 696]], null, 0); g.save(); g.lineWidth = 12; g.strokeStyle = "#ffe27a"; g.strokeRect(x0 - 4, 196, 428, 498); g.restore(); }
    (up ? upArrow2 : downArrow2)(p, x0 + 210, 360, 0.95, col);
    txt(g, lab, x0 + 210, 600, 96, on ? "#ffffff" : "#f2e8d0");
  };
  half(60, "तल", RED2, hl === 1, false); half(520, "माथि", GREEN2, hl === 2, true);
  txt(g, "२ लाख", 500, 448, 44, "rgba(240,232,214,0.75)");
};
export const drawBoard2 = (p, st = {}) => {
  const g = p.g, flip = st.flip ?? 1, ch = st.choice ?? 0;
  p.poly([[0, 0], [1000, 0], [1000, 760], [0, 760]], "#6a4428", 0);
  const sq = Math.abs(1 - 2 * ch), face = ch < 0.5 ? 0 : 1;
  g.save(); g.translate(500, 380); g.scale(1, Math.max(0.03, sq)); g.translate(-500, -380);
  if (face === 0) boardPrice(p, flip); else boardChoice(p, st.hl ?? 0);
  g.restore();
};
/** chalk slate under the board (1000 x 300): the 2 lakh line */
export const drawGapSlate = (p, k = 1) => {
  const g = p.g;
  p.poly([[0, 40], [1000, 40], [1000, 280], [0, 280]], "#8a5a32", 0);
  p.poly([[16, 56], [984, 56], [984, 264], [16, 264]], "#26392f", 5);
  dashed2(p, [[60, 190], [60 + 600 * k, 190]], 9, CHALK2, [26, 16]);
  if (k > 0.6) { g.save(); g.globalAlpha = clamp((k - 0.6) / 0.3, 0, 1); txt(g, "२,००,०००", 830, 178, 80, "#ffe9a8"); g.restore(); }
  // the gap: a chalk double arrow up to the board
  p.stroke([[130, 172], [130, 78]], 7, CHALK2); p.stroke([[106, 102], [130, 72], [154, 102]], 7, CHALK2);
  txt(g, "?", 210, 128, 90, "#ffcf4a");
};
/** date tag on a string (420 x 300) */
export const drawDateTag = (p) => {
  const g = p.g;
  p.stroke([[210, 0], [210, 70]], 6, INK);
  p.poly([[40, 70], [380, 70], [380, 280], [40, 280]], "#fff6e0", 7); p.dot(210, 98, 12, INK);
  txt(g, "मंसिर ६", 210, 190, 92, "#8a1e26");
};

// ---------- thermometer (800 x 1000): sun / tola, today vs the 2 lakh line ----------
// st: { show 0..1 target line, red 0..1 the gap fills red and the level drains to the line, pct 0..1 the −१८% label }
export const drawThermo = (p, st = {}) => {
  const g = p.g, show = st.show ?? 1, red = st.red ?? 0, pct = st.pct ?? 0;
  p.poly([[30, 30], [770, 30], [770, 990], [30, 990]], "rgba(255,252,244,0.97)", 7);
  txt(g, "सुन / तोला", 400, 100, 70, "#7a4a0a");
  const X0 = 250, X1 = 370, T0 = 170, B0 = 760, yv = (v) => B0 - (v - 170000) / (260000 - 170000) * (B0 - T0);
  const yNow = yv(242600), yTgt = yv(200000), yLvl = yNow + (yTgt - yNow) * red;
  p.poly([[X0, T0], [X1, T0], [X1, B0], [X0, B0]], "#f4efe6", 7);
  // red ghost of the gap (what has to go)
  if (red > 0) { g.save(); g.globalAlpha = 0.85; p.poly([[X0 + 14, yNow], [X1 - 14, yNow], [X1 - 14, yLvl], [X0 + 14, yLvl]], "#f08070", 0); g.restore(); }
  p.poly([[X0 + 14, yLvl], [X1 - 14, yLvl], [X1 - 14, B0], [X0 + 14, B0]], GOLDC[1], 0);
  p.stroke([[X0 + 24, yLvl + 14], [X0 + 24, B0 - 10]], 8, "rgba(255,255,255,0.7)");
  p.ell(310, 820, 96, 82, GOLDC[1], 7); p.ell(285, 797, 26, 20, "rgba(255,255,255,0.7)", 0);
  p.poly([[X0, T0], [X1, T0], [X1, B0], [X0, B0]], null, 7);
  // today
  p.stroke([[X1, yNow], [X1 + 40, yNow]], 6, INK);
  txt(g, "आज २,४२,६००", X1 + 52, yNow, 50, "#5a3a10", "left");
  // the 2 lakh line (dashed2)
  if (show > 0) { g.save(); g.globalAlpha = Math.min(1, show); dashed2(p, [[X0 - 60, yTgt], [740, yTgt]], 7, "#e07b2a"); txt(g, "२,००,०००", X1 + 52, yTgt + 46, 50, "#a8470a", "left"); g.restore(); }
  // −१८% in the gap
  if (pct > 0) { const s = 0.6 + 0.4 * Math.min(1, pct); g.save(); g.globalAlpha = Math.min(1, pct * 1.5); g.translate(X1 + 190, (yNow + yTgt) / 2 + 6); g.scale(s, s);
    txt(g, "−१८%", 0, 0, 120, RED2); g.restore(); }
  txt(g, "अनुमान: डलर र भन्सार उस्तै", 400, 950, 42, "#6a5a48");
};

// ---------- calendar (700 x 820). page: 0 अक्टोबर -> 1 नोभेम्बर -> 2 डिसेम्बर (fractional = a page flying off); us 0..1 "अमेरिका" pin ----------
const MONTHS = ["अक्टोबर", "नोभेम्बर", "डिसेम्बर"];
const calPage = (p, i) => { const g = p.g;
  p.poly([[40, 110], [660, 110], [660, 790], [40, 790]], "#fffaf0", 7);
  p.poly([[40, 110], [660, 110], [660, 250], [40, 250]], i === 2 ? "#c8281e" : "#3a6a8a", 7);
  txt(g, MONTHS[i], 350, 186, 82, "#ffffff");
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const x = 95 + c * 102, y = 300 + r * 110; p.poly([[x, y], [x + 76, y], [x + 76, y + 76], [x, y + 76]], "rgba(60,50,40,0.08)", 0); }
  txt(g, "२०२६", 350, 750, 44, "rgba(60,50,40,0.6)");
};
export const drawCalendar = (p, st = {}) => {
  const g = p.g, pg = clamp(st.page ?? 0, 0, 2), i = Math.floor(pg + 1e-6), fr = pg - i, us = st.us ?? 0, qk = st.q ?? 0;
  calPage(p, Math.min(2, i + (fr > 0 ? 1 : 0)));
  if (fr > 0 && i < 2) { g.save(); g.translate(350, 110); g.rotate(-1.6 * fr); g.translate(fr * 120, -fr * 260); g.globalAlpha = 1 - fr * 0.7; g.translate(-350, -110); calPage(p, i); g.restore(); }
  for (let k = 0; k < 7; k++) { const x = 90 + k * 86; p.ell(x, 108, 14, 30, null, 6); }
  if (qk > 0) { const s = Math.min(1, qk); g.save(); g.translate(350, 500); g.scale(s, s); g.rotate(-0.12); drawQ(p, 0, -20, 330, RED2); g.restore(); }
  if (us > 0) { g.save(); g.globalAlpha = Math.min(1, us); p.poly([[400, 30], [690, 30], [690, 100], [400, 100]], "#2f6fb0", 6); txt(g, "अमेरिका", 545, 68, 52, "#ffffff"); g.restore(); }
};

// ---------- interest gauge v2 (800 x 1000): "अमेरिकी ब्याजदर", dashed2 "अनुमान" line pointing to "डिसेम्बर" ----------
export const drawRateGauge2 = (p, st = {}) => {
  const g = p.g, k = st.k ?? 0, fc = st.fc ?? 0, X0 = 300, X1 = 500, T0 = 190, B0 = 800;
  p.poly([[40, 30], [760, 30], [760, 980], [40, 980]], "rgba(255,252,244,0.97)", 7);
  txt(g, "अमेरिकी ब्याजदर", 400, 110, 66, "#1f3a6a");
  p.poly([[X0, T0], [X1, T0], [X1, B0], [X0, B0]], "#eef2f6", 7);
  for (let i = 0; i <= 8; i++) { const y = B0 - 30 - i * 70; p.stroke([[X1, y], [X1 + (i % 2 ? 26 : 44), y]], 5, "#5a6a80"); }
  const lvl = 0.3 + 0.42 * k, yF = B0 - (B0 - T0) * lvl;
  p.poly([[X0 + 18, yF], [X1 - 18, yF], [X1 - 18, B0], [X0 + 18, B0]], "#2f6fb0", 0);
  p.ell(400, 880, 120, 90, "#2f6fb0", 7); txt(g, "%", 400, 888, 130, "#ffffff");
  if (fc > 0) { const yT = B0 - (B0 - T0) * 0.72; g.save(); g.globalAlpha = Math.min(1, fc); dashed2(p, [[X0 - 60, yT], [X1 + 60, yT]], 7, "#e07b2a");
    txt(g, "डिसेम्बर", 150, yT - 44, 46, "#a8470a"); txt(g, "अनुमान", 150, yT + 30, 42, "#a8470a"); g.restore(); }
  if (k > 0.05) { g.save(); g.translate(650, yF + 10); g.scale(0.7, 0.7); upArrow2(p, 0, 0, 1, GREEN2); g.restore(); }
};

// ---------- placard "२०२७ ↑" (500 x 640) ----------
export const drawSign = (p) => {
  const g = p.g;
  p.poly([[236, 330], [264, 330], [264, 640], [236, 640]], "#8a6a4a", 5);
  p.poly([[30, 40], [470, 40], [470, 360], [30, 360]], "#e8f6ea", 8);
  txt(g, "२०२७", 190, 210, 104, "#1f7a3a");
  g.save(); g.translate(395, 200); g.scale(0.62, 0.62); upArrow2(p, 0, 0, 1, GREEN2); g.restore();
};

// ---------- crystal ball on a stand (520 x 640). glow 0..1, num 0..1 shows "$6,000" ----------
export const drawCrystal = (p, st = {}) => {
  const g = p.g, gl = st.glow ?? 0.5, nm = st.num ?? 0, sw = st.sw ?? 0;
  const halo = g.createRadialGradient(260, 260, 60, 260, 260, 260); halo.addColorStop(0, `rgba(190,150,255,${0.55 * gl})`); halo.addColorStop(1, "rgba(190,150,255,0)"); g.fillStyle = halo; g.fillRect(0, 0, 520, 520);
  p.poly([[150, 560], [370, 560], [330, 460], [190, 460]], "#6a4a3a", 7);
  p.poly([[110, 630], [410, 630], [380, 560], [140, 560]], "#4a3428", 7);
  const gr = g.createRadialGradient(220, 210, 20, 260, 260, 190); gr.addColorStop(0, "#f4eaff"); gr.addColorStop(0.5, "#b89af0"); gr.addColorStop(1, "#5a3aa8");
  g.beginPath(); g.arc(260, 270, 185, 0, Math.PI * 2); g.fillStyle = gr; g.fill();
  for (let i = 0; i < 3; i++) { const a = sw + i * 2.1; p.arc(260, 270, 120 - i * 25, 70 - i * 15, (a * 57) % 360, (a * 57) % 360 + 140, 6, "rgba(255,255,255,0.45)"); }
  p.ell(260, 270, 185, 185, null, 8);
  p.ell(195, 190, 40, 26, "rgba(255,255,255,0.75)", 0, 0, 360, -30);
  if (nm > 0) { g.save(); g.globalAlpha = Math.min(1, nm); txt(g, "$6,000", 260, 285, 92, "#ffffff", "center", "#3a1a7a", 10); g.restore(); }
};

// ---------- the forecast chart (1000 x 900). fk 0..1 dashed2 forecast line; rk 0..1 the real line ----------
export const drawForecast = (p, st = {}) => {
  const g = p.g, fk = st.fk ?? 0, rk = st.rk ?? 0;
  p.poly([[0, 0], [1000, 0], [1000, 900], [0, 900]], "#8a5a32", 0);
  p.poly([[30, 30], [970, 30], [970, 870], [30, 870]], "#26392f", 6);
  txt(g, "सुन $ / औंस · २०२६", 80, 92, 46, "rgba(245,245,235,0.75)", "left");
  const X0 = 110, X1 = 900, Y0 = 760, yv = (v) => Y0 - (v - 3000) / (6600 - 3000) * 590, xm = (m) => X0 + (m / 12) * (X1 - X0);
  p.stroke([[X0, 150], [X0, Y0], [X1 + 20, Y0]], 5, "rgba(245,245,235,0.6)");
  txt(g, "जनवरी", X0 + 30, Y0 + 50, 42, CHALK2);
  const part = (pts, k) => { const N = pts.length - 1, upto = k * N, out = []; for (let i = 0; i <= N; i++) { if (i <= upto) out.push(pts[i]); else { const a = pts[i - 1], b = pts[i], t = upto - (i - 1); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); break; } } return out; };
  // forecast: dashed2 from the year start to $6,000 at the year end
  const F = [[xm(0), yv(4350)], [xm(12), yv(6000)]], FF = []; for (let i = 0; i <= 20; i++) { const t = i / 20; FF.push([F[0][0] + (F[1][0] - F[0][0]) * t, F[0][1] + (F[1][1] - F[0][1]) * t]); }
  if (fk > 0) { const c = part(FF, fk); dashed2(p, c, 8, "#bfa0ff", [24, 16]);
    if (fk > 0.97) { const e = FF[20]; p.stroke([[e[0], e[1]], [e[0], e[1] - 80]], 5, CHALK2); p.poly([[e[0], e[1] - 80], [e[0] - 76, e[1] - 64], [e[0], e[1] - 48]], "#bfa0ff", 3);
      txt(g, "$6,000", e[0] - 60, e[1] - 128, 60, "#e2d4ff"); } }
  // real (schematic shape; only the end point is labelled): record in late January, then a long slide to today
  const R = [[xm(0), yv(4350)], [xm(0.6), yv(4900)], [xm(0.92), yv(5589)], [xm(1.6), yv(4900)], [xm(3), yv(5100)], [xm(4.5), yv(4700)], [xm(6), yv(4850)], [xm(7.5), yv(4300)], [xm(9), yv(4200)], [xm(10.2), yv(3800)], [xm(10.65), yv(3538)]];
  if (rk > 0) { const c = part(R, rk); p.stroke(c, 10, "#ffcf4a");
    if (rk > 0.98) { const e = R[R.length - 1]; p.dot(e[0], e[1], 16, "#ff6a4a"); txt(g, "$3,538", e[0] + 40, e[1] - 70, 60, "#ff8a6a"); } }
};

/** big "?" (500 x 640) with a soft glow */
export const drawBigQ = (p, col = "#ffcf4a") => { const g = p.g, gr = g.createRadialGradient(250, 330, 30, 250, 330, 250); gr.addColorStop(0, "rgba(255,220,120,0.5)"); gr.addColorStop(1, "rgba(255,220,120,0)"); g.fillStyle = gr; g.fillRect(0, 0, 500, 640); drawQ(p, 250, 300, 520, col); };
/** comment bubble (360 x 300) */
export const drawComment = (p) => { const g = p.g;
  p.poly([[30, 30], [330, 30], [330, 210], [130, 210], [70, 280], [86, 210], [30, 210]], "#ffffff", 8);
  for (let i = 0; i < 3; i++) p.dot(110 + i * 70, 120, 18, "#8a1e26"); };
// ================= "सुन अहिले किन्ने कि पर्खने?" cast (appended after gold2.js, same module scope) =================
// Generic only: no real bank names or logos. No buy/wait advice, no forecast from us. The current price is shown
// only as "−२४%" vs the record (the 19 Nov 2026 report), never as a figure.

const RED3 = "#e0302a", CHALK3 = "rgba(245,245,235,0.95)";
const dashed3 = (p, pts, w, col, d = [22, 14]) => { p.g.save(); p.g.setLineDash(d); p.stroke(pts, w, col); p.g.restore(); };
const DIG3 = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"], REC3 = "३,३९,३००";

// ---------- split-flap price board (1000 x 760) ----------
// st: { t spin clock (frames), settle 0..1 (digits land left to right on the record ३,३९,३००) }
export const drawBoard3 = (p, st = {}) => {
  const g = p.g, t = st.t ?? 0, settle = st.settle ?? 0;
  p.poly([[0, 0], [1000, 0], [1000, 760], [0, 760]], "#6a4428", 0);
  p.poly([[26, 26], [974, 26], [974, 734], [26, 734]], "#1f1a22", 7);
  p.poly([[26, 26], [974, 26], [974, 150], [26, 150]], "#8a1e26", 7);
  txt(g, "सुनको भाउ", 500, 92, 74, "#ffe9a8");
  txt(g, "छापावाल · प्रति तोला", 500, 212, 52, "rgba(240,232,214,0.85)");
  const chars = [...REC3], n = chars.length, tw = 100, cw = 34, gap = 8, th = 200, y0 = 300, rw = 92;
  const widths = chars.map((c) => (c === "," ? cw : tw)), total = rw + widths.reduce((s, w) => s + w + gap, 0) - gap;
  let x = 500 - total / 2, di = 0;
  txt(g, "रु.", x + rw / 2 - 6, y0 + th / 2 + 6, 66, "#f2e8d0"); x += rw;
  for (let i = 0; i < n; i++) {
    if (chars[i] === ",") { txt(g, ",", x + cw / 2, y0 + th * 0.8, 86, "#f2e8d0"); x += cw + gap; continue; }
    const ki = clamp(settle * 1.6 - (i / n) * 0.6, 0, 1);
    let ch, sq;
    if (ki >= 1) { ch = chars[i]; sq = 1; }
    else { const ph = t * (0.21 + 0.03 * di) + di * 0.37, fr = ph - Math.floor(ph); ch = DIG3[(((Math.floor(ph) * 7 + di * 3) % 10) + 10) % 10]; sq = Math.abs(1 - 2 * fr) * 0.85 + 0.15;
      if (ki > 0) { ch = ki > 0.5 ? chars[i] : ch; sq = Math.abs(1 - 2 * ki); } }
    p.poly([[x, y0], [x + tw, y0], [x + tw, y0 + th], [x, y0 + th]], "#2e2a32", 4);
    g.save(); g.translate(x + tw / 2, y0 + th / 2); g.scale(1, Math.max(0.04, sq)); txt(g, ch, 0, 8, 150, ki >= 1 ? "#ffe27a" : "#ffe9a8"); g.restore();
    p.stroke([[x + 4, y0 + th / 2], [x + tw - 4, y0 + th / 2]], 4, "rgba(0,0,0,0.6)");
    x += tw + gap; di++;
  }
};
/** chalk slate under the board (1000 x 300): a chalk line and a "?" (no numbers) */
export const drawSlate3 = (p) => {
  const g = p.g;
  p.poly([[0, 40], [1000, 40], [1000, 280], [0, 280]], "#8a5a32", 0);
  p.poly([[16, 56], [984, 56], [984, 264], [16, 264]], "#26392f", 5);
  dashed3(p, [[60, 190], [760, 190]], 9, CHALK3, [26, 16]);
  p.stroke([[130, 172], [130, 78]], 7, CHALK3); p.stroke([[106, 102], [130, 72], [154, 102]], 7, CHALK3);
  p.stroke([[300, 82], [300, 172]], 7, CHALK3); p.stroke([[276, 148], [300, 178], [324, 148]], 7, CHALK3);
  txt(g, "?", 870, 150, 130, "#ffcf4a");
};
/** a tag on a string (420 x 300) */
export const drawTag3 = (p, label = "रेकर्ड") => {
  const g = p.g;
  p.stroke([[210, 0], [210, 70]], 6, INK);
  p.poly([[30, 70], [390, 70], [390, 280], [30, 280]], "#fff6e0", 7); p.dot(210, 98, 12, INK);
  txt(g, label, 210, 192, 92, "#8a1e26");
};

// ---------- thermometer (800 x 1000): the record at the top, the latest report about 24% lower ----------
// st: { mark 0..1 the "पछिल्लो रिपोर्ट" line, drain 0..1 the level falls to it, pct 0..1 the −२४% label }
export const drawThermo3 = (p, st = {}) => {
  const g = p.g, mark = st.mark ?? 0, drain = st.drain ?? 0, pct = st.pct ?? 0;
  p.poly([[30, 30], [770, 30], [770, 990], [30, 990]], "rgba(255,252,244,0.97)", 7);
  txt(g, "सुन / तोला", 400, 100, 70, "#7a4a0a");
  const X0 = 190, X1 = 310, T0 = 170, B0 = 760, yv = (v) => B0 - (v - 160000) / (360000 - 160000) * (B0 - T0);
  const yRec = yv(339300), yNow = yv(339300 * (1 - 0.2408)), yLvl = yRec + (yNow - yRec) * drain;
  p.poly([[X0, T0], [X1, T0], [X1, B0], [X0, B0]], "#f4efe6", 7);
  if (drain > 0) { g.save(); g.globalAlpha = 0.85; p.poly([[X0 + 14, yRec], [X1 - 14, yRec], [X1 - 14, yLvl], [X0 + 14, yLvl]], "#f08070", 0); g.restore(); }
  p.poly([[X0 + 14, yLvl], [X1 - 14, yLvl], [X1 - 14, B0], [X0 + 14, B0]], GOLDC[1], 0);
  p.stroke([[X0 + 24, yLvl + 14], [X0 + 24, B0 - 10]], 8, "rgba(255,255,255,0.7)");
  p.ell(250, 820, 96, 82, GOLDC[1], 7); p.ell(225, 797, 26, 20, "rgba(255,255,255,0.7)", 0);
  p.poly([[X0, T0], [X1, T0], [X1, B0], [X0, B0]], null, 7);
  // the record
  p.stroke([[X1, yRec], [X1 + 40, yRec]], 6, INK);
  txt(g, "रेकर्ड", X1 + 54, yRec - 30, 50, "#5a3a10", "left");
  txt(g, "३,३९,३००", X1 + 54, yRec + 30, 54, "#5a3a10", "left");
  // the latest report (no figure, only the drop)
  if (mark > 0) { g.save(); g.globalAlpha = Math.min(1, mark); dashed3(p, [[X0 - 50, yNow], [740, yNow]], 7, "#e07b2a"); txt(g, "पछिल्लो रिपोर्ट", X1 + 54, yNow + 46, 46, "#a8470a", "left"); g.restore(); }
  if (pct > 0) { const s = 0.6 + 0.4 * Math.min(1, pct); g.save(); g.globalAlpha = Math.min(1, pct * 1.5); g.translate(X1 + 220, (yRec + yNow) / 2 + 10); g.scale(s, s);
    txt(g, "−२४%", 0, 0, 120, RED3); g.restore(); }
};

// ---------- chalk chart of what comes next (1000 x 900) ----------
// st: { rk 0..1 the past (solid), dot 0..1 "अहिले" point, up 0..1 dashed path up, dn 0..1 dashed path down, qk 0..1 "?" }
export const drawNext3 = (p, st = {}) => {
  const g = p.g, rk = st.rk ?? 0, dot = st.dot ?? 0, up = st.up ?? 0, dn = st.dn ?? 0, qk = st.qk ?? 0;
  p.poly([[0, 0], [1000, 0], [1000, 900], [0, 900]], "#8a5a32", 0);
  p.poly([[30, 30], [970, 30], [970, 870], [30, 870]], "#26392f", 6);
  txt(g, "सुनको भाउ", 80, 92, 48, "rgba(245,245,235,0.75)", "left");
  p.stroke([[100, 150], [100, 780], [930, 780]], 5, "rgba(245,245,235,0.55)");
  const part = (pts, k) => { const N = pts.length - 1, upto = k * N, out = []; for (let i = 0; i <= N; i++) { if (i <= upto) out.push(pts[i]); else { const a = pts[i - 1], b = pts[i], t = upto - (i - 1); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); break; } } return out; };
  const curve = (a, c, b, n = 24) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n; o.push([(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1]]); } return o; };
  const NOW = [540, 560];
  const R = [[120, 560], [170, 470], [215, 330], [250, 210], [290, 280], [330, 260], [370, 360], [410, 340], [450, 450], [490, 430], [NOW[0], NOW[1]]];
  if (rk > 0) p.stroke(part(R, rk), 10, "#ffcf4a");
  if (dot > 0) { const r = 16 + 10 * Math.max(0, Math.sin(dot * Math.PI)); p.dot(NOW[0], NOW[1], r, "#ff6a4a"); g.save(); g.globalAlpha = Math.min(1, dot * 2); txt(g, "अहिले", NOW[0] - 10, NOW[1] + 70, 48, CHALK3); g.restore(); }
  const Q = [840, 470];
  if (up > 0) dashed3(p, part(curve([NOW[0] + 16, NOW[1] - 10], [650, 420], [Q[0] - 60, 250]), up), 8, "#9fe0a8", [22, 14]);
  if (dn > 0) dashed3(p, part(curve([NOW[0] + 16, NOW[1] + 10], [650, 700], [Q[0] - 60, 720]), dn), 8, "#f2a08a", [22, 14]);
  if (qk > 0) { const s = Math.min(1.15, qk); g.save(); g.translate(Q[0], Q[1]); g.scale(s, s); g.rotate(0.06); drawQ(p, 0, -20, 260, "#ffcf4a"); g.restore(); }
};
// ================= "बालेन दिल्ली गए" cast (appended after gold3.js, same module scope) =================
// Rules (scripts/balen-india-visit.md, guides/sensitive-topics.md 3 + 6): the prime ministers and officials are FACELESS
// silhouettes with no names, no party symbols, no flags, no airline or brand marks. Maps are schematic: no border is drawn
// for the far-west corner, only a dashed zone with "?".

const smoothB = (t) => t * t * (3 - 2 * t);
const SILB = "#232838", SILH = "#2c3246", SILR = "rgba(150,160,190,0.55)", CREAMB = "#fbf6ea", INKB = "#2a2024";
const roundRectB = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const fillRR = (p, x, y, w, h, r, col, lw = 6, stroke = INKB) => { const g = p.g; roundRectB(g, x, y, w, h, r); g.fillStyle = col; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = stroke; g.stroke(); } };
const arrowHeadB = (p, x, y, ang, s, col) => { const c = Math.cos(ang), sn = Math.sin(ang), pt = (u, v) => [x + u * c - v * sn, y + u * sn + v * c];
  p.poly([pt(0, 0), pt(-40 * s, -22 * s), pt(-40 * s, 22 * s)], col, 4 * s); };
const partB = (pts, k) => { const N = pts.length - 1, upto = k * N, out = []; for (let i = 0; i <= N; i++) { if (i <= upto) out.push(pts[i]); else { const a = pts[i - 1], b = pts[i], t = upto - (i - 1); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); break; } } return out; };

// ---------- faceless silhouette (600 x 1000), standing. st: { side 1 = reach to the right / -1 left, reach 0..1, shake (px), file } ----------
export const drawSilB = (p, st = {}) => {
  const g = p.g, s = st.side ?? 1, k = st.reach ?? 0, sh = st.shake ?? 0, cx = 300;
  // legs
  p.poly([[cx - 92, 700], [cx - 12, 700], [cx - 22, 975], [cx - 92, 975]], SILB, 0); p.poly([[cx + 12, 700], [cx + 92, 700], [cx + 92, 975], [cx + 22, 975]], SILB, 0);
  p.poly([[cx - 104, 960], [cx - 18, 960], [cx - 12, 992], [cx - 110, 992]], "#151822", 0); p.poly([[cx + 18, 960], [cx + 104, 960], [cx + 110, 992], [cx + 12, 992]], "#151822", 0);
  // far arm (hangs)
  p.line([[cx - s * 128, 430], [cx - s * 150, 560], [cx - s * 140, 690]], SILB, 46);
  // torso (suit) with a faint shirt V and lapels (no tie colour, no badge)
  p.poly([[cx - 140, 410], [cx + 140, 410], [cx + 118, 720], [cx - 118, 720]], SILB, 0);
  p.poly([[cx - 34, 410], [cx + 34, 410], [cx, 500]], "#d8dce6", 0);
  p.stroke([[cx - 40, 410], [cx - 6, 520], [cx - 30, 600]], 5, SILR); p.stroke([[cx + 40, 410], [cx + 6, 520], [cx + 30, 600]], 5, SILR);
  // head: bean shape, no face
  p.ell(cx, 250, 118, 138, SILH, 0); p.ell(cx, 392, 52, 30, SILH, 0);
  g.save(); g.globalAlpha = 0.6; p.arc(cx, 250, 118, 138, 200, 320, 7, SILR); g.restore();
  // near arm: hang -> reach out to the side
  const hx = cx + s * (150 + 128 * k), hy = 690 - 190 * k + sh, ex = cx + s * (150 + 70 * k), ey = 560 - 70 * k;
  p.line([[cx + s * 128, 430], [ex, ey], [hx, hy]], SILB, 46);
  p.ell(hx, hy, 26, 24, SILH, 0);
  if (st.file) { fillRR(p, hx - 70, hy - 50, 120, 90, 8, "#e8c96a", 5); p.stroke([[hx - 56, hy - 20], [hx + 30, hy - 20]], 4, "rgba(80,60,20,0.5)"); }
};

// ---------- generic airliner, side view (1600 x 560), nose to the right. st: { gear 0..1, stairs 0..1 } ----------
export const drawPlaneB = (p, st = {}) => {
  const g = p.g, gear = st.gear ?? 1, stairs = st.stairs ?? 0;
  // tail fin + stabiliser
  p.poly([[110, 250], [180, 40], [290, 40], [330, 250]], "#e9ecf0", 6); p.poly([[60, 300], [260, 290], [250, 320], [70, 324]], "#d8dce2", 5);
  p.stroke([[190, 70], [300, 230]], 18, "#3a8a8a");
  // fuselage
  g.save(); roundRectB(g, 100, 220, 1420, 150, 75); g.fillStyle = "#f6f6f2"; g.fill(); g.lineWidth = 7; g.strokeStyle = INKB; g.stroke(); g.restore();
  p.poly([[1440, 225], [1560, 285], [1560, 310], [1440, 368]], "#f6f6f2", 0);
  g.save(); g.beginPath(); g.moveTo(1440, 222); g.quadraticCurveTo(1590, 250, 1580, 300); g.quadraticCurveTo(1570, 360, 1440, 370); g.fillStyle = "#f6f6f2"; g.fill(); g.lineWidth = 7; g.strokeStyle = INKB; g.stroke(); g.restore();
  p.stroke([[150, 330], [1500, 330]], 14, "#3a8a8a");
  p.poly([[1470, 258], [1540, 272], [1548, 290], [1476, 288]], "#2f3f52", 3);
  for (let i = 0; i < 22; i++) p.ell(380 + i * 46, 280, 11, 14, "#3a4a5e", 0);
  // door (front)
  fillRR(p, 1340, 245, 54, 98, 10, "#e2e6ea", 4);
  // wing + engine
  p.poly([[640, 330], [900, 330], [760, 430], [600, 430]], "#cfd4da", 6);
  g.save(); roundRectB(g, 700, 380, 170, 60, 30); g.fillStyle = "#dfe3e8"; g.fill(); g.lineWidth = 6; g.strokeStyle = INKB; g.stroke(); g.restore(); p.ell(866, 410, 10, 26, "#3a4a5e", 0);
  // gear
  if (gear > 0.05) { const L = 130 * gear;
    for (const x of [560, 1330]) { p.stroke([[x, 368], [x, 368 + L - 30]], 12, "#5a5a62"); p.ell(x - 18, 368 + L - 22, 24, 24, "#2a2a30", 4); p.ell(x + 18, 368 + L - 22, 24, 24, "#2a2a30", 4); } }
  // mobile stairs to the door
  if (stairs > 0.02) { g.save(); g.globalAlpha = Math.min(1, stairs * 2);
    p.poly([[1300, 340], [1394, 340], [1560, 540], [1400, 540]], "#e8e2d2", 5);
    for (let i = 1; i < 8; i++) { const t = i / 8; p.stroke([[1300 + 100 * t, 340 + 200 * t], [1394 + 166 * t, 340 + 200 * t]], 4, "rgba(60,50,40,0.5)"); }
    p.stroke([[1394, 300], [1560, 500]], 6, "#8a8a90"); g.restore(); }
};

// ---------- ticket counter booth (900 x 900) ----------
export const drawBoothB = (p) => {
  const g = p.g;
  p.poly([[40, 120], [860, 120], [820, 40], [80, 40]], "#3a6a8a", 6);
  fillRR(p, 70, 120, 760, 760, 6, "#efe6d4", 6);
  fillRR(p, 160, 150, 580, 110, 10, "#2a3a5a", 5); txt(g, "टिकट काउन्टर", 450, 208, 64, "#f2e2b0");
  fillRR(p, 170, 300, 560, 320, 12, "#bcd6e6", 6);
  p.ell(450, 430, 70, 80, "#d9a57a", 5); p.poly([[360, 620], [540, 620], [520, 520], [380, 520]], "#3a6a8a", 5);
  fillRR(p, 110, 620, 680, 60, 6, "#8a6a4a", 5);
};
/** a small team counter board (600 x 420) */
export const drawCountB = (p, n = 0) => { const g = p.g;
  fillRR(p, 20, 20, 560, 380, 18, "#1f2a3a", 7); txt(g, "सरकारी टोली", 300, 100, 56, "#d8e2f0");
  txt(g, toNepB(n), 300, 260, 170, "#ffd25a"); };
const toNepB = (n) => String(n).replace(/[0-9]/g, (d) => "०१२३४५६७८९"[+d]);

// ---------- meeting (1000 x 820): two faceless silhouettes at the ends of a table; nod 0..1 ----------
export const drawMeetB = (p, st = {}) => {
  const g = p.g, nod = st.nod ?? 0;
  fillRR(p, 0, 0, 1000, 820, 0, "#efe3cc", 0);
  p.poly([[0, 0], [1000, 0], [1000, 300], [0, 300]], "#d9c7a6", 0);
  fillRR(p, 380, 70, 240, 170, 8, "#c9b48c", 5); p.ell(500, 155, 40, 50, "#9a7a4a", 0);
  const sil = (cx, dir, dy) => { p.poly([[cx - 120, 760], [cx + 120, 760], [cx + 100, 470], [cx - 100, 470]], SILB, 0);
    p.poly([[cx - 26, 470], [cx + 26, 470], [cx, 540]], "#d8dce6", 0);
    p.ell(cx + dir * 14, 370 + dy, 92, 108, SILH, 0); p.ell(cx, 462, 40, 22, SILH, 0); };
  sil(230, 1, 6 * Math.sin(nod * Math.PI * 2)); sil(770, -1, 6 * Math.sin(nod * Math.PI * 2 + 1.5));
  p.poly([[60, 600], [940, 600], [990, 760], [10, 760]], "#7a5236", 7);
  p.poly([[10, 760], [990, 760], [990, 800], [10, 800]], "#5a3a26", 5);
  for (const x of [330, 670]) { fillRR(p, x - 60, 640, 120, 70, 4, "#ffffff", 4); p.stroke([[x - 40, 660], [x + 40, 660]], 3, "rgba(0,0,0,0.3)"); p.stroke([[x - 40, 680], [x + 30, 680]], 3, "rgba(0,0,0,0.3)"); }
  for (const x of [440, 560]) { p.poly([[x - 16, 600], [x + 16, 600], [x + 12, 650], [x - 12, 650]], "rgba(200,230,250,0.9)", 4); }
};

// ---------- the eight MoU folders on a table, top view (1000 x 1100). st: { k: [8 x 0..1 slide-in], glow: [indices] } ----------
const ICONS_B = ["book", "shield", "leaf", "sat", "city", "people", "doc", "doc"];
const icoB = (p, kind, x, y) => { const g = p.g;
  if (kind === "book") { p.poly([[x - 60, y - 40], [x, y - 28], [x, y + 46], [x - 60, y + 34]], "#ffffff", 5); p.poly([[x + 60, y - 40], [x, y - 28], [x, y + 46], [x + 60, y + 34]], "#ffffff", 5); }
  if (kind === "shield") p.poly([[x, y - 56], [x + 50, y - 36], [x + 42, y + 20], [x, y + 56], [x - 42, y + 20], [x - 50, y - 36]], "#ffffff", 5);
  if (kind === "leaf") { p.ell(x, y, 34, 58, "#ffffff", 5, 0, 360, 35); p.stroke([[x - 26, y + 40], [x + 26, y - 40]], 4, INKB); }
  if (kind === "sat") { p.poly([[x - 18, y - 18], [x + 18, y - 18], [x + 18, y + 18], [x - 18, y + 18]], "#ffffff", 5); for (const s of [-1, 1]) p.poly([[x + s * 24, y - 12], [x + s * 70, y - 12], [x + s * 70, y + 12], [x + s * 24, y + 12]], "#bfe0ff", 4); p.stroke([[x, y - 18], [x, y - 46]], 4, INKB); p.dot(x, y - 50, 8, "#ffffff"); }
  if (kind === "city") { for (const [dx, h] of [[-40, 70], [0, 100], [40, 56]]) p.poly([[x + dx - 18, y + 46], [x + dx + 18, y + 46], [x + dx + 18, y + 46 - h], [x + dx - 18, y + 46 - h]], "#ffffff", 4); }
  if (kind === "people") { for (const dx of [-30, 30]) { p.ell(x + dx, y - 20, 18, 20, "#ffffff", 4); p.poly([[x + dx - 28, y + 46], [x + dx + 28, y + 46], [x + dx + 20, y + 6], [x + dx - 20, y + 6]], "#ffffff", 4); } }
  if (kind === "doc") { fillRR(p, x - 40, y - 52, 80, 104, 6, "#ffffff", 4); for (let i = 0; i < 4; i++) p.stroke([[x - 26, y - 30 + i * 20], [x + 26, y - 30 + i * 20]], 3, "rgba(0,0,0,0.35)"); }
};
const FCOL_B = ["#3a6a8a", "#8a2a3a", "#2f7a5a", "#5a4a9a", "#c87a2a", "#2a5a7a", "#6a6a72", "#7a5a3a"];
export const drawFoldersB = (p, st = {}) => {
  const g = p.g, K = st.k ?? Array(8).fill(1), glow = st.glow ?? [];
  p.poly([[0, 0], [1000, 0], [1000, 1100], [0, 1100]], "#8a5a36", 0);
  for (let i = 0; i < 14; i++) p.stroke([[0, 40 + i * 80], [1000, 30 + i * 80]], 3, "rgba(60,30,10,0.18)");
  for (let i = 0; i < 8; i++) {
    const c = i % 2, r = Math.floor(i / 2), k = K[i]; if (k <= 0) continue;
    const X = 90 + c * 450 + (1 - k) * 900, Y = 70 + r * 250, w = 380, h = 210, lit = glow.includes(i);
    if (lit) { g.save(); g.shadowColor = "rgba(255,220,120,0.95)"; g.shadowBlur = 40; fillRR(p, X - 6, Y - 6, w + 12, h + 12, 16, "#ffe27a", 0); g.restore(); }
    fillRR(p, X, Y - 26, 140, 40, 10, FCOL_B[i], 5);
    fillRR(p, X, Y, w, h, 14, FCOL_B[i], 6);
    icoB(p, ICONS_B[i], X + 110, Y + 105);
    txt(g, toNepB(i + 1), X + 300, Y + 110, 90, "rgba(255,255,255,0.85)");
  }
};

// ---------- coin piles (1000 x 1000). st: { grow 0..1, split 0..1, tag 0..1 } ----------
const pileB = (p, cx, base, n, w) => { for (let i = 0; i < n; i++) { const y = base - i * 22; p.ell(cx, y, w, w * 0.28, i % 2 ? "#f2c84a" : "#e8b83a", 4); } p.ell(cx, base - (n - 1) * 22, w, w * 0.28, "#fff2b0", 4); };
export const drawCoinsB = (p, st = {}) => {
  const g = p.g, gr = st.grow ?? 1, sp = st.split ?? 0, tg = st.tag ?? 0;
  fillRR(p, 20, 20, 960, 960, 24, "rgba(255,252,244,0.97)", 7);
  txt(g, "भारतले घोषणा गरेको सहयोग", 500, 90, 50, "#5a4a3a");
  const N = Math.max(1, Math.round(24 * gr)), base = 840;
  if (sp < 0.02) { pileB(p, 500, base, N, 170); if (gr > 0.6) { g.save(); g.globalAlpha = Math.min(1, (gr - 0.6) / 0.3); txt(g, "≈ २४,००० करोड", 500, base - N * 22 - 90, 80, "#7a4a0a"); g.restore(); } }
  else {
    const e = smoothB(Math.min(1, sp)), nS = Math.max(2, Math.round(N * 0.24)), nL = Math.max(2, N - nS);
    pileB(p, 500 - 270 * e, base, nS, 120); pileB(p, 500 + 120 * e, base, nL, 180);
    g.save(); g.globalAlpha = e; txt(g, "अनुदान ¼", 500 - 270 * e, base + 90, 60, "#2f7a5a"); txt(g, "ऋण ¾", 500 + 120 * e, base + 90, 66, "#c8281e"); g.restore();
    if (tg > 0) { const s = Math.min(1, tg); g.save(); g.translate(500 + 120 * e - 30, base - nL * 22 - 150); g.scale(s, s); g.rotate(0.12);
      fillRR(p, -10, -60, 240, 110, 14, "#fff1a8", 6); p.poly([[30, -50], [70, -50], [50, -6], [80, -6], [26, 46], [40, 4], [12, 4]], "#f2b51a", 4); txt(g, "ऊर्जा", 150, -4, 56, "#7a4a0a"); g.restore(); }
  }
};

// ---------- schematic map (1000 x 1000): Nepal (simplified, no far-west border), the air route ----------
// st: { route 0..1 one-way arrow draws, two 0..1 second arrowhead, tag 0..1 "२००९ देखि माग", tech 0..1 "प्राविधिक छलफल बाँकी" }
const NEPAL_B = [[230, 300], [330, 270], [450, 315], [560, 345], [680, 380], [800, 395], [905, 420], [915, 505], [800, 510], [690, 492], [560, 470], [440, 440], [330, 410], [235, 372]];
const mapBaseB = (p) => { const g = p.g;
  fillRR(p, 20, 20, 960, 960, 24, "#f4ecd8", 7);
  p.poly([[40, 40], [960, 40], [960, 260], [40, 260]], "#e6eef2", 0); txt(g, "चीन", 600, 150, 52, "rgba(60,70,90,0.55)");
  p.poly([[40, 260], [960, 260], [960, 960], [40, 960]], "#efe2c4", 0); txt(g, "भारत", 640, 820, 60, "rgba(90,70,40,0.55)");
  p.poly(NEPAL_B, "#f6d9a8", 0); p.line(NEPAL_B.slice(1).concat([NEPAL_B[NEPAL_B.length - 1]]), "#a8471a", 6, false);
  txt(g, "नेपाल", 820, 468, 40, "rgba(120,50,20,0.7)");
};
export const drawMapB = (p, st = {}) => {
  const g = p.g, r = st.route ?? 0, two = st.two ?? 0, tag = st.tag ?? 0, tech = st.tech ?? 0;
  mapBaseB(p);
  const LKO = [380, 700], BWA = [480, 452], KTM = [660, 418];
  const route = []; for (let i = 0; i <= 20; i++) { const t = i / 20; route.push([LKO[0] + (BWA[0] - LKO[0]) * t, LKO[1] + (BWA[1] - LKO[1]) * t]); }
  for (let i = 1; i <= 20; i++) { const t = i / 20; route.push([BWA[0] + (KTM[0] - BWA[0]) * t, BWA[1] + (KTM[1] - BWA[1]) * t - 40 * Math.sin(Math.PI * t)]); }
  const c = partB(route, r);
  if (r > 0) { p.stroke(c, 10, "#2f6fb0"); const e = c[c.length - 1], e0 = c[Math.max(0, c.length - 2)]; arrowHeadB(p, e[0], e[1], Math.atan2(e[1] - e0[1], e[0] - e0[0]), 1, "#2f6fb0"); }
  if (two > 0) { const s = Math.min(1.2, two); arrowHeadB(p, LKO[0], LKO[1], Math.atan2(LKO[1] - BWA[1], LKO[0] - BWA[0]), s, "#e07b2a"); }
  for (const [pt, name, dx, dy] of [[LKO, "लखनऊ", -10, 50], [BWA, "भैरहवा", -40, 52], [KTM, "काठमाडौं", 40, -46]]) { p.dot(pt[0], pt[1], 14, "#c8281e"); txt(g, name, pt[0] + dx, pt[1] + dy, 44, "#3a2a1a"); }
  if (tag > 0) { g.save(); g.globalAlpha = Math.min(1, tag); fillRR(p, 90, 560, 270, 90, 14, "#ffffff", 5); txt(g, "२००९ देखि माग", 225, 607, 42, "#5a3a1a"); g.restore(); }
  if (tech > 0) { g.save(); g.globalAlpha = Math.min(1, tech); fillRR(p, 300, 860, 520, 84, 14, "#fff1d6", 5); txt(g, "प्राविधिक छलफल बाँकी", 560, 904, 46, "#a8470a"); g.restore(); }
};
/** the far-west corner (1000 x 1000): a dashed zone (no border drawn), three names, "?" */
export const drawCornerB = (p, st = {}) => {
  const g = p.g, L = st.labels ?? [0, 0, 0], qk = st.q ?? 0;
  fillRR(p, 20, 20, 960, 960, 24, "#f4ecd8", 7);
  p.poly([[40, 40], [960, 40], [960, 300], [40, 300]], "#e6eef2", 0); p.poly([[40, 300], [960, 300], [960, 960], [40, 960]], "#efe2c4", 0);
  p.poly([[560, 300], [960, 360], [960, 960], [620, 960], [560, 620]], "#f6d9a8", 0); txt(g, "नेपाल", 790, 700, 60, "rgba(120,50,20,0.7)");
  g.save(); g.setLineDash([24, 16]); p.ell(400, 400, 250, 190, "rgba(224,123,42,0.12)", 8); g.restore();
  ["कालापानी", "लिपुलेक", "लिम्पियाधुरा"].forEach((n, i) => { if (L[i] > 0) { g.save(); g.globalAlpha = Math.min(1, L[i]); const s = 0.8 + 0.2 * Math.min(1, L[i]);
    g.translate(400, 300 + i * 90); g.scale(s, s); txt(g, n, 0, 0, 58, "#3a2a1a"); g.restore(); } });
  txt(g, "सुदूरपश्चिम कुना", 400, 700, 42, "rgba(90,70,40,0.6)");
  if (qk > 0) { const s = Math.min(1.15, qk); g.save(); g.translate(760, 300); g.scale(s, s); drawQ(p, 0, 0, 260, "#e0302a"); g.restore(); }
};

// ---------- the boundary file handed to two faceless officials (1000 x 900). st: { file 0..1 } ----------
export const drawSecB = (p, st = {}) => {
  const g = p.g, fk = st.file ?? 0;
  fillRR(p, 0, 0, 1000, 900, 0, "#e9e2d2", 0);
  for (const cx of [560, 800]) { p.poly([[cx - 110, 800], [cx + 110, 800], [cx + 92, 520], [cx - 92, 520]], SILB, 0); p.poly([[cx - 24, 520], [cx + 24, 520], [cx, 586]], "#d8dce6", 0); p.ell(cx, 420, 86, 100, SILH, 0); p.ell(cx, 512, 38, 20, SILH, 0); }
  p.poly([[380, 700], [990, 700], [990, 900], [380, 900]], "#7a5236", 6);
  fillRR(p, 470, 730, 420, 90, 12, "#1f2a3a", 5); txt(g, "परराष्ट्र सचिव", 680, 776, 54, "#f2e2b0");
  const x = 60 + 520 * smoothB(Math.min(1, fk)), y = 620 - 120 * Math.sin(Math.PI * Math.min(1, fk));
  fillRR(p, x, y - 70, 220, 150, 10, "#e8c96a", 6); fillRR(p, x, y - 96, 90, 34, 8, "#e8c96a", 5);
  txt(g, "सीमा", x + 110, y + 6, 52, "#5a3a10");
};

// ---------- receipt printer (800 x 1300). st: { len 0..1 paper out, tot 0..1 total line, qp question pulse } ----------
export const drawReceiptB = (p, st = {}) => {
  const g = p.g, len = st.len ?? 0, tot = st.tot ?? 0, qp = st.qp ?? 0;
  const H = 120 + 1000 * len;
  // paper
  g.save(); roundRectB(g, 170, 150, 460, H, 6); g.fillStyle = "#ffffff"; g.fill(); g.lineWidth = 5; g.strokeStyle = INKB; g.stroke(); g.restore();
  txt(g, "भ्रमण खर्च", 400, 210, 48, "#3a2a1a");
  const rows = Math.floor((H - 200) / 70);
  for (let i = 0; i < Math.min(rows, 10); i++) { const y = 290 + i * 70; p.stroke([[210, y], [420, y]], 8, "rgba(0,0,0,0.12)"); p.stroke([[480, y], [590, y]], 8, "rgba(0,0,0,0.12)"); }
  if (tot > 0) { const y = 150 + H - 90; g.save(); g.globalAlpha = Math.min(1, tot * 1.5); p.stroke([[200, y - 50], [600, y - 50]], 4, "rgba(0,0,0,0.4)");
    txt(g, "कुल खर्च:", 290, y, 52, "#3a2a1a"); const s = 1 + 0.12 * qp; g.translate(540, y); g.scale(s, s); txt(g, "?", 0, 0, 96, "#e0302a"); g.restore(); }
  // printer body on top
  fillRR(p, 80, 40, 640, 150, 26, "#3a3f4a", 7); fillRR(p, 150, 140, 500, 24, 8, "#1f2228", 4); p.dot(640, 90, 14, "#5ad06a");
};

// ---------- score card (1000 x 1000). st: { blink 0..1, sweep 0..1 } ----------
export const drawScoreB = (p, st = {}) => {
  const g = p.g, bl = st.blink ?? 1, sw = st.sweep ?? 0;
  fillRR(p, 20, 20, 960, 960, 30, "rgba(255,252,244,0.98)", 7);
  txt(g, "यो भ्रमण", 500, 130, 66, "#3a2a1a");
  fillRR(p, 250, 240, 500, 300, 26, "#1f2a3a", 7);
  if (bl > 0.5) p.stroke([[330, 470], [470, 470]], 14, "#ffd25a");
  txt(g, "/ १०", 600, 400, 110, "#f2e2b0");
  for (let i = 0; i <= 10; i++) { const x = 95 + i * 81, lit = Math.abs(sw * 10 - i) < 0.8;
    fillRR(p, x - 34, 640, 68, 90, 14, lit ? "#ffd25a" : "#efe6d4", 5); txt(g, toNepB(i), x, 688, 50, "#3a2a1a"); }
  txt(g, "कमेन्टमा लेख्नुहोस्", 500, 850, 56, "#a8470a");
};

// ---------- train, side view (2400 x 520), moving right ----------
export const drawTrainB = (p) => {
  const g = p.g;
  const car = (x, w, engine) => { fillRR(p, x, 120, w, 300, engine ? 60 : 24, engine ? "#b8322e" : "#2f6a8a", 7);
    p.stroke([[x + 10, 330], [x + w - 10, 330]], 16, "#f2e2b0");
    if (engine) { fillRR(p, x + w - 200, 160, 140, 100, 16, "#bcd6e6", 5); p.ell(x + w - 40, 300, 18, 18, "#ffe27a", 4);
      fillRR(p, x + 30, 165, w - 260, 110, 12, "#1f2a3a", 5); txt(g, "अयोध्या → जनकपुर", x + 30 + (w - 260) / 2, 222, 60, "#ffe27a"); }
    else for (let i = 0; i < Math.floor((w - 60) / 110); i++) fillRR(p, x + 40 + i * 110, 170, 80, 90, 10, "#bcd6e6", 4);
    for (const wx of [x + 80, x + 200, x + w - 200, x + w - 80]) p.ell(wx, 440, 46, 46, "#2a2a30", 5); };
  car(20, 760, false); car(800, 760, false); car(1580, 800, true);
  p.stroke([[780, 300], [800, 300]], 14, "#3a3a40"); p.stroke([[1560, 300], [1580, 300]], 14, "#3a3a40");
};
/** inauguration ribbon (1000 x 300). cut 0..1 */
export const drawRibbonB = (p, cut = 0) => {
  const g = p.g, c = smoothB(Math.min(1, cut));
  if (c < 0.02) { p.stroke([[20, 120], [980, 120]], 26, "#d0202a"); p.ell(470, 120, 44, 30, "#d0202a", 5); p.ell(530, 120, 44, 30, "#d0202a", 5); p.dot(500, 120, 16, "#a8141e"); }
  else { p.line([[20, 120], [260, 120 + 30 * c], [470 - 60 * c, 120 + 150 * c]], "#d0202a", 26); p.line([[980, 120], [740, 120 + 30 * c], [530 + 60 * c, 120 + 150 * c]], "#d0202a", 26); }
};

// ---------- the two prime ministers as respectful toon characters (user's choice, 2026-11-23; overrides the brief's
// faceless rule). Balen: black daura-suruwal + black coat + dark sunglasses + black dhaka topi. Modi: white hair and
// beard, rimless glasses, cream kurta + a muted sleeveless jacket (no party colour). Neutral expressions only.
const OUT_BALEN = { jacket: "#1c1c22", pants: "#202026", boots: "#141418", skin: "#c99067", hat: "hair", hair: "#141010", moustache: "#1a1414", build: "adult" };
const OUT_MODI = { jacket: "#f1ece0", pants: "#f1ece0", boots: "#5a3b2a", skin: "#c99067", hat: "hair", hair: "#ecebe6", moustache: "#f2f1ec", build: "stout" };
/** black dhaka topi: the usual topi shape, black dhaka cloth with a faint grey/white motif */
const topiBlackB = (p, c) => {
  const { cx, crown, HH, u } = c, yb = crown + 0.2 * HH, ht = 0.3 * HH;
  const pts = [[cx - 46 * u, yb], [cx + 46 * u, yb + 2 * u], [cx + 40 * u, yb - ht * 0.75], [cx - 36 * u, yb - ht]];
  p.poly(pts, "#141418", 0);
  p.clip(pts, () => { for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++)
    p.ell(cx - 46 * u + i * 12 * u + (j % 2) * 6 * u, yb - 4 * u - j * 9 * u, 2.6 * u, 2.6 * u, (i + j) % 3 ? "rgba(120,120,130,0.55)" : "rgba(235,235,240,0.45)", 0); });
  p.poly(pts, null, 2.6 * u);
};
export const drawLeaderB = (p, who, st = {}) => {
  const B = who === "balen", o = B ? OUT_BALEN : OUT_MODI, pose = st.pose ?? ["hang", "hang", 0];
  bodyFront(p, o, { mode: "stand", lift: 34, seed: st.seed ?? (B ? 801 : 802), expr: st.expr ?? "neutral", blink: B ? 0 : (st.blink ?? 0), look: st.look ?? 0, headTilt: 0,
    armFn: armBlend(pose[0], pose[1], pose[2]),
    front: (c) => { const { tcx, T, HH, u, chin, torsoBot } = c;
      if (B) { // daura's crossed front flap + the coat's lapels
        p.stroke([[tcx - 0.35 * T.a, chin + 0.08 * HH], [tcx + 0.3 * T.a, chin + 0.42 * HH]], 3 * u, "rgba(120,120,135,0.8)");
        p.dot(tcx + 0.3 * T.a, chin + 0.42 * HH, 3.5 * u, "#3a3a44");
        p.stroke([[tcx - 0.62 * T.a, chin + 0.02 * HH], [tcx - 0.42 * T.a, torsoBot - 0.05 * HH]], 3 * u, "rgba(150,150,165,0.7)");
        p.stroke([[tcx + 0.62 * T.a, chin + 0.02 * HH], [tcx + 0.42 * T.a, torsoBot - 0.05 * HH]], 3 * u, "rgba(150,150,165,0.7)");
      } else { // sleeveless jacket over the kurta
        for (const s of [-1, 1]) p.poly([[tcx + s * 0.98 * T.a, chin + 0.03 * HH], [tcx + s * 0.16 * T.a, chin + 0.06 * HH], [tcx + s * 0.1 * T.a, torsoBot + 0.02 * HH], [tcx + s * 0.92 * T.a, torsoBot + 0.02 * HH]], "#5c6a86", 2.2 * u);
        for (let i = 0; i < 4; i++) p.dot(tcx + 0.1 * T.a, chin + (0.14 + i * 0.1) * HH, 2.6 * u, "#d8c890");
      } },
    headExtra: (c) => { const { cx, hc, W, u } = c, ey = hc + 0.02 * W;
      if (B) { // dark sunglasses
        for (const s of [-1, 1]) { p.g.save(); p.g.beginPath(); p.g.roundRect(cx + s * 0.2 * W - 0.16 * W, ey - 0.1 * W, 0.32 * W, 0.2 * W, 0.05 * W); p.g.fillStyle = "#0e0e12"; p.g.fill(); p.g.lineWidth = 3 * u; p.g.strokeStyle = "#000"; p.g.stroke(); p.g.restore();
          p.stroke([[cx + s * 0.2 * W - 0.1 * W, ey - 0.05 * W], [cx + s * 0.2 * W - 0.02 * W, ey - 0.07 * W]], 2.5 * u, "rgba(255,255,255,0.45)"); }
        p.stroke([[cx - 0.04 * W, ey - 0.04 * W], [cx + 0.04 * W, ey - 0.04 * W]], 3 * u, "#000");
        for (const s of [-1, 1]) p.stroke([[cx + s * 0.36 * W, ey - 0.05 * W], [cx + s * 0.47 * W, ey - 0.07 * W]], 3 * u, "#000");
        // short, trimmed black beard along the jaw
        p.poly([[cx - 0.44 * W, hc + 0.06 * W], [cx - 0.38 * W, hc + 0.3 * W], [cx - 0.18 * W, hc + 0.45 * W], [cx, hc + 0.48 * W], [cx + 0.18 * W, hc + 0.45 * W], [cx + 0.38 * W, hc + 0.3 * W], [cx + 0.44 * W, hc + 0.06 * W], [cx + 0.36 * W, hc + 0.24 * W], [cx + 0.18 * W, hc + 0.36 * W], [cx, hc + 0.38 * W], [cx - 0.18 * W, hc + 0.36 * W], [cx - 0.36 * W, hc + 0.24 * W]], "#1a1414", 1.6 * u);
        topiBlackB(p, c);
      } else { // white beard + rimless glasses
        p.poly([[cx - 0.4 * W, hc + 0.2 * W], [cx - 0.34 * W, hc + 0.36 * W], [cx - 0.17 * W, hc + 0.47 * W], [cx, hc + 0.5 * W], [cx + 0.17 * W, hc + 0.47 * W], [cx + 0.34 * W, hc + 0.36 * W], [cx + 0.4 * W, hc + 0.2 * W], [cx + 0.22 * W, hc + 0.33 * W], [cx, hc + 0.36 * W], [cx - 0.22 * W, hc + 0.33 * W]], "#f2f1ec", 2 * u);
        for (const s of [-1, 1]) { p.g.save(); p.g.beginPath(); p.g.roundRect(cx + s * 0.2 * W - 0.14 * W, ey - 0.08 * W, 0.28 * W, 0.17 * W, 0.04 * W); p.g.lineWidth = 2 * u; p.g.strokeStyle = "rgba(90,90,100,0.75)"; p.g.stroke(); p.g.restore(); }
        p.stroke([[cx - 0.06 * W, ey - 0.03 * W], [cx + 0.06 * W, ey - 0.03 * W]], 2 * u, "rgba(90,90,100,0.75)");
      } } });
};
/** meeting room backdrop without people (1000 x 820) and the table in front (1000 x 300) */
export const drawRoomB = (p) => { fillRR(p, 0, 0, 1000, 820, 0, "#efe3cc", 0); p.poly([[0, 0], [1000, 0], [1000, 300], [0, 300]], "#d9c7a6", 0); fillRR(p, 380, 70, 240, 170, 8, "#c9b48c", 5); p.ell(500, 155, 40, 50, "#9a7a4a", 0); };
export const drawTableB = (p) => {
  p.poly([[60, 20], [940, 20], [990, 200], [10, 200]], "#7a5236", 7); p.poly([[10, 200], [990, 200], [990, 250], [10, 250]], "#5a3a26", 5);
  for (const x of [300, 700]) { fillRR(p, x - 60, 60, 120, 70, 4, "#ffffff", 4); p.stroke([[x - 40, 80], [x + 40, 80]], 3, "rgba(0,0,0,0.3)"); p.stroke([[x - 40, 100], [x + 30, 100]], 3, "rgba(0,0,0,0.3)"); }
  for (const x of [450, 550]) p.poly([[x - 16, 20], [x + 16, 20], [x + 12, 70], [x - 12, 70]], "rgba(200,230,250,0.9)", 4);
};

// ================= "मागेको मुन्द्रा-धाम्रा, पाएको कान्डला-पारादीप" cast (appended after balen.js, same module scope) =================
// Rules (scripts/nepaliport.md, guides/sensitive-topics.md 3 + 6): no real faces (officials = drawSilB), no logos (Adani, port
// authorities, parties), no flags. Ports are plain text labels + निजी / सरकारी tags. Map: coastline only, no borders; Nepal is a pin.
// The trader's line is labelled अनुमान. Visuals stay neutral (no smirks on silhouettes).

const INKP = "#2a2024", CREAMP = "#fbf6ea", ORGP = "#e07b2a", TEALP = "#2f7a5a", SLATEP = "#3a5a8a", REDP = "#c8323a", GREYP = "#9a948a";
const NEPN = (n) => String(n).replace(/[0-9]/g, (d) => "०१२३४५६७८९"[+d]);
const fitTxt = (g, s, x, y, px, col, maxW, align = "center") => { g.save(); let f = px; g.font = `bold ${f}px ${DEVA}`;
  while (g.measureText(s).width > maxW && f > 10) { f -= 2; g.font = `bold ${f}px ${DEVA}`; }
  g.textAlign = align; g.textBaseline = "middle"; g.fillStyle = col; g.fillText(s, x, y); g.restore(); };
const rrP = (p, x, y, w, h, r, col, lw = 6, stroke = INKP) => { const g = p.g; g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = col; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = stroke; g.stroke(); } };
const glowP = (g, x, y, r, rgb, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
const tickP = (p, x, y, s, k = 1, col = "#2f8a4a") => { const pts = [[x - 22 * s, y], [x - 6 * s, y + 18 * s], [x + 26 * s, y - 22 * s]];
  if (k <= 0) return; const L1 = Math.hypot(16, 18), L2 = Math.hypot(32, 40), t = k * (L1 + L2);
  const out = [pts[0]]; if (t <= L1) out.push([pts[0][0] + (pts[1][0] - pts[0][0]) * t / L1, pts[0][1] + (pts[1][1] - pts[0][1]) * t / L1]);
  else { out.push(pts[1]); const u = (t - L1) / L2; out.push([pts[1][0] + (pts[2][0] - pts[1][0]) * u, pts[1][1] + (pts[2][1] - pts[1][1]) * u]); }
  p.stroke(out, 10 * s, col); };
const crossP = (p, x, y, s, col = REDP) => { p.stroke([[x - 18 * s, y - 18 * s], [x + 18 * s, y + 18 * s]], 9 * s, col); p.stroke([[x + 18 * s, y - 18 * s], [x - 18 * s, y + 18 * s]], 9 * s, col); };
FACE.puzzled = { eye: ["dot", "dot"], brow: [-6, 1], mouth: "wave" };
FACE.curious = { eye: ["dot", "dot"], brow: [-6, -1], mouth: "o" };

// small bean head for the truck cab (cx, cy centre, r radius): skin, topi, eyes, brows, mouth
const miniHeadP = (p, cx, cy, r, st = {}) => {
  const lk = st.look ?? 0.3, ex = st.expr ?? "neutral";
  p.ell(cx, cy, r, r * 1.12, "#c99067", 5);
  // dhaka topi
  const yb = cy - r * 0.62, pts = [[cx - r * 0.78, yb], [cx + r * 0.78, yb + 3], [cx + r * 0.66, yb - r * 0.55], [cx - r * 0.6, yb - r * 0.64]];
  p.poly(pts, "#7a2f52", 4); p.clip(pts, () => { const cols = ["#e2b33c", "#2f7a5a", "#d4483c", "#f2ecdf"]; for (let i = 0; i < 10; i++) for (let j = 0; j < 3; j++) p.ell(cx - r * 0.8 + i * r * 0.18 + (j % 2) * r * 0.09, yb - r * 0.12 - j * r * 0.18, r * 0.05, r * 0.05, cols[(i + j) % 4], 0); });
  const ey = cy - r * 0.05, dx = r * 0.34, lx = lk * r * 0.12, ly = -Math.abs(lk) * r * 0.06 - (st.up ?? 0) * r * 0.08;
  for (const s of [-1, 1]) { p.ell(cx + s * dx, ey, r * 0.17, r * 0.19, "#ffffff", 3); p.dot(cx + s * dx + lx, ey + ly, r * 0.08); }
  const raise = ex === "puzzled" || ex === "curious" ? 1 : 0;
  p.stroke([[cx - dx - r * 0.17, ey - r * (0.34 + 0.12 * raise)], [cx - dx + r * 0.15, ey - r * (0.38 + 0.16 * raise)]], r * 0.08, "#1a1414");
  p.stroke([[cx + dx - r * 0.15, ey - r * 0.36], [cx + dx + r * 0.17, ey - r * 0.32]], r * 0.08, "#1a1414");
  p.stroke([[cx - r * 0.3, cy + r * 0.38], [cx + r * 0.3, cy + r * 0.36]], r * 0.12, "#2a1d18"); // moustache
  if (ex === "curious" || ex === "puzzled") p.ell(cx + r * 0.05, cy + r * 0.62, r * 0.1, r * 0.12, "#5a2a2a", 3); else p.stroke([[cx - r * 0.16, cy + r * 0.6], [cx + r * 0.16, cy + r * 0.58]], 4, INKP);
};

// ---------- Nepali truck, side view (1400 x 760), nose to the right. st: { spin, container, head:{expr, look, up}, lean } ----------
export const drawTruckP = (p, st = {}) => {
  const g = p.g, sp = st.spin ?? 0;
  // chassis
  p.poly([[110, 600], [1290, 600], [1290, 640], [110, 640]], "#2a2a30", 5);
  // cargo: painted wooden body or a container
  if (st.flatbed) {
    p.poly([[120, 560], [930, 560], [930, 600], [120, 600]], "#5a3a26", 6);
    for (const x of [130, 900]) p.poly([[x, 470], [x + 20, 470], [x + 20, 560], [x, 560]], "#3a3a40", 4);
  } else if (st.container) {
    const cc = st.container;
    p.poly([[120, 250], [930, 250], [930, 600], [120, 600]], cc, 7);
    for (let x = 150; x < 910; x += 34) p.stroke([[x, 268], [x, 584]], 5, "rgba(0,0,0,0.18)");
    p.stroke([[120, 262], [930, 262]], 6, "rgba(255,255,255,0.25)");
  } else {
    p.poly([[120, 300], [930, 300], [930, 600], [120, 600]], "#e05a2a", 7);
    p.poly([[120, 300], [930, 300], [930, 350], [120, 350]], "#f2c84a", 5);
    for (let i = 0; i < 9; i++) { const x = 170 + i * 88; p.ell(x, 325, 14, 14, ["#2f7a5a", "#c8202e", "#2f5f9e"][i % 3], 3); }
    for (let i = 0; i < 4; i++) { const x = 220 + i * 190; p.ell(x, 470, 46, 46, "#f6c93a", 4); p.ell(x, 470, 20, 20, "#c8202e", 3); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; p.ell(x + 62 * Math.cos(a), 470 + 62 * Math.sin(a), 10, 10, "#2f7a5a", 2); } }
    p.poly([[120, 560], [930, 560], [930, 600], [120, 600]], "#2f5f9e", 5);
    fitTxt(g, "शुभ यात्रा", 525, 580, 34, "#fbf6ea", 300);
  }
  // cab
  p.poly([[950, 610], [950, 290], [1150, 290], [1250, 420], [1290, 440], [1290, 610]], "#2f5f9e", 7);
  p.poly([[950, 250], [1150, 250], [1170, 290], [950, 290]], "#f2c84a", 6); // painted crown over the cab
  for (let i = 0; i < 5; i++) p.ell(985 + i * 40, 270, 9, 9, "#c8202e", 2);
  // window with the trader
  const win = [[985, 320], [1140, 320], [1225, 425], [985, 425]];
  p.poly(win, "#bfe0f0", 6);
  p.clip(win, () => miniHeadP(p, 1075 + (st.lean ?? 0) * 40, 392, 62, st.head ?? {}));
  p.poly([[1185, 470], [1285, 470], [1285, 520], [1185, 520]], "#f6e8b0", 4); // headlight panel
  p.ell(1268, 495, 16, 16, "#fff6c8", 3);
  p.stroke([[970, 470], [1150, 470]], 4, "rgba(0,0,0,0.3)");
  // tassels under the bumper
  for (let i = 0; i < 6; i++) p.stroke([[1170 + i * 20, 612], [1172 + i * 20, 642 + 4 * Math.sin(i + sp * 6)]], 5, ["#c8202e", "#f2c84a", "#2f7a5a"][i % 3]);
  // wheels
  for (const x of [270, 470, 1120]) { p.ell(x, 660, 74, 74, "#1e1e24", 6); p.ell(x, 660, 36, 36, "#9a9aa2", 4);
    for (let k = 0; k < 4; k++) { const a = sp * 6.283 + k * Math.PI / 2; p.stroke([[x, 660], [x + 30 * Math.cos(a), 660 + 30 * Math.sin(a)]], 6, "#5a5a62"); } }
};

// ---------- one signpost with two arrow boards (900 x 1400). st: { lit 0..1, barred 0..1 } ----------
const ARROW = (x0, y0, w, h, dir) => dir > 0 ? [[x0, y0], [x0 + w - 70, y0], [x0 + w, y0 + h / 2], [x0 + w - 70, y0 + h], [x0, y0 + h]] : [[x0 + 70, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0 + 70, y0 + h], [x0, y0 + h / 2]];
export const drawSignpostP = (p, st = {}) => {
  const g = p.g, lit = st.lit ?? 0, bar = st.barred ?? 1;
  if (lit > 0) glowP(g, 480, 560, 420, "255,214,120", 0.55 * lit);
  p.poly([[436, 140], [464, 140], [470, 1400], [430, 1400]], "#8a8a90", 5);
  // top board: asked ports, barred
  const A = ARROW(60, 170, 780, 230, -1);
  p.poly(A, "#2f6a4a", 7); p.poly(ARROW(78, 186, 744, 198, -1), null, 4);
  if (bar > 0) { g.save(); g.fillStyle = `rgba(30,30,36,${0.3 * Math.min(1, bar)})`; p.path(A, true); g.fill(); g.restore(); }
  fitTxt(g, "मुन्द्रा · धाम्रा", 548, 290, 88, "#e8e2d6", 540);
  if (bar > 0) { g.save(); g.globalAlpha = Math.min(1, bar);
    for (const [a, b] of [[[66, 186], [262, 394]], [[66, 394], [262, 186]]]) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L * 16, ny = dx / L * 16;
      const band = [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]];
      p.clip(band, () => { for (let i = -2; i < 22; i++) { const t0 = i / 20, t1 = (i + 0.5) / 20; g.fillStyle = i % 2 ? "#f4efe6" : "#d0323a";
        g.beginPath(); g.moveTo(a[0] + dx * t0 - nx * 2 + 40, a[1] + dy * t0 - ny * 2); g.lineTo(a[0] + dx * t1 - nx * 2 + 40, a[1] + dy * t1 - ny * 2); g.lineTo(a[0] + dx * t1 + nx * 2 - 40, a[1] + dy * t1 + ny * 2); g.lineTo(a[0] + dx * t0 + nx * 2 - 40, a[1] + dy * t0 + ny * 2); g.fill(); } });
      p.poly(band, null, 4); }
    g.restore(); }
  // bottom board: given ports, lit
  const B = ARROW(60, 470, 780, 230, 1);
  p.poly(B, lit > 0.5 ? "#3a8a5a" : "#2f6a4a", 7); p.poly(ARROW(78, 486, 744, 198, 1), null, 4);
  fitTxt(g, "कान्डला · पारादीप", 420, 590, 92, "#f4efe6", 620);
  // little lamp over the lower board
  p.poly([[300, 440], [540, 440], [520, 462], [320, 462]], "#4a4a50", 4);
  if (lit > 0) { g.save(); g.globalAlpha = lit; const gr = g.createLinearGradient(0, 462, 0, 700); gr.addColorStop(0, "rgba(255,236,170,0.55)"); gr.addColorStop(1, "rgba(255,236,170,0)"); g.fillStyle = gr; g.beginPath(); g.moveTo(320, 462); g.lineTo(520, 462); g.lineTo(780, 700); g.lineTo(90, 700); g.fill(); g.restore(); }
};

// ---------- desk: the 2019 paper + checklist + calendar (1500 x 1000). st: { tick, row2, pending, year, flip, dust, web } ----------
export const drawDeskP = (p, st = {}) => {
  const g = p.g;
  p.poly([[0, 0], [1500, 0], [1500, 1000], [0, 1000]], "#7a5236", 0);
  for (let i = 0; i < 14; i++) p.stroke([[0, 40 + i * 70 + 10 * Math.sin(i)], [1500, 52 + i * 70]], 3, "rgba(40,20,10,0.18)");
  // paper
  g.save(); g.translate(400, 520); g.rotate(-0.03); g.translate(-400, -520);
  p.poly([[110, 80], [700, 80], [700, 950], [110, 950]], "#fbf6ea", 6);
  fitTxt(g, "सम्झौता", 405, 180, 96, INKP, 520); fitTxt(g, "२०१९", 405, 280, 64, "#8a4a2a", 300);
  for (let i = 0; i < 4; i++) p.stroke([[170, 360 + i * 36], [640 - (i % 2) * 90, 360 + i * 36]], 8, "rgba(60,50,40,0.25)");
  // checklist
  rrP(p, 170, 520, 70, 70, 8, "#ffffff", 5); tickP(p, 205, 556, 1.3, st.tick ?? 0);
  fitTxt(g, "सहमति", 270, 556, 54, INKP, 360, "left");
  if ((st.row2 ?? 0) > 0) { g.save(); g.globalAlpha = Math.min(1, st.row2); rrP(p, 170, 640, 70, 70, 8, "#ffffff", 5); fitTxt(g, "कागजी काम", 270, 676, 54, INKP, 380, "left"); g.restore(); }
  // two signature squiggles, no names
  for (const x of [190, 450]) { p.stroke([[x, 905], [x + 40, 880], [x + 70, 912], [x + 110, 872], [x + 150, 905]], 6, "#2a3a6a"); p.stroke([[x - 10, 925], [x + 180, 925]], 3, "rgba(60,50,40,0.4)"); }
  const pend = st.pending ?? 0;
  if (pend > 0) { g.save(); g.translate(420, 790); g.rotate(-0.16); g.scale(pend, pend); rrP(p, -120, -46, 240, 92, 14, "rgba(200,50,58,0.10)", 8, REDP); fitTxt(g, "बाँकी", 0, 4, 60, REDP, 200); g.restore(); }
  // dust + cobweb
  const dust = st.dust ?? 0;
  if (dust > 0) { g.fillStyle = `rgba(150,140,125,${0.32 * dust})`; g.fillRect(110, 80, 590, 870);
    for (let i = 0; i < 160 * dust; i++) { const x = 115 + ((i * 97) % 580), y = 85 + ((i * 131) % 860); g.fillStyle = "rgba(120,110,100,0.5)"; g.beginPath(); g.arc(x, y, 2 + (i % 3), 0, 7); g.fill(); } }
  g.restore();
  const web = st.web ?? 0;
  if (web > 0) { g.save(); g.globalAlpha = web; g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 2.5; const ox = 110, oy = 80;
    for (let k = 0; k <= 6; k++) { const a = (k / 6) * Math.PI / 2; g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox + 260 * Math.cos(a), oy + 260 * Math.sin(a)); g.stroke(); }
    for (let r = 40; r < 260; r += 40) { g.beginPath(); for (let k = 0; k <= 6; k++) { const a = (k / 6) * Math.PI / 2, rr = r * (k % 2 ? 0.92 : 1); const x = ox + rr * Math.cos(a), y = oy + rr * Math.sin(a); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    g.restore(); }
  // calendar: the page for year-1 lifts away (bottom edge rising) and reveals this year underneath
  const cx = 1000, cy = 140, yr = st.year ?? 2019, fl = st.flip ?? 0;
  const face = (y) => {
    p.poly([[cx - 20, cy + 40], [cx + 440, cy + 40], [cx + 440, cy + 720], [cx - 20, cy + 720]], "#fbf6ea", 6);
    p.poly([[cx - 20, cy + 40], [cx + 440, cy + 40], [cx + 440, cy + 190], [cx - 20, cy + 190]], "#c8323a", 6);
    fitTxt(g, NEPN(y), cx + 210, cy + 400, 170, INKP, 400); fitTxt(g, "वर्ष", cx + 210, cy + 118, 62, "#fbf6ea", 300);
    const n = Math.max(0, Math.min(7, y - 2019)); for (let i = 0; i < n; i++) p.stroke([[cx + 40 + i * 52, cy + 560], [cx + 52 + i * 52, cy + 660]], 9, REDP); };
  face(yr);
  if (fl > 0 && fl < 1) { const hgt = 680 * (1 - fl), reg = [[cx - 26, cy + 34], [cx + 446, cy + 34], [cx + 446, cy + 40 + hgt], [cx - 26, cy + 40 + hgt]];
    p.clip(reg, () => face(yr - 1)); g.save(); g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(cx - 20, cy + 40 + hgt, 460, 14); g.restore(); p.stroke([[cx - 20, cy + 40 + hgt], [cx + 440, cy + 40 + hgt]], 5, INKP); }
  for (let i = 0; i < 6; i++) p.ell(cx + 30 + i * 74, cy + 40, 10, 22, null, 5);
};

// ---------- coastline map (1000 x 1760: map on top, the two state cards stacked below). Coast only, no borders; Nepal is a pin in the faded north. ----------
// st: { req 0..1 (dashed request lines), st 0..1 (state glows), swap 0..1, tagN, tagS (0..1.1 drop), card 0..1 }
const LL = (lon, lat) => [(lon - 66) * 38.5, 140 + (30 - lat) * 38.5];
const COAST = [[66, 25.3], [67, 24.8], [67.6, 24], [68.3, 23.6], [68.7, 23.2], [69.2, 22.85], [69.7, 22.75], [70, 22.85], [70.22, 23.02], [70.35, 22.85], [70, 22.6], [69.5, 22.45], [69.07, 22.4], [68.97, 22.2], [69.6, 21.6], [70.4, 20.9], [71, 20.7], [71.6, 20.95], [72.2, 21.5], [72.6, 22.25], [72.8, 21.7], [72.75, 21.1], [72.85, 20.2], [72.85, 19], [73.1, 18], [73.4, 16.8], [73.8, 15.5], [74.3, 14.3], [74.8, 12.9], [75.4, 11.8], [75.8, 11], [76.2, 10], [76.6, 8.9], [77.1, 8.3], [77.55, 8.08], [78.1, 8.7], [78.4, 9.3], [79.2, 9.3], [78.95, 9.75], [79.3, 10.3], [79.85, 10.3], [79.85, 11.5], [80.15, 12.5], [80.3, 13.3], [80.15, 14.5], [80.1, 15.4], [80.9, 15.8], [81.3, 16.35], [82.2, 16.6], [82.4, 17], [83.3, 17.65], [84.1, 18.3], [84.9, 19.2], [85.5, 19.7], [86.2, 19.95], [86.68, 20.25], [86.85, 20.55], [86.96, 20.8], [87.1, 21.3], [87.6, 21.65], [88.1, 21.75], [88.6, 21.6], [89.1, 21.75], [89.7, 22], [90.4, 22.2], [91, 22.6], [91.6, 22.4], [92, 21.4]].map(([a, b]) => LL(a, b));
const LANKA = [[79.9, 9.8], [80.3, 9.8], [81.2, 8.5], [81.8, 7.2], [81.6, 6.4], [80.6, 5.95], [80.05, 6.3], [79.85, 7.5], [79.7, 8.2]].map(([a, b]) => LL(a, b));
export const PORTS_P = { mundra: LL(69.7, 22.75), kandla: LL(70.22, 23.02), dhamra: LL(86.96, 20.8), paradip: LL(86.68, 20.25) };
const NEPAL_PIN = [727, 205];
const CARDS_P = { guj: { x: 140, y: 1180, name: "गुजरात", asked: "मुन्द्रा", given: "कान्डला", hub: [180, 420], side: -1 }, odi: { x: 140, y: 1480, name: "ओडिशा", asked: "धाम्रा", given: "पारादीप", hub: [800, 505], side: 1 } };
const pinP = (p, x, y, s, col) => { p.poly([[x, y], [x - 22 * s, y - 40 * s], [x - 22 * s, y - 56 * s], [x, y - 76 * s], [x + 22 * s, y - 56 * s], [x + 22 * s, y - 40 * s]], col, 5); p.ell(x, y - 54 * s, 9 * s, 9 * s, "#ffffff", 3); };
const dashTo = (p, a, b, k, col, bend = -120) => { const g = p.g, m = [(a[0] + b[0]) / 2 + bend * 0.3, (a[1] + b[1]) / 2 + bend * 0.2], N = 40, pts = [];
  for (let i = 0; i <= N * k; i++) { const t = i / N; pts.push([(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * m[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * m[1] + t * t * b[1]]); }
  if (pts.length < 2) return; g.save(); g.setLineDash([18, 14]); p.stroke(pts, 7, col); g.restore();
  if (k >= 1) { const q1 = pts[pts.length - 2], q2 = pts[pts.length - 1]; arrowHeadB(p, q2[0], q2[1], Math.atan2(q2[1] - q1[1], q2[0] - q1[0]), 0.7, col); } };
const tagChip = (p, x, y, text, col, k) => { if (k <= 0) return; const g = p.g, dy = (1 - Math.min(1, k)) * -70 + (k > 1 ? (k - 1) * -24 : 0);
  g.save(); g.globalAlpha = Math.min(1, k * 1.5); rrP(p, x, y - 36 + dy, 190, 72, 36, col, 5); fitTxt(g, text, x + 95, y + 3 + dy, 46, "#fbf6ea", 160); g.restore(); };
export const drawCoastP = (p, st = {}) => {
  const g = p.g;
  // sea
  const sea = g.createLinearGradient(0, 0, 0, 1760); sea.addColorStop(0, "#8ec3e0"); sea.addColorStop(1, "#4f8cbc"); g.fillStyle = sea; g.fillRect(0, 0, 1000, 1760);
  for (let i = 0; i < 12; i++) p.stroke([[40 + (i * 173) % 900, 620 + (i * 97) % 460], [90 + (i * 173) % 900, 616 + (i * 97) % 460]], 4, "rgba(255,255,255,0.35)");
  // land (closed off the top edge), coast outline only along the shore
  const land = [...COAST, [1000, 21.4 * 0 + LL(92, 21.4)[1]], [1000, 0], [0, 0], [0, COAST[0][1]]];
  p.poly(land, "#efe2c0", 0); p.poly(LANKA, "#efe2c0", 5);
  p.stroke(COAST, 6, INKP);
  // fade the north to paper so no border is implied
  const fade = g.createLinearGradient(0, 250, 0, 370); fade.addColorStop(0, "rgba(242,232,214,1)"); fade.addColorStop(1, "rgba(242,232,214,0)"); g.fillStyle = fade; g.fillRect(0, 0, 1000, 370);
  g.fillStyle = "rgba(242,232,214,1)"; g.fillRect(0, 0, 1000, 250);
  // Nepal pin
  pinP(p, NEPAL_PIN[0], NEPAL_PIN[1], 1, "#c8323a"); fitTxt(g, "नेपाल", NEPAL_PIN[0] + 92, NEPAL_PIN[1] - 52, 48, INKP, 200);
  // state glows
  const sg = st.st ?? 0;
  if (sg > 0) for (const c of Object.values(CARDS_P)) glowP(g, c.hub[0], c.hub[1], 120, "255,190,90", 0.6 * sg);
  // port dots
  const sw = st.swap ?? 0;
  const dotP = (pt, asked) => { const on = asked ? 1 - 0.75 * sw : 0.35 + 0.65 * sw; g.save(); g.globalAlpha = 0.35 + 0.65 * on;
    if (!asked && sw > 0) glowP(g, pt[0], pt[1], 46, "255,214,120", 0.9 * sw);
    p.ell(pt[0], pt[1], 12, 12, asked ? ORGP : TEALP, 4); g.restore(); };
  dotP(PORTS_P.mundra, true); dotP(PORTS_P.dhamra, true); dotP(PORTS_P.kandla, false); dotP(PORTS_P.paradip, false);
  // request lines (orange, to the asked ports) -> after the swap, teal lines to the given ports
  const rq = st.req ?? 0;
  if (rq > 0) { g.save(); g.globalAlpha = 1 - 0.8 * sw; dashTo(p, NEPAL_PIN, CARDS_P.guj.hub, rq, ORGP, -260); dashTo(p, NEPAL_PIN, CARDS_P.odi.hub, rq, ORGP, 120); g.restore(); }
  if (sw > 0) { dashTo(p, NEPAL_PIN, CARDS_P.guj.hub, sw, TEALP, -330); dashTo(p, NEPAL_PIN, CARDS_P.odi.hub, sw, TEALP, 200); }
  // callout cards per state (720 x 260), stacked below the map
  const ck = st.card ?? 0;
  if (ck > 0) for (const c of Object.values(CARDS_P)) { g.save(); g.globalAlpha = Math.min(1, ck);
    const ex = c.side < 0 ? c.x : c.x + 720; g.save(); g.setLineDash([10, 10]); p.stroke([[c.hub[0], c.hub[1]], [c.hub[0] + (ex - c.hub[0]) * 0.3, c.y - 40], [ex, c.y + 40]], 5, "rgba(42,32,36,0.55)"); g.restore();
    rrP(p, c.x, c.y, 720, 260, 26, "#fbf6ea", 7);
    fitTxt(g, c.name, c.x + 360, c.y + 40, 40, "#7a6a5a", 400);
    const ay = c.y + 116, gy = c.y + 206;
    g.save(); g.globalAlpha = Math.min(1, ck) * (1 - 0.5 * sw); p.ell(c.x + 60, ay, 15, 15, ORGP, 4); fitTxt(g, c.asked, c.x + 95, ay + 3, 60, INKP, 270, "left");
    fitTxt(g, "माग", c.x + 330, ay + 3, 34, "#9a6a3a", 90); g.restore();
    if (sw > 0) { g.save(); g.globalAlpha = Math.min(1, ck); p.stroke([[c.x + 40, ay + 4], [c.x + 40 + 330 * sw, ay + 4]], 7, REDP); g.restore(); }
    g.save(); g.globalAlpha = Math.min(1, ck) * (0.4 + 0.6 * sw); if (sw > 0) glowP(g, c.x + 60, gy, 46, "255,214,120", 0.9 * sw); p.ell(c.x + 60, gy, 15, 15, TEALP, 4); fitTxt(g, c.given, c.x + 95, gy + 3, 60, INKP, 270, "left");
    if (sw > 0.5) tickP(p, c.x + 345, gy + 2, 0.9, Math.min(1, (sw - 0.5) * 2)); g.restore();
    tagChip(p, c.x + 500, ay, "निजी", SLATEP, st.tagN ?? 0); tagChip(p, c.x + 500, gy, "सरकारी", TEALP, st.tagS ?? 0);
    g.restore(); }
};

// ---------- lectern (700 x 520) + empty speech bubble (700 x 460) ----------
export const drawLecternP = (p) => { p.poly([[120, 30], [580, 30], [530, 520], [170, 520]], "#7a5236", 7); p.poly([[90, 0], [610, 0], [620, 50], [80, 50]], "#5a3a26", 6);
  p.stroke([[200, 140], [500, 140]], 5, "rgba(255,255,255,0.15)"); for (const x of [240, 460]) p.stroke([[x, 34], [x + 6, 0], [x + 12, -40]], 6, "#3a3a40"); };
export const drawSayP = (p, st = {}) => { const g = p.g;
  p.poly([[40, 40], [660, 40], [660, 330], [260, 330], [170, 430], [190, 330], [40, 330]], "#ffffff", 8);
  fitTxt(g, "कारण:", 200, 140, 64, INKP, 260);
  g.save(); g.setLineDash([22, 16]); p.stroke([[330, 160], [610, 160]], 6, "rgba(42,32,36,0.45)"); g.restore();
  const d = st.dots ?? 0; for (let i = 0; i < 3; i++) p.dot(270 + i * 80, 250, 16, i < d ? "#8a8a90" : "rgba(138,138,144,0.25)"); };

// ---------- Birgunj shop backdrop (1600 x 1100), counter (1600 x 380) ----------
export const drawShopP = (p) => { const g = p.g;
  p.poly([[0, 0], [1600, 0], [1600, 1100], [0, 1100]], "#e8d6b0", 0);
  rrP(p, 520, 40, 480, 150, 14, "#2a3a5a", 7); fitTxt(g, "वीरगञ्ज", 760, 118, 92, "#f2e2b0", 420);
  for (let r = 0; r < 3; r++) { const y = 360 + r * 230; p.poly([[60, y], [1540, y], [1540, y + 24], [60, y + 24]], "#7a5236", 5);
    for (let i = 0; i < 9; i++) { const x = 120 + i * 160 + (r % 2) * 40; if (x > 1500) continue;
      if ((i + r) % 3 === 0) { p.poly([[x - 52, y], [x + 52, y], [x + 46, y - 120], [x - 46, y - 120]], "#c8b48a", 4); p.stroke([[x - 40, y - 100], [x + 40, y - 100]], 4, "rgba(80,60,30,0.4)"); }
      else if ((i + r) % 3 === 1) { p.poly([[x - 56, y], [x + 56, y], [x + 56, y - 90], [x - 56, y - 90]], "#b88a5a", 4); p.stroke([[x - 56, y - 45], [x + 56, y - 45]], 3, "rgba(60,40,20,0.4)"); }
      else { for (let k = 0; k < 3; k++) p.poly([[x - 50 + k * 34, y], [x - 22 + k * 34, y], [x - 22 + k * 34, y - 70], [x - 50 + k * 34, y - 70]], ["#e8c23a", "#3a6a8a", "#c8323a"][k], 3); } } } };
export const drawCounterP = (p) => { p.poly([[0, 40], [1600, 40], [1600, 380], [0, 380]], "#8a5a3a", 7); p.poly([[-10, 0], [1610, 0], [1610, 50], [-10, 50]], "#5a3a26", 6);
  for (let i = 0; i < 6; i++) p.stroke([[120 + i * 260, 90], [120 + i * 260, 340]], 4, "rgba(0,0,0,0.18)");
  p.poly([[1160, 0], [1290, 0], [1280, -120], [1170, -120]], "#f2ecdf", 4); for (let k = 0; k < 4; k++) p.stroke([[1185, -95 + k * 22], [1265, -95 + k * 22]], 3, "rgba(0,0,0,0.25)"); };

// ---------- thought bubble: a government building hands over a key (900 x 760). st: { key 0..1, tag 0..1 } ----------
export const drawThinkP = (p, st = {}) => { const g = p.g;
  const blobs = [[450, 330, 380, 260], [200, 300, 160, 140], [700, 300, 170, 150], [330, 160, 160, 120], [580, 160, 170, 120], [300, 480, 170, 110], [600, 480, 170, 110]];
  for (const [x, y, rx, ry] of blobs) p.ell(x, y, rx, ry, "#ffffff", 8); for (const [x, y, rx, ry] of blobs) p.ell(x, y, rx - 8, ry - 8, "#ffffff", 0);
  p.ell(150, 650, 40, 32, "#ffffff", 6); p.ell(90, 720, 22, 18, "#ffffff", 5);
  // building
  const bx = 300, by = 470; p.poly([[bx - 150, by], [bx + 150, by], [bx + 150, by - 30], [bx - 150, by - 30]], "#d8cbb4", 5);
  for (let i = 0; i < 5; i++) p.poly([[bx - 125 + i * 60, by - 30], [bx - 105 + i * 60, by - 30], [bx - 105 + i * 60, by - 200], [bx - 125 + i * 60, by - 200]], "#f2ecdf", 4);
  p.poly([[bx - 165, by - 200], [bx + 165, by - 200], [bx, by - 300]], "#e8dcc6", 5);
  rrP(p, bx - 110, by - 270 + 10, 220, 56, 10, "#2a3a5a", 4); fitTxt(g, "सरकारी पोर्ट", bx, by - 230 + 2, 34, "#f2e2b0", 200);
  // key sliding right toward a small truck
  const k = st.key ?? 0, kx = 420 + 230 * k, ky = 360;
  p.ell(kx, ky, 34, 34, "#f2c84a", 5); p.ell(kx, ky, 12, 12, "#ffffff", 4);
  p.poly([[kx + 30, ky - 9], [kx + 130, ky - 9], [kx + 130, ky + 9], [kx + 30, ky + 9]], "#f2c84a", 5);
  p.poly([[kx + 100, ky + 9], [kx + 114, ky + 9], [kx + 114, ky + 34], [kx + 100, ky + 34]], "#f2c84a", 4);
  // small truck at the right
  const tx = 690, ty = 520; p.poly([[tx - 70, ty], [tx + 30, ty], [tx + 30, ty - 70], [tx - 70, ty - 70]], "#e05a2a", 5); p.poly([[tx + 30, ty], [tx + 80, ty], [tx + 80, ty - 40], [tx + 60, ty - 60], [tx + 30, ty - 60]], "#2f5f9e", 5);
  for (const x of [tx - 40, tx + 55]) p.ell(x, ty + 8, 16, 16, "#1e1e24", 4);
  // अनुमान tag
  const tg = st.tag ?? 0; if (tg > 0) { g.save(); g.globalAlpha = Math.min(1, tg); g.translate(590, 165); g.rotate(0.06); g.scale(Math.min(1.08, tg), Math.min(1.08, tg)); rrP(p, -120, -42, 240, 84, 42, ORGP, 5); fitTxt(g, "अनुमान", 0, 4, 52, "#fbf6ea", 200); g.restore(); }
};

// ---------- ships, side view (2400 x 800), bow to the right. kind: "container" | "bulk" ----------
const CCOL = ["#c8323a", "#2f5f9e", "#2f7a5a", "#e8a21e", "#6a6a72", "#8a2a3a", "#3a8a9a", "#d86a2a"];
export const drawShipP = (p, kind = "container") => { const g = p.g;
  const hull = [[90, 520], [2160, 520], [2330, 540], [2260, 760], [180, 760], [110, 700]];
  if (kind === "container") {
    for (let c = 0; c < 15; c++) { const x = 360 + c * 116, tiers = 6 + ((c * 7) % 3);
      for (let t = 0; t < tiers; t++) { const y = 520 - (t + 1) * 52; p.poly([[x, y], [x + 110, y], [x + 110, y + 50], [x, y + 50]], CCOL[(c * 3 + t * 5) % 8], 3); p.stroke([[x + 18, y + 8], [x + 18, y + 42]], 3, "rgba(0,0,0,0.2)"); p.stroke([[x + 92, y + 8], [x + 92, y + 42]], 3, "rgba(0,0,0,0.2)"); } }
  } else {
    for (let h = 0; h < 6; h++) { const x = 420 + h * 270; p.poly([[x, 520], [x + 200, 520], [x + 190, 470], [x + 10, 470]], "#5a7a5a", 5); p.stroke([[x + 30, 492], [x + 170, 492]], 4, "rgba(0,0,0,0.2)"); }
    for (let c = 0; c < 4; c++) { const x = 600 + c * 400; p.poly([[x - 12, 520], [x + 12, 520], [x + 10, 300], [x - 10, 300]], "#e8c23a", 4); p.stroke([[x, 310], [x + 150, 400]], 10, "#e8c23a"); }
  }
  // superstructure at the stern
  p.poly([[130, 520], [330, 520], [330, 180], [150, 180]], "#f2f0ea", 6); p.poly([[120, 180], [350, 180], [350, 150], [120, 150]], "#e0ded8", 5);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) p.poly([[160 + c * 42, 220 + r * 58], [190 + c * 42, 220 + r * 58], [190 + c * 42, 246 + r * 58], [160 + c * 42, 246 + r * 58]], "#3a4a5e", 0);
  p.poly([[220, 150], [290, 150], [285, 70], [225, 70]], "#3a3a40", 5);
  p.poly(hull, kind === "container" ? "#24304a" : "#5a2a2a", 7);
  p.poly([[110, 700], [180, 760], [2260, 760], [2290, 690]], "#a8302e", 0);
  p.stroke([[100, 560], [2200, 560]], 5, "rgba(255,255,255,0.4)");
};
// a single container (600 x 260) for the crane
export const drawBoxP = (p, col = "#2f7a5a") => { p.poly([[10, 20], [590, 20], [590, 250], [10, 250]], col, 7); for (let x = 40; x < 580; x += 30) p.stroke([[x, 34], [x, 236]], 4, "rgba(0,0,0,0.18)"); p.stroke([[300, 0], [300, 20]], 6, INKP); };
// small cargo tag (420 x 150)
export const drawTagP = (p, text, col = "#2a3a5a") => { rrP(p, 10, 10, 400, 130, 26, col, 6); fitTxt(p.g, text, 210, 78, 74, "#f4efe6", 360); };

// ---------- doors are 3D (world.js); trader poses ----------
POSES.knockL = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.2 * c.T.a - 26 * c.u, S[1] - 0.05 * c.HH], [c.tcx - 1.25 * c.T.a - 40 * c.u, S[1] - 0.42 * c.HH]], front: false }, { pts: c.hang(1, 0), front: false }]; };
POSES.knockL2 = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.2 * c.T.a - 30 * c.u, S[1] - 0.08 * c.HH], [c.tcx - 1.25 * c.T.a - 66 * c.u, S[1] - 0.36 * c.HH]], front: false }, { pts: c.hang(1, 0), front: false }]; };
export const OUT_TRADER = { jacket: "#5f7896", pants: "#3a3f52", boots: "#3a2a22", skin: "#c99067", hat: "hair", hair: "#1a1414", moustache: "#2a1d18", build: "stout" };
export const drawTraderP = (p, st = {}) => drawPerson(p, OUT_TRADER, { topi: "#7a2f52", ...st });

// ---------- extras (v2): gull (200 x 120, flap 0..1), hourglass (400 x 600, k = sand fallen 0..1) ----------
export const drawGullP = (p, flap = 0) => { const y = 60 - 30 * flap;
  p.stroke([[20, y], [70, 70 - 6 * flap], [100, 74], [130, 70 - 6 * flap], [180, y]], 9, "#3a3a44"); p.ell(100, 76, 10, 7, "#f4f2ec", 0); };
export const drawHourglassP = (p, k = 0) => { const g = p.g;
  p.poly([[60, 30], [340, 30], [340, 70], [60, 70]], "#7a5236", 6); p.poly([[60, 530], [340, 530], [340, 570], [60, 570]], "#7a5236", 6);
  const glass = [[90, 70], [310, 70], [215, 300], [310, 530], [90, 530], [185, 300]];
  p.poly(glass, "rgba(220,236,246,0.85)", 6);
  p.clip(glass, () => { const top = 90 + 190 * k, bot = 520 - 200 * k;
    p.poly([[80, top], [320, top], [200, 300], [200, 300]], "#e8b84a", 0);
    p.poly([[80, 540], [320, 540], [320, bot], [200, bot - 40 * Math.min(1, k * 2)], [80, bot]], "#e8b84a", 0);
    if (k < 0.98) p.stroke([[200, 300], [200, bot - 30]], 6, "#e8b84a"); });
  p.poly(glass, null, 6);
  for (const x of [72, 328]) p.stroke([[x, 70], [x, 530]], 10, "#5a3a26");
};

// ================= "के तपाईं कालो हुनुहुन्छ?" (skin-colour) cast (appended after port.js, same module scope) =================
// Rules (scripts/skin-colour.md, guides/sensitive-topics.md 5): house style only; skin tone changes ONLY the fill colour (no
// exaggerated lips, noses or hair, no "tribal" costume, no stereotyped props). The joke is on the teasing, never on the person.
// The ancient Briton is our own bean-head (dark skin, short dark curly hair, blue eyes, simple furs). No flags, no real people.

const TONE = { d1: "#6e452e", d2: "#7e5034", d3: "#8d5b3b", m1: "#a8714a", m2: "#c08458", l1: "#d9a57a", l2: "#e8c09c", l3: "#f3d6bc" };
const INKS = "#2a2024";
const fitS = (g, s, x, y, px, col, maxW, align = "center") => { g.save(); let f = px; g.font = `bold ${f}px ${DEVA}`;
  while (g.measureText(s).width > maxW && f > 10) { f -= 2; g.font = `bold ${f}px ${DEVA}`; }
  g.textAlign = align; g.textBaseline = "middle"; g.fillStyle = col; g.fillText(s, x, y); g.restore(); };
const rrS = (p, x, y, w, h, r, col, lw = 6) => { const g = p.g; g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = col; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = INKS; g.stroke(); } };
const glowS = (g, x, y, r, rgb, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); };

// short curly hair over the crown (hat: null)
const curls = (p, c, col = "#1a1414") => { const { cx, hc, H, u } = c;
  for (let row = 0; row < 3; row++) for (let i = 0; i <= 12; i++) { const a = Math.PI * (1.08 + 0.84 * i / 12), rr = 1 - row * 0.16;
    const x = cx + H.a * rr * Math.cos(a), y = hc + H.b * rr * Math.sin(a) + row * 2 * u; if (row && y > hc - H.b * 0.45) continue;
    p.ell(x, y, 6.5 * u, 6 * u, col, 1.4 * u); } };

POSES.hugR = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.2 * c.T.a + 40 * c.u, S[1] - 0.06 * c.HH], [c.tcx + 1.2 * c.T.a + 96 * c.u, S[1] - 0.02 * c.HH]], front: true }]; };
POSES.laughHold = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.1 * c.T.a + 8 * c.u), S[1] + 0.4 * c.HH], [c.tcx + s * 0.4 * c.T.a, c.torsoBot - 0.3 * c.HH]], front: true }; });

// ---------- the two friends on the chowk (600 x 1000) ----------
const OUT_DAI = { jacket: "#e0a030", pants: "#2f3a56", boots: "#f2f0ea", skin: TONE.d2, hat: "hair", hair: "#141010", build: "adult" };
const OUT_TEASE = { jacket: "#2f8a8a", pants: "#3a3f52", boots: "#2a2a30", skin: TONE.l1, hat: "hair", hair: "#1a1414", build: "adult" };
export const drawFriendS = (p, who, st = {}) => {
  const o = who === "dai" ? OUT_DAI : OUT_TEASE, pose = st.pose ?? ["hang", "hang", 0];
  bodyFront(p, o, { mode: st.mode ?? "stand", phase: st.phase ?? 0, lift: 34, seed: who === "dai" ? 1201 : 1202, expr: st.expr ?? "smile", blink: st.blink ?? 0, look: st.look ?? 0, headTilt: st.headTilt ?? 0,
    armFn: armBlend(pose[0], pose[1], pose[2]),
    front: (c) => { const { tcx, T, HH, chin, u } = c; // hoodie strings / tee collar
      if (who === "dai") { for (const s of [-1, 1]) p.stroke([[tcx + s * 0.12 * T.a, chin + 0.04 * HH], [tcx + s * 0.14 * T.a, chin + 0.3 * HH]], 2.5 * u, "#f2ecdf"); p.arc(tcx, chin + 0.02 * HH, 0.5 * T.a, 0.12 * HH, 20, 160, 3 * u, "rgba(0,0,0,0.25)"); }
      else p.arc(tcx, chin + 0.01 * HH, 0.32 * T.a, 0.08 * HH, 10, 170, 3 * u, "rgba(255,255,255,0.6)"); },
    headExtra: (c) => { if (st.sweat) p.ell(c.cx + 0.45 * c.W, c.hc - 0.2 * c.HH, 3 * c.u, 5 * c.u, "#9fd4ff", 2 * c.u); } });
};

// ---------- early humans on the savanna (600 x 1000): plain earth-tone wraps, short curly hair, no props ----------
const EARLY = [TONE.d1, TONE.d2, TONE.d3, TONE.d1, TONE.d2];
export const drawEarlyS = (p, v, st = {}) => {
  const o = { jacket: ["#b88a5a", "#a87a4a", "#c49a6a"][v % 3], pants: ["#8a6a48", "#7a5a3a"][v % 2], boots: EARLY[v % 5], skin: EARLY[v % 5], hat: null, build: v === 4 ? "kid" : "adult" };
  bodyFront(p, o, { mode: st.mode ?? "stroll", phase: st.phase ?? 0, lift: 34, seed: 1300 + v, expr: st.expr ?? "smile", blink: st.blink ?? 0, look: st.look ?? 0.4, facing: st.facing ?? 0,
    armFn: armBlend("hang", "hang", 0), headExtra: (c) => curls(p, c) });
};

// ---------- travellers in the cold north (600 x 1000): hooded fur cloak; tone varies ----------
export const drawTravS = (p, tone, st = {}) => {
  const o = { jacket: "#7a6a5a", pants: "#4a4038", boots: "#3a2a22", skin: tone, hat: null, build: "adult" };
  bodyFront(p, o, { mode: "stroll", phase: st.phase ?? 0, lift: 34, seed: st.seed ?? 1400, expr: st.expr ?? "smile", blink: 0, look: st.look ?? 0.5, facing: st.facing ?? 0,
    armFn: armBlend("hang", "hang", 0),
    front: (c) => { const { tcx, T, HH, chin, u, torsoBot } = c; p.poly([[tcx - 1.05 * T.a, chin + 0.02 * HH], [tcx + 1.05 * T.a, chin + 0.02 * HH], [tcx + 1.15 * T.a, torsoBot + 0.1 * HH], [tcx - 1.15 * T.a, torsoBot + 0.1 * HH]], "#8a7a68", 2.5 * u);
      for (let i = 0; i < 7; i++) p.ell(tcx - T.a + i * 0.33 * T.a, chin + 0.03 * HH, 7 * u, 5 * u, "#d8ccb8", 1.4 * u); },
    headExtra: (c) => { const { cx, hc, H, u } = c; p.arc(cx, hc + 0.05 * H.b, H.a * 1.16, H.b * 1.12, 180, 360, 10 * u, "#8a7a68"); curls(p, c, "#241a16"); } });
};

// ---------- the ancient Briton (600 x 1000): dark skin, short dark curly hair, BLUE eyes, simple furs ----------
export const drawBritonS = (p, st = {}) => {
  const o = { jacket: "#8a6a48", pants: "#5a4434", boots: "#4a3626", skin: TONE.d1, hat: null, build: "adult" };
  const gl = st.glint ?? 0, look = st.look ?? 0;
  bodyFront(p, o, { mode: "stand", lift: 34, seed: 1501, expr: "neutral", blink: 0, look, back: true, headTilt: st.headTilt ?? 0,
    armFn: armBlend("hang", "hang", 0),
    front: (c) => { const { tcx, T, HH, chin, u, torsoBot } = c; // fur over the shoulders, a simple belt
      for (let i = 0; i < 9; i++) p.ell(tcx - 1.05 * T.a + i * 0.26 * T.a, chin + 0.05 * HH + (i % 2) * 4 * u, 9 * u, 7 * u, "#a8865e", 1.6 * u);
      p.stroke([[tcx - 0.95 * T.a, torsoBot - 0.14 * HH], [tcx + 0.95 * T.a, torsoBot - 0.14 * HH]], 4 * u, "#4a3626"); },
    headExtra: (c) => { const { cx, hc, u } = c; curls(p, c, "#18120f");
      const lx = look * 3 * u;
      for (const s of [-1, 1]) { const x = cx + s * 13 * u, y = hc;
        p.ell(x, y, 7.5 * u, 7 * u, "#ffffff", 1.6 * u); p.ell(x + lx, y + 0.5 * u, 4.8 * u, 4.8 * u, "#3a8ad8", 0); p.ell(x + lx, y + 0.5 * u, 2.2 * u, 2.2 * u, INKS, 0);
        p.ell(x + lx + 1.6 * u, y - 1.4 * u, (1.3 + 1.4 * gl) * u, (1.3 + 1.4 * gl) * u, "#ffffff", 0);
        taper(p, [x - s * 8.5 * u, hc - 20 * u], [x + s * 8.5 * u, hc - 21 * u], 5 * u, 2.5 * u); }
      mouth(p, st.expr === "smile" ? "smirk" : "dash", cx, hc + 20 * u, u);
      if (gl > 0) for (const s of [-1, 1]) glowS(p.g, cx + s * 13 * u + lx + 1.6 * u, hc - 1.4 * u, 16 * u, "200,230,255", 0.7 * gl); } });
};

// ---------- world map (1600 x 900): continents only, no borders. st: { conv 0..1, pin 0..1.1, steps 0..1, clouds 0..1 } ----------
const WX = (lon) => (lon + 180) * 4.444, WY = (lat) => 60 + (80 - lat) * 5.6;
const WP = (pts) => pts.map(([a, b]) => [WX(a), WY(b)]);
const AFR = WP([[-17, 21], [-16, 12], [-8, 4.5], [5, 4], [9, 4], [10, -2], [13, -12], [12, -18], [18, -34], [26, -34], [32, -28], [35, -20], [40, -15], [40, -5], [51, 11], [43, 12], [37, 18], [33, 28], [32, 31], [20, 32], [10, 37], [-2, 35], [-6, 36], [-10, 30]]);
const EUR = WP([[-10, 36], [-9, 43], [-2, 44], [-5, 48], [2, 51], [8, 54], [5, 58], [10, 63], [20, 70], [30, 71], [45, 68], [60, 70], [80, 73], [100, 77], [120, 73], [140, 72], [160, 70], [180, 66], [180, 62], [160, 58], [156, 51], [142, 52], [140, 45], [130, 42], [127, 35], [122, 40], [120, 30], [110, 20], [108, 11], [105, 9], [100, 13], [98, 8], [100, 3], [104, 1], [98, 16], [94, 16], [90, 22], [85, 20], [80, 15], [77, 8], [73, 20], [67, 25], [57, 25], [56, 27], [50, 30], [48, 29], [55, 24], [59, 22], [52, 16], [43, 13], [36, 28], [35, 32], [36, 36], [30, 36], [26, 38], [26, 41], [23, 36], [20, 40], [15, 38], [12, 44], [8, 44], [3, 43], [-1, 37], [-6, 36]]);
const UK = WP([[-5, 50], [1, 51], [2, 53], [-1, 57], [-3, 59], [-6, 58], [-5, 55], [-3, 54], [-5, 52]]);
const NAM = WP([[-168, 66], [-140, 70], [-110, 72], [-80, 72], [-65, 60], [-55, 52], [-66, 45], [-75, 38], [-81, 31], [-80, 25], [-82, 29], [-90, 30], [-97, 26], [-97, 20], [-90, 16], [-84, 10], [-79, 8], [-86, 14], [-95, 16], [-105, 20], [-110, 24], [-117, 32], [-124, 40], [-124, 48], [-135, 58], [-150, 60], [-165, 62]]);
const SAM = WP([[-79, 8], [-72, 12], [-60, 10], [-50, 0], [-35, -5], [-39, -15], [-48, -26], [-58, -35], [-65, -42], [-70, -55], [-75, -50], [-73, -40], [-71, -20], [-80, -5]]);
const AUS = WP([[114, -22], [122, -17], [130, -12], [137, -12], [142, -11], [146, -19], [153, -26], [150, -37], [140, -38], [132, -32], [115, -34]]);
const GRL = WP([[-50, 60], [-20, 70], [-22, 79], [-60, 79], [-73, 76]]);
const MDG = WP([[44, -12], [50, -15], [47, -25], [44, -24]]);
export const AFRICA_PIN = [WX(22), WY(4)];
const FAR = [[10, 50], [115, 35], [135, -25], [-100, 40], [-60, -15], [78, 22], [100, 60]].map(([a, b]) => [WX(a), WY(b)]);
export const drawWorldS = (p, st = {}) => {
  const g = p.g, sea = g.createLinearGradient(0, 0, 0, 900); sea.addColorStop(0, "#8ec3e0"); sea.addColorStop(1, "#6aa6d0"); g.fillStyle = sea; g.fillRect(0, 0, 1600, 900);
  for (const c of [NAM, SAM, GRL, EUR, AFR, AUS, UK, MDG]) p.poly(c, c === AFR ? "#f0d090" : "#efe2c0", 5);
  // convergence lines: from everywhere back to Africa (drawn from the far ends inward)
  const cv = st.conv ?? 0;
  if (cv > 0) { g.save(); g.setLineDash([14, 12]);
    for (const [x, y] of FAR) { const k = Math.min(1, cv * 1.2); p.stroke([[x, y], [x + (AFRICA_PIN[0] - x) * k, y + (AFRICA_PIN[1] - y) * k]], 6, "rgba(200,90,40,0.85)"); p.ell(x, y, 9, 9, "#c85a28", 3); }
    g.restore();
    const fl = st.flow ?? -1; if (fl >= 0) for (const [x, y] of FAR) for (let j = 0; j < 3; j++) { const u = ((fl + j / 3) % 1) * Math.min(1, cv * 1.2); p.ell(x + (AFRICA_PIN[0] - x) * u, y + (AFRICA_PIN[1] - y) * u, 9, 9, "#fff2c8", 3); } }
  const pin = st.pin ?? 0;
  if (pin > 0) { const [x, y] = AFRICA_PIN, dy = (1 - Math.min(1, pin)) * -160 + (pin > 1 ? (pin - 1) * -30 : 0); glowS(g, x, y, 120, "255,190,90", 0.5 * Math.min(1, pin));
    p.poly([[x, y + dy], [x - 26, y - 48 + dy], [x - 26, y - 66 + dy], [x, y - 90 + dy], [x + 26, y - 66 + dy], [x + 26, y - 48 + dy]], "#c8323a", 5); p.ell(x, y - 64 + dy, 10, 10, "#ffffff", 3);
    if (pin >= 1) { rrS(p, x - 110, y + 14, 220, 64, 32, "#fbf6ea", 5); fitS(g, "अफ्रिका", x, y + 48, 44, INKS, 190); } }
  // footprints north into the grey clouds
  const sp = st.steps ?? 0;
  if (sp > 0) { const a = [WX(32), WY(14)], b = [WX(12), WY(50)], n = 14;
    for (let i = 0; i < n * sp; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t + (i % 2 ? 8 : -8), y = a[1] + (b[1] - a[1]) * t; p.ell(x, y, 6, 9, "rgba(90,60,40,0.85)", 0, 0, 360, -0.5); } }
  const cl = st.clouds ?? 0;
  if (cl > 0) { g.save(); g.globalAlpha = cl; for (const [x, y, r] of [[WX(5), WY(56), 60], [WX(22), WY(58), 70], [WX(-2), WY(52), 50], [WX(35), WY(62), 60], [WX(12), WY(64), 55]]) { p.ell(x, y, r * 1.3, r * 0.7, "rgba(150,158,170,0.92)", 4); } g.restore(); }
};

// ---------- the sun-shield insert (1000 x 1780, 9:16). st: { t (ray phase), shield 0..1.1 } ----------
export const drawShieldS = (p, st = {}) => {
  const g = p.g, sk = g.createLinearGradient(0, 0, 0, 1780); sk.addColorStop(0, "#f2a850"); sk.addColorStop(0.55, "#f8d890"); sk.addColorStop(1, "#e8c880"); g.fillStyle = sk; g.fillRect(0, 0, 1000, 1780);
  p.poly([[0, 1330], [1000, 1300], [1000, 1780], [0, 1780]], "#c8a860", 0); for (let i = 0; i < 30; i++) p.stroke([[(i * 97) % 1000, 1340 + (i * 53) % 400], [(i * 97) % 1000 + 6, 1320 + (i * 53) % 400]], 5, "rgba(120,100,50,0.4)");
  glowS(g, 220, 330, 300, "255,240,180", 0.9); p.ell(220, 330, 110, 110, "#fff2b0", 6);
  const ay = 1170; p.poly([[-20, ay - 70], [760, ay - 80], [800, ay - 60], [800, ay + 60], [760, ay + 80], [-20, ay + 90]], TONE.d2, 7);
  p.ell(830, ay - 6, 90, 78, TONE.d2, 7); for (let i = 0; i < 4; i++) p.ell(905 + 10 * Math.abs(i - 1.5), ay - 50 + i * 32, 28, 16, TONE.d2, 5);
  p.stroke([[120, ay - 30], [520, ay - 40]], 6, "rgba(255,255,255,0.18)");
  const t = st.t ?? 0;
  for (let i = 0; i < 4; i++) { const sx = 300 + i * 110, hx = 260 + i * 150, hy = ay - 78, u = (t + i * 0.25) % 1;
    p.stroke([[sx, 430], [hx, hy]], 7, "rgba(255,200,60,0.65)"); p.stroke([[hx, hy], [hx + 160, hy - 260]], 7, "rgba(255,230,140,0.45)");
    const px = u < 0.5 ? sx + (hx - sx) * u * 2 : hx + 160 * (u - 0.5) * 2, py = u < 0.5 ? 430 + (hy - 430) * u * 2 : hy - 260 * (u - 0.5) * 2; p.ell(px, py, 12, 12, "#fff6c8", 3);
    glowS(g, hx, hy, 46, "255,240,200", 0.7); }
  const sh = st.shield ?? 0;
  if (sh > 0) { g.save(); g.translate(660, 680); g.scale(Math.min(1.1, sh), Math.min(1.1, sh)); glowS(g, 0, 0, 220, "255,255,255", 0.5);
    p.poly([[-130, -150], [130, -150], [130, 10], [0, 170], [-130, 10]], "#3a8a6a", 8); p.poly([[-104, -126], [104, -126], [104, 0], [0, 136], [-104, 0]], null, 4);
    p.ell(0, -20, 46, 46, "#f6c84a", 5); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; p.stroke([[66 * Math.cos(a), -20 + 66 * Math.sin(a)], [84 * Math.cos(a), -20 + 84 * Math.sin(a)]], 8, "#f6c84a"); }
    p.stroke([[-80, 60], [80, -100]], 12, "#c8323a"); g.restore(); }
};

// ---------- colour bar + vitamin D (1000 x 520). st: { k 0..1 (slider), d 0..1 (D fill) } ----------
export const drawBarS = (p, st = {}) => { const g = p.g, k = st.k ?? 0, d = st.d ?? 0;
  rrS(p, 10, 10, 980, 500, 36, "rgba(251,246,234,0.94)", 6);
  const gr = g.createLinearGradient(80, 0, 640, 0); [TONE.d1, TONE.d3, TONE.m2, TONE.l1, TONE.l3].forEach((c, i) => gr.addColorStop(i / 4, c));
  g.fillStyle = gr; g.beginPath(); g.roundRect(80, 200, 560, 90, 45); g.fill(); g.lineWidth = 6; g.strokeStyle = INKS; g.stroke();
  const hx = 120 + 480 * k; p.poly([[hx - 22, 170], [hx + 22, 170], [hx + 22, 320], [hx - 22, 320]], "#fbf6ea", 6); p.poly([[hx - 18, 150], [hx + 18, 150], [hx, 176]], INKS, 0);
  fitS(g, "छाला", 360, 380, 44, "#6a5a4a", 300);
  // vitamin D sun-drop
  const cx = 820, cy = 250; p.ell(cx, cy, 120, 120, "#fbf6ea", 7);
  g.save(); g.beginPath(); g.arc(cx, cy, 114, 0, 7); g.clip(); g.fillStyle = "#f6c84a"; g.fillRect(cx - 120, cy + 114 - 228 * d, 240, 240); g.restore();
  p.ell(cx, cy, 120, 120, null, 7); fitS(g, "डी", cx, cy + 6, 110, INKS, 180);
  fitS(g, "भिटामिन", cx, cy + 170, 40, "#6a5a4a", 220);
};

// ---------- timeline ruler (700 x 3200), time flows top -> bottom; st: { tip 0..1 } ----------
export const RULER = { top: 260, bot: 3050 };
export const drawRulerS = (p, st = {}) => { const g = p.g, T0 = RULER.top, T1 = RULER.bot, L = T1 - T0, x0 = 300, w = 120;
  g.fillStyle = "#f2e8d6"; g.fillRect(0, 0, 700, 3200);
  fitS(g, "३,००,००० वर्षअघि", 350, 120, 56, INKS, 640); fitS(g, "मान्छे: अफ्रिकामा", 350, 190, 40, "#7a6a5a", 600);
  const gr = g.createLinearGradient(0, T0, 0, T1); gr.addColorStop(0, TONE.d2); gr.addColorStop(1, TONE.d3); g.fillStyle = gr; g.fillRect(x0, T0, w, L);
  for (let i = 0; i <= 30; i++) { const y = T0 + L * i / 30; p.stroke([[x0 - (i % 5 ? 20 : 44), y], [x0, y]], i % 5 ? 4 : 7, INKS); }
  // 10,000 years ago marker (the Briton) and the last ~3,000 years (pale skin common in Europe)
  const y10 = T1 - L * 10000 / 300000, y3 = T1 - L * 3000 / 300000, tip = st.tip ?? 0;
  p.stroke([[x0 + w, y10], [x0 + w + 24, y10]], 6, "#3a8ad8"); fitS(g, "१०,०००", x0 + w + 32, y10 + 62, 36, "#2a5a9a", 110, "left");
  { const hx = 620, hy = y10 - 6, r = 44; p.ell(hx, hy, r, r * 1.08, TONE.d1, 5); for (let i = 0; i <= 8; i++) { const a = Math.PI * (1.1 + 0.8 * i / 8); p.ell(hx + r * Math.cos(a), hy + r * 1.05 * Math.sin(a), 11, 10, "#18120f", 2); }
    for (const sx of [-1, 1]) { p.ell(hx + sx * 14, hy + 4, 9, 9, "#ffffff", 2); p.ell(hx + sx * 14, hy + 5, 5.5, 5.5, "#3a8ad8", 0); } }
  g.fillStyle = TONE.l2; g.fillRect(x0, y3, w, T1 - y3);
  if (tip > 0) { glowS(g, x0 + w / 2, (y3 + T1) / 2, 170, "255,230,170", 0.9 * tip); g.fillStyle = TONE.l3; g.fillRect(x0, y3, w, T1 - y3); }
  p.poly([[x0, T0], [x0 + w, T0], [x0 + w, T1], [x0, T1]], null, 7);
  p.stroke([[x0 - 10, y3], [x0 + w + 10, y3]], 5, INKS);
  fitS(g, "~३,०००", x0 - 30, y3 - 34, 46, INKS, 260, "right"); fitS(g, "एक अध्ययन", x0 - 30, y3 + 14, 32, "#7a6a5a", 260, "right");
  fitS(g, "आज", 350, T1 + 80, 60, INKS, 300);
};

// ---------- family tree (1200 x 1600). st: { k 0..1 growth } ----------
const TREE_TONES = [TONE.d1, TONE.l2, TONE.m1, TONE.d3, TONE.l3, TONE.m2, TONE.d2, TONE.l1, TONE.m1, TONE.l3, TONE.d1, TONE.m2];
export const drawTreeS = (p, st = {}) => { const g = p.g, k = st.k ?? 0;
  // roots meet in one trunk: अफ्रिका
  for (let i = 0; i < 6; i++) { const dx = (i - 2.5) * 70; p.stroke([[600, 1400], [600 + dx * 0.6, 1470], [600 + dx * 1.4, 1560]], 18, "#6a4a2e"); }
  const th = 220 + 700 * Math.min(1, k * 1.6); p.poly([[560, 1420], [640, 1420], [624, 1420 - th], [576, 1420 - th]], "#7a5636", 6);
  rrS(p, 470, 1430, 260, 80, 40, "#fbf6ea", 5); fitS(g, "अफ्रिका", 600, 1472, 46, INKS, 230);
  // branches + people-leaves of every skin tone
  const B = [[-1, 1100, 380], [1, 1060, 400], [-1, 900, 330], [1, 860, 350], [-1, 740, 260], [1, 700, 280]];
  B.forEach(([s, y, len], i) => { const kk = Math.max(0, Math.min(1, (k - 0.15 - i * 0.08) * 2.5)); if (kk <= 0) return;
    const ex = 600 + s * len * kk, ey = y - 160 * kk; p.stroke([[600, y], [600 + s * len * 0.5 * kk, y - 40 * kk], [ex, ey]], 16, "#7a5636");
    for (let j = 0; j < 2; j++) { const lk = Math.max(0, Math.min(1, (k - 0.35 - i * 0.07 - j * 0.04) * 3)); if (lk <= 0) continue;
      const lx = ex - s * j * 110, ly = ey - 50 - j * 30, r = 50 * lk, tone = TREE_TONES[(i * 2 + j) % TREE_TONES.length];
      p.ell(lx, ly, r * 1.25, r * 1.25, "#7ab05a", 4); p.ell(lx, ly, r * 0.62, r * 0.7, tone, 3);
      if (lk > 0.8) { p.dot(lx - r * 0.2, ly - r * 0.08, r * 0.08); p.dot(lx + r * 0.2, ly - r * 0.08, r * 0.08); p.arc(lx, ly + r * 0.15, r * 0.22, r * 0.12, 20, 160, 3); } } });
  if (k > 0.9) { const lk = (k - 0.9) * 10; p.ell(600, 1420 - th - 40, 70 * lk, 70 * lk, "#7ab05a", 4); }
};

// ---------- speech bubble: "काले" crossed -> "दाइ" (760 x 460). st: { cross 0..1, dai 0..1.1 } ----------
export const drawCallS = (p, st = {}) => { const g = p.g, cr = st.cross ?? 0, dai = st.dai ?? 0;
  p.poly([[30, 30], [730, 30], [730, 330], [200, 330], [120, 430], [140, 330], [30, 330]], "#ffffff", 8);
  g.save(); g.globalAlpha = 1 - 0.55 * Math.min(1, cr); fitS(g, "\"काले\"", 230, 180, 92, INKS, 340); g.restore();
  if (cr > 0) p.stroke([[90, 180], [90 + 280 * Math.min(1, cr), 180]], 12, "#c8323a");
  if (dai > 0) { g.save(); g.translate(560, 180); g.scale(Math.min(1.1, dai), Math.min(1.1, dai)); fitS(g, "\"दाइ\"", 0, 0, 104, "#2f7a5a", 300); g.restore();
    if (dai >= 1) p.stroke([[480, 270], [510, 300], [580, 240]], 10, "#2f8a4a"); }
};
// share / send icon (300 x 300)
export const drawSendS = (p) => { p.ell(150, 150, 130, 130, "#2f8a8a", 7); p.poly([[70, 150], [230, 80], [190, 230], [150, 170]], "#ffffff", 5); p.stroke([[150, 170], [230, 80]], 4, INKS); };

// ---------- v2 extras ----------
// thought bubble with the dark-skinned friend's face (700 x 600)
export const drawThinkFriendS = (p) => { const g = p.g;
  const blobs = [[360, 260, 290, 210], [170, 240, 130, 110], [550, 240, 130, 110], [270, 120, 120, 90], [460, 120, 120, 90], [260, 380, 130, 90], [470, 380, 130, 90]];
  for (const b of blobs) p.ell(b[0], b[1], b[2], b[3], "#ffffff", 7); for (const b of blobs) p.ell(b[0], b[1], b[2] - 7, b[3] - 7, "#ffffff", 0);
  p.ell(120, 520, 34, 28, "#ffffff", 6); p.ell(70, 580, 18, 15, "#ffffff", 5);
  // the friend: yellow hoodie shoulders + face
  p.ell(360, 430, 150, 70, "#e0a030", 6);
  p.ell(360, 250, 120, 130, TONE.d2, 6);
  p.clip([[220, 110], [500, 110], [500, 205], [220, 205]], () => p.ell(360, 250, 120, 130, "#141010", 0));
  p.poly([[235, 205], [485, 205], [470, 180], [250, 175]], "#141010", 0);
  for (const s of [-1, 1]) p.ell(360 + s * 38, 255, 9, 13, INKS, 0);
  p.arc(360, 300, 36, 20, 20, 160, 7, INKS);
};
// rain streaks (600 x 1000), alpha card in front of the camera
export const drawRainS = (p, ph = 0) => { const g = p.g; g.lineCap = "round";
  for (let i = 0; i < 70; i++) { const x = (i * 83.7) % 640 - 20, y = ((i * 151.3) + ph * 1000) % 1100 - 60; g.strokeStyle = "rgba(230,240,250,0.55)"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 12, y + 60); g.stroke(); } };

// ================= "Did you know kids got X-rayed to buy shoes?" (xray-shoes) cast, English, appended after skin.js =================
// Rules (scripts/xray-shoes.md, guides/sensitive-topics.md 2): only documented claims; kids happy and never hurt; the worker's leg
// is bandaged with a soft red glow, never wounds; the cabinet is generic with an invented sign ("SEE YOUR FEET!"), no brands.

const XG = "#7dff9a", XG2 = "rgba(125,255,154,", WOODX = "#8a5a32", WOODX2 = "#6a4226", INKX = "#2a2024";
const fitX = (g, s, x, y, px, col, maxW, align = "center", font = "bold") => { g.save(); let f = px; g.font = `${font} ${f}px 'Kohinoor Devanagari', 'Devanagari Sangam MN', sans-serif`;
  while (g.measureText(s).width > maxW && f > 10) { f -= 2; g.font = `${font} ${f}px 'Kohinoor Devanagari', 'Devanagari Sangam MN', sans-serif`; }
  g.textAlign = align; g.textBaseline = "middle"; g.fillStyle = col; g.fillText(s, x, y); g.restore(); };
const glowX = (g, x, y, r, a, rgb = "125,255,154") => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
const rrX = (p, x, y, w, h, r, col, lw = 6) => { const g = p.g; g.beginPath(); g.roundRect(x, y, w, h, r); if (col) { g.fillStyle = col; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = INKX; g.stroke(); } };

// ---------- the fitting cabinet, front view (700 x 1300). st: { glow 0..1, cloth 0..1 (1 = covered), sign 0..1 } ----------
export const drawCabinetX = (p, st = {}) => { const g = p.g, gl = st.glow ?? 0, cl = st.cloth ?? 0, sg = st.sign ?? 0;
  if (gl > 0) { glowX(g, 350, 230, 300, 0.45 * gl); glowX(g, 350, 1120, 300, 0.5 * gl); }
  // base with the foot slot
  p.poly([[60, 960], [640, 960], [660, 1290], [40, 1290]], WOODX, 7);
  p.poly([[150, 1050], [550, 1050], [550, 1200], [150, 1200]], gl > 0 ? "#14301c" : "#1a1410", 6);
  if (gl > 0) { g.save(); g.globalAlpha = gl; const gr = g.createLinearGradient(0, 1050, 0, 1200); gr.addColorStop(0, "rgba(125,255,154,0.1)"); gr.addColorStop(1, "rgba(125,255,154,0.7)"); g.fillStyle = gr; g.fillRect(156, 1056, 388, 138); g.restore(); }
  p.stroke([[60, 1000], [640, 1000]], 5, "rgba(0,0,0,0.25)");
  // column with carved panels
  p.poly([[180, 330], [520, 330], [540, 960], [160, 960]], WOODX, 7);
  for (const [y0, y1] of [[380, 600], [700, 920]]) { p.poly([[220, y0], [480, y0], [480, y1], [220, y1]], WOODX2, 5); p.poly([[240, y0 + 20], [460, y0 + 20], [460, y1 - 20], [240, y1 - 20]], null, 3); }
  // the sign plaque
  rrX(p, 200, 610, 300, 80, 10, sg > 0 ? "#f6d870" : "#d8b860", 5); if (sg > 0) glowX(g, 350, 650, 220, 0.6 * sg, "255,220,120");
  fitX(g, "SEE YOUR FEET!", 350, 652, 38, INKX, 270);
  // top: three viewing hoods (customer centre, parent and salesman at the sides)
  p.poly([[150, 260], [550, 260], [570, 330], [130, 330]], WOODX2, 6);
  for (const [x, w, h] of [[350, 130, 120], [205, 90, 80], [495, 90, 80]]) { p.poly([[x - w / 2, 260], [x + w / 2, 260], [x + w / 2 - 12, 260 - h], [x - w / 2 + 12, 260 - h]], "#3a2a1e", 6);
    p.ell(x, 260 - h, w / 2 - 12, 14, gl > 0 ? XG : "#1a1410", 4); if (gl > 0) glowX(g, x, 260 - h, w, 0.6 * gl); }
  // brass trim
  for (const y of [330, 960]) p.stroke([[150, y], [550, y]], 8, "#c8a040");
  // cloth cover (pulled up and off to the right as cloth -> 0)
  if (cl > 0) { const dx = (1 - cl) * 700, lift = (1 - cl) * 400; g.save(); g.globalAlpha = Math.min(1, cl * 2);
    p.poly([[40 + dx, 120 - lift], [660 + dx, 120 - lift], [700 + dx, 1290 - lift * 1.6], [0 + dx, 1290 - lift * 1.2]], "#c8b8a0", 7);
    for (let i = 0; i < 6; i++) p.stroke([[120 + i * 95 + dx, 150 - lift], [100 + i * 100 + dx, 1270 - lift * 1.3]], 4, "rgba(80,60,40,0.25)"); g.restore(); }
};

// ---------- the X-ray view through the eyepiece (800 x 800). st: { wig 0..1, squash 0..1, on 0..1 } ----------
export const drawViewX = (p, st = {}) => { const g = p.g, on = st.on ?? 1, w = st.wig ?? 0, sq = st.squash ?? 0;
  g.fillStyle = "#0a120c"; g.fillRect(0, 0, 800, 800);
  g.save(); g.beginPath(); g.arc(400, 400, 360, 0, 7); g.clip();
  const bg = g.createRadialGradient(400, 400, 20, 400, 400, 380); bg.addColorStop(0, `rgba(60,140,80,${0.9 * on})`); bg.addColorStop(1, `rgba(10,40,20,${on})`); g.fillStyle = bg; g.fillRect(0, 0, 800, 800);
  // shoe outline (faint), foot pointing up
  const tw = 1 - 0.28 * sq; g.strokeStyle = `rgba(200,255,210,${0.35 * on})`; g.lineWidth = 10;
  g.beginPath(); g.moveTo(400 - 150 * tw, 720); g.bezierCurveTo(400 - 170 * tw, 400, 400 - 120 * tw, 120, 400, 110 + 30 * sq); g.bezierCurveTo(400 + 120 * tw, 120, 400 + 170 * tw, 400, 400 + 150 * tw, 720); g.stroke();
  // bones: heel + ankle + five metatarsals fanning out + short toes (2-3 small bones); wiggle lifts the toes, squash crowds and bends them
  const bone = (pts, wd) => { g.strokeStyle = `rgba(220,255,225,${on})`; g.lineWidth = wd; g.lineCap = "round"; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  g.shadowColor = XG; g.shadowBlur = 24 * on;
  g.fillStyle = `rgba(220,255,225,${on})`; g.beginPath(); g.ellipse(400, 660, 70, 58, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(400, 560, 56, 46, 0, 0, 7); g.fill();
  for (let i = 0; i < 5; i++) { const s = (i - 2), spread = (62 - 22 * sq) * tw, bx = 400 + s * 26, by = 520, mx = 400 + s * spread, my = 330 - Math.abs(s) * 16 + 30 * sq;
    bone([[bx, by], [mx, my]], 24 - Math.abs(s) * 2.5);
    const wig = Math.sin(w * Math.PI * 2 + i * 1.3) * 16, bend = sq * (s === 0 ? 0 : -Math.sign(s) * 26), seg = i === 2 ? 2 : 3;
    let px = mx, py = my; for (let k = 0; k < seg; k++) { const nx = px + s * 3 + bend * (k + 1) / seg, ny = py - (38 - 8 * k) * (1 - 0.35 * sq) + (k === seg - 1 ? -wig * 0.6 : 0);
      g.beginPath(); g.ellipse((px + nx) / 2, (py + ny) / 2, 10 - Math.abs(s), Math.abs(ny - py) / 2 + 4, Math.atan2(nx - px, -(ny - py)) * -1, 0, 7); g.fill(); px = nx; py = ny - 6; } }
  g.restore();
  p.ell(400, 400, 360, 360, null, 14); g.save(); g.globalAlpha = 0.25 * on; glowX(g, 400, 400, 420, 0.4); g.restore();
};

// ---------- cut-away beam diagram (1000 x 1780). st: { beam 0..1, t phase } ----------
export const drawBeamX = (p, st = {}) => { const g = p.g, b = st.beam ?? 0, t = st.t ?? 0;
  g.fillStyle = "#1c2a24"; g.fillRect(0, 0, 1000, 1780);
  for (let i = 0; i < 18; i++) p.stroke([[0, i * 100], [1000, i * 100 + 40]], 2, "rgba(255,255,255,0.04)");
  // cabinet section
  p.poly([[180, 260], [820, 260], [860, 1600], [140, 1600]], "rgba(138,90,50,0.35)", 7);
  // tube at the bottom
  rrX(p, 330, 1430, 340, 110, 50, "#5a5a62", 6); p.ell(500, 1430, 70, 34, b > 0 ? "#c8ffd0" : "#8a8a90", 5); if (b > 0) glowX(g, 500, 1430, 220, 0.7 * b);
  fitX(g, "X-ray tube", 500, 1580, 46, "#d8e8dc", 400);
  // the feet in shoes on the slot floor
  p.poly([[260, 1100], [740, 1100], [740, 1120], [260, 1120]], "#4a3a2a", 4);
  for (const x of [400, 600]) { p.poly([[x - 70, 1100], [x + 70, 1100], [x + 60, 960], [x - 50, 940]], "#4a2a1a", 6); p.stroke([[x, 900], [x, 760]], 34, "#c99067"); }
  fitX(g, "your feet", 820, 1030, 44, "#d8e8dc", 300, "left");
  // screen + eyepieces
  p.poly([[300, 560], [700, 560], [700, 600], [300, 600]], b > 0 ? "#7dff9a" : "#4a6a52", 5); fitX(g, "screen", 500, 650, 40, "#d8e8dc", 300);
  for (const x of [330, 500, 670]) { p.poly([[x - 50, 300], [x + 50, 300], [x + 30, 230], [x - 30, 230]], "#3a2a1e", 5); }
  // rays: from the tube up through the feet to the screen
  if (b > 0) { g.save(); g.globalAlpha = b; for (let i = 0; i < 7; i++) { const x0 = 500 + (i - 3) * 14, x1 = 330 + i * 57;
      g.strokeStyle = XG2 + "0.55)"; g.lineWidth = 8; g.beginPath(); g.moveTo(x0, 1400); g.lineTo(x1, 610); g.stroke();
      for (let k = 0; k < 3; k++) { const u = ((t + k / 3 + i * 0.07) % 1); p.ell(x0 + (x1 - x0) * u, 1400 - 790 * u, 9, 9, "#eaffee", 0); } }
    glowX(g, 500, 580, 260, 0.5 * b); g.restore(); }
};

// ---------- the slot insert (1000 x 1000): shoes slide into the glowing slot. st: { k 0..1, glow } ----------
export const drawSlotX = (p, st = {}) => { const g = p.g, k = st.k ?? 0, gl = st.glow ?? 0;
  p.poly([[0, 0], [1000, 0], [1000, 1000], [0, 1000]], WOODX, 0);
  for (let i = 0; i < 8; i++) p.stroke([[0, 60 + i * 120], [1000, 70 + i * 120]], 4, "rgba(0,0,0,0.15)");
  p.poly([[120, 420], [880, 420], [880, 820], [120, 820]], "#14301c", 8);
  if (gl > 0) { g.save(); g.globalAlpha = gl; const gr = g.createLinearGradient(0, 420, 0, 820); gr.addColorStop(0, "rgba(125,255,154,0.15)"); gr.addColorStop(1, "rgba(125,255,154,0.75)"); g.fillStyle = gr; g.fillRect(128, 428, 744, 384); g.restore(); glowX(g, 500, 700, 400, 0.4 * gl); }
  // two small shoes + socks sliding in from the top
  const y = -320 + 760 * k; g.save(); g.beginPath(); g.rect(0, 0, 1000, 820); g.clip();
  for (const x of [330, 670]) { p.stroke([[x, y - 500], [x, y]], 110, "#f2ecdf"); p.stroke([[x, y - 500], [x, y - 200]], 110, "#3a4a6a"); p.poly([[x - 110, y], [x + 110, y], [x + 125, y + 200], [x - 95, y + 215]], "#5a2a1a", 8); p.stroke([[x - 60, y + 60], [x + 60, y + 60]], 9, "#3a1a10"); }
  g.restore(); p.poly([[120, 420], [880, 420], [880, 820], [120, 820]], null, 8);
};

// ---------- maps ----------
const FEET_PTS = [[-100, 40], [-90, 33], [-80, 40], [-118, 36], [-75, 43], [-95, 45], [-85, 30], [-110, 45], [-122, 47], [-72, 41], [2, 48], [13, 52], [-3, 52], [10, 45], [18, 60], [24, 50], [-4, 40], [12, 56], [30, 55], [5, 52]];
const footIcon = (p, x, y, s, col) => { p.ell(x, y + 4 * s, 9 * s, 18 * s, col, 0); for (let i = 0; i < 5; i++) { const a = Math.PI * (1.2 + 0.15 * i); p.ell(x + 12 * s * Math.cos(a) + 4 * s, y - 14 * s + 7 * s * Math.sin(a) - (i === 0 ? 2 * s : 0), (i === 0 ? 3.6 : 2.6) * s, (i === 0 ? 4 : 3) * s, col, 0); } };
export const drawFeetMapX = (p, st = {}) => { const g = p.g, k = st.k ?? 0, sea = g.createLinearGradient(0, 0, 0, 900); sea.addColorStop(0, "#8ec3e0"); sea.addColorStop(1, "#6aa6d0"); g.fillStyle = sea; g.fillRect(0, 0, 1600, 900);
  for (const c of [NAM, SAM, GRL, EUR, AFR, AUS, UK, MDG]) p.poly(c, "#efe2c0", 5);
  FEET_PTS.forEach(([lo, la], i) => { const kk = Math.max(0, Math.min(1.15, (k * FEET_PTS.length - i) * 0.9)); if (kk <= 0) return; const s = Math.min(1.15, kk) * 1.1;
    glowX(g, WX(lo), WY(la), 30 * s, 0.35, "255,255,255"); footIcon(p, WX(lo), WY(la), s, "#2a3a5a"); }); };
// contiguous US silhouette (schematic, 1000 x 1500, vertical) with dots, n lit; stamp 0..1.2
const USO = [[-124, 48], [-123, 42], [-120, 34], [-117, 32.5], [-111, 31.3], [-106, 31.8], [-103, 29], [-97, 26], [-94, 29.6], [-89, 29.2], [-84, 30], [-81, 25], [-80, 27], [-81, 31], [-76, 35], [-76, 38], [-74, 40.5], [-70, 41.5], [-70, 43.5], [-67, 45], [-69, 47.3], [-75, 45], [-83, 46], [-89, 48], [-95, 49], [-123, 49]];
const USX = (lo) => 20 + (lo + 126) * 16.4, USY = (la) => 330 + (50 - la) * 20;
export const drawUSX = (p, st = {}) => { const g = p.g, n = st.n ?? 0, stp = st.stamp ?? 0;
  g.fillStyle = "#f2e8d6"; g.fillRect(0, 0, 1000, 1500);
  rrX(p, 330, 90, 340, 120, 20, "#2a3a5a", 5); fitX(g, "1960", 500, 152, 78, "#f2e2b0", 300);
  const poly = USO.map(([a, b]) => [USX(a), USY(b)]); p.poly(poly, "#efe2c0", 7);
  const path = new Path2D("M" + poly.map((q) => q.join(",")).join("L") + "Z"), dots = [];
  for (let la = 47.5; la > 27; la -= 2.4) for (let lo = -122; lo < -68; lo += 4.6) { const x = USX(lo), y = USY(la); if (g.isPointInPath(path, x, y)) dots.push([x, y]); }
  const order = dots.map((d, i) => [((i * 37) % dots.length), d]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  order.forEach(([x, y], i) => p.ell(x, y, 15, 15, i < n ? "#c8323a" : "#d8cbb4", 3));
  fitX(g, String(Math.min(n, 34)), 500, 1060, 230, "#c8323a", 500); fitX(g, "US states", 500, 1220, 64, INKX, 600);
  if (stp > 0) { g.save(); g.translate(500, 560); g.rotate(-0.16); const s = Math.max(1, 2.2 - 1.2 * Math.min(1, stp)); g.scale(s, s); g.globalAlpha = Math.min(1, stp * 1.5);
    rrX(p, -320, -90, 640, 180, 24, "rgba(200,50,58,0.12)", 14); fitX(g, "BANNED", 0, 8, 140, "#c8323a", 580); g.restore(); } };

// ---------- years counter (700 x 700). n 1..10 ----------
export const drawYearsX = (p, n = 1) => { const g = p.g; rrX(p, 20, 20, 660, 660, 40, "#fbf6ea", 8); p.poly([[20, 60], [680, 60], [680, 200], [20, 200]], "#c8323a", 0); rrX(p, 20, 20, 660, 660, 40, null, 8);
  fitX(g, "YEARS", 350, 132, 64, "#fbf6ea", 500); fitX(g, String(n), 350, 400, 260, INKX, 500);
  for (let i = 0; i < n; i++) p.stroke([[90 + i * 54, 560], [104 + i * 54, 640]], 10, "#c8323a"); };

// ---------- the till full of cash (900 x 800). st: { open 0..1, ding 0..1 } ----------
export const drawTillX = (p, st = {}) => { const g = p.g, o = st.open ?? 0, d = st.ding ?? 0;
  p.poly([[120, 140], [780, 140], [820, 560], [80, 560]], "#c8a040", 8);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) p.ell(250 + j * 100, 270 + i * 60, 30, 22, "#f2ecdf", 4);
  rrX(p, 300, 40, 300, 120, 14, "#2a2a30", 6); fitX(g, "$", 450, 100, 80, "#7dff9a", 200);
  const dy = 140 * o; p.poly([[60, 560 + dy * 0.3], [840, 560 + dy * 0.3], [840, 640 + dy], [60, 640 + dy]], "#a8802a", 7);
  if (o > 0.2) for (let i = 0; i < 7; i++) { p.poly([[110 + i * 100, 580 + dy * 0.3], [190 + i * 100, 580 + dy * 0.3], [190 + i * 100, 620 + dy * 0.6], [110 + i * 100, 620 + dy * 0.6]], "#5a9a5a", 3); fitX(g, "$", 150 + i * 100, 600 + dy * 0.45, 30, "#2a5a2a", 60); }
  if (d > 0) { glowX(g, 450, 100, 260, 0.6 * d, "255,230,140"); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + 0.3; p.stroke([[450 + 150 * Math.cos(a), 100 + 110 * Math.sin(a)], [450 + (150 + 60 * d) * Math.cos(a), 100 + (110 + 50 * d) * Math.sin(a)]], 8, "#f6c84a"); } } };

// ---------- pin label (600 x 300) ----------
export const drawPinX = (p, text) => { const g = p.g; rrX(p, 20, 20, 560, 150, 30, "#fbf6ea", 6); fitX(g, text, 300, 98, 70, INKX, 500);
  p.poly([[300, 290], [270, 170], [330, 170]], "#c8323a", 5); };

// ---------- people ----------
POSES.rubL = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.15 * c.T.a - 10 * c.u, S[1] + 0.5 * c.HH], [c.tcx - 0.3 * c.T.a, c.torsoBot + 0.55 * c.HH]], front: true }, { pts: c.hang(1, 0), front: false }]; };
const OUT_KID = { jacket: "#d8483a", pants: "#3a4a6a", boots: "#5a2a1a", skin: "#e8b98e", hat: "hair", hair: "#5a3a22", build: "kid" };
const OUT_MOM = { jacket: "#3a7aa8", dress: "#3a7aa8", pants: "#2b2b38", boots: "#5a3b2a", skin: "#f0c49c", hat: "hair", hair: "#4a2a1a" };
const OUT_WORK = { jacket: "#5a6a8a", dress: "#5a6a8a", pants: "#2b2b38", boots: "#3a2a22", skin: "#f0c49c", hat: "hair", hair: "#8a5a2a" };
const OUT_OWN = { jacket: "#6a4a3a", pants: "#3a3a40", boots: "#2a1a12", skin: "#e8b98e", hat: "hair", hair: "#2a2020", moustache: "#2a1d18", build: "stout" };
// st.green: green under-light on the face (0..1)
const greenFace = (p, c, k) => { if (!k) return; const g = p.g; g.save(); g.globalAlpha = 0.5 * k; const gr = g.createRadialGradient(c.cx, c.hc + 0.5 * c.HH, 10, c.cx, c.hc, c.W * 0.7); gr.addColorStop(0, "rgba(125,255,154,0.9)"); gr.addColorStop(1, "rgba(125,255,154,0)"); g.fillStyle = gr; g.fillRect(c.cx - c.W, c.hc - c.W, 2 * c.W, 2 * c.W); g.restore(); };
export const drawKidX = (p, st = {}) => drawPerson(p, OUT_KID, { ...st, extra: st.extra ?? [] });
export const drawPeopleX = (p, who, st = {}) => { const o = who === "mom" ? OUT_MOM : who === "owner" ? OUT_OWN : OUT_KID;
  const pose = st.pose ?? ["hang", "hang", 0];
  bodyFront(p, o, { mode: st.mode ?? "stand", phase: st.phase ?? 0, lift: 34, seed: { mom: 1601, owner: 1602, kid: 1603 }[who] ?? 1600, expr: st.expr ?? "smile", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0, headTilt: st.headTilt ?? 0,
    armFn: armBlend(pose[0], pose[1], pose[2]),
    front: (c) => { if (who === "owner") { const { tcx, T, HH, chin, u } = c; p.poly([[tcx - 0.2 * T.a, chin + 0.02 * HH], [tcx, chin + 0.08 * HH], [tcx - 0.2 * T.a, chin + 0.14 * HH]], "#c8323a", 2 * u); p.poly([[tcx + 0.2 * T.a, chin + 0.02 * HH], [tcx, chin + 0.08 * HH], [tcx + 0.2 * T.a, chin + 0.14 * HH]], "#c8323a", 2 * u); } },
    headExtra: (c) => greenFace(p, c, st.green ?? 0) });
};
export const drawWorkerX = (p, st = {}) => { const pose = st.pose ?? ["hang", "hang", 0], hurt = st.hurt ?? 0;
  bodyFront(p, OUT_WORK, { mode: "stand", lift: 34, seed: 1610, expr: st.expr ?? "neutral", blink: st.blink ?? 0, look: st.look ?? 0, headTilt: st.headTilt ?? 0,
    armFn: armBlend(pose[0], pose[1], pose[2]),
    front: (c) => { const { tcx, T, HH, chin, u, torsoBot } = c;
      p.poly([[tcx - 0.62 * T.a, chin + 0.25 * HH], [tcx + 0.62 * T.a, chin + 0.25 * HH], [tcx + 0.7 * T.a, torsoBot + 0.1 * HH], [tcx - 0.7 * T.a, torsoBot + 0.1 * HH]], "#f4f2ec", 2.4 * u); // apron
      p.poly([[tcx - 0.3 * T.a, chin + 0.01 * HH], [tcx + 0.3 * T.a, chin + 0.01 * HH], [tcx, chin + 0.12 * HH]], "#f4f2ec", 2 * u); // collar
      if (st.bandage) { const x = 300 - 15 * u, y0 = torsoBot + 0.35 * (975 - torsoBot), y1 = 975 - 26 * u;
        if (hurt > 0) { const g = p.g; g.save(); g.globalAlpha = hurt; const gr = g.createRadialGradient(x, (y0 + y1) / 2, 4, x, (y0 + y1) / 2, 60 * u); gr.addColorStop(0, "rgba(230,70,70,0.75)"); gr.addColorStop(1, "rgba(230,70,70,0)"); g.fillStyle = gr; g.fillRect(x - 60 * u, y0 - 40 * u, 120 * u, y1 - y0 + 80 * u); g.restore(); }
        p.g.save(); p.g.beginPath(); p.g.roundRect(x - 6 * u, y0, 12 * u, y1 - y0, 4 * u); p.g.fillStyle = "#f8f6f0"; p.g.fill(); p.g.lineWidth = 2 * u; p.g.strokeStyle = INKX; p.g.stroke(); p.g.restore();
        for (let yy = y0 + 8 * u; yy < y1; yy += 9 * u) p.stroke([[x - 6 * u, yy], [x + 6 * u, yy + 4 * u]], 1.4 * u, "rgba(120,110,100,0.6)"); } },
    headExtra: (c) => { p.ell(c.cx + 0.38 * c.W, c.hc - 0.25 * c.HH, 20 * c.u, 18 * c.u, OUT_WORK.hair, 3 * c.u); greenFace(p, c, st.green ?? 0); } });
};
// new shoes in their box (900 x 700). lid 0..1 (1 = open)
export const drawShoeBoxX = (p, lid = 0) => { const g = p.g;
  p.poly([[100, 300], [800, 300], [760, 660], [140, 660]], "#e8dcc4", 7); p.stroke([[120, 360], [780, 360]], 5, "rgba(0,0,0,0.15)");
  for (const [x, s] of [[320, 1], [580, -1]]) { p.poly([[x - 140, 420], [x + 120, 420], [x + 150, 520], [x - 150, 540]], "#c8323a", 7); p.ell(x - 40, 430, 60, 22, "#3a1a10", 4); p.stroke([[x + 30, 440], [x + 120, 470]], 8, "#2a2024"); glowX(g, x - 60, 450, 60, 0.4, "255,255,255"); }
  const a = -1.2 * lid; g.save(); g.translate(100, 300); g.rotate(a); p.poly([[0, -60], [700, -60], [700, 0], [0, 0]], "#d8c8a8", 7); fitX(g, "NEW SHOES", 350, -30, 40, "#8a5a32", 500); g.restore();
};
// ---------- fx.js: effect cards learned from the reference shorts (sparks, glitter, lightning, glints) ----------
// Concatenated into web/toon.js by setup.sh (after the cast files), so it shares the Pen scope.
// Every drawer takes (p, t, ...) with t = 0..1 progress (or a looping phase) and draws on a 500 x 500 card unless
// stated. Pair bright effects with a glow entry in work/post.json (guides/editing-grammar.md).
const fxRnd = (i, s = 1) => { const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); };

/** sparks / embers flying out of a point (fuse, anvil, campfire, sword clash). t loops 0..1; n sparks; (cx, cy) origin. */
export const fxSparks = (p, t, n = 18, cx = 250, cy = 330, col = "255,196,92") => {
  const g = p.g; g.save(); g.globalCompositeOperation = "lighter";
  for (let i = 0; i < n; i++) {
    const u = (t + fxRnd(i)) % 1, a = -Math.PI / 2 + (fxRnd(i, 3) - 0.5) * 2.4, v = 160 + 180 * fxRnd(i, 5);
    const x = cx + Math.cos(a) * v * u, y = cy + Math.sin(a) * v * u + 220 * u * u, r = 3 + 4 * (1 - u), al = (1 - u) ** 1.5;
    g.strokeStyle = `rgba(${col},${al.toFixed(3)})`; g.lineWidth = r; g.lineCap = "round";
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.cos(a) * 16 * (1 - u), y - Math.sin(a) * 16 * (1 - u) - 10 * u); g.stroke();
  }
  g.restore();
};

/** glitter / frozen crystals: twinkling 4-point stars drifting slowly (space waste turning to ice, magic dust, gold reveal). */
export const fxGlitter = (p, t, n = 26, col = "235,246,255") => {
  const g = p.g; g.save(); g.globalCompositeOperation = "lighter";
  for (let i = 0; i < n; i++) {
    const x = 40 + 420 * fxRnd(i, 2) + 30 * Math.sin(t * 6.28 + i), y = 40 + 420 * fxRnd(i, 4) - 60 * t;
    const tw = 0.5 + 0.5 * Math.sin(t * 6.28 * (1 + fxRnd(i, 6) * 2) + i * 1.7), s = (6 + 14 * fxRnd(i, 8)) * (0.4 + 0.6 * tw);
    g.fillStyle = `rgba(${col},${(0.35 + 0.65 * tw).toFixed(3)})`;
    g.beginPath(); g.moveTo(x, y - s); g.quadraticCurveTo(x, y, x + s, y); g.quadraticCurveTo(x, y, x, y + s);
    g.quadraticCurveTo(x, y, x - s, y); g.quadraticCurveTo(x, y, x, y - s); g.fill();
  }
  g.restore();
};

/** lightning arcs around a centre (a "thunder" bomb, an electric spark, a magic charge). seed changes the bolt shape;
 *  change it every 2-3 frames for a crackle. Bright core + coloured halo. */
export const fxLightning = (p, seed = 1, arcs = 4, cx = 250, cy = 250, col = "150,200,255") => {
  const g = p.g; g.save(); g.globalCompositeOperation = "lighter"; g.lineCap = g.lineJoin = "round";
  for (let k = 0; k < arcs; k++) {
    let a = (k / arcs) * Math.PI * 2 + fxRnd(k, seed) * 0.8, x = cx, y = cy; const pts = [[x, y]];
    for (let j = 0; j < 7; j++) { a += (fxRnd(j + k * 9, seed + 1) - 0.5) * 1.2; const d = 22 + 18 * fxRnd(j, seed + k); x += Math.cos(a) * d; y += Math.sin(a) * d; pts.push([x, y]); }
    for (const [w, c] of [[16, `rgba(${col},0.25)`], [7, `rgba(${col},0.8)`], [2.5, "rgba(255,255,255,1)"]]) {
      g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))); g.stroke();
    }
  }
  const gr = g.createRadialGradient(cx, cy, 0, cx, cy, 90); gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = gr; g.fillRect(cx - 90, cy - 90, 180, 180); g.restore();
};

/** a quick specular glint sweeping across metal or gold (dragon head, crown, coin, blade). t 0..1 = one sweep. 500 x 500. */
export const fxGlint = (p, t, angle = -0.6) => {
  const g = p.g, x = -150 + 800 * t; g.save(); g.globalCompositeOperation = "lighter";
  g.translate(250, 250); g.rotate(angle); g.translate(-250, -250);
  const gr = g.createLinearGradient(x - 60, 0, x + 60, 0);
  gr.addColorStop(0, "rgba(255,248,220,0)"); gr.addColorStop(0.5, "rgba(255,248,220,0.85)"); gr.addColorStop(1, "rgba(255,248,220,0)");
  g.fillStyle = gr; g.fillRect(x - 60, -100, 120, 700);
  const s = 30 * Math.sin(Math.PI * t);                                    // a star twinkle at the middle of the sweep
  g.fillStyle = "rgba(255,255,255,0.95)"; g.beginPath(); g.moveTo(x, 250 - s); g.lineTo(x + 4, 250); g.lineTo(x, 250 + s); g.lineTo(x - 4, 250); g.fill();
  g.beginPath(); g.moveTo(x - s, 250); g.lineTo(x, 254); g.lineTo(x + s, 250); g.lineTo(x, 246); g.fill();
  g.restore();
};
// ================= "The Day It Rained Meat" (kentucky-meat-shower) cast, English; appended after fx.js (same module scope) =================
// Rules (scripts/kentucky-meat-shower.md): cartoon meat only (pink-red chunks with a marbled fat stripe, no gore, bones or
// blood), generic 1876 farm bean-heads (Mrs. Crouch: bonnet + apron; two tasters: work shirts, braces, hats), vultures are
// funny cartoon birds, the vomit is a cartoon "blegh" with chunks. Suffix M on every name.

const INKM = "#241726";
const rndM = (i, s = 1) => { const x = Math.sin(i * 91.7 + s * 47.3) * 43758.5453; return x - Math.floor(x); };

// ---------- extra faces + poses ----------
FACE.chewA = { eye: ["lid", "lid"], brow: [1, -1], mouth: "wave" };
FACE.chewB = { eye: ["lid", "lid"], brow: [1, -1], mouth: "o" };
FACE.squint = { eye: ["squeeze", "lid"], brow: [4, -3], mouth: "wave" };
FACE.deadpan = { eye: ["lid", "lid"], brow: [2, 1], mouth: "dash" };
FACE.hum = { eye: ["happy", "happy"], brow: [-1, -2], mouth: "o" };
FACE.gape = { eye: ["dot", "dot"], brow: [-6, -5], mouth: "O" };
POSES.stirA = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.15 * c.T.a + 10 * c.u, S[1] + 0.36 * c.HH], [c.tcx + 0.95 * c.T.a + 26 * c.u, c.torsoBot - 0.12 * c.HH]], front: true }]; };
POSES.stirB = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.2 * c.T.a + 16 * c.u, S[1] + 0.3 * c.HH], [c.tcx + 1.25 * c.T.a + 44 * c.u, c.torsoBot - 0.22 * c.HH]], front: true }]; };
for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2;
  POSES["stirP" + i] = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.1 * c.T.a + 12 * c.u, S[1] + 0.36 * c.HH], [c.tcx + 168 + 10 * Math.cos(a), 600 + 5 * Math.sin(a)]], front: true }]; }; }
POSES.ladleOut = (c) => { const S = c.sh(1), L = c.sh(-1); return [{ pts: [L, [c.tcx - 1.25 * c.T.a - 16 * c.u, L[1] + 0.3 * c.HH], [c.tcx - 0.88 * c.T.a, c.torsoBot - 0.28 * c.HH]], front: false },
  { pts: [S, [c.tcx + 1.15 * c.T.a + 18 * c.u, S[1] + 0.26 * c.HH], [c.tcx + 1.05 * c.T.a + 40 * c.u, S[1] + 0.08 * c.HH]], front: true }]; };
POSES.eatM = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.05 * c.T.a + 24 * c.u, S[1] + 0.34 * c.HH], [c.tcx + 0.27 * c.W, c.chin - 0.22 * c.HH]], front: true }]; };
POSES.holdM = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.1 * c.T.a + 22 * c.u, S[1] + 0.42 * c.HH], [c.tcx + 0.5 * c.T.a, c.chin + 0.36 * c.HH]], front: true }]; };
POSES.coverM = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.15 * c.T.a + 14 * c.u), S[1] - 0.3 * c.HH], [c.tcx + s * 0.3 * c.T.a, c.crown - 0.02 * c.HH]], front: true }; });

// ---------- the meat (300 x 300, centred): marbled chunk, no bone, no blood ----------
const chunkPts = (cx, cy, r, seed, bites = 0) => { const pts = [], n = bites ? 40 : 11;
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, j = Math.floor((i / n) * 11), rr0 = r * (0.78 + 0.32 * rndM(j, seed)); let rr = rr0;
    for (let b = 0; b < bites; b++) { const ac = Math.PI + (b - (bites - 1) / 2) * 0.75, d = Math.abs(Math.atan2(Math.sin(a - ac), Math.cos(a - ac)));
      if (d < 0.42) rr = Math.min(rr, rr0 * (0.5 + 0.5 * (d / 0.42) ** 2)); }                                                   // scalloped bite
    pts.push([cx + Math.cos(a) * rr * 1.15, cy + Math.sin(a) * rr * 0.85]); } return pts; };
const meatAt = (p, cx, cy, r, seed = 1, lw = 6, glint = -1, bites = 0) => {
  const pts = chunkPts(cx, cy, r, seed, bites);
  p.poly(pts, "#d9505a", lw);
  const g = p.g; g.save(); g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
  g.fillStyle = "#b8363f"; g.beginPath(); g.ellipse(cx + r * 0.25, cy + r * 0.3, r * 0.9, r * 0.5, 0.3, 0, Math.PI * 2); g.fill();      // darker lean
  g.strokeStyle = "#fbe9dc"; g.lineCap = "round"; g.lineWidth = r * 0.16;                                                              // fat stripe
  g.beginPath(); g.moveTo(cx - r * 1.2, cy - r * 0.2); g.bezierCurveTo(cx - r * 0.3, cy - r * 0.7, cx + r * 0.3, cy + r * 0.2, cx + r * 1.2, cy - r * 0.3); g.stroke();
  g.lineWidth = r * 0.05; for (let k = 0; k < 4; k++) { const x0 = cx - r * 0.7 + k * r * 0.45 * (0.8 + 0.4 * rndM(k, seed + 3)), y0 = cy + r * 0.15 + r * 0.25 * rndM(k, seed);
    g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + r * 0.15, y0 - r * 0.15, x0 + r * 0.3, y0 + r * 0.02); g.stroke(); }                 // marbling
  if (glint >= 0) { const x = cx - r * 1.6 + 3.2 * r * glint, gr = g.createLinearGradient(x - r * 0.3, cy - r, x + r * 0.3, cy + r);
    gr.addColorStop(0, "rgba(255,250,235,0)"); gr.addColorStop(0.5, "rgba(255,250,235,0.85)"); gr.addColorStop(1, "rgba(255,250,235,0)"); g.fillStyle = gr; g.fillRect(cx - r * 1.4, cy - r * 1.2, r * 2.8, r * 2.4); }
  g.restore();
  p.ell(cx - r * 0.45, cy - r * 0.35, r * 0.18, r * 0.1, "rgba(255,255,255,0.55)", 0);                                                  // shine
};
export const drawMeatM = (p, seed = 1, glint = -1) => meatAt(p, 150, 150, 92, seed, 7, glint);
/** a handful of small chunks (vomit spray / rain streak), 600 x 600, k = spread 0..1 */
export const drawChunkSprayM = (p, k = 1, seed = 1) => { for (let i = 0; i < 9; i++) { const a = -0.6 + 1.2 * rndM(i, seed), d = 60 + 420 * k * (0.5 + 0.5 * rndM(i + 9, seed));
  meatAt(p, 80 + Math.cos(a) * d, 300 + Math.sin(a) * d * 0.8 + 140 * k * k, 26 + 12 * rndM(i, seed + 5), seed + i, 4); } };

// ---------- people ----------
const OUT_CROUCH = { jacket: "#5f86b5", dress: "#5f86b5", pants: "#2b2b38", boots: "#4a3020", skin: "#f0c49c", hat: "bonnet", hair: "#7a5232" };
const OUT_FA = { jacket: "#e7dcc0", pants: "#4b5d82", boots: "#4a3020", skin: "#e8b98e", hat: "hair", hair: "#6a4a2a", moustache: "#5a3a22" };
const OUT_FB = { jacket: "#b2483e", pants: "#6a4a32", boots: "#3a2618", skin: "#d9a57a", hat: "hair", hair: "#2a1d18", moustache: "#2a1d18", build: "stout" };
const apronM = (p, c) => { const { tcx, T, HH, chin, u, torsoBot } = c;
  p.poly([[tcx - 0.55 * T.a, chin + 0.3 * HH], [tcx + 0.55 * T.a, chin + 0.3 * HH], [tcx + 0.75 * T.a, torsoBot + 0.55 * HH], [tcx - 0.75 * T.a, torsoBot + 0.55 * HH]], "#f6f1e4", 2.4 * u);
  p.stroke([[tcx - 0.55 * T.a, chin + 0.3 * HH], [tcx - 0.62 * T.a, chin + 0.02 * HH]], 3 * u, "#e6dccb"); p.stroke([[tcx + 0.55 * T.a, chin + 0.3 * HH], [tcx + 0.62 * T.a, chin + 0.02 * HH]], 3 * u, "#e6dccb");
  p.poly([[tcx - 0.3 * T.a, torsoBot + 0.0 * HH], [tcx + 0.3 * T.a, torsoBot], [tcx + 0.28 * T.a, torsoBot + 0.2 * HH], [tcx - 0.28 * T.a, torsoBot + 0.2 * HH]], "#ece4d2", 1.6 * u); };
const bracesM = (p, c, col) => { const { tcx, T, HH, chin, u, torsoBot } = c;
  for (const s of [-1, 1]) p.band([[tcx + s * 0.42 * T.a, chin + 0.02 * HH], [tcx + s * 0.36 * T.a, torsoBot + 0.02 * HH]], col, 5 * u, 1.4 * u); };
/** wide-brim farm hat drawn over the head (straw or felt) */
const farmHatM = (p, c, col, band) => { const { cx, crown, W, HH, u } = c, y = crown + 0.13 * HH;
  p.ell(cx, y, 0.86 * W, 0.12 * HH, col, 3 * u);
  p.poly([[cx - 0.42 * W, y], [cx - 0.36 * W, crown - 0.1 * HH], [cx + 0.36 * W, crown - 0.1 * HH], [cx + 0.42 * W, y]], col, 3 * u);
  p.band([[cx - 0.41 * W, y - 0.05 * HH], [cx + 0.41 * W, y - 0.05 * HH]], band, 0.07 * HH, 1.2 * u); };
const ladleM = (p, c, chunk) => { const a = c.arms[1]; if (!a) return; const [hx, hy] = a.pts[2], u = c.u, out = c.ladleOut;
  const tip = out ? [hx + 62 * u, hy - 16 * u] : [hx - 30 * u, hy + 150 * u];
  p.band([[hx - (out ? 18 : -6) * u, hy - (out ? 2 : 22) * u], tip], "#a8743e", 7 * u, 1.6 * u, "round");
  p.ell(tip[0] + (out ? 22 : -4) * u, tip[1] + (out ? -4 : 14) * u, 26 * u, 16 * u, "#8a5a2e", 2.4 * u);
  if (chunk > 0) meatAt(p, tip[0] + 22 * u, tip[1] - 18 * u, 26 * u * chunk, 7, 2.4 * u); };
/** Mrs. Crouch on an 800 x 1000 card (body centred at x 400, room for the held-out ladle) */
export const drawCrouchM = (p, st = {}) => { const pose = st.pose ?? ["stirA", "stirB", 0]; p.g.translate(100, 0);
  bodyFront(p, OUT_CROUCH, { mode: "stand", lift: 34, seed: 1876, expr: st.expr ?? "hum", blink: st.blink ?? 0, look: st.look ?? 0, headTilt: st.headTilt ?? 0, facing: st.facing ?? 0,
    armFn: armBlend(pose[0], pose[1], pose[2]),
    front: (c) => { apronM(p, c); if (st.ladle !== false) ladleM(p, { ...c, ladleOut: pose[0] === "ladleOut" || (pose[1] === "ladleOut" && pose[2] > 0.5) }, st.chunk ?? 0); },
    headExtra: (c) => { if (st.sweat) sweat(p, c, st.sweat); } });
};
FACE.chewSqA = { eye: ["squeeze", "lid"], brow: [4, -3], mouth: "wave" };
FACE.chewSqB = { eye: ["squeeze", "lid"], brow: [4, -3], mouth: "o" };
FACE.bite = { eye: ["dot", "dot"], brow: [-4, -3], mouth: "O" };
/** st: { pose:[a,b,k], expr, blink, look, chunk, bites (notches), cheek 0..1 (chewing bulge), crumbs 0..1 (falling after a chomp) } */
export const drawFarmerM = (p, who = "a", st = {}) => { const o = who === "a" ? OUT_FA : OUT_FB, pose = st.pose ?? ["hang", "hang", 0]; let hand = null;
  bodyFront(p, o, { mode: st.mode ?? "stand", phase: st.phase ?? 0, lift: 34, seed: who === "a" ? 1877 : 1878, expr: st.expr ?? "neutral", blink: st.blink ?? 0, look: st.look ?? 0, headTilt: st.headTilt ?? 0, facing: st.facing ?? 0,
    armFn: armBlend(pose[0], pose[1], pose[2]),
    front: (c) => { bracesM(p, c, who === "a" ? "#7a4a2a" : "#2a2a34"); hand = c.arms[1] ? c.arms[1].pts[2] : null; },
    headExtra: (c) => { const u = c.u;
      if (st.cheek > 0) { const x = c.cx - 0.36 * c.W, y = c.hc + 0.26 * c.HH, r = 0.1 * c.W * st.cheek;                     // full cheek while chewing
        p.ell(x, y, r, r * 0.9, o.skin, 0); p.arc(x, y, r, r * 0.9, 110, 250, 2.4 * u); }
      if (st.chunk && hand) meatAt(p, hand[0] + 8 * u, hand[1] - 2 * u, 22 * u, who === "a" ? 3 : 5, 2.2 * u, -1, st.bites ?? 0);
      if (st.crumbs > 0 && st.crumbs < 1) for (let k = 0; k < 4; k++) { const t = st.crumbs, x = c.cx + 0.12 * c.W + (k - 1.5) * 9 * u, y = c.hc + 0.34 * c.HH + (40 + 30 * k) * u * t * t;
        p.ell(x + 6 * u * t * (k % 2 ? 1 : -1), y, 3.5 * u, 3 * u, k % 2 ? "#d9505a" : "#f2c9b8", 0.8 * u); }
      farmHatM(p, c, who === "a" ? "#e6c46a" : "#5a4030", who === "a" ? "#8a4a2a" : "#2a1a12"); if (who === "b") p.ell(c.cx, c.chin - 0.02 * c.HH, 0.34 * c.W, 0.12 * c.HH, "rgba(42,29,24,0.85)", 0); } });
};

// ---------- the chicken (400 x 400, soles at y 380) ----------
export const drawChickenM = (p, st = {}) => { const ph = st.ph ?? 0, fl = st.flap ?? 0, sq = st.squawk ?? 0, hop = 30 * fl, f = st.facing ?? 1;
  const g = p.g; g.save(); if (f < 0) { g.translate(400, 0); g.scale(-1, 1); }
  const by = 250 - hop;
  for (const s of [-1, 1]) { const k = Math.sin(ph * Math.PI * 2 + (s > 0 ? Math.PI : 0)) * 14; p.stroke([[200 + s * 22, by + 50], [200 + s * 22 + k, 375 - hop * 0.3]], 7, "#e8a03a"); p.stroke([[200 + s * 22 + k - 14, 378 - hop * 0.3], [200 + s * 22 + k + 18, 378 - hop * 0.3]], 6, "#e8a03a"); }
  p.ell(195, by, 95, 72, "#fbfaf4", 6);
  p.poly([[110, by - 20], [70, by - 70 - 20 * fl], [95, by - 10]], "#fbfaf4", 5);                                            // tail
  const wa = fl * 40; p.poly([[170, by - 20], [250, by - 10 - wa], [235, by + 30]], "#efeadc", 5);                          // wing
  p.ell(275, by - 75, 48, 46, "#fbfaf4", 6);                                                                                 // head
  p.poly([[262, by - 118], [272, by - 140], [284, by - 122], [296, by - 138], [302, by - 112]], "#e0453a", 4);               // comb
  p.poly([[318, by - 80], [358, by - 72 + 10 * sq], [318, by - 64]], "#f0b030", 4);                                           // beak
  if (sq > 0.3) p.poly([[318, by - 68], [352, by - 52], [318, by - 60]], "#f0b030", 4);
  p.ell(312, by - 50, 10, 14, "#e0453a", 3);
  p.ell(290, by - 86, 7, sq > 0.3 ? 9 : 6, INKM, 0);
  g.restore();
};

// ---------- vultures (800 x 800, centred): funny, bald pink head, white ruff, big wings ----------
export const drawVultureM = (p, st = {}) => { const fl = Math.sin((st.flap ?? 0) * Math.PI * 2), gag = st.gag ?? 0, f = st.facing ?? 1, bl = st.blink ?? 0;
  const g = p.g; g.save(); if (f < 0) { g.translate(800, 0); g.scale(-1, 1); }
  const wy = -90 * fl;                                                                                                        // wing tip lift
  for (const s of [-1, 1]) {
    const tip = [400 + s * 380, 330 + wy], mid = [400 + s * 220, 360 + wy * 0.55];
    const pts = [[400 + s * 60, 380], mid, tip];
    for (let k = 0; k < 5; k++) pts.push([tip[0] - s * (28 + k * 34), tip[1] + 40 + k * 18 + (k % 2) * 16]);                 // finger feathers
    pts.push([400 + s * 70, 450]);
    p.poly(pts, "#3a2c28", 7);
    p.stroke([[400 + s * 90, 400], [mid[0] + s * 20, mid[1] + 24]], 5, "#5a4840");
  }
  p.ell(400, 430, 95, 120, "#3f302b", 7);                                                                                     // body
  p.poly([[360, 540], [400, 610], [440, 540]], "#2e2220", 6);                                                                  // tail
  p.ell(400, 330, 74, 40, "#f4efe6", 6);                                                                                      // ruff
  const hx = 410, hy = 262 - 6 * gag;
  p.ell(hx, hy, 58, 54, gag > 0.2 ? "#d9a8a0" : "#e99a92", 6);                                                                // bald head
  if (gag > 0.2) { const gg = g.createRadialGradient(hx, hy + 20, 4, hx, hy + 20, 60); gg.addColorStop(0, `rgba(150,200,90,${0.7 * gag})`); gg.addColorStop(1, "rgba(150,200,90,0)"); g.fillStyle = gg; g.fillRect(hx - 60, hy - 40, 120, 110); }
  const open = gag > 0.5 ? 1 : 0;
  p.poly([[hx + 40, hy - 8], [hx + 100, hy + 2], [hx + 108, hy + 22], [hx + 92, hy + 18], [hx + 44, hy + 14]], "#efe2c0", 5);   // upper beak (hooked)
  if (open) p.poly([[hx + 44, hy + 20], [hx + 92, hy + 40 + 20 * gag], [hx + 40, hy + 34]], "#e6d6b0", 5);                   // lower beak open
  if (gag > 0.5) { p.ell(hx - 14, hy - 10, 12, 4, INKM, 0); p.stroke([[hx + 4, hy - 20], [hx + 22, hy - 12], [hx + 4, hy - 4]], 4, INKM); }  // squeezed eyes
  else if (bl > 0.5) p.stroke([[hx - 4, hy - 10], [hx + 22, hy - 10]], 4, INKM);
  else { p.ell(hx + 10, hy - 12, 13, 15, "#ffffff", 4); p.ell(hx + 14, hy - 10, 6, 7, INKM, 0); }
  p.stroke([[hx - 6, hy - 34 - 4 * gag], [hx + 26, hy - 28]], 4, INKM);                                                       // brow
  for (const s of [-1, 1]) p.stroke([[400 + s * 30, 540], [400 + s * 38, 590]], 6, "#cfbfa0");                                 // legs tucked
  g.restore();
  if (st.spew > 0) { g.save(); const sx = f > 0 ? 515 : 285; g.translate(sx, 300); if (f < 0) g.scale(-1, 1);
    for (let i = 0; i < 8; i++) { const t = st.spew, a = 0.15 + 0.85 * rndM(i, 4), d = 20 + 330 * t * (0.4 + 0.6 * rndM(i + 3, 4));
      meatAt(p, Math.cos(a) * d * 0.6, Math.sin(a) * d + 120 * t * t, 13 + 7 * rndM(i, 6), i + 2, 3); }
    g.restore(); }
};

// ---------- thought bubble (700 x 600): a lamb or a deer + "?" ----------
const lambM = (p, x, y, s) => { for (let i = 0; i < 7; i++) p.ell(x - 70 * s + (i % 4) * 46 * s, y - 20 * s + Math.floor(i / 4) * 40 * s, 40 * s, 36 * s, "#fbfaf4", 4 * s);
  p.ell(x + 110 * s, y - 30 * s, 36 * s, 30 * s, "#3a3230", 4 * s); p.ell(x + 96 * s, y - 52 * s, 16 * s, 9 * s, "#3a3230", 3 * s); p.dot(x + 118 * s, y - 36 * s, 4 * s, "#ffffff");
  for (const dx of [-60, -20, 30, 70]) p.stroke([[x + dx * s, y + 40 * s], [x + dx * s, y + 90 * s]], 9 * s, "#3a3230"); };
const deerM = (p, x, y, s) => { p.ell(x, y + 10 * s, 70 * s, 82 * s, "#b07a48", 5 * s); p.ell(x, y + 70 * s, 34 * s, 26 * s, "#e8d2b0", 4 * s); p.dot(x, y + 60 * s, 9 * s, INKM);
  for (const sx of [-1, 1]) { p.ell(x + sx * 72 * s, y - 30 * s, 34 * s, 16 * s, "#b07a48", 4 * s);
    p.stroke([[x + sx * 30 * s, y - 64 * s], [x + sx * 60 * s, y - 130 * s], [x + sx * 96 * s, y - 160 * s]], 9 * s, "#8a6038"); p.stroke([[x + sx * 52 * s, y - 112 * s], [x + sx * 30 * s, y - 150 * s]], 8 * s, "#8a6038"); }
  p.dot(x - 26 * s, y - 4 * s, 7 * s, INKM); p.dot(x + 26 * s, y - 4 * s, 7 * s, INKM); };
export const drawBubbleM = (p, kind = "lamb", k = 1) => { const g = p.g; g.save(); g.globalAlpha = Math.min(1, k * 1.4);
  const s = 0.6 + 0.4 * k, cx = 380, cy = 250;
  for (const [x, y, r] of [[-170, 0, 120], [-60, -90, 130], [80, -95, 125], [190, -10, 115], [80, 80, 130], [-80, 85, 125]]) p.ell(cx + x * s, cy + y * s, r * s, r * 0.85 * s, "#ffffff", 6);
  p.ell(cx, cy, 270 * s, 160 * s, "#ffffff", 0);
  p.ell(150, 470, 34 * s, 28 * s, "#ffffff", 5); p.ell(95, 545, 20 * s, 17 * s, "#ffffff", 4);
  if (kind === "lamb") lambM(p, cx - 20, cy + 10, 0.9 * s); else deerM(p, cx - 20, cy + 20, 0.85 * s);
  drawQ(p, cx + 200 * s, cy - 60 * s, 110 * s, "#e05a3a");
  g.restore(); };

// ---------- the kettle fire (300 x 300) ----------
export const drawFireM = (p, t = 0) => { for (let i = 0; i < 5; i++) { const x = 70 + i * 40, h = 90 + 50 * Math.sin(t * 6.28 * 2 + i * 1.7);
  p.poly([[x - 26, 270], [x - 8, 270 - h * 0.6], [x, 270 - h], [x + 10, 270 - h * 0.55], [x + 26, 270]], i % 2 ? "#ffb23a" : "#ff7a2a", 4);
  p.poly([[x - 12, 270], [x, 270 - h * 0.5], [x + 12, 270]], "#ffe58a", 0); }
  for (const [x0, x1] of [[40, 260], [60, 240]]) p.band([[x0, 280], [x1, 268]], "#6a4426", 16, 3); };
/** steam (300 x 300): soft white puffs rising, t loops */
export const drawSteamM = (p, t = 0) => { for (let i = 0; i < 4; i++) { const u = (t + i / 4) % 1, r = 26 + 46 * u;
  p.ell(150 + 30 * Math.sin(u * 6 + i), 260 - 220 * u, r, r * 0.8, `rgba(255,255,255,${(0.75 * (1 - u)).toFixed(3)})`, 0); } };
/** the channel's "?" (300 x 300) */
export const drawHookQM = (p, k = 1) => drawQ(p, 150, 150, 200 * k, "#ffffff");

/** soap splash (800 x 800): the toon splash recoloured to warm soap foam */
export const drawSoapSplashM = (p, t) => { fxSplash(p, t); const g = p.g; g.save(); g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(244,228,196,0.82)"; g.fillRect(0, 0, 800, 800); g.restore(); };
/** puffy cloud (512 x 256): white blobs, soft blue-grey underside */
export const cloudCanvasM = (seed = 0) => { const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d");
  const blobs = []; for (let i = 0; i < 7; i++) blobs.push([90 + i * 55 + rndM(i, seed) * 20, 150 - 60 * Math.sin((i / 6) * Math.PI) * (0.7 + 0.5 * rndM(i + 3, seed)), 48 + 34 * Math.sin((i / 6) * Math.PI) + 10 * rndM(i + 5, seed)]);
  g.fillStyle = "#c9d9ec"; for (const [x, y, r] of blobs) { g.beginPath(); g.arc(x, y + 10, r, 0, Math.PI * 2); g.fill(); } g.fillRect(90, 150, 330, 50);
  g.fillStyle = "#ffffff"; for (const [x, y, r] of blobs) { g.beginPath(); g.arc(x, y, r * 0.96, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = "#c9d9ec"; g.beginPath(); g.ellipse(256, 196, 190, 16, 0, 0, Math.PI * 2); g.fill();
  return c; };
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
// ================= "आगोको धुवाँ" (agoo) cast, Nepali; appended after thc.js (same module scope: bodyFront, seatedP, armMixC,
// hatchC, topi, sweat, glassAtC, phoneAtC, drawFriendT ...). Night campfire in a hill village. Suffix G on every name.
// Rules (scripts/agoo.md): the bed-wetting line is only a folk saying: never draw a bed or anything crude.
const rndG = (i, s = 1) => { const x = Math.sin(i * 53.9 + s * 17.3) * 43758.5453; return x - Math.floor(x); };

// ---------- faces + poses ----------
FACE.coughG = { eye: ["squeeze", "squeeze"], brow: [-5, 3], mouth: "O" };
FACE.squintG = { eye: ["squeeze", "lid"], brow: [-4, 2], mouth: "teeth" };
FACE.peekG = { eye: ["squeeze", "shock"], brow: [-4, -5], mouth: "wave" };
FACE.glareG = { eye: ["lid", "lid"], brow: [5, -1], mouth: "frown" };
FACE.knowG = { eye: ["happy", "happy"], brow: [4, -5], mouth: "smirk" };
FACE.suspG = { eye: ["lid", "lid"], brow: [5, 4], mouth: "dash" };
FACE.reliefG = { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" };
FACE.uhohG = { eye: ["small", "small"], brow: [-4, 3], mouth: "wave" };
FACE.noG = { eye: ["dot", "dot"], brow: [6, 0], mouth: "frown" };
FACE.explainG = { eye: ["dot", "dot"], brow: [-3, -4], mouth: "o" };
FACE.sheepG = { eye: ["dot", "dot"], brow: [-5, 3], mouth: "wave" };
FACE.giggleG = { eye: ["squeeze", "squeeze"], brow: [-3, -3], mouth: "grin" };
/** waving a hand in front of the face (w = -1..1 swings it) */
POSES.fanG = (c) => { const S = c.sh(1), w = c.wv ?? 0; return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.2 * c.T.a + 14 * c.u, S[1] + 0.05 * c.HH], [c.tcx + (0.75 + 0.35 * w) * c.T.a + 10 * c.u, c.chin - (0.55 + 0.12 * w) * c.HH]], front: true }]; };
POSES.fanLG = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.2 * c.T.a - 14 * c.u, S[1] + 0.05 * c.HH], [c.tcx - 0.9 * c.T.a - 12 * c.u, c.chin - 0.55 * c.HH]], front: true }, { pts: c.hang(1, 0), front: false }]; };
POSES.kneesG = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.25 * c.T.a + 10 * c.u), S[1] + 0.35 * c.HH], [c.tcx + s * (1.0 * c.T.a + 6 * c.u), c.torsoBot + 0.12 * c.HH]], front: false }; });
POSES.runG = (c) => [-1, 1].map((s) => { const S = c.sh(s), w = (c.wv ?? 0) * s; return { pts: [S, [c.tcx + s * (1.15 * c.T.a + 10 * c.u), S[1] + (0.3 - 0.2 * w) * c.HH], [c.tcx + s * (0.9 * c.T.a + 12 * c.u) + 10 * c.u * w, S[1] + (0.18 - 0.4 * w) * c.HH]], front: false }; });
POSES.duckG = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.2 * c.T.a + 18 * c.u), S[1] - 0.3 * c.HH], [c.tcx + s * 0.35 * c.T.a, c.crown + 0.06 * c.HH]], front: true }; });
POSES.filmG = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.2 * c.T.a + 20 * c.u, S[1] + 0.25 * c.HH], [c.tcx + 0.95 * c.T.a + 14 * c.u, c.chin - 0.05 * c.HH]], front: true }]; };
POSES.palmG = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.2 * c.T.a + 22 * c.u, S[1] + 0.2 * c.HH], [c.tcx + 1.05 * c.T.a + 46 * c.u, S[1] - 0.1 * c.HH]], front: false }]; };
POSES.dustG = (c) => [-1, 1].map((s) => { const S = c.sh(s), w = c.wv ?? 0; return { pts: [S, [c.tcx + s * (1.1 * c.T.a + 8 * c.u), S[1] + 0.4 * c.HH], [c.tcx + s * (0.25 + 0.12 * w * s) * c.T.a, c.chin + 0.55 * c.HH]], front: true }; });
/** like armMixC, plus a wave value passed to the poses (fanning, running arms) */
const armMixG = (L, R, wv = 0) => (ctx) => { const c = { ...ctx, t: 0, wv }; c.sh = (side) => [ctx.tcx + side * 0.85 * ctx.T.a, ctx.chin + 0.12 * ctx.HH];
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  for (const [spec, i] of [[L, 0], [R, 1]]) { const A = POSES[spec[0]](c)[i], B = POSES[spec[1]](c)[i], k = spec[2];
    ctx.arms[i] = { pts: A.pts.map((q, j) => lerp(q, B.pts[j], k)), front: k > 0.5 ? B.front : A.front }; } };

// ---------- outfits ----------
const OUT_G = {
  hero: { jacket: "#2f78a8", pants: "#2a3048", boots: INK, skin: WHITE_C, hat: "hair", hair: "#1a1412", ref: true, build: "ref" },
  uncle: { jacket: "#d9cdb0", pants: "#4a3a2e", boots: INK, skin: WHITE_C, hat: "hair", hair: "#cfcac0", moustache: "#e8e4dc", ref: true, build: "refStout" },
  didi: { jacket: "#e07b2a", pants: "#3b2f2a", boots: INK, skin: WHITE_C, hat: "hair", hair: "#1f1816", ref: true, build: "ref" },
  pal: { jacket: "#b23a30", pants: "#4a3a2e", boots: INK, skin: WHITE_C, hat: "hair", hair: "#241a17", moustache: "#241612", ref: true, build: "refStout", knit: true },
  dai: { jacket: "#6a8a3a", pants: "#2f2a3a", boots: INK, skin: WHITE_C, hat: "hair", hair: "#221a17", moustache: "#241612", ref: true, build: "ref" },
};
/** the hero's zip jacket + a dhaka-weave muffler */
const heroClothesG = (p, c) => { const { tcx, T, chin, HH, u, torsoBot, tp } = c;
  p.clip(tp, () => { p.stroke([[tcx, chin + 0.05 * HH], [tcx, torsoBot]], 2.4 * u, "rgba(20,30,50,0.55)");
    for (const s of [-1, 1]) p.poly([[tcx + s * 0.55 * T.a, torsoBot - 0.45 * HH], [tcx + s * 1.0 * T.a, torsoBot - 0.45 * HH], [tcx + s * 1.0 * T.a, torsoBot - 0.36 * HH], [tcx + s * 0.55 * T.a, torsoBot - 0.36 * HH]], shade("#2f78a8", 0.8), 1.6 * u);
    p.band([[tcx - 1.4 * T.a, torsoBot - 0.05 * HH], [tcx + 1.4 * T.a, torsoBot - 0.05 * HH]], shade("#2f78a8", 0.75), 0.08 * HH, 0);
    hatchC(p, tp, "rgba(20,26,48,0.14)", 9, 0.75, 1.4); });
  dhakaBandG(p, [[tcx - 0.95 * T.a, chin + 0.02 * HH], [tcx + 0.95 * T.a, chin + 0.02 * HH]], 0.15 * HH, u);
  const tail = [[tcx + 0.35 * T.a, chin + 0.05 * HH], [tcx + 0.5 * T.a, chin + 0.42 * HH], [tcx + 0.3 * T.a, chin + 0.44 * HH], [tcx + 0.15 * T.a, chin + 0.08 * HH]];
  p.poly(tail, "#a8303a", 2 * u); p.clip(tail, () => { for (let i = 0; i < 5; i++) p.dot(tcx + 0.33 * T.a, chin + (0.12 + i * 0.07) * HH, 2.4 * u, ["#e2b33c", "#f2ecdf", "#2f5f9e"][i % 3]); });
  for (let i = 0; i < 4; i++) p.stroke([[tcx + (0.17 + i * 0.045) * T.a, chin + 0.44 * HH], [tcx + (0.17 + i * 0.045) * T.a, chin + 0.5 * HH]], 1.6 * u, "#a8303a"); };
/** a dhaka-weave band (muffler, shawl edge) along a line */
const dhakaBandG = (p, line, w, u, base = "#a8303a") => { p.band(line, base, w, 2 * u, "round");
  const [a, b] = line, n = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (9 * u)));
  for (let i = 1; i < n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; p.dot(x, y - 0.18 * w, 2.2 * u, ["#e2b33c", "#f2ecdf", "#2f5f9e", "#2f7a5a"][i % 4]); p.dot(x + 4 * u, y + 0.2 * w, 1.8 * u, ["#f2ecdf", "#e2b33c"][i % 2]); } };
/** a striped shawl over the shoulders (uncle: cream/brown, didi: maroon with a dhaka edge) */
const shawlG = (p, c, col, stripe, dhaka) => { const { tcx, T, chin, HH, u, torsoBot } = c;
  const pts = [[tcx - 1.3 * T.a, chin + 0.25 * HH], [tcx - 0.6 * T.a, chin - 0.04 * HH], [tcx + 0.6 * T.a, chin - 0.04 * HH], [tcx + 1.3 * T.a, chin + 0.25 * HH], [tcx + 1.2 * T.a, torsoBot - 0.25 * HH], [tcx + 0.3 * T.a, chin + 0.55 * HH], [tcx - 0.3 * T.a, chin + 0.62 * HH], [tcx - 1.2 * T.a, torsoBot - 0.2 * HH]];
  p.poly(pts, col, 3 * u);
  p.clip(pts, () => { for (let k = 0; k < 7; k++) p.band([[tcx - 1.6 * T.a, chin + (0.05 + k * 0.12) * HH], [tcx + 1.6 * T.a, chin + (0.15 + k * 0.12) * HH]], stripe, 0.025 * HH, 0); hatchC(p, pts, "rgba(36,23,38,0.12)", 8, 0.8, 1.4); });
  if (dhaka) dhakaBandG(p, [[tcx - 1.2 * T.a, torsoBot - 0.22 * HH], [tcx + 0.28 * T.a, chin + 0.6 * HH]], 0.06 * HH, u, "#7a2f52");
  p.poly(pts, null, 3 * u);
  for (let i = 0; i < 6; i++) { const x = tcx - 1.2 * T.a + i * 0.05 * T.a, y = torsoBot - 0.2 * HH - i * 0.03 * HH; p.stroke([[x, y], [x - 2 * u, y + 0.07 * HH]], 1.6 * u, shade(col, 0.7)); } };
/** a knitted cap (dai) */
const beanieG = (p, c) => { const { cx, crown, HH, u, W } = c, yb = crown + 0.26 * HH;
  const pts = []; for (let i = 0; i <= 16; i++) { const a = Math.PI + (i / 16) * Math.PI; pts.push([cx + 0.5 * W * Math.cos(a), yb + 0.34 * HH * Math.sin(a)]); }
  p.poly(pts, "#c8303a", 3 * u); p.clip(pts, () => { for (let k = -6; k <= 6; k++) p.stroke([[cx + k * 0.08 * W, yb], [cx + k * 0.06 * W, yb - 0.36 * HH]], 1.6 * u, "rgba(36,23,38,0.25)"); });
  p.band([[cx - 0.52 * W, yb], [cx + 0.52 * W, yb]], "#f2ecdf", 0.08 * HH, 2.4 * u, "round"); p.ell(cx, crown - 0.06 * HH, 0.09 * W, 0.09 * W, "#f2ecdf", 2.6 * u); };
/** round specs (uncle) */
const specsG = (p, c) => { const { cx, hc, u } = c; for (const s of [-1, 1]) p.ell(cx + s * 13 * u, hc - 1 * u, 10 * u, 9 * u, "rgba(220,240,255,0.18)", 2.2 * u); p.stroke([[cx - 3 * u, hc - 2 * u], [cx + 3 * u, hc - 2 * u]], 2 * u); };
const handsG = (p, c) => { for (const a of c.arms) if (a) { const H = a.pts[2]; p.dot(H[0], H[1], 7.8 * c.u, "rgba(236,230,220,0.55)"); p.dot(H[0], H[1], 5.8 * c.u); } };
const LEG_G = 152;

/** one person (600 x 1000). who: hero|uncle|didi|dai. st: { mode sit|stand|march, phase, L, R, wv, expr, blink, look, facing, tilt, headTilt,
 *  sweat, blush, glass, phone, cough 0..1 (cheeks puff), soot 0..1 (smudges), back } */
export const drawPersonG = (p, who, st = {}) => { const o = OUT_G[who];
  const body = () => bodyFront(p, o, { mode: st.mode === "sit" || st.mode == null ? "sit" : st.mode, phase: st.phase ?? 0, lift: 40, seed: { hero: 4101, uncle: 4102, didi: 4103, dai: 4104, pal: 3082 }[who],
    expr: st.expr ?? "neutral", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0, tilt: st.tilt ?? 0, headTilt: st.headTilt ?? 0, back: !!st.back,
    armFn: armMixG(st.L ?? ["hang", "hang", 0], st.R ?? ["hang", "hang", 0], st.wv ?? 0),
    front: (c) => { if (who === "hero") heroClothesG(p, c); else if (who === "uncle") shawlG(p, c, "#e8dcc0", "rgba(120,80,50,0.55)", false);
      else if (who === "pal") clothesC(p, c, o);
      else if (who === "didi") { clothesC(p, c, o); shawlG(p, c, "#8a2f4a", "rgba(255,200,120,0.35)", true); }
      else { const { tcx, T, chin, HH, u, torsoBot, tp } = c; p.clip(tp, () => { for (let k = 0; k < 6; k++) p.stroke([[tcx - 1.4 * T.a, chin + (0.15 + k * 0.15) * HH], [tcx + 1.4 * T.a, chin + (0.15 + k * 0.15) * HH]], 2 * u, "rgba(30,40,20,0.35)"); hatchC(p, tp, "rgba(30,40,20,0.12)", 9, 0.75, 1.4); });
        p.stroke([[tcx, chin + 0.05 * HH], [tcx, torsoBot]], 2.2 * u, "rgba(30,40,20,0.5)"); } },
    afterHead: (c) => { const u = c.u, R = c.arms[1]?.pts[2];
      for (const a of c.arms) if (a && a.pts[2][1] < c.chin + 0.25 * c.HH) p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]).slice(4), 3.4 * u, INK);
      if (st.glass != null && R) glassAtC(p, R[0] + 4 * u, R[1] + 2 * u, u, st.glass, st.steam ?? -1, 0);
      if (st.phone && R) phoneBackG(p, R[0], R[1] - 6 * u, u, st.rec ?? 0);
      handsG(p, c); },
    headExtra: (c) => { if (st.back) return;
      if (who === "hero") topi(p, c, "#8a2f3a"); else if (who === "uncle") { topi(p, c, "#2f4a6a"); specsG(p, c); } else if (who === "dai") beanieG(p, c); else if (who === "pal") topi(p, c, "#2f5a3a");
      else p.ell(c.cx + 0.4 * c.W, c.hc - 0.32 * c.HH, 20 * c.u, 18 * c.u, o.hair, 3 * c.u);
      if (st.cough) for (const s of [-1, 1]) p.ell(c.cx + s * 0.3 * c.W, c.hc + 0.16 * c.HH, 10 * c.u * st.cough, 7 * c.u * st.cough, "rgba(240,150,150,0.55)", 0);
      if (st.blush) for (const s of [-1, 1]) p.ell(c.cx + s * 0.27 * c.W, c.hc + 0.1 * c.HH, 9 * c.u, 4.5 * c.u, `rgba(240,110,120,${(0.55 * st.blush).toFixed(2)})`, 0);
      if (st.soot) { const g = p.g; g.save(); g.globalAlpha = 0.35 * st.soot; for (let i = 0; i < 5; i++) p.ell(c.cx + (rndG(i, 2) - 0.5) * 0.7 * c.W, c.hc + (rndG(i, 3) - 0.2) * 0.4 * c.HH, (5 + 6 * rndG(i, 4)) * c.u, (4 + 4 * rndG(i, 5)) * c.u, "#5a5a66", 0); g.restore(); }
      if (st.sweat) sweat(p, c, st.sweat); } });
  if ((st.mode ?? "sit") === "sit") seatedP(p, o, LEG_G, 0.25, body); else body(); };
/** the phone seen from behind while filming: dark back, lens, a red REC dot that blinks */
const phoneBackG = (p, x, y, u, rec) => { p.poly([[x - 15 * u, y - 30 * u], [x + 15 * u, y - 30 * u], [x + 15 * u, y + 10 * u], [x - 15 * u, y + 10 * u]], "#2a2a36", 2.6 * u);
  p.ell(x - 7 * u, y - 22 * u, 4 * u, 4 * u, "#111118", 1.6 * u); p.ell(x - 7 * u, y - 22 * u, 1.6 * u, 1.6 * u, "#8fd4ff", 0);
  if (rec) p.dot(x + 7 * u, y - 22 * u, 2.8 * u, "#ff3a3a"); };

// ---------- smoke ----------
/** an inked smoke puff (300 x 300): cluster of balls; k = 0 dark/dense .. 1 pale; eyes: draw two sly eyes (the "pet" gag) */
export const drawPuffG = (p, k = 0, seed = 1, eyes = 0, look = 0) => { const base = mix("#8e93a2", "#d6d8e0", k), hi = mix("#b4b8c4", "#f2f3f6", k);
  const balls = []; for (let i = 0; i < 6; i++) { const a = rndG(i, seed) * 6.28, d = 40 + 30 * rndG(i, seed + 2); balls.push([150 + Math.cos(a) * d, 158 + Math.sin(a) * d * 0.8, 46 + 22 * rndG(i, seed + 4)]); }
  balls.push([150, 150, 70]);
  for (const [x, y, r] of balls) p.ell(x, y, r, r * 0.9, base, 9);
  for (const [x, y, r] of balls) p.ell(x, y, r - 8, r * 0.9 - 8, base, 0);
  for (const [x, y, r] of balls) p.ell(x - r * 0.3, y - r * 0.35, r * 0.4, r * 0.24, hi, 0);
  if (eyes) { const g = p.g; g.save(); g.globalAlpha = eyes; for (const s of [-1, 1]) { p.ell(150 + s * 26, 150, 15, 18, "#ffffff", 5); p.dot(150 + s * 26 + 6 * look, 154, 7); p.stroke([[150 + s * 10, 124 + (s < 0 ? 6 : -2)], [150 + s * 42, 122 + (s < 0 ? -2 : 6)]], 6); }
    p.arc(156, 186, 22, 10, 10, 170, 6); g.restore(); } };
/** a thin smoke wisp curl (400 x 200), alpha-blended over faces */
export const drawWispG = (p, t = 0) => { const g = p.g; for (let j = 0; j < 3; j++) { const pts = []; for (let i = 0; i <= 24; i++) { const x = 20 + i * 15, y = 100 + (j - 1) * 34 + 22 * Math.sin(i * 0.45 + t * 6.28 + j * 1.7); pts.push([x, y]); }
  g.save(); g.globalAlpha = 0.55 - 0.12 * j; p.stroke(pts, 16 - 3 * j, "#e4e6ee"); g.restore(); g.save(); g.globalAlpha = 0.35; p.stroke(pts, 3, "#7a7f90"); g.restore(); } };

// ---------- fire ----------
/** a campfire flame bundle (500 x 600): layered tongues, t loops */
export const drawFireG = (p, t = 0, seed = 1) => { const g = p.g, ph = t * 6.28;
  const tongue = (x0, h, w, col, sway, ink) => { const tip = [x0 + sway, 560 - h]; g.beginPath(); g.moveTo(x0 - w, 560); g.bezierCurveTo(x0 - w * 1.25, 560 - h * 0.45, tip[0] - w * 0.3, 560 - h * 0.8, tip[0], tip[1]);
    g.bezierCurveTo(tip[0] + w * 0.3, 560 - h * 0.8, x0 + w * 1.25, 560 - h * 0.45, x0 + w, 560); g.quadraticCurveTo(x0, 590, x0 - w, 560); g.fillStyle = col; g.fill(); if (ink) { g.lineWidth = ink; g.strokeStyle = INK; g.stroke(); } };
  const T5 = [[-120, 0.62, 70], [-55, 0.85, 80], [10, 1.0, 92], [80, 0.8, 78], [140, 0.58, 64]];
  for (const [i, [dx, hk, w]] of T5.entries()) tongue(250 + dx, (360 + 60 * Math.sin(ph * 2 + i * 1.3 + seed)) * hk, w, "#e8461e", 22 * Math.sin(ph * 1.5 + i + seed), 7);
  for (const [i, [dx, hk, w]] of T5.entries()) tongue(250 + dx * 0.85, (280 + 50 * Math.sin(ph * 2.5 + i * 1.7 + seed)) * hk, w * 0.72, "#ff8a1e", 16 * Math.sin(ph * 1.7 + i + seed), 0);
  for (const [i, [dx, hk, w]] of T5.slice(1, 4).entries()) tongue(250 + dx * 0.7, (190 + 40 * Math.sin(ph * 3 + i * 2.1 + seed)) * hk, w * 0.5, "#ffc83a", 10 * Math.sin(ph * 2 + i + seed), 0);
  tongue(250, 110 + 25 * Math.sin(ph * 4 + seed), 34, "#fff4c0", 5 * Math.sin(ph * 3), 0);
  // loose flame licks above
  for (let i = 0; i < 3; i++) { const u = (t * 2 + i / 3 + rndG(i, seed)) % 1, x = 250 + (rndG(i, seed + 5) - 0.5) * 160 + 20 * Math.sin(u * 9), y = 560 - 330 - 160 * u, r = 22 * (1 - u) + 4;
    g.save(); g.globalAlpha = 1 - u; p.ell(x, y, r * 0.7, r * 1.2, u < 0.5 ? "#ff8a1e" : "#e8461e", 4); g.restore(); } };
/** a soft radial glow (300 x 300), additive */
export const drawGlowG = (p, col = "255,150,60", a = 0.8) => { const g = p.g, gr = g.createRadialGradient(150, 150, 0, 150, 150, 148); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(0.35, `rgba(${col},${(a * 0.35).toFixed(2)})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(0, 0, 300, 300); };
/** rising embers (300 x 600), additive; t loops */
export const drawEmbersG = (p, t = 0, n = 16) => { for (let i = 0; i < n; i++) { const u = (t + rndG(i, 7)) % 1, x = 150 + (rndG(i, 8) - 0.5) * 160 + 30 * Math.sin(u * 7 + i), y = 580 - 560 * u, r = 4 + 4 * rndG(i, 9);
  p.dot(x, y, r * 2.2, `rgba(255,140,40,${(0.35 * (1 - u)).toFixed(2)})`); p.dot(x, y, r, `rgba(255,${200 + Math.round(40 * rndG(i, 3))},120,${(1 - u).toFixed(2)})`); } };

// ---------- the science arrows ----------
/** a chunky cartoon arrow (500 x 200) pointing right; cool = blue air, else warm orange; squash 0..1 (piled up against something) */
export const drawArrowG = (p, cool = 1, squash = 0) => { const g = p.g, col = cool ? "#5ab8ff" : "#ff9a3a", hi = cool ? "#c8ecff" : "#ffe0a8", L = 470 - 220 * squash, H0 = 46 + 18 * squash;
  const pts = [[20, 100 - H0 / 2], [L - 120, 100 - H0 / 2], [L - 120, 30], [L, 100], [L - 120, 170], [L - 120, 100 + H0 / 2], [20, 100 + H0 / 2]];
  g.save(); g.shadowColor = cool ? "rgba(90,184,255,0.9)" : "rgba(255,154,58,0.9)"; g.shadowBlur = 26; p.poly(pts, col, 0); g.restore();
  p.poly(pts, col, 8); p.stroke([[40, 100 - H0 / 4], [L - 140, 100 - H0 / 4]], 7, hi);
  for (let i = 0; i < 3; i++) { const x = 60 + i * 40; g.save(); g.globalAlpha = 0.5 - i * 0.15; p.stroke([[x - 60, 100 + (i - 1) * 40], [x - 20, 100 + (i - 1) * 40]], 6, hi); g.restore(); } };
/** a rising warm-air swirl (400 x 700): an S curve with an arrowhead at the top; t animates the dashes */
export const drawRiseG = (p, t = 0) => { const g = p.g, pts = []; for (let i = 0; i <= 30; i++) { const v = i / 30; pts.push([200 + 90 * Math.sin(v * 7 + 0.5), 660 - 560 * v]); }
  g.save(); g.shadowColor = "rgba(255,150,60,0.95)"; g.shadowBlur = 30; p.stroke(pts, 34, "#ff9a3a"); g.restore();
  p.stroke(pts, 40, INK); p.stroke(pts, 28, "#ff9a3a"); g.save(); g.setLineDash([26, 30]); g.lineDashOffset = -t * 56; p.stroke(pts, 9, "#ffe0a8"); g.restore();
  const a = pts[pts.length - 1], b = pts[pts.length - 3], ang = Math.atan2(a[1] - b[1], a[0] - b[0]), hd = [[a[0] + 46 * Math.cos(ang), a[1] + 46 * Math.sin(ang)], [a[0] + 46 * Math.cos(ang + 2.3), a[1] + 46 * Math.sin(ang + 2.3)], [a[0] + 46 * Math.cos(ang - 2.3), a[1] + 46 * Math.sin(ang - 2.3)]];
  p.poly(hd, "#ff9a3a", 8); };
/** a soft "low pressure" swirl in front of the hero (300 x 300), additive-ish */
export const drawSwirlG = (p, t = 0) => { const g = p.g; for (let j = 0; j < 3; j++) { const pts = []; for (let i = 0; i <= 40; i++) { const a = i * 0.2 + t * 6.28 + j * 2.1, r = 20 + i * 2.8; pts.push([150 + r * Math.cos(a), 150 + 0.6 * r * Math.sin(a)]); }
  g.save(); g.globalAlpha = 0.6; p.stroke(pts, 7, "#c8ecff"); g.restore(); } };
/** the dashed path on the ground from the fire to the hero (600 x 200), flat, glowing; t animates */
export const drawPathG = (p, t = 0) => { const g = p.g; g.save(); g.shadowColor = "rgba(255,220,140,0.9)"; g.shadowBlur = 20; g.setLineDash([40, 30]); g.lineDashOffset = -t * 70;
  p.stroke([[30, 100], [520, 100]], 22, "#ffe08a"); g.restore(); p.poly([[520, 50], [590, 100], [520, 150]], "#ffe08a", 6); };

// ================= "पछाडि खाली छ" (bus) cast, Nepali comedy; appended after agoo.js (same module scope: bodyFront, seatedP, armMixC,
// hatchC, topi, sweat, curve, txt, drawPuffP, drawGlowG ...). Suffix Bs on every name.
// Rules (scripts/bus.md): comedy, not mockery: archetypes are never ugly, poor-looking or tied to any group; generic clothes;
// smells/breath are cartoon clouds and lines; no real company names, plates or logos.
const rndBs = (i, s = 1) => { const x = Math.sin(i * 41.3 + s * 29.7) * 43758.5453; return x - Math.floor(x); };
const DEVA_BS = "'Kohinoor Devanagari', 'Devanagari Sangam MN', sans-serif";
const txtBs = (g, s, x, y, px, col, stroke = null, sw = 0, align = "center") => { g.save(); g.font = `bold ${px}px ${DEVA_BS}`; g.textAlign = align; g.textBaseline = "middle"; g.lineJoin = "round";
  if (stroke) { g.lineWidth = sw; g.strokeStyle = stroke; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); g.restore(); };
export const npBs = (n) => String(n).replace(/[0-9]/g, (d) => "०१२३४५६७८९"[+d]);

// ---------- faces ----------
FACE.hopeBs = { eye: ["dot", "dot"], brow: [-5, -6], mouth: "smileWide" };
FACE.squishBs = { eye: ["squeeze", "squeeze"], brow: [-4, 3], mouth: "wave" };
FACE.grossBs = { eye: ["squeeze", "squeeze"], brow: [5, -3], mouth: "teeth" };
FACE.deadBs = { eye: ["lid", "lid"], brow: [1, 1], mouth: "dash" };
FACE.sideBs = { eye: ["lid", "lid"], brow: [2, -2], mouth: "dash" };
FACE.smugBs = { eye: ["lid", "lid"], brow: [3, -6], mouth: "smirk" };
FACE.winkBs = { eye: ["dot", "happy"], brow: [-3, -6], mouth: "grin" };
FACE.shoutBs = { eye: ["happy", "happy"], brow: [-6, -7], mouth: "laugh" };
FACE.grinBs = { eye: ["happy", "happy"], brow: [-2, -3], mouth: "grin" };
FACE.humBs = { eye: ["happy", "happy"], brow: [-2, -1], mouth: "o" };
FACE.chewBs = { eye: ["dot", "dot"], brow: [-3, -5], mouth: "grin" };
FACE.realBs = { eye: ["shock", "shock"], brow: [-7, -6], mouth: "dash" };
FACE.askBs = { eye: ["dot", "dot"], brow: [-6, -4], mouth: "o" };
FACE.sleepBs = { eye: ["dash", "dash"], brow: [0, 1], mouth: "O" };
FACE.yellBs = { eye: ["dot", "dot"], brow: [4, -3], mouth: "O" };
FACE.panicBs = { eye: ["shock", "shock"], brow: [-6, 2], mouth: "teeth" };
FACE.proudBs = { eye: ["happy", "happy"], brow: [-3, -4], mouth: "smileWide" };
FACE.calmBs = { eye: ["lid", "lid"], brow: [0, -1], mouth: "smile" };

// ---------- arm poses (armMixBs blends each arm on its own) ----------
POSES.gripUpBs = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.2 * c.T.a - 22 * c.u, S[1] - 0.42 * c.HH], [c.tcx - 0.95 * c.T.a - 30 * c.u, c.crown - 0.22 * c.HH]], front: false }, { pts: c.hang(1, 0), front: false }]; };
POSES.slapUpBs = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.2 * c.T.a + 30 * c.u, S[1] - 0.12 * c.HH], [c.tcx + 1.1 * c.T.a + 46 * c.u, S[1] - 0.58 * c.HH]], front: false }]; };
POSES.slapHitBs = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.2 * c.T.a + 30 * c.u, S[1] + 0.04 * c.HH], [c.tcx + 1.2 * c.T.a + 60 * c.u, S[1] + 0.1 * c.HH]], front: false }]; };
POSES.railBs = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.25 * c.T.a + 22 * c.u, S[1] - 0.48 * c.HH], [c.tcx + 0.85 * c.T.a + 14 * c.u, c.crown - 0.32 * c.HH]], front: false }]; };
POSES.railLBs = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.25 * c.T.a - 22 * c.u, S[1] - 0.48 * c.HH], [c.tcx - 0.85 * c.T.a - 14 * c.u, c.crown - 0.32 * c.HH]], front: false }, { pts: c.hang(1, 0), front: false }]; };
POSES.pouchBs = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.1 * c.T.a + 10 * c.u, S[1] + 0.42 * c.HH], [c.tcx + 0.5 * c.T.a, c.chin + 0.5 * c.HH]], front: true }]; };
POSES.thumbUpBs = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.2 * c.T.a + 22 * c.u, S[1] + 0.3 * c.HH], [c.tcx + 1.0 * c.T.a + 30 * c.u, S[1] - 0.12 * c.HH]], front: false }]; };
POSES.swimBs = (c) => [-1, 1].map((s) => { const S = c.sh(s), w = (c.wv ?? 0) * s; return { pts: [S, [c.tcx + s * (1.2 * c.T.a + 22 * c.u), S[1] - (0.3 + 0.22 * w) * c.HH], [c.tcx + s * (0.8 * c.T.a + 46 * c.u), S[1] - (0.78 - 0.3 * w) * c.HH]], front: false }; });
POSES.pinnedBs = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.0 * c.T.a + 2 * c.u), S[1] + 0.36 * c.HH], [c.tcx + s * 0.78 * c.T.a, c.torsoBot - 0.18 * c.HH]], front: true }; });
POSES.earBs = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.22 * c.T.a + 16 * c.u, S[1] + 0.18 * c.HH], [c.tcx + 0.98 * c.T.a + 8 * c.u, c.chin - 0.48 * c.HH]], front: true }]; };
POSES.pokeBs = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.15 * c.T.a + 30 * c.u, S[1] + 0.18 * c.HH], [c.tcx + 1.15 * c.T.a + 70 * c.u, S[1] + 0.05 * c.HH]], front: false }]; };
POSES.headBagBs = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.2 * c.T.a + 18 * c.u), S[1] - 0.36 * c.HH], [c.tcx + s * 0.55 * c.T.a, c.crown - 0.06 * c.HH]], front: false }; });
POSES.strapsBs = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.08 * c.T.a + 6 * c.u), S[1] + 0.34 * c.HH], [c.tcx + s * 0.42 * c.T.a, c.chin + 0.28 * c.HH]], front: true }; });
POSES.lapBs = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.08 * c.T.a + 8 * c.u), S[1] + 0.42 * c.HH], [c.tcx + s * 0.35 * c.T.a, c.torsoBot - 0.02 * c.HH]], front: true }; });
POSES.paperBs = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.1 * c.T.a + 14 * c.u), S[1] + 0.32 * c.HH], [c.tcx + s * 0.75 * c.T.a, c.chin + 0.12 * c.HH]], front: true }; });
POSES.pushBs = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.2 * c.T.a + 40 * c.u, S[1] + 0.12 * c.HH], [c.tcx + 1.2 * c.T.a + 84 * c.u, S[1] + 0.2 * c.HH]], front: false }]; };
POSES.waveBs = (c) => { const S = c.sh(1), w = c.wv ?? 0; return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.18 * c.T.a + 18 * c.u, S[1] - 0.2 * c.HH], [c.tcx + 1.1 * c.T.a + (28 + 16 * w) * c.u, S[1] - 0.68 * c.HH]], front: false }]; };
POSES.flapBs = (c) => [-1, 1].map((s) => { const S = c.sh(s), w = (c.wv ?? 0) * s; return { pts: [S, [c.tcx + s * (1.25 * c.T.a + 26 * c.u), S[1] - (0.1 + 0.2 * w) * c.HH], [c.tcx + s * (1.3 * c.T.a + 52 * c.u), S[1] - (0.5 + 0.3 * w) * c.HH]], front: false }; });
const armMixBs = (L, R, wv = 0) => (ctx) => { const c = { ...ctx, t: 0, wv }; c.sh = (side) => [ctx.tcx + side * 0.85 * ctx.T.a, ctx.chin + 0.12 * ctx.HH];
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  for (const [spec, i] of [[L, 0], [R, 1]]) { const A = POSES[spec[0]](c)[i], B = POSES[spec[1]](c)[i], k = spec[2];
    ctx.arms[i] = { pts: A.pts.map((q, j) => lerp(q, B.pts[j], k)), front: k > 0.5 ? B.front : A.front }; } };
const handsBs = (p, c) => { for (const a of c.arms) if (a) { const H = a.pts[2]; p.dot(H[0], H[1], 7.8 * c.u, "rgba(236,230,220,0.55)"); p.dot(H[0], H[1], 5.8 * c.u); } };
const foreBs = (p, c) => { for (const a of c.arms) if (a && a.pts[2][1] < c.chin + 0.25 * c.HH) p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]).slice(4), 3.4 * c.u, INK); };
/** a flat open palm (the slap hand), drawn at the hand end */
const palmBs = (p, x, y, u, ang = 0) => { const g = p.g; g.save(); g.translate(x, y); g.rotate(ang); p.ell(0, 0, 9 * u, 11 * u, "#F4F3EF", 2.6 * u); for (let i = 0; i < 4; i++) p.stroke([[-6 * u + i * 4 * u, -8 * u], [-7 * u + i * 4.4 * u, -18 * u]], 3.4 * u, INK); g.restore(); };
const thumbBs = (p, x, y, u) => { p.ell(x, y, 8 * u, 7 * u, "#F4F3EF", 2.6 * u); p.band([[x - 2 * u, y - 4 * u], [x - 1 * u, y - 18 * u]], "#F4F3EF", 5 * u, 2.4 * u, "round"); };

// ---------- outfits ----------
const WHITE_BS = "#F4F3EF";
const OUT_BS = {
  narr: { jacket: "#e07b2a", pants: "#2a3048", boots: INK, skin: WHITE_BS, hat: "hair", hair: "#1a1412", hairCut: 0.3, ref: true, build: "refBs", vol: true },
  khal: { jacket: "#c8303a", pants: "#2f3a5a", boots: INK, skin: WHITE_BS, hat: "hair", hair: "#1a1412", hairCut: 0.27, ref: true, build: "refBs", vol: true },
  pit: { jacket: "#9cc8e8", pants: "#4a3a2e", boots: INK, skin: WHITE_BS, hat: "hair", hair: "#bdb8ae", moustache: "#8a8478", ref: true, build: "refBsStout", vol: true },
  gut: { jacket: "#6a4a3a", pants: "#3a3030", boots: INK, skin: WHITE_BS, hat: "hair", hair: "#c8c4bc", moustache: "#3a3430", ref: true, build: "refBsStout", vol: true },
  stud: { jacket: "#2f8a8a", pants: "#2a3048", boots: INK, skin: WHITE_BS, hat: "hair", hair: "#201814", hairCut: 0.32, ref: true, build: "refBs", vol: true },
};
/** the narrator's zip jacket, pocket, backpack straps */
const narrClothesBs = (p, c, back) => { const { tcx, T, chin, HH, u, torsoBot, tp } = c;
  p.clip(tp, () => { if (!back) p.stroke([[tcx, chin + 0.05 * HH], [tcx, torsoBot]], 2.4 * u, "rgba(80,30,10,0.55)");
    p.band([[tcx - 1.4 * T.a, torsoBot - 0.05 * HH], [tcx + 1.4 * T.a, torsoBot - 0.05 * HH]], shade("#e07b2a", 0.75), 0.08 * HH, 0);
    p.band([[tcx - 0.6 * T.a, chin + 0.03 * HH], [tcx + 0.6 * T.a, chin + 0.03 * HH]], shade("#e07b2a", 0.72), 0.07 * HH, 0);
    hatchC(p, tp, "rgba(80,30,10,0.14)", 9, 0.75, 1.4); });
  if (back) { const pk = [[tcx - 0.95 * T.a, chin + 0.12 * HH], [tcx + 0.95 * T.a, chin + 0.12 * HH], [tcx + 1.0 * T.a, torsoBot - 0.1 * HH], [tcx - 1.0 * T.a, torsoBot - 0.1 * HH]];
    p.poly(pk, "#2f5a6a", 3 * u); p.poly([[tcx - 0.7 * T.a, chin + 0.55 * HH], [tcx + 0.7 * T.a, chin + 0.55 * HH], [tcx + 0.72 * T.a, torsoBot - 0.18 * HH], [tcx - 0.72 * T.a, torsoBot - 0.18 * HH]], "#3a6e80", 2.4 * u);
    p.stroke([[tcx - 0.6 * T.a, chin + 0.62 * HH], [tcx + 0.6 * T.a, chin + 0.62 * HH]], 2 * u, "#e8c83a"); hatchC(p, pk, "rgba(10,30,40,0.18)", 8, 0.8, 1.4); return; }
  for (const s of [-1, 1]) p.band([[tcx + s * 0.62 * T.a, chin + 0.02 * HH], [tcx + s * 0.55 * T.a, torsoBot - 0.2 * HH]], "#2f5a6a", 0.09 * HH, 2 * u, "round");
  p.poly([[tcx + 0.15 * T.a, torsoBot - 0.42 * HH], [tcx + 0.5 * T.a, torsoBot - 0.42 * HH], [tcx + 0.5 * T.a, torsoBot - 0.3 * HH], [tcx + 0.15 * T.a, torsoBot - 0.3 * HH]], shade("#e07b2a", 0.82), 1.6 * u); };
const packBehindBs = (p, c) => { const { tcx, T, chin, HH, u } = c; p.poly([[tcx - 1.15 * T.a, chin + 0.05 * HH], [tcx + 1.15 * T.a, chin + 0.05 * HH], [tcx + 1.2 * T.a, chin + 0.85 * HH], [tcx - 1.2 * T.a, chin + 0.85 * HH]], "#2f5a6a", 3 * u); };
/** plaid shirt + towel on the shoulder + cash pouch (khalasi) */
const khalClothesBs = (p, c) => { const { tcx, T, chin, HH, u, torsoBot, tp } = c;
  p.clip(tp, () => { for (let k = -6; k <= 6; k++) { p.stroke([[tcx + k * 0.24 * T.a, chin - 0.2 * HH], [tcx + k * 0.24 * T.a, torsoBot + 0.2 * HH]], 3.2 * u, "rgba(30,40,90,0.45)"); p.stroke([[tcx - 1.6 * T.a, chin + 0.08 * HH + k * 0.13 * HH], [tcx + 1.6 * T.a, chin + 0.08 * HH + k * 0.13 * HH]], 3.2 * u, "rgba(30,40,90,0.35)"); }
    for (let k = -6; k <= 6; k++) p.stroke([[tcx + k * 0.24 * T.a + 0.12 * T.a, chin - 0.2 * HH], [tcx + k * 0.24 * T.a + 0.12 * T.a, torsoBot + 0.2 * HH]], 1.4 * u, "rgba(255,230,180,0.4)");
    p.stroke([[tcx, chin + 0.04 * HH], [tcx, torsoBot]], 2 * u, "rgba(40,10,20,0.5)"); for (let i = 0; i < 4; i++) p.dot(tcx + 0.06 * T.a, chin + (0.15 + i * 0.17) * HH, 2.2 * u, "#f2ecdf"); });
  // towel draped over the left shoulder: white with blue stripes, hanging down the chest
  const tw = [[tcx - 1.05 * T.a, chin + 0.02 * HH], [tcx - 0.35 * T.a, chin - 0.02 * HH], [tcx - 0.32 * T.a, chin + 0.62 * HH], [tcx - 0.62 * T.a, chin + 0.7 * HH], [tcx - 1.1 * T.a, chin + 0.3 * HH]];
  p.poly(tw, "#f4f2ea", 2.6 * u); p.clip(tw, () => { for (let k = 0; k < 3; k++) p.stroke([[tcx - 1.2 * T.a, chin + (0.4 + k * 0.08) * HH], [tcx - 0.2 * T.a, chin + (0.5 + k * 0.08) * HH]], 2.2 * u, "#3a6ab0"); });
  for (let i = 0; i < 5; i++) p.stroke([[tcx - 0.6 * T.a + i * 0.05 * T.a, chin + 0.68 * HH], [tcx - 0.62 * T.a + i * 0.05 * T.a, chin + 0.76 * HH]], 1.4 * u, "#9a9a9a");
  // belt pouch with notes sticking out
  const pc = [[tcx + 0.1 * T.a, torsoBot - 0.16 * HH], [tcx + 0.85 * T.a, torsoBot - 0.18 * HH], [tcx + 0.9 * T.a, torsoBot + 0.08 * HH], [tcx + 0.12 * T.a, torsoBot + 0.1 * HH]];
  p.band([[tcx - 1.2 * T.a, torsoBot - 0.08 * HH], [tcx + 1.2 * T.a, torsoBot - 0.1 * HH]], "#3a2a20", 0.05 * HH, 1.4 * u);
  for (const [dx, col] of [[0.3, "#7ab87a"], [0.5, "#d8a8c8"], [0.66, "#e8c87a"]]) p.poly([[tcx + dx * T.a, torsoBot - 0.16 * HH], [tcx + (dx + 0.14) * T.a, torsoBot - 0.17 * HH], [tcx + (dx + 0.16) * T.a, torsoBot - 0.32 * HH], [tcx + (dx + 0.02) * T.a, torsoBot - 0.31 * HH]], col, 1.6 * u);
  p.poly(pc, "#7a4a2a", 2.4 * u); p.stroke([[tcx + 0.12 * T.a, torsoBot - 0.05 * HH], [tcx + 0.88 * T.a, torsoBot - 0.06 * HH]], 1.6 * u, "#e8c83a"); };
/** backwards cap: dome + the snapback strap arch at the forehead (brim drawn behind the head) */
const capBackBs = (p, c, col = "#c8303a") => { const { cx, crown, HH, u, W } = c, yb = crown + 0.3 * HH;
  const pts = []; for (let i = 0; i <= 18; i++) { const a = Math.PI + (i / 18) * Math.PI; pts.push([cx + 0.52 * W * Math.cos(a), yb + 0.36 * HH * Math.sin(a)]); }
  p.poly(pts, col, 3 * u); p.clip(pts, () => { p.poly([[cx - 0.1 * W, yb - 0.4 * HH], [cx + 0.1 * W, yb - 0.4 * HH], [cx + 0.18 * W, yb], [cx - 0.18 * W, yb]], "#f2ecdf", 0); hatchC(p, pts, "rgba(36,23,38,0.14)", 8, 0.8, 1.4); });
  p.poly(pts, null, 3 * u); p.ell(cx, yb - 0.02 * HH, 0.13 * W, 0.08 * HH, "#1a1412", 2.4 * u, 180, 360); p.stroke([[cx - 0.13 * W, yb - 0.02 * HH], [cx + 0.13 * W, yb - 0.02 * HH]], 2.6 * u, "#8a8a8a"); p.dot(cx, crown - 0.04 * HH + 0.0 * u, 3.4 * u, col); };
const capBrimBackBs = (p, c) => { const { cx, crown, HH, u, W } = c; p.ell(cx + 0.38 * W, crown + 0.2 * HH, 0.3 * W, 0.08 * HH, "#a8202e", 3 * u, 0, 360, -8); };
/** a flat cap with a short brim (armpit uncle) */
const flatCapBs = (p, c) => { const { cx, crown, HH, u, W } = c, yb = crown + 0.26 * HH;
  const pts = [[cx - 0.5 * W, yb], [cx - 0.44 * W, crown + 0.02 * HH], [cx + 0.1 * W, crown - 0.05 * HH], [cx + 0.52 * W, crown + 0.06 * HH], [cx + 0.52 * W, yb]];
  p.poly(pts, "#6a6a72", 3 * u); p.clip(pts, () => { hatchC(p, pts, "rgba(240,240,240,0.18)", 6, 0.6, 1.4); hatchC(p, pts, "rgba(20,20,30,0.2)", 6, 2.3, 1.4); });
  p.ell(cx + 0.06 * W, yb + 0.02 * HH, 0.5 * W, 0.07 * HH, "#55555e", 3 * u, 0, 180); };
/** sweater vest (argyle) over a short-sleeve shirt; armpit stain under a raised arm (glow 0..1) */
const pitClothesBs = (p, c, glow) => { const { tcx, T, chin, HH, u, torsoBot, tp } = c;
  p.clip(tp, () => { const v = [[tcx - 0.78 * T.a, chin + 0.12 * HH], [tcx, chin + 0.55 * HH], [tcx + 0.78 * T.a, chin + 0.12 * HH], [tcx + 1.4 * T.a, chin + 0.2 * HH], [tcx + 1.4 * T.a, torsoBot + 0.2 * HH], [tcx - 1.4 * T.a, torsoBot + 0.2 * HH], [tcx - 1.4 * T.a, chin + 0.2 * HH]];
    p.poly(v, "#8a2f3a", 2 * u); p.clip(v, () => { for (let i = -3; i <= 3; i++) for (let j = 0; j < 4; j++) { const x = tcx + i * 0.5 * T.a, y = chin + 0.6 * HH + j * 0.32 * HH; p.poly([[x, y - 0.16 * HH], [x + 0.25 * T.a, y], [x, y + 0.16 * HH], [x - 0.25 * T.a, y]], (i + j) % 2 ? "#a8424a" : "#6a2430", 0); }
      for (let i = -3; i <= 3; i++) p.stroke([[tcx + i * 0.5 * T.a - 0.25 * T.a, chin + 0.4 * HH], [tcx + i * 0.5 * T.a + 0.6 * T.a, torsoBot]], 1.2 * u, "rgba(240,220,160,0.5)"); });
    p.band([[tcx - 1.4 * T.a, torsoBot - 0.05 * HH], [tcx + 1.4 * T.a, torsoBot - 0.05 * HH]], "#5a1e28", 0.09 * HH, 0); });
  if (glow > 0) { const x = tcx + 0.95 * T.a, y = chin + 0.3 * HH, g = p.g; g.save(); g.globalAlpha = glow;
    const gr = g.createRadialGradient(x, y, 0, x, y, 0.5 * HH); gr.addColorStop(0, "rgba(255,214,0,0.95)"); gr.addColorStop(0.45, "rgba(255,200,20,0.6)"); gr.addColorStop(1, "rgba(255,200,20,0)"); g.fillStyle = gr; g.fillRect(x - 0.5 * HH, y - 0.5 * HH, HH, HH);
    p.ell(x, y, 0.2 * T.a + 12 * u, 0.16 * HH, "#ffd21a", 2.4 * u, 0, 360, 15); p.ell(x - 4 * u, y - 4 * u, 0.1 * T.a, 0.06 * HH, "#fff2a0", 0, 0, 360, 15); g.restore(); } };
/** jacket + a striped wool muffler (gutkha uncle) */
const gutClothesBs = (p, c) => { const { tcx, T, chin, HH, u, torsoBot, tp } = c;
  p.clip(tp, () => { p.stroke([[tcx, chin + 0.05 * HH], [tcx, torsoBot]], 2.4 * u, "rgba(20,10,10,0.5)"); for (const s of [-1, 1]) p.poly([[tcx + s * 0.4 * T.a, torsoBot - 0.42 * HH], [tcx + s * 0.95 * T.a, torsoBot - 0.42 * HH], [tcx + s * 0.95 * T.a, torsoBot - 0.3 * HH], [tcx + s * 0.4 * T.a, torsoBot - 0.3 * HH]], shade("#6a4a3a", 0.8), 1.6 * u);
    hatchC(p, tp, "rgba(20,10,10,0.18)", 8, 0.75, 1.4); });
  const band = [[tcx - 1.0 * T.a, chin - 0.02 * HH], [tcx + 1.0 * T.a, chin - 0.02 * HH], [tcx + 0.9 * T.a, chin + 0.16 * HH], [tcx - 0.9 * T.a, chin + 0.16 * HH]];
  p.poly(band, "#d8a838", 2.6 * u); p.clip(band, () => { for (let k = -8; k <= 8; k++) p.stroke([[tcx + k * 0.14 * T.a, chin - 0.05 * HH], [tcx + k * 0.14 * T.a, chin + 0.2 * HH]], 2.4 * u, k % 2 ? "#8a2f3a" : "#f2ecdf"); });
  const tail = [[tcx + 0.3 * T.a, chin + 0.1 * HH], [tcx + 0.55 * T.a, chin + 0.62 * HH], [tcx + 0.3 * T.a, chin + 0.66 * HH], [tcx + 0.1 * T.a, chin + 0.12 * HH]];
  p.poly(tail, "#d8a838", 2.4 * u); p.clip(tail, () => { for (let k = 0; k < 5; k++) p.stroke([[tcx, chin + (0.2 + k * 0.1) * HH], [tcx + 0.7 * T.a, chin + (0.24 + k * 0.1) * HH]], 2.4 * u, k % 2 ? "#8a2f3a" : "#f2ecdf"); }); };
/** hoodie + earphones (student) */
const studClothesBs = (p, c) => { const { tcx, T, chin, HH, u, torsoBot, tp } = c;
  p.clip(tp, () => { p.poly([[tcx - 0.5 * T.a, torsoBot - 0.45 * HH], [tcx + 0.5 * T.a, torsoBot - 0.45 * HH], [tcx + 0.6 * T.a, torsoBot - 0.18 * HH], [tcx - 0.6 * T.a, torsoBot - 0.18 * HH]], shade("#2f8a8a", 0.8), 1.6 * u);
    p.band([[tcx - 1.4 * T.a, torsoBot - 0.05 * HH], [tcx + 1.4 * T.a, torsoBot - 0.05 * HH]], shade("#2f8a8a", 0.72), 0.08 * HH, 0); hatchC(p, tp, "rgba(10,40,40,0.14)", 9, 0.75, 1.4); });
  p.ell(tcx, chin + 0.04 * HH, 0.75 * T.a, 0.1 * HH, shade("#2f8a8a", 0.78), 2.6 * u);
  for (const s of [-1, 1]) p.stroke([[tcx + s * 0.18 * T.a, chin + 0.08 * HH], [tcx + s * 0.22 * T.a, chin + 0.42 * HH]], 1.8 * u, "#f2ecdf");
  for (const s of [-1, 1]) p.band([[tcx + s * 0.62 * T.a, chin + 0.02 * HH], [tcx + s * 0.55 * T.a, torsoBot - 0.2 * HH]], "#c8303a", 0.08 * HH, 2 * u, "round"); };
const earphonesBs = (p, c) => { const { cx, hc, W, u, HH } = c; for (const s of [-1, 1]) { p.ell(cx + s * 0.48 * W, hc + 0.05 * HH, 5 * u, 6 * u, "#f8f8f8", 2 * u); p.stroke([[cx + s * 0.48 * W, hc + 0.1 * HH], [cx + s * 0.4 * W, hc + 0.5 * HH], [cx + s * 0.1 * W, hc + 0.75 * HH]], 1.6 * u, "#f8f8f8"); } };
/** the narrator's nose (the resignation gag); gone = a dashed blank spot */
const noseBs = (p, c, gone, facing = 0) => { const { cx, hc, u } = c, x = cx + 7 * u * facing, y = hc + 8 * u;
  if (gone) { const g = p.g; g.save(); g.setLineDash([4 * u, 3 * u]); p.ell(x, y, 7 * u, 6 * u, "rgba(240,200,200,0.5)", 1.8 * u); g.restore(); return; }
  p.ell(x + 1 * u, y, 5.4 * u, 4.4 * u, "#F4F3EF", 2.4 * u); p.ell(x - 0.5 * u, y - 1.5 * u, 1.8 * u, 1.2 * u, "#ffffff", 0); };
/** puffed cheeks (gutkha) */
const cheeksBs = (p, c, k) => { if (k <= 0) return; const { cx, hc, W, HH, u } = c; for (const s of [-1, 1]) { p.ell(cx + s * 0.4 * W, hc + 0.2 * HH, (10 + 6 * k) * u, (9 + 5 * k) * u, "#F4F3EF", 2.8 * u, s < 0 ? 100 : -80, s < 0 ? 260 : 80); p.ell(cx + s * 0.36 * W, hc + 0.2 * HH, 8 * u, 5 * u, "rgba(240,150,140,0.4)", 0); } };
const greenBs = (p, c, k) => { if (k <= 0) return; const { cx, hc, W, HH } = c, g = p.g; g.save(); g.globalAlpha = 0.45 * k; p.ell(cx, hc + 0.05 * HH, 0.47 * W, 0.44 * HH, "#7ac84a", 0); g.restore(); };
const BODY_SEED = { narr: 5101, khal: 5102, pit: 5103, gut: 5104, stud: 5105 };

/** a named character (600 x 1000). who: narr|khal|pit|gut|stud. st: { mode stand|sit|march|fall, phase, L, R, wv, expr, blink, look, facing, tilt, headTilt, back,
 *  noNose, green, sweat, squash 0..1, cheeks, glow (armpit), slap (hand palm on the slap pose), thumb, pouch, brimBack } */

/** sitting: legs drop to the floor, the hip sits on a 0.45 m seat (200 px on a 2.25 m card) */
const seatLegBs = (o) => { const H = headBlob(1, BUILD[o.build ?? "adult"].a, 0); return Math.max(60, 200 - 0.2 * 2 * H.b - (o.build === "kidBs" ? 20 : 0)); };
/** dhaka topi, bus v2: lower, narrower, a fine dhaka weave (small triangles in bands) instead of big polka dots */
const topiBs = (p, c, base = "#2a2440") => {
  const { cx, crown, HH, u } = c, yb = crown + 0.17 * HH, ht = 0.22 * HH;
  const pts = [[cx - 40 * u, yb], [cx + 40 * u, yb + 2 * u], [cx + 35 * u, yb - ht * 0.78], [cx - 31 * u, yb - ht]];
  p.poly(pts, base, 0);
  p.clip(pts, () => { const cols = ["#d4483c", "#e2b33c", "#f2ecdf", "#2f7a5a"];
    for (let j = 0; j < 4; j++) { const y = yb - 3 * u - j * 6.2 * u;
      for (let i = 0; i < 16; i++) { const x = cx - 44 * u + i * 6 * u + (j % 2) * 3 * u; p.poly([[x, y], [x + 2.6 * u, y - 4.2 * u], [x + 5.2 * u, y]], cols[(i + j) % 4], 0); } }
    p.g.fillStyle = "rgba(255,255,255,0.12)"; p.g.fillRect(cx - 44 * u, yb - ht, 88 * u, 0.22 * ht); });
  p.poly(pts, null, 3.4 * u); };
export const drawCharBs = (p, who, st = {}) => { const o = OUT_BS[who], g = p.g;
  const sq = st.squash ?? 0; if (sq) { g.save(); g.translate(300, 0); g.scale(1 - 0.16 * sq, 1 + 0.03 * sq); g.translate(-300, 0); }
  const body = () => bodyFront(p, o, { mode: st.mode === "sit" ? "sit" : st.mode ?? "stand", phase: st.phase ?? 0, lift: 40, seed: BODY_SEED[who],
    expr: st.expr ?? "neutral", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0, tilt: st.tilt ?? 0, headTilt: st.headTilt ?? 0, back: !!st.back,
    armFn: armMixBs(st.L ?? ["hang", "hang", 0], st.R ?? ["hang", "hang", 0], st.wv ?? 0),
    behind: (c) => { if (who === "narr" && !st.back) packBehindBs(p, c); if (who === "stud") packBehindBs(p, c); if (who === "khal" && !st.back) capBrimBackBs(p, { ...c, cx: 300 }); },
    front: (c) => { if (who === "narr") narrClothesBs(p, c, !!st.back); else if (who === "khal") { if (!st.back) khalClothesBs(p, c); else clothesC(p, c, o); }
      else if (who === "pit") pitClothesBs(p, c, st.glow ?? 0); else if (who === "gut") gutClothesBs(p, c); else if (who === "stud") studClothesBs(p, c); },
    afterHead: (c) => { foreBs(p, c); const R = c.arms[1]?.pts[2], u = c.u;
      if (st.slap && R) palmBs(p, R[0] + 4 * u, R[1], u, 1.2);
      if (st.thumb && R) thumbBs(p, R[0], R[1] - 2 * u, u);
      if (st.pouch && R) { p.poly([[R[0] - 10 * u, R[1] - 16 * u], [R[0] + 10 * u, R[1] - 16 * u], [R[0] + 12 * u, R[1] + 10 * u], [R[0] - 12 * u, R[1] + 10 * u]], "#c8c8d0", 2.2 * u); p.ell(R[0], R[1] - 4 * u, 5 * u, 6 * u, "#e07b2a", 1.6 * u); }
      if (who === "pit" && (st.glow ?? 0) > 0.3 && (st.R?.[0] === "railBs" || st.R?.[1] === "railBs")) { /* the stain sits on the torso (front) */ }
      handsBs(p, c); },
    headExtra: (c) => { if (st.back) { hairBack(p, c, o.hair, false); if (who === "narr") topiBs(p, c, "#2a2440"); if (who === "khal") capBackBs(p, c); return; }
      if (who === "narr") { topiBs(p, c, "#2a2440"); noseBs(p, c, !!st.noNose, st.facing ?? 0); }
      else if (who === "khal") capBackBs(p, c); else if (who === "pit") flatCapBs(p, c); else if (who === "stud") earphonesBs(p, c);
      if (who === "gut") cheeksBs(p, c, st.cheeks ?? 0);
      greenBs(p, c, st.green ?? 0);
      if (st.sweat) sweat(p, c, st.sweat); } });
  if (who === "khal" && !st.back) { /* brim behind the head is drawn first */ }
  if (st.mode === "sit") seatedP(p, o, seatLegBs(o), 0.2, body); else body();
  if (sq) g.restore(); };
/** gutkha uncle's orange-tinted grin overlay: called by story through a separate tiny card? No: drawn here as a variant */
export const drawGutBs = (p, st = {}) => { drawCharBs(p, "gut", st); };

// ---------- crowd passengers ----------
const PAX_COL = ["#c0303a", "#2f7a5a", "#d4a12a", "#8a2f6a", "#3a6ab0", "#e07b2a", "#6a8a3a", "#b85a7a", "#4a5a6a", "#d8c8a8", "#2a8aa8", "#a8423a"];
export const paxOutBs = (v) => { const woman = v % 3 === 1, o = { jacket: PAX_COL[v % PAX_COL.length], pants: ["#2a3048", "#3a302c", "#4a4a52"][v % 3], boots: INK, skin: WHITE_BS, hat: "hair",
  hair: ["#1a1412", "#2a1e18", "#c8c4bc", "#3a2a20"][v % 4], hairCut: 0.34, ref: true, build: v % 7 === 3 ? "kidBs" : v % 4 === 2 ? "refBsStout" : "refBs", vol: true, woman };
  if (!woman && v % 5 === 1) o.moustache = "#2a1d18"; if (woman) o.dress = null; return o; };
/** gag: sleep | veg | phone | kid | basket | bagHead | shawl | paper | hen | none */
export const PAX_GAG = ["sleep", "veg", "phone", "kid", "basket", "bagHead", "shawl", "paper", "hen", "none", "none", "none"];
/** st: { mode sit|stand, expr, blink, look, headTilt, tilt, squash, gag, t (gag phase 0..1), back } */
export const drawPaxBs = (p, v, st = {}) => { const o = paxOutBs(v), g = p.g, gag = st.gag ?? "none", t = st.t ?? 0;
  const sq = st.squash ?? 0; if (sq) { g.save(); g.translate(300, 0); g.scale(1 - 0.14 * sq, 1); g.translate(-300, 0); }
  const arms = gag === "phone" ? [["hang", "hang", 0], ["hang", "earBs", 1]] : gag === "veg" || gag === "bagHead" ? [["headBagBs", "headBagBs", gag === "veg" ? 1 : 0], ["headBagBs", "headBagBs", gag === "veg" ? 1 : 0]]
    : gag === "kid" ? [["hang", "hang", 0], ["hang", "pokeBs", st.poke ?? 0]] : gag === "basket" || gag === "hen" ? [["lapBs", "lapBs", 1], ["lapBs", "lapBs", 1]] : gag === "paper" ? [["paperBs", "paperBs", 1], ["paperBs", "paperBs", 1]] : st.arms ?? [["hang", "hang", 0], ["hang", "hang", 0]];
  const expr = st.expr ?? (gag === "sleep" ? "sleepBs" : gag === "phone" ? "yellBs" : gag === "kid" ? "grin" : "squishBs");
  const body = () => bodyFront(p, o, { mode: st.mode === "sit" ? "sit" : "stand", seed: 5200 + v, expr, blink: gag === "sleep" ? 0 : st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0,
    tilt: st.tilt ?? 0, headTilt: (st.headTilt ?? 0) + (gag === "sleep" ? 14 : 0), back: !!st.back,
    armFn: armMixBs(arms[0], arms[1]),
    front: (c) => { const { tcx, T, chin, HH, u, torsoBot, tp } = c;
      if (o.woman) { p.clip(tp, () => { for (let k = 0; k < 8; k++) p.dot(tcx + (rndBs(k, v) - 0.5) * 2 * T.a, chin + rndBs(k + 3, v) * (torsoBot - chin), 4 * u, "rgba(255,240,200,0.45)"); });
        p.poly([[tcx - 1.2 * T.a, chin + 0.2 * HH], [tcx - 0.5 * T.a, chin - 0.02 * HH], [tcx + 0.4 * T.a, chin + 0.7 * HH], [tcx - 0.2 * T.a, torsoBot - 0.1 * HH]], shade(o.jacket, 0.7), 2.4 * u); }
      else clothesC(p, c, { ...o, knit: v % 2 === 0, vest: v % 6 === 4 ? "#2a3048" : null });
      if (gag === "shawl") { const sh = [[tcx - 1.3 * T.a, chin + 0.25 * HH], [tcx, chin - 0.06 * HH], [tcx + 1.3 * T.a, chin + 0.25 * HH], [tcx + 1.1 * T.a, torsoBot - 0.3 * HH], [tcx - 1.1 * T.a, torsoBot - 0.3 * HH]]; p.poly(sh, "#d8c8a8", 2.6 * u); hatchC(p, sh, "rgba(120,90,60,0.3)", 7, 0.8, 1.4); }
      if (gag === "basket" || gag === "hen") { const by = torsoBot - 0.02 * HH, bk = [[tcx - 0.9 * T.a, by - 0.2 * HH], [tcx + 0.9 * T.a, by - 0.2 * HH], [tcx + 0.7 * T.a, by + 0.22 * HH], [tcx - 0.7 * T.a, by + 0.22 * HH]];
        if (gag === "hen") { const hx = tcx + 0.1 * T.a, hy = by - 0.3 * HH, bob = 6 * u * Math.sin(t * 6.28); p.ell(hx, hy + bob * 0.3, 0.5 * T.a, 0.2 * HH, "#f4efe6", 2.6 * u); p.ell(hx + 0.42 * T.a, hy - 0.16 * HH + bob, 0.18 * T.a, 0.13 * HH, "#f4efe6", 2.6 * u); p.poly([[hx + 0.55 * T.a, hy - 0.2 * HH + bob], [hx + 0.75 * T.a, hy - 0.16 * HH + bob], [hx + 0.55 * T.a, hy - 0.12 * HH + bob]], "#f0a030", 1.6 * u); p.ell(hx + 0.42 * T.a, hy - 0.31 * HH + bob, 0.08 * T.a, 0.06 * HH, "#d8283a", 1.6 * u); p.dot(hx + 0.47 * T.a, hy - 0.18 * HH + bob, 2.4 * u); }
        else for (let k = 0; k < 4; k++) p.ell(tcx + (k - 1.5) * 0.4 * T.a, by - 0.22 * HH, 0.2 * T.a, 0.1 * HH, ["#e04a3a", "#f0c040", "#8ac83a", "#e07b2a"][k], 1.8 * u);
        p.poly(bk, "#b8884a", 2.6 * u); p.clip(bk, () => { for (let k = -8; k <= 8; k++) p.stroke([[tcx + k * 0.14 * T.a, by - 0.25 * HH], [tcx + k * 0.14 * T.a + 0.1 * T.a, by + 0.25 * HH]], 1.6 * u, "rgba(90,50,20,0.5)"); }); }
      if (gag === "paper") { const R = c.arms[1]?.pts[2], L = c.arms[0]?.pts[2]; if (R && L) { const pp = [[L[0] - 10 * u, L[1] - 0.38 * HH], [R[0] + 10 * u, R[1] - 0.38 * HH], [R[0] + 10 * u, R[1] + 0.12 * HH], [L[0] - 10 * u, L[1] + 0.12 * HH]];
        p.poly(pp, "#f0ece0", 2.4 * u); for (let k = 0; k < 5; k++) p.stroke([[L[0], L[1] - 0.3 * HH + k * 0.08 * HH], [R[0], R[1] - 0.3 * HH + k * 0.08 * HH]], 2 * u, "rgba(40,40,40,0.4)"); txtBs(p.g, "खबर", (L[0] + R[0]) / 2, L[1] - 0.33 * HH, 18 * u, "#241726"); } } },
    afterHead: (c) => { foreBs(p, c); handsBs(p, c); },
    headExtra: (c) => { const { cx, crown, hc, HH, W, u } = c;
      if (o.woman && !st.back) { p.ell(cx + 0.42 * W, crown + 0.1 * HH, 20 * u, 18 * u, o.hair, 3 * u); }
      else if (!o.woman && o.build !== "kid" && v % 4 === 0) topiBs(p, c, ["#7a2f52", "#2f3f6a", "#5a2a2a"][v % 3]);
      if (gag === "veg") { const by = crown - 0.02 * HH; p.ell(cx, by, 0.55 * W, 0.16 * HH, "#3a8a4a", 2.6 * u); for (let k = 0; k < 5; k++) p.ell(cx + (k - 2) * 0.18 * W, by - 0.14 * HH - 0.05 * HH * (k % 2), 0.1 * W, 0.14 * HH, "#6ac84a", 2.2 * u, 0, 360, (k - 2) * 15);
        p.ell(cx + 0.12 * W, by - 0.12 * HH, 0.16 * W, 0.12 * HH, "#f4efe0", 2.4 * u); p.ell(cx - 0.3 * W, by - 0.1 * HH, 0.08 * W, 0.18 * HH, "#e85a2a", 2.2 * u, 0, 360, -20); }
      if (gag === "bagHead") { const by = crown + 0.02 * HH; p.poly([[cx - 0.4 * W, by], [cx + 0.42 * W, by - 0.02 * HH], [cx + 0.38 * W, by - 0.34 * HH], [cx - 0.36 * W, by - 0.32 * HH]], "#3a5a8a", 2.6 * u); p.arc(cx, by - 0.34 * HH, 0.18 * W, 0.1 * HH, 180, 360, 3 * u); }
      if (gag === "sleep") { const d = (t * 1.0) % 1; p.ell(cx + 6 * u, hc + 30 * u + 10 * u * d, 2.6 * u, (4 + 4 * d) * u, "rgba(180,220,255,0.9)", 1.4 * u); }
      if (st.sweat) sweat(p, c, st.sweat); } });
  if (st.mode === "sit") seatedP(p, o, seatLegBs(o), 0.2, body); else body();
  if (sq) g.restore(); };

// ---------- the dog: fluffy, sitting upright like a passenger (500 x 600, sitting base at y 580) ----------
/** st: { look -1..1 (head turn), ear 0..1 (wind flap phase), relax 0..1 (half-lidded bliss), tongue, gross 0..1 (turns away, eyes squeezed, tongue out), wag } */
export const drawDogBs = (p, st = {}) => { const g = p.g, col = "#d8b07a", dk = "#a87a48", cr = "#f4ead8", gr = st.gross ?? 0, look = (st.look ?? 0) * (1 - gr) + gr * 1.0;
  const fluff = (cx, cy, rx, ry, c, n = 14, seed = 1) => { const pts = []; for (let i = 0; i <= n * 3; i++) { const a = (i / (n * 3)) * 6.283, b = 1 + 0.08 * Math.sin(a * n + seed); pts.push([cx + rx * b * Math.cos(a), cy + ry * b * Math.sin(a)]); } p.poly(pts, c, 7); };
  const wg = Math.sin((st.wag ?? 0) * 6.28) * 16; p.stroke([[330, 520], [400 + wg, 470]], 26, INK); p.stroke([[330, 520], [400 + wg, 470]], 16, col);
  fluff(250, 430, 120, 150, col, 12, 1); fluff(250, 420, 62, 100, cr, 10, 3);
  for (const dx of [-50, 50]) { p.ell(250 + dx, 568, 34, 16, col, 6); for (let k = -1; k <= 1; k++) p.stroke([[250 + dx + k * 12, 560], [250 + dx + k * 12, 574]], 3); }
  // head (turns with look; when gross it turns away and tilts)
  const hx = 250 + 40 * look, hy = 240 + 10 * gr; g.save(); g.translate(hx, hy); g.rotate(0.22 * gr); g.translate(-hx, -hy);
  const ef = st.ear ?? 0, eUp = 20 * Math.sin(ef * 6.28), eUp2 = 20 * Math.sin(ef * 6.28 + 1.3);
  p.ell(hx - 88, hy - 30 - eUp, 30, 62, dk, 6, 0, 360, -40 - eUp); p.ell(hx + 88, hy - 30 - eUp2, 30, 62, dk, 6, 0, 360, 40 + eUp2);
  fluff(hx, hy, 104, 92, col, 12, 2); p.ell(hx + 36 * look, hy + 38, 46, 34, cr, 5);
  p.ell(hx + 44 * look, hy + 20, 15, 11, INK, 0); p.ell(hx + 40 * look, hy + 16, 5, 3, "#ffffff", 0);
  p.arc(hx + 40 * look, hy + 44, 18, 8, 20, 160, 5);
  const rl = st.relax ?? 0;
  for (const s of [-1, 1]) { const ex = hx + s * 36 + 30 * look, ey = hy - 18;
    if (gr > 0.4) p.stroke([[ex + s * 10, ey - 10], [ex - s * 8, ey], [ex + s * 10, ey + 10]], 6);
    else { p.ell(ex, ey, 14, 16, "#ffffff", 5); p.dot(ex + 5 * look, ey + 3, 7); if (rl > 0.2) p.ell(ex, ey - 8, 15, 10 * rl, col, 4, 180, 360); } }
  if (st.tongue || gr > 0.4) p.ell(hx + 44 * look + 10 * gr, hy + 66 + 6 * gr, 12, 18 + 6 * gr, "#e86a7a", 4);
  g.restore(); };

// ---------- squashed face pressed on the glass (400 x 400): v = variant, st: { k 0..1 press, topi } ----------
export const drawSquashBs = (p, v = 0, st = {}) => { const g = p.g, k = st.k ?? 1, sx = 1 + 0.22 * k, sy = 1 - 0.12 * k;
  g.save(); g.translate(200, 200); g.scale(sx, sy); g.translate(-200, -200);
  const hair = ["#1a1412", "#2a1e18", "#c8c4bc", "#3a2a20"][v % 4];
  p.ell(200, 120, 128, 70, hair, 6, 180, 360); p.ell(200, 200, 140, 132, WHITE_BS, 8);
  if (st.topi) { p.poly([[90, 110], [310, 112], [290, 56], [110, 46]], ["#7a2f52", "#2f3f6a", "#5a2a2a"][v % 3], 6); }
  p.ell(200, 210, 118, 108, "rgba(255,255,255,0.35)", 0);
  for (const s of [-1, 1]) { p.stroke([[200 + s * 48 + 14 * s, 168], [200 + s * 34 - 10 * s, 178], [200 + s * 48 + 14 * s, 188]], 8); p.ell(200 + s * 80, 222, 22, 12, "rgba(240,140,140,0.45)", 0); }
  p.ell(200, 250, 46, 16, "#8a3a3a", 6); p.stroke([[160, 250], [240, 250]], 4, "#f4f0ea");
  g.restore();
  for (const s of [-1, 1]) { const x = 200 + s * 150, y = 270; p.ell(x, y, 34, 40, WHITE_BS, 6); for (let i = 0; i < 4; i++) p.stroke([[x - 18 + i * 12, y - 30], [x - 22 + i * 13, y - 58]], 10, INK); }
  g.save(); g.globalAlpha = 0.35; p.ell(200, 210, 170, 150, "rgba(220,240,255,0.5)", 0); g.restore(); };

// ---------- props + effects ----------
/** the hanging seat/passenger counter: "सिट १२" fixed, "यात्रु n" rolls; n > 12 red; strain cracks at 22 (600 x 420) */
export const drawCounterBs = (p, n = 7, strain = 0) => { const g = p.g;
  p.poly([[20, 40], [580, 40], [580, 400], [20, 400]], "#f4efe2", 10); p.poly([[20, 40], [580, 40], [580, 130], [20, 130]], "#24408e", 0); p.poly([[20, 40], [580, 40], [580, 400], [20, 400]], null, 10);
  txtBs(g, "सिट: १२", 300, 88, 66, "#ffffff");
  txtBs(g, "यात्रु:", 170, 262, 78, "#241726");
  const over = n > 12; txtBs(g, npBs(n), 420, 268, 170, over ? "#d8202e" : "#241726", "#ffffff", 10);
  if (strain > 0) { g.save(); g.globalAlpha = Math.min(1, strain * 1.5); p.stroke([[560, 150], [520, 200], [540, 240], [500, 300]], 5); p.stroke([[40, 380], [90, 330], [70, 300]], 5);
    for (const [x, y] of [[560, 170], [50, 210]]) p.poly([[x, y - 18], [x + 10, y + 4], [x, y + 14], [x - 10, y + 4]], "#bfe6ff", 3); g.restore(); }
  for (const x of [80, 520]) { p.stroke([[x, 40], [x, 0]], 8, "#8a8a92"); } };
/** "धुम्रपान निषेध" sticker (360 x 420) */
export const drawNoSmokeBs = (p) => { const g = p.g; p.poly([[10, 10], [350, 10], [350, 410], [10, 410]], "#ffffff", 8);
  p.ell(180, 170, 130, 130, "#ffffff", 0); g.save(); g.lineWidth = 22; g.strokeStyle = "#d8202e"; g.beginPath(); g.arc(180, 170, 122, 0, 6.3); g.stroke(); g.restore();
  p.poly([[70, 160], [270, 160], [270, 190], [70, 190]], "#f4f0ea", 5); p.poly([[230, 160], [270, 160], [270, 190], [230, 190]], "#e07b2a", 5);
  for (let i = 0; i < 3; i++) p.arc(255 + 8 * i, 130 - 10 * i, 10, 14, 90, 270, 4, "rgba(80,80,80,0.6)");
  g.save(); g.lineWidth = 22; g.strokeStyle = "#d8202e"; g.beginPath(); g.moveTo(94, 84); g.lineTo(266, 256); g.stroke(); g.restore();
  txtBs(g, "धुम्रपान", 180, 330, 58, "#d8202e"); txtBs(g, "निषेध", 180, 382, 50, "#241726"); };
/** the slap impact ring (300 x 300), t 0..1 */
export const drawRingBs = (p, t = 0) => { const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - t);
  for (let i = 0; i < 2; i++) { const r = 30 + 110 * t + i * 20; p.ell(150, 150, r, r * 0.9, null, 9 - 4 * i); }
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.3, r0 = 60 + 70 * t, r1 = r0 + 34 * (1 - t); p.stroke([[150 + r0 * Math.cos(a), 150 + r0 * Math.sin(a)], [150 + r1 * Math.cos(a), 150 + r1 * Math.sin(a)]], 10, "#fff4c8"); p.stroke([[150 + r0 * Math.cos(a), 150 + r0 * Math.sin(a)], [150 + r1 * Math.cos(a), 150 + r1 * Math.sin(a)]], 4); }
  g.restore(); };
/** wavy stink lines rising (300 x 420), t loops; col */
export const drawStinkBs = (p, t = 0, col = "#d8d040") => { const g = p.g; for (let j = 0; j < 3; j++) { const pts = [], x0 = 70 + j * 80; for (let i = 0; i <= 20; i++) { const v = i / 20; pts.push([x0 + 20 * Math.sin(v * 9 + t * 6.28 + j * 2), 400 - 360 * v]); }
  g.save(); g.globalAlpha = 0.9; p.stroke(pts, 20, INK); p.stroke(pts, 12, col); g.restore(); } };
/** a brass bowl of turmeric (400 x 400); pale 0..1 drains its colour; at > 0.7 a sweat drop + a tiny white flag */
export const drawTurmBs = (p, pale = 0) => { const g = p.g, heap = mix("#f2b81a", "#f2ecd0", pale);
  p.ell(200, 210, 150, 110, heap, 8, 180, 360); for (let i = 0; i < 18; i++) p.dot(80 + rndBs(i, 3) * 240, 140 + rndBs(i, 4) * 60, 4, mix("#d89810", "#e8e0c0", pale));
  p.poly([[40, 210], [360, 210], [320, 330], [80, 330]], "#d8a838", 8); p.ell(200, 210, 160, 22, "#e8c050", 7); p.stroke([[90, 270], [310, 270]], 5, "rgba(120,80,20,0.5)");
  p.poly([[110, 340], [290, 340], [290, 395], [110, 395]], "#f4efe2", 5); txtBs(g, "बेसार", 200, 368, 40, "#8a5a10");
  if (pale > 0.7) { const k = (pale - 0.7) / 0.3; g.save(); g.globalAlpha = k; p.poly([[330, 120], [345, 150], [330, 168], [315, 150]], "#bfe6ff", 4); p.stroke([[290, 210], [290, 90]], 5); p.poly([[290, 90], [340, 100], [290, 118]], "#ffffff", 4); g.restore(); } };
/** the walking nose (300 x 300): little legs (walk phase), arms; holds the letter up (letter 0..1) or a bundle on a stick (bag) */
export const drawNoseBs = (p, st = {}) => { const ph = (st.phase ?? 0) * 6.28, lt = st.letter ?? 0;
  for (const s of [-1, 1]) { const sw = st.walk ? 18 * Math.sin(ph + (s > 0 ? Math.PI : 0)) : 0; p.stroke([[150 + s * 22, 200], [150 + s * 24 + sw, 270]], 8); p.stroke([[150 + s * 24 + sw - 4, 272], [150 + s * 24 + sw + 16, 272]], 9); }
  p.stroke([[110, 160], [lt > 0 ? 70 : 82, lt > 0 ? 90 : 210]], 7); p.stroke([[190, 160], [st.bag ? 240 : 222, st.bag ? 110 : 210]], 7);
  if (st.bag) { p.stroke([[240, 110], [270, 60]], 6, "#8a5a2a"); p.ell(272, 58, 22, 18, "#d8383a", 5); for (let i = 0; i < 4; i++) p.dot(262 + i * 7, 54 + (i % 2) * 8, 3, "#ffffff"); }
  p.ell(150, 165, 62, 54, WHITE_BS, 8); p.ell(132, 146, 16, 10, "#ffffff", 0); p.ell(128, 190, 9, 6, "rgba(60,40,40,0.5)", 0); p.ell(172, 190, 9, 6, "rgba(60,40,40,0.5)", 0);
  for (const s of [-1, 1]) { p.dot(150 + s * 16, 150, 5); p.stroke([[150 + s * 8, 134 - (s < 0 ? 4 : 0)], [150 + s * 26, 132 + (s < 0 ? 0 : -4)]], 5); }
  p.dot(lt > 0 ? 70 : 82, lt > 0 ? 90 : 210, 8); p.dot(st.bag ? 240 : 222, st.bag ? 110 : 210, 8); };
/** the resignation letter (360 x 260) */
export const drawLetterBs = (p) => { const g = p.g; p.poly([[14, 14], [346, 14], [346, 246], [14, 246]], "#fbf8ee", 8); p.poly([[290, 14], [346, 14], [346, 70]], "#e8e0c8", 5);
  txtBs(g, "राजीनामा", 180, 74, 66, "#c8202e"); for (let k = 0; k < 4; k++) p.stroke([[50, 128 + k * 24], [300 - 40 * (k % 2), 128 + k * 24]], 5, "rgba(40,30,40,0.35)");
  p.stroke([[200, 226], [220, 210], [236, 228], [258, 206], [280, 224]], 4, "#2a3a8a"); };
/** the breath cloud (420 x 320): t animates; tox 0..1 turns it olive-orange and shows ☣ */
export const drawBreathBs = (p, t = 0, tox = 0) => { const g = p.g, base = mix("#c8d0a0", "#a89a3a", tox), hi = mix("#eef2d8", "#e8a040", tox);
  const balls = []; for (let i = 0; i < 7; i++) { const a = rndBs(i, 5) * 6.28 + t * 1.5, d = 60 + 40 * rndBs(i, 6); balls.push([210 + Math.cos(a) * d * 1.3, 165 + Math.sin(a) * d * 0.7, 54 + 24 * rndBs(i, 7)]); }
  balls.push([210, 160, 90]);
  for (const [x, y, r] of balls) p.ell(x, y, r, r * 0.85, base, 9); for (const [x, y, r] of balls) p.ell(x, y, r - 8, r * 0.85 - 8, base, 0); for (const [x, y, r] of balls) p.ell(x - r * 0.3, y - r * 0.32, r * 0.4, r * 0.22, hi, 0);
  if (tox > 0.3) { const k = Math.min(1, (tox - 0.3) / 0.4); g.save(); g.globalAlpha = k; drawBioBs(p, 210, 160, 78); g.restore(); } };
/** ☣ on a yellow disc at (x, y), radius r */
export const drawBioBs = (p, x, y, r) => { const g = p.g; p.ell(x, y, r, r, "#f4d21a", 8);
  for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * 2.094, cx = x + Math.cos(a) * r * 0.42, cy = y + Math.sin(a) * r * 0.42; p.ell(cx, cy, r * 0.36, r * 0.36, INK, 0); p.ell(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.24, r * 0.24, "#f4d21a", 0); }
  g.save(); g.lineWidth = r * 0.1; g.strokeStyle = INK; g.beginPath(); g.arc(x, y, r * 0.3, 0, 6.3); g.stroke(); g.restore(); p.ell(x, y, r * 0.13, r * 0.13, "#f4d21a", 0);
  for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * 2.094 + Math.PI; p.stroke([[x + Math.cos(a) * r * 0.16, y + Math.sin(a) * r * 0.16], [x + Math.cos(a) * r * 0.44, y + Math.sin(a) * r * 0.44]], r * 0.08, "#f4d21a"); } };
/** thought bubble with ??? (520 x 420), k pops the marks one by one */
export const drawThinkBs = (p, k = 1) => { const g = p.g; for (const [x, y, r] of [[300, 180, 120], [200, 170, 90], [400, 170, 90], [250, 110, 90], [360, 110, 80]]) p.ell(x, y, r, r * 0.8, "#ffffff", 9);
  for (const [x, y, r] of [[300, 180, 112], [200, 170, 82], [400, 170, 82], [250, 110, 82], [360, 110, 72]]) p.ell(x, y, r, r * 0.8, "#ffffff", 0);
  p.ell(150, 330, 30, 24, "#ffffff", 7); p.ell(100, 385, 17, 14, "#ffffff", 6);
  g.save(); g.font = "900 120px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  for (let i = 0; i < 3; i++) if (k > i / 3) { g.lineWidth = 10; g.strokeStyle = INK; g.strokeText("?", 220 + i * 80, 150); g.fillStyle = ["#d8202e", "#24408e", "#e07b2a"][i]; g.fillText("?", 220 + i * 80, 150); } g.restore(); };
/** horizontal speed / wind lines (600 x 300), t loops */
export const drawSpeedBs = (p, t = 0, col = "#ffffff") => { const g = p.g; for (let i = 0; i < 9; i++) { const y = 20 + i * 32, x0 = ((rndBs(i, 9) + t) % 1) * 600 - 200, L = 120 + 120 * rndBs(i, 10);
  g.save(); g.globalAlpha = 0.85; p.stroke([[x0, y], [x0 + L, y]], 9, INK); p.stroke([[x0, y], [x0 + L, y]], 5, col); g.restore(); } };
/** music notes for the humming uncle (300 x 300), t loops */
export const drawNotesBs = (p, t = 0) => { const g = p.g; for (let i = 0; i < 3; i++) { const u = (t + i / 3) % 1, x = 80 + 60 * i + 20 * Math.sin(u * 6), y = 260 - 220 * u; g.save(); g.globalAlpha = Math.sin(Math.PI * u);
  p.ell(x, y, 18, 13, INK, 0, 0, 360, -20); p.stroke([[x + 15, y - 4], [x + 15, y - 60]], 6); p.stroke([[x + 15, y - 60], [x + 36, y - 48]], 6); g.restore(); } };
/** speech bubble "म नजिकै छु!" (600 x 300) */
export const drawCallBs = (p) => { const g = p.g; p.ell(300, 130, 270, 110, "#ffffff", 9); p.poly([[160, 210], [110, 290], [230, 225]], "#ffffff", 0); p.stroke([[160, 222], [110, 290], [218, 232]], 9);
  txtBs(g, "म नजिकै छु!", 300, 138, 76, "#241726"); };
/** glass fog + crack (420 x 420), k 0..1 */
export const drawCrackBs = (p, k = 1) => { const g = p.g; g.save(); g.globalAlpha = 0.55 * Math.min(1, k * 1.6); const gr = g.createRadialGradient(210, 210, 10, 210, 210, 200); gr.addColorStop(0, "rgba(200,210,160,0.9)"); gr.addColorStop(1, "rgba(200,210,160,0)"); g.fillStyle = gr; g.fillRect(0, 0, 420, 420); g.restore();
  if (k > 0.4) { const n = Math.round(7 * (k - 0.4) / 0.6); for (let i = 0; i < n; i++) { const a = i * 0.9 + 0.3, pts = [[210, 210]]; let x = 210, y = 210; for (let j = 0; j < 4; j++) { x += Math.cos(a + (rndBs(i * 4 + j, 2) - 0.5) * 0.8) * 46; y += Math.sin(a + (rndBs(i * 4 + j, 3) - 0.5) * 0.8) * 46; pts.push([x, y]); }
    p.stroke(pts, 7, "#ffffff"); p.stroke(pts, 3, INK); } p.ell(210, 210, 16, 16, "#ffffff", 4); } };
/** a cartoon drool/sweat drop (100 x 140) */
export const drawDropBs = (p) => p.poly([[50, 14], [80, 80], [50, 126], [20, 80]], "#bfe6ff", 6);
/** a "पोप!" cork-pop starburst (400 x 400), t 0..1 */
export const drawPopBs = (p, t = 0) => { const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - t); const pts = []; for (let i = 0; i < 24; i++) { const r = (i % 2 ? 120 : 190) * (0.6 + 0.5 * t); pts.push([200 + r * Math.cos(i * 0.2618), 200 + r * Math.sin(i * 0.2618)]); }
  p.poly(pts, "#fff0a0", 8); txtBs(g, "पप!", 200, 210, 96, "#d8202e", "#ffffff", 8); g.restore(); };

// ================= "पाँच मिनेटमा आइपुग्छु" (5min) cast, Nepali comedy; appended after bus.js (same module scope: bodyFront, seatedP,
// armMixBs, narrClothesBs, packBehindBs, topiBs, noseBs, foreBs, handsBs, hatchC, glassAtC, sweat, curve, drawPuffP ...). Suffix Fm.
// Rules (scripts/5min.md): the friend is a lovable lazy archetype, never ugly; the shower stays clean (head, shoulders, foam, towel);
// no real brands, plates or logos; a generic phone UI.
const rndFm = (i, s = 1) => { const x = Math.sin(i * 53.1 + s * 17.3) * 43758.5453; return x - Math.floor(x); };
const DEVA_FM = "'Kohinoor Devanagari', 'Devanagari Sangam MN', sans-serif";
const txtFm = (g, s, x, y, px, col, stroke = null, sw = 0, align = "center", weight = "bold") => { g.save(); g.font = `${weight} ${px}px ${DEVA_FM}`; g.textAlign = align; g.textBaseline = "middle"; g.lineJoin = "round";
  if (stroke) { g.lineWidth = sw; g.strokeStyle = stroke; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); g.restore(); };
export const npFm = (n) => String(n).replace(/[0-9]/g, (d) => "०१२३४५६७८९"[+d]);

// ---------- faces ----------
FACE.cockyFm = { eye: ["lid", "dot"], brow: [3, -8], mouth: "grin" };
FACE.cockyTalkFm = { eye: ["lid", "dot"], brow: [3, -8], mouth: "laugh" };
FACE.lazyFm = { eye: ["lid", "lid"], brow: [1, 0], mouth: "smirk" };
FACE.yawnFm = { eye: ["squeeze", "squeeze"], brow: [-3, -3], mouth: "O" };
FACE.pantFm = { eye: ["squeeze", "squeeze"], brow: [-5, -5], mouth: "O" };
FACE.sureFm = { eye: ["happy", "happy"], brow: [-4, -6], mouth: "smileWide" };
FACE.waitFm = { eye: ["dot", "dot"], brow: [-1, -2], mouth: "smile" };
FACE.susFm = { eye: ["lid", "dot"], brow: [4, -9], mouth: "dash" };
FACE.askFm = { eye: ["dot", "dot"], brow: [-6, -6], mouth: "o" };
FACE.worryFm = { eye: ["dot", "dot"], brow: [-7, 3], mouth: "frown" };
FACE.awwFm = { eye: ["dot", "dot"], brow: [-8, 4], mouth: "wave" };
FACE.squintFm = { eye: ["slit", "slit"], brow: [4, 3], mouth: "wave" };
FACE.raiseFm = { eye: ["dot", "dot"], brow: [3, -8], mouth: "dash" };
FACE.talkFm = { eye: ["dot", "dot"], brow: [-3, -5], mouth: "grin" };
FACE.talk2Fm = { eye: ["dot", "dot"], brow: [-3, -5], mouth: "smileWide" };
FACE.talkOFm = { eye: ["dot", "dot"], brow: [-3, -5], mouth: "O" };
FACE.laughFm = { eye: ["squeeze", "squeeze"], brow: [-5, -5], mouth: "laugh" };
FACE.coolFm = { eye: ["dot", "dot"], brow: [0, -2], mouth: "smirk" };

// ---------- arm poses (each arm on its own via armMixBs) ----------
/** hand at the ear (phone call): right arm */
POSES.earFm = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.25 * c.T.a + 16 * c.u, S[1] + 0.12 * c.HH], [c.tcx + 0.95 * c.T.a + 14 * c.u, c.chin - 0.42 * c.HH]], front: true }]; };
/** left hand at the ear (mirror) */
POSES.earLFm = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.25 * c.T.a - 16 * c.u, S[1] + 0.12 * c.HH], [c.tcx - 0.95 * c.T.a - 14 * c.u, c.chin - 0.42 * c.HH]], front: true }, { pts: c.hang(1, 0), front: false }]; };
/** holding a glass at the belly, left hand */
POSES.cupLFm = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.06 * c.T.a - 8 * c.u, S[1] + 0.45 * c.HH], [c.tcx - 0.42 * c.T.a, c.chin + 0.62 * c.HH]], front: true }, { pts: c.hang(1, 0), front: false }]; };
/** sipping: left hand at the mouth */
POSES.sipLFm = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.12 * c.T.a - 14 * c.u, S[1] + 0.3 * c.HH], [c.tcx - 0.17 * c.W, c.chin - 0.12 * c.HH]], front: true }, { pts: c.hang(1, 0), front: false }]; };
/** phone held out in front of the chest (dialling), right hand */
POSES.dialFm = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.12 * c.T.a + 12 * c.u, S[1] + 0.36 * c.HH], [c.tcx + 0.35 * c.T.a, c.chin + 0.38 * c.HH]], front: true }]; };
/** hand raised, palm out, five fingers (left) */
POSES.fiveFm = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.25 * c.T.a - 26 * c.u, S[1] - 0.1 * c.HH], [c.tcx - 1.2 * c.T.a - 30 * c.u, S[1] - 0.52 * c.HH]], front: false }, { pts: c.hang(1, 0), front: false }]; };
/** both hands forward on handlebars ("vroom") */
POSES.barsFm = (c) => [-1, 1].map((s) => { const S = c.sh(s), w = (c.wv ?? 0) * s; return { pts: [S, [c.tcx + s * (1.15 * c.T.a + 16 * c.u), S[1] + 0.3 * c.HH], [c.tcx + s * (1.0 * c.T.a + 22 * c.u), S[1] + (0.36 + 0.05 * w) * c.HH]], front: true }; });
/** umbrella held up (left hand, the pole runs up from the fist) */
POSES.umbLFm = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.2 * c.T.a - 18 * c.u, S[1] + 0.05 * c.HH], [c.tcx - 0.95 * c.T.a - 10 * c.u, S[1] - 0.3 * c.HH]], front: true }, { pts: c.hang(1, 0), front: false }]; };
/** umbrella held out to the side over the empty seat (left arm out) */
POSES.umbOutFm = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.25 * c.T.a - 22 * c.u, S[1] - 0.05 * c.HH], [c.tcx - 1.25 * c.T.a - 38 * c.u, S[1] - 0.3 * c.HH]], front: false }, { pts: c.hang(1, 0), front: false }]; };
/** pointing at the viewer / writing gesture (right) */
POSES.pointFm = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.18 * c.T.a + 20 * c.u, S[1] + 0.22 * c.HH], [c.tcx + 0.8 * c.T.a + 10 * c.u, S[1] + 0.06 * c.HH]], front: true }]; };
POSES.writeFm = (c) => { const S = c.sh(1), w = (c.wv ?? 0); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.15 * c.T.a + 16 * c.u, S[1] + 0.28 * c.HH], [c.tcx + (0.55 + 0.12 * w) * c.T.a, c.chin + (0.4 - 0.06 * Math.abs(w)) * c.HH]], front: true }]; };
/** hands on the knees (seated, resting) */
POSES.kneesFm = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.08 * c.T.a + 8 * c.u), S[1] + 0.44 * c.HH], [c.tcx + s * 0.62 * c.T.a, c.torsoBot + 0.02 * c.HH]], front: true }; });
/** laughing, hand on the belly */
POSES.bellyFm = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.1 * c.T.a + 8 * c.u, S[1] + 0.42 * c.HH], [c.tcx + 0.3 * c.T.a, c.torsoBot - 0.3 * c.HH]], front: true }]; };
/** fanning the face with the hand (left) */
POSES.fanFm = (c) => { const S = c.sh(-1), w = (c.wv ?? 0); return [{ pts: [S, [c.tcx - 1.2 * c.T.a - 18 * c.u, S[1] + 0.05 * c.HH], [c.tcx - 0.95 * c.T.a - (8 + 10 * w) * c.u, c.chin - 0.3 * c.HH]], front: true }, { pts: c.hang(1, 0), front: false }]; };
POSES.towelFm = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.1 * c.T.a + 6 * c.u), S[1] + 0.3 * c.HH], [c.tcx + s * 0.5 * c.T.a, c.chin + 0.25 * c.HH]], front: true }; });

// ---------- small props ----------
/** a phone at the hand; ang = rotation; bag = in a clear plastic bag (shower) */
const phoneFm = (p, x, y, u, ang = 0, bag = false, lit = false) => { const rot0 = p.rot; if (rot0) { [x, y] = p.P(x, y); ang += rot0[0]; } p.rot = null; const g = p.g; g.save(); g.translate(x, y); g.rotate(ang);
  if (bag) { p.poly([[-22 * u, -40 * u], [22 * u, -40 * u], [26 * u, 22 * u], [-26 * u, 22 * u]], "rgba(230,245,255,0.45)", 2 * u); p.stroke([[-24 * u, -40 * u], [-10 * u, -48 * u], [0, -40 * u], [10 * u, -48 * u], [24 * u, -40 * u]], 2 * u, "rgba(200,220,235,0.9)"); }
  p.poly([[-12 * u, -30 * u], [12 * u, -30 * u], [12 * u, 12 * u], [-12 * u, 12 * u]], "#22222c", 2.4 * u);
  p.poly([[-9 * u, -26 * u], [9 * u, -26 * u], [9 * u, 7 * u], [-9 * u, 7 * u]], lit ? "#8fe0b0" : "#5a6a8a", 0);
  if (bag) for (const [dx, dy] of [[-16, -20], [14, -6], [-6, 14], [18, 12]]) p.ell(dx * u, dy * u, 2.2 * u, 3 * u, "rgba(190,230,255,0.9)", 0.8 * u);
  g.restore(); p.rot = rot0; };
/** an umbrella: hand at (x, y), pole up by len, canopy open k (0 furled .. 1 open), droop tilts it */
const umbrellaFm = (p, x, y, u, k = 1, ang = 0, len = 150) => { const rot0 = p.rot; if (rot0) { [x, y] = p.P(x, y); ang += rot0[0]; } p.rot = null; const g = p.g; g.save(); g.translate(x, y); g.rotate(ang);
  p.stroke([[0, 18 * u], [0, -len * u]], 3.6 * u, "#2a2a30"); p.arc(-7 * u, 18 * u, 7 * u, 7 * u, 0, 180, 3.6 * u, "#2a2a30");
  const top = -len * u, R = (40 + 95 * k) * u, H = (22 + 38 * k) * u, n = 6, cols = ["#c8283a", "#f2ecdf"];
  if (k < 0.15) { p.poly([[0, top - 6 * u], [9 * u, top + 70 * u], [-9 * u, top + 70 * u]], "#c8283a", 2.6 * u); g.restore(); p.rot = rot0; return; }
  for (let i = 0; i < n; i++) { const a0 = Math.PI + (i / n) * Math.PI, a1 = Math.PI + ((i + 1) / n) * Math.PI;
    const pts = [[0, top - H]]; for (let j = 0; j <= 8; j++) { const a = a0 + (a1 - a0) * j / 8; pts.push([R * Math.cos(a), top + 0.25 * H * Math.sin(a) * -1 + (j === 0 || j === 8 ? 0 : 6 * u * Math.sin(Math.PI * j / 8))]); }
    p.poly(pts, cols[i % 2], 2.6 * u); }
  p.dot(0, top - H - 6 * u, 4 * u, "#2a2a30"); g.restore(); p.rot = rot0; };

// ---------- the narrator (bus narrator: topi, orange zip jacket, backpack) with the 5min props ----------
/** st: { mode stand|sit, L, R, wv, expr, blink, look, facing, tilt, headTilt, back, sweat, phone: "ear"|"dial"|null, phoneLit, glass: level|null, steam,
 *  umb: open k|null, umbAng, umbLen, squash } */
export const drawNarrFm = (p, st = {}) => { const o = OUT_BS.narr, g = p.g;
  const body = () => bodyFront(p, o, { mode: st.mode === "sit" ? "sit" : st.mode ?? "stand", phase: st.phase ?? 0, lift: 40, seed: BODY_SEED.narr,
    expr: st.expr ?? "neutral", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0, tilt: st.tilt ?? 0, headTilt: st.headTilt ?? 0, back: !!st.back,
    armFn: armMixBs(st.L ?? ["hang", "hang", 0], st.R ?? ["hang", "hang", 0], st.wv ?? 0),
    behind: (c) => { if (!st.back) packBehindBs(p, c); },
    front: (c) => narrClothesBs(p, c, !!st.back),
    afterHead: (c) => { foreBs(p, c); const u = c.u, R = c.arms[1]?.pts[2], L = c.arms[0]?.pts[2];
      if (st.umb != null && L) umbrellaFm(p, L[0], L[1], u, st.umb, st.umbAng ?? -0.15, st.umbLen ?? 150);
      if (st.glass != null && L) { const r0 = p.rot; let [gx, gy] = [L[0] + 2 * u, L[1] + 2 * u]; if (r0) [gx, gy] = p.P(gx, gy); p.rot = null; glassAtC(p, gx, gy, u, st.glass, st.steam ?? -1, r0 ? r0[0] : 0); p.rot = r0; }
      if (st.probe) st.probe(c.arms.map((a) => a && p.P(a.pts[2][0], a.pts[2][1])));
      if (st.phone === "ear" && R) phoneFm(p, R[0] - 4 * u, R[1] + 4 * u, u, -0.35, false, !!st.phoneLit);
      if (st.phone === "dial" && R) { phoneFm(p, R[0], R[1] - 6 * u, u, 0.1, false, true); if (st.tap) p.dot(R[0] - 2 * u, R[1] - 14 * u, 4 * u, "#F4F3EF"); }
      handsBs(p, c); },
    headExtra: (c) => { if (st.back) { hairBack(p, c, o.hair, false); topiBs(p, c, "#2a2440"); return; }
      topiBs(p, c, "#2a2440"); noseBs(p, c, false, st.facing ?? 0); if (st.sweat) sweat(p, c, st.sweat); } });
  const sq = st.squash ?? 0; if (sq) { g.save(); g.translate(300, 975); g.scale(1 + 0.06 * sq, 1 - 0.06 * sq); g.translate(-300, -975); }
  if (st.mode === "sit") seatedP(p, o, seatLegBs(o), 0.2, body); else body();
  if (sq) g.restore(); };

// ---------- the "पाँच मिनेट" friend: purple hoodie, messy hair, cocky grin, phone always at the ear ----------
const OUT_FM = { jacket: "#7a4ab8", pants: "#2a3048", boots: INK, skin: WHITE_BS, hat: "hair", hair: "#1a1412", hairCut: 0.24, ref: true, build: "refBs", vol: true };
const OUT_FMB = { ...OUT_FM, jacket: "#efe4d6" };      // bare shoulders under the towel (shower)
/** hoodie: pocket, drawstrings, hood folded behind the neck */
const hoodieFm = (p, c) => { const { tcx, T, chin, HH, u, torsoBot, tp } = c;
  p.clip(tp, () => { p.poly([[tcx - 0.55 * T.a, torsoBot - 0.42 * HH], [tcx + 0.55 * T.a, torsoBot - 0.42 * HH], [tcx + 0.66 * T.a, torsoBot - 0.14 * HH], [tcx - 0.66 * T.a, torsoBot - 0.14 * HH]], shade("#7a4ab8", 0.8), 1.8 * u);
    p.band([[tcx - 1.4 * T.a, torsoBot - 0.05 * HH], [tcx + 1.4 * T.a, torsoBot - 0.05 * HH]], shade("#7a4ab8", 0.7), 0.08 * HH, 0); hatchC(p, tp, "rgba(30,10,50,0.16)", 9, 0.75, 1.4);
    p.poly([[tcx - 0.18 * T.a, chin + 0.5 * HH], [tcx + 0.18 * T.a, chin + 0.5 * HH], [tcx + 0.12 * T.a, chin + 0.62 * HH], [tcx - 0.12 * T.a, chin + 0.62 * HH]], "#f2c84a", 1.4 * u); });
  p.ell(tcx, chin + 0.03 * HH, 0.82 * T.a, 0.11 * HH, shade("#7a4ab8", 0.82), 2.6 * u);
  for (const s of [-1, 1]) { p.stroke([[tcx + s * 0.16 * T.a, chin + 0.08 * HH], [tcx + s * 0.2 * T.a, chin + 0.45 * HH]], 2 * u, "#f2ecdf"); p.dot(tcx + s * 0.2 * T.a, chin + 0.46 * HH, 2.6 * u, "#f2ecdf"); } };
/** messy hair: spiky tufts on the crown and a fringe; wet = flatter, drops; foam = a white bubble crown */
const messyFm = (p, c, wet = 0, foam = 0) => { const { cx, crown, HH, W, u } = c;
  if (foam > 0) { const n = 9; for (let i = 0; i < n; i++) { const a = Math.PI * (0.05 + 0.9 * i / (n - 1)), x = cx - 0.5 * W * Math.cos(a), y = crown + 0.1 * HH - 0.12 * HH * Math.sin(a) - 0.06 * HH * foam;
      p.ell(x, y, (16 + 8 * rndFm(i)) * u, (13 + 6 * rndFm(i + 3)) * u, "#ffffff", 2.4 * u); }
    for (let i = 0; i < 5; i++) p.ell(cx - 0.3 * W + i * 0.15 * W, crown - 0.05 * HH - 0.08 * HH * foam * (i % 2 ? 1 : 0.6), (14 + 6 * rndFm(i + 7)) * u, (12 + 5 * rndFm(i + 9)) * u, "#ffffff", 2.4 * u);
    for (let i = 0; i < 8; i++) p.ell(cx + (rndFm(i, 4) - 0.5) * 0.8 * W, crown - 0.04 * HH + (rndFm(i, 5) - 0.5) * 0.12 * HH, 3.4 * u, 3.4 * u, "rgba(200,230,255,0.9)", 1.2 * u);
    return; }
  const sp = wet ? 0.35 : 1, pts = []; const n = 7;
  for (let i = 0; i <= n; i++) { const t = i / n, x = cx - 0.5 * W + t * W, base = crown + 0.16 * HH - 0.2 * HH * Math.sin(Math.PI * t);
    pts.push([x, base]); if (i < n) pts.push([x + 0.07 * W, base - (0.08 + 0.05 * rndFm(i)) * HH * sp - 0.04 * HH]); }
  pts.push([cx + 0.5 * W, crown + 0.3 * HH], [cx + 0.28 * W, crown + 0.22 * HH], [cx + 0.1 * W, crown + 0.3 * HH], [cx - 0.12 * W, crown + 0.22 * HH], [cx - 0.3 * W, crown + 0.3 * HH], [cx - 0.5 * W, crown + 0.26 * HH]);
  p.poly(pts, "#1a1412", 3 * u);
  p.stroke([[cx - 0.1 * W, crown + 0.04 * HH], [cx + 0.05 * W, crown - 0.02 * HH]], 2 * u, "rgba(255,255,255,0.35)");
  if (wet) for (const [dx, dy] of [[-0.3, 0.32], [0.18, 0.3], [0.38, 0.36]]) p.poly([[cx + dx * W, crown + dy * HH], [cx + dx * W + 4 * u, crown + dy * HH + 10 * u], [cx + dx * W, crown + dy * HH + 14 * u], [cx + dx * W - 4 * u, crown + dy * HH + 10 * u]], "#bfe6ff", 1.4 * u); };
/** five spread fingers at the hand */
const fiveFingersFm = (p, x, y, u) => { p.ell(x, y, 9 * u, 10 * u, "#F4F3EF", 2.4 * u); for (let i = 0; i < 5; i++) { const a = -2.6 + i * 0.42; p.band([[x + 6 * u * Math.cos(a), y + 6 * u * Math.sin(a)], [x + 20 * u * Math.cos(a), y + 20 * u * Math.sin(a)]], "#F4F3EF", 5 * u, 2.2 * u, "round"); } };
/** a towel draped round the neck over both shoulders */
const towelFm = (p, c) => { const { tcx, T, chin, HH, u } = c;
  const L = [[tcx - 1.35 * T.a, chin + 0.16 * HH], [tcx - 0.9 * T.a, chin - 0.06 * HH], [tcx + 0.9 * T.a, chin - 0.06 * HH], [tcx + 1.35 * T.a, chin + 0.16 * HH], [tcx + 0.95 * T.a, chin + 0.3 * HH], [tcx + 0.42 * T.a, chin + 0.18 * HH], [tcx + 0.5 * T.a, chin + 0.95 * HH], [tcx + 0.12 * T.a, chin + 0.95 * HH], [tcx, chin + 0.2 * HH], [tcx - 0.12 * T.a, chin + 0.95 * HH], [tcx - 0.5 * T.a, chin + 0.95 * HH], [tcx - 0.42 * T.a, chin + 0.18 * HH], [tcx - 0.95 * T.a, chin + 0.3 * HH]];
  p.poly(L, "#f2b84a", 2.8 * u); p.clip(L, () => { for (let k = 0; k < 3; k++) p.stroke([[tcx - 1.5 * T.a, chin + (0.78 + k * 0.05) * HH], [tcx + 1.5 * T.a, chin + (0.78 + k * 0.05) * HH]], 2.6 * u, "#c8283a"); hatchC(p, L, "rgba(120,60,10,0.18)", 7, 0.8, 1.4); }); };
/** st: { mode stand|sit, L, R, wv, expr, blink, look, facing, tilt, headTilt, wet, foam, towel, bag, sweat, five, lit } */
export const drawFriendFm = (p, st = {}) => { const o = st.towel ? OUT_FMB : OUT_FM;
  const body = () => bodyFront(p, o, { mode: st.mode === "sit" ? "sit" : st.mode ?? "stand", phase: st.phase ?? 0, lift: 40, seed: 5201,
    expr: st.expr ?? "cockyFm", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0, tilt: st.tilt ?? 0, headTilt: st.headTilt ?? 0,
    armFn: armMixBs(st.L ?? ["hang", "hang", 0], st.R ?? ["earFm", "earFm", 1], st.wv ?? 0),
    front: (c) => { if (st.towel) towelFm(p, c); else hoodieFm(p, c); },
    afterHead: (c) => { foreBs(p, c); const u = c.u, R = c.arms[1]?.pts[2], L = c.arms[0]?.pts[2];
      if (R && (st.R?.[0] === "earFm" || st.R?.[1] === "earFm" || st.R == null)) phoneFm(p, R[0] - 4 * u, R[1] + 4 * u, u, -0.35, !!st.bag, !!st.lit);
      if (st.five && L) fiveFingersFm(p, L[0], L[1] - 6 * u, u);
      if (st.thumb && L) { p.ell(L[0], L[1], 8 * u, 7 * u, "#F4F3EF", 2.6 * u); p.band([[L[0] + 2 * u, L[1] - 4 * u], [L[0] + 1 * u, L[1] - 18 * u]], "#F4F3EF", 5 * u, 2.4 * u, "round"); }
      handsBs(p, c); },
    headExtra: (c) => { messyFm(p, c, st.wet ?? 0, st.foam ?? 0); if (st.sweat) sweat(p, c, st.sweat);
      if (st.drip) for (let i = 0; i < 4; i++) { const t = (st.drip + i / 4) % 1, x = c.cx + (i - 1.5) * 0.25 * c.W, y = c.hc - 0.1 * c.HH + t * 0.5 * c.HH; c.p.g.save(); c.p.g.globalAlpha = 1 - t; p.poly([[x, y], [x + 4 * c.u, y + 9 * c.u], [x, y + 13 * c.u], [x - 4 * c.u, y + 9 * c.u]], "#bfe6ff", 1.4 * c.u); c.p.g.restore(); } } });
  if (st.mode === "sit") seatedP(p, o, seatLegBs(o), 0.2, body); else body(); };

/** the phone-call bubble (600 x 640): a rounded phone-call card with the friend head-and-shoulders inside. kind: intro|pant|sure|lie
 *  st: { t (anim phase), talk (mouth open), k (pop 0..1 handled by the card size) } */
export const drawBubbleFm = (p, kind = "intro", st = {}) => { const g = p.g, t = st.t ?? 0;
  const box = [[40, 60], [560, 60], [560, 560], [40, 560]], r = 46;
  const rr = () => { g.beginPath(); g.moveTo(40 + r, 60); g.arcTo(560, 60, 560, 560, r); g.arcTo(560, 560, 40, 560, r); g.arcTo(40, 560, 40, 60, r); g.arcTo(40, 60, 560, 60, r); g.closePath(); };
  // tail towards the narrator (bottom-left)
  p.poly([[120, 540], [70, 630], [200, 548]], "#ffffff", 9);
  g.save(); rr(); g.fillStyle = "#ffffff"; g.fill(); g.restore();
  g.save(); rr(); g.clip();
  const bg = kind === "pant" ? ["#ffd9a0", "#f6b46a"] : kind === "sure" ? ["#cde8ff", "#9cc8f0"] : ["#e8d8ff", "#c8b0f0"];
  const gr = g.createLinearGradient(0, 60, 0, 560); gr.addColorStop(0, bg[0]); gr.addColorStop(1, bg[1]); g.fillStyle = gr; g.fillRect(40, 60, 520, 500);
  for (let i = 0; i < 6; i++) { g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 6; g.beginPath(); g.arc(300, 330, 120 + i * 60 + 30 * ((t * 2) % 1), 0, 6.3); g.stroke(); }
  // the friend: a body card drawn big so head + shoulders fill the bubble
  g.save(); g.translate(300, 0); g.scale(1.42, 1.42); g.translate(-300, -150);
  const talk = !!st.talk;
  const fst = kind === "pant" ? { expr: talk ? "pantFm" : "cockyFm", sweat: 0.9, L: ["barsFm", "barsFm", 1], wv: Math.sin(t * 12), headTilt: 6 * Math.sin(t * 9) }
    : kind === "sure" ? { expr: talk ? "cockyTalkFm" : "sureFm", L: ["hang", "thumbUpBs", 1], thumb: false, wet: 1, drip: (t * 2) % 1, headTilt: 4 }
    : kind === "lie" ? { expr: talk ? "cockyTalkFm" : "lazyFm" }
    : { expr: talk ? "cockyTalkFm" : "cockyFm", headTilt: 5 * Math.sin(t * 3) };
  if (kind === "sure") { fst.L = ["hang", "hang", 0]; }
  drawFriendFm(p, { ...fst, R: ["earFm", "earFm", 1], blink: 0 });
  if (kind === "sure") { const x = 175, y = 540; p.ell(x, y, 14, 12, "#F4F3EF", 4.4); p.band([[x + 3, y - 8], [x + 2, y - 32]], "#F4F3EF", 9, 4, "round"); }
  g.restore();
  if (kind === "pant") for (let i = 0; i < 3; i++) { const a = (t * 3 + i / 3) % 1; g.save(); g.globalAlpha = 1 - a; p.ell(470 + 40 * a, 380 - 20 * i, 16 + 14 * a, 10 + 8 * a, "#ffffff", 4); g.restore(); }
  g.restore();
  g.save(); rr(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); g.restore();
  // the call bar: green dot + a running timer, no real UI
  p.poly([[180, 26], [420, 26], [420, 92], [180, 92]], "#2fb86a", 6); p.dot(214, 59, 12, "#ffffff"); txtFm(g, "00:" + String(5 + Math.floor((st.sec ?? 0) % 50)).padStart(2, "0"), 330, 60, 36, "#ffffff");
  if (kind === "intro") { const bx = 430, by = 470; p.poly([[bx - 110, by - 44], [bx + 110, by - 44], [bx + 110, by + 44], [bx - 110, by + 44]], "#f2c84a", 7); txtFm(g, "५ मिनेट", bx, by + 4, 50, INK); }
};

// ---------- the wall clock (300 x 300): Nepali numerals, hands, the "५ मिनेट" sticky note at the 1 ----------
/** mins = minutes after 4:00 (0 .. 60+), strain 0..1 (wobble lines), note flutter phase */
export const drawClockFm = (p, mins = 0, strain = 0, flut = 0) => { const g = p.g;
  p.ell(150, 150, 128, 128, "#fbf6ea", 9);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; p.stroke([[150 + 108 * Math.sin(a), 150 - 108 * Math.cos(a)], [150 + 118 * Math.sin(a), 150 - 118 * Math.cos(a)]], 5, INK);
    txtFm(g, npFm(i === 0 ? 12 : i), 150 + 88 * Math.sin(a), 152 - 88 * Math.cos(a), 26, "#3a2a2a"); }
  const hA = ((4 + mins / 60) % 12) * Math.PI / 6, mA = (mins % 60) * Math.PI / 30;
  p.band([[150, 150], [150 + 58 * Math.sin(hA), 150 - 58 * Math.cos(hA)]], INK, 10, 0, "round");
  p.band([[150, 150], [150 + 96 * Math.sin(mA), 150 - 96 * Math.cos(mA)]], "#c8283a", 7, 0, "round"); p.dot(150, 150, 9, INK);
  if (strain > 0) for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.4; g.save(); g.globalAlpha = strain; p.stroke([[150 + 140 * Math.cos(a), 150 + 140 * Math.sin(a)], [150 + 160 * Math.cos(a + 0.05), 150 + 160 * Math.sin(a + 0.05)]], 5, INK); g.restore(); }
  // sticky note at the 1 o'clock rim
  g.save(); g.translate(236, 44); g.rotate(0.22 + 0.12 * Math.sin(flut * 6.28)); p.poly([[-42, -30], [42, -30], [44, 30], [-40, 32]], "#ffe45a", 3); txtFm(g, "५ मिनेट", 0, 2, 22, "#3a2a2a"); g.restore(); };

// ---------- the chalkboard menu (420 x 560); stage 1 = the equation ----------
export const drawChalkFm = (p, stage = 0, k = 1) => { const g = p.g; p.poly([[14, 14], [406, 14], [406, 546], [14, 546]], "#2a3a30", 8);
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(255,255,255,0.04)"; g.beginPath(); g.ellipse(30 + 360 * rndFm(i), 30 + 500 * rndFm(i + 3), 30, 12, 0, 0, 6.3); g.fill(); }
  txtFm(g, "मेनु", 210, 70, 46, "#f4efe6"); p.stroke([[120, 104], [300, 104]], 3, "rgba(244,239,230,0.7)");
  const rows = [["चिया", "१५"], ["दूध चिया", "२५"], ["कफी", "४०"], ["बिस्कुट", "१०"]];
  rows.forEach(([a, b], i) => { txtFm(g, a, 60, 160 + i * 56, 34, "#f4efe6", null, 0, "left"); txtFm(g, b, 360, 160 + i * 56, 34, "#ffe08a", null, 0, "right"); });
  if (stage > 0) { g.save(); g.globalAlpha = k; p.poly([[30, 380], [390, 380], [390, 532], [30, 532]], "#2a3a30", 0);
    txtFm(g, "५ मिनेट =", 210, 410, 40, "#ffffff"); txtFm(g, "१ घण्टा +", 150, 480, 40, "#ffe08a");
    // a chalk shower head with drops
    const x = 320, y = 462; p.stroke([[x - 30, y - 30], [x - 30, y - 10], [x - 6, y - 10]], 5, "#ffffff"); p.poly([[x - 8, y - 22], [x + 30, y - 14], [x + 26, y + 2], [x - 8, y + 2]], null, 4.5);
    p.g.strokeStyle = "#ffffff"; p.poly([[x - 8, y - 22], [x + 30, y - 14], [x + 26, y + 2], [x - 8, y + 2]], "rgba(255,255,255,0.2)", 4.5);
    for (let i = 0; i < 5; i++) p.stroke([[x - 2 + i * 7, y + 12], [x - 6 + i * 7, y + 34 + 6 * (i % 2)]], 3.6, "#9fd8ff"); g.restore(); }
};

// ---------- effects ----------
/** sound waves + droplets leaking out of the phone (400 x 400); t phase, splash 0..1 (a छ्याप burst) */
export const drawLeakFm = (p, t = 0, splash = 0) => { const g = p.g;
  for (let i = 0; i < 3; i++) { const a = (t + i / 3) % 1; g.save(); g.globalAlpha = 0.9 * (1 - a); p.arc(80, 200, 60 + 220 * a, 60 + 220 * a, -40, 40, 9, "#5ab8ff"); g.restore(); }
  for (let i = 0; i < 8; i++) { const a = (t * 1.3 + i / 8) % 1, x = 110 + 250 * a, y = 200 + 60 * Math.sin(i * 2.1) * a + 40 * a * a; g.save(); g.globalAlpha = 1 - a;
    p.poly([[x, y - 12], [x + 8, y + 2], [x, y + 9], [x - 8, y + 2]], "#9fd8ff", 3); g.restore(); }
  if (splash > 0) { g.save(); g.globalAlpha = 1 - splash; for (let i = 0; i < 9; i++) { const a = -1.3 + i * 0.32, r = 40 + 130 * splash; p.ell(140 + r * Math.cos(a), 200 + r * Math.sin(a), 9 - 4 * splash, 9 - 4 * splash, "#9fd8ff", 3); } g.restore(); } };
/** rain streaks for a screen-filling card (540 x 960); ph = phase */
export const drawRainFm = (p, ph = 0, n = 140) => { const g = p.g; g.lineCap = "round";
  for (let i = 0; i < n; i++) { const x = (i * 97.3) % 600 - 30, y = ((i * 161.7) + ph * 2400) % 1100 - 70, l = 34 + 26 * rndFm(i); g.strokeStyle = `rgba(220,235,255,${0.35 + 0.35 * rndFm(i + 1)})`; g.lineWidth = 2 + 1.5 * rndFm(i + 2);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - 0.25 * l, y + l); g.stroke(); } };
/** the thought frame (540 x 960): a pale field with a cloud-shaped window; k 0..1 opens the window */
export const drawThoughtFm = (p, k = 1) => { const g = p.g, W = 540, H = 960; const cl = [];
  const cx = 270, cy = 470, rx = 250 * k + 20, ry = 430 * k + 30;
  for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; cl.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a), 62 * k + 18]); }
  g.fillStyle = "rgba(242,236,226,0.97)"; g.fillRect(0, 0, W, H);
  g.save(); g.lineWidth = 10; g.strokeStyle = INK; for (const [x, y, r] of cl) { g.beginPath(); g.arc(x, y, r, 0, 6.283); g.stroke(); } g.restore();
  g.save(); g.globalCompositeOperation = "destination-out"; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 6.283); g.fill(); for (const [x, y, r] of cl) { g.beginPath(); g.arc(x, y, r - 5, 0, 6.283); g.fill(); } g.restore();
  // small trailing bubbles at the bottom-left (to the narrator)
  for (const [x, y, r] of [[70, 905, 22], [40, 945, 12]]) { if (k > 0.5) { g.save(); g.lineWidth = 6; g.strokeStyle = INK; g.fillStyle = "#f2ece2"; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); g.stroke(); g.restore(); } } };
/** a cartoon motorbike seen from the front (420 x 420): wheel, fender, headlight, handlebars + mirrors, spray */
export const drawBikeFm = (p, t = 0) => { const g = p.g;
  p.ell(210, 330, 34, 78, "#1e1e22", 6); p.ell(210, 330, 14, 50, "#5a5a62", 3);
  p.poly([[160, 250], [260, 250], [250, 300], [170, 300]], "#c8283a", 6);
  p.poly([[150, 150], [270, 150], [282, 250], [138, 250]], "#c8283a", 6); p.ell(210, 205, 36, 32, "#fff6c8", 6); p.ell(200, 198, 12, 10, "#ffffff", 0);
  p.stroke([[60, 120], [360, 120]], 12, "#2a2a30"); for (const s of [-1, 1]) { p.stroke([[210 + s * 120, 120], [210 + s * 140, 60]], 6, "#2a2a30"); p.ell(210 + s * 146, 48, 22, 16, "#9ab8c8", 5); }
  for (let i = 0; i < 10; i++) { const a = (t * 2 + i / 10) % 1, s = i % 2 ? 1 : -1; g.save(); g.globalAlpha = 0.8 * (1 - a); p.ell(210 + s * (40 + 140 * a), 400 - 60 * a * (1 - a) * 4, 8, 6, "#cfe8ff", 2); g.restore(); } };
/** the blazing sun (500 x 500): rays turn, sunglasses + smug grin */
export const drawSunFm = (p, t = 0, k = 1) => { const g = p.g; const gr = g.createRadialGradient(250, 250, 40, 250, 250, 250); gr.addColorStop(0, "rgba(255,230,120,0.9)"); gr.addColorStop(1, "rgba(255,180,60,0)"); g.fillStyle = gr; g.fillRect(0, 0, 500, 500);
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + t * 0.8; p.poly([[250 + 110 * Math.cos(a - 0.12), 250 + 110 * Math.sin(a - 0.12)], [250 + (170 + 40 * k + 16 * Math.sin(t * 9 + i)) * Math.cos(a), 250 + (170 + 40 * k + 16 * Math.sin(t * 9 + i)) * Math.sin(a)], [250 + 110 * Math.cos(a + 0.12), 250 + 110 * Math.sin(a + 0.12)]], "#ffb52a", 5); }
  p.ell(250, 250, 118, 118, "#ffd23a", 8);
  for (const s of [-1, 1]) p.poly([[250 + s * 12, 228], [250 + s * 78, 222], [250 + s * 74, 262], [250 + s * 22, 262]], "#1e1e22", 4); p.stroke([[238, 230], [262, 230]], 6, "#1e1e22");
  p.stroke([[200, 222], [180, 214]], 5, "#1e1e22"); p.arc(256, 296, 36, 16, 20, 160, 7, INK); p.stroke([[280, 300], [292, 292]], 5, INK); };
/** heat shimmer lines (400 x 300) */
export const drawHeatFm = (p, t = 0) => { const g = p.g; for (let j = 0; j < 4; j++) { const pts = []; for (let i = 0; i <= 20; i++) pts.push([20 + i * 18, 260 - j * 60 + 10 * Math.sin(i * 0.8 + t * 6.28 + j)]); g.save(); g.globalAlpha = 0.5; p.stroke(pts, 5, "#fff2c8"); g.restore(); } };
/** shower spray (400 x 600): streaks fanning down from the top */
export const drawSprayFm = (p, t = 0) => { const g = p.g; g.lineCap = "round";
  for (let i = 0; i < 40; i++) { const a = -0.45 + 0.9 * rndFm(i), d = ((t * 3 + rndFm(i + 2)) % 1), x0 = 200 + 18 * Math.sin(a), y0 = 20, L = 60 + 50 * rndFm(i + 4);
    const x = x0 + Math.sin(a) * 560 * d, y = y0 + 560 * d; g.strokeStyle = `rgba(200,235,255,${0.55 + 0.35 * rndFm(i + 5)})`; g.lineWidth = 3 + 2 * rndFm(i + 6); g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.sin(a) * L, y - L); g.stroke(); } };
/** steam puffs drifting up (400 x 400) */
export const drawSteamFm = (p, t = 0) => { const g = p.g; for (let i = 0; i < 6; i++) { const a = (t + i / 6) % 1; g.save(); g.globalAlpha = 0.55 * Math.sin(Math.PI * a); p.ell(200 + 120 * Math.sin(i * 2.4 + a * 2), 360 - 300 * a, 60 + 50 * a, 44 + 30 * a, "#ffffff", 0); g.restore(); } };
/** a white steam wipe across the frame (540 x 960), k 0..1 */
export const drawWipeFm = (p, k = 0) => { const g = p.g; const cov = Math.sin(Math.PI * k); g.save(); g.globalAlpha = 0.95 * cov;
  for (let i = 0; i < 18; i++) p.ell(270 + 300 * (rndFm(i) - 0.5) * 2, 960 * rndFm(i + 3), 160 + 80 * rndFm(i + 5), 140 + 60 * rndFm(i + 6), "#f6f8fa", 0); g.restore(); };
/** buzz lines around a phone (300 x 300) */
export const drawBuzzFm = (p, t = 0) => { const g = p.g; g.save(); g.globalAlpha = 1 - t; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const r = 40 + i * 26 + 30 * t; p.arc(150, 150, r, r, s > 0 ? -35 : 145, s > 0 ? 35 : 215, 7, "#ffffff"); } g.restore(); };
/** a "?" / "!" mark over a head (200 x 240) */
export const drawMarkFm = (p, m = "?", col = "#ffd23a") => { txtFm(p.g, m, 100, 120, 190, col, INK, 14); };
/** passer-by in sunglasses (600 x 1000). v = variant; st: { phase, fan, wv, sweat } */
const PED_FM = [{ jacket: "#e8d8a8", pants: "#3a4a6a", hair: "#2a1d18", build: "refBs" }, { jacket: "#c8303a", pants: "#2a2a34", hair: "#1a1412", build: "refBsStout", moustache: "#2a1d18" }, { jacket: "#3a8ac8", pants: "#4a3a2e", hair: "#3a2a20", build: "refBs", woman: true }];
export const drawPedFm = (p, v = 0, st = {}) => { const o = { ...PED_FM[v % 3], boots: INK, skin: WHITE_BS, hat: "hair", hairCut: 0.3, ref: true, vol: true };
  bodyFront(p, o, { mode: st.walk ? "stroll" : "stand", phase: st.phase ?? 0, lift: 40, seed: 5300 + v, expr: st.expr ?? "coolFm", blink: 0, look: st.look ?? 0, facing: st.facing ?? 0, tilt: 0, headTilt: st.headTilt ?? 0,
    armFn: armMixBs(st.fan ? ["fanFm", "fanFm", 1] : ["hang", "hang", 0], ["hang", "hang", 0], st.wv ?? 0),
    front: (c) => hatchC(p, c.tp, "rgba(30,20,20,0.12)", 9, 0.75, 1.4),
    afterHead: (c) => { foreBs(p, c); handsBs(p, c); },
    headExtra: (c) => { const { cx, hc, W, u } = c; if (o.woman) hairBack(p, c, o.hair, true);
      for (const s of [-1, 1]) p.poly([[cx + s * 4 * u, hc - 6 * u], [cx + s * 0.4 * W, hc - 8 * u], [cx + s * 0.38 * W, hc + 10 * u], [cx + s * 8 * u, hc + 10 * u]], "#1e1e22", 2.4 * u);
      p.stroke([[cx - 4 * u, hc - 5 * u], [cx + 4 * u, hc - 5 * u]], 3 * u, "#1e1e22"); p.stroke([[cx - 0.32 * W, hc - 4 * u], [cx - 0.22 * W, hc - 6 * u]], 2 * u, "rgba(255,255,255,0.6)");
      if (st.sweat) sweat(p, c, st.sweat); } }); };
/** an empty chiya glass with a tea ring (120 x 160) */
export const drawEmptyGlassFm = (p) => { glassAtC(p, 60, 124, 4.4, 0.06, -1, 0); };
/** the umbrella on its own card (500 x 600): the hand grips the pole at (250, 560); k = open 0..1 */
export const drawUmbrellaFm = (p, k = 1) => { umbrellaFm(p, 250, 860, 1.6, k, 0, 320); };

// ================= "तिम्रो चाहिँ कहिले?" (kahile) cast, Nepali comedy; appended after fm.js (same module scope: bodyFront, seatedP,
// armMixBs, foreBs, handsBs, topiBs, hatchC, sweat, curve, hairBack, seatLegBs, drawPopBs ...). Suffix Kh.
// Rules (scripts/kahile.md): the aunty is pushy but lovable (round, colourful, never ugly or mean); no religious marks;
// the boy is a cartoon type, no flag, no real landmarks or logos; the narrator (a young woman) is the hero of every shot.
const rndKh = (i, s = 1) => { const x = Math.sin(i * 61.7 + s * 23.9) * 43758.5453; return x - Math.floor(x); };
const DEVA_KH = "'Kohinoor Devanagari', 'Devanagari Sangam MN', sans-serif";
const txtKh = (g, s, x, y, px, col, stroke = null, sw = 0, align = "center", weight = "bold") => { g.save(); g.font = `${weight} ${px}px ${DEVA_KH}`; g.textAlign = align; g.textBaseline = "middle"; g.lineJoin = "round";
  if (stroke) { g.lineWidth = sw; g.strokeStyle = stroke; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); g.restore(); };
const WHITE_KH = "#F4F3EF";

// ---------- faces ----------
FACE.frozenKh = { eye: ["shock", "shock"], brow: [-6, -6], mouth: "O" };
FACE.sideKh = { eye: ["lid", "lid"], brow: [4, -7], mouth: "dash" };
FACE.nosyKh = { eye: ["dot", "dot"], brow: [-7, -3], mouth: "smileWide" };
FACE.nosyTalkKh = { eye: ["dot", "dot"], brow: [-7, -3], mouth: "O" };
FACE.singKh = { eye: ["happy", "dot"], brow: [-8, -2], mouth: "o" };
FACE.gaspKh = { eye: ["shock", "shock"], brow: [-8, -8], mouth: "O" };
FACE.proudKh = { eye: ["happy", "happy"], brow: [-3, -4], mouth: "smileWide" };
FACE.studyKh = { eye: ["dot", "dot"], brow: [3, 2], mouth: "dash" };
FACE.annoyKh = { eye: ["lid", "lid"], brow: [5, 2], mouth: "frown" };
FACE.chillKh = { eye: ["happy", "happy"], brow: [-2, -2], mouth: "smile" };
FACE.munchKh = { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" };
FACE.flatKh = { eye: ["lid", "lid"], brow: [1, 1], mouth: "dash" };
FACE.sighKh = { eye: ["dash", "dash"], brow: [4, 4], mouth: "o" };
FACE.slyKh = { eye: ["dot", "dot"], brow: [5, -8], mouth: "smirk" };
FACE.pitchKh = { eye: ["happy", "happy"], brow: [-6, -6], mouth: "laugh" };
FACE.awkKh = { eye: ["dot", "dot"], brow: [-7, 4], mouth: "wave" };
FACE.biteKh = { eye: ["shock", "shock"], brow: [-5, -5], mouth: "O" };
FACE.worriedKh = { eye: ["dot", "dot"], brow: [-7, 3], mouth: "frown" };
FACE.talkKh = { eye: ["dot", "dot"], brow: [-3, -4], mouth: "grin" };
FACE.talkOKh = { eye: ["dot", "dot"], brow: [-3, -4], mouth: "O" };
FACE.laughKh = { eye: ["squeeze", "squeeze"], brow: [-5, -5], mouth: "laugh" };

// ---------- arm poses (armMixBs blends each arm; index 0 = left of the card, 1 = right) ----------
POSES.spoonKh = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.14 * c.T.a + 16 * c.u, S[1] + 0.32 * c.HH], [c.tcx + 0.62 * c.T.a + 10 * c.u, c.chin + 0.02 * c.HH]], front: true }]; };
POSES.spoonDownKh = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.1 * c.T.a + 10 * c.u, S[1] + 0.42 * c.HH], [c.tcx + 0.55 * c.T.a, c.chin + 0.62 * c.HH]], front: true }]; };
POSES.pointKh = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.25 * c.T.a + 30 * c.u, S[1] - 0.02 * c.HH], [c.tcx + 1.3 * c.T.a + 68 * c.u, S[1] - 0.2 * c.HH]], front: false }]; };
POSES.wagKh = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.22 * c.T.a + 22 * c.u, S[1] + 0.02 * c.HH], [c.tcx + 1.12 * c.T.a + 30 * c.u, S[1] - 0.5 * c.HH]], front: false }]; };
POSES.ladleKh = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.22 * c.T.a + 28 * c.u, S[1] + 0.12 * c.HH], [c.tcx + 1.25 * c.T.a + 64 * c.u, S[1] + 0.2 * c.HH]], front: false }]; };
POSES.folderKh = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.1 * c.T.a + 10 * c.u), S[1] + 0.42 * c.HH], [c.tcx + s * 0.5 * c.T.a, c.chin + 0.44 * c.HH]], front: true }; });
POSES.folderUpKh = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.18 * c.T.a + 16 * c.u), S[1] + 0.3 * c.HH], [c.tcx + s * 0.62 * c.T.a, c.chin + 0.22 * c.HH]], front: true }; });
POSES.bookKh = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.08 * c.T.a + 8 * c.u), S[1] + 0.4 * c.HH], [c.tcx + s * 0.55 * c.T.a, c.chin + 0.5 * c.HH]], front: true }; });
POSES.diplomaKh = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.2 * c.T.a + 22 * c.u, S[1] + 0.22 * c.HH], [c.tcx + 1.08 * c.T.a + 30 * c.u, S[1] - 0.32 * c.HH]], front: false }]; };
POSES.idKh = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.1 * c.T.a + 12 * c.u, S[1] + 0.38 * c.HH], [c.tcx + 0.28 * c.T.a, c.chin + 0.36 * c.HH]], front: true }]; };
POSES.plateLKh = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.08 * c.T.a - 8 * c.u, S[1] + 0.44 * c.HH], [c.tcx - 0.45 * c.T.a, c.chin + 0.58 * c.HH]], front: true }, { pts: c.hang(1, 0), front: false }]; };
POSES.phoneLKh = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.1 * c.T.a - 10 * c.u, S[1] + 0.4 * c.HH], [c.tcx - 0.5 * c.T.a, c.chin + 0.5 * c.HH]], front: true }, { pts: c.hang(1, 0), front: false }]; };
POSES.selfieKh = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.25 * c.T.a + 26 * c.u, S[1] - 0.1 * c.HH], [c.tcx + 1.2 * c.T.a + 40 * c.u, S[1] - 0.55 * c.HH]], front: false }]; };
POSES.chatKh = (c) => { const S = c.sh(1), w = c.wv ?? 0; return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.15 * c.T.a + 16 * c.u, S[1] + 0.3 * c.HH], [c.tcx + (1.0 + 0.12 * w) * c.T.a + 24 * c.u, S[1] + (0.05 - 0.08 * w) * c.HH]], front: false }]; };
POSES.hipsKh = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.25 * c.T.a + 22 * c.u), S[1] + 0.3 * c.HH], [c.tcx + s * 1.02 * c.T.a, c.torsoBot - 0.2 * c.HH]], front: false }; });

// ---------- shared props ----------
/** reading glasses: rims around the eyes, slid down by sl (0 on the eyes .. 1 on the nose tip); drawn in headExtra (before the face) */
const glassesKh = (p, c, sl = 0, facing = 0, chain = true, glint = 0) => { const { cx, hc, W, u, HH } = c, fx = cx + 7 * u * facing, y = hc + (2 + 13 * sl) * u, r = 10.5 * u, g = p.g;
  for (const s of [-1, 1]) { g.save(); g.globalAlpha = 0.3; p.ell(fx + s * 13 * u, y, r, r * 0.86, "#dff0ff", 0); g.restore(); p.ell(fx + s * 13 * u, y, r, r * 0.86, null, 2.6 * u); }
  p.stroke([[fx - 3 * u, y - 1 * u], [fx, y - 3 * u], [fx + 3 * u, y - 1 * u]], 2.4 * u, INK);
  for (const s of [-1, 1]) p.stroke([[fx + s * 23 * u, y - 1 * u], [cx + s * 0.48 * W, y - 4 * u]], 2.2 * u, INK);
  if (chain) for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push([cx + s * (0.48 * W - 0.18 * W * t), y + (0.62 * HH) * Math.sin(Math.PI * 0.5 * t)]); } p.stroke(pts, 1.6 * u, "#c89a2a"); }
  if (glint > 0) { g.save(); g.globalAlpha = glint; for (const s of [-1, 1]) p.stroke([[fx + s * 13 * u - 5 * u, y - 4 * u], [fx + s * 13 * u + 1 * u, y - 7 * u]], 2.6 * u, "#ffffff"); g.restore(); } };
/** the index finger out of a dot hand, pointing along ang */
const fingerKh = (p, x, y, u, ang = -0.3) => { const g = p.g; g.save(); g.translate(x, y); g.rotate(ang); p.band([[0, 0], [17 * u, 0]], WHITE_KH, 5.4 * u, 2.2 * u, "round"); g.restore(); p.dot(x, y, 6 * u); };
/** a big handbag hanging from a hand; a fat biodata folder peeks out (folder 0..1) */
const handbagKh = (p, x, y, u, col = "#8a2f52", folder = 0) => { p.arc(x, y + 6 * u, 13 * u, 14 * u, 180, 360, 2.8 * u, "#5a1a30");
  if (folder > 0) { p.poly([[x - 16 * u, y + 2 * u], [x + 14 * u, y - 6 * u], [x + 18 * u, y + 20 * u], [x - 14 * u, y + 24 * u]], "#f2e6c8", 2 * u); p.poly([[x - 15 * u, y + 4 * u], [x + 13 * u, y - 3 * u], [x + 14 * u, y + 2 * u], [x - 14 * u, y + 9 * u]], "#e05a3a", 1.4 * u); }
  const b = [[x - 24 * u, y + 12 * u], [x + 24 * u, y + 12 * u], [x + 28 * u, y + 52 * u], [x - 28 * u, y + 52 * u]]; p.poly(b, col, 2.6 * u);
  p.clip(b, () => { p.band([[x - 30 * u, y + 24 * u], [x + 30 * u, y + 24 * u]], shade(col, 0.75), 4 * u, 0); hatchC(p, b, "rgba(30,0,20,0.18)", 7, 0.8, 1.2); });
  p.ell(x, y + 24 * u, 4 * u, 4 * u, "#e8b83a", 1.4 * u); };
/** the fat biodata folder: closed (k 0) or fanned open toward the viewer (k 1); x, y = centre between the hands */
const folderKh = (p, x, y, u, k = 0, flut = 0) => { const g = p.g;
  if (k < 0.5) { for (let i = 6; i >= 0; i--) p.poly([[x - 40 * u + i, y - 30 * u + i * 1.4 * u], [x + 40 * u + i, y - 30 * u + i * 1.4 * u], [x + 40 * u + i, y + 26 * u + i * 1.4 * u], [x - 40 * u + i, y + 26 * u + i * 1.4 * u]], i ? "#f6efdc" : "#e05a3a", 2 * u);
    p.poly([[x - 30 * u, y - 10 * u], [x + 30 * u, y - 10 * u], [x + 30 * u, y + 6 * u], [x - 30 * u, y + 6 * u]], "#fff6e0", 1.6 * u); txtKh(g, "बायोडाटा", x, y - 2 * u, 12 * u, "#a8202e");
    for (let i = 0; i < 4; i++) p.poly([[x + 40 * u, y - 24 * u + i * 12 * u], [x + 47 * u, y - 22 * u + i * 12 * u], [x + 47 * u, y - 15 * u + i * 12 * u], [x + 40 * u, y - 13 * u + i * 12 * u]], ["#3a8ac8", "#e8b83a", "#2f7a5a", "#c8283a"][i], 1.4 * u); return; }
  for (let i = 0; i < 7; i++) { const a = (-0.7 + i * 0.23) + 0.05 * Math.sin(flut * 6.28 + i), L = 70 * u; g.save(); g.translate(x, y + 30 * u); g.rotate(a);
    p.poly([[-20 * u, -L], [20 * u, -L], [20 * u, 0], [-20 * u, 0]], "#fbf6ea", 2 * u); p.poly([[-12 * u, -L + 8 * u], [6 * u, -L + 8 * u], [6 * u, -L + 30 * u], [-12 * u, -L + 30 * u]], ["#cfe0f0", "#f0d8c8", "#d8f0d0"][i % 3], 1.4 * u);
    p.ell(-3 * u, -L + 17 * u, 5 * u, 5 * u, WHITE_KH, 1.2 * u); for (let l = 0; l < 3; l++) p.stroke([[-12 * u, -L + (38 + l * 8) * u], [14 * u, -L + (38 + l * 8) * u]], 1.4 * u, "rgba(40,40,60,0.45)"); g.restore(); }
  p.poly([[x - 44 * u, y + 20 * u], [x + 44 * u, y + 20 * u], [x + 40 * u, y + 44 * u], [x - 40 * u, y + 44 * u]], "#e05a3a", 2.4 * u); txtKh(g, "बायोडाटा", x, y + 32 * u, 12 * u, "#fff2c8"); };
const selRotiKh = (p, x, y, u) => { p.ell(x, y, 16 * u, 13 * u, "#c8782a", 2.6 * u); p.ell(x, y, 6 * u, 5 * u, "#2a1a10", 0); p.ell(x, y, 6 * u, 5 * u, null, 2 * u); p.arc(x, y, 11 * u, 9 * u, 200, 300, 2 * u, "#f0b060"); };
const spoonKh = (p, x, y, u, ang = -0.6, food = true) => { const g = p.g; g.save(); g.translate(x, y); g.rotate(ang); p.band([[0, 0], [0, -26 * u]], "#c8ccd4", 3 * u, 1.4 * u, "round"); p.ell(0, -32 * u, 6 * u, 8 * u, "#dfe3ea", 1.8 * u);
  if (food) p.ell(0, -33 * u, 5 * u, 4 * u, "#f6f0dc", 1.2 * u); g.restore(); };
const plateHeldKh = (p, x, y, u) => { p.ell(x, y, 34 * u, 10 * u, "#fafafa", 2.4 * u); p.ell(x, y - 1 * u, 26 * u, 6.5 * u, "#e8e8ec", 0); for (const [dx, col] of [[-12, "#f2e6c8"], [2, "#e8a83a"], [14, "#8ab83a"]]) p.ell(x + dx * u, y - 3 * u, 8 * u, 4.5 * u, col, 1.2 * u); };
const ladleKh = (p, x, y, u, tip = 0) => { const g = p.g; g.save(); g.translate(x, y); g.rotate(0.5 + 0.7 * tip); p.band([[0, 0], [30 * u, 0]], "#c8ccd4", 3 * u, 1.4 * u, "round"); p.ell(36 * u, 4 * u, 10 * u, 7 * u, "#dfe3ea", 2 * u, 0, 360); g.restore(); };

// ---------- the narrator (~25): teal kurta with block print, pink dupatta, loose braid, small earrings ----------
const OUT_GIRL = { jacket: "#2a9a9a", pants: "#f2ecdf", boots: INK, skin: WHITE_KH, hat: "hair", hair: "#1a1412", hairCut: 0.36, ref: true, build: "refBs", vol: true };
const kurtaKh = (p, c, col, dup = "#f0a8b8", older = false) => { const { tcx, T, chin, HH, u, torsoBot, tp } = c;
  p.clip(tp, () => { for (let i = 0; i < 26; i++) { const x = tcx + (rndKh(i, 3) - 0.5) * 2.2 * T.a, y = chin + rndKh(i, 4) * (torsoBot - chin); p.ell(x, y, 3.4 * u, 3.4 * u, "rgba(255,240,200,0.55)", 0); p.ell(x, y, 1.4 * u, 1.4 * u, shade(col, 0.6), 0); }
    p.poly([[tcx - 0.36 * T.a, chin - 0.02 * HH], [tcx + 0.36 * T.a, chin - 0.02 * HH], [tcx, chin + 0.3 * HH]], shade(col, 0.72), 0);
    p.stroke([[tcx - 0.4 * T.a, chin], [tcx, chin + 0.33 * HH], [tcx + 0.4 * T.a, chin]], 2.4 * u, "#f2c84a");
    p.band([[tcx - 1.4 * T.a, torsoBot - 0.06 * HH], [tcx + 1.4 * T.a, torsoBot - 0.06 * HH]], "#f2c84a", 0.05 * HH, 0); hatchC(p, tp, "rgba(10,40,40,0.12)", 9, 0.75, 1.4); });
  if (older) { // the aunty's shawl over both shoulders (maroon, paisley border)
    const sh = [[tcx - 1.35 * T.a, chin + 0.18 * HH], [tcx - 0.6 * T.a, chin - 0.06 * HH], [tcx + 0.6 * T.a, chin - 0.06 * HH], [tcx + 1.35 * T.a, chin + 0.18 * HH], [tcx + 1.2 * T.a, torsoBot - 0.1 * HH], [tcx + 0.5 * T.a, chin + 0.5 * HH], [tcx, chin + 0.3 * HH], [tcx - 0.5 * T.a, chin + 0.5 * HH], [tcx - 1.2 * T.a, torsoBot - 0.1 * HH]];
    p.poly(sh, "#8a2040", 2.8 * u); p.clip(sh, () => { hatchC(p, sh, "rgba(255,200,120,0.18)", 7, 0.8, 1.4); for (let i = 0; i < 9; i++) p.ell(tcx + (i - 4) * 0.3 * T.a, chin + 0.12 * HH + 0.04 * HH * (i % 2), 4 * u, 6 * u, "#e8b83a", 1.2 * u); }); return; }
  const d = [[tcx - 1.25 * T.a, chin + 0.16 * HH], [tcx - 0.7 * T.a, chin - 0.04 * HH], [tcx - 0.45 * T.a, chin + 0.02 * HH], [tcx + 0.85 * T.a, torsoBot - 0.25 * HH], [tcx + 0.62 * T.a, torsoBot - 0.05 * HH], [tcx - 0.95 * T.a, chin + 0.42 * HH]];
  p.poly(d, dup, 2.4 * u); p.clip(d, () => { hatchC(p, d, "rgba(160,40,80,0.18)", 7, 0.75, 1.3); for (let i = 0; i < 7; i++) p.dot(tcx - 0.7 * T.a + i * 0.24 * T.a, chin + 0.1 * HH + i * 0.13 * HH, 2 * u, "#fff6e8"); }); };
const braidKh = (p, c, col = "#1a1412", side = 1) => { const { tcx, T, chin, HH, u } = c, x0 = tcx + side * 0.72 * T.a;
  for (let i = 0; i < 7; i++) { const y = chin - 0.06 * HH + i * 0.1 * HH, x = x0 + side * 0.04 * T.a * Math.sin(i); p.ell(x + (i % 2 ? 3 : -3) * u, y, 8.5 * u, 7 * u, col, 2.2 * u, 0, 360, i % 2 ? 25 : -25); }
  p.ell(x0, chin + 0.68 * HH, 4 * u, 3 * u, "#e0457a", 1.6 * u); for (const s of [-1, 0, 1]) p.stroke([[x0 + s * 2 * u, chin + 0.7 * HH], [x0 + s * 4 * u, chin + 0.8 * HH]], 2.2 * u, col); };
const earringsKh = (p, c, col = "#e8b83a") => { const { cx, hc, W, u } = c; for (const s of [-1, 1]) { p.ell(cx + s * 0.49 * W, hc + 9 * u, 3 * u, 3 * u, col, 1.2 * u); p.ell(cx + s * 0.49 * W, hc + 15 * u, 2.4 * u, 3.4 * u, col, 1.2 * u); } };
const gradCapKh = (p, c, tas = 0) => { const { cx, crown, HH, u, W } = c, y = crown + 0.06 * HH;
  p.poly([[cx - 0.32 * W, y + 0.02 * HH], [cx + 0.32 * W, y + 0.02 * HH], [cx + 0.3 * W, y + 0.17 * HH], [cx - 0.3 * W, y + 0.17 * HH]], "#1e1e2a", 2.6 * u);
  p.poly([[cx - 0.62 * W, y], [cx, y - 0.13 * HH], [cx + 0.62 * W, y], [cx, y + 0.1 * HH]], "#24242e", 3 * u); p.dot(cx, y - 0.01 * HH, 3.4 * u, "#e8b83a");
  p.stroke([[cx, y - 0.01 * HH], [cx + 0.42 * W, y + 0.03 * HH], [cx + 0.46 * W + 3 * u * Math.sin(tas * 6.28), y + 0.3 * HH]], 2.2 * u, "#e8b83a"); p.ell(cx + 0.46 * W + 3 * u * Math.sin(tas * 6.28), y + 0.33 * HH, 3.6 * u, 6 * u, "#e8b83a", 1.2 * u); };
const gownKh = (p, c) => { const { tcx, T, chin, HH, u, torsoBot, tp } = c; p.clip(tp, () => { p.poly([[tcx - 1.6 * T.a, chin - 0.2 * HH], [tcx + 1.6 * T.a, chin - 0.2 * HH], [tcx + 1.6 * T.a, torsoBot + 0.2 * HH], [tcx - 1.6 * T.a, torsoBot + 0.2 * HH]], "#24242e", 0); hatchC(p, tp, "rgba(255,255,255,0.08)", 8, 0.8, 1.2); });
  for (const s of [-1, 1]) p.band([[tcx + s * 0.3 * T.a, chin - 0.02 * HH], [tcx + s * 0.38 * T.a, torsoBot - 0.05 * HH]], "#e8b83a", 0.1 * HH, 2 * u); };
const lanyardKh = (p, c) => { const { tcx, T, chin, HH, u } = c; p.stroke([[tcx - 0.42 * T.a, chin - 0.02 * HH], [tcx - 0.05 * T.a, chin + 0.42 * HH], [tcx + 0.05 * T.a, chin + 0.42 * HH], [tcx + 0.42 * T.a, chin - 0.02 * HH]], 3 * u, "#2f5f9e"); };
const idCardKh = (p, x, y, u) => { p.poly([[x - 17 * u, y - 22 * u], [x + 17 * u, y - 22 * u], [x + 17 * u, y + 22 * u], [x - 17 * u, y + 22 * u]], "#ffffff", 2.4 * u); p.poly([[x - 17 * u, y - 22 * u], [x + 17 * u, y - 22 * u], [x + 17 * u, y - 12 * u], [x - 17 * u, y - 12 * u]], "#2f5f9e", 0);
  p.ell(x, y - 2 * u, 6 * u, 6 * u, WHITE_KH, 1.4 * u); p.arc(x, y - 6 * u, 6 * u, 4 * u, 180, 360, 3 * u, "#1a1412"); p.stroke([[x - 10 * u, y + 10 * u], [x + 10 * u, y + 10 * u]], 2 * u, "#3a3a44"); p.stroke([[x - 7 * u, y + 15 * u], [x + 7 * u, y + 15 * u]], 1.6 * u, "#8a8a96"); };
const diplomaKh = (p, x, y, u) => { const g = p.g; g.save(); g.translate(x, y); g.rotate(-0.5); p.poly([[-7 * u, -34 * u], [7 * u, -34 * u], [7 * u, 10 * u], [-7 * u, 10 * u]], "#f6efdc", 2.2 * u); p.band([[-8 * u, -10 * u], [8 * u, -10 * u]], "#c8283a", 4 * u, 0); g.restore(); };
/** st: { mode sit|stand, L, R, wv, expr, blink, look, facing, tilt, headTilt, back, squash, spoon, plate (held), roti, book, cap, gown, id, diploma,
 *  older (shawl + glasses), gl (glasses slide), glint, bag (folder in the handbag), finger (motif finger on the R hand), sweat } */
export const drawGirlKh = (p, st = {}) => { const o = { ...OUT_GIRL, jacket: st.gown ? "#24242e" : OUT_GIRL.jacket }, g = p.g;
  const sq = st.squash ?? 0; if (sq) { g.save(); g.translate(300, 975); g.scale(1 + 0.06 * sq, 1 - 0.06 * sq); g.translate(-300, -975); }
  const body = () => bodyFront(p, o, { mode: st.mode === "sit" ? "sit" : "stand", lift: 40, seed: 7101, expr: st.expr ?? "chillKh", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0,
    tilt: st.tilt ?? 0, headTilt: st.headTilt ?? 0, back: !!st.back, armFn: armMixBs(st.L ?? ["hang", "hang", 0], st.R ?? ["hang", "hang", 0], st.wv ?? 0),
    behind: (c) => {},
    front: (c) => { if (st.back) { braidKh(p, { ...c, T: { ...c.T, a: 0 } }, o.hair, 0); return; } if (st.gown) gownKh(p, c); else kurtaKh(p, c, o.jacket, "#f0a8b8", !!st.older); if (!st.older) braidKh(p, c, o.hair, -1); if (st.id) lanyardKh(p, c); },
    afterHead: (c) => { foreBs(p, c); const u = c.u, R = c.arms[1]?.pts[2], L = c.arms[0]?.pts[2];
      if (st.plate && L) plateHeldKh(p, L[0] + 8 * u, L[1] - 4 * u, u);
      if (st.spoon && R) spoonKh(p, R[0] - 2 * u, R[1], u, -0.5, st.spoon !== "empty");
      if (st.roti && R) selRotiKh(p, R[0] - 4 * u, R[1] - 12 * u, u);
      if (st.diploma && R) diplomaKh(p, R[0], R[1], u);
      if (st.id && R) idCardKh(p, R[0] - 4 * u, R[1] - 16 * u, u); else if (st.id) idCardKh(p, c.tcx - 0.02 * c.T.a, c.chin + 0.58 * c.HH, u);
      if (st.book && L && R) { const y = (L[1] + R[1]) / 2 - 8 * u; p.poly([[L[0] - 6 * u, y - 18 * u], [(L[0] + R[0]) / 2, y - 12 * u], [R[0] + 6 * u, y - 18 * u], [R[0] + 6 * u, y + 10 * u], [(L[0] + R[0]) / 2, y + 16 * u], [L[0] - 6 * u, y + 10 * u]], "#fbf6ea", 2.2 * u);
        p.stroke([[(L[0] + R[0]) / 2, y - 12 * u], [(L[0] + R[0]) / 2, y + 16 * u]], 1.6 * u, INK); for (let l = 0; l < 3; l++) for (const s of [-1, 1]) p.stroke([[(L[0] + R[0]) / 2 + s * 6 * u, y - 6 * u + l * 7 * u], [(L[0] + R[0]) / 2 + s * 24 * u, y - 8 * u + l * 7 * u]], 1.4 * u, "rgba(40,40,60,0.5)"); }
      if (st.bag && L) handbagKh(p, L[0], L[1], u, "#8a2f52", 1);
      if (st.finger && R) fingerKh(p, R[0], R[1], u, -0.45);
      handsBs(p, c); },
    headExtra: (c) => { if (st.back) { hairBack(p, c, o.hair, false); return; } earringsKh(p, c); if (st.older) { const { cx, crown, HH, W, u } = c; p.stroke([[cx - 0.2 * W, crown + 0.06 * HH], [cx - 0.05 * W, crown + 0.02 * HH]], 3 * u, "#c8c4bc"); glassesKh(p, c, st.gl ?? 0.2, st.facing ?? 0, true, st.glint ?? 0); }
      if (st.cap) gradCapKh(p, c, st.tas ?? 0); if (st.sweat) sweat(p, c, st.sweat); } });
  if (st.mode === "sit") seatedP(p, o, seatLegBs(o), 0.15, body); else body();
  if (sq) g.restore(); };

// ---------- the aunty: round, magenta sari with a gold border, orange shawl, bun, reading glasses on a chain, big handbag ----------
const OUT_AUNTY = { jacket: "#d8306a", dress: "#d8306a", pants: "#2a2030", boots: INK, skin: WHITE_KH, hat: "hair", hair: "#2a1e1a", hairCut: 0.38, ref: true, build: "refBsStout", vol: true };
const sariKh = (p, c, older = false) => { const { tcx, T, chin, HH, u, torsoBot, tp } = c;
  // pallu: from the left hip over the right shoulder, gold border, paisley dots
  const pl = [[tcx - 1.15 * T.a, torsoBot + 0.25 * HH], [tcx - 0.7 * T.a, torsoBot + 0.3 * HH], [tcx + 0.95 * T.a, chin + 0.02 * HH], [tcx + 0.55 * T.a, chin - 0.06 * HH]];
  p.poly(pl, "#e8467e", 2.6 * u); p.clip(pl, () => { for (let i = 0; i < 12; i++) p.ell(tcx - 0.8 * T.a + i * 0.16 * T.a, torsoBot + 0.2 * HH - i * 0.11 * HH, 3.4 * u, 5 * u, "#f2c84a", 1 * u, 0, 360, 40); hatchC(p, pl, "rgba(90,0,40,0.16)", 7, 0.7, 1.3); });
  p.stroke([[tcx - 0.7 * T.a, torsoBot + 0.3 * HH], [tcx + 0.95 * T.a, chin + 0.02 * HH]], 5 * u, "#e8b83a"); p.stroke([[tcx - 0.7 * T.a, torsoBot + 0.3 * HH], [tcx + 0.95 * T.a, chin + 0.02 * HH]], 1.6 * u, "#a8202e");
  // the shawl round the shoulders (orange with a woven border)
  const sh = [[tcx - 1.42 * T.a, chin + 0.22 * HH], [tcx - 0.7 * T.a, chin - 0.07 * HH], [tcx - 0.3 * T.a, chin + 0.1 * HH], [tcx - 0.95 * T.a, chin + 0.62 * HH], [tcx - 1.32 * T.a, chin + 0.7 * HH]];
  p.poly(sh, "#f08a2a", 2.6 * u); p.clip(sh, () => { hatchC(p, sh, "rgba(120,40,0,0.22)", 6, 0.8, 1.3); for (let i = 0; i < 6; i++) p.dot(tcx - 1.25 * T.a + i * 0.05 * T.a, chin + 0.25 * HH + i * 0.08 * HH, 2.2 * u, "#fff2c8"); });
  for (let i = 0; i < 6; i++) p.stroke([[tcx - 1.3 * T.a + i * 0.08 * T.a, chin + 0.7 * HH], [tcx - 1.32 * T.a + i * 0.08 * T.a, chin + 0.78 * HH]], 1.6 * u, "#f08a2a");
  // a gold necklace
  p.arc(tcx, chin + 0.02 * HH, 0.32 * T.a, 0.16 * HH, 10, 170, 2.4 * u, "#e8b83a"); p.dot(tcx, chin + 0.18 * HH, 3.4 * u, "#e8b83a"); };
/** st: { mode, L, R, wv, expr, blink, look, facing, tilt, headTilt, gl (glasses slide 0..1), glint, finger, ladle (tip 0..1), folder: 0 closed | 1 fanned, flut, bag, grey } */
export const drawAuntyKh = (p, st = {}) => { const o = { ...OUT_AUNTY, hair: st.grey ? "#c8c4bc" : OUT_AUNTY.hair }, g = p.g;
  const body = () => bodyFront(p, o, { mode: st.mode === "sit" ? "sit" : "stand", lift: 40, seed: 7201, expr: st.expr ?? "nosyKh", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0,
    tilt: st.tilt ?? 0, headTilt: st.headTilt ?? 0, back: !!st.back, armFn: armMixBs(st.L ?? ["hang", "hang", 0], st.R ?? ["hang", "hang", 0], st.wv ?? 0),
    behind: (c) => { if (!st.back) p.ell(c.tcx + 0.4 * c.W, c.crown + 0.42 * c.HH, 20 * c.u, 18 * c.u, o.hair, 3 * c.u); },
    front: (c) => { if (!st.back) sariKh(p, c); },
    afterHead: (c) => { foreBs(p, c); const u = c.u, R = c.arms[1]?.pts[2], L = c.arms[0]?.pts[2];
      if (st.bag !== false && L && (st.L?.[0] === "hang" && (st.L?.[2] ?? 0) < 0.5)) handbagKh(p, L[0], L[1], u, "#8a2f52", 0);
      if (st.ladle != null && R) ladleKh(p, R[0], R[1], u, st.ladle);
      if (st.folder != null && L && R) folderKh(p, (L[0] + R[0]) / 2, (L[1] + R[1]) / 2 - 10 * u, u, st.folder, st.flut ?? 0);
      if (st.finger && R) fingerKh(p, R[0], R[1], u, st.R?.[1] === "wagKh" ? -1.45 : -0.35);
      handsBs(p, c); },
    headExtra: (c) => { if (st.back) { hairBack(p, c, o.hair, true); return; } const { cx, crown, HH, W, u } = c;
      p.stroke([[cx - 0.05 * W, crown + 0.02 * HH], [cx - 0.02 * W, crown + 0.2 * HH]], 1.6 * u, "rgba(255,255,255,0.4)");
      earringsKh(p, c, "#e8b83a"); glassesKh(p, c, st.gl ?? 0.25, st.facing ?? 0, true, st.glint ?? 0); if (st.sweat) sweat(p, c, st.sweat); } });
  if (st.mode === "sit") seatedP(p, o, seatLegBs(o), 0.2, body); else body(); };

// ---------- बहिनी (~22): sunny yellow kurta, ponytail, phone, spoon ----------
const OUT_COUS = { jacket: "#f2b81a", pants: "#f2ecdf", boots: INK, skin: WHITE_KH, hat: "hair", hair: "#241812", hairCut: 0.34, ref: true, build: "refBs", vol: true };
export const drawCousinKh = (p, st = {}) => { const o = OUT_COUS;
  const body = () => bodyFront(p, o, { mode: st.mode === "sit" ? "sit" : "stand", lift: 40, seed: 7301, expr: st.expr ?? "munchKh", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0,
    tilt: st.tilt ?? 0, headTilt: st.headTilt ?? 0, armFn: armMixBs(st.L ?? ["phoneLKh", "phoneLKh", 1], st.R ?? ["spoonKh", "spoonKh", 1], 0),
    behind: (c) => { const { tcx, crown, W, HH, u } = c; const x = tcx - 0.46 * W, y = crown + 0.35 * HH; p.poly([[x + 10 * u, y - 14 * u], [x - 14 * u, y + 10 * u], [x - 22 * u, y + 0.7 * HH], [x - 4 * u, y + 0.55 * HH], [x + 12 * u, y + 6 * u]], o.hair, 2.8 * u); },
    front: (c) => kurtaKh(p, c, o.jacket, "#3ab0a0"),
    afterHead: (c) => { foreBs(p, c); const u = c.u, R = c.arms[1]?.pts[2], L = c.arms[0]?.pts[2];
      if (L) { const gg = p.g; gg.save(); gg.translate(L[0] + 2 * u, L[1] - 10 * u); p.poly([[-10 * u, -17 * u], [10 * u, -17 * u], [10 * u, 17 * u], [-10 * u, 17 * u]], "#22222c", 2.2 * u); p.poly([[-7 * u, -13 * u], [7 * u, -13 * u], [7 * u, 12 * u], [-7 * u, 12 * u]], "#8fd0f0", 0); gg.restore(); }
      if (R) spoonKh(p, R[0] - 2 * u, R[1], u, -0.5, true); handsBs(p, c); },
    headExtra: (c) => { const { cx, crown, HH, W, u } = c; p.ell(cx - 0.36 * W, crown + 0.16 * HH, 6 * u, 5 * u, "#e0457a", 1.6 * u); earringsKh(p, c, "#f2f2f2"); } });
  if (st.mode === "sit") seatedP(p, o, seatLegBs(o), 0.15, body); else body(); };

// ---------- wedding guests: men in daura + coat + topi, women in saris; each with a running gag ----------
const GUEST = [
  { man: true, jacket: "#2a3048", topi: "#7a2f52" }, { man: false, jacket: "#2f8a5a", pallu: "#f2c84a" }, { man: true, jacket: "#5a3a2a", topi: "#2f3f6a", moustache: true },
  { man: false, jacket: "#7a3ab8", pallu: "#f0a8d8" }, { man: false, jacket: "#e07b2a", pallu: "#c8283a" }, { man: true, jacket: "#3a5a6a", topi: "#5a2a2a", grey: true },
  { man: false, jacket: "#c8283a", pallu: "#f2c84a", grey: true }, { man: true, jacket: "#6a2a3a", topi: "#2f3f6a" }, { man: false, jacket: "#2a6ab8", pallu: "#f6efe0" },
  { man: true, jacket: "#3a3a44", topi: "#7a2f52", kid: true }, { man: false, jacket: "#e8467e", pallu: "#f2c84a" }, { man: true, jacket: "#4a5a2a", topi: "#5a2a2a", moustache: true } ];
const GAGS_KH = ["eat", "chat", "laugh", "selfie", "eat", "nod", "fan", "chat", "eat", "wave", "laugh", "nod"];
/** v: guest index; st: { mode, gag, t (0..1 phase), talk, blink, look, back } ; special v: "bride" | "groom" */
export const drawGuestKh = (p, v, st = {}) => { const G = typeof v === "string" ? (v === "bride" ? { man: false, jacket: "#c8102e", pallu: "#e8b83a", bride: true } : { man: true, jacket: "#f2ecdf", topi: "#c8283a", groom: true }) : GUEST[v % GUEST.length];
  const gag = st.gag ?? (typeof v === "string" ? "nod" : GAGS_KH[v % GAGS_KH.length]), t = st.t ?? 0, w = Math.sin(t * 6.28);
  const o = { jacket: G.jacket, pants: "#2a2030", boots: INK, skin: WHITE_KH, hat: "hair", hair: G.grey ? "#c8c4bc" : "#1e1612", hairCut: G.man ? 0.28 : 0.36, ref: true, build: G.kid ? "kidBs" : G.man && !G.groom ? "refBsStout" : "refBs", vol: true, moustache: G.moustache ? "#2a1d18" : undefined };
  const eatK = gag === "eat" ? Math.max(0, Math.sin(t * 6.28)) : 0;
  const arms = gag === "eat" ? [["hang", "hang", 0], ["spoonDownKh", "spoonKh", Math.round(eatK * 10) / 10]] : gag === "chat" ? [["hang", "hang", 0], ["chatKh", "chatKh", 1]] : gag === "selfie" ? [["hang", "hang", 0], ["selfieKh", "selfieKh", 1]]
    : gag === "fan" ? [["fanFm", "fanFm", 1], ["hang", "hang", 0]] : gag === "wave" ? [["hang", "hang", 0], ["waveBs", "waveBs", 1]] : G.bride ? [["lapBs", "lapBs", 1], ["lapBs", "lapBs", 1]] : [["hang", "hang", 0], ["hang", "hang", 0]];
  const expr = st.expr ?? (gag === "laugh" ? "laughKh" : gag === "chat" ? (st.talk ? "talkOKh" : "talkKh") : gag === "eat" ? (eatK > 0.6 ? "munchKh" : "chillKh") : gag === "selfie" ? "proudKh" : G.bride ? "chillKh" : "chillKh");
  const draw = () => bodyFront(p, o, { mode: st.mode === "sit" ? "sit" : "stand", lift: 40, seed: 7400 + (typeof v === "string" ? 50 : v), expr, blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0,
    headTilt: gag === "nod" ? 4 * w : gag === "laugh" ? 3 * w : 0, back: !!st.back, armFn: armMixBs(arms[0], arms[1], w),
    front: (c) => { const { tcx, T, chin, HH, u, torsoBot, tp } = c; if (st.back) return;
      if (G.man) { p.clip(tp, () => { p.poly([[tcx - 0.3 * T.a, chin - 0.1 * HH], [tcx + 0.3 * T.a, chin - 0.1 * HH], [tcx + 0.12 * T.a, torsoBot], [tcx - 0.12 * T.a, torsoBot]], G.groom ? "#f6efe0" : "#f2ecdf", 1.6 * u); hatchC(p, tp, "rgba(10,10,20,0.12)", 8, 0.8, 1.3); });
        if (G.groom) for (let i = 0; i < 16; i++) { const a = Math.PI * (0.1 + 0.8 * i / 15); p.ell(tcx + 0.7 * T.a * Math.cos(a) * -1, chin + 0.05 * HH + 0.55 * HH * Math.sin(a), 5 * u, 5 * u, MARI_KH[i % 4], 1.2 * u); } }
      else { const pl = [[tcx - 1.15 * T.a, torsoBot], [tcx - 0.7 * T.a, torsoBot + 0.05 * HH], [tcx + 0.95 * T.a, chin + 0.02 * HH], [tcx + 0.55 * T.a, chin - 0.06 * HH]];
        p.poly(pl, G.pallu, 2.4 * u); p.stroke([[tcx - 0.7 * T.a, torsoBot + 0.05 * HH], [tcx + 0.95 * T.a, chin + 0.02 * HH]], 3.4 * u, "#e8b83a"); p.arc(tcx, chin + 0.02 * HH, 0.3 * T.a, 0.14 * HH, 10, 170, 2 * u, "#e8b83a"); } },
    afterHead: (c) => { foreBs(p, c); const u = c.u, R = c.arms[1]?.pts[2];
      if (gag === "eat" && R) { if (eatK > 0.3) selRotiKh(p, R[0] - 2 * u, R[1] - 8 * u, u * 0.8); else spoonKh(p, R[0], R[1], u, -0.6, true); }
      if (gag === "selfie" && R) { const gg = p.g; gg.save(); gg.translate(R[0], R[1] - 14 * u); p.poly([[-10 * u, -16 * u], [10 * u, -16 * u], [10 * u, 16 * u], [-10 * u, 16 * u]], "#22222c", 2.2 * u); gg.restore(); }
      if (gag === "fan") { const L = c.arms[0]?.pts[2]; if (L) { const gg = p.g; gg.save(); gg.translate(L[0], L[1]); gg.rotate(-0.5 + 0.3 * w); p.poly([[0, 0], [-22 * u, -26 * u], [-6 * u, -34 * u], [10 * u, -30 * u]], "#f2c84a", 2 * u); gg.restore(); } }
      handsBs(p, c); },
    headExtra: (c) => { const { cx, crown, HH, W, u } = c; if (st.back) { hairBack(p, c, o.hair, !G.man); return; }
      if (G.man) topiBs(p, c, G.topi); else { p.ell(cx + 0.42 * W, crown + 0.12 * HH, 18 * u, 16 * u, o.hair, 3 * u); earringsKh(p, c); }
      if (G.bride) { const vl = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * (1.05 + 0.9 * i / 16); vl.push([cx + 0.56 * W * Math.cos(a), crown + 0.3 * HH + 0.36 * HH * Math.sin(a)]); }
        for (let i = 16; i >= 0; i--) { const a = Math.PI * (1.05 + 0.9 * i / 16); vl.push([cx + 0.5 * W * Math.cos(a), crown + 0.33 * HH + 0.28 * HH * Math.sin(a)]); }
        p.poly(vl, "#c8102e", 2.4 * u); for (let i = 0; i < 9; i++) p.dot(cx + (i - 4) * 0.1 * W, crown + 0.04 * HH + 0.012 * HH * (i - 4) ** 2, 2.6 * u, "#e8b83a"); } } });
  if (st.mode === "sit") seatedP(p, o, seatLegBs(o), 0.2, draw); else draw(); };
const MARI_KH = ["#f28a12", "#f6b21a", "#e8661a", "#f6c42a"];

// ---------- props and effects ----------
/** the golden question mark served on the plate (300 x 380) */
export const drawQKh = (p, wob = 0) => { const g = p.g; g.save(); g.translate(150, 360); g.rotate(0.08 * wob); g.translate(-150, -360);
  txtKh(g, "?", 150, 190, 330, "#f2c23a", INK, 22); g.save(); g.globalAlpha = 0.6; txtKh(g, "?", 138, 178, 330, "rgba(255,250,210,0.0)", "#fff6c8", 5); g.restore(); g.restore(); };
/** a 4-point "ting" sparkle (300 x 300), t 0..1 */
export const drawTingKh = (p, t = 0) => { const g = p.g, u = Math.min(1, t), k = u < 0.2 ? Math.sin(Math.PI / 2 * u / 0.2) : Math.pow(1 - (u - 0.2) / 0.8, 1.6), r = 40 + 100 * k; g.save(); g.globalAlpha = Math.min(1, 1.6 * k);
  const pts = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + t * 0.6, rr = i % 2 ? r * 0.22 : r; pts.push([150 + rr * Math.cos(a), 150 + rr * Math.sin(a)]); } p.poly(pts, "#fffbe0", 0);
  const gr = g.createRadialGradient(150, 150, 0, 150, 150, 120); gr.addColorStop(0, "rgba(255,240,170,0.9)"); gr.addColorStop(1, "rgba(255,240,170,0)"); g.fillStyle = gr; g.fillRect(30, 30, 240, 240); g.restore(); };
/** the wall calendar (300 x 380): मंसिर, the २५ ringed in red as ring 0..1 */
export const drawCalKh = (p, ring = 0) => { const g = p.g; p.poly([[10, 20], [290, 20], [290, 370], [10, 370]], "#fbf6ea", 6); p.poly([[10, 20], [290, 20], [290, 90], [10, 90]], "#c8283a", 6);
  txtKh(g, "मंसिर", 150, 58, 44, "#fff2c8"); for (const x of [70, 230]) { p.ell(x, 20, 10, 10, "#8a8a96", 3); }
  for (let i = 0; i < 30; i++) { const r = Math.floor(i / 6), c = i % 6, x = 38 + c * 45, y = 120 + r * 52; txtKh(g, npFm(i + 1), x, y, i === 24 ? 36 : 26, i === 24 ? "#c8283a" : "#3a3a44"); }
  if (ring > 0) { const x = 38 + 45 * 0, y = 120 + 4 * 52; g.save(); g.strokeStyle = "#e0102a"; g.lineWidth = 8; g.lineCap = "round"; g.beginPath(); g.ellipse(x, y, 30, 24, -0.2, -1.2, -1.2 + 6.6 * Math.min(1, ring)); g.stroke(); g.restore(); } };
/** a laptop on the desk (400 x 300) */
export const drawLaptopKh = (p) => { p.poly([[60, 30], [340, 30], [340, 210], [60, 210]], "#2a2c34", 7); p.poly([[76, 44], [324, 44], [324, 196], [76, 196]], "#cfe8f6", 0);
  for (let i = 0; i < 5; i++) p.poly([[100 + i * 44, 180], [126 + i * 44, 180], [126 + i * 44, 170 - 22 * (i + 1) * 0.9], [100 + i * 44, 170 - 22 * (i + 1) * 0.9]], ["#3a8ac8", "#2f7a5a", "#e8b83a", "#e07b2a", "#c8283a"][i], 2);
  p.poly([[30, 210], [370, 210], [390, 250], [10, 250]], "#8a8e98", 6); };
/** ECU of the aunty's glasses (1000 x 1780): her right eye behind the lens; k 0..1 morphs the lens into a CCTV camera (REC dot) */
export const drawEcuKh = (p, k = 0, t = 0) => { const g = p.g, cx = 520, cy = 860, R = 270;
  g.fillStyle = "#3a1a24"; g.fillRect(0, 0, 1000, 1780);
  // the face (white head) fills the frame, shaded on the far side
  p.ell(560, 900, 1150, 1300, WHITE_KH, 24); const gr = g.createLinearGradient(0, 0, 1000, 0); gr.addColorStop(0, "rgba(30,20,50,0.18)"); gr.addColorStop(1, "rgba(30,20,50,0)"); g.fillStyle = gr; g.fillRect(0, 0, 1000, 1780);
  // brow (raised, sly), the other lens at the edge, the bridge, the chain
  taper(p, [cx - 230, cy - R - 120], [cx + 220, cy - R - 230], 46, 22);
  p.stroke([[cx + R, cy - 20], [cx + R + 120, cy - 40], [1010, cy - 60]], 22, INK); p.ell(cx - R - 200, cy + 10, 180, 160, null, 22);
  p.stroke([[cx - R, cy - 10], [cx - R - 30, cy + 10]], 22, INK); for (let i = 0; i < 12; i++) p.ell(1000 - i * 30, cy + 300 + i * 70 - i * i * 2, 14, 10, "#c89a2a", 5);
  // the eye inside the lens: fades as the CCTV lens grows
  g.save(); g.globalAlpha = 1 - Math.min(1, k * 1.4); p.ell(cx - 20, cy + 10, 80, 80, INK, 0); p.ell(cx - 45, cy - 18, 24, 24, "#ffffff", 0); g.restore();
  if (k > 0) { g.save(); g.globalAlpha = Math.min(1, k * 1.3); const s = 0.6 + 0.4 * k; p.ell(cx, cy, R * 0.92 * s, R * 0.92 * s, "#1a1c24", 10);
    for (let i = 1; i < 5; i++) p.ell(cx, cy, R * (0.92 - i * 0.17) * s, R * (0.92 - i * 0.17) * s, i % 2 ? "#2a2e3a" : "#14161e", 6);
    const lg = g.createRadialGradient(cx - 50, cy - 60, 5, cx, cy, R * 0.6); lg.addColorStop(0, "rgba(255,80,80,0.55)"); lg.addColorStop(1, "rgba(120,0,0,0)"); g.fillStyle = lg; g.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    p.ell(cx - 70, cy - 80, 34, 22, "rgba(255,255,255,0.7)", 0, 0, 360, -30);
    // REC badge at the top of the lens
    const on = Math.floor(t * 4) % 2 === 0; p.poly([[cx - 120, cy - R - 110], [cx + 120, cy - R - 110], [cx + 120, cy - R - 30], [cx - 120, cy - R - 30]], "rgba(20,10,10,0.8)", 6);
    if (on) p.ell(cx - 75, cy - R - 70, 22, 22, "#ff2a2a", 0); txtKh(g, "REC", cx + 25, cy - R - 68, 56, "#ffffff"); g.restore(); }
  p.ell(cx, cy, R, R * 0.9, null, 26); g.save(); g.globalAlpha = 0.25 * (1 - k); p.ell(cx, cy, R, R * 0.9, "#dff0ff", 0); g.restore();
  p.stroke([[cx - R * 0.6, cy - R * 0.5], [cx - R * 0.3, cy - R * 0.7]], 14, "rgba(255,255,255,0.7)"); };
/** CCTV viewfinder overlay (540 x 960): corner brackets, REC, a scan line; lock 0..1 */
export const drawVfKh = (p, t = 0, lock = 0) => { const g = p.g; g.save(); g.strokeStyle = "#ffffff"; g.lineWidth = 5; g.lineCap = "square";
  for (const [x, y, sx, sy] of [[34, 150, 1, 1], [506, 150, -1, 1], [34, 840, 1, -1], [506, 840, -1, -1]]) { g.beginPath(); g.moveTo(x, y + sy * 50); g.lineTo(x, y); g.lineTo(x + sx * 50, y); g.stroke(); }
  if (Math.floor(t * 8) % 2 === 0) { g.fillStyle = "#ff2a2a"; g.beginPath(); g.arc(60, 190, 10, 0, 6.3); g.fill(); } txtKh(g, "REC", 104, 191, 26, "#ffffff", "rgba(0,0,0,0.5)", 4);
  txtKh(g, "CAM-२५", 470, 191, 22, "#ffffff", "rgba(0,0,0,0.5)", 4, "right");
  g.globalAlpha = 0.12; g.fillStyle = "#ffffff"; for (let y = 0; y < 960; y += 6) g.fillRect(0, y, 540, 2); g.globalAlpha = 0.3; g.fillStyle = "#ff4040"; g.fillRect(0, ((t * 1.7) % 1) * 960, 540, 6); g.restore(); };
/** the target reticle (300 x 300): spins + shrinks to lock (lock 0..1) */
export const drawReticleKh = (p, lock = 0, t = 0) => { const g = p.g, r = 120 - 55 * lock, col = lock > 0.95 ? "#ff2a2a" : "#ff8a8a"; g.save(); g.translate(150, 150); g.rotate((1 - lock) * 2.2 + t * 0.3);
  g.strokeStyle = col; g.lineWidth = 11; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(0, 0, r, i * Math.PI / 2 + 0.25, (i + 1) * Math.PI / 2 - 0.25); g.stroke(); }
  for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(r - 18, 0); g.lineTo(r + 22, 0); g.stroke(); } g.restore();
  if (lock > 0.95) { txtKh(g, "२५+", 150, 150 - r - 26, 30, "#ff2a2a", "#ffffff", 6); } };
/** the red scan beam (400 x 900): a soft wedge from the top */
export const drawBeamKh = (p) => { const g = p.g, gr = g.createLinearGradient(0, 0, 0, 900); gr.addColorStop(0, "rgba(255,90,90,0.75)"); gr.addColorStop(1, "rgba(255,60,60,0.25)"); g.fillStyle = gr;
  g.beginPath(); g.moveTo(185, 0); g.lineTo(215, 0); g.lineTo(390, 900); g.lineTo(10, 900); g.closePath(); g.fill();
  g.strokeStyle = "rgba(255,230,230,0.9)"; g.lineWidth = 5; for (const x of [10, 390]) { g.beginPath(); g.moveTo(200, 0); g.lineTo(x, 900); g.stroke(); } };
/** the biodata page insert (1000 x 1500). st: { thumb 0..1 (on the photo top), sky 0..1, card 0..1, shine 0..1 } */
export const drawBioPageKh = (p, st = {}) => { const g = p.g, thumb = st.thumb ?? 1, sky = st.sky ?? 0, card = st.card ?? 0, sh = st.shine ?? 0;
  g.fillStyle = "#e8dcc0"; g.fillRect(0, 0, 1000, 1500); p.poly([[40, 30], [960, 30], [960, 1470], [40, 1470]], "#fbf7ec", 10);
  for (let i = 0; i < 40; i++) p.stroke([[60, 60 + i * 36], [940, 60 + i * 36]], 1, "rgba(120,140,180,0.12)");
  txtKh(g, "बायोडाटा", 500, 130, 96, "#a8202e"); p.stroke([[300, 190], [700, 190]], 5, "#e8b83a");
  // the photo frame with the boy: proud stiff pose, suit + tie, comb-over, a very high shiny forehead
  const px = 500, py = 640, pw = 300, ph = 380; p.poly([[px - pw, py - ph], [px + pw, py - ph], [px + pw, py + ph], [px - pw, py + ph]], "#cfe0ee", 10);
  p.clip([[px - pw, py - ph], [px + pw, py - ph], [px + pw, py + ph], [px - pw, py + ph]], () => { const bg = g.createLinearGradient(0, py - ph, 0, py + ph); bg.addColorStop(0, "#9ac0e0"); bg.addColorStop(1, "#e0ecf4"); g.fillStyle = bg; g.fillRect(px - pw, py - ph, 2 * pw, 2 * ph);
    p.poly([[px - 260, py + ph], [px - 220, py + 170], [px - 80, py + 120], [px + 80, py + 120], [px + 220, py + 170], [px + 260, py + ph]], "#2a3048", 10);
    p.poly([[px - 70, py + 122], [px, py + 260], [px + 70, py + 122]], "#f6f6f6", 6); p.poly([[px - 18, py + 140], [px + 18, py + 140], [px + 26, py + 300], [px, py + 330], [px - 26, py + 300]], "#c8283a", 6);
    // the head: tall dome, the forehead shines
    p.ell(px, py - 40, 190, 230, WHITE_KH, 12);
    const fg = g.createRadialGradient(px - 40, py - 190, 10, px - 20, py - 160, 160); fg.addColorStop(0, `rgba(255,255,255,${0.6 + 0.4 * sh})`); fg.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = fg; g.fillRect(px - 190, py - 280, 380, 260);
    p.ell(px - 60, py - 190, 46, 22, "#ffffff", 0, 0, 360, -20);
    // three proud comb-over strands from the side
    for (let i = 0; i < 3; i++) p.stroke([[px + 175, py - 70 + i * 14], [px + 60, py - 150 - i * 12], [px - 120, py - 120 - i * 20]], 7, "#1a1412");
    p.ell(px - 185, py - 20, 16, 50, "#1a1412", 6); p.ell(px + 185, py - 20, 16, 50, "#1a1412", 6);
    // proud face: dot eyes, raised brows, a stiff wide smile, a moustache
    for (const s of [-1, 1]) { p.ell(px + s * 60, py - 10, 16, 18, INK, 0); p.ell(px + s * 60 - 5, py - 16, 5, 5, "#ffffff", 0); taper(p, [px + s * 30, py - 58], [px + s * 95, py - 66], 12, 6); }
    p.arc(px, py + 70, 70, 30, 10, 170, 9); p.poly([[px - 60, py + 42], [px, py + 30], [px + 60, py + 42], [px, py + 52]], "#1a1412", 0);
    if (sh > 0) { g.save(); g.globalAlpha = sh; const s2 = 80 + 60 * sh; p.poly([[px - 40, py - 260 - s2], [px - 30, py - 260 - 12], [px - 40 + s2, py - 250], [px - 30, py - 240], [px - 40, py - 260 + s2 * 0.6], [px - 50, py - 240], [px - 40 - s2, py - 250], [px - 50, py - 262]], "#fffbe0", 0); g.restore(); } });
  p.poly([[px - pw, py - ph], [px + pw, py - ph], [px + pw, py + ph], [px - pw, py + ph]], null, 12);
  // fields
  const F = [["नाम", "…"], ["ठेगाना", "अमेरिका"], ["काम", "इन्जिनियर"]]; F.forEach(([a, b], i) => { const y = 1110 + i * 92; txtKh(g, a + ":", 110, y, 46, "#3a3a44", null, 0, "left"); txtKh(g, b, 380, y, 46, "#24408e", null, 0, "left"); p.stroke([[370, y + 30], [900, y + 30]], 3, "rgba(60,60,80,0.35)"); });
  // the skyline sticker (generic towers, no landmark) and the green card, popping in
  if (sky > 0.02) { g.save(); g.translate(830, 400); g.scale(sky, sky); g.rotate(0.12); p.poly([[-130, -110], [130, -110], [130, 110], [-130, 110]], "#ffffff", 8);
    const bg = g.createLinearGradient(0, -100, 0, 100); bg.addColorStop(0, "#f6a85a"); bg.addColorStop(1, "#7a6ab8"); g.fillStyle = bg; g.fillRect(-118, -98, 236, 196);
    for (const [x, w, h] of [[-110, 40, 90], [-66, 34, 150], [-28, 44, 120], [20, 30, 170], [54, 40, 110], [96, 24, 80]]) { p.poly([[x, 98], [x + w, 98], [x + w, 98 - h], [x, 98 - h]], "#2a2a48", 0); for (let k = 0; k < Math.floor(h / 22); k++) p.dot(x + w / 2, 90 - k * 20, 3, "#ffd890"); }
    g.restore(); }
  if (card > 0.02) { g.save(); g.translate(180, 860); g.scale(card, card); g.rotate(-0.14); p.poly([[-140, -90], [140, -90], [140, 90], [-140, 90]], "#4ab86a", 8); p.poly([[-140, -90], [140, -90], [140, -40], [-140, -40]], "#2f8a4a", 0);
    txtKh(g, "ग्रिनकार्ड", 0, -64, 40, "#ffffff"); p.ell(-80, 20, 36, 40, "#e0f4e4", 4); for (let k = 0; k < 3; k++) p.stroke([[-20, 0 + k * 26], [110, 0 + k * 26]], 6, "rgba(255,255,255,0.75)"); g.restore(); }
  // the aunty's thumb over the top of the photo (covering the forehead), slides up and away
  if (thumb > 0.02) { const ty = py - ph + 120 - 460 * (1 - thumb), tx = px - 10 + 220 * (1 - thumb); g.save(); g.translate(tx, ty); g.rotate(-0.42); g.scale(0.78, 0.9); g.translate(-tx, -ty);
    p.poly([[tx - 130, ty - 600], [tx + 130, ty - 600], [tx + 140, ty + 30], [tx + 90, ty + 130], [tx - 90, ty + 130], [tx - 140, ty + 30]], WHITE_KH, 14);
    p.poly([[tx - 70, ty - 10], [tx + 70, ty - 10], [tx + 75, ty + 90], [tx, ty + 112], [tx - 75, ty + 90]], "#f6e8ec", 8); p.stroke([[tx - 90, ty - 160], [tx - 40, ty - 175]], 8, "rgba(40,30,40,0.5)"); p.stroke([[tx + 40, ty - 170], [tx + 90, ty - 160]], 8, "rgba(40,30,40,0.5)");
    p.band([[tx - 200, ty - 600], [tx + 200, ty - 600]], "#d8306a", 120, 0); g.restore(); } };
/** the insert card (1000 x 1780): the page held in front of the aunty's sari (fills the frame round the paper) */
export const drawBioCardKh = (p, st = {}) => { const g = p.g; g.fillStyle = "#b8285a"; g.fillRect(0, 0, 1000, 1780); for (let i = 0; i < 90; i++) p.ell(rndKh(i, 11) * 1000, rndKh(i, 12) * 1780, 9, 13, "#f2c84a", 0, 0, 360, 40);
  g.fillStyle = "rgba(40,0,20,0.25)"; g.fillRect(0, 0, 1000, 1780); g.save(); g.translate(40, 140); g.scale(0.92, 0.92); drawBioPageKh(p, st); g.restore(); };
/** the white time-skip flash leaves marigold petals drifting (fx 400 x 400) */
export const drawPetalsKh = (p, t = 0) => { for (let i = 0; i < 14; i++) { const u2 = (t + rndKh(i, 7)) % 1, x = 30 + 340 * rndKh(i, 8) + 20 * Math.sin(u2 * 6 + i), y = 20 + 360 * u2; p.ell(x, y, 10, 6, MARI_KH[i % 4], 1.6, 0, 360, (u2 * 300 + i * 40) % 360); } };

// ================= "शेर्पा अक्सिजन" (sherpa-churot) cast, Nepali comedy; appended after kahile.js (same module scope:
// bodyFront, seatedP, armMixBs, foreBs, handsBs, hatchC, sweat, curve, shade, INK, FACE, POSES, txtKh ...). Suffix Sh.
// Rules (scripts/sherpa-churot.md): the joke is on the narrator + the friend, never the dai (calm, competent, cool);
// smoking never glamorised (plain white cigarette, no brand/pack); no named peak, no company logos.
const rndSh = (i, s = 1) => { const x = Math.sin(i * 71.3 + s * 19.7) * 43758.5453; return x - Math.floor(x); };
const WHITE_SH = "#F4F3EF";
const txtSh = (g, s, x, y, px, col, stroke = null, sw = 0, align = "center", weight = "bold") => txtKh(g, s, x, y, px, col, stroke, sw, align, weight);
const rrSh = (p, x, y, w, h, r, fill, ol = 0, col = INK) => { const g = p.g; g.save(); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); } if (ol) { g.lineWidth = ol; g.strokeStyle = col; g.stroke(); } g.restore(); };

// ---------- faces ----------
FACE.gaspSh = { eye: ["shock", "shock"], brow: [-7, -2], mouth: "O" };
FACE.hugSh = { eye: ["happy", "happy"], brow: [-6, 2], mouth: "wave" };
FACE.coolSh = { eye: ["lid", "lid"], brow: [0, -2], mouth: "smile" };
FACE.coolTalkSh = { eye: ["lid", "lid"], brow: [0, -2], mouth: "o" };
FACE.smugSh = { eye: ["lid", "lid"], brow: [3, -7], mouth: "smirk" };
FACE.askSh = { eye: ["dot", "dot"], brow: [-7, -5], mouth: "O" };
FACE.askTalkSh = { eye: ["dot", "dot"], brow: [-7, -5], mouth: "o" };
FACE.flatSh = { eye: ["lid", "lid"], brow: [1, 1], mouth: "dash" };
FACE.sideSh = { eye: ["lid", "lid"], brow: [4, -7], mouth: "dash" };
FACE.proudSh = { eye: ["happy", "happy"], brow: [-4, -6], mouth: "smirk" };
FACE.puffSh = { eye: ["dot", "dot"], brow: [-3, -6], mouth: "dash" };
FACE.coughSh = { eye: ["squeeze", "squeeze"], brow: [-6, -6], mouth: "O" };
FACE.shockSh = { eye: ["shock", "shock"], brow: [-8, -8], mouth: "O" };
FACE.readSh = { eye: ["dot", "dot"], brow: [2, 1], mouth: "dash" };
FACE.whineSh = { eye: ["squeeze", "squeeze"], brow: [-7, 4], mouth: "wave" };
FACE.okSh = { eye: ["happy", "happy"], brow: [-3, -3], mouth: "smile" };
FACE.raiseSh = { eye: ["dot", "lid"], brow: [-8, 2], mouth: "dash" };

// ---------- arm poses ----------
/** both arms wrapped round a cylinder held against the chest (hands meet at the front) */
POSES.hugSh = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.12 * c.T.a + 8 * c.u), S[1] + 0.3 * c.HH], [c.tcx + s * 0.16 * c.T.a, c.chin + 0.46 * c.HH]], front: true }; });
/** both hands up at the chest, palms up (asking) */
POSES.askSh = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.2 * c.T.a + 18 * c.u), S[1] + 0.36 * c.HH], [c.tcx + s * (1.1 * c.T.a + 34 * c.u), S[1] + 0.18 * c.HH]], front: false }; });
/** right hand at the mouth (a drag) */
POSES.dragSh = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.12 * c.T.a + 18 * c.u, S[1] + 0.3 * c.HH], [c.tcx + 0.3 * c.T.a + 10 * c.u, c.chin - 0.05 * c.HH]], front: true }]; };
/** right hand resting on the knee/lap with the cigarette pointing out */
POSES.restSh = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.15 * c.T.a + 10 * c.u, S[1] + 0.42 * c.HH], [c.tcx + 1.05 * c.T.a + 18 * c.u, c.torsoBot + 0.02 * c.HH]], front: true }]; };
/** lighting up: both hands cupped at the mouth (left = lighter, right = shield) */
POSES.lightSh = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.1 * c.T.a + 12 * c.u), S[1] + 0.32 * c.HH], [c.tcx + s * 0.22 * c.T.a, c.chin + 0.02 * c.HH]], front: true }; });
/** holding the cigarette out (offered / taken) at chest height, right hand */
POSES.holdOutSh = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.2 * c.T.a + 24 * c.u, S[1] + 0.28 * c.HH], [c.tcx + 1.2 * c.T.a + 56 * c.u, S[1] + 0.12 * c.HH]], front: false }]; };
/** left hand reaching out (narrator grabs / reaches after his lungs) */
POSES.reachLSh = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.2 * c.T.a - 26 * c.u, S[1] + 0.12 * c.HH], [c.tcx - 1.25 * c.T.a - 62 * c.u, S[1] + 0.02 * c.HH]], front: false }, { pts: c.hang(1, 0), front: false }]; };
POSES.reachDnRSh = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.15 * c.T.a + 18 * c.u, S[1] + 0.3 * c.HH], [c.tcx + 1.2 * c.T.a + 46 * c.u, S[1] + 0.52 * c.HH]], front: false }]; };
POSES.reachRSh = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.2 * c.T.a + 26 * c.u, S[1] + 0.12 * c.HH], [c.tcx + 1.25 * c.T.a + 62 * c.u, S[1] + 0.02 * c.HH]], front: false }]; };
/** phone held in both hands in front of the chest */
POSES.phoneSh = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.08 * c.T.a + 8 * c.u), S[1] + 0.4 * c.HH], [c.tcx + s * 0.2 * c.T.a, c.chin + 0.32 * c.HH]], front: true }; });
/** hands on the knees (bent over, out of breath) */
POSES.kneesSh = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.15 * c.T.a + 12 * c.u), S[1] + 0.45 * c.HH], [c.tcx + s * (0.9 * c.T.a + 6 * c.u), c.torsoBot + 0.3 * c.HH]], front: false }; });
/** chest puffed, fists on the hips */
POSES.hipsSh = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.3 * c.T.a + 24 * c.u), S[1] + 0.28 * c.HH], [c.tcx + s * 1.02 * c.T.a, c.torsoBot - 0.22 * c.HH]], front: false }; });
/** thumbs up (right) */
POSES.thumbSh = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.2 * c.T.a + 22 * c.u, S[1] + 0.3 * c.HH], [c.tcx + 1.0 * c.T.a + 30 * c.u, S[1] - 0.1 * c.HH]], front: false }]; };
/** pull the mask: right hand at the chin */
POSES.chinSh = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.12 * c.T.a + 16 * c.u, S[1] + 0.28 * c.HH], [c.tcx + 0.42 * c.T.a + 6 * c.u, c.chin + 0.04 * c.HH]], front: true }]; };

// ---------- props ----------
/** the plain white cigarette (no brand); ang in radians; ember glow 0..1; from the filter end at (x, y) */
const cigSh = (p, x, y, u, ang = 0, ember = 0.3, len = 26) => { const g = p.g; g.save(); g.translate(x, y); g.rotate(ang);
  p.band([[0, 0], [len * 0.32 * u, 0]], "#e8b070", 4.4 * u, 1.4 * u, "butt"); p.band([[len * 0.32 * u, 0], [len * u, 0]], "#fbfaf6", 4.4 * u, 1.4 * u, "butt");
  p.ell(len * u, 0, 2.4 * u, 2.3 * u, "#4a4a4a", 0);
  const e = 0.35 + 0.65 * ember; g.globalAlpha = 0.5 * e; p.ell(len * u + 1.2 * u, 0, 6 * u * e, 6 * u * e, "#ff7a2a", 0); g.globalAlpha = 1; p.ell(len * u + 1 * u, 0, 2.2 * u, 2.2 * u, e > 0.7 ? "#fff0a0" : "#ff6a1a", 0);
  g.restore(); };
/** a lighter + a flame bent by the wind (k 0..1 flame size, bend -1..1) */
const lighterSh = (p, x, y, u, k = 1, bend = 0.8, flick = 0) => { const g = p.g;
  p.poly([[x - 6 * u, y], [x + 6 * u, y], [x + 6 * u, y + 20 * u], [x - 6 * u, y + 20 * u]], "#c8303a", 2 * u); p.poly([[x - 6 * u, y - 4 * u], [x + 6 * u, y - 4 * u], [x + 6 * u, y], [x - 6 * u, y]], "#b8bcc4", 1.6 * u);
  if (k <= 0) return; const h = 22 * u * k, b = bend * 14 * u * k, w = 5 * u * k;
  g.save(); g.globalAlpha = 0.55; p.ell(x + b * 0.6, y - h * 0.5, 14 * u * k, 16 * u * k, "rgba(255,170,60,0.6)", 0); g.restore();
  p.poly([[x - w, y - 5 * u], [x + b * 0.5 - w * 0.6, y - h * 0.55], [x + b + 2 * u * flick, y - h], [x + b * 0.5 + w * 0.7, y - h * 0.5], [x + w, y - 5 * u]], "#ffb02a", 1.8 * u, "#a84a10");
  p.poly([[x - w * 0.45, y - 6 * u], [x + b * 0.4, y - h * 0.55], [x + w * 0.45, y - 6 * u]], "#fff2a0", 0); };
/** oxygen cylinder (orange, gauge, valve), vertical, centre-top at (x, y); height in u */
const cylSh = (p, x, y, u, H = 120, sq = 0, rot = 0) => { const g = p.g, w = 23 * u * (1 + 0.08 * sq), h = H * u * (1 - 0.06 * sq); g.save(); g.translate(x, y); g.rotate(rot);
  const body = [[-w, 10 * u], [-w * 0.86, 2 * u], [-w * 0.45, -3 * u], [w * 0.45, -3 * u], [w * 0.86, 2 * u], [w, 10 * u], [w, h], [-w, h]];
  p.poly(body, "#ee7a1e", 3 * u); p.clip(body, () => { p.band([[-w * 0.4, 0], [-w * 0.4, h]], "rgba(255,230,180,0.55)", 5 * u, 0); p.band([[w * 0.62, 0], [w * 0.62, h]], "rgba(120,40,0,0.28)", 9 * u, 0);
    p.band([[-w, h * 0.32], [w, h * 0.32]], "#f6efe0", 9 * u, 0); p.band([[-w, h * 0.72], [w, h * 0.72]], "#c8401a", 5 * u, 0); });
  txtSh(g, "O₂", 0, h * 0.32, 13 * u, "#c8401a");
  p.poly([[-6 * u, -3 * u], [6 * u, -3 * u], [5 * u, -14 * u], [-5 * u, -14 * u]], "#b8bcc4", 2 * u); p.ell(0, -17 * u, 9 * u, 4 * u, "#d8dce2", 2 * u);
  p.ell(10 * u, -10 * u, 6 * u, 6 * u, "#f8f8f6", 1.8 * u); p.stroke([[10 * u, -10 * u], [13 * u, -13 * u]], 1.4 * u, "#c8283a"); g.restore(); };
/** a breath/fog puff (white), k 0..1 life */
const breathSh = (p, x, y, u, k, s = 1) => { if (k <= 0 || k >= 1) return; const g = p.g, a = k < 0.2 ? k / 0.2 : Math.pow(1 - (k - 0.2) / 0.8, 1.4); g.save(); g.globalAlpha = 0.7 * a;
  for (let i = 0; i < 5; i++) { const cx = x + s * (i * 7 + 16 * k) * u, cy = y - (i * 3 + 10 * k) * u, r = (6 + 4 * i * 0.4 + 10 * k) * u; p.ell(cx, cy, r * 1.15, r, "rgba(200,214,240,0.9)", 0); p.ell(cx - 1.5 * u, cy - 2 * u, r * 0.8, r * 0.7, "rgba(246,250,255,0.95)", 0); }
  g.restore(); };
/** oxygen mask over the mouth + nose (on the face) with the hose falling to the side; fog 0..1 fogs the shell */
const maskSh = (p, cx, my, u, fog = 0, side = 1, hoseTo = null) => { const g = p.g;
  if (hoseTo) { const pts = []; const a = [cx + side * 14 * u, my + 14 * u], b = hoseTo; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push([a[0] + (b[0] - a[0]) * t + side * 22 * u * Math.sin(Math.PI * t), a[1] + (b[1] - a[1]) * t]); }
    p.stroke(pts, 7 * u, INK); p.stroke(pts, 4.6 * u, "#7a8aa0"); for (let i = 1; i < 14; i += 2) { const q2 = pts[i]; p.ell(q2[0], q2[1], 3 * u, 1.4 * u, "rgba(30,40,60,0.45)", 0); } }
  for (const s of [-1, 1]) p.stroke([[cx + s * 24 * u, my - 6 * u], [cx + s * 46 * u, my - 18 * u]], 2.4 * u, "#3a3a44");
  const sh = [[cx - 22 * u, my - 2 * u], [cx - 12 * u, my - 20 * u], [cx, my - 26 * u], [cx + 12 * u, my - 20 * u], [cx + 22 * u, my - 2 * u], [cx + 16 * u, my + 16 * u], [cx, my + 22 * u], [cx - 16 * u, my + 16 * u]];
  p.poly(sh, "#8fa4b8", 3 * u); p.clip(sh, () => { p.ell(cx - 8 * u, my - 10 * u, 6 * u, 10 * u, "rgba(255,255,255,0.55)", 0); if (fog > 0) { g.save(); g.globalAlpha = 0.85 * fog; p.ell(cx, my + 2 * u, 22 * u, 20 * u, "#f4f8ff", 0); g.restore(); } });
  p.ell(cx, my + 9 * u, 8 * u, 7 * u, "#3a4250", 2 * u); p.ell(cx, my + 9 * u, 4 * u, 3.5 * u, "#7a8aa0", 0); };
/** the mask pulled down round the neck */
const maskDownSh = (p, c) => { const { tcx, chin, HH, u } = c; const y = chin + 0.02 * HH; p.poly([[tcx - 16 * u, y - 6 * u], [tcx + 16 * u, y - 6 * u], [tcx + 12 * u, y + 12 * u], [tcx - 12 * u, y + 12 * u]], "#8fa4b8", 2.6 * u); p.ell(tcx, y + 4 * u, 6 * u, 5 * u, "#3a4250", 1.6 * u); };
/** knitted beanie with a pompom and a stripe; col, stripe; goggles on it if gog */
const beanieSh = (p, c, col, stripe, gog = false, pom = true) => { const { cx, crown, HH, W, u } = c, yb = crown + 0.27 * HH;
  const pts = []; for (let i = 0; i <= 20; i++) { const a = Math.PI + (i / 20) * Math.PI; pts.push([cx + 0.53 * W * Math.cos(a), yb + 0.42 * HH * Math.sin(a)]); }
  p.poly(pts, col, 3.2 * u); p.clip(pts, () => { for (let k = -12; k <= 12; k++) p.stroke([[cx + k * 0.045 * W, crown - 0.1 * HH], [cx + k * 0.05 * W, yb]], 1.4 * u, "rgba(0,0,0,0.16)");
    p.band([[cx - 0.6 * W, yb - 0.18 * HH], [cx + 0.6 * W, yb - 0.18 * HH]], stripe, 0.06 * HH, 0); for (let k = -6; k <= 6; k++) p.poly([[cx + k * 0.08 * W, yb - 0.215 * HH], [cx + k * 0.08 * W + 0.04 * W, yb - 0.15 * HH], [cx + k * 0.08 * W + 0.08 * W, yb - 0.215 * HH]], "#fff2dc", 0); });
  const cuff = [[cx - 0.55 * W, yb - 0.1 * HH], [cx + 0.55 * W, yb - 0.1 * HH], [cx + 0.54 * W, yb + 0.02 * HH], [cx - 0.54 * W, yb + 0.02 * HH]];
  p.poly(cuff, shade(col, 0.82), 3 * u); p.clip(cuff, () => { for (let k = -14; k <= 14; k++) p.stroke([[cx + k * 0.04 * W, yb - 0.12 * HH], [cx + k * 0.04 * W, yb + 0.04 * HH]], 1.6 * u, "rgba(0,0,0,0.18)"); });
  if (pom) { const py = crown - 0.2 * HH; for (let i = 0; i < 10; i++) p.ell(cx + 11 * u * Math.cos(i * 0.628), py + 10 * u * Math.sin(i * 0.628), 6.5 * u, 6.5 * u, stripe, 2.4 * u);
    p.ell(cx, py, 12 * u, 11 * u, stripe, 0); for (let i = 0; i < 7; i++) p.ell(cx + 7 * u * Math.cos(i * 0.9 + 0.3), py + 6 * u * Math.sin(i * 0.9 + 0.3), 2 * u, 2 * u, "rgba(255,255,255,0.45)", 0); }
  if (gog) { const y = yb - 0.28 * HH; p.band([[cx - 0.54 * W, y + 0.03 * HH], [cx + 0.54 * W, y + 0.03 * HH]], "#2a2a32", 0.06 * HH, 1.4 * u);
    for (const s of [-1, 1]) { p.ell(cx + s * 0.2 * W, y, 0.17 * W, 0.1 * HH, "#6a5a8a", 3 * u); p.ell(cx + s * 0.2 * W - 4 * u, y - 3 * u, 0.06 * W, 0.03 * HH, "rgba(255,240,200,0.75)", 0); }
    p.stroke([[cx - 0.04 * W, y], [cx + 0.04 * W, y]], 3 * u, INK); } };
/** ice on the brows + a red cold nose blush */
const frostSh = (p, c, k = 1) => { const { cx, hc, u } = c; if (k <= 0) return;
  for (const s of [-1, 1]) p.ell(cx + s * 30 * u, hc + 10 * u, 8 * u, 5 * u, "rgba(240,110,120,0.35)", 0); };
/** a quilted puffy down jacket on the torso: horizontal baffles, a zip, side bulges; col */
const downSh = (p, c, col, trim = null, nB = 5) => { const { tcx, T, chin, HH, u, torsoBot, tp } = c;
  p.clip(tp, () => { const top = chin - 0.06 * HH, h = torsoBot - top;
    for (let i = 0; i < nB; i++) { const y = top + (i + 0.5) * h / nB; p.ell(tcx, y, 1.3 * T.a, 0.5 * h / nB, shade(col, 1.08), 0); p.band([[tcx - 1.6 * T.a, top + (i + 1) * h / nB], [tcx + 1.6 * T.a, top + (i + 1) * h / nB]], shade(col, 0.68), 2.6 * u, 0); }
    if (trim) { for (const s of [-1, 1]) p.poly([[tcx + s * 0.55 * T.a, chin - 0.1 * HH], [tcx + s * 1.6 * T.a, chin - 0.1 * HH], [tcx + s * 1.6 * T.a, chin + 0.3 * HH], [tcx + s * 0.95 * T.a, chin + 0.22 * HH]], trim, 0); }
    p.band([[tcx, chin], [tcx, torsoBot]], shade(col, 0.6), 2.4 * u, 0); hatchC(p, tp, "rgba(20,10,30,0.12)", 9, 0.7, 1.3); });
  // high collar
  p.poly([[tcx - 0.62 * T.a, chin - 0.1 * HH], [tcx + 0.62 * T.a, chin - 0.1 * HH], [tcx + 0.55 * T.a, chin + 0.1 * HH], [tcx - 0.55 * T.a, chin + 0.1 * HH]], shade(col, 0.88), 2.6 * u);
  p.ell(tcx + 0.1 * T.a, chin + 0.12 * HH, 2.4 * u, 3.4 * u, "#d8dce2", 1 * u); };
/** the narrator's tourist kit: a camera on a strap, badges, a big luggage tag "TOURIST" */
const touristSh = (p, c, big = 0) => { const { tcx, T, chin, HH, u, torsoBot } = c;
  p.stroke([[tcx - 0.6 * T.a, chin - 0.04 * HH], [tcx - 0.2 * T.a, chin + 0.5 * HH], [tcx + 0.25 * T.a, chin + 0.5 * HH], [tcx + 0.6 * T.a, chin - 0.04 * HH]], 3 * u, "#2a2a32");
  const x = tcx, y = chin + 0.52 * HH; p.poly([[x - 22 * u, y - 12 * u], [x + 22 * u, y - 12 * u], [x + 22 * u, y + 14 * u], [x - 22 * u, y + 14 * u]], "#2e2e36", 2.4 * u);
  p.poly([[x - 16 * u, y - 18 * u], [x - 4 * u, y - 18 * u], [x - 4 * u, y - 12 * u], [x - 16 * u, y - 12 * u]], "#2e2e36", 2 * u); p.ell(x + 4 * u, y + 1 * u, 10 * u, 10 * u, "#5a6a7a", 2.4 * u); p.ell(x + 4 * u, y + 1 * u, 5 * u, 5 * u, "#1a2030", 0); p.ell(x + 1 * u, y - 2 * u, 2 * u, 2 * u, "#ffffff", 0);
  p.ell(x + 16 * u, y - 8 * u, 2.4 * u, 2.4 * u, "#e8c83a", 0);
  for (const [dx, dy, col, star] of [[-0.75, 0.22, "#3a8ad8", 0], [-0.62, 0.62, "#e8c83a", 1], [0.7, 0.3, "#2fae6a", 0], [0.78, 0.7, "#e04a8a", 1]]) { const bx = tcx + dx * T.a, by = chin + dy * HH;
    if (star) { const s2 = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? 4 : 9) * u; s2.push([bx + r * Math.cos(a), by + r * Math.sin(a)]); } p.poly(s2, col, 1.6 * u); }
    else { p.ell(bx, by, 8 * u, 8 * u, col, 1.8 * u); p.ell(bx, by, 4 * u, 4 * u, "#fff6e0", 0); } }
  // luggage tag on the zip pull
  const tx = tcx + 0.3 * T.a, ty = torsoBot - 0.2 * HH, s = 1 + 0.25 * big; p.stroke([[tcx + 0.06 * T.a, chin + 0.2 * HH], [tx, ty - 14 * u * s]], 1.6 * u, "#c8283a");
  const tg = [[tx - 22 * u * s, ty - 14 * u * s], [tx + 22 * u * s, ty - 14 * u * s], [tx + 22 * u * s, ty + 14 * u * s], [tx - 22 * u * s, ty + 14 * u * s]];
  p.poly(tg, "#ffd23a", 2 * u); p.ell(tx - 16 * u * s, ty, 2.4 * u * s, 2.4 * u * s, "#a88a20", 0); txtSh(p.g, "टुरिस्ट", tx + 3 * u * s, ty + 1 * u * s, 11 * u * s, "#2a2030"); };
/** a backpack peeking behind both shoulders */
const packSh = (p, c, col = "#2f6a8a") => { const { tcx, T, chin, HH, u } = c; const b = [[tcx - 1.25 * T.a, chin - 0.2 * HH], [tcx + 1.25 * T.a, chin - 0.2 * HH], [tcx + 1.3 * T.a, chin + 0.9 * HH], [tcx - 1.3 * T.a, chin + 0.9 * HH]];
  p.poly(b, col, 3 * u); p.ell(tcx, chin - 0.24 * HH, 1.0 * T.a, 0.12 * HH, shade(col, 0.85), 3 * u, 180, 360); p.poly([[tcx - 1.25 * T.a, chin - 0.1 * HH], [tcx - 1.0 * T.a, chin - 0.32 * HH], [tcx - 0.6 * T.a, chin - 0.3 * HH], [tcx - 0.62 * T.a, chin - 0.1 * HH]], "#e8c83a", 2.4 * u); };
const strapsSh = (p, c, col = "#2f6a8a") => { const { tcx, T, chin, HH, u, torsoBot } = c; for (const s of [-1, 1]) p.band([[tcx + s * 0.6 * T.a, chin - 0.02 * HH], [tcx + s * 0.5 * T.a, torsoBot - 0.2 * HH]], shade(col, 0.9), 0.1 * HH, 2 * u, "round");
  p.band([[tcx - 0.55 * T.a, chin + 0.36 * HH], [tcx + 0.55 * T.a, chin + 0.36 * HH]], "#2a2a32", 0.035 * HH, 1.2 * u); };
/** custom arm strokes + dot hands re-drawn over a hugged prop (so the hug reads) */
const reArmsSh = (p, c, armCol) => { for (const a of c.arms) if (a) { p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]).slice(3), 5.6 * c.u, armCol); } handsBs(p, c); };

// ---------- the narrator: orange-red puffy jacket, teal beanie with a pompom, camera, badges, TOURIST tag, oxygen cylinder ----------
const OUT_NSH = { jacket: "#e8552a", pants: "#2a3048", boots: INK, skin: WHITE_SH, hat: "hair", hair: "#1a1412", hairCut: 0.3, ref: true, build: "refBsStout", vol: true };
const OUT_FSH = { jacket: "#3aa064", pants: "#3a3a4a", boots: INK, skin: WHITE_SH, hat: "hair", hair: "#1a1412", hairCut: 0.3, ref: true, build: "refBs", vol: true };
const OUT_DSH = { jacket: "#24407e", pants: "#24284a", boots: INK, skin: WHITE_SH, hat: "hair", hair: "#141012", hairCut: 0.3, ref: true, build: "refBs", vol: true, moustache: null };
/** st: { mode, L, R, wv, expr, blink, look, facing, tilt, headTilt, squash, mask: 0 off | 1 on | "down", fog, cyl (hugged cylinder), cylSq, cig: {ang, ember, at:"mouth"|"hand"},
 *  phone, frost, green, tagBig, dust (Kathmandu cloth mask), noCam, friend (use the friend's outfit + backpack + cap) } */
const drawHikerSh = (p, st, who) => { const fr = who === "friend", o = fr ? OUT_FSH : OUT_NSH, g = p.g;
  const sq = st.squash ?? 0; if (sq) { g.save(); g.translate(300, 975); g.scale(1 + 0.06 * sq, 1 - 0.06 * sq); g.translate(-300, -975); }
  const A = st.tilt ?? 0, armCol = mix(o.jacket, INK, 0.5);
  const body = () => bodyFront(p, o, { mode: st.mode === "sit" ? "sit" : "stand", lift: 40, seed: fr ? 8302 : 8301, expr: st.expr ?? "gaspSh", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0,
    tilt: A, headTilt: st.headTilt ?? 0, armFn: armMixBs(st.L ?? ["hang", "hang", 0], st.R ?? ["hang", "hang", 0], st.wv ?? 0),
    behind: (c) => { if (fr) packSh(p, c, "#c8503a"); },
    front: (c) => { downSh(p, c, o.jacket, fr ? "#2a6a44" : "#f2c23a", fr ? 4 : 5); if (fr) strapsSh(p, c, "#c8503a"); else if (!st.noCam) touristSh(p, c, st.tagBig ?? 0); if (st.mask === "down") maskDownSh(p, c); },
    afterHead: (c) => { const u = c.u, R = c.arms[1]?.pts[2], L = c.arms[0]?.pts[2];
      // head-space props (mask, frost, dust mask) in the head's rotation
      const ht = st.headTilt ?? 0, rr = (A + ht) * Math.PI / 180; const cp = rotAboutSh([300, c.chin], A * Math.PI / 180, [300, c.hipY]);
      const hcx = 300, hcy = c.hc; p.rot = rr ? [rr, 300, c.chin, cp[0] - 300, cp[1] - c.chin] : null;
      if (st.frost) frostSh(p, { cx: hcx, hc: hcy, u }, st.frost);
      if (st.dust) { const my = hcy + 18 * u, d = [[hcx - 34 * u, my - 12 * u], [hcx + 34 * u, my - 12 * u], [hcx + 30 * u, my + 16 * u], [hcx, my + 22 * u], [hcx - 30 * u, my + 16 * u]];
        p.poly(d, "#8fc8e8", 2.6 * u); p.clip(d, () => { for (let k = 0; k < 3; k++) p.stroke([[hcx - 34 * u, my - 4 * u + k * 8 * u], [hcx + 34 * u, my - 4 * u + k * 8 * u]], 1.4 * u, "rgba(40,80,120,0.35)"); p.ell(hcx, my + 4 * u, 22 * u, 10 * u, `rgba(120,90,50,${0.18 + 0.3 * (st.dirt ?? 0)})`, 0); });
        for (const s of [-1, 1]) p.stroke([[hcx + s * 34 * u, my - 10 * u], [hcx + s * 48 * u, my - 18 * u]], 2 * u, "#f4f4f4"); }
      const hoseTo = st.cyl ? [c.tcx + 0.05 * c.T.a, c.chin + 0.3 * c.HH] : [c.tcx + 0.9 * c.T.a, c.torsoBot + 0.1 * c.HH];
      p.rot = A ? [A * Math.PI / 180, 300, c.hipY] : null;
      if (st.cyl) { const cx0 = c.tcx + 0.02 * c.T.a, cy0 = c.chin + 0.2 * c.HH; cylSh(p, cx0, cy0, u, 118, st.cylSq ?? 0); reArmsSh(p, c, armCol); }
      if (st.phone && L && R) { const x = (L[0] + R[0]) / 2, y = (L[1] + R[1]) / 2 - 12 * u; p.poly([[x - 16 * u, y - 26 * u], [x + 16 * u, y - 26 * u], [x + 16 * u, y + 26 * u], [x - 16 * u, y + 26 * u]], "#22222c", 2.4 * u);
        p.poly([[x - 12 * u, y - 21 * u], [x + 12 * u, y - 21 * u], [x + 12 * u, y + 20 * u], [x - 12 * u, y + 20 * u]], "#9fd8ff", 0); for (let k = 0; k < 4; k++) p.stroke([[x - 8 * u, y - 12 * u + k * 9 * u], [x + 8 * u, y - 12 * u + k * 9 * u]], 2 * u, "rgba(30,60,120,0.45)"); handsBs(p, c); }
      if (st.cig && st.cig.at === "hand" && R) cigSh(p, R[0] + 2 * u, R[1] - 2 * u, u, st.cig.ang ?? -0.4, st.cig.ember ?? 0.3);
      if (st.mask === 1 || st.mask === true) { p.rot = rr ? [rr, 300, c.chin, cp[0] - 300, cp[1] - c.chin] : null; maskSh(p, hcx + 7 * u * (st.facing ?? 0), hcy + 20 * u, u, st.fog ?? 0, 1, null); p.rot = A ? [A * Math.PI / 180, 300, c.hipY] : null;
        // the hose to the cylinder (or the backpack)
        const a = rotPSh([hcx + 16 * u, hcy + 34 * u], rr, [300, c.chin], cp), b = hoseTo; const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([a[0] + (b[0] - a[0]) * t + 26 * u * Math.sin(Math.PI * t), a[1] + (b[1] - a[1]) * t]); }
        const g2 = p.g; g2.save(); p.rot = null; p.stroke(pts.map((q) => q), 7 * u, INK); p.stroke(pts, 4.4 * u, "#7a8aa0"); g2.restore(); p.rot = A ? [A * Math.PI / 180, 300, c.hipY] : null; }
      if (st.cig && st.cig.at === "mouth") { p.rot = rr ? [rr, 300, c.chin, cp[0] - 300, cp[1] - c.chin] : null; cigSh(p, hcx + 4 * u, hcy + 22 * u, u, 0.25, st.cig.ember ?? 0.3, 24); p.rot = A ? [A * Math.PI / 180, 300, c.hipY] : null; if (R) handsBs(p, { ...c, arms: [null, c.arms[1]] }); }
      if (!st.cyl && !st.phone) handsBs(p, c);
      if (st.green) { const g2 = p.g; g2.save(); g2.globalAlpha = 0.4 * st.green; p.rot = rr ? [rr, 300, c.chin, cp[0] - 300, cp[1] - c.chin] : null; p.ell(hcx, hcy + 4 * u, 0.46 * c.W, 0.42 * c.HH, "#7ac84a", 0); g2.restore(); }
      p.rot = null; },
    headExtra: (c) => { if (fr) capSh(p, c); else beanieSh(p, c, "#1f9a9a", "#f2c23a", false, true); if (st.sweat) sweat(p, c, st.sweat); } });
  if (st.mode === "sit") seatedP(p, o, seatLegBs(o), 0.2, body); else body();
  if (sq) g.restore(); };
const rotAboutSh = (pt, a, o) => { const c = Math.cos(a), s = Math.sin(a); return [o[0] + (pt[0] - o[0]) * c - (pt[1] - o[1]) * s, o[1] + (pt[0] - o[0]) * s + (pt[1] - o[1]) * c]; };
const rotPSh = (pt, a, piv, cp) => { const c = Math.cos(a), s = Math.sin(a); return [piv[0] + (pt[0] - piv[0]) * c - (pt[1] - piv[1]) * s + (cp[0] - piv[0]), piv[1] + (pt[0] - piv[0]) * s + (pt[1] - piv[1]) * c + (cp[1] - piv[1])]; };
/** the friend's cap: a sporty cap with a short brim (front) */
const capSh = (p, c) => { const { cx, crown, HH, u, W } = c, yb = crown + 0.3 * HH;
  const pts = []; for (let i = 0; i <= 18; i++) { const a = Math.PI + (i / 18) * Math.PI; pts.push([cx + 0.52 * W * Math.cos(a), yb + 0.38 * HH * Math.sin(a)]); }
  p.poly(pts, "#e8c83a", 3 * u); p.clip(pts, () => { p.band([[cx, crown - 0.1 * HH], [cx, yb]], "#c8503a", 10 * u, 0); hatchC(p, pts, "rgba(80,50,0,0.16)", 8, 0.8, 1.3); });
  p.poly([[cx - 0.5 * W, yb], [cx + 0.5 * W, yb], [cx + 0.42 * W, yb + 0.07 * HH], [cx - 0.42 * W, yb + 0.07 * HH]], "#c8503a", 3 * u); p.dot(cx, crown - 0.02 * HH, 4 * u, "#c8503a"); };
export const drawNarrSh = (p, st = {}) => drawHikerSh(p, st, "narr");
export const drawFriendSh = (p, st = {}) => drawHikerSh(p, st, "friend");

// ---------- the Sherpa dai: navy high-altitude down suit with yellow shoulders, maroon beanie with goggles, calm ----------
/** st: { mode sit|stand, L, R, expr, blink, look, facing, headTilt, cig: {at "mouth"|"hand"|"light", ember}, flame 0..1, bend, breathe 0..1, nod } */
export const drawDaiSh = (p, st = {}) => { const o = OUT_DSH, g = p.g;
  const br = st.breathe ?? 0; if (br) { g.save(); g.translate(300, 975); g.scale(1 + 0.012 * br, 1 + 0.012 * br); g.translate(-300, -975); }
  const body = () => bodyFront(p, o, { mode: st.mode === "stand" ? "stand" : "sit", lift: 40, seed: 8401, expr: st.expr ?? "coolSh", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0,
    tilt: 0, headTilt: st.headTilt ?? 0, armFn: armMixBs(st.L ?? ["hang", "hang", 0], st.R ?? ["restSh", "restSh", 1], 0),
    behind: (c) => {},
    front: (c) => { downSh(p, c, o.jacket, "#f2b81a", 5); const { tcx, T, chin, HH, u } = c; p.ell(tcx - 0.62 * T.a, chin + 0.3 * HH, 7 * u, 4 * u, "#d8dce2", 1.4 * u); },
    afterHead: (c) => { const u = c.u, R = c.arms[1]?.pts[2], L = c.arms[0]?.pts[2], ht = (st.headTilt ?? 0) * Math.PI / 180, hc = c.hc;
      const C = st.cig ?? { at: "hand", ember: 0.3 };
      if (C.at === "hand" && R) cigSh(p, R[0] + 3 * u, R[1] - 3 * u, u, -0.55, C.ember ?? 0.3);
      if (C.at === "handL" && L) cigSh(p, L[0] - 3 * u, L[1] - 2 * u, u, Math.PI + 0.3, C.ember ?? 0.3);
      if (C.at === "mouth" || C.at === "light") { p.rot = ht ? [ht, 300, c.chin] : null; cigSh(p, 300 - 4 * u, hc + 21 * u, u, Math.PI - 0.22, C.ember ?? 0.3, 24); p.rot = null; }
      if (C.at === "light" && L) lighterSh(p, L[0] - 8 * u, L[1] - 6 * u, u, 1.35 * (st.flame ?? 1), st.bend ?? 0.8, st.flick ?? 0);
      handsBs(p, c); },
    headExtra: (c) => { beanieSh(p, c, "#8a2038", "#f2c23a", true, false); const { cx, hc, u } = c; p.stroke([[cx - 9 * u, hc + 13 * u], [cx - 2 * u, hc + 12 * u]], 2.4 * u, "rgba(26,20,18,0.85)"); p.stroke([[cx + 2 * u, hc + 12 * u], [cx + 9 * u, hc + 13 * u]], 2.4 * u, "rgba(26,20,18,0.85)");
      for (const s of [-1, 1]) p.ell(cx + s * 30 * u, hc + 10 * u, 7 * u, 4 * u, "rgba(200,90,70,0.22)", 0); } });
  if (st.mode === "stand") body(); else seatedP(p, o, seatLegBs(o), 0.35, body);
  if (br) g.restore(); };

// ---------- the lungs (they resign): two pink lobes on a windpipe, dot eyes, a frown, stick legs, a letter ----------
/** st: { phase (walk 0..1), walking, letter 0 none | 1 held up | 2 dropped (not drawn), expr "sad"|"huff", turn (0 front .. 1 walking right), hat } 400 x 520, soles at y 505 */
export const drawLungsSh = (p, st = {}) => { const g = p.g, ph = st.phase ?? 0, w = st.walking ? 1 : 0, u = 2.2;
  // legs
  for (const [s, o2] of [[-1, 0], [1, 0.5]]) { const up = w * Math.max(0, Math.sin(6.283 * (ph + o2))) * 18, hx = 200 + s * 34, fx = 200 + s * 40 + w * 18 * Math.sin(6.283 * (ph + o2));
    p.stroke([[hx, 380], [(hx + fx) / 2 + s * 6, 440 - up * 0.4], [fx, 498 - up]], 7, INK); p.stroke([[fx - s * 4, 500 - up], [fx + 16, 498 - up]], 10, INK); }
  // windpipe
  p.band([[200, 120], [200, 230]], "#f2b4b8", 26, 4); for (let i = 0; i < 5; i++) p.stroke([[188, 132 + i * 18], [212, 132 + i * 18]], 3, "#c87880");
  p.stroke([[200, 225], [150, 260]], 9, "#c87880"); p.stroke([[200, 225], [250, 260]], 9, "#c87880");
  // lobes
  for (const s of [-1, 1]) { const x = 200 + s * 78, L = [[x - s * 30, 200], [x + s * 30, 186], [x + s * 70, 250], [x + s * 74, 340], [x + s * 50, 392], [x - s * 6, 398], [x - s * 40, 360], [x - s * 44, 270]];
    p.poly(L, "#f58aa0", 6); p.clip(L, () => { p.ell(x - s * 10, 240, 26, 40, "rgba(255,220,225,0.6)", 0); for (let i = 0; i < 14; i++) p.ell(x + (rndSh(i, s) - 0.5) * 80, 240 + rndSh(i, s + 3) * 140, 5, 5, "rgba(200,60,90,0.3)", 0);
      for (let i = 0; i < 4; i++) p.stroke([[x - s * 30, 250 + i * 34], [x + s * (10 + 12 * rndSh(i, 4)), 268 + i * 34], [x + s * 50, 260 + i * 34]], 2.4, "rgba(170,40,70,0.4)"); }); }
  // face on the lobes (eyes on the left lobe + right lobe, mouth between)
  const ex = st.expr ?? "sad";
  for (const s of [-1, 1]) { p.ell(200 + s * 66, 280, 13, 16, WHITE_SH, 3); p.ell(200 + s * 66 + 3, 284, 5.5, 7.5, INK, 0); p.stroke([[200 + s * 48, ex === "huff" ? 254 : 248], [200 + s * 84, ex === "huff" ? 246 : 258]], 6, INK); }
  p.arc(200, 338, 20, 9, 200, 340, 5);
  // arms + letter
  if (st.letter === 1) { for (const s of [-1, 1]) p.stroke([[200 + s * 120, 300], [200 + s * 84, 230], [200 + s * 46, 188]], 6, INK);
    const env = [[110, 100], [290, 100], [290, 210], [110, 210]]; p.poly(env, "#fbf8ee", 5); p.stroke([[110, 100], [200, 160], [290, 100]], 3, "rgba(60,40,40,0.5)");
    txtSh(g, "राजीनामा", 200, 180, 34, "#b8202e"); p.dot(200 - 46, 198, 8); p.dot(200 + 46, 198, 8); }
  else for (const s of [-1, 1]) p.stroke([[200 + s * 120, 300], [200 + s * 142, 350 + w * 8 * Math.sin(6.283 * (ph + (s > 0 ? 0.5 : 0)))], [200 + s * 132, 398]], 6, INK);
  if (st.bag) { p.poly([[262, 330], [316, 330], [320, 380], [258, 380]], "#7a4a2a", 4); p.stroke([[270, 330], [290, 300], [310, 330]], 4, "#4a2a1a"); } };
/** the resignation letter on its own (dropped, flat-ish) 300 x 200 */
export const drawLetterSh = (p) => { const env = [[20, 30], [280, 30], [280, 180], [20, 180]]; p.poly(env, "#fbf8ee", 5); p.stroke([[20, 30], [150, 110], [280, 30]], 3, "rgba(60,40,40,0.5)"); txtSh(p.g, "राजीनामा", 150, 145, 44, "#b8202e"); };

// ---------- the phone settings insert (1000 x 1780): "दाइको फोक्सो" ----------
/** st: { hl (factory row highlight 0..1), glint 0..1 (sweep on the toggle), pulse 0..1 (toggle bounce), lock 0..1 } */
export const drawPhoneSh = (p, st = {}) => { const g = p.g;
  // a gloved hand + phone fill the card; dark snowy night behind
  const bg = g.createLinearGradient(0, 0, 0, 1780); bg.addColorStop(0, "#1a2a52"); bg.addColorStop(1, "#0e1630"); g.fillStyle = bg; g.fillRect(0, 0, 1000, 1780);
  for (let i = 0; i < 60; i++) p.ell(rndSh(i, 2) * 1000, rndSh(i, 3) * 1780, 3 + 4 * rndSh(i, 4), 3 + 4 * rndSh(i, 4), "rgba(230,240,255,0.5)", 0);
  // glove (orange) holding the phone from below-left
  p.poly([[60, 1780], [120, 1420], [260, 1330], [330, 1420], [300, 1780]], "#e8552a", 8); for (let i = 0; i < 4; i++) p.stroke([[110 + i * 50, 1460 + i * 10], [140 + i * 50, 1620]], 3, "rgba(120,30,0,0.35)");
  rrSh(p, 120, 90, 760, 1600, 70, "#1e1e26", 10, INK); rrSh(p, 150, 120, 700, 1540, 46, "#f4f6fa");
  // status bar
  txtSh(g, "८:०० PM", 250, 170, 30, "#3a3a44"); txtSh(g, "▂▄▆ ▮▮▯", 740, 170, 26, "#3a3a44");
  // header
  txtSh(g, "‹ सेटिङ", 270, 260, 40, "#2a6ad8"); txtSh(g, "दाइको फोक्सो", 500, 340, 64, "#1a1e2a");
  // avatar of the dai (bean head + maroon beanie + goggles)
  p.ell(500, 520, 96, 96, "#dfe8f6", 5); p.ell(500, 540, 70, 62, WHITE_SH, 5); const bpts = []; for (let i = 0; i <= 16; i++) { const a = Math.PI + (i / 16) * Math.PI; bpts.push([500 + 74 * Math.cos(a), 520 + 60 * Math.sin(a)]); }
  p.poly(bpts, "#8a2038", 5); p.band([[430, 512], [570, 512]], "#f2c23a", 10, 0); for (const s of [-1, 1]) p.ell(500 + s * 26, 490, 20, 12, "#6a5a8a", 4); p.ell(478, 548, 5, 7, INK, 0); p.ell(522, 548, 5, 7, INK, 0); p.arc(500, 566, 14, 6, 20, 160, 4);
  txtSh(g, "मोडेल: हिमाली · v३०००० वर्ष", 500, 660, 32, "#6a7080");
  // rows
  const row = (y, label, val, opt = {}) => { rrSh(p, 180, y - 62, 640, 124, 26, opt.hl ? `rgba(255,214,90,${0.35 * opt.hl + 0.0})` : "#ffffff", 3, "#d8dce6");
    txtSh(g, label, 215, y - (val ? 16 : 0), 42, "#1a1e2a", null, 0, "left"); if (val) txtSh(g, val, 215, y + 30, 30, "#6a7080", null, 0, "left"); };
  row(800, "अक्सिजन प्रयोग", "धेरै कुशल ✓");
  row(950, "फ्याक्ट्री सेटिङ", "हिमालमै बनेको", { hl: st.hl ?? 0 });
  // the hero toggle row
  const ty = 1130, pl = st.pulse ?? 0; rrSh(p, 180, ty - 82, 640, 164, 30, "#ffffff", 4, "#2fae6a");
  txtSh(g, "हिमाल मोड", 215, ty - 20, 54, "#1a1e2a", null, 0, "left"); txtSh(g, "ON", 215, ty + 40, 38, "#2fae6a", null, 0, "left");
  const tx = 690, tw = 140 * (1 + 0.08 * pl), th = 76 * (1 + 0.08 * pl); rrSh(p, tx - tw / 2, ty - th / 2, tw, th, th / 2, "#34c46a", 4, "#1e8a4a"); p.ell(tx + tw / 2 - th / 2, ty, th / 2 - 6, th / 2 - 6, "#ffffff", 3, 0, 360, 0, "#1e8a4a");
  if ((st.lock ?? 1) > 0) { const lx = 560, ly = ty + 38; p.arc(lx, ly - 12, 12, 13, 180, 360, 5, "#8a90a0"); rrSh(p, lx - 18, ly - 12, 36, 28, 6, "#8a90a0"); txtSh(g, "फ्याक्ट्री लक", lx - 70, ly + 2, 24, "#8a90a0", null, 0, "right"); }
  if ((st.glint ?? 0) > 0) { const k = st.glint, x = 180 + 760 * k; g.save(); rrSh(p, 180, ty - 82, 640, 164, 30, null); g.beginPath(); g.rect(180, ty - 82, 640, 164); g.clip();
    const gr = g.createLinearGradient(x - 90, 0, x + 90, 0); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, "rgba(255,255,255,0.85)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.translate(x, ty); g.rotate(0.35); g.fillRect(-90, -200, 180, 400); g.restore(); }
  row(1320, "सास फेर्ने गति", "८,००० मि मा पनि सामान्य");
  row(1470, "अपडेट", "हजारौँ वर्षदेखि ✓"); };

// ---------- floating panels ----------
/** "DNA अपडेट" progress panel (700 x 460): k 0..1 progress, done 0..1 (tick pops), t helix phase */
export const drawDnaSh = (p, k = 0, done = 0, t = 0) => { const g = p.g;
  rrSh(p, 20, 20, 660, 420, 40, "rgba(16,30,64,0.92)", 6, "#7ad8ff");
  // helix icon
  for (let i = 0; i < 12; i++) { const y = 70 + i * 26, a = (i * 0.6 + t * 6.283), x1 = 110 + 40 * Math.sin(a), x2 = 110 - 40 * Math.sin(a);
    p.stroke([[x1, y], [x2, y]], 3, "rgba(160,230,255,0.55)"); p.ell(x1, y, 8, 8, "#7ad8ff", 2, 0, 360, 0, INK); p.ell(x2, y, 8, 8, "#ff8ac8", 2, 0, 360, 0, INK); }
  txtSh(g, "DNA अपडेट", 420, 92, 58, "#ffffff");
  rrSh(p, 200, 170, 440, 64, 32, "#0a1430", 4, "#7ad8ff"); if (k > 0.01) rrSh(p, 206, 176, 428 * Math.min(1, k), 52, 26, done > 0 ? "#34c46a" : "#3aa8ff");
  txtSh(g, Math.round(100 * Math.min(1, k)) + "%", 420, 204, 34, "#ffffff", INK, 6);
  txtSh(g, "हजारौँ वर्ष लाग्यो", 420, 290, 40, "#bfe8ff");
  if (done > 0) { const s = Math.min(1.15, done); g.save(); g.translate(420, 372); g.scale(s, s); rrSh(p, -170, -34, 340, 68, 34, "#34c46a", 4, "#1e8a4a"); txtSh(g, "✓ इन्स्टल भयो", 0, 2, 38, "#ffffff"); g.restore(); } };
/** the "free trial over" pop-up (720 x 480) over the narrator's chest */
export const drawTrialSh = (p, k = 1) => { const g = p.g;
  rrSh(p, 20, 20, 680, 440, 28, "#f4f6fa", 6, INK); rrSh(p, 20, 20, 680, 80, 28, "#d8343a", 0); g.fillStyle = "#d8343a"; g.fillRect(20, 60, 680, 40);
  txtSh(g, "मेरो फोक्सो (फ्री)", 300, 62, 36, "#ffffff"); txtSh(g, "✕", 650, 62, 40, "#ffffff");
  p.poly([[110, 140], [160, 230], [60, 230]], "#ffcc33", 5); txtSh(g, "!", 110, 200, 52, INK);
  txtSh(g, "फ्री ट्रायल", 420, 170, 66, "#1a1e2a"); txtSh(g, "सकियो", 420, 250, 66, "#d8343a");
  rrSh(p, 70, 330, 260, 90, 22, "#2f6ad8", 4, INK); txtSh(g, "अपग्रेड", 200, 377, 40, "#ffffff");
  rrSh(p, 390, 330, 260, 90, 22, "#e6e8ee", 4, INK); txtSh(g, "खोक्नुहोस्", 520, 377, 38, "#3a3a44"); };

// ---------- effects ----------
/** a cartoon cough puff: an inked grey cloud ring bursting outward (t 0..1) 400 x 400 */
export const fxCoughSh = (p, t = 0) => { const g = p.g, a = t < 0.15 ? t / 0.15 : Math.pow(1 - (t - 0.15) / 0.85, 1.3), r = 40 + 120 * Math.min(1, t * 1.4); if (a <= 0) return; g.save(); g.globalAlpha = a;
  for (let i = 0; i < 9; i++) { const an = i * 0.7 + 0.3; p.ell(200 + r * Math.cos(an), 200 + r * 0.8 * Math.sin(an), 26 + 20 * t, 24 + 18 * t, "#c8ccd4", 3); }
  p.ell(200, 200, r * 0.55, r * 0.45, "#dfe2e8", 3); for (let i = 0; i < 3; i++) p.stroke([[200 + r * 0.9 + i * 10, 160 + i * 40], [200 + r * 1.2 + i * 10, 150 + i * 40]], 5, INK); g.restore(); };
/** a smoke curl / smoke ring (t 0..1 life), 300 x 400; ring true = a cartoon ring */
export const fxSmokeSh = (p, t = 0, ring = false, s = 1) => { const g = p.g, a = Math.sin(Math.PI * Math.min(1, t)); if (a <= 0.01) return; g.save(); g.globalAlpha = 0.75 * a;
  if (ring) { const pts = ellPts(150, 330 - 220 * t, 40 + 50 * t, 22 + 24 * t); pts.push(pts[0]); p.stroke(pts, 14 - 5 * t, "rgba(120,130,150,0.6)"); p.stroke(pts, 9 - 4 * t, "rgba(232,236,244,0.95)"); }
  else { const pts = []; for (let i = 0; i <= 16; i++) { const u2 = i / 16; pts.push([150 + s * 40 * Math.sin(u2 * 5 + t * 6) * u2, 380 - 340 * u2 * (0.4 + 0.6 * t)]); } p.stroke(pts, 14, "rgba(225,230,240,0.85)"); p.stroke(pts, 5, "rgba(255,255,255,0.8)"); }
  g.restore(); };
/** brown dust cloud (Kathmandu), t phase; 600 x 400 */
export const fxDustSh = (p, t = 0, k = 1) => { const g = p.g; g.save(); g.globalAlpha = 0.8 * k;
  for (let i = 0; i < 12; i++) { const x = 60 + 480 * rndSh(i, 5) + 30 * Math.sin(t * 6.283 + i), y = 120 + 220 * rndSh(i, 6) - 20 * t, r = 50 + 50 * rndSh(i, 7);
    p.ell(x, y, r, r * 0.75, `rgba(${170 + 20 * rndSh(i, 8)},${140 + 10 * rndSh(i, 9)},100,0.55)`, 0); }
  g.restore(); };
/** wind-blown snow streaks layer (screen card 540 x 960), t loops 0..1 */
export const fxSnowSh = (p, t = 0, n = 70, k = 1) => { const g = p.g; g.save(); g.lineCap = "round";
  for (let i = 0; i < n; i++) { const sp = 0.6 + 0.8 * rndSh(i, 11), x = ((rndSh(i, 12) + t * sp * 2) % 1) * 640 - 50, y = ((rndSh(i, 13) + t * sp * 0.6) % 1) * 1000 - 20, L = 10 + 26 * sp, w = 1.6 + 2.2 * rndSh(i, 14);
    g.globalAlpha = k * (0.35 + 0.5 * rndSh(i, 15)); g.strokeStyle = "#f2f6ff"; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x - L, y - L * 0.25); g.stroke(); }
  g.restore(); };
/** a small heart (hug) 200 x 200, k 0..1 life */
export const fxHeartSh = (p, k = 0) => { if (k <= 0 || k >= 1) return; const g = p.g, a = Math.sin(Math.PI * k), s = 0.6 + 0.5 * k; g.save(); g.globalAlpha = a; g.translate(100, 110 - 50 * k); g.scale(s, s);
  g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(-60, -10, -40, -60, 0, -30); g.bezierCurveTo(40, -60, 60, -10, 0, 30); g.fillStyle = "#ff5a7a"; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.restore(); };
/** wind gust lines (whiny wind), 500 x 300, t 0..1 */
export const fxGustSh = (p, t = 0) => { const g = p.g, a = Math.sin(Math.PI * Math.min(1, t)); g.save(); g.globalAlpha = a;
  for (let i = 0; i < 4; i++) { const y = 70 + i * 50, x0 = -100 + 560 * t + 30 * i; const pts = []; for (let k = 0; k <= 12; k++) pts.push([x0 + k * 18, y + 6 * Math.sin(k * 0.8 + i)]); p.stroke(pts, 5, "rgba(240,248,255,0.9)");
    p.arc(x0 + 220, y - 12, 16, 14, 270, 520, 5, "rgba(240,248,255,0.9)"); } g.restore(); };
/** a soft sparkle (tag glint), t 0..1, 400 x 400 */
export const fxSparkSh = (p, t = 0) => { const g = p.g, a = Math.sin(Math.PI * Math.min(1, t)), r = 150 * (0.6 + 0.4 * a); if (a <= 0) return; g.save(); g.globalAlpha = a;
  const gr = g.createRadialGradient(200, 200, 0, 200, 200, 120); gr.addColorStop(0, "rgba(255,250,220,0.9)"); gr.addColorStop(0.25, "rgba(255,240,190,0.35)"); gr.addColorStop(1, "rgba(255,240,190,0)"); g.fillStyle = gr; g.fillRect(0, 0, 400, 400);
  g.translate(200, 200); g.rotate(t * 0.8); g.fillStyle = "rgba(255,255,240,0.95)";
  for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(6, -8, r * 0.12, 0); g.quadraticCurveTo(6, 8, 0, 0); g.closePath(); g.fill(); g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(-6, -8, -r * 0.12, 0); g.lineTo(0, 0); g.closePath(); g.fill(); }
  g.restore(); };
/** a sparkle burst (install), t 0..1, 400 x 400 */
export const fxStarsSh = (p, t = 0) => { const g = p.g, a = t < 0.2 ? t / 0.2 : Math.pow(1 - (t - 0.2) / 0.8, 1.4); g.save(); g.globalAlpha = a;
  for (let i = 0; i < 10; i++) { const an = i * 0.628, r = 60 + 120 * t, x = 200 + r * Math.cos(an), y = 200 + r * Math.sin(an), s = 14 * (1 - 0.5 * t);
    p.poly([[x, y - s * 2], [x + s * 0.5, y - s * 0.5], [x + s * 2, y], [x + s * 0.5, y + s * 0.5], [x, y + s * 2], [x - s * 0.5, y + s * 0.5], [x - s * 2, y], [x - s * 0.5, y - s * 0.5]], i % 2 ? "#ffe26a" : "#7ad8ff", 2); }
  g.restore(); };
POSES.holdOutLSh = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.2 * c.T.a - 24 * c.u, S[1] + 0.28 * c.HH], [c.tcx - 1.2 * c.T.a - 60 * c.u, S[1] + 0.14 * c.HH]], front: false }, { pts: c.hang(1, 0), front: false }]; };
/** a breath / mask-fog puff card (300 x 300), k 0..1 life */
export const fxBreathSh = (p, k = 0, s = 1) => breathSh(p, 80, 190, 2.6, k, s);
// ================= "आज फेरि किन?" (road-khanne) cast, Nepali comedy rant; appended after sherpa.js (same module scope:
// bodyFront, seatedP, armMixBs, handsBs, foreBs, hatchC, sweat, curve, shade, mix, INK, FACE, POSES, topiBs, sariKh, glassesKh,
// earringsKh, hairBack, txtKh, drawPuffP ...). Suffix Rd on every name.
// Rules (scripts/road-khanne.md): roast the habit, never a party/office/person; generic crews (plain vests, no logos), no plates.
const rndRd = (i, s = 1) => { const x = Math.sin(i * 53.7 + s * 17.3) * 43758.5453; return x - Math.floor(x); };
const WHITE_RD = "#F4F3EF";
const txtRd = (g, s, x, y, px, col, stroke = null, sw = 0, align = "center", weight = "bold") => txtKh(g, s, x, y, px, col, stroke, sw, align, weight);
const lerpRd = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const DIRT_RD = "rgba(150,108,62,";

// ---------- faces ----------
FACE.shoutRd = { eye: ["dot", "dot"], brow: [8, -3], mouth: "O" };
FACE.fedRd = { eye: ["lid", "lid"], brow: [6, -2], mouth: "frown" };
FACE.sighRd = { eye: ["lid", "lid"], brow: [-4, 3], mouth: "wave" };
FACE.flatRd = { eye: ["lid", "lid"], brow: [1, 1], mouth: "dash" };
FACE.sideRd = { eye: ["lid", "lid"], brow: [4, -7], mouth: "dash" };
FACE.askRd = { eye: ["dot", "dot"], brow: [-7, -5], mouth: "o" };
FACE.gulpRd = { eye: ["squeeze", "squeeze"], brow: [-5, -5], mouth: "O" };
FACE.coughRd = { eye: ["squeeze", "squeeze"], brow: [-6, -6], mouth: "teeth" };
FACE.proudRd = { eye: ["happy", "happy"], brow: [-4, -6], mouth: "smileWide" };
FACE.hopeRd = { eye: ["dot", "dot"], brow: [-6, -7], mouth: "smile" };
FACE.shockRd = { eye: ["shock", "shock"], brow: [-8, -8], mouth: "O" };
FACE.panicRd = { eye: ["shock", "shock"], brow: [-6, 2], mouth: "teeth" };
FACE.digRd = { eye: ["squeeze", "squeeze"], brow: [5, -3], mouth: "teeth" };
FACE.workRd = { eye: ["dot", "dot"], brow: [3, -2], mouth: "dash" };
FACE.glareRd = { eye: ["lid", "lid"], brow: [8, -2], mouth: "frown" };
FACE.blankRd = { eye: ["dot", "dot"], brow: [0, 0], mouth: "dash" };
FACE.shrugRd = { eye: ["dot", "dot"], brow: [-7, -7], mouth: "wave" };
FACE.happyRd = { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" };
FACE.smugRd = { eye: ["lid", "lid"], brow: [2, -6], mouth: "grin" };
FACE.squintRd = { eye: ["slit", "slit"], brow: [6, 2], mouth: "o" };
FACE.sleepyRd = { eye: ["lid", "lid"], brow: [0, 0], mouth: "smile" };
FACE.bowRd = { eye: ["happy", "happy"], brow: [-2, -2], mouth: "smile" };
FACE.scrubRd = { eye: ["happy", "happy"], brow: [-2, -1], mouth: "o" };

// ---------- arm poses ----------
/** both hands on the scooter grips (x ±150 at y 640 on the card) */
POSES.gripRd = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.15 * c.T.a + 14 * c.u), S[1] + 0.3 * c.HH], [300 + s * 195, 600]], front: false }; });
/** right arm thrown up beside the head (fed up) */
POSES.upRd = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.25 * c.T.a + 30 * c.u, S[1] - 0.25 * c.HH], [c.tcx + 1.05 * c.T.a + 44 * c.u, c.crown + 0.05 * c.HH]], front: false }]; };
/** left hand on the left grip, right arm up */
POSES.gripUpRd = (c) => [POSES.gripRd(c)[0], POSES.upRd(c)[1]];
/** palms up at the chest (asking) */
POSES.palmsRd = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.2 * c.T.a + 18 * c.u), S[1] + 0.36 * c.HH], [c.tcx + s * (1.15 * c.T.a + 36 * c.u), S[1] + 0.16 * c.HH]], front: false }; });
/** shrug: elbows out, palms up at shoulder height */
POSES.shrugRd = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.35 * c.T.a + 22 * c.u), S[1] + 0.2 * c.HH], [c.tcx + s * (1.35 * c.T.a + 46 * c.u), S[1] - 0.12 * c.HH]], front: false }; });
/** fists on the hips */
POSES.hipsRd = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.3 * c.T.a + 24 * c.u), S[1] + 0.28 * c.HH], [c.tcx + s * 1.02 * c.T.a, c.torsoBot - 0.22 * c.HH]], front: false }; });
/** carrying a long pipe across the chest, both hands under it */
POSES.carryRd = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.1 * c.T.a + 8 * c.u), S[1] + 0.42 * c.HH], [c.tcx + s * 0.62 * c.T.a, c.chin + 0.36 * c.HH]], front: true }; });
/** left hand at the ear (phone) */
POSES.earRd = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.25 * c.T.a - 16 * c.u, S[1] + 0.12 * c.HH], [300 - 0.5 * c.W + 6 * c.u, c.hc + 0.12 * c.HH]], front: false }, { pts: c.hang(1, 0), front: false }]; };
/** right hand up beside the shoulder (two fingers) */
POSES.twoRd = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.28 * c.T.a + 24 * c.u, S[1] + 0.22 * c.HH], [c.tcx + 1.28 * c.T.a + 30 * c.u, S[1] - 0.3 * c.HH]], front: false }]; };
POSES.earTwoRd = (c) => [POSES.earRd(c)[0], POSES.twoRd(c)[1]];
/** namaste: palms together at the chest */
POSES.namasteRd = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.05 * c.T.a + 4 * c.u), S[1] + 0.34 * c.HH], [c.tcx + s * 3 * c.u, c.chin + 0.22 * c.HH]], front: true }; });
/** knocking: right fist out to the side at chest height */
POSES.knockRd = (c) => { const S = c.sh(1), k = c.wv ?? 0; return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.25 * c.T.a + (26 + 6 * k) * c.u, S[1] + 0.12 * c.HH], [c.tcx + 1.25 * c.T.a + (58 + 14 * k) * c.u, S[1] - 0.02 * c.HH]], front: false }]; };
/** scrub: both hands low in front (washing on a stone), wv -1..1 rubs left/right */
POSES.scrubRd = (c) => [-1, 1].map((s) => { const S = c.sh(s), w = (c.wv ?? 0) * 18 * c.u; return { pts: [S, [c.tcx + s * (1.05 * c.T.a + 8 * c.u) + w * 0.5, S[1] + 0.4 * c.HH], [c.tcx + s * 0.4 * c.T.a + w, c.torsoBot + 0.12 * c.HH]], front: true }; });
/** wave (right) */
POSES.waveRd = (c) => { const S = c.sh(1), w = c.wv ?? 0; return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.18 * c.T.a + 18 * c.u, S[1] - 0.2 * c.HH], [c.tcx + 1.1 * c.T.a + (28 + 16 * w) * c.u, S[1] - 0.66 * c.HH]], front: false }]; };
/** sprinkle: right hand out in front, low (feeding fish), left holds the packet at the chest */
POSES.feedRd = (c) => { const L = c.sh(-1), R = c.sh(1), w = c.wv ?? 0; return [{ pts: [L, [c.tcx - 1.1 * c.T.a - 8 * c.u, L[1] + 0.4 * c.HH], [c.tcx - 0.5 * c.T.a, c.chin + 0.38 * c.HH]], front: true },
  { pts: [R, [c.tcx + 1.2 * c.T.a + 20 * c.u, R[1] + 0.3 * c.HH], [c.tcx + 1.2 * c.T.a + (44 + 6 * w) * c.u, R[1] + (0.36 + 0.05 * w) * c.HH]], front: false }]; };

// ---------- the narrator: Curious Manche (dhaka topi, blue jacket, mascot brow) ----------
const OUT_NRD = { jacket: "#2f56b0", pants: "#2a3048", boots: INK, skin: WHITE_RD, hat: "hair", hair: "#1a1412", hairCut: 0.3, ref: true, build: "refBs", vol: true };
const jacketRd = (p, c, col) => { const { tcx, T, chin, HH, u, torsoBot, tp } = c;
  p.clip(tp, () => { p.stroke([[tcx, chin + 0.05 * HH], [tcx, torsoBot]], 2.6 * u, shade(col, 0.55));
    p.band([[tcx - 1.4 * T.a, torsoBot - 0.05 * HH], [tcx + 1.4 * T.a, torsoBot - 0.05 * HH]], shade(col, 0.72), 0.08 * HH, 0);
    for (const s of [-1, 1]) p.poly([[tcx + s * 0.22 * T.a, torsoBot - 0.42 * HH], [tcx + s * 0.62 * T.a, torsoBot - 0.42 * HH], [tcx + s * 0.62 * T.a, torsoBot - 0.26 * HH], [tcx + s * 0.22 * T.a, torsoBot - 0.26 * HH]], shade(col, 0.84), 1.6 * u);
    hatchC(p, tp, "rgba(10,20,60,0.14)", 9, 0.75, 1.4); });
  // collar + a red scarf knot (channel colour)
  p.poly([[tcx - 0.62 * T.a, chin - 0.08 * HH], [tcx - 0.08 * T.a, chin + 0.16 * HH], [tcx - 0.2 * T.a, chin - 0.12 * HH]], shade(col, 0.88), 2.2 * u);
  p.poly([[tcx + 0.62 * T.a, chin - 0.08 * HH], [tcx + 0.08 * T.a, chin + 0.16 * HH], [tcx + 0.2 * T.a, chin - 0.12 * HH]], shade(col, 0.88), 2.2 * u);
  p.ell(tcx, chin + 0.06 * HH, 9 * u, 7 * u, "#d8343a", 2 * u); };
/** brown dust over a closed shape (k 0..1) + specks */
const dustOnRd = (p, pts, k, seed, n = 14, box = null) => { if (k <= 0.01) return; p.clip(pts, () => { const g = p.g; g.fillStyle = DIRT_RD + (0.62 * k).toFixed(3) + ")"; g.fillRect(0, 0, 1200, 1200);
  if (box) for (let i = 0; i < n; i++) p.ell(box[0] + rndRd(i, seed) * box[2], box[1] + rndRd(i, seed + 1) * box[3], 4 + 9 * rndRd(i, seed + 2), 3 + 6 * rndRd(i, seed + 3), DIRT_RD + (0.5 * k).toFixed(3) + ")", 0); }); };

/** the scooter (front view, character-ified: headlight eyes + grille mouth), drawn over the rider. st.sc = { eyes: "ok"|"tired"|"wide"|"squeeze", mouth: "smile"|"flat"|"teeth"|"O", look, dirt, wob, puff } */
const scooterRd = (p, sc = {}) => { const g = p.g; g.save(); g.translate(300, 975); g.scale(1.3, 1.12); g.translate(-300, -975); scooterInRd(p, sc); g.restore(); };
const scooterInRd = (p, sc = {}) => { const g = p.g, d = sc.dirt ?? 0, body = mix("#3fb8a4", "#a88a5e", 0.62 * d), dk = shade(body, 0.72), cx = 300 + (sc.wob ?? 0) * 4;
  // tyre + hub
  p.ell(cx, 912, 44, 64, "#23232a", 5); p.ell(cx - 10, 900, 10, 30, "rgba(255,255,255,0.12)", 0); p.ell(cx, 930, 20, 26, "#9aa0a8", 3);
  // fork + fender
  p.band([[cx, 860], [cx, 660]], "#5a6068", 24, 4);
  const fen = [[cx - 56, 905], [cx - 52, 862], [cx - 30, 835], [cx, 828], [cx + 30, 835], [cx + 52, 862], [cx + 56, 905], [cx + 40, 900], [cx + 36, 868], [cx, 852], [cx - 36, 868], [cx - 40, 900]];
  p.poly(fen, body, 4);
  // leg-shield (apron) with the grille mouth
  const ap = [[cx - 112, 690], [cx - 104, 668], [cx + 104, 668], [cx + 112, 690], [cx + 98, 840], [cx + 62, 870], [cx - 62, 870], [cx - 98, 840]];
  p.poly(ap, body, 5); p.clip(ap, () => { p.band([[cx - 60, 668], [cx - 70, 870]], "rgba(255,255,255,0.18)", 18, 0); p.band([[cx + 80, 668], [cx + 86, 870]], "rgba(0,0,0,0.14)", 28, 0); hatchC(p, ap, "rgba(0,40,30,0.12)", 9, 0.7, 1.4); });
  p.stroke([[cx - 104, 700], [cx + 104, 700]], 3, dk);
  const m = sc.mouth ?? "smile", my = 790;
  if (m === "smile") { p.arc(cx, my - 22, 44, 30, 20, 160, 6); }
  else if (m === "flat") { p.stroke([[cx - 38, my], [cx + 38, my]], 6); }
  else if (m === "teeth") { const t = [[cx - 50, my - 18], [cx + 50, my - 18], [cx + 44, my + 14], [cx - 44, my + 14]]; p.poly(t, "#f8f6ee", 5); for (let i = -3; i <= 3; i++) p.stroke([[cx + i * 13, my - 18], [cx + i * 12, my + 14]], 3); p.stroke([[cx - 48, my - 2], [cx + 48, my - 2]], 3); }
  else if (m === "O") { p.ell(cx, my, 22, 26, "#5a1a22", 5); }
  else if (m === "wave") { const pts = []; for (let i = 0; i <= 12; i++) pts.push([cx - 40 + i * 6.6, my + 6 * Math.sin(i * 1.3)]); p.stroke(pts, 6); }
  // handlebar + grips + mirrors + indicators
  for (const s of [-1, 1]) { p.stroke([[cx + s * 112, 640], [cx + s * 150, 560]], 6, "#3a3e46"); p.ell(cx + s * 154, 548, 26, 18, "#c8d8e8", 5, 0, 360, s * 14); p.ell(cx + s * 148, 543, 10, 6, "rgba(255,255,255,0.8)", 0, 0, 360, s * 14); }
  p.band([[cx - 160, 642], [cx + 160, 642]], "#4a4e56", 14, 4); for (const s of [-1, 1]) p.band([[cx + s * 132, 642], [cx + s * 168, 642]], "#1e1e24", 18, 4);
  // headset cowl + headlight eyes
  const cw = [[cx - 78, 662], [cx - 84, 618], [cx - 60, 584], [cx, 572], [cx + 60, 584], [cx + 84, 618], [cx + 78, 662]];
  p.poly(cw, body, 5); p.clip(cw, () => p.band([[cx - 70, 600], [cx - 50, 662]], "rgba(255,255,255,0.2)", 16, 0));
  for (const s of [-1, 1]) p.ell(cx + s * 94, 650, 12, 9, "#f29a2a", 3);
  const E = sc.eyes ?? "ok", lk = sc.look ?? 0;
  for (const s of [-1, 1]) { const ex = cx + s * 34, ey = 622, R = E === "wide" ? 30 : 25;
    p.ell(ex, ey, R + 4, R + 4, "#c8ccd2", 4); p.ell(ex, ey, R, R, "#fffbe8", 0);
    if (E === "squeeze") { p.stroke([[ex - 16, ey - 10], [ex + 8 * s, ey], [ex - 16, ey + 10]].map((q) => [s > 0 ? q[0] : 2 * ex - q[0], q[1]]), 6); continue; }
    const pr = E === "wide" ? 9 : 12; p.ell(ex + 8 * lk, ey + (E === "tired" ? 6 : 0), pr, pr, "#1b1420", 0); p.ell(ex + 8 * lk - 3, ey - 4, 3.4, 3.4, "#ffffff", 0);
    if (E === "tired") { p.poly([[ex - R - 3, ey - R - 3], [ex + R + 3, ey - R - 3], [ex + R + 3, ey - 2], [ex - R - 3, ey + 2]], body, 0); p.stroke([[ex - R, ey], [ex + R, ey - 2]], 5); }
    // a lit glow
    if (sc.lit) { g.save(); g.globalAlpha = 0.35 * sc.lit; p.ell(ex, ey, R * 1.6, R * 1.6, "#fff4b0", 0); g.restore(); } }
  // brows (scooter acting)
  if (E === "wide") for (const s of [-1, 1]) p.arc(cx + s * 34, 584, 18, 6, 200, 340, 6);
  if (E === "tired") for (const s of [-1, 1]) p.stroke([[cx + s * 18, 588], [cx + s * 52, 592]], 6);
  // dust on the scooter + a cracked mirror when dirty
  if (d > 0.05) { for (let i = 0; i < 18; i++) p.ell(cx - 100 + 200 * rndRd(i, 31), 680 + 180 * rndRd(i, 32), 5 + 10 * rndRd(i, 33), 4 + 6 * rndRd(i, 34), DIRT_RD + (0.5 * d).toFixed(2) + ")", 0);
    if (d > 0.6) { p.stroke([[cx + 150, 536], [cx + 158, 550], [cx + 150, 558]], 2.4); } } };

/** st: { scooter (bool), sc (scooter state), mode stand|sit, L, R, wv, expr, blink, look, facing, tilt, headTilt, back, squash, dirt, sweat, packet, sprinkle } */
export const drawNarrRd = (p, st = {}) => { const o = OUT_NRD, g = p.g, sq = st.squash ?? 0, dirt = st.dirt ?? 0;
  if (sq) { g.save(); g.translate(300, 975); g.scale(1 + 0.06 * sq, 1 - 0.06 * sq); g.translate(-300, -975); }
  const A = st.tilt ?? 0;
  const defArms = st.scooter ? ["gripRd", "gripRd", 1] : ["hang", "hang", 0];
  const body = () => bodyFront(p, o, { mode: st.mode === "sit" ? "sit" : "stand", lift: 40, seed: 9101, expr: st.expr ?? "fedRd", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0,
    tilt: A, headTilt: st.headTilt ?? 0, back: !!st.back, armFn: armMixBs(st.L ?? defArms, st.R ?? defArms, st.wv ?? 0),
    behind: (c) => {},
    front: (c) => { jacketRd(p, c, o.jacket); dustOnRd(p, c.tp, dirt, 5, 12, [c.tcx - 1.3 * c.T.a, c.chin, 2.6 * c.T.a, c.torsoBot - c.chin]); },
    afterHead: (c) => { const u = c.u, L = c.arms[0]?.pts[2], R = c.arms[1]?.pts[2];
      if (st.scooter) { p.rot = null; scooterRd(p, st.sc ?? {}); }
      p.rot = A ? [A * Math.PI / 180, 300, c.hipY] : null;
      if (st.packet && L) { const x = L[0] + 4 * u, y = L[1] - 10 * u; p.poly([[x - 16 * u, y - 22 * u], [x + 16 * u, y - 22 * u], [x + 18 * u, y + 20 * u], [x - 18 * u, y + 20 * u]], "#f2c23a", 2.4 * u);
        p.ell(x, y, 9 * u, 6 * u, "#f28a2a", 1.6 * u, 0, 360, 0); p.ell(x - 2 * u, y - 1 * u, 3 * u, 2 * u, "#1a1420", 0); p.stroke([[x - 14 * u, y - 14 * u], [x + 14 * u, y - 14 * u]], 1.6 * u, "#a87a10"); }
      if (st.sprinkle && R) for (let i = 0; i < 7; i++) { const t = ((st.sprinkle * 3 + i / 7) % 1); p.dot(R[0] + (8 + 10 * rndRd(i, 3)) * u * (0.4 + t), R[1] + (6 + 60 * t) * u, 2.4 * u, "#c87a2a"); }
      handsBs(p, c);
      // a dust ring round the hat brim at full dirt
      p.rot = null; },
    headExtra: (c) => { const { cx, crown, HH, W, u, hp } = c;
      if (st.back) { hairBack(p, c, o.hair, false); dustOnRd(p, hp, dirt * 0.9, 7); topiBs(p, c, "#2a2440"); return; }
      dustOnRd(p, hp, dirt * 0.95, 7, 10, [cx - 0.5 * W, crown, W, HH]);
      topiBs(p, c, "#2a2440"); if (dirt > 0.05) { p.g.save(); p.g.globalAlpha = 0.5 * dirt; topiBs(p, c, "#8a6a42"); p.g.restore(); }
      if (st.sweat) sweat(p, c, st.sweat); } });
  if (st.mode === "sit") seatedP(p, o, seatLegBs(o), 0.2, body); else body();
  if (sq) g.restore(); };
/** the scooter alone (parked), same drawing */
export const drawScooterRd = (p, sc = {}) => scooterRd(p, sc);

// ---------- road crews: plain coloured vests + hard hats, no logos ----------
const CREW_RD = { b: { vest: "#2f7ae0", hat: "#2f7ae0", trim: "#cfe6ff" }, y: { vest: "#f2c21a", hat: "#f2c21a", trim: "#fff6c8" }, g: { vest: "#8a8f98", hat: "#b8bcc4", trim: "#e8eaee" } };
const SHIRT_RD = ["#e8e2d0", "#7a4a3a", "#3a4a6a", "#5a7a4a"];
const vestRd = (p, c, cr) => { const { tcx, T, chin, HH, u, torsoBot, tp } = c, C = CREW_RD[cr];
  for (const s of [-1, 1]) { const v = [[tcx + s * 0.18 * T.a, chin - 0.02 * HH], [tcx + s * 0.92 * T.a, chin + 0.05 * HH], [tcx + s * 1.06 * T.a, torsoBot - 0.05 * HH], [tcx + s * 0.18 * T.a, torsoBot + 0.02 * HH]];
    p.poly(v, C.vest, 2.6 * u); p.clip(v, () => { for (const y of [0.42, 0.62]) p.band([[tcx - 1.4 * T.a, chin + y * HH], [tcx + 1.4 * T.a, chin + y * HH]], C.trim, 0.05 * HH, 0); hatchC(p, v, "rgba(0,0,0,0.12)", 8, 0.7, 1.3); }); } };
const hardHatRd = (p, c, col) => { const { cx, crown, HH, u, W } = c, yb = crown + 0.26 * HH;
  const pts = []; for (let i = 0; i <= 20; i++) { const a = Math.PI + (i / 20) * Math.PI; pts.push([cx + 0.5 * W * Math.cos(a), yb + 0.36 * HH * Math.sin(a)]); }
  p.poly(pts, col, 3.4 * u); p.clip(pts, () => { p.band([[cx, crown - 0.12 * HH], [cx, yb]], shade(col, 0.85), 12 * u, 0); p.ell(cx - 0.2 * W, crown + 0.1 * HH, 0.1 * W, 0.06 * HH, "rgba(255,255,255,0.45)", 0); });
  p.poly([[cx - 0.6 * W, yb - 0.02 * HH], [cx + 0.6 * W, yb - 0.02 * HH], [cx + 0.56 * W, yb + 0.06 * HH], [cx - 0.56 * W, yb + 0.06 * HH]], shade(col, 0.9), 3.2 * u); };
/** tool line + both hands on it (arms built from the tool), s = side (+1 screen right) */
const toolArmsRd = (c, Ht, B, hA, hB) => { const H1 = lerpRd(Ht, B, hA), H2 = lerpRd(Ht, B, hB);
  const mk = (side, H) => { const S = c.sh(side), m = lerpRd(S, H, 0.5); return { pts: [S, [m[0] + side * 26 * c.u, m[1] + 10 * c.u], H], front: true }; };
  const sR = H1[0] > H2[0] ? 1 : -1; c.arms[sR > 0 ? 1 : 0] = mk(1, sR > 0 ? H1 : H2); c.arms[sR > 0 ? 0 : 1] = mk(-1, sR > 0 ? H2 : H1); };
/** shovel geometry: k 0 lifted -> 1 pushed in; s side */
const shovelGeoRd = (c, k, s) => { const tc = c.tcx; return { Ht: [tc + s * (-40 + 30 * (1 - k)) , c.chin + (120 - 40 * (1 - k)) * c.u / 3], B: [tc + s * (150 + 25 * (1 - k)), 988 - 95 * (1 - k)] }; };
const pickGeoRd = (c, k) => { const tc = c.tcx, a0 = { H: [tc + 140, c.crown + 90], T: [tc + 205, c.crown - 30] }, a1 = { H: [tc + 70, c.torsoBot - 30], T: [tc + 160, 978] };
  return { Ht: lerpRd(a0.H, a1.H, k), B: lerpRd(a0.T, a1.T, k) }; };
const drawShovelRd = (p, Ht, B, u, load = 0) => { const dx = B[0] - Ht[0], dy = B[1] - Ht[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  p.band([Ht, lerpRd(Ht, B, 0.82)], "#a8743a", 7 * u, 2 * u, "round"); p.band([[Ht[0] - nx * 12 * u, Ht[1] - ny * 12 * u], [Ht[0] + nx * 12 * u, Ht[1] + ny * 12 * u]], "#3a3a40", 6 * u, 2 * u, "round");
  const b0 = lerpRd(Ht, B, 0.8), bw = 22 * u; const bl = [[b0[0] - nx * bw * 0.6, b0[1] - ny * bw * 0.6], [b0[0] + nx * bw * 0.6, b0[1] + ny * bw * 0.6], [B[0] + nx * bw, B[1] + ny * bw], [B[0] + ux * 10 * u, B[1] + uy * 10 * u], [B[0] - nx * bw, B[1] - ny * bw]];
  p.poly(bl, "#8a929c", 2.6 * u); p.stroke([lerpRd(bl[0], bl[1], 0.5), [B[0], B[1]]], 1.6 * u, "rgba(255,255,255,0.5)");
  if (load > 0) { const cx = B[0] - ux * 18 * u, cy = B[1] - uy * 18 * u - 10 * u; p.ell(cx, cy, 26 * u * load, 14 * u * load, "#7a5a3a", 2.4 * u); p.ell(cx - 6 * u, cy - 4 * u, 8 * u * load, 4 * u * load, "#a07a52", 0); } };
const drawPickRd = (p, Ht, B, u) => { const dx = B[0] - Ht[0], dy = B[1] - Ht[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  p.band([Ht, B], "#a8743a", 7 * u, 2 * u, "round"); const h0 = lerpRd(Ht, B, 0.96);
  p.poly([[h0[0] - nx * 44 * u, h0[1] - ny * 44 * u + 8 * u], [h0[0] - nx * 6 * u - ux * 6 * u, h0[1] - ny * 6 * u - uy * 6 * u], [h0[0] + nx * 6 * u - ux * 6 * u, h0[1] + ny * 6 * u - uy * 6 * u], [h0[0] + nx * 40 * u, h0[1] + ny * 40 * u - 4 * u], [h0[0] + nx * 6 * u + ux * 6 * u, h0[1] + ny * 6 * u + uy * 6 * u], [h0[0] - nx * 6 * u + ux * 6 * u, h0[1] - ny * 6 * u + uy * 6 * u]], "#6a7078", 2.6 * u); };
const kettleRd = (p, x, y, u) => { p.ell(x, y + 4 * u, 22 * u, 18 * u, "#c8ccd2", 2.6 * u); p.ell(x - 6 * u, y - 2 * u, 7 * u, 5 * u, "rgba(255,255,255,0.6)", 0); p.poly([[x + 18 * u, y], [x + 40 * u, y - 14 * u], [x + 42 * u, y - 10 * u], [x + 22 * u, y + 8 * u]], "#c8ccd2", 2.2 * u);
  p.arc(x, y - 16 * u, 16 * u, 12 * u, 180, 360, 3 * u); p.ell(x, y - 13 * u, 6 * u, 3 * u, "#8a8e96", 1.6 * u); };
/** st: { crew b|y|g, v, pose: hang|dig|pick|carry|shrug|hips|kettle|fill, k (action 0..1), load, side, expr, blink, look, facing, tilt, headTilt, squash, wv } */
export const drawWorkerRd = (p, st = {}) => { const cr = st.crew ?? "b", v = st.v ?? 0, C = CREW_RD[cr], g = p.g, sq = st.squash ?? 0;
  const o = { jacket: SHIRT_RD[(v + (cr === "y" ? 1 : cr === "g" ? 2 : 0)) % 4], pants: ["#3a3a4a", "#4a3a2e", "#2a3048"][v % 3], boots: INK, skin: WHITE_RD, hat: "hair", hair: "#1a1412", hairCut: 0.3, ref: true,
    build: v % 2 ? "refBsStout" : "refBs", vol: true, moustache: v % 2 ? "#1a1412" : null };
  if (sq) { g.save(); g.translate(300, 975); g.scale(1 + 0.06 * sq, 1 - 0.06 * sq); g.translate(-300, -975); }
  const pose = st.pose ?? "hang", k = st.k ?? 0, s = st.side ?? -1, A = st.tilt ?? 0;
  let geo = null;
  const armFn = (ctx) => { const c = { ...ctx, sh: (side) => [ctx.tcx + side * 0.85 * ctx.T.a, ctx.chin + 0.12 * ctx.HH] };
    if (pose === "dig" || pose === "fill") { geo = shovelGeoRd(c, k, s); toolArmsRd(c, geo.Ht, geo.B, 0.06, 0.42); ctx.arms[0] = c.arms[0]; ctx.arms[1] = c.arms[1]; return; }
    if (pose === "pick") { geo = pickGeoRd(c, k); toolArmsRd(c, geo.Ht, geo.B, 0.02, 0.22); ctx.arms[0] = c.arms[0]; ctx.arms[1] = c.arms[1]; return; }
    const P = { carry: "carryRd", shrug: "shrugRd", hips: "hipsRd", kettle: "hang" }[pose] ?? "hang";
    armMixBs(st.L ?? [P, P, 1], st.R ?? (pose === "kettle" ? ["hang", "carryRd", 1] : [P, P, 1]), st.wv ?? 0)(ctx); };
  bodyFront(p, o, { mode: "stand", lift: 40, seed: 9200 + v * 7 + (cr === "y" ? 31 : cr === "g" ? 57 : 0), expr: st.expr ?? "workRd", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0,
    tilt: A, headTilt: st.headTilt ?? 0, armFn,
    front: (c) => { vestRd(p, c, cr); },
    afterHead: (c) => { const u = c.u; p.rot = A ? [A * Math.PI / 180, 300, c.hipY] : null;
      if (geo && (pose === "dig" || pose === "fill")) drawShovelRd(p, geo.Ht, geo.B, u, st.load ?? 0);
      if (geo && pose === "pick") drawPickRd(p, geo.Ht, geo.B, u);
      if (pose === "carry" && st.pipe !== false) { const y = c.chin + 0.33 * c.HH; p.band([[c.tcx - 290, y + 6], [c.tcx + 290, y - 6]], "#2f6ad8", 34, 3.4 * u); p.band([[c.tcx - 290, y - 4], [c.tcx + 290, y - 16]], "rgba(255,255,255,0.3)", 7, 0);
        p.ell(c.tcx - 292, y + 6, 8, 17, "#1a3a80", 2.4 * u); }
      if (pose === "kettle") { const R = c.arms[1]?.pts[2]; if (R) kettleRd(p, R[0] + 4 * u, R[1] + 16 * u, u); }
      handsBs(p, c); p.rot = null; },
    headExtra: (c) => { hardHatRd(p, c, C.hat); if (st.sweat) sweat(p, c, st.sweat); } });
  if (sq) g.restore(); };

// ---------- ठेकेदार दाइ: white shirt, many-pocket khaki vest, gold chain, sunglasses, phone at the ear, two fingers up ----------
const OUT_CTRRD = { jacket: "#f4f2ec", pants: "#3a3a4a", boots: INK, skin: WHITE_RD, hat: "hair", hair: "#141012", hairCut: 0.28, ref: true, build: "refBsStout", vol: true, moustache: "#141012" };
/** st: { L, R, two (0..1 fingers up), expr, blink, look, headTilt, glint, talk } */
export const drawContractorRd = (p, st = {}) => { const o = OUT_CTRRD;
  bodyFront(p, o, { mode: "stand", lift: 40, seed: 9301, expr: st.expr ?? "smugRd", blink: 0, look: st.look ?? 0, facing: st.facing ?? 0, tilt: 0, headTilt: st.headTilt ?? 0,
    armFn: armMixBs(st.L ?? ["earRd", "earRd", 1], st.R ?? ["hang", "twoRd", st.two ?? 0], 0),
    front: (c) => { const { tcx, T, chin, HH, u, torsoBot } = c;
      for (const s of [-1, 1]) { const v = [[tcx + s * 0.2 * T.a, chin - 0.02 * HH], [tcx + s * 0.95 * T.a, chin + 0.05 * HH], [tcx + s * 1.08 * T.a, torsoBot - 0.02 * HH], [tcx + s * 0.2 * T.a, torsoBot + 0.04 * HH]];
        p.poly(v, "#b89a62", 2.6 * u); p.clip(v, () => hatchC(p, v, "rgba(60,40,10,0.16)", 7, 0.8, 1.3));
        for (const [yy, w] of [[0.28, 0.42], [0.56, 0.5], [0.8, 0.46]]) { const x0 = tcx + s * 0.3 * T.a, x1 = tcx + s * (0.3 + w) * T.a, y0 = chin + yy * HH; p.poly([[x0, y0], [x1, y0], [x1, y0 + 0.14 * HH], [x0, y0 + 0.14 * HH]], "#a8884e", 1.8 * u); p.stroke([[x0, y0 + 0.04 * HH], [x1, y0 + 0.04 * HH]], 1.4 * u, "#7a5a28"); } }
      p.arc(tcx, chin + 0.02 * HH, 0.32 * T.a, 0.2 * HH, 15, 165, 3 * u, "#e8b83a"); p.ell(tcx, chin + 0.22 * HH, 6 * u, 6 * u, "#e8b83a", 1.6 * u);
      p.stroke([[tcx + 0.62 * T.a, chin + 0.3 * HH], [tcx + 0.66 * T.a, chin + 0.42 * HH]], 3 * u, "#2a5ad8"); },
    afterHead: (c) => { const u = c.u, L = c.arms[0]?.pts[2], R = c.arms[1]?.pts[2], { hc, W } = c;
      // sunglasses over the eyes
      for (const s of [-1, 1]) { const x = 300 + s * 13 * u; p.poly([[x - 15 * u, hc - 9 * u], [x + 15 * u, hc - 9 * u], [x + 13 * u, hc + 8 * u], [x - 11 * u, hc + 10 * u]], "#1a1a22", 2.6 * u);
        p.stroke([[x - 8 * u, hc - 4 * u], [x - 2 * u, hc - 6 * u]], 2.4 * u, `rgba(255,255,255,${0.55 + 0.4 * (st.glint ?? 0)})`); }
      p.stroke([[300 - 2 * u, hc - 6 * u], [300 + 2 * u, hc - 6 * u]], 3 * u); for (const s of [-1, 1]) p.stroke([[300 + s * 28 * u, hc - 7 * u], [300 + s * 0.48 * W, hc - 4 * u]], 2.6 * u);
      if (L) { p.poly([[L[0] - 7 * u, L[1] - 24 * u], [L[0] + 7 * u, L[1] - 24 * u], [L[0] + 8 * u, L[1] + 14 * u], [L[0] - 6 * u, L[1] + 14 * u]], "#22222c", 2 * u); }
      if (R) { const f = st.two ?? 0; if (f > 0.5) for (const [dx, a] of [[-6, -0.3], [6, 0.25]]) { const x = R[0] + dx * u, y = R[1] - 4 * u; p.band([[x, y], [x + Math.sin(a) * 30 * u, y - 32 * u]], WHITE_RD, 8 * u, 2.6 * u, "round"); } }
      handsBs(p, c); } });
};

// ---------- the "क्षमा" board: an A-frame roadworks sign that ages into the tole's elder ----------
/** st: { age 0..1 (paint fades, rust), cob 0..1 (cobwebs), old 0..1 (topi, glasses, beard, cane pop in), blink, tilt, nod } */
export const drawBoardRd = (p, st = {}) => { const g = p.g, age = st.age ?? 0, cob = st.cob ?? 0, old = st.old ?? 0;
  const fade = (c) => mix(c, "#c8bca4", 0.55 * age);
  g.save(); g.translate(300, 975); g.rotate((st.tilt ?? 0) * Math.PI / 180); g.translate(-300, -975);
  // legs (A-frame) + cross bar, red/white stripes
  for (const s of [-1, 1]) { const leg = [[300 + s * 190, 440], [300 + s * 226, 440], [300 + s * 262, 975], [300 + s * 222, 975]];
    p.poly(leg, fade("#f4f2ec"), 4); p.clip(leg, () => { for (let i = 0; i < 9; i++) p.band([[300 + s * 150, 470 + i * 60], [300 + s * 300, 430 + i * 60]], fade("#d8343a"), 22, 0); }); }
  p.band([[110, 860], [490, 860]], fade("#3a3a40"), 14, 3);
  // the panel
  const pn = [[70, 300], [530, 300], [530, 720], [70, 720]];
  p.poly(pn, fade("#f2b81a"), 7); p.clip(pn, () => {
    // diagonal hazard band on top
    for (let i = -2; i < 12; i++) p.poly([[70 + i * 48, 300], [70 + i * 48 + 24, 300], [70 + i * 48 - 16, 352], [70 + i * 48 - 40, 352]], fade("#1a1a20"), 0);
    // pictogram: a little digger-man (generic)
    const px = 118, py = 500; p.ell(px, py - 46, 14, 14, fade("#1a1a20"), 0); p.band([[px, py - 30], [px + 6, py + 30]], fade("#1a1a20"), 14, 0, "round");
    p.band([[px + 6, py + 30], [px - 18, py + 74]], fade("#1a1a20"), 12, 0, "round"); p.band([[px + 6, py + 30], [px + 26, py + 74]], fade("#1a1a20"), 12, 0, "round");
    p.band([[px - 2, py - 10], [px + 50, py + 30]], fade("#1a1a20"), 10, 0, "round"); p.band([[px + 30, py - 20], [px + 70, py + 70]], fade("#1a1a20"), 7, 0, "round"); p.ell(px + 34, py + 78, 30, 10, fade("#1a1a20"), 0, 180, 360);
    txtRd(g, "काम हुँदैछ", 360, 430, 60, fade("#1a1a20"));
    txtRd(g, "असुविधाका लागि", 362, 526, 42, fade("#c8202e"));
    txtRd(g, "क्षमा", 362, 616, 80, fade("#c8202e"));
    // age: rust spots, peeling, dust
    if (age > 0.05) { for (let i = 0; i < 26; i++) { const x = 80 + 440 * rndRd(i, 51), y = 310 + 400 * rndRd(i, 52), r = (6 + 22 * rndRd(i, 53)) * age; p.ell(x, y, r, r * 0.7, `rgba(140,70,30,${0.55 * age})`, 0); }
      g.fillStyle = `rgba(120,96,70,${0.25 * age})`; g.fillRect(70, 300, 460, 420); }
  });
  // cobwebs in the corners
  if (cob > 0.02) { g.save(); g.globalAlpha = Math.min(1, cob * 1.3); for (const [x, y, sx, sy] of [[70, 300, 1, 1], [530, 300, -1, 1], [530, 720, -1, -1]]) { for (let i = 1; i <= 4; i++) p.arc(x, y, i * 22, i * 22, sy > 0 ? (sx > 0 ? 0 : 90) : (sx > 0 ? 270 : 180), sy > 0 ? (sx > 0 ? 90 : 180) : (sx > 0 ? 360 : 270), 1.6, "rgba(250,250,250,0.9)");
      for (let a = 0; a <= 90; a += 30) { const r = a * Math.PI / 180; p.stroke([[x, y], [x + sx * 96 * Math.cos(r), y + sy * 96 * Math.sin(r)]], 1.6, "rgba(250,250,250,0.9)"); } }
    // a small spider
    p.stroke([[480, 300], [470, 300 + 120 * cob]], 1.4, "rgba(240,240,240,0.9)"); p.ell(470, 306 + 120 * cob, 7, 6, "#1a1a20", 0); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.stroke([[470, 306 + 120 * cob], [470 + s * 14, 296 + 120 * cob + i * 7]], 1.6);
    g.restore(); }
  // the elder: topi on top, glasses + sleepy eyes on the hazard band, a long white beard, a cane
  if (old > 0.01) { const k = Math.min(1, old), sc = 0.6 + 0.4 * k;
    // beard hanging from the panel bottom
    g.save(); g.translate(300, 715); g.scale(sc, sc); const bd = [[-150, 0], [150, 0], [130, 90], [70, 190], [0, 250], [-70, 190], [-130, 90]];
    p.poly(bd, "#f6f4ee", 5); p.clip(bd, () => { for (let i = -6; i <= 6; i++) p.stroke([[i * 22, 10], [i * 16, 230 - Math.abs(i) * 14]], 2, "rgba(150,150,160,0.45)"); });
    // moustache
    for (const s of [-1, 1]) p.poly([[0, -6], [s * 60, -14], [s * 120, 10], [s * 80, 26], [s * 20, 12]], "#f6f4ee", 4); g.restore();
    // eyes + round glasses + bushy white brows (on the hazard band)
    g.save(); g.translate(300, 330); g.scale(sc, sc);
    for (const s of [-1, 1]) { const x = s * 62; p.ell(x, 0, 36, 36, "#fbfaf4", 8); const bl = st.blink ?? 0; if (bl > 0.5) p.stroke([[x - 18, 2], [x + 18, 2]], 7); else { p.ell(x + 4, 6, 11, 11, "#1b1420", 0); p.poly([[x - 34, -30], [x + 34, -30], [x + 34, -2], [x - 34, -4]], "#fbfaf4", 0); p.stroke([[x - 30, -3], [x + 30, -1]], 6); p.ell(x, 0, 36, 36, null, 8); }
      p.poly([[x - 40, -46], [x + 36, -50], [x + 30, -34], [x - 34, -32]], "#f6f4ee", 3); }
    p.stroke([[-28, 0], [28, 0]], 5); g.restore();
    // dhaka topi on the top edge
    g.save(); g.translate(300, 300); g.scale(sc, sc); const tp = [[-120, 0], [120, 4], [104, -70], [-96, -82]]; p.poly(tp, "#2a2440", 0);
    p.clip(tp, () => { const cols = ["#d4483c", "#e2b33c", "#f2ecdf", "#2f7a5a"]; for (let j = 0; j < 4; j++) for (let i = 0; i < 18; i++) { const x = -130 + i * 15 + (j % 2) * 7, y = -10 - j * 17; p.poly([[x, y], [x + 7, y - 12], [x + 14, y]], cols[(i + j) % 4], 0); } });
    p.poly(tp, null, 5); g.restore();
    // a walking cane leaning on the right leg
    if (k > 0.3) { const ck = Math.min(1, (k - 0.3) / 0.7); g.save(); g.globalAlpha = ck; p.band([[560, 975], [520, 560]], "#7a4a26", 14, 4, "round"); p.arc(500, 560, 22, 22, 180, 360, 14, "#7a4a26"); p.arc(500, 560, 22, 22, 180, 360, 3); g.restore(); } }
  g.restore(); };

// ---------- the kid who bows to the board ----------
const OUT_KIDRD = { jacket: "#f4f2ec", pants: "#2a4a8a", boots: INK, skin: WHITE_RD, hat: "hair", hair: "#1a1412", hairCut: 0.3, ref: true, build: "kidBs", vol: true };
export const drawKidRd = (p, st = {}) => { bodyFront(p, OUT_KIDRD, { mode: "stand", lift: 30, seed: 9401, expr: st.expr ?? "bowRd", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0, tilt: st.tilt ?? 0, headTilt: st.headTilt ?? 0,
  armFn: armMixBs(st.L ?? ["hang", "namasteRd", st.k ?? 0], st.R ?? ["hang", "namasteRd", st.k ?? 0], 0),
  front: (c) => { const { tcx, T, chin, HH, u } = c; p.poly([[tcx - 0.1 * T.a, chin], [tcx + 0.1 * T.a, chin], [tcx + 0.06 * T.a, chin + 0.4 * HH], [tcx, chin + 0.46 * HH], [tcx - 0.06 * T.a, chin + 0.4 * HH]], "#2a4a8a", 1.8 * u); },
  behind: (c) => { const { tcx, T, chin, HH, u } = c; p.poly([[tcx - 1.15 * T.a, chin + 0.1 * HH], [tcx + 1.15 * T.a, chin + 0.1 * HH], [tcx + 1.2 * T.a, chin + 0.8 * HH], [tcx - 1.2 * T.a, chin + 0.8 * HH]], "#d8343a", 3 * u); },
  afterHead: (c) => { handsBs(p, c); } }); };

// ---------- Aama at the door: kahile's aunty drawing with grey hair + glasses ----------
export const drawAamaRd = (p, st = {}) => drawAuntyKh(p, { grey: true, bag: false, gl: 0.15, ...st });

// ---------- washer aunties by the pothole pond ----------
const OUT_WASHRD = [{ jacket: "#2f8a6a", dress: "#2f8a6a" }, { jacket: "#8a3ab0", dress: "#8a3ab0" }];
/** st: { v, L, R, wv, expr, blink, look, facing, cloth (col), slap 0..1 } */
export const drawWasherRd = (p, st = {}) => { const v = st.v ?? 0, o = { ...OUT_AUNTY, ...OUT_WASHRD[v % 2], hair: v ? "#2a1e1a" : "#3a2a22" };
  const body = () => bodyFront(p, o, { mode: "sit", lift: 40, seed: 9501 + v * 13, expr: st.expr ?? "scrubRd", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0, tilt: st.tilt ?? 0, headTilt: st.headTilt ?? 0,
    armFn: armMixBs(st.L ?? ["scrubRd", "scrubRd", 1], st.R ?? ["scrubRd", "scrubRd", 1], st.wv ?? 0),
    behind: (c) => p.ell(c.tcx + 0.4 * c.W, c.crown + 0.42 * c.HH, 20 * c.u, 18 * c.u, o.hair, 3 * c.u),
    front: (c) => sariKh(p, c),
    afterHead: (c) => { const u = c.u, L = c.arms[0]?.pts[2], R = c.arms[1]?.pts[2];
      if (st.cloth && L && R && (st.R?.[1] ?? "scrubRd") === "scrubRd") { const x = (L[0] + R[0]) / 2, y = (L[1] + R[1]) / 2 + 4 * u, cl = [[x - 40 * u, y - 10 * u], [x + 38 * u, y - 14 * u], [x + 44 * u, y + 12 * u], [x - 36 * u, y + 16 * u]];
        p.poly(cl, st.cloth, 2.4 * u); p.clip(cl, () => { for (let i = -4; i <= 4; i++) p.stroke([[x + i * 10 * u, y - 16 * u], [x + i * 10 * u + 4 * u, y + 18 * u]], 1.4 * u, "rgba(255,255,255,0.35)"); });
        for (let i = 0; i < 4; i++) { const t = (st.wv ?? 0) * 0.5 + i * 0.25; p.ell(x - 30 * u + i * 20 * u, y - 18 * u - 6 * u * Math.abs(Math.sin(t * 3)), 5 * u, 5 * u, "rgba(255,255,255,0.85)", 1.4 * u); } }
      handsBs(p, c); },
    headExtra: (c) => { earringsKh(p, c, "#e8b83a"); const { cx, hc, u } = c; p.dot(cx, hc - 14 * u, 3.2 * u, "#c8202e"); } });
  seatedP(p, o, seatLegBs(o), 0.2, body); };

// ---------- fish (300 x 220): size 0..1 grows the belly + fins; expr happy|gasp ----------
export const drawFishRd = (p, st = {}) => { const g = p.g, col = st.col ?? "#f28a2a", gs = st.expr === "gasp", t = st.t ?? 0;
  g.save(); g.translate(150, 112); g.rotate(st.rot ?? 0); const sx = 1 + 0.25 * (st.fat ?? 0);
  const tail = [[-70 * sx, 0], [-118 * sx, -40 + 8 * Math.sin(t * 6)], [-106 * sx, 0], [-118 * sx, 40 + 8 * Math.sin(t * 6)]]; p.poly(tail, shade(col, 0.85), 5);
  p.ell(0, 0, 84 * sx, 56 + 6 * (st.fat ?? 0), col, 6); p.clip(ellPtsRd(0, 0, 84 * sx, 56), () => { p.ell(10, 30, 70 * sx, 26, mix(col, "#ffffff", 0.55), 0); for (let i = 0; i < 3; i++) p.arc(-30 + i * 22, -6, 18, 26, -70, 70, 3, "rgba(120,40,0,0.35)"); });
  p.poly([[-10, -54], [20, -82], [36, -50]], shade(col, 0.85), 4);
  p.ell(44 * sx, -14, gs ? 20 : 16, gs ? 20 : 16, "#ffffff", 4); p.ell(48 * sx, -14, gs ? 6 : 8, gs ? 6 : 8, "#1b1420", 0);
  if (gs) p.ell(72 * sx, 18, 10, 13, "#5a1a22", 4); else p.arc(64 * sx, 10, 12, 8, 20, 160, 4);
  g.restore(); };
const ellPtsRd = (cx, cy, rx, ry) => { const pts = []; for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); } return pts; };

// ---------- wall calendar with a big year (400 x 520); flip 0..1 = the page lifting away; yr Devanagari ----------
export const drawYearCalRd = (p, yr, next = null, flip = 0) => { const g = p.g;
  const page = (y, k) => { g.save(); if (k > 0) { g.translate(200, 60); g.scale(1, Math.max(0.02, 1 - k)); g.translate(-200, -60); g.globalAlpha = 1 - 0.3 * k; }
    p.poly([[20, 60], [380, 60], [380, 500], [20, 500]], "#fbf6ea", 6); p.poly([[20, 60], [380, 60], [380, 190], [20, 190]], "#c8283a", 6);
    txtRd(g, "साल", 200, 98, 40, "#ffe8c0"); txtRd(g, y, 200, 152, 78, "#ffffff");
    for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) txtRd(g, "०१२३४५६७८९"[(r * 6 + c) % 10], 60 + c * 56, 232 + r * 54, 30, "#3a3040");
    g.restore(); };
  if (next) page(next, 0); page(yr, flip);
  for (const x of [110, 290]) { p.ell(x, 58, 9, 9, "#a8acb4", 3); p.stroke([[x, 40], [x, 64]], 4); } };
/** a flying month page (240 x 260) */
export const drawPageRd = (p, label) => { const g = p.g; p.poly([[20, 30], [220, 30], [220, 240], [20, 240]], "#fbf6ea", 5); p.poly([[20, 30], [220, 30], [220, 92], [20, 92]], "#c8283a", 5);
  txtRd(g, label, 120, 62, 40, "#ffffff"); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) p.ell(52 + c * 46, 128 + r * 38, 10, 8, "#c8c0b0", 0); };

// ---------- road FX ----------
/** cracks spreading from a bite point (flat, 600 x 600): k 0..1 */
export const drawCrackRd = (p, k = 1, seed = 1) => { if (k <= 0) return;
  // a broken-pitch hole: jagged dark hole, a ring of lifted slabs, branching hairline cracks
  const crack = (x0, y0, a, L, w, depth) => { const pts = [[x0, y0]]; let x = x0, y = y0; for (let i = 1; i <= 6; i++) { const aa = a + 0.55 * (rndRd(i + depth * 13, seed + x0 % 7) - 0.5); x += Math.cos(aa) * L / 6; y += Math.sin(aa) * L / 6; pts.push([x, y]); }
    p.stroke(pts, w, "#08080b"); if (depth < 2) { const m = pts[3]; crack(m[0], m[1], a + (rndRd(depth + 3, seed + 5) > 0.5 ? 0.7 : -0.7), L * 0.5, w * 0.6, depth + 1); } };
  for (let j = 0; j < 11; j++) { const a = j / 11 * Math.PI * 2 + 0.4 * rndRd(j, seed), r0 = 70 * k; crack(300 + Math.cos(a) * r0 * 1.3, 300 + Math.sin(a) * r0, a, (70 + 150 * rndRd(j, seed + 1)) * k, 6.5 - 2 * k, 0); }
  const hl = []; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, r = (62 + 30 * rndRd(i, seed + 9)) * k * (i % 2 ? 0.82 : 1); hl.push([300 + r * Math.cos(a) * 1.35, 300 + r * Math.sin(a)]); }
  p.poly(hl.map((q) => [300 + (q[0] - 300) * 1.25, 300 + (q[1] - 300) * 1.25]), "#2c2c32", 5);
  p.poly(hl, "#1a120c", 6); p.poly(hl.map((q) => [300 + (q[0] - 300) * 0.62, 310 + (q[1] - 300) * 0.5]), "#5a4028", 0); };
/** an asphalt chunk (120 x 120) */
export const drawChunkRd = (p, v = 0) => { const pts = []; for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = 34 + 22 * rndRd(i, v); pts.push([60 + r * Math.cos(a), 60 + r * Math.sin(a)]); }
  p.poly(pts, "#1e1e22", 5); p.poly(pts.slice(0, 4).map((q) => [q[0] * 0.8 + 12, q[1] * 0.8 + 12]), "#3a3a42", 0); };
/** a dirt clump flung off a shovel (160 x 160) */
export const drawClodRd = (p, t = 0) => { const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - Math.max(0, t - 0.6) / 0.4);
  for (let i = 0; i < 6; i++) p.ell(80 + 40 * (rndRd(i, 9) - 0.5) * (1 + t), 80 + 40 * (rndRd(i, 10) - 0.5) * (1 + t), 16 + 10 * rndRd(i, 11), 12 + 8 * rndRd(i, 12), i % 2 ? "#7a5a3a" : "#a07a52", 3); g.restore(); };
/** a dusty brown puff (inked) */
export const drawDustRd = (p, t = 0, seed = 1) => drawPuffP(p, t, "#c8a878", seed);
/** "?" pop (240 x 300) */
export const drawQRd = (p, k = 1) => { const g = p.g; g.save(); g.translate(120, 170); g.scale(k, k); g.translate(-120, -170); drawQ(p, 120, 150, 230, "#ffd23a"); g.restore(); };
/** speed / skid lines (500 x 300) */
export const drawSkidRd = (p, t = 0) => { const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - t); for (let i = 0; i < 6; i++) { const y = 40 + i * 44, x0 = 40 + 60 * rndRd(i, 2); p.stroke([[x0, y], [x0 + 260 + 120 * t, y]], 7); } g.restore(); };
/** rain streaks (540 x 960 screen card) */
export const drawRainRd = (p, ph = 0, n = 120) => drawRainFm(p, ph, n);
/** a ripple ring (flat, 400 x 400) */
export const drawRippleRd = (p, t = 0) => { const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - t); p.ell(200, 200, 40 + 150 * t, 40 + 150 * t, null, 6 - 4 * t); g.restore(); };
/** water sheen card for the pond (flat, 800 x 800): ripples ph loops, level 0..1, shadow 0..1 (roller) */
export const drawPondRd = (p, st = {}) => { const g = p.g, lv = st.level ?? 1, sh = st.shadow ?? 0, rain = st.rain ?? 0;
  const pts = []; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, r = 380 * (0.86 + 0.1 * Math.sin(a * 3 + 1) + 0.04 * Math.sin(a * 7)); pts.push([400 + r * Math.cos(a), 400 + r * Math.sin(a) * 0.98]); }
  const wcol = mix("#5a6a58", "#3f86b0", lv);
  p.poly(pts, wcol, 0); p.clip(pts, () => { const gr = g.createRadialGradient(330, 300, 20, 400, 400, 420); gr.addColorStop(0, "rgba(220,235,245,0.55)"); gr.addColorStop(1, "rgba(40,60,70,0.2)"); g.fillStyle = gr; g.fillRect(0, 0, 800, 800);
    for (let i = 0; i < 6; i++) { const y = 160 + i * 90; p.stroke([[120, y], [300, y - 6], [520, y + 4], [690, y - 4]], 4, "rgba(255,255,255,0.18)"); }
    if (rain > 0) for (let i = 0; i < 26; i++) { const t = ((st.ph ?? 0) * 2 + rndRd(i, 61)) % 1, x = 100 + 600 * rndRd(i, 62), y = 100 + 600 * rndRd(i, 63); g.save(); g.globalAlpha = rain * (1 - t); p.ell(x, y, 10 + 40 * t, 7 + 28 * t, null, 3); g.restore(); }
    if (sh > 0) { g.fillStyle = `rgba(20,24,30,${0.55 * sh})`; g.fillRect(0, 0, 800, 120 + 680 * sh); } });
  p.poly(pts, null, 7); };
/** a strip of laundry (flat) floating / hanging: 300 x 120 */
export const drawLaundryRd = (p, col = "#e8467e") => { p.poly([[20, 30], [280, 20], [270, 100], [30, 104]], col, 4); for (let i = 0; i < 6; i++) p.stroke([[50 + i * 40, 30], [54 + i * 40, 100]], 2, "rgba(255,255,255,0.4)"); };
/** a little ribbon stand "नयाँ पिच" (600 x 600) */
export const drawRibbonRd = (p, cut = 0) => { const g = p.g;
  for (const x of [60, 540]) { p.band([[x, 590], [x, 250]], "#c8c4bc", 14, 3); p.ell(x, 244, 16, 16, "#e8b83a", 3); }
  const sag = 60, pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20; pts.push([60 + 480 * t, 270 + sag * 4 * t * (1 - t)]); }
  if (cut < 0.5) p.line(pts, "#d8203a", 22); else { p.line(pts.slice(0, 9).map((q, i) => [q[0], q[1] + i * 6]), "#d8203a", 22); p.line(pts.slice(12).map((q, i) => [q[0], q[1] + (8 - i) * 6]), "#d8203a", 22); }
  // marigold garland + the label board
  for (let i = 0; i <= 12; i++) { const t = i / 12; p.ell(60 + 480 * t, 300 + 70 * 4 * t * (1 - t), 14, 14, i % 2 ? "#f2a21a" : "#f2c83a", 2); }
  p.poly([[180, 90], [420, 90], [420, 210], [180, 210]], "#fbf6ea", 6); txtRd(g, "नयाँ पिच", 300, 152, 62, "#1a1a20"); p.stroke([[300, 210], [300, 268]], 4); };
/** an inked "skid" smoke puff (grey) */
export const drawSmokeRd = (p, t = 0, seed = 2) => drawPuffP(p, t, "#d8d4cc", seed);
/** steam / squash poof when the roller flattens the pond (white) */
export const drawSteamRd = (p, t = 0, seed = 4) => drawPuffP(p, t, "#f4f6f8", seed);
// ================= "दशैँको पैसा कहाँ गयो?" (dashain-paisa) cast, Nepali comedy skit; appended after road.js (same module scope:
// bodyFront, seatedP, seatLegBs, armMixBs, handsBs, foreBs, hatchC, sweat, curve, shade, mix, INK, FACE, POSES, BUILD, topiBs,
// sariKh, glassesKh, earringsKh, jacketRd, palmBs, txtKh, drawPuffP ...). Suffix Ds on every name.
// Rules (scripts/dashain-paisa.md): mom is lovable and smart (sweet smile that never drops), never mean or greedy-looking;
// relatives generic (red tika, jamara, plate with notes only); cartoon notes with big painted numbers, no real banknote art.
const rndDs = (i, s = 1) => { const x = Math.sin(i * 47.3 + s * 13.1) * 43758.5453; return x - Math.floor(x); };
const WHITE_DS = "#F4F3EF";
const txtDs = (g, s, x, y, px, col, stroke = null, sw = 0, align = "center", weight = "bold") => txtKh(g, s, x, y, px, col, stroke, sw, align, weight);
export const npDs = (n) => String(n).replace(/[0-9]/g, (d) => "०१२३४५६७८९"[+d]);
const rrDs = (p, x, y, w, h, r, fill, ol = 0, col = INK) => { const g = p.g; g.save(); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); } if (ol) { g.lineWidth = ol; g.strokeStyle = col; g.stroke(); } g.restore(); };
BUILD.teenDs = { a: 144, torso: 0.8, legs: 0.72, tw: 0.84 };

// ---------- faces ----------
FACE.sparkDs = { eye: ["dot", "dot"], brow: [-8, -8], mouth: "grin" };
FACE.proudDs = { eye: ["happy", "happy"], brow: [-5, -6], mouth: "grin" };
FACE.blankDs = { eye: ["dot", "dot"], brow: [0, 0], mouth: "dash" };
FACE.sideDs = { eye: ["lid", "lid"], brow: [4, -7], mouth: "dash" };
FACE.betrayDs = { eye: ["lid", "lid"], brow: [-3, 4], mouth: "frown" };
FACE.hopeDs = { eye: ["dot", "dot"], brow: [-7, -8], mouth: "smile" };
FACE.askDs = { eye: ["dot", "dot"], brow: [-7, -8], mouth: "o" };
FACE.jawDs = { eye: ["shock", "shock"], brow: [-8, -8], mouth: "O" };
FACE.sighDs = { eye: ["dash", "dash"], brow: [-3, 4], mouth: "wave" };
FACE.softDs = { eye: ["happy", "happy"], brow: [-2, -1], mouth: "smile" };
FACE.shrugDs = { eye: ["dot", "dot"], brow: [-7, -7], mouth: "wave" };
FACE.sweetDs = { eye: ["happy", "happy"], brow: [-4, -3], mouth: "smileWide" };
FACE.sweetTalkDs = { eye: ["happy", "happy"], brow: [-4, -3], mouth: "O" };
FACE.mamaDs = { eye: ["happy", "happy"], brow: [-4, -5], mouth: "grin" };
FACE.mamaTalkDs = { eye: ["happy", "happy"], brow: [-4, -5], mouth: "laugh" };
FACE.annoySweetDs = { eye: ["lid", "lid"], brow: [5, -3], mouth: "smirk" };
FACE.annoyTalkDs = { eye: ["lid", "lid"], brow: [5, -3], mouth: "o" };
FACE.sternDs = { eye: ["lid", "lid"], brow: [8, -1], mouth: "frown" };
FACE.sternTalkDs = { eye: ["lid", "lid"], brow: [8, -1], mouth: "O" };
FACE.calmDs = { eye: ["lid", "lid"], brow: [-1, -2], mouth: "smile" };
FACE.smugDs = { eye: ["lid", "lid"], brow: [2, -7], mouth: "smirk" };
FACE.winkDs = { eye: ["happy", "dot"], brow: [3, -8], mouth: "smirk" };
FACE.sleepDs = { eye: ["dash", "dash"], brow: [0, 0], mouth: "o" };
FACE.swingDs = { eye: ["happy", "happy"], brow: [-5, -5], mouth: "laugh" };

// ---------- arm poses (index 0 = card left, 1 = card right; reaches go to card right, flip the card to reach left) ----------
POSES.reachDs = (c) => { const S = c.sh(1), w = c.wv ?? 0; return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.15 * c.T.a + (14 + 4 * w) * c.u, S[1] + 0.1 * c.HH], [c.tcx + 1.18 * c.T.a + (34 + 8 * w) * c.u, S[1] - 0.02 * c.HH]], front: false }]; };
POSES.tikaDs = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.18 * c.T.a + 16 * c.u, S[1] - 0.1 * c.HH], [c.tcx + 1.18 * c.T.a + 34 * c.u, S[1] - 0.44 * c.HH]], front: false }]; };
POSES.giveDs = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.15 * c.T.a + 14 * c.u, S[1] + 0.26 * c.HH], [c.tcx + 1.18 * c.T.a + 34 * c.u, S[1] + 0.12 * c.HH]], front: false }]; };
POSES.blessDs = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.15 * c.T.a + 14 * c.u, S[1] - 0.3 * c.HH], [c.tcx + 1.15 * c.T.a + 30 * c.u, S[1] - 0.7 * c.HH]], front: false }]; };
POSES.noteUpDs = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.2 * c.T.a + 22 * c.u, S[1] - 0.02 * c.HH], [c.tcx + 1.12 * c.T.a + 26 * c.u, S[1] - 0.5 * c.HH]], front: false }]; };
POSES.fanDs = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.16 * c.T.a + 14 * c.u), S[1] + 0.3 * c.HH], [c.tcx + s * 0.4 * c.T.a, c.chin + 0.18 * c.HH]], front: true }; });
POSES.palmDs = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.2 * c.T.a + 16 * c.u, S[1] + 0.36 * c.HH], [c.tcx + 1.1 * c.T.a + 40 * c.u, S[1] + 0.26 * c.HH]], front: false }]; };
POSES.lapDs = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.12 * c.T.a + 8 * c.u), S[1] + 0.4 * c.HH], [c.tcx + s * 0.55 * c.T.a, c.torsoBot - 0.02 * c.HH]], front: true }; });
POSES.calcDs = (c) => { const L = c.sh(-1), R = c.sh(1), w = c.wv ?? 0; return [{ pts: [L, [c.tcx - 1.1 * c.T.a - 8 * c.u, L[1] + 0.42 * c.HH], [c.tcx - 0.42 * c.T.a, c.chin + 0.52 * c.HH]], front: true },
  { pts: [R, [c.tcx + 1.1 * c.T.a + 8 * c.u, R[1] + 0.34 * c.HH], [c.tcx + (0.08 + 0.12 * w) * c.T.a, c.chin + (0.36 + 0.06 * Math.abs(w)) * c.HH]], front: true }]; };
POSES.scrollDs = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.18 * c.T.a + 16 * c.u), S[1] + 0.28 * c.HH], [c.tcx + s * 0.75 * c.T.a, c.chin + 0.2 * c.HH]], front: true }; });
POSES.ropeDs = (c) => [-1, 1].map((s) => { const S = c.sh(s); return { pts: [S, [c.tcx + s * (1.2 * c.T.a + 12 * c.u), S[1] - 0.2 * c.HH], [c.tcx + s * (0.95 * c.T.a + 10 * c.u), S[1] - 0.62 * c.HH]], front: false }; });

// ---------- props ----------
const NOTE_COL_DS = { 500: ["#e8894a", "#a8501e", "#ffe0b8"], 1000: ["#7a74d8", "#3e3a96", "#e2dcff"], 100: ["#4aa86a", "#246a3a", "#d8f2c8"] };
/** a cartoon note centred at (x, y), width w (canvas units), angle a. v = 500 | 1000. (no real banknote art: a painted hill + sun + big number) */
let MIRROR_DS = false;
/** notes drawn on a flipped card: counter-mirror so the numerals read right */
export const withMirrorDs = (fn) => (p) => { MIRROR_DS = true; try { fn(p); } finally { MIRROR_DS = false; } };
const noteAtDs = (p, x, y, w, v = 500, a = 0, face = null) => { const g = p.g, rot0 = p.rot; p.rot = null; g.save(); g.translate(x, y); g.rotate(a); if (MIRROR_DS) g.scale(-1, 1);
  const h = w * 0.5, [c0, c1, c2] = NOTE_COL_DS[v] ?? NOTE_COL_DS[500], k = w / 100;
  rrDs(p, -w / 2, -h / 2, w, h, 5 * k, c0, 3.4 * k);
  rrDs(p, -w / 2 + 6 * k, -h / 2 + 6 * k, w - 12 * k, h - 12 * k, 3 * k, null, 1.6 * k, c1);
  p.ell(-w * 0.2, h * 0.02, w * 0.17, h * 0.3, c2, 0);                                     // the oval window
  p.poly([[-w * 0.34, h * 0.2], [-w * 0.24, -h * 0.08], [-w * 0.17, h * 0.04], [-w * 0.1, -h * 0.14], [-w * 0.03, h * 0.2]], c1, 0); // hills
  p.ell(-w * 0.28, -h * 0.14, 4 * k, 4 * k, "#f6d24a", 0);
  if (!face) txtDs(g, npDs(v), w * 0.2, h * 0.02, (v >= 1000 ? 24 : 28) * k, "#fffaf0", c1, 5 * k);
  txtDs(g, npDs(v), -w * 0.4, -h * 0.32, 8 * k, c1);
  if (face) { const ey = h * 0.0, lk = face.look ?? 0;
    for (const s of [-1, 1]) { p.ell(w * 0.2 + s * 9 * k, ey - 3 * k, 6 * k, 7 * k, "#ffffff", 2 * k); p.dot(w * 0.2 + s * 9 * k + 2 * k * lk, ey - 2 * k, 2.8 * k); }
    if (face.wink) p.stroke([[w * 0.2 - 15 * k, ey - 3 * k], [w * 0.2 - 3 * k, ey - 3 * k]], 2.4 * k);
    p.arc(w * 0.2, ey + 9 * k, 8 * k, 5 * k, 15, 165, 2.6 * k); }
  g.restore(); p.rot = rot0; };
/** a fan of notes held at (x, y) */
const fanDs = (p, x, y, u, vals) => { const n = vals.length; vals.forEach((v, i) => noteAtDs(p, x + (i - (n - 1) / 2) * 6 * u, y - 10 * u, 46 * u, v, -0.5 + (i - (n - 1) / 2) * 0.32)); };
/** red rice tika on the forehead (+ a wet glint) */
const tikaDs = (p, c, wet = 0) => { const { cx, hc, u, HH } = c, y = hc - 0.215 * HH, g = p.g;
  p.ell(cx, y, 8 * u, 8.5 * u, "#d8142a", 1.6 * u, 0, 360, 0);
  for (let i = 0; i < 9; i++) p.ell(cx - 5 * u + 10 * u * rndDs(i, 3), y - 5 * u + 10 * u * rndDs(i, 4), 1.4 * u, 0.9 * u, "#ffd0c0", 0, 0, 360, 60 * rndDs(i, 5));
  if (wet > 0) { g.save(); g.globalAlpha = 0.85 * wet; p.ell(cx - 3 * u, y - 4 * u, 2.6 * u, 4.2 * u, "#ffffff", 0, 0, 360, 20); p.dot(cx + 3 * u, y + 5 * u, 1.3 * u, "#ffffff"); g.restore(); } };
/** jamara tuft tucked above the right ear */
const jamaraTuftDs = (p, c, s = 1) => { const { cx, crown, HH, W, u } = c, x0 = cx + s * 0.4 * W, y0 = crown + 0.36 * HH;
  for (let i = 0; i < 9; i++) { const a = -1.9 + s * (0.25 + 0.09 * i), L = (34 + 14 * rndDs(i, 9)) * u; p.stroke(curve([x0, y0], [x0 + Math.cos(a) * L * 0.5 + s * 4 * u, y0 + Math.sin(a) * L * 0.55], [x0 + Math.cos(a) * L, y0 + Math.sin(a) * L]), 3.2 * u, INK);
    p.stroke(curve([x0, y0], [x0 + Math.cos(a) * L * 0.5 + s * 4 * u, y0 + Math.sin(a) * L * 0.55], [x0 + Math.cos(a) * L, y0 + Math.sin(a) * L]), 1.8 * u, i % 3 ? "#e8e05a" : "#c8d84a"); } };
/** a bunch of jamara held in an open palm / hand */
const jamaraBunchDs = (p, x, y, u, s = 1) => { for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + (i - 5) * 0.1, L = (40 + 16 * rndDs(i, 2)) * u, e = [x + Math.cos(a) * L, y + Math.sin(a) * L], m = [x + Math.cos(a) * L * 0.5 + 4 * u * Math.sin(i), y + Math.sin(a) * L * 0.5];
    p.stroke(curve([x, y], m, e), 3.6 * u, INK); p.stroke(curve([x, y], m, e), 2.2 * u, i % 3 ? "#e8e05a" : "#c8d84a"); } p.ell(x, y + 2 * u, 7 * u, 4 * u, "#d8c060", 1.6 * u); };
/** glass bangles at a wrist: hand H, elbow E */
const banglesDs = (p, H, E, u) => { const dx = H[0] - E[0], dy = H[1] - E[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, a = Math.atan2(uy, ux) * 180 / Math.PI;
  ["#d8142a", "#2f9a4a", "#e8b83a", "#d8142a"].forEach((col, i) => { const x = H[0] - ux * (9 + 3.2 * i) * u, y = H[1] - uy * (9 + 3.2 * i) * u; p.ell(x, y, 1.6 * u, 6 * u, col, 1.2 * u, 0, 360, a); }); };
/** an open white palm (fingers up) for close-ups, at (x, y), angle a */
const openPalmDs = (p, x, y, u, a = 0) => { const g = p.g, rot0 = p.rot; p.rot = null; g.save(); g.translate(x, y); g.rotate(a);
  for (let i = 0; i < 4; i++) { const fx = -7.5 * u + i * 5 * u; p.ell(fx, -13 * u - (i === 1 || i === 2 ? 2 * u : 0), 2.6 * u, 7 * u, WHITE_DS, 2 * u); }
  p.ell(-12 * u, -1 * u, 2.6 * u, 6 * u, WHITE_DS, 2 * u, 0, 360, -40); p.ell(0, -2 * u, 10 * u, 9 * u, WHITE_DS, 2.4 * u);
  p.stroke([[-6 * u, -4 * u], [5 * u, -2 * u]], 1.2 * u, "rgba(36,23,38,0.4)"); g.restore(); p.rot = rot0; };

// ---------- the narrator (Curious Manche): kid / teen / adult; red tika + jamara in every Dashain shot ----------
const OUT_MAN_DS = { kid: { jacket: "#2f56b0", pants: "#2a3048", boots: INK, skin: WHITE_DS, hat: "hair", hair: "#1a1412", hairCut: 0.3, ref: true, build: "kidBs", vol: true },
  teen: { jacket: "#2f56b0", pants: "#2a3048", boots: INK, skin: WHITE_DS, hat: "hair", hair: "#1a1412", hairCut: 0.3, ref: true, build: "teenDs", vol: true },
  adult: { jacket: "#2f56b0", pants: "#2a3048", boots: INK, skin: WHITE_DS, hat: "hair", hair: "#1a1412", hairCut: 0.3, ref: true, build: "refBs", vol: true } };
/** st: { age kid|teen|adult, L, R, wv, expr, blink, look, facing, tilt, headTilt, tika 0/1, wet 0..1, jamara 0/1, notes [..] (in the right/held hand), fan [..] (both hands),
 *        palm 0/1 (open right palm), bunch 0/1 (jamara in the palm), spark 0..1 (sparkle eyes), sweat, squash, kneel 0/1 } */
export const drawManDs = (p, st = {}) => { const age = st.age ?? "kid", o = OUT_MAN_DS[age], g = p.g, sq = st.squash ?? 0;
  if (sq) { g.save(); g.translate(300, 975); g.scale(1 + 0.06 * sq, 1 - 0.06 * sq); g.translate(-300, -975); }
  const body = () => bodyFront(p, o, { mode: "stand", lift: 40, seed: 9101, expr: st.expr ?? "sparkDs", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0,
    tilt: st.tilt ?? 0, headTilt: st.headTilt ?? 0, back: !!st.back, armFn: armMixBs(st.L ?? ["hang", "hang", 0], st.R ?? ["hang", "hang", 0], st.wv ?? 0),
    front: (c) => { jacketRd(p, c, o.jacket); },
    afterHead: (c) => { const u = c.u, L = c.arms[0]?.pts[2], R = c.arms[1]?.pts[2], E = c.arms[1]?.pts[1];
      foreBs(p, c);
      if (st.fan && L && R) fanDs(p, (L[0] + R[0]) / 2, (L[1] + R[1]) / 2, u, st.fan);
      if (st.notes && R) st.notes.forEach((v, i) => noteAtDs(p, R[0] + 6 * u + i * 5 * u, R[1] - 18 * u - i * 3 * u, 50 * u, v, -0.35 + i * 0.22));
      if (st.palm && R) openPalmDs(p, R[0] + 2 * u, R[1] - 2 * u, u * 1.05, 0.25);
      if (st.bunch && R) jamaraBunchDs(p, R[0] + 2 * u, R[1] - 8 * u, u * 0.8);
      if (!(st.palm && R)) handsBs(p, c); else { const H = c.arms[0]?.pts[2]; if (H) { p.dot(H[0], H[1], 7.8 * u, "rgba(236,230,220,0.55)"); p.dot(H[0], H[1], 5.8 * u); } }
      if (st.spark > 0) { const k = st.spark, cx = 300; for (const s of [-1, 1]) { const x = cx + s * 30 * u + 14 * u, y = c.hc - 0.12 * c.HH - 2 * u; g.save(); g.globalAlpha = k; g.fillStyle = "#fff6c0";
          g.beginPath(); const r = 9 * u * (0.7 + 0.3 * k); g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r); g.fill(); g.restore(); } } },
    headExtra: (c) => { if (st.back) { hairBack(p, c, o.hair, false); topiBs(p, c, "#2a2440"); return; }
      topiBs(p, c, "#2a2440"); if (st.tika !== 0) tikaDs(p, c, st.wet ?? 0); if (st.jamara !== 0) jamaraTuftDs(p, c, 1); if (st.sweat) sweat(p, c, st.sweat); } });
  body();
  if (sq) g.restore(); };

// ---------- Aama: festive sari + orange shawl, glasses on a chain, glass bangles; sweet smile that never drops ----------
const OUT_AAMA_DS = { jacket: "#c8205a", dress: "#c8205a", pants: "#2a2030", boots: INK, skin: WHITE_DS, hat: "hair", hair: "#2a1e1a", hairCut: 0.38, ref: true, build: "refBsStout", vol: true };
/** st: { mode sit|stand, L, R, wv, expr, blink, look, facing, headTilt, grey 0..1, gl (glasses slide), glint, notes [..] in the right hand, scroll 0/1, calc 0/1 (+ tap), point 0/1, bunch 0/1, tikaFing 0/1 } */
export const drawAamaDs = (p, st = {}) => { const gr = st.grey ?? 0, o = { ...OUT_AAMA_DS, hair: mix("#2a1e1a", "#c8c4bc", gr) }, g = p.g;
  const body = () => bodyFront(p, o, { mode: st.mode === "stand" ? "stand" : "sit", lift: 40, seed: 7201, expr: st.expr ?? "sweetDs", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0,
    tilt: st.tilt ?? 0, headTilt: st.headTilt ?? 0, armFn: armMixBs(st.L ?? ["lapDs", "lapDs", 0], st.R ?? ["lapDs", "lapDs", 0], st.wv ?? 0),
    behind: (c) => p.ell(c.tcx + 0.4 * c.W, c.crown + 0.42 * c.HH, 20 * c.u, 18 * c.u, o.hair, 3 * c.u),
    front: (c) => sariKh(p, c),
    afterHead: (c) => { foreBs(p, c); const u = c.u, A0 = c.arms[0], A1 = c.arms[1], L = A0?.pts[2], R = A1?.pts[2];
      if (st.calc && L) calcHeldDs(p, L[0] + 18 * u, L[1] - 20 * u, u);
      if (st.scroll && L && R) scrollHeldDs(p, L, R, u);
      if (st.notes && R) st.notes.forEach((v, i) => noteAtDs(p, R[0] - 6 * u + i * 4 * u, R[1] - 14 * u - i * 3 * u, 40 * u, v, 0.5 - i * 0.25));
      if (st.bunch && R) jamaraBunchDs(p, R[0], R[1] - 6 * u, u * 0.7);
      if (st.tikaFing && R) p.ell(R[0] + 3 * u, R[1] - 6 * u, 4 * u, 4 * u, "#d8142a", 1.4 * u);
      handsBs(p, c);
      for (const A of [A0, A1]) if (A) banglesDs(p, A.pts[2], A.pts[1], u);
      if (st.point && R) fingerKh(p, R[0], R[1], u, -0.35); },
    headExtra: (c) => { const { cx, crown, HH, W, u, hc } = c;
      if (gr > 0.05) for (let i = 0; i < 3; i++) p.stroke([[cx - 0.18 * W + i * 0.08 * W, crown + 0.02 * HH], [cx - 0.12 * W + i * 0.08 * W, crown + 0.22 * HH]], 2 * u, `rgba(240,240,236,${(0.6 * gr).toFixed(2)})`);
      p.ell(cx, hc - 0.29 * HH, 4.5 * u, 5.5 * u, "#d8142a", 1.2 * u);   // her own small tika
      earringsKh(p, c, "#e8b83a"); glassesKh(p, c, st.gl ?? 0.25, st.facing ?? 0, true, st.glint ?? 0); if (st.sweat) sweat(p, c, st.sweat); } });
  if (st.mode === "stand") body(); else seatedP(p, o, seatLegBs(o), 0.2, body); };
/** small calculator held at the chest */
const calcHeldDs = (p, x, y, u) => { rrDs(p, x - 22 * u, y - 32 * u, 44 * u, 62 * u, 5 * u, "#e8e0cc", 2.6 * u); rrDs(p, x - 17 * u, y - 27 * u, 34 * u, 13 * u, 2 * u, "#9ac8a0", 1.4 * u);
  for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) rrDs(p, x - 16 * u + k * 11.5 * u, y - 9 * u + r * 9 * u, 9 * u, 6.5 * u, 1.5 * u, r === 3 && k === 2 ? "#e8662a" : "#5a5a66", 0); };
/** scroll held by both hands (top roll), hanging down out of the card's sight (the long one is its own card) */
const scrollHeldDs = (p, L, R, u) => { const y = (L[1] + R[1]) / 2 - 4 * u; p.poly([[L[0] + 4 * u, y], [R[0] - 4 * u, y], [R[0] - 6 * u, y + 90 * u], [L[0] + 6 * u, y + 90 * u]], "#f6efd8", 2.4 * u);
  for (let i = 0; i < 6; i++) p.stroke([[L[0] + 14 * u, y + 16 * u + i * 12 * u], [R[0] - 14 * u - (i % 2) * 14 * u, y + 16 * u + i * 12 * u]], 2 * u, "rgba(60,40,30,0.45)");
  p.band([[L[0] - 4 * u, y], [R[0] + 4 * u, y]], "#e8d8a8", 8 * u, 2.2 * u, "round"); };
const fingerDsUnused = 0;

// ---------- Mama (daura-suruwal, cheerful) and Thulobuwa (black topi, coat, glasses, grey moustache) ----------
const OUT_ELD_DS = { mama: { jacket: "#f2ecdc", pants: "#f2ecdc", boots: INK, skin: WHITE_DS, hat: "hair", hair: "#1e1612", hairCut: 0.28, ref: true, build: "refBsStout", vol: true, moustache: "#2a1d18" },
  thulo: { jacket: "#3e4250", pants: "#f2ecdc", boots: INK, skin: WHITE_DS, hat: "hair", hair: "#c8c4bc", hairCut: 0.28, ref: true, build: "refBsStout", vol: true, moustache: "#dedad2" } };
/** st: { mode sit|stand, L, R, wv, expr, blink, look, facing, headTilt, notes [..] in the right hand, tikaFing, bunch, old 0..1 (greyer, a walking stick) } */
export const drawElderDs = (p, who, st = {}) => { const o0 = OUT_ELD_DS[who], old = st.old ?? 0, o = { ...o0, hair: who === "mama" ? mix(o0.hair, "#c8c4bc", old) : o0.hair, moustache: who === "mama" ? mix("#2a1d18", "#dedad2", old) : o0.moustache };
  const body = () => bodyFront(p, o, { mode: st.mode === "stand" ? "stand" : "sit", lift: 40, seed: who === "mama" ? 7311 : 7322, expr: st.expr ?? (who === "mama" ? "mamaDs" : "calmDs"), blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0,
    tilt: st.tilt ?? 0, headTilt: st.headTilt ?? 0, armFn: armMixBs(st.L ?? ["lapDs", "lapDs", 0], st.R ?? ["lapDs", "lapDs", 0], st.wv ?? 0),
    front: (c) => { const { tcx, T, chin, HH, u, torsoBot, tp } = c;
      if (who === "mama") { // daura: cross-over front with ties + a dark waistcoat
        p.clip(tp, () => { p.stroke([[tcx - 0.55 * T.a, chin + 0.02 * HH], [tcx + 0.45 * T.a, torsoBot - 0.12 * HH]], 2.4 * u, "rgba(80,60,40,0.55)");
          for (const y of [0.28, 0.5]) { p.stroke([[tcx + 0.05 * T.a, chin + y * HH], [tcx + 0.3 * T.a, chin + (y + 0.08) * HH]], 2 * u, "#8a5a2a"); }
          hatchC(p, tp, "rgba(80,60,40,0.12)", 8, 0.7, 1.2);
          for (const s of [-1, 1]) p.poly([[tcx + s * 0.62 * T.a, chin - 0.06 * HH], [tcx + s * 1.3 * T.a, chin + 0.05 * HH], [tcx + s * 1.3 * T.a, torsoBot + 0.05 * HH], [tcx + s * 0.62 * T.a, torsoBot + 0.05 * HH]], "#3a4a6a", 2.2 * u); });
        p.inkRing(tp, 5 * u, 0); }
      else { p.clip(tp, () => { p.poly([[tcx - 0.36 * T.a, chin - 0.1 * HH], [tcx + 0.36 * T.a, chin - 0.1 * HH], [tcx + 0.1 * T.a, torsoBot], [tcx - 0.1 * T.a, torsoBot]], "#f2ecdc", 1.8 * u);
          for (const s of [-1, 1]) p.stroke([[tcx + s * 0.36 * T.a, chin - 0.08 * HH], [tcx + s * 0.12 * T.a, torsoBot]], 2.4 * u, "#262834");
          p.poly([[tcx - 0.9 * T.a, chin + 0.34 * HH], [tcx - 0.55 * T.a, chin + 0.34 * HH], [tcx - 0.55 * T.a, chin + 0.42 * HH], [tcx - 0.9 * T.a, chin + 0.42 * HH]], "#2e313c", 1.4 * u);
          hatchC(p, tp, "rgba(10,10,20,0.16)", 8, 0.8, 1.3); }); p.inkRing(tp, 5 * u, 0); } },
    afterHead: (c) => { foreBs(p, c); const u = c.u, R = c.arms[1]?.pts[2];
      if (st.notes && R) st.notes.forEach((v, i) => noteAtDs(p, R[0] - 6 * u, R[1] - 12 * u - i * 3 * u, 40 * u, v, 0.5 - i * 0.2));
      if (st.tikaFing && R) p.ell(R[0] + 3 * u, R[1] - 6 * u, 4 * u, 4 * u, "#d8142a", 1.4 * u);
      if (st.bunch && R) jamaraBunchDs(p, R[0], R[1] - 6 * u, u * 0.7);
      handsBs(p, c); },
    headExtra: (c) => { const { cx, crown, HH, W, u, hc } = c;
      if (who === "mama") topiBs(p, c, "#7a2f52");
      else { // plain black bhadgaunle topi + glasses
        const yb = crown + 0.17 * HH, ht = 0.24 * HH; const pts = [[cx - 40 * u, yb], [cx + 40 * u, yb + 2 * u], [cx + 35 * u, yb - ht * 0.78], [cx - 31 * u, yb - ht]];
        p.poly(pts, "#1e1c24", 3.4 * u); p.clip(pts, () => { p.g.fillStyle = "rgba(255,255,255,0.12)"; p.g.fillRect(cx - 44 * u, yb - ht, 88 * u, 0.2 * ht); });
        glassesKh(p, c, 0.15, st.facing ?? 0, false, st.glint ?? 0); }
      p.ell(cx, hc - 0.22 * HH, 4.5 * u, 5.5 * u, "#d8142a", 1.2 * u); } });
  if (st.mode === "stand") body(); else seatedP(p, o, seatLegBs(o), 0.2, body); };

// ---------- फुपूको छोरा: small smug cousin (orange kurta, spiky hair), red tika + jamara, open palm, wink ----------
const OUT_COUS_DS = { jacket: "#f08a1a", pants: "#2a3048", boots: INK, skin: WHITE_DS, hat: "hair", hair: "#1a1412", hairCut: 0.26, ref: true, build: "kidBs", vol: true };
export const drawCousinDs = (p, st = {}) => { const o = OUT_COUS_DS;
  bodyFront(p, o, { mode: "stand", lift: 40, seed: 9601, expr: st.expr ?? "smugDs", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0, tilt: st.tilt ?? 0, headTilt: st.headTilt ?? 0,
    armFn: armMixBs(st.L ?? ["hang", "hang", 0], st.R ?? ["hang", "palmDs", st.k ?? 1], st.wv ?? 0),
    front: (c) => { const { tcx, T, chin, HH, u, tp } = c; p.clip(tp, () => { p.stroke([[tcx, chin], [tcx, chin + 0.5 * HH]], 2.2 * u, "#a8500a"); for (let i = 0; i < 3; i++) p.dot(tcx + 4 * u, chin + 0.12 * HH + i * 0.12 * HH, 2 * u, "#fff2c8"); hatchC(p, tp, "rgba(120,40,0,0.15)", 8, 0.7, 1.2); }); p.inkRing(tp, 5 * u, 0); },
    afterHead: (c) => { foreBs(p, c); const u = c.u, R = c.arms[1]?.pts[2], L = c.arms[0]?.pts[2];
      if (st.palm !== 0 && R && (st.R?.[1] ?? "palmDs") === "palmDs" && (st.k ?? 1) > 0.5) openPalmDs(p, R[0] + 2 * u, R[1] - 2 * u, u, 0.25); else if (R) { p.dot(R[0], R[1], 7.8 * u, "rgba(236,230,220,0.55)"); p.dot(R[0], R[1], 5.8 * u); }
      if (L) { p.dot(L[0], L[1], 7.8 * u, "rgba(236,230,220,0.55)"); p.dot(L[0], L[1], 5.8 * u); }
      if (st.notes && R) st.notes.forEach((v, i) => noteAtDs(p, R[0] + 4 * u, R[1] - 16 * u, 46 * u, v, -0.2)); },
    headExtra: (c) => { const { cx, crown, HH, W, u } = c; for (let i = 0; i < 7; i++) { const x = cx - 0.36 * W + i * 0.12 * W; p.poly([[x - 6 * u, crown + 0.1 * HH], [x + 2 * u, crown - 0.06 * HH - 4 * u * (i % 2)], [x + 8 * u, crown + 0.1 * HH]], o.hair, 2 * u); }
      tikaDs(p, c, 0.4); jamaraTuftDs(p, c, 1); } }); };

// ---------- the purse = "आमा बैंक": big maroon handbag with a brass clasp and a round vault door (600 x 600, soles at y 590) ----------
/** st: { dial (turns), open 0..1 (vault door swing), gulp 0..1, glint 0..1, lock 0..1 (padlock glow), sign 0..1 (बन्द tag swings in), swing (tag angle), age 0..1 (cobweb + dust), notesIn [{v, t}] (notes sliding into the door, t 0..1) } */
export const drawPurseDs = (p, st = {}) => { const g = p.g, gp = st.gulp ?? 0, op = st.open ?? 0, age = st.age ?? 0;
  g.save(); g.translate(300, 590); g.scale(1 + 0.05 * gp, 1 - 0.06 * gp); g.translate(-300, -590);
  // handles
  p.arc(300, 230, 150, 150, 200, 340, 22, INK); p.arc(300, 230, 150, 150, 200, 340, 14, "#6a1a38");
  // body
  const B = [[90, 250], [510, 250], [545, 560], [520, 590], [80, 590], [55, 560]];
  p.poly(B, "#8a2448", 8); p.clip(B, () => { const gr2 = g.createLinearGradient(60, 0, 545, 0); gr2.addColorStop(0, "rgba(255,200,220,0.18)"); gr2.addColorStop(0.5, "rgba(0,0,0,0)"); gr2.addColorStop(1, "rgba(30,0,20,0.32)"); g.fillStyle = gr2; g.fillRect(40, 240, 520, 360);
    hatchC(p, B, "rgba(40,0,20,0.14)", 10, 0.7, 1.6); for (let i = 0; i < 26; i++) p.dot(80 + 440 * rndDs(i, 21), 270 + 300 * rndDs(i, 22), 1.6, "rgba(255,220,235,0.2)");
    p.stroke([[70, 548], [530, 548]], 3, "rgba(255,220,180,0.45)"); for (let i = 0; i < 30; i++) p.stroke([[84 + i * 15, 544], [90 + i * 15, 552]], 2, "rgba(255,230,190,0.5)"); });
  // brass clasp frame on top
  p.band([[86, 252], [514, 252]], "#e8b83a", 22, 5, "round"); p.stroke([[100, 246], [500, 246]], 3, "#fff2b8");
  for (const s of [-1, 1]) { p.ell(300 + s * 16, 232, 16, 18, "#e8b83a", 5); p.ell(300 + s * 16 - 4, 226, 5, 6, "#fff2b8", 0); }
  // the vault door (round, brass rim, spoked wheel); swings open about its left hinge
  const cx = 300, cy = 412, R = 112;
  if (op > 0.01) { p.ell(cx, cy, R, R, "#1a0a14", 6); g.save(); g.globalAlpha = 0.7 * op; const gw = g.createRadialGradient(cx, cy, 10, cx, cy, R); gw.addColorStop(0, "rgba(255,214,110,0.95)"); gw.addColorStop(1, "rgba(255,180,60,0)"); g.fillStyle = gw; g.fillRect(cx - R, cy - R, 2 * R, 2 * R); g.restore();
    for (let i = 0; i < 5; i++) noteAtDs(p, cx - 50 + 25 * i, cy + 40 - 8 * (i % 2), 70, i % 2 ? 1000 : 500, -0.2 + 0.1 * i); }
  (st.notesIn ?? []).forEach((n) => { if (n.t <= 0 || n.t >= 1) return; const t = n.t, x = cx + 260 * (1 - t) * (n.s ?? 1), y = cy - 160 * (1 - t) * (1 - t) + 20 * t, w = 110 * (1 - 0.55 * t); noteAtDs(p, x, y, w, n.v, (n.s ?? 1) * (0.6 - 0.8 * t)); });
  const sx = Math.cos(op * Math.PI * 0.46); g.save(); g.translate(cx - R, cy); g.scale(Math.max(0.02, sx), 1); g.translate(-(cx - R), -cy); g.translate(op * -30, 0);
  p.ell(cx, cy, R + 10, R + 10, "#c8902a", 7); p.ell(cx, cy, R - 6, R - 6, "#e8b83a", 5);
  p.clip([[cx - R, cy - R], [cx + R, cy - R], [cx + R, cy + R], [cx - R, cy + R]], () => { const gr3 = g.createRadialGradient(cx - 40, cy - 50, 10, cx, cy, R); gr3.addColorStop(0, "rgba(255,248,210,0.6)"); gr3.addColorStop(1, "rgba(120,70,0,0)"); g.fillStyle = gr3; g.beginPath(); g.arc(cx, cy, R - 8, 0, 6.3); g.fill(); });
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; p.stroke([[cx + Math.cos(a) * (R - 14), cy + Math.sin(a) * (R - 14)], [cx + Math.cos(a) * (R - 24), cy + Math.sin(a) * (R - 24)]], 3, "#8a5a10"); }
  const dl = (st.dial ?? 0) * Math.PI * 2; for (let i = 0; i < 4; i++) { const a = dl + i * Math.PI / 2; p.band([[cx, cy], [cx + Math.cos(a) * 64, cy + Math.sin(a) * 64]], "#d8a838", 12, 4, "round"); p.ell(cx + Math.cos(a) * 68, cy + Math.sin(a) * 68, 13, 13, "#f2c84a", 4); }
  p.ell(cx, cy, 30, 30, "#c8902a", 5); p.ell(cx, cy, 13, 13, "#8a5a10", 3); p.stroke([[cx + Math.cos(dl - 1.57) * 22, cy + Math.sin(dl - 1.57) * 22], [cx + Math.cos(dl - 1.57) * 30, cy + Math.sin(dl - 1.57) * 30]], 4, "#fff2b8");
  g.restore();
  // padlock on the clasp (glows when locked)
  const lk = st.lock ?? 0; p.arc(300, 262, 20, 24, 180, 360, 8, INK); p.arc(300, 262, 20, 24, 180, 360, 4, "#c8ccd2"); rrDs(p, 272, 258, 56, 46, 8, "#e8b83a", 5); p.dot(300, 278, 6); p.stroke([[300, 278], [300, 292]], 5);
  if (lk > 0) { g.save(); g.globalCompositeOperation = "lighter"; const gl2 = g.createRadialGradient(300, 280, 4, 300, 280, 90); gl2.addColorStop(0, `rgba(255,230,140,${(0.8 * lk).toFixed(3)})`); gl2.addColorStop(1, "rgba(255,200,80,0)"); g.fillStyle = gl2; g.fillRect(210, 190, 180, 180); g.restore(); }
  // glint sweep over the brass
  const gt = st.glint ?? 0; if (gt > 0 && gt < 1) p.clip([[cx - R - 12, cy - R - 12], [cx + R + 12, cy - R - 12], [cx + R + 12, cy + R + 12], [cx - R - 12, cy + R + 12]], () => { g.save(); g.globalCompositeOperation = "lighter"; const x = cx - R - 60 + (2 * R + 120) * gt; const lg = g.createLinearGradient(x - 40, 0, x + 40, 0); lg.addColorStop(0, "rgba(255,250,220,0)"); lg.addColorStop(0.5, "rgba(255,250,220,0.7)"); lg.addColorStop(1, "rgba(255,250,220,0)"); g.fillStyle = lg; g.translate(x, cy); g.rotate(0.5); g.fillRect(-40, -200, 80, 400); g.restore(); });
  // age: dust + cobweb
  if (age > 0.02) { g.save(); g.globalAlpha = 0.5 * age; p.clip(B, () => { g.fillStyle = "rgba(200,190,170,0.5)"; g.fillRect(40, 240, 520, 360); }); g.restore();
    g.save(); g.globalAlpha = age; for (let i = 0; i < 5; i++) p.stroke([[510, 252], [510 - 70 * Math.cos(i * 0.35), 252 + 70 * Math.sin(i * 0.35)]], 1.6, "rgba(250,250,250,0.85)"); for (let r = 20; r <= 70; r += 16) { const pts = []; for (let i = 0; i <= 5; i++) pts.push([510 - r * Math.cos(i * 0.35), 252 + r * Math.sin(i * 0.35)]); p.stroke(pts, 1.4, "rgba(250,250,250,0.8)"); } g.restore(); }
  // "बन्द" tag hanging on the clasp
  const sg = st.sign ?? 0; if (sg > 0) { g.save(); g.translate(300, 292); g.rotate((st.swing ?? 0) * 0.25); g.scale(sg, sg); p.stroke([[0, 0], [-34, 46]], 3); p.stroke([[0, 0], [34, 46]], 3); rrDs(p, -78, 44, 156, 78, 10, "#f6efd8", 6); rrDs(p, -70, 52, 140, 62, 6, null, 2.4, "#c8283a"); txtDs(g, "बन्द", 0, 84, 50, "#c8283a"); g.restore(); }
  g.restore(); };

// ---------- inside the purse: the vault (1000 x 1780 full-frame insert) ----------
/** st: { t loop phase, slide 0..1 (notes sliding down the chute), climb 0..1 (a note climbing back), gate 0..1 (the one-way gate slams), legs 0..1 (₹500 sprouts legs), walk 0..1 (it walks to the side door), door 0..1 (side door open) } */
export const drawVaultDs = (p, st = {}) => { const g = p.g, W = 1000, H = 1780;
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#3a0e24"); bg.addColorStop(0.5, "#5a1634"); bg.addColorStop(1, "#2a0818"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // quilted satin lining
  g.save(); g.globalAlpha = 0.22; for (let y = -60; y < H; y += 120) for (let x = -60; x < W; x += 120) { p.poly([[x, y + 60], [x + 60, y], [x + 120, y + 60], [x + 60, y + 120]], null, 3); p.dot(x + 60, y + 60, 4, "#f2c0d0"); } g.restore();
  // warm glow from the treasure
  const gw = g.createRadialGradient(500, 1250, 40, 500, 1250, 700); gw.addColorStop(0, "rgba(255,200,100,0.55)"); gw.addColorStop(1, "rgba(255,160,60,0)"); g.fillStyle = gw; g.fillRect(0, 0, W, H);
  // shelves of note bundles
  for (const [y, n] of [[760, 4], [1030, 5]]) { p.band([[90, y + 70], [910, y + 70]], "#8a5a2a", 22, 5); for (let i = 0; i < n; i++) { const x = 160 + i * (680 / (n - 1)); for (let k = 0; k < 3; k++) noteAtDs(p, x, y + 44 - k * 18, 150, (i + k) % 2 ? 1000 : 500, 0); p.band([[x - 10, y + 26], [x - 10, y - 4]], "#f2ecdc", 14, 3); } }
  // the treasure pile
  for (let i = 0; i < 26; i++) noteAtDs(p, 200 + 600 * rndDs(i, 41), 1430 + 150 * rndDs(i, 42) - 60 * Math.sin(Math.PI * rndDs(i, 41)), 170, i % 3 ? 500 : 1000, (rndDs(i, 43) - 0.5) * 1.4);
  for (let i = 0; i < 14; i++) { const tw = 0.5 + 0.5 * Math.sin((st.t ?? 0) * 6.28 * 2 + i * 1.7), x = 120 + 760 * rndDs(i, 44), y = 1260 + 360 * rndDs(i, 45), s = 10 + 12 * tw; g.save(); g.globalAlpha = 0.4 + 0.5 * tw; g.fillStyle = "#fff4c0"; g.beginPath(); g.moveTo(x, y - s); g.quadraticCurveTo(x, y, x + s, y); g.quadraticCurveTo(x, y, x, y + s); g.quadraticCurveTo(x, y, x - s, y); g.quadraticCurveTo(x, y, x, y - s); g.fill(); g.restore(); }
  // the chute from the opening (top) curving down into the pile, with notes sliding in
  const ch = [[380, -40], [400, 220], [560, 420], [640, 600]]; p.band(ch, "#c8902a", 130, 7, "round"); p.band(ch, "#e8b83a", 96, 0, "round");
  const pathPt = (t) => { const n = ch.length - 1, x = Math.min(n - 0.001, t * n), i = Math.floor(x), u2 = x - i; return [ch[i][0] + (ch[i + 1][0] - ch[i][0]) * u2, ch[i][1] + (ch[i + 1][1] - ch[i][1]) * u2]; };
  const sl = st.slide ?? 0; for (let k = 0; k < 3; k++) { const t = sl * 1.35 - k * 0.22; if (t > 0 && t < 1) { const [x, y] = pathPt(t); noteAtDs(p, x, y, 150, k % 2 ? 1000 : 500, 0.7 - 0.5 * t); } else if (t >= 1) noteAtDs(p, 600 + 60 * k, 700 + 30 * k, 150, k % 2 ? 1000 : 500, 0.1 * k); }
  // a one-way gate at the chute top + a "no way back" sign
  const gate = st.gate ?? 0, cl = st.climb ?? 0;
  if (cl > 0) { const t = 0.55 - 0.3 * Math.min(1, cl) + (gate > 0.5 ? 0.35 * (gate - 0.5) * 2 : 0), [x, y] = pathPt(Math.max(0.05, t)); noteAtDs(p, x, y, 150, 500, -0.3, { look: -1 }); }
  g.save(); g.translate(400, 240); g.rotate(-1.4 + 1.4 * gate); for (let i = 0; i < 5; i++) p.band([[0, -40 + i * 20], [150, -40 + i * 20]], "#c8ccd2", 10, 3, "round"); p.ell(0, 0, 18, 18, "#8a8f98", 4); g.restore();
  p.ell(800, 300, 82, 82, "#d8142a", 8); p.band([[750, 300], [850, 300]], "#ffffff", 26, 0); p.ell(800, 300, 82, 82, null, 8);
  // the side door (golden light) for the cousin's ₹500
  const dr = st.door ?? 0; rrDs(p, 820, 1080, 150, 250, 16, "#2a0818", 7); if (dr > 0) { g.save(); g.globalAlpha = dr; const dg = g.createLinearGradient(820, 0, 970, 0); dg.addColorStop(0, "#fff0b0"); dg.addColorStop(1, "#ffc860"); g.fillStyle = dg; g.fillRect(828, 1088, 134 * dr, 234); g.restore(); }
  p.poly([[970, 1080], [970 - 134 * (1 - dr) - 10, 1080 + 10 * dr], [970 - 134 * (1 - dr) - 10, 1330 - 10 * dr], [970, 1330]], "#6a2a3a", 6);
  // ₹500 sprouts legs and walks to the door
  const lg = st.legs ?? 0, wk = st.walk ?? 0; if (lg > 0) { const x = 420 + 430 * wk, y = 1240 - 20 * Math.abs(Math.sin(wk * 18)); drawWalkerNoteAtDs(p, x, y, 1.6, lg, wk * 9, 500, { look: wk > 0.05 ? 1 : 0, wink: false }); }
  // vignette
  const vg = g.createRadialGradient(500, 900, 300, 500, 900, 1100); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(10,0,6,0.65)"); g.fillStyle = vg; g.fillRect(0, 0, W, H); };

/** a note with legs (+ arms): centre of the note at (x, y), scale s (1 = 100 px wide note), legs 0..1 grow, ph = walk phase */
const drawWalkerNoteAtDs = (p, x, y, s, legs, ph, v, face) => { const k = s, L = 46 * k * legs;
  if (legs > 0.02) for (const sd of [-1, 1]) { const sw = Math.sin(ph * Math.PI * 2 + (sd > 0 ? Math.PI : 0)) * 14 * k * legs, hx = x + sd * 16 * k, fy = y + 26 * k + L;
    p.stroke(curve([hx, y + 22 * k], [hx + sw * 0.5 + sd * 4 * k, y + 22 * k + L * 0.5], [hx + sw, fy]), 4.4 * k, INK); p.stroke([[hx + sw - 2 * k, fy], [hx + sw + 10 * k, fy - 1 * k]], 6 * k, INK);
    p.stroke(curve([x + sd * 46 * k, y], [x + sd * 60 * k, y + 8 * k - Math.abs(sw) * 0.4], [x + sd * 66 * k, y + 20 * k + sw * 0.6 * sd]), 3.6 * k * legs, INK); p.dot(x + sd * 66 * k, y + 20 * k + sw * 0.6 * sd, 5 * k * legs); }
  noteAtDs(p, x, y, 100 * k, v, 0.05 * Math.sin(ph * Math.PI * 2), face); };
/** a walking note card (400 x 400): st { legs, ph, look, wink, v } */
export const drawWalkNoteDs = (p, st = {}) => drawWalkerNoteAtDs(p, 200, 170, 2.6, st.legs ?? 1, st.ph ?? 0, st.v ?? 500, { look: st.look ?? 0, wink: !!st.wink });
/** a flat note card (420 x 220) */
export const drawNoteDs = (p, v = 500, face = null) => noteAtDs(p, 210, 110, 380, v, 0, face);

// ---------- mom's hand reaching in (1000 x 420): orange shawl sleeve from the left edge, glass bangles, white hand; grab 0..1 closes the fingers ----------
/** st: { grab 0..1, notes [..] held, bunch 0/1 (jamara held), open 0/1 } */
export const drawHandDs = (p, st = {}) => { const g = p.g, gb = st.grab ?? 0;
  // sleeve (shawl edge)
  const sl = [[-20, 140], [560, 168], [580, 262], [-20, 300]]; p.poly(sl, "#f08a2a", 7); p.clip(sl, () => { hatchC(p, sl, "rgba(120,40,0,0.22)", 9, 0.8, 1.6); for (let i = 0; i < 10; i++) p.dot(40 + i * 56, 182 + 4 * Math.sin(i), 4, "#fff2c8"); });
  p.band([[-20, 296], [578, 258]], "#c8283a", 12, 4); p.band([[-20, 144], [560, 170]], "#e8b83a", 8, 3);
  // forearm skin + bangles
  p.poly([[560, 172], [680, 178], [690, 250], [578, 258]], WHITE_DS, 7);
  ["#d8142a", "#2f9a4a", "#e8b83a", "#d8142a", "#2f9a4a"].forEach((c, i) => { p.ell(600 + i * 15, 214, 9, 46, c, 4); p.ell(597 + i * 15, 200, 2.5, 10, "rgba(255,255,255,0.7)", 0); });
  // the hand: palm + thumb + four fingers (curl with grab)
  const hx = 760, hy = 214; p.ell(hx, hy, 72, 58, WHITE_DS, 7);
  for (let i = 0; i < 4; i++) { const y = hy - 42 + i * 28, L = 70 - 40 * gb - (i === 3 ? 14 : 0), cx2 = hx + 50 + L / 2 - 10 * gb; p.ell(cx2, y, L / 2 + 10, 14, WHITE_DS, 6); }
  p.ell(hx + 10 - 30 * gb, hy - 66 + 20 * gb, 18, 32, WHITE_DS, 6, 0, 360, -30 + 40 * gb);
  p.stroke([[hx - 30, hy + 10], [hx + 20, hy + 20]], 3, "rgba(36,23,38,0.35)");
  if (st.notes) st.notes.forEach((v, i) => noteAtDs(p, hx + 90 - i * 10, hy - 40 + i * 12, 200, v, -0.3 + 0.2 * i));
  if (st.bunch) jamaraBunchDs(p, hx + 60, hy - 30, 3.2); };

// ---------- the tika plate counter (a little brass flip counter, 360 x 200) ----------
export const drawCounterDs = (p, n = 500, roll = 0, strain = 0) => { const g = p.g; rrDs(p, 20, 30, 320, 150, 22, "#e8b83a", 7); rrDs(p, 44, 54, 272, 102, 12, "#2a1c24", 4);
  g.save(); g.beginPath(); g.rect(48, 58, 264, 94); g.clip(); const y = 106 - 80 * roll; txtDs(g, "रु " + npDs(n), 180, y, 64, "#fff2b8"); if (roll > 0) txtDs(g, "रु " + npDs(n + 1000), 180, y + 80, 64, "#fff2b8"); g.restore();
  if (strain > 0) for (const s of [-1, 1]) p.stroke([[180 + s * 175, 60], [180 + s * 195, 44]], 5); };

// ---------- the school-fee receipt (a long scroll, 400 x 1700) ----------
export const drawScrollDs = (p, k = 1) => { const g = p.g, Hh = 120 + 1540 * k; p.poly([[30, 40], [370, 40], [372, 40 + Hh], [28, 40 + Hh]], "#f6efd8", 6);
  p.clip([[30, 40], [370, 40], [372, 40 + Hh], [28, 40 + Hh]], () => { txtDs(g, "स्कुल फिस", 200, 110, 56, "#a8202e"); p.stroke([[60, 150], [340, 150]], 4, "#a8202e");
    const items = ["कक्षा १", "कक्षा २", "कक्षा ३", "कक्षा ४", "कक्षा ५", "कक्षा ६", "कक्षा ७", "कक्षा ८", "कक्षा ९", "कक्षा १०", "ट्युसन", "ड्रेस", "बस", "परीक्षा"];
    items.forEach((s, i) => { const y = 210 + i * 104; txtDs(g, s, 70, y, 38, "#3a2a20", null, 0, "left"); txtDs(g, "रु " + npDs(1500 + 500 * ((i * 7) % 9)), 335, y, 36, "#3a2a20", null, 0, "right"); p.stroke([[60, y + 40], [340, y + 40]], 1.6, "rgba(60,40,30,0.3)"); });
    hatchC(p, [[30, 40], [370, 40], [372, 1700], [28, 1700]], "rgba(120,90,40,0.08)", 10, 0.8, 1.4); });
  p.band([[14, 40], [386, 40]], "#e8d8a8", 26, 5, "round"); if (k < 0.99) p.band([[14, 40 + Hh], [386, 40 + Hh]], "#e8d8a8", 34, 5, "round"); };

// ---------- the calculator (600 x 900) ----------
/** st: { val (number, shown in Devanagari), neg 0/1 (red debt), press (key index or -1), glow 0..1 } */
export const drawCalcDs = (p, st = {}) => { const g = p.g; rrDs(p, 30, 30, 540, 840, 50, "#e8e0cc", 9); rrDs(p, 46, 44, 508, 812, 40, null, 4, "rgba(255,255,255,0.6)");
  const neg = st.neg ?? 0; rrDs(p, 80, 90, 440, 170, 18, neg ? "#f2c0b8" : "#a8d8a8", 6);
  g.save(); g.globalAlpha = 0.18; for (let i = 0; i < 8; i++) p.stroke([[100, 110 + i * 20], [500, 110 + i * 20]], 2, "#2a3a2a"); g.restore();
  const s = (neg ? "-" : "") + npDs(Math.round(st.val ?? 0).toLocaleString("en-IN")); txtDs(g, s, 496, 182, s.length > 9 ? 62 : 78, neg ? "#b8101e" : "#1e2e1e", null, 0, "right");
  if (neg) txtDs(g, "ऋण", 130, 122, 30, "#b8101e", null, 0, "left");
  const keys = ["७", "८", "९", "÷", "४", "५", "६", "×", "१", "२", "३", "−", "०", ".", "=", "+"];
  keys.forEach((k, i) => { const r = Math.floor(i / 4), c = i % 4, x = 80 + c * 112, y = 310 + r * 130, pr = st.press === i;
    rrDs(p, x, y + (pr ? 8 : 0), 96, 104, 18, c === 3 ? "#e8662a" : i === 14 ? "#2f9a8a" : "#4a4a58", 6); if (!pr) rrDs(p, x, y + 92, 96, 12, 6, "rgba(0,0,0,0.3)", 0);
    txtDs(g, k, x + 48, y + 52 + (pr ? 8 : 0), 48, "#ffffff"); });
  if ((st.glow ?? 0) > 0) { g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = st.glow; const gl = g.createRadialGradient(300, 175, 20, 300, 175, 300); gl.addColorStop(0, neg ? "rgba(255,90,80,0.6)" : "rgba(160,255,160,0.5)"); gl.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gl; g.fillRect(0, 0, 600, 400); g.restore(); } };

// ---------- the three bills that pop over the calculator (300 x 300): खाना / लुगा / ट्युसन ----------
export const drawItemDs = (p, kind = "food", k = 1) => { const g = p.g; g.save(); g.translate(150, 160); g.scale(k, k); g.translate(-150, -160);
  if (kind === "food") { p.ell(150, 190, 120, 50, "#d8dce2", 7); p.ell(150, 182, 96, 36, "#eef0f4", 4); p.ell(118, 170, 46, 24, "#f6f2e6", 4); for (let i = 0; i < 9; i++) p.ell(100 + 36 * rndDs(i, 51), 164 + 14 * rndDs(i, 52), 6, 3, "#ffffff", 1.4);
    p.ell(186, 176, 30, 18, "#e8b83a", 4); p.ell(170, 200, 20, 10, "#5a9a3a", 3); p.ell(204, 202, 14, 8, "#c8283a", 3); }
  else if (kind === "shirt") { const s = [[90, 80], [130, 66], [150, 84], [170, 66], [210, 80], [250, 120], [222, 146], [208, 132], [208, 250], [92, 250], [92, 132], [78, 146], [50, 120]]; p.poly(s, "#f2f2f6", 7);
    p.poly([[130, 66], [150, 100], [170, 66], [150, 84]], "#c8d0e0", 4); for (let i = 0; i < 4; i++) p.dot(150, 120 + i * 30, 5); p.poly([[96, 150], [128, 150], [128, 178], [96, 178]], null, 3); }
  else { const b = [[70, 110], [230, 110], [240, 260], [60, 260]]; p.arc(150, 112, 50, 40, 180, 360, 10, INK); p.poly(b, "#2f7ae0", 7); p.poly([[90, 170], [210, 170], [214, 240], [86, 240]], "#255ab8", 5); p.stroke([[86, 200], [214, 200]], 4, "#e8b83a");
    p.dot(150, 200, 8, "#e8b83a"); }
  rrDs(p, 196, 18, 86, 86, 43, "#e8662a", 6); txtDs(g, "+", 239, 63, 72, "#ffffff"); g.restore(); };

// ---------- a moth flying out of an empty palm (200 x 200), t = flap phase ----------
export const drawMothDs = (p, t = 0) => { const g = p.g, f = Math.sin(t * Math.PI * 2);
  for (const s of [-1, 1]) { g.save(); g.translate(100, 100); g.scale(s, 1); g.rotate(-0.3 + 0.45 * f); p.ell(36, -10, 34, 26, "#cfc4b0", 5); p.ell(30, 22, 22, 16, "#bdb19c", 4); p.dot(40, -12, 6, "#8a7a62"); g.restore(); }
  p.ell(100, 104, 10, 28, "#8a7a62", 4); p.stroke([[96, 78], [84, 58]], 3); p.stroke([[104, 78], [116, 58]], 3); };

// ---------- background: kites, goat, a sleeping uncle, a kid on the ping ----------
export const drawKiteDs = (p, col = "#e8283a", t = 0) => { const g = p.g; const k = [[150, 20], [270, 140], [150, 270], [30, 140]]; p.poly(k, col, 7); p.poly([[150, 20], [270, 140], [150, 140]], shade(col, 0.8), 0); p.poly(k, null, 7); p.stroke([[150, 20], [150, 270]], 3); p.stroke([[30, 140], [270, 140]], 3);
  const tail = []; for (let i = 0; i <= 12; i++) tail.push([150 + 18 * Math.sin(i * 0.8 + t * 6.28), 270 + i * 16]); p.stroke(tail, 4); for (let i = 3; i < 12; i += 3) p.poly([[tail[i][0] - 10, tail[i][1]], [tail[i][0], tail[i][1] - 8], [tail[i][0] + 10, tail[i][1]], [tail[i][0], tail[i][1] + 8]], "#f2c23a", 2.4); };
/** goat (600 x 500, soles at 480): chew phase */
export const drawGoatDs = (p, st = {}) => { const g = p.g, ch = Math.sin((st.t ?? 0) * Math.PI * 2);
  for (const x of [190, 230, 380, 420]) { p.stroke([[x, 330], [x + (x > 300 ? 6 : -4), 470]], 12, INK); p.stroke([[x, 330], [x + (x > 300 ? 6 : -4), 466]], 6, "#e8e2d4"); }
  p.ell(300, 300, 150, 80, "#f2ece0", 7); p.clip([[150, 220], [450, 220], [450, 380], [150, 380]], () => hatchC(p, [[150, 220], [450, 220], [450, 380], [150, 380]], "rgba(90,80,60,0.18)", 9, 0.6, 2));
  p.ell(250, 280, 40, 30, "#c8b89a", 0); p.stroke([[440, 270], [470, 240]], 8);
  const hx = 160, hy = 230 + 4 * ch; p.ell(hx, hy, 58, 48, "#f2ece0", 7); p.ell(hx - 30, hy + 30, 34, 26, "#f2ece0", 6); for (const s of [-1, 1]) p.stroke([[hx + s * 22, hy - 38], [hx + s * 38, hy - 78]], 9, "#a89a7a");
  p.ell(hx + 50, hy - 10, 26, 12, "#f2ece0", 5, 0, 360, 20); p.dot(hx - 12, hy - 6, 6); p.dot(hx + 18, hy - 6, 6); p.stroke([[hx - 30, hy + 52], [hx - 26, hy + 72]], 6, "#e8e2d4");
  for (let i = 0; i < 6; i++) p.stroke([[hx - 46, hy + 34], [hx - 70 - 12 * i, hy + 16 - 10 * i + 6 * ch]], 3.6, i % 2 ? "#e8e05a" : "#c8d84a"); };
/** uncle asleep after the feast (sitting against a pillar): Zz drawn by fx */
const OUT_SLEEP_DS = { jacket: "#5a6a3a", pants: "#f2ecdc", boots: INK, skin: WHITE_DS, hat: "hair", hair: "#1e1612", hairCut: 0.28, ref: true, build: "refBsStout", vol: true, moustache: "#2a1d18" };
export const drawSleeperDs = (p, st = {}) => seatedP(p, OUT_SLEEP_DS, seatLegBs(OUT_SLEEP_DS), 0.5, () => bodyFront(p, OUT_SLEEP_DS, { mode: "sit", seed: 7701, expr: "sleepDs", headTilt: st.headTilt ?? 12, squash: 0,
  armFn: armMixBs(["lapDs", "lapDs", 1], ["lapDs", "lapDs", 1], 0), afterHead: (c) => { foreBs(p, c); handsBs(p, c); }, headExtra: (c) => { topiBs(p, c, "#2f3f6a"); p.ell(c.cx, c.hc - 0.29 * c.HH, 4 * c.u, 5 * c.u, "#d8142a", 1.2 * c.u); } }));
/** kid on the ping (swing seat at the bottom of the card) */
const OUT_PKID_DS = { jacket: "#2f9a6a", pants: "#2a3048", boots: INK, skin: WHITE_DS, hat: "hair", hair: "#1a1412", hairCut: 0.3, ref: true, build: "kidBs", vol: true };
export const drawPingKidDs = (p, st = {}) => { seatedP(p, OUT_PKID_DS, seatLegBs(OUT_PKID_DS), 0.3, () => bodyFront(p, OUT_PKID_DS, { mode: "sit", seed: 7801, expr: "swingDs", blink: 0, armFn: armMixBs(["ropeDs", "ropeDs", 1], ["ropeDs", "ropeDs", 1], 0),
  afterHead: (c) => { handsBs(p, c); }, headExtra: (c) => { tikaDs(p, c, 0); } }));
  p.band([[180, 985], [420, 985]], "#8a5a2a", 16, 4); };
/** Zz */
export const drawZDs = (p, t = 0) => { const g = p.g; for (let i = 0; i < 3; i++) { const u2 = (t + i / 3) % 1; g.save(); g.globalAlpha = Math.sin(Math.PI * u2); txtDs(g, "z", 60 + 60 * u2 + i * 10, 230 - 180 * u2, 40 + 30 * u2, "#ffffff", INK, 6); g.restore(); } };

// ================= "आमालाई कसरी झुक्याउने?" (jado-nuhaune) cast, Nepali comedy skit; appended after dashain.js (same module scope:
// bodyFront, seatedP, seatLegBs, armMixBs, handsBs, foreBs, hatchC, sweat, curve, shade, mix, INK, FACE, POSES, BUILD, sariKh, glassesKh,
// earringsKh, txtKh, fingerKh, npDs, rrDs, fxBreathSh ...). Suffix Jd on every name.
// Rules (scripts/jado-nuhaune.md): cartoon hygiene humour, he stays fully dressed in his 4 sweaters; Aama lovable and sharp; no brand names.
const rndJd = (i, s = 1) => { const x = Math.sin(i * 61.7 + s * 17.3) * 43758.5453; return x - Math.floor(x); };
const WHITE_JD = "#F4F3EF";
const txtJd = (g, s, x, y, px, col, stroke = null, sw = 0, align = "center", weight = "bold") => txtKh(g, s, x, y, px, col, stroke, sw, align, weight);
BUILD.puffJd = { a: 150, torso: 0.92, legs: 0.74, tw: 1.2 };

// ---------- faces ----------
FACE.frozeJd = { eye: ["shock", "shock"], brow: [-9, -9], mouth: "teeth" };
FACE.brrJd = { eye: ["squeeze", "squeeze"], brow: [-3, 3], mouth: "teeth" };
FACE.noJd = { eye: ["squeeze", "squeeze"], brow: [2, -2], mouth: "frown" };
FACE.slyJd = { eye: ["lid", "lid"], brow: [3, -7], mouth: "smirk" };
FACE.winkJd = { eye: ["happy", "dot"], brow: [3, -8], mouth: "smirk" };
FACE.liarJd = { eye: ["happy", "happy"], brow: [-5, -6], mouth: "smileWide" };
FACE.lolJd = { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" };
FACE.evilJd = { eye: ["lid", "lid"], brow: [7, -5], mouth: "grin" };
FACE.proudJd = { eye: ["happy", "happy"], brow: [-6, -7], mouth: "grin" };
FACE.dropJd = { eye: ["dot", "dot"], brow: [-2, 2], mouth: "dash" };
FACE.worryJd = { eye: ["small", "small"], brow: [-4, 4], mouth: "wave" };
FACE.horrorJd = { eye: ["shock", "shock"], brow: [-9, -8], mouth: "O" };
FACE.panicJd = { eye: ["shock", "shock"], brow: [-6, 4], mouth: "O" };
FACE.flipJd = { eye: ["happy", "happy"], brow: [-7, -8], mouth: "o" };
FACE.momSusJd = { eye: ["slit", "slit"], brow: [6, -3], mouth: "dash" };
FACE.momOkJd = { eye: ["happy", "happy"], brow: [-3, -2], mouth: "smile" };
FACE.momJoyJd = { eye: ["happy", "happy"], brow: [-6, -6], mouth: "grin" };
FACE.momScrollJd = { eye: ["lid", "lid"], brow: [-1, -2], mouth: "smile" };
FACE.momSeeJd = { eye: ["dot", "dot"], brow: [-6, -6], mouth: "o" };
FACE.momGlareJd = { eye: ["slit", "slit"], brow: [8, -2], mouth: "smirk" };

// ---------- arm poses (index 0 = card left, 1 = card right) ----------
const hangJd = (c, s) => c.hang(s, 0);
POSES.dipJd = (c) => { const S = c.sh(1); return [{ pts: hangJd(c, -1), front: false }, { pts: [S, [c.tcx + 1.15 * c.T.a + 18 * c.u, S[1] + 0.34 * c.HH], [c.tcx + 1.22 * c.T.a + 50 * c.u, S[1] + 0.66 * c.HH]], front: false }]; };
POSES.yankJd = (c) => { const S = c.sh(1); return [{ pts: hangJd(c, -1), front: false }, { pts: [S, [c.tcx + 1.2 * c.T.a + 24 * c.u, S[1] + 0.16 * c.HH], [c.tcx + 1.0 * c.T.a + 40 * c.u, S[1] - 0.3 * c.HH]], front: false }]; };
POSES.countJd = (c) => { const S = c.sh(1); return [{ pts: hangJd(c, -1), front: false }, { pts: [S, [c.tcx + 1.1 * c.T.a + 18 * c.u, S[1] + 0.08 * c.HH], [c.tcx + 0.82 * c.T.a + 26 * c.u, S[1] - 0.42 * c.HH]], front: false }]; };
POSES.shhJd = (c) => { const S = c.sh(1); return [{ pts: hangJd(c, -1), front: false }, { pts: [S, [c.tcx + 1.15 * c.T.a + 10 * c.u, S[1] + 0.34 * c.HH], [c.tcx + 0.16 * c.W, c.chin + 0.07 * c.HH]], front: true }]; };
POSES.capUpJd = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.25 * c.T.a - 24 * c.u, S[1] - 0.08 * c.HH], [c.tcx - 0.8 * c.T.a - 34 * c.u, c.crown + 0.12 * c.HH]], front: false }, { pts: hangJd(c, 1), front: false }]; };
POSES.glassUpJd = (c) => { const S = c.sh(1); return [{ pts: hangJd(c, -1), front: false }, { pts: [S, [c.tcx + 1.25 * c.T.a + 22 * c.u, S[1] - 0.16 * c.HH], [c.tcx + 0.5 * c.T.a + 30 * c.u, c.crown - 0.06 * c.HH]], front: false }]; };
POSES.glassLowJd = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.14 * c.T.a - 10 * c.u, S[1] + 0.36 * c.HH], [c.tcx - 0.95 * c.T.a - 16 * c.u, S[1] + 0.55 * c.HH]], front: false }, { pts: hangJd(c, 1), front: false }]; };
POSES.countLJd = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.1 * c.T.a - 18 * c.u, S[1] + 0.08 * c.HH], [c.tcx - 0.82 * c.T.a - 26 * c.u, S[1] - 0.42 * c.HH]], front: false }, { pts: hangJd(c, 1), front: false }]; };
POSES.deoJd = (c) => { const S = c.sh(1), w = c.wv ?? 0, ox = 16 * c.u * Math.cos(w * 6.283), oy = 12 * c.u * Math.sin(w * 6.283);
  return [{ pts: hangJd(c, -1), front: false }, { pts: [S, [c.tcx + 1.25 * c.T.a + 26 * c.u + ox * 0.4, S[1] + 0.04 * c.HH], [c.tcx + 1.15 * c.T.a + 48 * c.u + ox, S[1] - 0.28 * c.HH + oy]], front: false }]; };
POSES.towelJd = (c) => { const S = c.sh(-1); return [{ pts: [S, [c.tcx - 1.1 * c.T.a - 6 * c.u, S[1] + 0.3 * c.HH], [c.tcx - 0.55 * c.T.a, c.chin + 0.12 * c.HH]], front: true }, { pts: hangJd(c, 1), front: false }]; };
POSES.biteJd = (c) => { const S = c.sh(1); return [{ pts: hangJd(c, -1), front: false }, { pts: [S, [c.tcx + 1.15 * c.T.a + 12 * c.u, S[1] + 0.3 * c.HH], [c.tcx + 0.2 * c.W, c.chin + 0.1 * c.HH]], front: true }]; };
POSES.handsUpJd = (c) => [-1, 1].map((s) => { const S = c.sh(s), w = (c.wv ?? 0) * s; return { pts: [S, [c.tcx + s * (1.25 * c.T.a + 22 * c.u), S[1] + 0.02 * c.HH], [c.tcx + s * (1.0 * c.T.a + 40 * c.u) + 8 * c.u * w, S[1] - 0.42 * c.HH]], front: false }; });
POSES.mugJd = (c) => { const S = c.sh(1); return [{ pts: hangJd(c, -1), front: false }, { pts: [S, [c.tcx + 1.12 * c.T.a + 10 * c.u, S[1] + 0.42 * c.HH], [c.tcx + 0.5 * c.T.a, c.chin + 0.44 * c.HH]], front: true }]; };
POSES.mugSipJd = (c) => { const S = c.sh(1); return [{ pts: hangJd(c, -1), front: false }, { pts: [S, [c.tcx + 1.12 * c.T.a + 14 * c.u, S[1] + 0.3 * c.HH], [c.tcx + 0.2 * c.W, c.chin + 0.02 * c.HH]], front: true }]; };
POSES.mugThumbJd = (c) => { const L = c.sh(-1), R = c.sh(1); return [{ pts: [L, [c.tcx - 1.2 * c.T.a - 22 * c.u, L[1] + 0.3 * c.HH], [c.tcx - 1.0 * c.T.a - 30 * c.u, L[1] - 0.12 * c.HH]], front: false },
  { pts: [R, [c.tcx + 1.12 * c.T.a + 10 * c.u, R[1] + 0.42 * c.HH], [c.tcx + 0.5 * c.T.a, c.chin + 0.44 * c.HH]], front: true }]; };

// ---------- props ----------
/** a steaming tea mug held at (x, y) */
const mugJd = (p, x, y, u, t = 0, steam = 1) => { const g = p.g; rrDs(p, x - 15 * u, y - 18 * u, 30 * u, 34 * u, 5 * u, "#f2efe6", 2.8 * u); p.stroke([[x - 13 * u, y - 4 * u], [x + 13 * u, y - 4 * u]], 3 * u, "#c8283a");
  p.arc(x + 17 * u, y - 1 * u, 8 * u, 9 * u, -80, 80, 3 * u); p.ell(x, y - 18 * u, 13 * u, 3.4 * u, "#9a5a2a", 1.6 * u);
  if (steam > 0) { g.save(); g.globalAlpha = 0.65 * steam; for (let i = 0; i < 2; i++) { const pts = []; for (let k = 0; k <= 8; k++) pts.push([x - 5 * u + i * 10 * u + 4 * u * Math.sin(k * 0.9 + t * 6.28 + i), y - 24 * u - k * 4.4 * u]); p.stroke(pts, 2.6 * u, "#ffffff"); } g.restore(); } };
/** a phone held between two hands at (x, y), screen facing us */
const phoneHeldJd = (p, x, y, u, glow = 0.6) => { rrDs(p, x - 15 * u, y - 26 * u, 30 * u, 52 * u, 5 * u, "#1e1e28", 2.6 * u); rrDs(p, x - 12 * u, y - 22 * u, 24 * u, 44 * u, 3 * u, mix("#5a8ad0", "#c8e0ff", glow), 0);
  p.poly([[x - 4 * u, y - 6 * u], [x + 6 * u, y], [x - 4 * u, y + 6 * u]], "#ffffff", 0); };
/** a glass of water at (x, y), tilt rad */
const glassJd = (p, x, y, u, tilt = 0, level = 0.7) => { const g = p.g; g.save(); g.translate(x, y); g.rotate(tilt);
  const G = [[-12 * u, -32 * u], [12 * u, -32 * u], [9 * u, 10 * u], [-9 * u, 10 * u]]; p.poly(G, "rgba(220,240,255,0.55)", 2.6 * u);
  p.clip(G, () => { g.fillStyle = "rgba(120,190,240,0.75)"; g.fillRect(-14 * u, 10 * u - level * 42 * u, 28 * u, level * 42 * u); });
  p.stroke([[-8 * u, -26 * u], [-6 * u, 4 * u]], 2 * u, "rgba(255,255,255,0.9)"); g.restore(); };
/** a deodorant can (no brand: a silver can with a blue swoosh + snowflake) at hand (x, y) */
const deoJd = (p, x, y, u) => { rrDs(p, x - 11 * u, y - 46 * u, 22 * u, 58 * u, 5 * u, "#c8d0dc", 2.8 * u); p.band([[x - 10 * u, y - 22 * u], [x + 10 * u, y - 30 * u]], "#2f56b0", 9 * u, 0);
  p.ell(x, y - 54 * u, 7 * u, 8 * u, "#2f56b0", 2.4 * u); p.stroke([[x - 6 * u, y - 40 * u], [x - 6 * u, y + 6 * u]], 2.2 * u, "rgba(255,255,255,0.85)");
  for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; p.stroke([[x + 3 * u - Math.cos(a) * 5 * u, y - 8 * u - Math.sin(a) * 5 * u], [x + 3 * u + Math.cos(a) * 5 * u, y - 8 * u + Math.sin(a) * 5 * u]], 1.6 * u, "#ffffff"); } };
/** a snowflake medal on a ribbon, hanging at (x, y) */
const medalJd = (p, x, y, u, glow = 0) => { const g = p.g; p.poly([[x - 8 * u, y - 30 * u], [x - 2 * u, y - 30 * u], [x + 4 * u, y - 8 * u], [x - 3 * u, y - 8 * u]], "#2f56b0", 1.6 * u); p.poly([[x + 8 * u, y - 30 * u], [x + 2 * u, y - 30 * u], [x - 4 * u, y - 8 * u], [x + 3 * u, y - 8 * u]], "#c8283a", 1.6 * u);
  if (glow > 0) { g.save(); g.globalCompositeOperation = "lighter"; const gr = g.createRadialGradient(x, y, 2, x, y, 26 * u); gr.addColorStop(0, `rgba(255,236,150,${(0.7 * glow).toFixed(2)})`); gr.addColorStop(1, "rgba(255,220,100,0)"); g.fillStyle = gr; g.fillRect(x - 26 * u, y - 26 * u, 52 * u, 52 * u); g.restore(); }
  p.ell(x, y, 12 * u, 12 * u, "#e8b83a", 2.6 * u); p.ell(x, y, 8 * u, 8 * u, "#f6d264", 0);
  for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; p.stroke([[x - Math.cos(a) * 6.5 * u, y - Math.sin(a) * 6.5 * u], [x + Math.cos(a) * 6.5 * u, y + Math.sin(a) * 6.5 * u]], 1.8 * u, "#ffffff"); } };
/** a white finger band from (x, y) along angle a, length L (in u) */
const fingJd = (p, x, y, u, a, L = 15) => { const g = p.g; g.save(); g.translate(x, y); g.rotate(a); p.band([[0, 0], [L * u, 0]], WHITE_JD, 5 * u, 2 * u, "round"); g.restore(); };
/** a striped knit cuff at a hand: hand H, elbow E */
const cuffJd = (p, H, E, u) => { const dx = H[0] - E[0], dy = H[1] - E[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, a = Math.atan2(uy, ux) * 180 / Math.PI;
  ["#2f56b0", "#2f8a5a", "#c8303a", "#e0a23a"].forEach((col, i) => { const x = H[0] - ux * (9 + 3.4 * i) * u, y = H[1] - uy * (9 + 3.4 * i) * u; p.ell(x, y, 2.2 * u, 7 * u, col, 1.2 * u, 0, 360, a); }); };
/** the woolly cap (knit dome + a dhaka-pattern band + ear flaps + pom-pom); cx, by = band bottom centre, s scale */
const beanieJd = (p, cx, by, u, s = 1, rot = 0) => { const g = p.g; g.save(); g.translate(cx, by); g.rotate(rot); g.scale(s, s);
  for (const sd of [-1, 1]) { p.poly([[sd * 42 * u, -4 * u], [sd * 52 * u, 12 * u], [sd * 46 * u, 28 * u], [sd * 36 * u, 8 * u]], "#9a1e2a", 3 * u); p.stroke(curve([sd * 46 * u, 28 * u], [sd * 48 * u, 40 * u], [sd * 44 * u, 50 * u]), 2.2 * u, "#e8e0d0"); p.dot(sd * 44 * u, 51 * u, 3.4 * u, "#e8e0d0"); }
  const D = []; for (let i = 0; i <= 20; i++) { const a = Math.PI + Math.PI * i / 20; D.push([Math.cos(a) * 50 * u, -12 * u + Math.sin(a) * 52 * u]); } D.push([50 * u, 2 * u]); D.push([-50 * u, 2 * u]);
  p.poly(D, "#c8303a", 0); p.clip(D, () => { for (let i = -6; i <= 6; i++) p.stroke([[i * 8 * u, -66 * u], [i * 8 * u + 2 * u, 0]], 2.2 * u, "rgba(80,10,20,0.28)"); });
  const B = [[-52 * u, -18 * u], [52 * u, -18 * u], [54 * u, 4 * u], [-54 * u, 4 * u]]; p.poly(B, "#2a2440", 0);
  p.clip(B, () => { const cols = ["#e2b33c", "#2f9a6a", "#e2483c", "#f2ecdf", "#3a6fd0"]; for (let i = 0; i < 13; i++) for (let j = 0; j < 2; j++) p.ell(-52 * u + i * 8.6 * u + (j % 2) * 4 * u, -12 * u + j * 9 * u, 2.8 * u, 2.8 * u, cols[(i + j * 2) % 5], 0); });
  p.poly([...D.slice(0, 21), [54 * u, 4 * u], [-54 * u, 4 * u]], null, 4.5 * u);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; p.ell(Math.cos(a) * 9 * u, -66 * u + Math.sin(a) * 9 * u, 8 * u, 8 * u, i % 2 ? "#f2ecdf" : "#e8e0d0", 0); } p.ell(0, -66 * u, 12 * u, 12 * u, null, 3 * u);
  g.restore(); };

// ---------- the narrator: Curious-Manche bean head, 4 stacked sweaters, woolly cap, muffler, striped socks + sandals ----------
const OUT_MAN_JD = { jacket: "#f2b43a", pants: "#2a3048", boots: INK, skin: WHITE_DS, hat: "hair", hair: "#1a1412", hairCut: 0.3, ref: true, build: "puffJd", vol: true };
/** st: { L, R, wv, expr, blink, look, facing, tilt, headTilt, back, squash, jx (shiver x offset px),
 *        freeze 0..1 (ice block on the right hand), cap 0..1 (0 on the head -> 1 lifted in the left hand), count 0..3 (fingers up, right hand), shh, thumb,
 *        glass { tilt, level } (right hand), glassL (glass in the left hand), drops [{ t }] (0..1 fall from the glass rim to the hair), deo, phone, towel, wet 0..1,
 *        medals n, mglow, medalBite, sweat, icicle 0..1, brr 0..1 (shiver lines), blush } */
export const drawManJd = (p, st = {}) => { const o = OUT_MAN_JD, g = p.g, sq = st.squash ?? 0, jx = st.jx ?? 0;
  g.save(); if (jx) g.translate(jx, 0); if (sq) { g.translate(300, 975); g.scale(1 + 0.06 * sq, 1 - 0.06 * sq); g.translate(-300, -975); }
  let hcap = null;
  bodyFront(p, o, { mode: "stand", lift: 40, seed: 9101, expr: st.expr ?? "slyJd", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0,
    tilt: st.tilt ?? 0, headTilt: st.headTilt ?? 0, back: !!st.back, armFn: armMixBs(st.L ?? ["hang", "hang", 0], st.R ?? ["hang", "hang", 0], st.wv ?? 0),
    behind: (c) => { const { tcx, T, torsoBot, HH, u } = c; [["#2f56b0", 0.16], ["#2f8a5a", 0.11], ["#c8303a", 0.06]].forEach(([col, dy], i) => {
        const w = T.a * (0.94 - 0.03 * i), y = torsoBot - 0.04 * HH; rrDs(p, tcx - w, y - 0.04 * HH, 2 * w, (0.04 + dy) * HH, 10 * u, col, 3.6 * u);
        p.clip([[tcx - w, y], [tcx + w, y], [tcx + w, y + (0.02 + dy) * HH], [tcx - w, y + (0.02 + dy) * HH]], () => { for (let k = -8; k <= 8; k++) p.stroke([[tcx + k * 7 * u, y], [tcx + k * 7 * u + 3 * u, y + dy * HH]], 1.4 * u, "rgba(0,0,0,0.18)"); }); }); },
    front: (c) => { const { tcx, T, chin, HH, u, torsoBot, tp, sole } = c;
      // knit texture + a snowflake row on the outer (mustard) sweater
      p.clip(tp, () => { for (let r = 0; r < 9; r++) { const y = chin + 0.08 * HH + r * 0.09 * HH, pts = []; for (let k = 0; k <= 22; k++) pts.push([tcx - T.a + k * T.a / 11, y + (k % 2 ? 4 : -4) * u]); p.stroke(pts, 1.6 * u, "rgba(120,70,10,0.28)"); }
        const yb = chin + 0.46 * HH; p.band([[tcx - 1.2 * T.a, yb], [tcx + 1.2 * T.a, yb]], "#7a3a18", 0.12 * HH, 0);
        for (let i = -3; i <= 3; i++) { const x = tcx + i * 0.3 * T.a; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; p.stroke([[x - Math.cos(a) * 6 * u, yb - Math.sin(a) * 6 * u], [x + Math.cos(a) * 6 * u, yb + Math.sin(a) * 6 * u]], 1.8 * u, "#fff2d8"); } } });
      p.inkRing(tp, 5 * u, 0);
      // stacked turtlenecks (blue on top, then green, red, mustard)
      [["#e0a23a", 0.72], ["#c8303a", 0.6], ["#2f8a5a", 0.5], ["#2f56b0", 0.42]].forEach(([col, w], i) => p.ell(tcx, chin + (0.05 - 0.035 * i) * HH, w * T.a, 0.07 * HH, col, 3.4 * u));
      // muffler: a striped wrap + a tail down the chest
      if (!st.back) { const mf = [[tcx - 0.5 * T.a, chin - 0.06 * HH], [tcx + 0.5 * T.a, chin - 0.06 * HH]]; p.band(mf, "#2f9a8a", 0.09 * HH, 3 * u, "round");
        const tl = [[tcx + 0.22 * T.a, chin], [tcx + 0.34 * T.a, chin + 0.22 * HH], [tcx + 0.3 * T.a, chin + 0.42 * HH]]; p.band(tl, "#2f9a8a", 0.09 * HH, 3 * u, "butt");
        for (let k = 1; k < 4; k++) { const y = chin + k * 0.1 * HH; p.stroke([[tcx + 0.15 * T.a, y], [tcx + 0.45 * T.a, y]], 2.6 * u, "#f2ecdf"); }
        for (let k = 0; k < 5; k++) p.stroke([[tcx + (0.2 + 0.05 * k) * T.a, chin + 0.46 * HH], [tcx + (0.2 + 0.05 * k) * T.a, chin + 0.52 * HH]], 1.8 * u, "#2f9a8a"); }
      // striped socks + sandals
      for (const sd of [-1, 1]) { const fx = 300 + sd * 22 * u, fy = sole - 4 * u; rrDs(p, fx - 6 * u, fy - 26 * u, 12 * u, 26 * u, 5 * u, "#e8e2d4", 2.2 * u);
        for (let k = 0; k < 3; k++) p.stroke([[fx - 5 * u, fy - 22 * u + k * 7 * u], [fx + 5 * u, fy - 22 * u + k * 7 * u]], 2.4 * u, "#c8303a");
        p.band([[fx - sd * 6 * u, fy + 1 * u], [fx + sd * 16 * u, fy + 1 * u]], "#8a5a2a", 5 * u, 2 * u, "round"); p.stroke([[fx - 6 * u, fy - 8 * u], [fx + 6 * u, fy - 3 * u]], 2.6 * u, "#6a3a1a"); } },
    afterHead: (c) => { const u = c.u, A0 = c.arms[0], A1 = c.arms[1], L = A0?.pts[2], R = A1?.pts[2], cx = 300;
      foreBs(p, c);
      for (const A of [A0, A1]) if (A) cuffJd(p, A.pts[2], A.pts[1], u);
      if (st.towel && L) { const tw = [[c.tcx - 0.55 * c.T.a, c.chin - 0.02 * c.HH], [c.tcx - 0.9 * c.T.a, c.chin + 0.1 * c.HH], [c.tcx - 0.95 * c.T.a, c.chin + 0.5 * c.HH]]; p.band(tw, "#f2a83a", 22 * u, 3.4 * u, "round"); for (let k = 0; k < 3; k++) p.stroke([[c.tcx - 1.08 * c.T.a, c.chin + (0.16 + 0.1 * k) * c.HH], [c.tcx - 0.8 * c.T.a, c.chin + (0.16 + 0.1 * k) * c.HH]], 2 * u, "#c86a1a"); }
      if (st.medals) { const n = st.medals; for (let i = 0; i < n; i++) { if (st.medalBite && i === 1) continue; medalJd(p, c.tcx + (i - 1) * 0.42 * c.T.a, c.chin + 0.34 * c.HH + (i === 1 ? 6 * u : 0), u, st.mglow ?? 0); } }
      if (st.glassL && L) glassJd(p, L[0], L[1] - 8 * u, u * 1.1, 0, 0.7);
      if (st.glass && R) glassJd(p, R[0] + 6 * u, R[1] - 16 * u, u * 1.15, st.glass.tilt ?? 0, st.glass.level ?? 0.6);
      if (st.deo && R) deoJd(p, R[0], R[1] + 4 * u, u);
      if (st.deoL && L) deoJd(p, L[0], L[1] + 4 * u, u);
      if (st.phone && L && R) phoneHeldJd(p, (L[0] + R[0]) / 2, (L[1] + R[1]) / 2 - 10 * u, u * 1.1, st.phoneGlow ?? 0.7);
      if (st.medalBite && R) medalJd(p, R[0] + 4 * u, R[1] - 6 * u, u, 0.4);
      handsBs(p, c);
      if (st.countL && L) { const n = st.countL; for (let i = 0; i < n; i++) fingJd(p, L[0] + (i - (n - 1) / 2) * 7 * u, L[1] - 3 * u, u * 1.5, -Math.PI / 2 + (i - (n - 1) / 2) * 0.24, 15); p.ell(L[0] + 7 * u, L[1] + 2 * u, 5 * u, 4 * u, WHITE_DS, 1.8 * u); }
      if (st.count && R) { const n = st.count; for (let i = 0; i < n; i++) fingJd(p, R[0] + (i - (n - 1) / 2) * 7 * u, R[1] - 3 * u, u * 1.5, -Math.PI / 2 + (i - (n - 1) / 2) * 0.24, 15); p.ell(R[0] - 7 * u, R[1] + 2 * u, 5 * u, 4 * u, WHITE_DS, 1.8 * u); }
      if (st.thumb && R) fingJd(p, R[0], R[1] - 3 * u, u, -Math.PI / 2 - 0.1, 13);
      if (st.shh && R) { fingJd(p, R[0], R[1], u, -Math.PI / 2 - 0.05, 22); }
      if (st.freeze > 0 && R) { const k = st.freeze, g2 = p.g; g2.save(); g2.globalAlpha = 0.55 + 0.4 * k;
        const r = (12 + 16 * k) * u; p.poly([[R[0] - r, R[1] - r * 0.8], [R[0] + r * 0.6, R[1] - r], [R[0] + r, R[1] + r * 0.2], [R[0] + r * 0.2, R[1] + r], [R[0] - r * 0.9, R[1] + r * 0.6]], "rgba(200,236,255,0.92)", 2.6 * u);
        p.stroke([[R[0] - r * 0.5, R[1] - r * 0.5], [R[0] - r * 0.1, R[1] + r * 0.2]], 2.2 * u, "rgba(255,255,255,0.95)"); g2.restore();
        if (A1) { const E = A1.pts[1]; for (let i = 0; i < 6; i++) { const t = i / 6 * k, x = R[0] + (E[0] - R[0]) * t, y = R[1] + (E[1] - R[1]) * t; p.ell(x + 3 * u * Math.sin(i * 2), y, 4 * u, 3 * u, "rgba(210,240,255,0.9)", 1.2 * u); } }
        for (let i = 0; i < 3; i++) { const x = R[0] - 4 * u + i * 5 * u; p.poly([[x - 2.4 * u, R[1] + r * 0.7], [x + 2.4 * u, R[1] + r * 0.7], [x, R[1] + r * 0.7 + (8 + 6 * i % 2) * u * k]], "rgba(210,240,255,0.95)", 1.4 * u); } }
      // the lifted cap in the left hand
      if ((st.cap ?? 0) > 0 && hcap && L) { const k = st.cap; const x = hcap[0] + (L[0] + 6 * u - hcap[0]) * k, y = hcap[1] + (L[1] - 10 * u - hcap[1]) * k; beanieJd(p, x, y, u, 1, -0.5 * k); }
      // glass drops
      if (st.drops && R) { const rim = [R[0] - 8 * u, R[1] - 46 * u], top = [cx + 4 * u, c.crown + 0.05 * c.HH];
        st.drops.forEach((d, i) => { if (d.t <= 0) return; if (d.t >= 1) { if (d.t < 1.6) { const s = (d.t - 1) / 0.6; for (let k = 0; k < 4; k++) { const a = -0.5 - k * 0.7; p.dot(top[0] + (i ? 10 : -6) * u + Math.cos(a) * 14 * s * u, top[1] + Math.sin(a) * 10 * s * u, 2.4 * u * (1 - s), "#bfe6ff"); } } return; }
          const t = d.t, x = rim[0] + (top[0] + (i ? 10 : -6) * u - rim[0]) * t, y = rim[1] + (top[1] - rim[1]) * t * t; p.poly([[x, y - 9 * u], [x + 5 * u, y + 1 * u], [x, y + 6 * u], [x - 5 * u, y + 1 * u]], "#bfe6ff", 2 * u); p.dot(x - 1.5 * u, y - 1 * u, 1.4 * u, "#ffffff"); }); }
      if (st.brr > 0) { const k = st.brr; for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const x0 = cx + sd * (0.62 * c.W + i * 9 * u), pts = []; for (let j = 0; j <= 6; j++) pts.push([x0 + 4 * u * Math.sin(j * 2.2 + i), c.hc - 0.3 * c.HH + j * 0.1 * c.HH * k]); p.stroke(pts, 2.6 * u, "rgba(160,220,255,0.95)"); } } },
    headExtra: (c) => { const { cx, crown, HH, W, u, hc } = c; hcap = [cx, crown + 0.26 * HH];
      if (st.back) { hairBack(p, c, "#1a1412", false); if ((st.cap ?? 0) <= 0) beanieJd(p, cx, crown + 0.26 * HH, u); return; }
      if ((st.wet ?? 0) > 0) { const g2 = p.g; g2.save(); g2.globalAlpha = st.wet; for (let i = 0; i < 4; i++) p.stroke(curve([cx - 0.3 * W + i * 0.16 * W, crown + 0.12 * HH], [cx - 0.26 * W + i * 0.16 * W, crown + 0.06 * HH], [cx - 0.22 * W + i * 0.16 * W, crown + 0.12 * HH]), 2.4 * u, "rgba(200,236,255,0.95)"); g2.restore(); }
      if ((st.cap ?? 0) <= 0) beanieJd(p, cx, crown + 0.26 * HH, u);
      if (st.blush) for (const sd of [-1, 1]) p.ell(cx + sd * 0.3 * W, hc + 0.12 * W, 0.07 * W, 0.04 * W, "rgba(120,180,255,0.5)", 0);
      if (st.sweat) sweat(p, c, st.sweat);
      if ((st.icicle ?? 0) > 0) { const k = st.icicle; p.poly([[cx + 2 * u, hc + 0.06 * HH], [cx + 10 * u, hc + 0.06 * HH], [cx + 6 * u, hc + (0.06 + 0.12 * k) * HH]], "rgba(210,240,255,0.95)", 1.8 * u); } } });
  g.restore(); };

// ---------- Aama: sari + a warm pashmina shawl over the shoulders, glasses on a chain, a steaming tea mug / her phone ----------
const OUT_AAMA_JD = { jacket: "#8a2a4a", dress: "#8a2a4a", pants: "#2a2030", boots: INK, skin: WHITE_DS, hat: "hair", hair: "#2a1e1a", hairCut: 0.38, ref: true, build: "refBsStout", vol: true };
/** st: { mode sit|stand, L, R, wv, expr, blink, look, facing, headTilt, gl (glasses slide), glint 0..1, glow 0..1 (phone light on the face), mug 0/1, t (steam phase), phone 0/1, thumb 0/1 } */
export const drawAamaJd = (p, st = {}) => { const o = OUT_AAMA_JD, g = p.g;
  const body = () => bodyFront(p, o, { mode: st.mode === "sit" ? "sit" : "stand", lift: 40, seed: 7201, expr: st.expr ?? "momOkJd", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0,
    tilt: st.tilt ?? 0, headTilt: st.headTilt ?? 0, armFn: armMixBs(st.L ?? ["hang", "hang", 0], st.R ?? ["hang", "hang", 0], st.wv ?? 0),
    behind: (c) => p.ell(c.tcx + 0.4 * c.W, c.crown + 0.42 * c.HH, 20 * c.u, 18 * c.u, o.hair, 3 * c.u),
    front: (c) => { sariKh(p, c); const { tcx, T, chin, HH, u, tp } = c;
      // pashmina shawl: a wide band over both shoulders, ends hanging down the front, fringed
      const sh = [[tcx - 1.12 * T.a, chin + 0.42 * HH], [tcx - 0.9 * T.a, chin - 0.02 * HH], [tcx, chin + 0.08 * HH], [tcx + 0.9 * T.a, chin - 0.02 * HH], [tcx + 1.12 * T.a, chin + 0.42 * HH], [tcx + 0.62 * T.a, chin + 0.6 * HH], [tcx + 0.4 * T.a, chin + 0.22 * HH], [tcx - 0.4 * T.a, chin + 0.22 * HH], [tcx - 0.62 * T.a, chin + 0.6 * HH]];
      p.poly(sh, "#5a6a8a", 3.4 * u); p.clip(sh, () => { for (let i = -10; i <= 10; i++) p.stroke([[tcx + i * 10 * u, chin - 0.1 * HH], [tcx + i * 10 * u + 20 * u, chin + 0.7 * HH]], 1.4 * u, "rgba(220,230,250,0.22)"); p.band([[tcx - 1.2 * T.a, chin + 0.36 * HH], [tcx + 1.2 * T.a, chin + 0.36 * HH]], "#c8a24a", 5 * u, 0); });
      for (const sd of [-1, 1]) for (let k = 0; k < 5; k++) { const x = tcx + sd * (0.66 + 0.1 * k) * T.a; p.stroke([[x, chin + (0.58 - 0.04 * k) * HH], [x, chin + (0.66 - 0.04 * k) * HH]], 1.8 * u, "#5a6a8a"); } },
    afterHead: (c) => { foreBs(p, c); const u = c.u, A0 = c.arms[0], A1 = c.arms[1], L = A0?.pts[2], R = A1?.pts[2];
      if (st.mug && R) mugJd(p, R[0] + 4 * u, R[1] - 12 * u, u, st.t ?? 0, st.steam ?? 1);
      if (st.phone && L && R) phoneHeldJd(p, (L[0] + R[0]) / 2, (L[1] + R[1]) / 2 - 10 * u, u * 1.1, 0.8);
      handsBs(p, c);
      if (st.thumb && L) fingJd(p, L[0], L[1] - 3 * u, u, -Math.PI / 2 + 0.1, 13);
      for (const A of [A0, A1]) if (A) banglesDs(p, A.pts[2], A.pts[1], u); },
    headExtra: (c) => { const { cx, hc, HH, W, u } = c;
      p.ell(cx, hc - 0.29 * HH, 4.5 * u, 5.5 * u, "#d8142a", 1.2 * u);
      earringsKh(p, c, "#e8b83a"); glassesKh(p, c, st.gl ?? 0.25, st.facing ?? 0, true, st.glint ?? 0);
      if ((st.glow ?? 0) > 0) { const g2 = p.g; g2.save(); g2.globalCompositeOperation = "lighter"; const gr = g2.createRadialGradient(cx, hc + 0.1 * HH, 4, cx, hc + 0.1 * HH, 0.6 * W); gr.addColorStop(0, `rgba(120,170,255,${(0.35 * st.glow).toFixed(2)})`); gr.addColorStop(1, "rgba(120,170,255,0)"); g2.fillStyle = gr; g2.fillRect(cx - W, hc - W, 2 * W, 2 * W); g2.restore(); } } });
  if (st.mode === "sit") seatedP(p, o, seatLegBs(o), 0.2, body); else body(); };

// ---------- the cat (600 x 500, soles at 480): fluffy ginger tabby. st { pose sit|walk, ph, expr open|squint|happy|cough|judge, nod, look, tail } ----------
export const drawCatJd = (p, st = {}) => { const g = p.g, col = "#e89a4a", dk = "#b8662a", cr = "#fbefdc", pose = st.pose ?? "sit", ph = st.ph ?? 0, ex = st.expr ?? "open", nod = st.nod ?? 0, lk = st.look ?? 0;
  const tailW = 0.4 * Math.sin((st.tail ?? 0) * 6.283);
  if (pose === "walk") {
    // side view, facing card right
    const t = [[150, 300], [96, 250 + 30 * tailW], [70, 170 + 20 * tailW]]; p.band(curve(...t), col, 34, 6, "round");
    for (const [x, s] of [[190, 0], [230, 0.5], [370, 0.5], [410, 0]]) { const sw = 22 * Math.sin((ph + s) * 6.283); p.band([[x, 330], [x + sw, 470]], x < 300 ? dk : col, 30, 6, "round"); p.ell(x + sw, 472, 18, 9, cr, 4); }
    p.ell(300, 320, 150, 86, col, 7); p.clip([[150, 230], [450, 230], [450, 410], [150, 410]], () => { for (let i = 0; i < 6; i++) p.band([[200 + i * 40, 240], [210 + i * 40, 290]], dk, 12, 0, "round"); p.ell(330, 380, 90, 34, cr, 0); });
    p.ell(300, 320, 150, 86, null, 7);
    const hx = 450, hy = 236 + 6 * nod; p.poly([[hx - 64, hy - 40], [hx - 56, hy - 108], [hx - 12, hy - 60]], col, 6); p.poly([[hx + 6, hy - 64], [hx + 40, hy - 108], [hx + 62, hy - 36]], col, 6);
    p.ell(hx, hy, 80, 70, col, 7); p.ell(hx + 22, hy + 30, 38, 28, cr, 0); faceCatJd(p, hx, hy, ex, lk);
    return; }
  // sitting, front view
  const bob = 4 * Math.sin(ph * 6.283), t2 = [[390, 450], [480, 420 + 30 * tailW], [500, 330 + 40 * tailW]]; p.band(curve(...t2), col, 34, 6, "round");
  p.poly([[180, 470], [200, 300], [300, 250], [400, 300], [420, 470]], col, 7); p.clip([[180, 470], [200, 300], [300, 250], [400, 300], [420, 470]], () => { p.ell(300, 380, 70, 100, cr, 0); for (let i = 0; i < 4; i++) p.band([[190, 320 + i * 40], [230, 330 + i * 40]], dk, 12, 0, "round"); for (let i = 0; i < 4; i++) p.band([[410, 320 + i * 40], [370, 330 + i * 40]], dk, 12, 0, "round"); });
  p.poly([[180, 470], [200, 300], [300, 250], [400, 300], [420, 470]], null, 7);
  for (const x of [255, 345]) p.ell(x, 468, 30, 16, cr, 5);
  const hx = 300, hy = 200 + bob + 14 * nod; p.poly([[hx - 96, hy - 40], [hx - 90, hy - 128], [hx - 30, hy - 82]], col, 6); p.poly([[hx + 30, hy - 82], [hx + 90, hy - 128], [hx + 96, hy - 40]], col, 6);
  p.poly([[hx - 84, hy - 54], [hx - 82, hy - 108], [hx - 48, hy - 80]], "#f2a8a8", 0); p.poly([[hx + 48, hy - 80], [hx + 82, hy - 108], [hx + 84, hy - 54]], "#f2a8a8", 0);
  p.ell(hx, hy, 112, 92, col, 7); p.clip([[hx - 112, hy - 92], [hx + 112, hy - 92], [hx + 112, hy + 92], [hx - 112, hy + 92]], () => { for (const i of [-1, 0, 1]) p.band([[hx + i * 22, hy - 92], [hx + i * 18, hy - 56]], dk, 10, 0, "round"); });
  p.ell(hx, hy + 38, 52, 34, cr, 0); faceCatJd(p, hx, hy, ex, lk); };
const faceCatJd = (p, hx, hy, ex, lk) => { const g = p.g;
  for (const s of [-1, 1]) { const x = hx + s * 40 + lk * 8, y = hy - 4;
    if (ex === "happy") p.arc(x, y + 4, 14, 10, 200, 340, 6);
    else if (ex === "cough") p.stroke([[x + 10 * s, y - 10], [x - 10 * s, y], [x + 10 * s, y + 10]], 6);
    else if (ex === "squint" || ex === "judge") { p.ell(x, y, 18, ex === "squint" ? 6 : 10, "#c8e05a", 4); p.stroke([[x - 20, y - (ex === "squint" ? 3 : 6)], [x + 20, y - (ex === "squint" ? 3 : 6)]], 6); p.dot(x + lk * 3, y, 3); }
    else { p.ell(x, y, 18, 22, "#c8e05a", 4); p.ell(x + lk * 5, y + 2, 6, 15, INK, 0); p.dot(x + lk * 5 - 4, y - 6, 3.4, "#ffffff"); } }
  p.poly([[hx - 10, hy + 22], [hx + 10, hy + 22], [hx, hy + 32]], "#e86a7a", 3);
  if (ex === "cough") { p.ell(hx, hy + 50, 18, 16, "#5a1e28", 4); p.ell(hx + 4, hy + 58, 9, 6, "#e86a7a", 0); } else { p.arc(hx - 9, hy + 36, 9, 8, 0, 160, 4); p.arc(hx + 9, hy + 36, 9, 8, 20, 180, 4); }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.stroke([[hx + s * 34, hy + 30 + i * 8], [hx + s * 96, hy + 22 + i * 14]], 2.6); };

// ---------- cards: timer pop, sound squiggles, tick, calendar, reels phone, no-Aama sticker, paper plane, tap hand, fog, frost edges, ice crack ----------
/** a phone timer pop (420 x 300): mins rolls 1 -> 10; k = pop scale */
export const drawTimerJd = (p, mins = 1, k = 1, wob = 0) => { const g = p.g; g.save(); g.translate(210, 150); g.scale(k, k); g.rotate(wob * 0.05); g.translate(-210, -150);
  rrDs(p, 30, 50, 360, 200, 40, "#1e2433", 8); rrDs(p, 44, 64, 332, 172, 30, "#2c3448", 0);
  p.ell(110, 150, 46, 46, "#f2f2ea", 6); p.stroke([[110, 150], [110, 116]], 6); p.stroke([[110, 150], [134, 150]], 6); p.band([[98, 96], [122, 96]], "#e8662a", 10, 4, "round");
  const s = npDs(String(Math.max(1, Math.min(10, Math.round(mins)))).padStart(2, "0")) + ":००"; txtJd(g, s, 270, 152, 70, mins >= 10 ? "#ffd23a" : "#ffffff");
  g.restore(); };
/** water-sound squiggles leaking under a door (500 x 300), t loops */
export const drawSquigJd = (p, t = 0) => { const g = p.g; for (let i = 0; i < 3; i++) { const u2 = (t + i / 3) % 1, a = Math.sin(Math.PI * u2); g.save(); g.globalAlpha = a; const y = 230 - 160 * u2, pts = []; for (let k = 0; k <= 12; k++) pts.push([90 + k * 26, y + 12 * Math.sin(k * 1.2 + u2 * 8 + i)]); p.stroke(pts, 22, "#ffffff"); p.stroke(pts, 11, "#2a7ac0");
    txtJd(g, i % 2 ? "छल" : "छल छल", 250 + (i - 1) * 60, y - 30, 40 + 10 * u2, "#ffffff", "#2a5a8a", 8); g.restore(); } };
/** a green tick in a circle (300 x 300), k pop */
export const drawTickJd = (p, k = 1) => { const g = p.g; g.save(); g.translate(150, 150); g.scale(k, k); g.translate(-150, -150); p.ell(150, 150, 110, 110, "#2fa85a", 9); p.band([[96, 154], [136, 196], [208, 108]], "#ffffff", 26, 0, "round"); g.restore(); };
/** the winter wall calendar (400 x 520): पुस + year, a snowflake; flip 0..1 lifts the page */
export const drawCalJd = (p, yr, next = null, flip = 0) => { const g = p.g;
  const page = (y, k) => { g.save(); if (k > 0) { g.translate(200, 60); g.scale(1, Math.max(0.02, 1 - k)); g.translate(-200, -60); g.globalAlpha = 1 - 0.3 * k; }
    p.poly([[20, 60], [380, 60], [380, 500], [20, 500]], "#fbf6ea", 6); p.poly([[20, 60], [380, 60], [380, 200], [20, 200]], "#2f56b0", 6);
    txtJd(g, "पुस", 200, 100, 48, "#ffffff"); txtJd(g, y, 200, 160, 64, "#fff2b8");
    for (let k2 = 0; k2 < 3; k2++) { const a = k2 * Math.PI / 3; p.stroke([[200 - Math.cos(a) * 70, 330 - Math.sin(a) * 70], [200 + Math.cos(a) * 70, 330 + Math.sin(a) * 70]], 10, "#5ab8e8"); }
    p.ell(200, 330, 16, 16, "#ffffff", 4); txtJd(g, "जाडो", 200, 450, 44, "#2f56b0"); g.restore(); };
  if (next) page(next, 0); page(yr, flip);
  for (const x of [110, 290]) { p.ell(x, 58, 9, 9, "#a8acb4", 3); p.stroke([[x, 40], [x, 64]], 4); } };
/** a mini narrator head (for the reel thumbnail) at (x, y), scale s */
const miniManJd = (p, x, y, s) => { const u = s; p.ell(x, y, 70 * u, 64 * u, WHITE_DS, 5 * u); for (const sd of [-1, 1]) { p.ell(x + sd * 24 * u, y + 4 * u, 9 * u, 11 * u, "#ffffff", 3 * u); p.dot(x + sd * 24 * u + 3 * u, y + 2 * u, 4.4 * u); }
  p.band([[x - 34 * u, y - 18 * u], [x - 14 * u, y - 22 * u]], INK, 5 * u, 0, "round"); p.band([[x + 14 * u, y - 26 * u], [x + 34 * u, y - 20 * u]], INK, 5 * u, 0, "round");
  p.ell(x + 2 * u, y + 32 * u, 9 * u, 7 * u, "#5a1e28", 2.4 * u); beanieJd(p, x, y - 30 * u, u * 1.3); };
/** Aama's phone in close-up (600 x 1100): st { scroll (feed offset 0..), land 0/1 (THIS reel), glow, play } */
export const drawReelPhoneJd = (p, st = {}) => { const g = p.g; rrDs(p, 40, 30, 520, 1040, 70, "#1a1a22", 10); rrDs(p, 64, 60, 472, 980, 46, "#0e0e14", 0);
  const S = [[64, 60], [536, 60], [536, 1040], [64, 1040]];
  p.clip(S, () => { const cols = [["#3a8a5a", "#9ad06a"], ["#c8604a", "#f2c06a"], ["#4a5ad0", "#9ab0ff"], ["#a84a8a", "#f2a0d0"]];
    if (!st.land) { const off = (st.scroll ?? 0) % 1; for (let i = -1; i < 3; i++) { const y0 = 60 + (i + off) * 980, c = cols[((i + Math.floor(st.scroll ?? 0)) % 4 + 4) % 4]; const gr = g.createLinearGradient(0, y0, 0, y0 + 980); gr.addColorStop(0, c[0]); gr.addColorStop(1, c[1]); g.fillStyle = gr; g.fillRect(64, y0, 472, 980);
        p.ell(300, y0 + 420, 120, 120, "rgba(255,255,255,0.25)", 0); p.ell(300, y0 + 400, 60, 60, "rgba(255,255,255,0.35)", 0); p.poly([[280, y0 + 370], [330, y0 + 400], [280, y0 + 430]], "rgba(255,255,255,0.85)", 0); } }
    else { const gr = g.createLinearGradient(0, 60, 0, 1040); gr.addColorStop(0, "#9ad0e8"); gr.addColorStop(1, "#3a6a9a"); g.fillStyle = gr; g.fillRect(64, 60, 472, 980);
      for (let i = 0; i < 30; i++) p.dot(80 + 440 * rndJd(i, 3), 80 + 940 * rndJd(i, 4), 4 + 4 * rndJd(i, 5), "rgba(255,255,255,0.7)");
      miniManJd(p, 300, 520, 1.9); txtJd(g, "३ जाडो, ० नुहाइ", 300, 250, 62, "#ffffff", "#1a2a4a", 12); }
    // reels UI: right rail icons + a caption bar
    for (let i = 0; i < 3; i++) { const y = 640 + i * 110; p.ell(480, y, 30, 30, "rgba(255,255,255,0.9)", 4); } p.poly([[466, 630], [494, 640], [466, 650]], "#ff4a6a", 0);
    rrDs(p, 90, 900, 300, 26, 13, "rgba(255,255,255,0.7)", 0); rrDs(p, 90, 944, 200, 22, 11, "rgba(255,255,255,0.5)", 0); });
  if ((st.glow ?? 0) > 0) { g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = st.glow; const gl = g.createRadialGradient(300, 550, 40, 300, 550, 520); gl.addColorStop(0, "rgba(140,190,255,0.35)"); gl.addColorStop(1, "rgba(140,190,255,0)"); g.fillStyle = gl; g.fillRect(0, 0, 600, 1100); g.restore(); }
  p.ell(300, 84, 34, 8, "#0a0a0e", 0); };
/** the "no Aama" sticker (400 x 400): a mini Aama face (bun, glasses) under a red circle-slash; k pop */
export const drawStickerJd = (p, k = 1) => { const g = p.g; g.save(); g.translate(200, 200); g.scale(k, k); g.rotate(-0.12); g.translate(-200, -200);
  p.ell(200, 200, 170, 170, "#ffffff", 10); p.ell(268, 130, 40, 36, "#2a1e1a", 6); p.ell(200, 210, 96, 92, WHITE_DS, 7);
  for (const s of [-1, 1]) { p.ell(200 + s * 38, 206, 24, 22, null, 6); p.dot(200 + s * 38, 206, 6); } p.stroke([[176, 206], [224, 206]], 5); p.arc(200, 250, 22, 14, 20, 160, 6); p.ell(200, 150, 7, 8, "#d8142a", 2);
  p.ell(200, 200, 150, 150, null, 26, 0, 360, 0); p.g.strokeStyle = "#d8142a"; p.ell(200, 200, 150, 150, null, 0); p.arc(200, 200, 150, 150, 0, 360, 22, "#d8142a"); p.band([[94, 306], [306, 94]], "#d8142a", 26, 0, "round"); g.restore(); };
/** a paper plane (300 x 200) */
export const drawPlaneJd = (p) => { p.poly([[20, 110], [280, 30], [130, 180]], "#ffffff", 7); p.poly([[130, 180], [150, 120], [280, 30]], "#d8dce6", 6); p.stroke([[20, 110], [150, 120]], 5); };
/** his sweater-cuffed hand turning the tap (1000 x 420), from the left edge; turn 0..1 rotates the wrist, grip 0..1 */
export const drawTapHandJd = (p, st = {}) => { const g = p.g, tu = st.turn ?? 0;
  const sl = [[-20, 150], [520, 170], [540, 270], [-20, 300]]; p.poly(sl, "#e0a23a", 7); p.clip(sl, () => { for (let r = 0; r < 4; r++) { const pts = []; for (let k = 0; k <= 22; k++) pts.push([-20 + k * 26, 180 + r * 30 + (k % 2 ? 6 : -6)]); p.stroke(pts, 3, "rgba(120,70,10,0.35)"); } });
  ["#e0a23a", "#c8303a", "#2f8a5a", "#2f56b0"].forEach((c, i) => p.poly([[520 + i * 18, 168 + i * 2], [542 + i * 18, 170 + i * 2], [560 + i * 18, 268 - i * 2], [538 + i * 18, 270 - i * 2]], c, 5));
  g.save(); g.translate(700, 220); g.rotate(-0.5 * tu); p.ell(0, 0, 64, 54, WHITE_DS, 7); for (let i = 0; i < 4; i++) { const y = -38 + i * 25; p.ell(52, y, 24, 13, WHITE_DS, 6); } p.ell(-6, -58, 16, 28, WHITE_DS, 6, 0, 360, -20); g.restore(); };
/** a soft fog puff for the deo cloud (300 x 300): k density 0..1, seed */
export const drawFogJd = (p, k = 1, seed = 1) => { const g = p.g; g.save(); g.globalAlpha = 0.85 * k; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + seed, r = 60 + 30 * rndJd(i, seed);
    const x = 150 + 52 * Math.cos(a), y = 160 + 40 * Math.sin(a); const gr = g.createRadialGradient(x, y, 4, x, y, r); gr.addColorStop(0, "rgba(246,248,252,0.95)"); gr.addColorStop(0.6, "rgba(236,240,248,0.6)"); gr.addColorStop(1, "rgba(236,240,248,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } g.restore(); };
/** frost creeping in from the frame corners (540 x 960 screen card), k 0..1 */
export const drawFrostEdgeJd = (p, k = 1) => { const g = p.g; if (k <= 0) return; for (const [cx, cy] of [[0, 960], [540, 960], [0, 520], [540, 600]]) { const r = 230 * k + (cy < 900 ? -90 : 0); if (r <= 0) continue; const gr = g.createRadialGradient(cx, cy, 10, cx, cy, r); gr.addColorStop(0, "rgba(225,245,255,0.85)"); gr.addColorStop(1, "rgba(225,245,255,0)"); g.fillStyle = gr; g.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    g.save(); g.globalAlpha = 0.85; for (let i = 0; i < 7; i++) { const a = Math.atan2(480 - cy, 270 - cx) + (i - 3) * 0.22, L = r * (0.5 + 0.4 * rndJd(i, cx + cy)); let x = cx, y = cy; const pts = [[x, y]]; for (let j = 1; j <= 5; j++) { x += Math.cos(a + 0.3 * Math.sin(j * 3 + i)) * L / 5; y += Math.sin(a + 0.3 * Math.sin(j * 3 + i)) * L / 5; pts.push([x, y]); } p.stroke(pts, 3, "rgba(255,255,255,0.9)"); } g.restore(); } };
/** an ice crack star (300 x 300) where the finger touched, t 0..1 */
export const drawIceStarJd = (p, t = 1) => { const g = p.g, k = Math.min(1, t * 1.6); g.save(); g.globalAlpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + 0.2, L = (50 + 60 * rndJd(i, 7)) * k; p.stroke([[150, 150], [150 + Math.cos(a) * L * 0.5 + 6 * Math.sin(i), 150 + Math.sin(a) * L * 0.5], [150 + Math.cos(a) * L, 150 + Math.sin(a) * L]], 6, "rgba(255,255,255,0.95)"); } p.ell(150, 150, 20 * k, 20 * k, "rgba(220,245,255,0.95)", 0); g.restore(); };
/** probe (dev): head + hand points of a card for a pose set, design px */
export const probeJd = (p, who, L, R, mode = "stand") => { let out = null; const o = who === "man" ? OUT_MAN_JD : OUT_AAMA_JD;
  const run = () => bodyFront(p, o, { mode, seed: who === "man" ? 9101 : 7201, armFn: armMixBs(L, R, 0), afterHead: (c) => { out = { crown: c.crown, hc: c.hc, chin: c.chin, W: c.W, u: c.u, torsoBot: c.torsoBot, L: c.arms[0].pts[2], R: c.arms[1].pts[2] }; } });
  if (mode === "sit") seatedP(p, o, seatLegBs(o), 0.2, run); else run(); return out; };

/** the hook insert (600 x 1000): a knit-cuffed forearm from the top, index finger dipped into the water at the bottom; freeze 0..1 ices it over */
export const drawDipJd = (p, { freeze = 0 } = {}) => { const g = p.g, k = freeze, skin = k > 0 ? `rgb(${Math.round(255 - 40 * k)},${Math.round(250 - 10 * k)},${Math.round(250 + 5 * k)})` : WHITE_JD;
  // sweater sleeve (4 layers peeking) from the top edge
  const cols = ["#e0a23a", "#c8303a", "#2f8a5a", "#2f56b0"]; cols.forEach((c, i) => p.poly([[150 + i * 10, -20], [450 - i * 10, -20], [430 - i * 12, 250 + i * 40], [170 + i * 12, 250 + i * 40]], c, 7));
  for (let i = 0; i < 4; i++) p.ell(300, 250 + i * 40, 128 - i * 12, 22, cols[i], 6);
  // the hand (fist, knuckles down) + the index finger going straight down into the water
  p.ell(300, 470, 120, 110, skin, 7);
  for (let i = 0; i < 3; i++) p.ell(222 + i * 62, 556, 34, 30, skin, 6);
  p.band([[355, 520], [355, 900]], skin, 58, 7, "round");
  p.stroke([[300, 420], [330, 450]], 5, "rgba(40,30,50,0.35)");
  if (k > 0) { g.save(); g.globalAlpha = 0.5 + 0.45 * k;
    const r = 80 + 40 * k; p.poly([[355 - r * 0.7, 900 - r * 2.4 * k], [355 + r * 0.8, 880 - r * 2.2 * k], [355 + r, 940], [355 - r * 0.9, 950]], "rgba(200,236,255,0.92)", 6);
    p.stroke([[330, 900 - 150 * k], [345, 900 - 40 * k]], 6, "rgba(255,255,255,0.95)"); g.restore();
    for (let i = 0; i < 7; i++) { const y = 560 + i * 45, x = 355 + (i % 2 ? 34 : -34); if (y < 900 - 320 * k) continue; p.ell(x, y, 16, 11, "rgba(210,240,255,0.95)", 3); }
    for (let i = 0; i < 5; i++) { const x = 140 + i * 50; p.poly([[x - 8, 578], [x + 8, 578], [x, 578 + (20 + 14 * (i % 2)) * k]], "rgba(210,240,255,0.95)", 3); } }
};

// ================= "बत्ती पनि बिदामा" (batti-bida) cast, Nepali comedy rant; appended after jado.js (same module scope:
// bodyFront, seatedP, seatLegBs, armMixBs, handsBs, foreBs, hairBack, sweat, curve, mix, INK, FACE, POSES, BUILD, topiM, txtKh,
// rrDs, npDs, WHITE_DS, fingJd, cuffJd ...). Suffix Bt on every name.
// Rules (scripts/batti-bida.md): roast the weekend-cut pattern, no logos, no officials, no real notices, no end time on screen.
const rndBt = (i, s = 1) => { const x = Math.sin(i * 71.3 + s * 19.7) * 43758.5453; return x - Math.floor(x); };
const WHITE_BT = "#F4F3EF";
const txtBt = (g, s, x, y, px, col, stroke = null, sw = 0, align = "center", weight = "bold") => txtKh(g, s, x, y, px, col, stroke, sw, align, weight);
BUILD.hoodBt = { a: 140, torso: 0.9, legs: 0.76, tw: 1.15 };

// ---------- faces (his signature: one raised eyebrow) ----------
FACE.sleepyBt = { eye: ["lid", "lid"], brow: [-2, -2], mouth: "smile" };
FACE.yawnBt = { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "O" };
FACE.hopeBt = { eye: ["happy", "happy"], brow: [-7, -5], mouth: "smileWide" };
FACE.blissBt = { eye: ["happy", "happy"], brow: [-3, -3], mouth: "smile" };
FACE.deadBt = { eye: ["dot", "dot"], brow: [0, 0], mouth: "dash" };
FACE.sideBt = { eye: ["lid", "lid"], brow: [-9, 1], mouth: "dash" };
FACE.fakeBt = { eye: ["happy", "happy"], brow: [-4, 3], mouth: "smileWide" };
FACE.crackBt = { eye: ["lid", "shock"], brow: [5, -9], mouth: "wave" };
FACE.madBt = { eye: ["slit", "slit"], brow: [8, 8], mouth: "teeth" };
FACE.sarcBt = { eye: ["lid", "lid"], brow: [-10, 2], mouth: "smirk" };
FACE.squintBt = { eye: ["squeeze", "squeeze"], brow: [-2, -2], mouth: "dash" };
FACE.flatBt = { eye: ["small", "small"], brow: [1, 1], mouth: "dash" };
FACE.askBt = { eye: ["dot", "dot"], brow: [-10, -1], mouth: "o" };
FACE.workBt = { eye: ["lid", "lid"], brow: [2, 2], mouth: "frown" };
FACE.coolBt = { eye: ["lid", "lid"], brow: [-2, -2], mouth: "smile" };

// ---------- arm poses (index 0 = card left, 1 = card right) ----------
POSES.stretchBt = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [S[0] + 0.32 * c.T.a, S[1] - 0.32 * c.HH], [S[0] + 0.46 * c.T.a + 8 * c.u, c.crown - 0.12 * c.HH]], front: false }]; };
POSES.stretch2Bt = (c) => { const L = c.sh(-1), R = c.sh(1); return [{ pts: [L, [L[0] - 0.3 * c.T.a, L[1] - 0.34 * c.HH], [L[0] - 0.36 * c.T.a, c.crown - 0.16 * c.HH]], front: false }, { pts: [R, [R[0] + 0.3 * c.T.a, R[1] - 0.34 * c.HH], [R[0] + 0.36 * c.T.a, c.crown - 0.16 * c.HH]], front: false }]; };
POSES.shrugBt = (c) => { const L = c.sh(-1), R = c.sh(1); return [{ pts: [L, [L[0] - 0.55 * c.T.a, L[1] + 0.3 * c.HH], [L[0] - 1.05 * c.T.a, L[1] + 0.02 * c.HH]], front: false }, { pts: [R, [R[0] + 0.55 * c.T.a, R[1] + 0.3 * c.HH], [R[0] + 1.05 * c.T.a, R[1] + 0.02 * c.HH]], front: false }]; };
POSES.oneUpBt = (c) => { const S = c.sh(1); return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [c.tcx + 1.05 * c.T.a + 16 * c.u, S[1] + 0.08 * c.HH], [c.tcx + 0.8 * c.T.a + 24 * c.u, S[1] - 0.42 * c.HH]], front: false }]; };
POSES.clutchBt = (c) => { const L = c.sh(-1), R = c.sh(1), y = c.chin + 0.12 * c.HH; return [{ pts: [L, [L[0] - 0.3 * c.T.a, y + 0.3 * c.HH], [c.tcx - 0.12 * c.T.a, y]], front: true }, { pts: [R, [R[0] + 0.3 * c.T.a, y + 0.3 * c.HH], [c.tcx + 0.12 * c.T.a, y + 4 * c.u]], front: true }]; };
POSES.typeBt = (c) => { const L = c.sh(-1), R = c.sh(1), y = c.chin + 0.5 * c.HH; return [{ pts: [L, [L[0] - 0.2 * c.T.a, y - 0.1 * c.HH], [c.tcx - 0.4 * c.T.a, y]], front: true }, { pts: [R, [R[0] + 0.2 * c.T.a, y - 0.1 * c.HH], [c.tcx + 0.4 * c.T.a, y]], front: true }]; };
POSES.waveHiBt = (c) => { const S = c.sh(1), w = c.wv ?? 0; return [{ pts: c.hang(-1, 0), front: false }, { pts: [S, [S[0] + 0.5 * c.T.a, S[1] - 0.1 * c.HH], [S[0] + (0.62 + 0.12 * Math.sin(w * 6.283)) * c.T.a, S[1] - 0.42 * c.HH]], front: false }]; };

// ---------- the narrator: Curious-Manche white bean head, dhaka topi, hoodie (+ a blanket cape), or Monday's office shirt ----------
const OUT_NARR_BT = { jacket: "#2f6a9a", pants: "#3a3048", boots: INK, skin: WHITE_DS, hat: "hair", hair: "#1a1412", hairCut: 0.36, ref: true, build: "hoodBt", vol: true };
const OUT_OFF_BT = [{ jacket: "#f2f2ee", pants: "#2a3048" }, { jacket: "#cfe0f2", pants: "#3a3a44" }, { jacket: "#f2dcc8", pants: "#2a2a30", dress: null }, { jacket: "#e8e0f2", pants: "#30303a" }];
const blanketPathBt = (c) => { const { tcx, T, chin, HH, u, torsoBot } = c; return [[tcx - 1.28 * T.a, chin + 0.02 * HH], [tcx - 1.42 * T.a, torsoBot + 0.04 * HH], [tcx - 1.2 * T.a, torsoBot + 0.12 * HH], [tcx + 1.2 * T.a, torsoBot + 0.12 * HH], [tcx + 1.42 * T.a, torsoBot + 0.04 * HH], [tcx + 1.28 * T.a, chin + 0.02 * HH], [tcx, chin - 0.08 * HH]]; };
const blanketFillBt = (p, pts, u) => { p.poly(pts, "#a8582e", 4.5 * u); p.clip(pts, () => { for (let i = -12; i <= 12; i++) { p.stroke([[300 + i * 26 * u, 0], [300 + i * 26 * u, 1000]], 9 * u, "rgba(232,190,90,0.55)"); p.stroke([[0, 300 + i * 26 * u], [600, 300 + i * 26 * u]], 9 * u, "rgba(232,190,90,0.4)"); } }); };
/** st: { L, R, wv, expr, blink, look, facing, tilt, headTilt, back, squash, blanket 0/1 (cape), office 0/1, v (colleague variant), topi 0/1 (default 1),
 *        shades 0..1, phone 0/1 (lit phone held at the chest), count, sweat, steam 0..1, twitch 0..1, mode stand|sit, badge, mug } */
export const drawNarrBt = (p, st = {}) => { const off = !!st.office, o = { ...OUT_NARR_BT, ...(off ? OUT_OFF_BT[(st.v ?? 0) % 4] : {}) }, g = p.g, sq = st.squash ?? 0;
  if (st.v) { o.hair = ["#1a1412", "#2a1e1a", "#3a2a1a", "#1a1a22"][st.v % 4]; o.hairCut = st.v % 2 ? 0.3 : 0.38; }
  g.save(); if (sq) { g.translate(300, 975); g.scale(1 + 0.06 * sq, 1 - 0.06 * sq); g.translate(-300, -975); }
  const run = () => bodyFront(p, o, { mode: st.mode ?? "stand", phase: st.phase ?? 0, lift: 40, seed: 9301 + (st.v ?? 0) * 17, expr: st.expr ?? "sarcBt", blink: st.blink ?? 0, look: st.look ?? 0, facing: st.facing ?? 0,
    tilt: st.tilt ?? 0, headTilt: st.headTilt ?? 0, back: !!st.back, armFn: armMixBs(st.L ?? ["hang", "hang", 0], st.R ?? ["hang", "hang", 0], st.wv ?? 0),
    behind: (c) => { const { tcx, T, chin, HH, u } = c;
      if (st.blanket && !off) { const pts = blanketPathBt(c); g.save(); g.translate(0, -0.02 * HH); blanketFillBt(p, pts.map(([x, y]) => [tcx + (x - tcx) * 1.05, y]), u); g.restore(); }
      if (!off && !st.blanket) p.ell(tcx, chin + 0.02 * HH, 0.9 * T.a, 0.1 * HH, mix(o.jacket, "#000000", 0.25), 3.6 * u); },   // hood bunched behind the neck
    front: (c) => { const { tcx, T, chin, HH, u, torsoBot, tp } = c;
      if (off) { // white shirt: collar, tie, pocket pen, an ID badge on a lanyard
        p.poly([[tcx - 0.36 * T.a, chin - 0.02 * HH], [tcx, chin + 0.1 * HH], [tcx - 0.08 * T.a, chin + 0.14 * HH], [tcx - 0.42 * T.a, chin + 0.06 * HH]], "#ffffff", 3 * u);
        p.poly([[tcx + 0.36 * T.a, chin - 0.02 * HH], [tcx, chin + 0.1 * HH], [tcx + 0.08 * T.a, chin + 0.14 * HH], [tcx + 0.42 * T.a, chin + 0.06 * HH]], "#ffffff", 3 * u);
        const tc = ["#c8283a", "#2f56b0", "#2f8a5a", "#7a2f52"][(st.v ?? 0) % 4]; p.poly([[tcx - 0.07 * T.a, chin + 0.1 * HH], [tcx + 0.07 * T.a, chin + 0.1 * HH], [tcx + 0.1 * T.a, chin + 0.5 * HH], [tcx, chin + 0.58 * HH], [tcx - 0.1 * T.a, chin + 0.5 * HH]], tc, 3 * u);
        p.stroke([[tcx - 0.3 * T.a, chin + 0.05 * HH], [tcx - 0.36 * T.a, chin + 0.42 * HH]], 2.4 * u, "#2f6ad0"); p.stroke([[tcx + 0.3 * T.a, chin + 0.05 * HH], [tcx + 0.36 * T.a, chin + 0.42 * HH]], 2.4 * u, "#2f6ad0");
        rrDs(p, tcx + 0.22 * T.a, chin + 0.42 * HH, 0.32 * T.a, 0.2 * HH, 3 * u, "#ffffff", 2.6 * u); p.ell(tcx + 0.38 * T.a, chin + 0.49 * HH, 0.07 * T.a, 0.05 * HH, "#c8c8d0", 1.4 * u);
        p.stroke([[tcx - 0.5 * T.a, chin + 0.2 * HH], [tcx - 0.5 * T.a, chin + 0.32 * HH]], 3 * u, "#1a1a1a"); return; }
      // hoodie: kangaroo pocket, drawstrings, a dhaka-weave muffler-free neckline
      const pk = [[tcx - 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.7 * T.a, torsoBot - 0.04 * HH], [tcx - 0.7 * T.a, torsoBot - 0.04 * HH]];
      p.poly(pk, mix(o.jacket, "#000000", 0.12), 3 * u);
      for (const sd of [-1, 1]) { p.stroke([[tcx + sd * 0.16 * T.a, chin + 0.04 * HH], [tcx + sd * 0.2 * T.a, chin + 0.3 * HH]], 2.6 * u, "#f2ecdf"); p.dot(tcx + sd * 0.2 * T.a, chin + 0.31 * HH, 3.2 * u, "#f2ecdf"); }
      if (st.blanket) { const pts = blanketPathBt(c); const L = [pts[0], [tcx - 0.62 * T.a, chin + 0.1 * HH], [tcx - 0.5 * T.a, torsoBot + 0.12 * HH], pts[2], pts[1]], R = [pts[5], [tcx + 0.62 * T.a, chin + 0.1 * HH], [tcx + 0.5 * T.a, torsoBot + 0.12 * HH], pts[3], pts[4]];
        blanketFillBt(p, L, u); blanketFillBt(p, R, u); } },
    afterHead: (c) => { const u = c.u, L = c.arms[0]?.pts[2], R = c.arms[1]?.pts[2];
      foreBs(p, c);
      if (st.phone && L && R) { const x = (L[0] + R[0]) / 2, y = (L[1] + R[1]) / 2 - 12 * u; rrDs(p, x - 14 * u, y - 24 * u, 28 * u, 48 * u, 5 * u, "#22252e", 2.4 * u); rrDs(p, x - 11 * u, y - 20 * u, 22 * u, 38 * u, 3 * u, `rgba(170,215,255,${0.6 + 0.4 * (st.phoneLit ?? 1)})`, 0); }
      if (st.mug && R) { rrDs(p, R[0] - 12 * u, R[1] - 30 * u, 24 * u, 28 * u, 4 * u, "#f2ecdf", 2.6 * u); p.ell(R[0] + 14 * u, R[1] - 16 * u, 6 * u, 8 * u, null, 2.6 * u); }
      handsBs(p, c);
      if (st.count && R) { const n = st.count; for (let i = 0; i < n; i++) fingJd(p, R[0] + (i - (n - 1) / 2) * 7 * u, R[1] - 3 * u, u * 1.5, -Math.PI / 2 + (i - (n - 1) / 2) * 0.24, 15); }
    },
    headExtra: (c) => { const { cx, crown, HH, W, u, hc } = c;
      if (st.back) { hairBack(p, c, o.hair, false); if (st.topi ?? 1) topiM(p, c); return; }
      if (st.topi ?? 1) topiM(p, c);
      if (st.shades) { const k = st.shades; p.g.save(); p.g.globalAlpha = k; for (const sd of [-1, 1]) rrDs(p, cx + sd * 0.2 * W - 0.15 * W, hc - 0.07 * W, 0.3 * W, 0.17 * W, 0.06 * W, "#14141c", 2.6 * u); p.stroke([[cx - 0.06 * W, hc - 0.02 * W], [cx + 0.06 * W, hc - 0.02 * W]], 3 * u, "#14141c"); p.stroke([[cx - 0.28 * W, hc - 0.04 * W], [cx - 0.2 * W, hc - 0.01 * W]], 2.4 * u, "rgba(255,255,255,0.7)"); p.g.restore(); }
      if (st.sweat) sweat(p, c, st.sweat);
      if (st.twitch) { const k = st.twitch; for (let i = 0; i < 3; i++) { const a = -0.9 + i * 0.5; p.stroke([[cx + 0.42 * W + Math.cos(a) * 6 * u, hc - 0.18 * W + Math.sin(a) * 6 * u], [cx + 0.42 * W + Math.cos(a) * (12 + 8 * k) * u, hc - 0.18 * W + Math.sin(a) * (12 + 8 * k) * u]], 2.6 * u, INK); } }
      if (st.steam) { const k = st.steam; for (const sd of [-1, 1]) { p.g.save(); p.g.globalAlpha = Math.min(1, k * 1.5); for (let i = 0; i < 3; i++) p.ell(cx + sd * (0.36 + 0.06 * i) * W, crown - (0.02 + 0.08 * i) * HH * k, (5 + 3 * i) * u, (4 + 2.4 * i) * u, "rgba(255,255,255,0.92)", 1.8 * u); p.g.restore(); } } } });
  if ((st.mode ?? "stand") === "sit") seatedP(p, o, seatLegBs(o), 0.2, run); else run();
  g.restore(); };

// ---------- object faces ----------
const objFaceBt = (p, x, y, s, expr = "happy", blink = 0) => { const g = p.g, ex = 0.26 * s, ey = -0.02 * s, r = 0.09 * s;
  for (const sd of [-1, 1]) { const X = x + sd * ex, Y = y + ey;
    if (blink > 0.5 || expr === "sleep") p.stroke(curve([X - r, Y], [X, Y + r * 0.6], [X + r, Y]), 0.035 * s, INK);
    else if (expr === "happy" || expr === "beam") p.stroke(curve([X - r, Y + r * 0.3], [X, Y - r * 0.7], [X + r, Y + r * 0.3]), 0.04 * s, INK);
    else if (expr === "offended") { p.ell(X, Y + 0.02 * s, r * 0.9, r * 0.7, "#ffffff", 0.03 * s); p.dot(X + sd * -0.02 * s, Y + 0.03 * s, r * 0.4, INK); p.stroke([[X - r, Y - r * (sd < 0 ? 1.6 : 1.0)], [X + r, Y - r * (sd < 0 ? 1.0 : 1.6)]], 0.035 * s, INK); }
    else if (expr === "tired") { p.ell(X, Y, r * 0.9, r * 0.8, "#ffffff", 0.03 * s); p.dot(X, Y + 0.02 * s, r * 0.4, INK); p.stroke([[X - r * 1.1, Y - r * 0.1], [X + r * 1.1, Y - r * 0.1]], 0.04 * s, INK); }
    else { p.ell(X, Y, r * 0.8, r * 0.95, INK, 0); p.dot(X - r * 0.25, Y - r * 0.3, r * 0.28, "#ffffff"); } }
  const my = y + 0.2 * s;
  if (expr === "beam" || expr === "happy") { p.poly([...curve([x - 0.2 * s, my - 0.04 * s], [x, my + 0.18 * s], [x + 0.2 * s, my - 0.04 * s])], "#8a2a3a", 0.035 * s); }
  else if (expr === "offended") p.stroke(curve([x - 0.12 * s, my + 0.06 * s], [x, my - 0.04 * s], [x + 0.12 * s, my + 0.06 * s]), 0.04 * s, INK);
  else if (expr === "sleep") p.stroke([[x - 0.06 * s, my], [x + 0.06 * s, my]], 0.035 * s, INK);
  else if (expr === "wave" || expr === "tired") p.stroke(curve([x - 0.12 * s, my], [x, my + 0.04 * s], [x + 0.12 * s, my - 0.01 * s]), 0.035 * s, INK);
  else p.stroke(curve([x - 0.14 * s, my - 0.02 * s], [x, my + 0.08 * s], [x + 0.14 * s, my - 0.02 * s]), 0.04 * s, INK); };

// ---------- the bulb: a hanging ceiling bulb with a face; gets a cap, a "बिदा" suitcase, legs; Monday: a smug sun ----------
/** 400 x 640: screw base at the top (y 40-130), glass globe centre (200, 270). st: { on 0..1, expr, blink, cap 0..1, case 0..1, legs 0..1, ph (walk 0..1), wave 0..1, wv, sun 0..1, shades 0..1, flick } */
export const drawBulbBt = (p, st = {}) => { const g = p.g, on = st.on ?? 1, cx = 200, cy = 280, R = 108;
  if (on > 0.05) { const gr = g.createRadialGradient(cx, cy, 10, cx, cy, 200); gr.addColorStop(0, `rgba(255,236,150,${0.75 * on})`); gr.addColorStop(1, "rgba(255,236,150,0)"); g.fillStyle = gr; g.fillRect(0, 60, 400, 440); }
  if ((st.sun ?? 0) > 0) { const k = st.sun; g.save(); g.globalAlpha = k; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + (st.wv ?? 0) * 0.4; p.poly([[cx + Math.cos(a - 0.08) * (R + 14), cy + Math.sin(a - 0.08) * (R + 14)], [cx + Math.cos(a) * (R + 70 + 14 * (i % 2)), cy + Math.sin(a) * (R + 70 + 14 * (i % 2))], [cx + Math.cos(a + 0.08) * (R + 14), cy + Math.sin(a + 0.08) * (R + 14)]], "#ffd23a", 4); } g.restore(); }
  // legs (walking) + feet
  const lg = st.legs ?? 0; if (lg > 0) { const ph = (st.ph ?? 0) * 6.283; for (const sd of [-1, 1]) { const sw = sd * Math.sin(ph) * 22 * lg, x0 = cx + sd * 28, y0 = cy + R - 10;
      p.stroke([[x0, y0], [x0 + sw * 0.5, y0 + 50 * lg], [x0 + sw, y0 + 96 * lg]], 9, INK); p.ell(x0 + sw + sd * 8, y0 + 100 * lg, 18, 9, "#3a2a22", 4); } }
  // the suitcase in the left hand + the arm
  const cs = st.case ?? 0; if (cs > 0) { const hx = cx - R - 26, hy = cy + 70 - 30 * (1 - cs); p.stroke(curve([cx - R + 14, cy + 10], [cx - R - 20, cy + 40], [hx, hy]), 8, INK);
    rrDs(p, hx - 70, hy + 6, 120, 86, 10, "#b8402a", 5); p.stroke(curve([hx - 26, hy + 8], [hx - 10, hy - 14], [hx + 6, hy + 8]), 6, INK); p.band([[hx - 70, hy + 40], [hx + 50, hy + 40]], "#e8c25a", 10, 0);
    txtBt(g, "बिदा", hx - 10, hy + 66, 34, "#fff2d8", INK, 3); }
  // the waving arm (right)
  const wv = st.wave ?? 0; if (wv > 0) { const a = -1.1 + 0.45 * Math.sin((st.wv ?? 0) * 6.283); const hx = cx + R + 34 + 20 * Math.cos(a), hy = cy - 40 * wv + 30 * Math.sin(a);
    p.stroke(curve([cx + R - 12, cy + 10], [cx + R + 30, cy - 10], [hx, hy]), 8, INK); p.dot(hx, hy, 13, "#ffffff"); p.ell(hx, hy, 13, 13, null, 4); }
  // screw base + glass globe
  rrDs(p, cx - 44, 40, 88, 30, 8, "#a8a8a8", 5); for (let i = 0; i < 4; i++) p.band([[cx - 44, 74 + i * 14], [cx + 44, 70 + i * 14]], "#c8c8c8", 11, 4);
  const gl = on > 0.05 ? mix("#e8eef2", "#ffe680", on) : "#dfe6ea";
  p.ell(cx, cy, R, R * 1.02, gl, 6); p.poly([[cx - 40, 128], [cx + 40, 128], [cx + 58, 186], [cx - 58, 186]], gl, 0); p.stroke([[cx - 40, 128], [cx - 58, 186]], 6, INK); p.stroke([[cx + 40, 128], [cx + 58, 186]], 6, INK);
  p.stroke(curve([cx - 62, cy - 30], [cx - 70, cy + 10], [cx - 50, cy + 52]), 10, "rgba(255,255,255,0.75)");
  if (on > 0.3) { p.stroke(curve([cx - 26, cy - 50], [cx, cy - 74], [cx + 26, cy - 50]), 5, "rgba(255,170,40,0.9)"); }
  objFaceBt(p, cx, cy + 10, 150, st.expr ?? (on > 0.3 ? "happy" : "sleep"), st.blink ?? 0);
  if ((st.shades ?? 0) > 0) { g.save(); g.globalAlpha = st.shades; for (const sd of [-1, 1]) rrDs(p, cx + sd * 39 - 30, cy - 6, 60, 34, 12, "#14141c", 4); p.stroke([[cx - 9, cy + 6], [cx + 9, cy + 6]], 5, "#14141c"); p.stroke([[cx - 58, cy + 2], [cx - 46, cy + 8]], 4, "rgba(255,255,255,0.7)"); g.restore(); }
  // tiny travel cap on the base
  const cp = st.cap ?? 0; if (cp > 0) { g.save(); g.translate(cx, 52 - 40 * (1 - cp)); g.globalAlpha = Math.min(1, cp * 2); p.ell(0, 0, 54, 36, "#2f8a5a", 5, 180, 360); p.band([[-6, -2], [80, 4]], "#2f8a5a", 14, 4, "round"); p.dot(0, -36, 8, "#e8c25a"); g.restore(); }
  if (st.flick) { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; p.stroke([[cx + Math.cos(a) * (R + 16), cy + Math.sin(a) * (R + 16)], [cx + Math.cos(a) * (R + 40), cy + Math.sin(a) * (R + 40)]], 6, "rgba(255,220,90,0.9)"); } } };

// ---------- dream bubbles: washer / heater / tv / cal (the weekend); burst 0..1 ----------
/** 520 x 460: a cloud bubble (centre 260, 200) with trailing puffs toward the bottom-left; st: { k pop 0..1, burst 0..1, t } */
export const drawDreamBt = (p, kind = "washer", st = {}) => { const g = p.g, k = st.k ?? 1, b = st.burst ?? 0, t = st.t ?? 0;
  if (b > 0) { g.save(); g.globalAlpha = Math.max(0, 1 - b); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + 0.3, r = 80 + 200 * b; p.ell(260 + Math.cos(a) * r, 200 + Math.sin(a) * r * 0.8, 22 * (1 - b) + 4, 18 * (1 - b) + 4, "#ffffff", 4); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; p.stroke([[260 + Math.cos(a) * (60 + 80 * b), 200 + Math.sin(a) * (60 + 80 * b)], [260 + Math.cos(a) * (100 + 140 * b), 200 + Math.sin(a) * (100 + 140 * b)]], 7, INK); } g.restore(); return; }
  g.save(); g.translate(260, 200); g.scale(k, k); g.translate(-260, -200);
  p.ell(110, 420, 18, 14, "#ffffff", 5); p.ell(150, 380, 26, 20, "#ffffff", 5);
  const cl = [[260, 200, 190, 140], [130, 210, 80, 70], [390, 210, 80, 70], [200, 100, 90, 70], [330, 100, 90, 70], [260, 290, 120, 60]];
  for (const [x, y, rx, ry] of cl) p.ell(x, y, rx, ry, null, 12); for (const [x, y, rx, ry] of cl) p.ell(x, y, rx, ry, "#ffffff", 0);
  if (kind === "washer") { rrDs(p, 170, 90, 180, 210, 18, "#e8ecf0", 6); p.band([[170, 128], [350, 128]], "#c8d0d8", 4, 0); p.dot(320, 110, 8, "#3a8ad0"); p.dot(296, 110, 6, "#c8283a");
    p.ell(260, 210, 66, 66, "#9ac8e8", 7); g.save(); g.translate(260, 210); g.rotate(t * 6.283 * 2); for (let i = 0; i < 4; i++) { g.rotate(1.57); p.poly([[10, -8], [46, -24], [50, 6], [16, 14]], ["#e8467e", "#f2c23a", "#3aa86a", "#ffffff"][i], 3); } g.restore(); p.ell(260, 210, 66, 66, null, 7); p.stroke(curve([222, 178], [236, 166], [256, 162]), 6, "rgba(255,255,255,0.8)"); }
  if (kind === "heater") { rrDs(p, 160, 96, 200, 200, 16, "#f2f0ea", 6); for (let i = 0; i < 4; i++) { const y = 136 + i * 34, gl = 0.7 + 0.3 * Math.sin(t * 6.283 * 2 + i); p.band([[188, y], [332, y]], `rgb(255,${Math.round(110 + 60 * gl)},40)`, 14, 4, "round"); }
    g.save(); g.globalAlpha = 0.6; for (let j = 0; j < 3; j++) { const pts = []; for (let i = 0; i <= 10; i++) pts.push([200 + i * 12, 86 - j * 18 + 6 * Math.sin(i * 0.9 + t * 12 + j)]); p.stroke(pts, 5, "#ff8a3a"); } g.restore(); p.ell(260, 300, 70, 10, "#8a8a90", 0); }
  if (kind === "tv") { rrDs(p, 140, 92, 240, 170, 12, "#22252e", 6); const gr = g.createLinearGradient(150, 100, 370, 250); gr.addColorStop(0, "#3a2a6a"); gr.addColorStop(1, "#c8466a"); g.fillStyle = gr; g.fillRect(154, 104, 212, 146);
    p.ell(220, 200, 24, 30, WHITE_BT, 4); p.ell(300, 196, 24, 30, WHITE_BT, 4); p.dot(214, 194, 4, INK); p.dot(306, 190, 4, INK); for (let i = 0; i < 3; i++) p.ell(260 + 10 * Math.sin(t * 20 + i), 140 + i * 8, 6, 6, `rgba(255,${200 - i * 40},${200 - i * 60},0.9)`, 0);
    p.poly([[240, 262], [280, 262], [296, 292], [224, 292]], "#3a3a44", 4); p.ell(330, 120, 16, 10, "#c8283a", 3); txtBt(g, "▶", 330, 121, 14, "#ffffff"); }
  if (kind === "cal") { rrDs(p, 160, 90, 200, 210, 10, "#fbf6ea", 6); p.poly([[160, 90], [360, 90], [360, 130], [160, 130]], "#c8283a", 6);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { const we = c === 0 || c === 6; p.poly([[170 + c * 27, 142 + r * 38], [194 + c * 27, 142 + r * 38], [194 + c * 27, 174 + r * 38], [170 + c * 27, 174 + r * 38]], we ? `rgba(255,${180 + 50 * Math.sin(t * 12)},60,0.95)` : "#e8e2d4", 2); }
    p.poly([[160, 90], [360, 90], [360, 300], [160, 300]], null, 6); }
  g.restore(); };

// ---------- the phone with the outage notice (600 x 1100) ----------
/** st: { k slide-in 0..1, buzz 0..1, stamp 0..1, glow } */
export const drawNoticePhoneBt = (p, st = {}) => { const g = p.g, k = st.k ?? 1, bz = st.bz ?? 0;
  g.save(); if (bz) g.translate(10 * bz, 0);
  rrDs(p, 40, 30, 520, 1040, 60, "#1c1e26", 10); const gr = g.createLinearGradient(0, 80, 0, 1020); gr.addColorStop(0, "#1a2a4a"); gr.addColorStop(1, "#3a5a8a"); rrDs(p, 64, 70, 472, 960, 40, gr, 0);
  g.save(); g.beginPath(); g.roundRect?.(64, 70, 472, 960, 40); g.clip?.();
  g.fillStyle = "rgba(255,255,255,0.85)"; txtBt(g, "९:४१", 300, 230, 120, "rgba(255,255,255,0.92)", null, 0, "center", "normal");
  txtBt(g, "शनिबार", 300, 320, 46, "rgba(255,255,255,0.75)");
  const y0 = 420 + 260 * (1 - k); g.globalAlpha = Math.min(1, k * 1.4);
  rrDs(p, 88, y0, 424, 300, 30, "rgba(250,248,240,0.97)", 4);
  p.ell(140, y0 + 56, 30, 30, "#f2c23a", 4); g.save(); g.translate(140, y0 + 56); g.rotate(-0.7); p.band([[-16, 0], [12, 0]], "#3a3a44", 8, 0, "round"); p.ell(16, 0, 9, 9, null, 6); g.restore();
  txtBt(g, "सूचना", 186, y0 + 58, 44, "#1a2238", null, 0, "left");
  txtBt(g, "मर्मत चलिरहेको छ", 300, y0 + 150, 58, "#c8283a");
  txtBt(g, "बत्ती बन्द रहनेछ।", 230, y0 + 228, 38, "#3a4258", null, 0, "center", "normal");
  const sk = st.stamp ?? 0; if (sk > 0) { g.save(); g.translate(420, y0 + 360); g.rotate(-0.25); g.scale(1 + 1.2 * (1 - sk), 1 + 1.2 * (1 - sk)); g.globalAlpha = Math.min(1, sk * 1.5);
      rrDs(p, -86, -40, 172, 80, 12, "rgba(216,40,58,0.1)", 7, "#d8283a"); txtBt(g, "मर्मत", 0, 4, 44, "#d8283a"); g.restore(); }
  g.restore(); g.restore(); };

// ---------- the wall calendar (600 x 760): पुस, Sat + Sun columns red; "मर्मत" stamps; rings ----------
const DAYS_BT = ["आइत", "सोम", "मंगल", "बुध", "बिही", "शुक्र", "शनि"];
const stampMarkBt = (p, x, y, s, k, rot = -0.2) => { const g = p.g; if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); const sc = 1 + 1.6 * Math.max(0, 1 - k * 1.25); g.scale(sc * s, sc * s); g.globalAlpha = Math.min(1, k * 1.6);
  rrDs(p, -86, -40, 172, 80, 12, "rgba(216,40,58,0.12)", 8, "#d8283a"); txtBt(g, "मर्मत", 0, 6, 52, "#d8283a"); g.restore(); };
/** st: { page (0..2 month offset), rings {sat, sun} 0..1, stamps [{ r, k }] (row r: its शनि and the next row's आइत), flip 0..1, glow 0..1 (weekend glow), big (stamp scale) } */
export const drawCalBt = (p, st = {}) => { const g = p.g, pg = st.page ?? 0;
  rrDs(p, 20, 40, 560, 700, 14, "#fbf6ea", 7); p.poly([[20, 40], [580, 40], [580, 150], [20, 150]], "#c8283a", 7);
  for (const x of [120, 300, 480]) { p.ell(x, 40, 14, 14, "#8a8a90", 4); }
  txtBt(g, ["पुस", "पुस", "माघ"][pg % 3], 300, 100, 66, "#fff2d8");
  for (let c = 0; c < 7; c++) { const we = c === 0 || c === 6; txtBt(g, DAYS_BT[c], 60 + c * 80, 186, 30, we ? "#c8283a" : "#3a3a44"); }
  const off = [3, 3, 5][pg % 3], start = [1, 8, 1][pg % 3];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { const n = r * 7 + c - off + start; if (n < 1 || n > 30) continue; const we = c === 0 || c === 6, x = 60 + c * 80, y = 250 + r * 96;
    if (we) { const gl = st.glow ?? 0; p.poly([[x - 36, y - 40], [x + 36, y - 40], [x + 36, y + 40], [x - 36, y + 40]], gl > 0 ? `rgba(255,${200 - 60 * gl},80,${0.25 + 0.5 * gl})` : "rgba(216,40,58,0.1)", 0); }
    txtBt(g, npDs(n), x, y + 4, 44, we ? "#c8283a" : "#2a2a34"); }
  for (let r = 0; r <= 5; r++) p.stroke([[24, 204 + r * 96], [576, 204 + r * 96]], 2, "rgba(60,50,40,0.2)");
  const rg = st.rings ?? {}; for (const [c, kk] of [[6, rg.sat ?? 0], [0, rg.sun ?? 0]]) if (kk > 0) { const x = 60 + c * 80, y = 250 + (c === 6 ? 1 : 2) * 96; g.save(); g.globalAlpha = Math.min(1, kk * 2);
      const pts = []; for (let i = 0; i <= 30 * Math.min(1, kk); i++) { const a = -1.6 + i / 30 * 6.6; pts.push([x + Math.cos(a) * 44, y + Math.sin(a) * 40]); } if (pts.length > 1) p.stroke(pts, 8, "#d8283a"); g.restore(); }
  for (const s of st.stamps ?? []) { const y = 250 + s.r * 96; stampMarkBt(p, 60 + 6 * 80 - 30, y, 0.8 * (st.big ?? 1), s.k, -0.25); if (s.r < 4) stampMarkBt(p, 90, y + 96, 0.8 * (st.big ?? 1), s.k2 ?? s.k, 0.15); }
  if ((st.flip ?? 0) > 0) { const f = st.flip; g.save(); g.translate(300, 150); g.scale(1, Math.cos(f * Math.PI / 2) * (f < 1 ? 1 : 0)); rrDs(p, -280, 0, 560, 590, 10, "#f2ecdf", 6); g.restore(); } };

// ---------- the old bike (side view, 1000 x 640), a face on the headlight ----------
/** st: { expr neutral|offended|tired, blink, spark 0..1, glow 0..1 (tired headlight), shake } */
export const drawBikeBt = (p, st = {}) => { const g = p.g, sh = st.shake ?? 0; g.save(); if (sh) g.translate(4 * Math.sin(sh * 30), 0);
  for (const x of [220, 760]) { p.ell(x, 500, 112, 112, "#22222a", 8); p.ell(x, 500, 70, 70, "#8a8a90", 6); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; p.stroke([[x, 500], [x + Math.cos(a) * 66, 500 + Math.sin(a) * 66]], 3, "#5a5a60"); } p.dot(x, 500, 16, "#3a3a40"); }
  p.poly([[760, 500], [700, 300], [680, 300]], null, 0); p.band([[760, 500], [690, 290]], "#5a5a60", 18, 5); p.band([[690, 290], [660, 200]], "#5a5a60", 14, 5);
  p.band([[600, 190], [700, 200], [730, 180]], "#3a3a40", 10, 4, "round");
  const body = [[290, 330], [420, 260], [620, 250], [690, 300], [640, 400], [380, 410], [260, 420]]; p.poly(body, "#6a4a3a", 8);
  p.clip(body, () => { for (let i = 0; i < 26; i++) p.ell(260 + rndBt(i) * 440, 250 + rndBt(i + 3) * 170, 12 + 26 * rndBt(i + 5), 8 + 16 * rndBt(i + 7), `rgba(${190 + 40 * rndBt(i + 9)},${90 + 30 * rndBt(i)},30,0.55)`, 0);
    p.band([[300, 340], [640, 300]], "rgba(60,90,140,0.55)", 26, 0); });
  p.poly([[300, 250], [470, 230], [520, 250], [330, 290]], "#2a1e1a", 7); p.stroke([[350, 262], [470, 246]], 3, "rgba(255,255,255,0.25)");
  p.band([[140, 470], [280, 400]], "#6a6a70", 16, 5); p.poly([[60, 330], [190, 340], [200, 380], [70, 372]], "#3a3a40", 6);
  for (let i = 0; i < 3; i++) p.stroke(curve([300 + i * 70, 430], [330 + i * 70, 470], [360 + i * 70, 430]), 4, "rgba(40,30,20,0.6)");
  // headlight face
  const hx = 742, hy = 230; p.ell(hx, hy, 92, 86, "#c8b890", 8); p.ell(hx, hy, 74, 68, mix("#d8d0b0", "#fff2a0", st.glow ?? 0), 6);
  objFaceBt(p, hx, hy + 2, 150, st.expr ?? "tired", st.blink ?? 0);
  p.band([[hx - 70, hy - 66], [hx + 74, hy - 58]], "#6a4a3a", 12, 4, "round");
  const sp = st.spark ?? 0; if (sp > 0 && sp < 1) { for (let i = 0; i < 6; i++) { const a = -0.9 + i * 0.34, r0 = 90 + 30 * sp, r1 = 120 + 60 * sp; p.stroke([[hx + Math.cos(a) * r0, hy + Math.sin(a) * r0], [hx + Math.cos(a) * r1, hy + Math.sin(a) * r1]], 6, `rgba(255,${200 - 60 * sp},60,${1 - sp})`); } p.dot(hx + 96, hy - 20, 10 * (1 - sp) + 2, "#fff2a0"); }
  g.restore(); };

// ---------- the neighbours across the lane: a window interior card (420 x 420) ----------
/** kind: bank (a power-bank tower charging phones) | masala (aunty grinding spices on a stone) | candle (a kid doing homework by a candle); t 0..1 loop */
export const drawNeighbourBt = (p, kind = "bank", t = 0) => { const g = p.g;
  p.poly([[10, 10], [410, 10], [410, 410], [10, 410]], kind === "candle" ? "#2a2238" : "#4a4a5a", 0);
  if (kind === "candle") { const gr = g.createRadialGradient(290, 250, 10, 290, 250, 220); gr.addColorStop(0, "rgba(255,190,90,0.75)"); gr.addColorStop(1, "rgba(255,190,90,0)"); g.fillStyle = gr; g.fillRect(10, 10, 400, 400); }
  const head = (x, y, s, hair, expr) => { p.ell(x, y, 60 * s, 56 * s, WHITE_BT, 6); p.poly([[x - 58 * s, y - 10 * s], [x - 40 * s, y - 50 * s], [x + 30 * s, y - 56 * s], [x + 58 * s, y - 14 * s], [x + 40 * s, y - 36 * s], [x - 30 * s, y - 34 * s]], hair, 0);
    for (const sd of [-1, 1]) p.dot(x + sd * 20 * s, y + 6 * s, 6 * s, INK); if (expr === "o") p.ell(x + 4 * s, y + 30 * s, 7 * s, 9 * s, "#8a2a3a", 3); else p.stroke(curve([x - 12 * s, y + 26 * s], [x, y + 32 * s], [x + 12 * s, y + 26 * s]), 4 * s, INK); };
  if (kind === "bank") { p.poly([[120, 410], [130, 300], [270, 300], [280, 410]], "#3a8a5a", 6); head(200, 240, 1, "#1a1412", "o");
    for (let i = 0; i < 6; i++) { const y = 380 - i * 44; rrDs(p, 300, y - 38, 80, 40, 8, ["#2a2a30", "#3a3a44"][i % 2], 4); p.dot(368, y - 18, 5, i <= (t * 7 | 0) % 7 ? "#5aff8a" : "#3a5a3a"); }
    for (let i = 0; i < 3; i++) { const x = 60 + i * 26; p.stroke(curve([300, 360 - i * 60], [200, 380], [x, 400]), 3, "#14141a"); } }
  if (kind === "masala") { p.poly([[100, 410], [110, 300], [290, 300], [300, 410]], "#c8466a", 6); head(200, 236, 1, "#2a1e1a", "s"); p.ell(250, 190, 20, 16, "#2a1e1a", 0);
    p.poly([[80, 380], [340, 370], [330, 410], [90, 410]], "#8a8a88", 5); const x = 160 + 90 * Math.sin(t * 6.283 * 2); p.ell(x, 362, 46, 20, "#6a6a68", 5); for (let i = 0; i < 8; i++) p.dot(120 + i * 26, 384, 4, i % 2 ? "#c8402a" : "#e8b42a"); }
  if (kind === "candle") { p.poly([[90, 410], [100, 320], [240, 320], [250, 410]], "#2f56b0", 6); head(170, 266, 0.9, "#1a1412", "s");
    p.poly([[230, 380], [380, 372], [384, 410], [226, 410]], "#f2ecdf", 4); for (let i = 0; i < 4; i++) p.stroke([[246, 386 + i * 6], [366, 382 + i * 6]], 2, "rgba(60,60,90,0.5)");
    rrDs(p, 300, 300, 22, 66, 4, "#f2ecdf", 4); const fl = 1 + 0.15 * Math.sin(t * 6.283 * 3); p.ell(311, 286, 10, 18 * fl, "#ffcc44", 3); p.ell(311, 290, 4, 8, "#ffffff", 0); }
  p.poly([[10, 10], [410, 10], [410, 410], [10, 410]], null, 10); p.stroke([[210, 10], [210, 410]], 8, "#f2f0ea"); };

// ---------- his foot coming down from the bed (600 x 1000): pyjama leg from the top, a striped sock; wiggle 0..1 ----------
export const drawFootBt = (p, st = {}) => { const g = p.g, w = st.wiggle ?? 0;
  p.band([[300, -20], [300, 640]], "#8a4a6a", 150, 7, "butt"); p.clip([[225, -20], [375, -20], [375, 640], [225, 640]], () => { for (let i = 0; i < 8; i++) p.stroke([[225, 40 + i * 80], [375, 20 + i * 80]], 10, "rgba(255,220,240,0.35)"); });
  p.ell(300, 640, 80, 22, "#7a3a5a", 6);
  g.save(); g.translate(300, 700); g.rotate(0.06 * Math.sin(w * 6.283));
  const sock = [[-62, -60], [62, -60], [66, 150], [150, 190], [150, 250], [-40, 250], [-66, 150]]; p.poly(sock, "#f2ecdf", 7);
  p.clip(sock, () => { for (let i = 0; i < 6; i++) p.band([[-80, -40 + i * 50], [160, -40 + i * 50]], "#c8303a", 16, 0); });
  for (let i = 0; i < 4; i++) p.ell(40 + i * 28, 248 + 4 * Math.sin(w * 12 + i), 14, 10, "#f2ecdf", 4);
  g.restore(); };

// ---------- small signs: a glowing "२४ घन्टा" tag on the light panel; a sparkle "चकाचक" ----------
export const drawTagBt = (p, text = "२४ घन्टा", col = "#2fa85a") => { rrDs(p, 20, 40, 460, 160, 30, col, 8); txtBt(p.g, text, 250, 128, 86, "#ffffff", INK, 4); };
export const drawStampBt = (p, k = 1) => stampMarkBt(p, 250, 150, 2.4, k, -0.1);
