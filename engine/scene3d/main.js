// Scene engine: real 3D world (PBR, HDRI light, wet planar reflections, AO, sun shafts, DOF, camera blur, bloom) + inked 2D character cards.
// Same contract as the older engine (window.renderFrame(f), window.ready, window.protectRects(f), canvas #c), so tools/ work unchanged.
// story.js decides everything: SCENES = [{ from, to, set: "road", look: "day", opts: {} }, ...] picks a place and a light for every part of the reel.
// STYLE (optional) switches on the film finish: export const STYLE = FINISH from finish.js, or your own mix. Without it the picture stays as it was.
// It must export SCENES, TOTAL, camAt(f), cardsAt(f, cam); it may export animalsAt (critters.js), dofAt, sharpAt, shadowBox, splashAt, expoAt, sameShot, buildProps, textAt, licAt.
import * as THREE from "three";
import { EXRLoader } from "three/addons/loaders/EXRLoader.js";
import { NOISE, setDetail, toolkit } from "./parts.js";
import { LOOKS, tune } from "./looks.js";
import { zoo } from "./critters.js";
import { finish, BODY } from "./finish.js";

const q = new URLSearchParams(location.search), S = await import(q.get("places") ? "./preview.js" : "./story.js"), K = +(q.get("k") || 1), W = Math.round(1080 * K), H = Math.round(1920 * K);
const glc = document.createElement("canvas"); glc.width = W; glc.height = H;
const out = document.getElementById("c"); out.width = W; out.height = H; const octx = out.getContext("2d");
const R = new THREE.WebGLRenderer({ canvas: glc, antialias: false, preserveDrawingBuffer: true });
R.setPixelRatio(1); R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
R.outputColorSpace = THREE.LinearSRGBColorSpace; R.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(36, W / H, 0.05, 600), rcam = new THREE.PerspectiveCamera();

setDetail(K);
const sunDir = new THREE.Vector3(0, 1, 0);
const sun = new THREE.DirectionalLight(0xffffff, 1); sun.castShadow = true; sun.shadow.mapSize.set(K < 0.6 ? 2048 : 4096, K < 0.6 ? 2048 : 4096);
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 2.2; scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1); scene.add(hemi);

// sky: horizon, body, top, layered clouds lit from the sun side, stars; colours come from the look
const skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { sd: { value: sunDir }, t: { value: 0 }, ...Object.fromEntries(["hor", "mid", "top", "glow", "disc", "cA", "cB", "cR"].map((k) => [k, { value: new THREE.Vector3() }])), glowK: { value: 0 }, cover: { value: 0.5 }, amount: { value: 0 }, stars: { value: 0 } },
  vertexShader: `varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `varying vec3 d; uniform vec3 sd,hor,mid,top,glow,disc,cA,cB,cR; uniform float t,glowK,cover,amount,stars; ${NOISE}
  void main(){ vec3 v=normalize(d); float y=max(v.y,0.); float s=max(dot(v,sd),0.);
    vec3 c=mix(hor,mid,smoothstep(0.,.34,y)); c=mix(c,top,smoothstep(.3,.9,y));
    if(stars>0.){ vec2 q=v.xz/(v.y+.35)*46.; vec2 id=floor(q); vec2 o=vec2(h21(id),h21(id+7.7)); float b=h21(id+3.1); c+=vec3(.9,.95,1.1)*smoothstep(.09,.0,length(fract(q)-.2-.6*o))*step(.80,b)*(.5+.5*sin(t*.09+b*60.))*stars*smoothstep(.03,.25,v.y); }
    c+=glow*pow(s,7.)*glowK; c+=disc*(pow(s,60.)*.45+smoothstep(.9988,.9994,s)*9.);
    vec2 p=v.xz/(v.y+.16)*1.25+vec2(t*.0006,0.); float n=fbm(p*1.3), m=smoothstep(cover,cover+.27,n); float n2=fbm(p*1.3+sd.xz*.16);
    float lit=clamp((n-n2)*4.+.55,0.,1.); vec3 cl=mix(cA,cB,lit)+cR*pow(s,10.);
    c=mix(c,cl,m*amount*smoothstep(.02,.16,v.y)); gl_FragColor=vec4(c,1.); }` });
const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 20), skyM); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
scene.fog = new THREE.FogExp2(0xffffff, 0);

// ---------- targets + passes ----------
const HF = THREE.HalfFloatType, rt = (k, o = {}) => new THREE.WebGLRenderTarget(Math.max(2, Math.round(W * k)), Math.max(2, Math.round(H * k)), { type: HF, depthBuffer: false, ...o });
const col = rt(1, { samples: 4, depthBuffer: true }); col.depthTexture = new THREE.DepthTexture(W, H); col.depthTexture.type = THREE.UnsignedIntType;
const refl = rt(0.5, { depthBuffer: true, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
const ao1 = rt(0.5), ao2 = rt(0.5), ray1 = rt(0.25), ray2 = rt(0.25), A = rt(1), B = rt(1), F = q.get("style") === "0" ? null : S.STYLE ? finish({ THREE, S, H, K, rt, noise: NOISE }) : null, b1 = rt(0.25), b2 = rt(0.25), b3 = rt(0.0833), b4 = rt(0.0833);
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; const qs = new THREE.Scene(); qs.add(quad); const qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const U = { tD: { value: col.depthTexture }, near: { value: 0.05 }, far: { value: 600 }, tan: { value: 0.3 }, asp: { value: W / H }, px: { value: new THREE.Vector2(1 / W, 1 / H) } };
const pass = (fs, u) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { ...U, ...Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])) },
  vertexShader: `varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `varying vec2 v; uniform sampler2D tD; uniform float near,far,tan,asp; uniform vec2 px;
  #define tanY tan
  float lz(vec2 p){ float d=texture2D(tD,p).r; return near*far/(far-d*(far-near)); } vec3 vp(vec2 p,float z){ return vec3((p*2.-1.)*vec2(tanY*asp,tanY)*z,-z); }\n`.replaceAll("float near,far,tan,asp", "float near,far,tan_,asp").replace("#define tanY tan", "#define tanY tan_") + fs });
const run = (m, target) => { quad.material = m; R.setRenderTarget(target); R.render(qs, qc); };
U.tan_ = U.tan;
const mAO = pass(`void main(){ float z0=lz(v); if(z0>70.){ gl_FragColor=vec4(1.); return; } vec3 P=vp(v,z0); vec2 e=px*1.5;
  vec3 dx1=vp(v+vec2(e.x,0.),lz(v+vec2(e.x,0.)))-P, dx2=P-vp(v-vec2(e.x,0.),lz(v-vec2(e.x,0.))), dy1=vp(v+vec2(0.,e.y),lz(v+vec2(0.,e.y)))-P, dy2=P-vp(v-vec2(0.,e.y),lz(v-vec2(0.,e.y)));
  vec3 n=normalize(cross(abs(dx1.z)<abs(dx2.z)?dx1:dx2, abs(dy1.z)<abs(dy2.z)?dy1:dy2)); float rad=.42, r=clamp(rad/(z0*tanY*2.)/px.y,3.,150.), o=0.;
  vec2 c=mod(floor(gl_FragCoord.xy),4.); float rot=(c.x*4.+c.y)/16.*6.283;
  for(int i=0;i<18;i++){ float f=float(i)+.5,a=f*2.39996+rot; vec2 u=v+vec2(cos(a),sin(a))*sqrt(f/18.)*r*px; vec3 w=vp(u,lz(u))-P; float vv=dot(w,w); o+=max(0.,dot(w,n)-.012*z0)/(vv+.012)*smoothstep(rad*rad*3.,rad*rad*.6,vv); }
  gl_FragColor=vec4(vec3(clamp(1.-1.7*rad*o/18.,.18,1.)),1.); }`, {});
const mAOb = pass(`uniform sampler2D t; uniform vec2 dir; void main(){ float z=lz(v),s=0.,w=0.; for(int i=-4;i<=4;i++){ vec2 u=v+dir*px*2.*float(i); float k=exp(-float(i*i)/9.)*(1.-smoothstep(.02,.07,abs(lz(u)-z)/z)); s+=texture2D(t,u).r*k; w+=k; } gl_FragColor=vec4(vec3(s/max(w,1e-4)),1.); }`, { t: null, dir: new THREE.Vector2() });
const mRay0 = pass(`uniform sampler2D t; void main(){ float z=lz(v); vec3 c=texture2D(t,v).rgb; gl_FragColor=vec4(min(c,vec3(4.))*smoothstep(60.,200.,z),1.); }`, { t: col.texture });
const mRay = pass(`uniform sampler2D t; uniform vec2 sp; void main(){ vec3 s=vec3(0.); vec2 d=(sp-v)*.8/40.; vec2 p=v+d*fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5); float k=1.; for(int i=0;i<40;i++){ if(p.y<1.&&p.x>0.&&p.x<1.) s+=texture2D(t,p).rgb*k; k*=.965; p+=d; } gl_FragColor=vec4(s/40.,1.); }`, { t: null, sp: new THREE.Vector2() });
const mBlur = pass(`uniform sampler2D t; uniform vec2 dir; void main(){ vec3 s=vec3(0.); float w=0.; for(int i=-6;i<=6;i++){ float k=exp(-float(i*i)/14.); s+=texture2D(t,v+dir*float(i)).rgb*k; w+=k; } gl_FragColor=vec4(s/w,1.); }`, { t: null, dir: new THREE.Vector2() });
const mComp = pass(`uniform sampler2D t,tA,tR; uniform float ray; uniform vec3 rayC,aoC; ${F ? F.goboGLSL : ""} void main(){ float z=lz(v); vec3 c=texture2D(t,v).rgb; float ao=texture2D(tA,v).r; c*=mix(aoC,vec3(1.),ao); ${F ? "c=gobo(c,v,z);" : ""}
  c+=texture2D(tR,v).rgb*rayC*ray*smoothstep(.6,9.,z); gl_FragColor=vec4(c,1.); }`, { t: col.texture, tA: ao1.texture, tR: ray2.texture, ray: 0.16, rayC: new THREE.Vector3(1, 0.78, 0.55), aoC: new THREE.Vector3(0.3, 0.24, 0.34), ...(F ? F.goboU : {}) });
if (F) F.bind(mComp.uniforms);
const mDof = pass(`uniform sampler2D t; uniform float focus,amt,mx; float coc(float z){ float d=abs(z-focus); return min(mx,amt*max(0.,d-focus*.05)/z); }
  void main(){ float z=lz(v),cc=coc(z); vec3 a=texture2D(t,v).rgb; float w=1.; float mxr=mx; float rot=fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)*.5;
  if(amt>0.){ for(int i=1;i<56;i++){ float f=float(i), r=sqrt(f/56.)*mxr, g=f*2.39996+rot; vec2 u=v+vec2(cos(g),sin(g))*r*px; float zj=lz(u), cj=coc(zj); float ok= zj<z ? smoothstep(r-1.5,r+1.5,cj) : smoothstep(r-1.5,r+1.5,min(cc,cj+cc)); vec3 s=texture2D(t,u).rgb; ok*=1.+min(dot(s,vec3(.3)),3.)*.5; a+=s*ok; w+=ok; } }
  gl_FragColor=vec4(a/w,1.); }`, { t: A.texture, focus: 3, amt: 0, mx: 14 });
const mMB = pass(`uniform sampler2D t; uniform mat4 toPrev; uniform float k; uniform vec2 hd; void main(){ float z=lz(v); vec4 p=toPrev*vec4(vp(v,z),1.); vec2 u=p.xy/p.w*.5+.5; vec2 d=(u-v)*k*(1.-hd.y*(1.-smoothstep(.12,.3,abs(z-hd.x)))); float l=length(d/px); if(l>90.) d*=90./l; vec3 s=vec3(0.); float w=0.;
  float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5; for(int i=0;i<14;i++){ float f=(float(i)+j)/14.-.5; vec2 q=v+d*f; float zq=lz(q); float g= zq<z*.8 ? .15 : 1.; s+=texture2D(t,q).rgb*g; w+=g; } gl_FragColor=vec4(s/w,1.); }`, { t: B.texture, toPrev: new THREE.Matrix4(), k: 0.55, hd: new THREE.Vector2() });
const mBr = pass(`uniform sampler2D t; void main(){ vec3 c=min(texture2D(t,v).rgb,vec3(8.)); float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(1.05,2.4,l),1.); }`, { t: null });
const mOut = pass(`uniform sampler2D t,g1,g2; uniform float seed,expo,dark,sat,con,vig,bloom; uniform vec3 shT,hiT; uniform float film; vec3 sh(vec3 x){ return mix(x, .66+.34*(1.-exp(-(x-.66)/.34)), step(.66,x)); }
  void main(){ vec3 c=texture2D(t,v).rgb; c+=(texture2D(g1,v).rgb*.13+texture2D(g2,v).rgb*.17)*bloom; c*=expo; c=max(c,0.); if(film>0.){ float m=max(c.r,max(c.g,c.b)),k=.60,n=m<k?m:k+(1.-k)*(1.-exp(-1.3*(m-k)/(1.-k))); vec3 hp=c*(n/max(m,1e-4)); hp=mix(hp,vec3(n),.35*smoothstep(1.2,5.,m)); vec3 pc=mix(c,k+(1.-k)*(1.-exp(-1.3*(c-k)/(1.-k))),step(k,c)); c=mix(pc,hp,.62); } else c=sh(c);
  vec3 e=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(vec3(.0031308),c)); float y=dot(e,vec3(.21,.72,.07));
  e=mix(e, e*e*(3.-2.*e), con); e=vec3(y)+(e-vec3(y))*sat; e+=mix(shT,hiT,smoothstep(.1,.8,y));
  vec2 p=v*2.-1.; e*=1.-vig*smoothstep(.55,1.45,length(p*vec2(.8,1.))); float n=fract(sin(dot(gl_FragCoord.xy+seed,vec2(12.99,78.23)))*43758.5)-.5; e+=n*.012; gl_FragColor=vec4(e*(1.-dark),1.); }`, { t: null, g1: b1.texture, g2: b3.texture, seed: 0, expo: 1, dark: 0, sat: 1.14, con: 0.3, vig: 0.34, bloom: 1, film: F ? 1 : 0, shT: new THREE.Vector3(), hiT: new THREE.Vector3() });

// ---------- ink cards ----------
const blobT = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.45, "rgba(255,255,255,.55)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
/** light on the people: their outline is treated as a rounded body, so the side towards the lamp is lit and the other side falls into shade. Only on when the look has card.vol = { a: strength, lit, sh, dir? } */
const volume = (m) => { m.userData.vol = { vL: { value: new THREE.Vector3(0, 0, 1) }, vA: { value: 0 }, vS: { value: new THREE.Vector3(1, 1, 1) }, vH: { value: new THREE.Vector3(1, 1, 1) }, vR: { value: new THREE.Vector2(0.1, 0.1) } }; m.onBeforeCompile = (s) => { Object.assign(s.uniforms, m.userData.vol); s.fragmentShader = "uniform vec3 vL,vS,vH; uniform float vA; uniform vec2 vR;\n" + s.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
  if(vA>0.){ diffuseColor.a=min(1.,diffuseColor.a*1.08); /* averaged drawings end up a little see-through */ vec2 n=vec2(0.); for(int i=0;i<72;i++){ float f=(float(i)+.5)/72.,a=float(i)*2.39996; vec2 e=vec2(cos(a),sin(a)); n+=e*(1.-texture2D(map,vMapUv+e*vR*(.25+.95*f),2.).a); } n/=19.; float l=min(length(n),.96); vec3 N=normalize(vec3(n,sqrt(1.-l*l)+.12)); float q=smoothstep(-.35,.95,dot(N,normalize(vL))); diffuseColor.rgb*=mix(vec3(1.),mix(vS,vH,q),vA); }`); }; return m; };
/** what the feet do to the ground: a wide soft shade and two dark spots right under the boots */
const feetT = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 144; const g = c.getContext("2d"), e = (x, y, rx, ry, a, mid) => { g.save(); g.translate(x, y); g.scale(rx, ry); const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, `rgba(255,255,255,${a})`); r.addColorStop(mid, `rgba(255,255,255,${a * 0.55})`); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); g.restore(); }; e(128, 72, 126, 70, 0.62, 0.42); for (const s of [-1, 1]) e(128 + s * 27, 72, 40, 17, 0.95, 0.55); return new THREE.CanvasTexture(c); })();
const layers = new Map();
const homo = new THREE.Vector3();
/** spec: {id, w,h (m), pos (sole point), draw(ctx), design:[w,h], sole, res, toward (m closer to camera, same screen size), shadow, key} */
const card = (s) => {
  let L = layers.get(s.id); const res = (s.res ?? 1) * Math.min(1, K * 1.4), cw = Math.round(s.design[0] * res), ch = Math.round(s.design[1] * res);
  if (!L) { const c = document.createElement("canvas"), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), volume(new THREE.MeshBasicMaterial({ map: t, transparent: false, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide, fog: true })));
    m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 }); m.frustumCulled = false; scene.add(m);
    // depth-only twin for soft cards: the solid part keeps his depth, the see-through edge keeps the background's, so the lens blur does not tear it
    const d = new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, colorWrite: false, transparent: true, side: THREE.DoubleSide })); d.frustumCulled = false; d.renderOrder = 1; /* after the world, before the card */ d.visible = false; m.add(d); const b = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blobT, color: 0x0a0610, transparent: true, depthWrite: false, fog: false })); b.renderOrder = 1; scene.add(b);
    const s2 = new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, colorWrite: false, depthWrite: false, side: THREE.DoubleSide })); s2.customDepthMaterial = m.customDepthMaterial; s2.frustumCulled = false; s2.castShadow = true; s2.visible = false; scene.add(s2); if (F) b.material.map = feetT; L = { c, t, m, d, b, s2, key: "" }; layers.set(s.id, L); }
  if (L.c.width !== cw || L.c.height !== ch) { L.c.width = cw; L.c.height = ch; L.t.dispose(); L.key = ""; }
  const key = s.key ?? Math.random(); if (key !== L.key) { const g = L.c.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cw, ch); g.scale(res, res); s.draw(g, res); L.t.needsUpdate = true; L.key = key; }
  const m = L.m, u = s.h / s.design[1]; m.visible = true; m.castShadow = !!s.shadow; const w = s.design[0] * u;
  const yaw = s.yaw ?? Math.atan2(cam.position.x - s.pos[0], cam.position.z - s.pos[2]);
  const cy = s.h / 2 - (s.design[1] - s.sole) * u; const p = homo.set(s.pos[0], s.pos[1] + cy, s.pos[2]); let k = 1; if (F) { m.castShadow = false; const q = L.s2; q.visible = !!s.shadow; q.position.copy(p); q.scale.set(w, s.h, 1); q.rotation.set(0, Math.atan2(sunDir.x, sunDir.z), 0); }
  if (s.toward) { const d = p.distanceTo(cam.position); k = (d - s.toward) / d; p.lerpVectors(cam.position, p, k); }
  m.position.copy(p); m.scale.set(w * k, s.h * k, 1); m.rotation.set(0, yaw, s.rot ?? 0); m.material.color.set(s.tint ?? cur?.look.card.tint ?? 0xffffff); { const o = cur?.look.card.vol || (F && s.id !== "eye" ? BODY : null), q = m.material.userData.vol; q.vA.value = o?.a ?? 0; if (o) { const d = o.dir || sunDir.toArray(); q.vL.value.set(d[0] * Math.cos(yaw) - d[2] * Math.sin(yaw), d[1], d[0] * Math.sin(yaw) + d[2] * Math.cos(yaw)); if (o === BODY) { q.vL.value.normalize(); q.vL.value.z = Math.max(0.36, q.vL.value.z); /* a face never goes dark because the sun is behind him: the key light comes round to the side */ } q.vS.value.set(...o.sh); q.vH.value.set(...o.lit); q.vR.value.set(105 / s.design[0], 105 / s.design[1]); } } { const ck = F && s.contact !== 0 ? Math.max(0.46, s.contact ?? cur?.look.card.contact ?? 0) : s.contact ?? cur?.look.card.contact ?? 0, fy = s.floor ?? 0, up = Math.max(0, s.pos[1] - fy); L.b.visible = ck > 0; L.b.position.set(s.pos[0], fy + 0.022, s.pos[2] + 0.02); if (F) { L.b.rotation.y = yaw; L.b.scale.set((s.foot ?? 0.86) * 1.12 * (1 + up), 1, 0.52 * (1 + up)); L.b.material.opacity = Math.min(1, ck * 1.9) / (1 + up * 2.4); } else { L.b.scale.set((s.foot ?? 0.86) * (1 + up), 1, 0.40 * (1 + up)); L.b.material.opacity = Math.min(1, ck * 1.7) / (1 + up * 2.4); } } m.userData.noRefl = !!s.noRefl;
  if (m.material.transparent !== !!s.soft) { m.material.transparent = !!s.soft; m.material.alphaToCoverage = !s.soft; m.material.alphaTest = s.soft ? 0.004 : 0.5; m.material.depthWrite = !s.soft; m.material.needsUpdate = true; } L.d.visible = !!s.soft; m.renderOrder = s.soft ? 2 : 0; // soft: motion-blurred drawing
};
window.cardWorld = (s, x, y) => { const u = s.h / s.design[1], yaw = Math.atan2(cam.position.x - s.pos[0], cam.position.z - s.pos[2]), dx = (x - s.design[0] / 2) * u; return [s.pos[0] + Math.cos(yaw) * dx, s.pos[1] + (s.sole - y) * u, s.pos[2] - Math.sin(yaw) * dx]; };

// ---------- scenes: one built set per (set, look, opts); only the active one is visible ----------
const built = new Map(); let cur = null, props = null, animals = null; const keyOf = (c) => c.set + "|" + (c.look || "") + "|" + JSON.stringify(c.opts || {}) + JSON.stringify(c.tune || {});
const sceneAt = (f) => S.SCENES.find((c) => f >= c.from && f <= c.to) || (f < S.SCENES[0].from ? S.SCENES[0] : S.SCENES[S.SCENES.length - 1]);
const vset = (u, a) => u.value.set(...a);
const setSky = (k) => { sky.visible = !!k; if (!k) return; for (const n of ["hor", "mid", "top", "glow", "disc", "cA", "cB", "cR"]) vset(skyM.uniforms[n], k[n]); for (const n of ["glowK", "cover", "amount", "stars"]) skyM.uniforms[n].value = k[n]; };
/** the light a shiny thing sees: a photo, this look's own sky, or a simple version of the room */
const envFor = (look, pm, photo) => { if (look.env === "sunset") return photo; const s = new THREE.Scene(), B = (g, c, k = 1) => new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: 2 }));
  if (look.env === "sky") { const m = skyM.clone(); m.uniforms.sd.value.copy(new THREE.Vector3(...look.sun.dir).normalize()); for (const n of ["hor", "mid", "top", "glow", "disc", "cA", "cB", "cR"]) m.uniforms[n].value.set(...look.sky[n]); for (const n of ["glowK", "cover", "amount"]) m.uniforms[n].value = look.sky[n]; m.uniforms.stars.value = 0; s.add(new THREE.Mesh(new THREE.SphereGeometry(80, 32, 20), m)); const g = B(new THREE.CircleGeometry(79, 32), look.ground, 0.55); g.rotation.x = -Math.PI / 2; g.position.y = -1; s.add(g); return pm.fromScene(s, 0.02, 0.1, 200).texture; }
  const o = look.room, box = B(new THREE.BoxGeometry(8, 5, 9), o.wall, 0.5); s.add(box); const fl = B(new THREE.PlaneGeometry(8, 9), o.floor, 0.4); fl.rotation.x = -Math.PI / 2; fl.position.y = -2.4; s.add(fl); for (const x of [-1.6, 1.6]) { const c = B(new THREE.PlaneGeometry(0.5, 5), 0xffffff, o.ceil); c.rotation.x = Math.PI / 2; c.position.set(x, 2.45, 0); s.add(c); } const w = B(new THREE.PlaneGeometry(2.6, 2.2), o.winC ?? 0xfff2dc, o.win); w.position.set(3.95, 0.6, 0.6); w.rotation.y = -Math.PI / 2; s.add(w); return pm.fromScene(s, 0.03, 0.1, 50).texture; };
const activate = (f) => { const c = sceneAt(f), w = built.get(keyOf(c)); if (w === cur) return; cur = w; const k = w.look; for (const o of built.values()) o.group.visible = o === w; sunDir.set(...k.sun.dir).normalize(); sun.color.set(k.sun.col); sun.intensity = k.sun.i; hemi.color.set(k.hemi[0]); hemi.groundColor.set(k.hemi[1]); hemi.intensity = k.hemi[2]; scene.fog.color.set(k.fog[0]); scene.fog.density = k.fog[1]; setSky(k.sky); scene.background = k.sky ? null : new THREE.Color(k.back ?? 0x0c0a10); scene.environment = w.env; scene.environmentIntensity = k.envI;
  if (F) { /* key to fill: with soft light from everywhere a shadow cannot be seen, so in sunny looks the sky gives less and the sun more */ const y = { ...S.STYLE, ...k.style }, sn = Math.max(0, Math.min(1, (k.sun.i - 1.4) / 2.4)), m = (v) => 1 + ((v ?? 1) - 1) * sn; hemi.intensity *= m(y.fill); scene.environmentIntensity *= m(y.fill); sun.intensity *= m(y.key); }
  const u = mComp.uniforms, o = mOut.uniforms, g = k.grade; u.ray.value = k.ray; vset(u.rayC, k.rayC); vset(u.aoC, k.ao); o.sat.value = g.sat; o.con.value = g.con; o.vig.value = g.vig; o.bloom.value = g.bloom; vset(o.shT, g.sh); vset(o.hiT, g.hi); };
const focusOf = (f) => { const k = S.camAt(f), d = [0, 1, 2].map((i) => k.look[i] - k.pos[i]); return Math.hypot(...d); };
const dofAt = S.dofAt || ((f) => ({ focus: focusOf(f), amt: 13, mx: 17 })), sharpAt = S.sharpAt || ((f) => [focusOf(f), 0.3]), shadowBox = S.shadowBox || ((f) => { const k = S.camAt(f); return { at: [k.look[0], 0, k.look[2] - 1.5], r: cur.shadow ?? 9 }; }), sameShot = S.sameShot || ((a, b) => b >= 0 && sceneAt(a) === sceneAt(b));
window.sceneInfo = (f) => { const c = sceneAt(f); return c.set + " / " + (c.look || built.get(keyOf(c)).lookName); };
const setCam = (f, c) => { const k = S.camAt(f); c.position.set(...k.pos); c.fov = k.fov; c.up.set(0, 1, 0); c.lookAt(...k.look); if (k.roll) c.rotateZ(k.roll); c.updateProjectionMatrix(); c.updateMatrixWorld(true); return k; };
/** boxes the text layer must not cover, in output px: every card spec may carry protect: [x, y, w, h] in design units */
window.protectRects = (f) => { activate(f); setCam(f, cam); const out = [], v = new THREE.Vector3(); for (const s of S.cardsAt(f, cam)) if (s.protect) { const [x, y, w, h] = s.protect, P = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map((q) => { v.set(...window.cardWorld(s, ...q)).project(cam); return [(v.x * 0.5 + 0.5) * W, (0.5 - v.y * 0.5) * H]; }), X = P.map((p) => p[0]), Y = P.map((p) => p[1]); out.push([Math.min(...X), Math.min(...Y), Math.max(...X) - Math.min(...X), Math.max(...Y) - Math.min(...Y)]); } return out; };
const pc = cam.clone(), M = new THREE.Matrix4(), sp = new THREE.Vector3();
window.renderFrame = (f) => {
  activate(f); const world = cur, k = setCam(f, cam); U.tan.value = Math.tan(cam.fov * Math.PI / 360); skyM.uniforms.t.value = f; sky.position.copy(cam.position);
  const sc = shadowBox(f), c = sun.shadow.camera; sun.target.position.set(...sc.at); sun.position.copy(sun.target.position).addScaledVector(sunDir, 60); c.left = c.bottom = -sc.r; c.right = c.top = sc.r; c.near = 5; c.far = 110; c.updateProjectionMatrix(); sun.target.updateMatrixWorld();
  for (const L of layers.values()) L.m.visible = L.b.visible = L.s2.visible = false;
  if (!window.NOCAST) for (const s of S.cardsAt(f, cam, cur.look)) card(s);
  world.update(f, cam, S); if (props) props(f, cam); if (S.animalsAt) (animals ||= zoo(scene))(S.animalsAt(f, cam));
  // mirror pass about y = 0 for the wet ground
  if (world.ground && (!S.reflOn || S.reflOn(f))) {
    rcam.copy(cam); const p = cam.position.clone(); p.y = -p.y; const lk = k.look; rcam.position.copy(p); rcam.up.set(0, 1, 0); rcam.lookAt(lk[0], -lk[1], lk[2]); if (k.roll) rcam.rotateZ(-k.roll); rcam.updateMatrixWorld(true); rcam.projectionMatrix.copy(cam.projectionMatrix); rcam.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    world.ground.visible = false; for (const L of layers.values()) if (L.m.userData.noRefl) { L.m.userData.v = L.m.visible; L.m.visible = false; } sky.position.copy(rcam.position);
    R.setRenderTarget(refl); R.setClearColor(0, 1); R.clear(); R.render(scene, rcam); world.ground.visible = true; for (const L of layers.values()) if (L.m.userData.noRefl) L.m.visible = L.m.userData.v; sky.position.copy(cam.position);
    world.setRefl(refl.texture, W, H);
    R.shadowMap.autoUpdate = false;
  }
  R.setRenderTarget(col); R.clear(); R.render(scene, cam); R.shadowMap.autoUpdate = true;
  run(mAO, ao1); mAOb.uniforms.t.value = ao1.texture; mAOb.uniforms.dir.value.set(1, 0); run(mAOb, ao2); mAOb.uniforms.t.value = ao2.texture; mAOb.uniforms.dir.value.set(0, 1); run(mAOb, ao1);
  sp.copy(cam.position).addScaledVector(sunDir, 300).project(cam); mRay.uniforms.sp.value.set(sp.x * 0.5 + 0.5, sp.y * 0.5 + 0.5); run(mRay0, ray1); mRay.uniforms.t.value = ray1.texture; run(mRay, ray2);
  if (F) F.masks({ R, scene, cam, world, layers, animals, f, sunDir, hemi }); run(mComp, A); const D = dofAt(f); mDof.uniforms.focus.value = D.focus; mDof.uniforms.amt.value = D.amt * (F ? F.dofK : 1) * H / 1920; mDof.uniforms.mx.value = (D.mx ?? 15) * H / 1920; run(mDof, B);
  let last = B; if (F) last = F.apply({ run, pass, U, src: B, spare: A, depth: col.depthTexture, dof: mDof.uniforms, mBlur, look: world.look, cam, focus: D.focus, f }); const back = last === A ? B : A; const pf = sameShot(f, f - 1) ? f - 1 : f; setCam(pf, pc); pc.aspect = W / H; pc.updateProjectionMatrix(); M.multiplyMatrices(pc.projectionMatrix, pc.matrixWorldInverse).multiply(cam.matrixWorld); mMB.uniforms.toPrev.value.copy(M); mMB.uniforms.hd.value.set(...sharpAt(f)); if (pf !== f) { mMB.uniforms.t.value = last.texture; run(mMB, back); last = back; }
  mBr.uniforms.t.value = last.texture; run(mBr, b1); const bl = (a, b, s) => { mBlur.uniforms.t.value = a.texture; mBlur.uniforms.dir.value.set(s / a.width, 0); run(mBlur, b); mBlur.uniforms.t.value = b.texture; mBlur.uniforms.dir.value.set(0, s / a.height); run(mBlur, a); };
  bl(b1, b2, 1.2); mBlur.uniforms.t.value = b1.texture; mBlur.uniforms.dir.value.set(1 / b3.width, 0); run(mBlur, b4); mBlur.uniforms.t.value = b4.texture; mBlur.uniforms.dir.value.set(0, 1 / b3.height); run(mBlur, b3); bl(b3, b4, 1.6);
  mOut.uniforms.t.value = last.texture; mOut.uniforms.seed.value = (f * 7.31) % 100; mOut.uniforms.expo.value = S.expoAt ? S.expoAt(f, world.look.expo) : world.look.expo; if (F) { const y = { ...S.STYLE, ...world.look.style }; mOut.uniforms.expo.value *= y.expo ?? 1; mOut.uniforms.sat.value = world.look.grade.sat * (y.sat ?? 1); mOut.uniforms.con.value = world.look.grade.con + (y.con ?? 0); } run(mOut, null);
  octx.setTransform(1, 0, 0, 1, 0, 0); octx.drawImage(glc, 0, 0); octx.scale(K, K); if (!window.NOCAST && S.textAt) S.textAt(f, octx); return true;
};
(async () => {
  try {
    const pm = new THREE.PMREMGenerator(R), steam = await new THREE.TextureLoader().loadAsync("tex/cloud.webp"); steam.colorSpace = THREE.SRGBColorSpace; let photo = null;
    for (const c of S.SCENES) { const key = keyOf(c); if (built.has(key)) continue; const def = (await import(`./sets/${c.set}.js`)).default, name = c.look || def.look; if (!LOOKS[name]) throw new Error("unknown look " + name); const look = tune(tune({ ...LOOKS[name], style: def.style }, def.tune?.[name]), c.tune); if (look.env === "sunset" && !photo) { const e = await new EXRLoader().loadAsync("tex/sunset.exr"); e.mapping = THREE.EquirectangularReflectionMapping; photo = pm.fromEquirectangular(e).texture; }
      const group = new THREE.Group(); scene.add(group); const T = toolkit({ group, steam, K, look, opts: c.opts || {} }), w = def.build(T) || T.done(); Object.assign(w, { env: envFor(look, pm, photo), lookName: name, shadow: def.shadow }); group.visible = false; w.root = group; built.set(key, w); }
    if (S.buildProps) props = S.buildProps({ scene, toolkit: (o = {}) => toolkit({ group: scene, steam, K, look: LOOKS.day, ...o }) }); window.TOTAL = S.TOTAL; window.ready = true;
  } catch (e) { console.log("ERR " + e.stack); window.err = String(e); }
})();
