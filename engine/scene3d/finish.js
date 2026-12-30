// The film finish: what separates a rendered scene from a designed picture. Borrowed ideas, own code:
//   rim    a graphic edge of light on people and animals, warm on the sun side, cool on the other (how hand-drawn figures were lit into painted worlds)
//   keep   text stays sharp: T.panel and T.sign are marked userData.keep, near things are never painted. Mark your own far text mesh the same way
//   paint  the background is simplified into brush-like patches, more with distance; people, animals and what they hold stay sharp
//   pop    distance loses colour and contrast, the air right behind a figure gets lighter: he reads at thumbnail size
//   gobo   soft light patterns over the set (leaves, clouds, window), weaker on faces
//   ink    animals and props marked userData.critter get the same dark outline as the people
//   lines  hand-drawn focus lines behind the figure for one big reaction: export const fxAt = (f) => ({ lines: 0..1, at: [0.5, 0.6], c: [1.2, 1.1, 0.9] })
// story.js:  import { FINISH } from "./finish.js"; export const STYLE = FINISH;   or { ...FINISH, paint: 0.6 }.  A look or a scene can change it: tune: { style: { gobo: "window", rimC: [1.6, 1.0, 0.5], expo: 1.1 } }
/** light and shade on people for places that do not set their own */
export const BODY = { a: 0.85, lit: [1.20, 1.13, 1.02], sh: [0.74, 0.70, 0.84] };
export const FINISH = { rim: 1, paint: 0.8, pop: 0.5, sat: 1.07, con: 0.05, expo: 1.17, fill: 0.72, key: 1.5, gobo: "leaf", goboK: 0.62, ink: 1, dof: 0.62 };
const GOBO = { none: 0, leaf: 1, cloud: 2, window: 3 };
export const finish = ({ THREE, S, H, K, rt, noise }) => {
  const st = S.STYLE, V3 = (...a) => new THREE.Vector3(...a), px1 = H / 1920;
  const mk = () => { const m = rt(1, { depthBuffer: true }); m.depthTexture = new THREE.DepthTexture(m.width, m.height); m.depthTexture.type = THREE.UnsignedIntType; return m; }, mP = mk(), mA = mk(), mK = mk(), P = rt(1), C = rt(1), s1 = rt(0.125), s2 = rt(0.125), black = new THREE.Color(0);
  const goboU = { tP: mP.texture, tC: mA.texture, camW: new THREE.Matrix4(), gd: V3(-0.4, 0.8, 0.4), gk: 0, gm: 0, gt: 0, gh: 1.13, gs: V3(0.62, 0.60, 0.80), foc: 3 };
  const goboGLSL = `uniform sampler2D tP,tC; uniform mat4 camW; uniform vec3 gd,gs; uniform float gk,gm,gt,foc,gh; ${noise}
  /* leaves with a shape: one shadow leaf per cell, turned and shifted, thinned out by a slow noise so they hang in bunches */
  float leaves(vec2 p){ vec2 id=floor(p), q=fract(p); float s=0.; for(int j=-1;j<2;j++) for(int i=-1;i<2;i++){ vec2 o=vec2(float(i),float(j)), c=id+o; float h=h21(c+3.7), a=h*6.283; vec2 v=o+.5+.42*(vec2(h21(c+7.1),h21(c+13.3))*2.-1.)-q; v=vec2(cos(a)*v.x+sin(a)*v.y,cos(a)*v.y-sin(a)*v.x); float w=.34*(1.-1.05*v.x*v.x/.42); s=max(s,(1.-smoothstep(w*.55,w*1.15,abs(v.y)))*(1.-smoothstep(.50,.66,abs(v.x)))*step(.16,h)); } return s; }
  vec3 gobo(vec3 c, vec2 u, float z){ if(gk<=0.||z>60.) return c; vec3 w=(camW*vec4(vp(u,z),1.)).xyz; vec2 q=w.xz-gd.xz/max(gd.y,.25)*w.y; float g;
    if(gm<1.5){ vec2 sw=vec2(sin(gt*.021+q.x*.5),cos(gt*.017+q.y*.4))*.05; float bunch=smoothstep(.46,.60,fbm(q*.55+3.)), l=max(leaves(q*4.6+sw*3.),leaves(q*3.3+9.-sw*2.)*.92); g=1.-l*bunch; }
    else if(gm<2.5){ g=smoothstep(.36,.62,fbm(q*.16+vec2(gt*.0016,0.))); }
    else { vec2 p=vec2(q.x*.92+q.y*.40,q.y*.92-q.x*.40); vec2 e=abs(fract(p/vec2(.62,.78))-.5); vec2 big=abs(p-vec2(-.1,-.5)); g=(1.-smoothstep(.40,.46,e.x))*(1.-smoothstep(.41,.46,e.y))*(1.-smoothstep(1.0,1.16,big.x))*(1.-smoothstep(1.35,1.55,big.y)); }
    float ch=max(texture2D(tP,u).a,texture2D(tC,u).a), k=gk*mix(1.,.34,ch)*(1.-smoothstep(foc*2.6,foc*7.,z)); return c*mix(vec3(1.),mix(gs,vec3(gh,gh*.965,gh*.90),g),k); }`;
  let mPack, mPaint, mStyle, mSoft, Q = null;
  const make = (pass) => {
    // eight soft slices round every pixel; the calmest slices win, so edges stay and small texture melts into patches. Figures are left out of the sampling, so nothing smears round them
    mPack = pass(`uniform sampler2D t,tP,tC,tK,dK; uniform float keepK; void main(){ float a=max(texture2D(tP,v).a,texture2D(tC,v).a); if(keepK>.5&&a<.9){ float d=texture2D(dK,v).r, zk=near*far/(far-d*(far-near)); a=max(a,texture2D(tK,v).a*step(zk,lz(v)*1.02+.02)); } gl_FragColor=vec4(min(texture2D(t,v).rgb,vec3(6.)),a); }`, { t: null, tP: mP.texture, tC: mA.texture, tK: mK.texture, dK: mK.depthTexture, keepK: 0 });
    mPaint = pass(`uniform sampler2D t; uniform float k,foc,amt,mx,px1; float hh(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
    void main(){ vec4 c4=texture2D(t,v); vec3 c0=c4.rgb; float z=lz(v), blur=min(mx,amt*max(0.,abs(z-foc)-foc*.05)/z); float rad=k*mix(3.0,10.5,smoothstep(foc*1.05,foc*3.2,z))*smoothstep(foc*1.06,foc*1.22,z); /* nothing near him is painted: cards, papers and phones keep their small text */ if(c4.a>.3||rad<.8||z>400.||blur>rad*1.15){ gl_FragColor=vec4(c0,1.); return; } /* where the lens blurs more than the brush is wide, painting would not be seen */
      vec2 g=vec2(dot(texture2D(t,v+vec2(px.x*3.,0.)).rgb-texture2D(t,v-vec2(px.x*3.,0.)).rgb,vec3(.33)),dot(texture2D(t,v+vec2(0.,px.y*3.)).rgb-texture2D(t,v-vec2(0.,px.y*3.)).rgb,vec3(.33)));
      float a0=length(g)>.004?atan(g.x,-g.y):(floor(hh(floor(gl_FragCoord.xy/(rad*3.)))*6.)*.5236); float ca=cos(a0),sa=sin(a0); mat2 M=mat2(ca,sa,-sa,ca); vec3 sum=vec3(0.); float W=0.;
      for(int s=0;s<8;s++){ vec3 m=vec3(0.); float m2=0.,n=0.; vec2 d=vec2(cos(float(s)*.7854),sin(float(s)*.7854)), e=vec2(-d.y,d.x);
        for(int i=0;i<5;i++){ vec2 q=i==0?d*.3:(i<3?d*.62+e*(float(i)-1.5)*.42:d*.95+e*(float(i)-3.5)*.62); vec4 c=texture2D(t,v+M*(q*vec2(1.45,.72))*rad*px); float ok=1.-step(.3,c.a), l=dot(c.rgb,vec3(.3,.5,.2)); m+=c.rgb*ok; m2+=l*l*ok; n+=ok; }
        if(n<.5) continue; m/=n; float l=dot(m,vec3(.3,.5,.2)), sd=sqrt(max(0.,m2/n-l*l))/(l+.05), w=n/(1.+pow(sd*9.,6.)); sum+=m*w; W+=w; }
      vec3 c=W>0.?sum/W:c0; float b=hh(floor(vec2(dot(gl_FragCoord.xy,vec2(ca,sa))/(rad*4.5),dot(gl_FragCoord.xy,vec2(-sa,ca))/(rad*.9)))); c*=1.+(b-.5)*.045; gl_FragColor=vec4(c,1.); }`, { t: P.texture, k: 1, foc: 3, amt: 13, mx: 17, px1 });
    mSoft = pass(`uniform sampler2D tP,tC; void main(){ float a=max(texture2D(tP,v).a,texture2D(tC,v).a); gl_FragColor=vec4(a); }`, { tP: mP.texture, tC: mA.texture });
    mStyle = pass(`uniform sampler2D t,tP,tC,dP,dC,tS; uniform vec3 rimA,rimB,air,inkC; uniform vec2 rd; uniform float rimK,popK,inkK,foc,amt,mx,px1,lineK,lineS; uniform vec2 lineP; uniform vec3 lineC;
    float ld(sampler2D s, vec2 p){ float d=texture2D(s,p).r; return near*far/(far-d*(far-near)); } float coc(float z){ float d=abs(z-foc); return min(mx,amt*max(0.,d-foc*.05)/z); }
    float fig(vec2 p, float z){ float a=texture2D(tP,p).a*step(ld(dP,p),z*1.12), b=texture2D(tC,p).a*step(ld(dC,p),z*1.12); return max(a,b); }
    void main(){ vec3 c=texture2D(t,v).rgb; float z=lz(v), ap=texture2D(tP,v).a, zp=ld(dP,v), ac=texture2D(tC,v).a, zc=ld(dC,v); float person=step(.4,ap)*step(zp,z*1.0015+.004), beast=step(.4,ac)*step(zc,z*1.006+.006), figM=max(person,beast), zf=person>.5?zp:zc;
      float unit=1./(2.*tanY)/px.y; /* pixels per metre at one metre */
      if(figM<.5){ float y=dot(c,vec3(.25,.6,.15)), far01=smoothstep(foc*1.05,foc*4.5,z); c=mix(c,vec3(y),.18*far01*popK); c=mix(c,air,.07*far01*popK); float s=texture2D(tS,v).r; c=mix(c,air*1.02,.12*popK*smoothstep(.05,.75,s)*smoothstep(foc*1.02,foc*1.5,z)); vec2 e=(v-.5)*vec2(1.,.8); c*=1.-.26*popK*(1.-smoothstep(.0,.45,s))*smoothstep(.16,.62,length(e)); }
      if(lineK>0.&&figM<.5){ vec2 q=(v-lineP)*vec2(.5625,1.); float r=length(q), a=(atan(q.y,q.x)/6.28318+.5)*84., id=floor(a), h=fract(sin(id*12.9898+lineS*3.7)*43758.5), g=fract(sin(id*78.233+lineS*1.9)*12543.1); float w=(.10+.36*g)*smoothstep(.0,.34,r-.24-.24*h); float l=smoothstep(w,w*.72,abs(fract(a)-.5))*step(.30,h)*step(.001,w); c=mix(c,lineC,l*lineK*.86); }
      if(inkK>0.&&beast<.5&&texture2D(tS,v).r>.003){ float zn=1e4; for(int i=0;i<8;i++){ float a=float(i)*.7854; for(int j=1;j<3;j++){ vec2 u=v+vec2(cos(a),sin(a))*float(j)*6.*px1*px; if(texture2D(tC,u).a>.4) zn=min(zn,ld(dC,u)); } }
        if(zn<z*1.03+.02&&(person<.5||zn<zp*.99)){ float R=inkK*clamp(.020*unit/zn,2.2*px1,12.*px1), o=0.; for(int i=0;i<20;i++){ float a=float(i)*.31416; for(int j=1;j<4;j++){ vec2 u=v+vec2(cos(a),sin(a))*float(j)*.3333*R*px; o+=smoothstep(.15,.85,texture2D(tC,u).a)*step(ld(dC,u),zn*1.25); } } c=mix(c,inkC,smoothstep(.05,.17,o/60.)*(1.-smoothstep(.50,.72,o/60.))*(1.-smoothstep(2.5,7.,coc(zn)*px.y*1920.))*.95); } }
      if(figM>.5&&rimK>0.){ float m1=unit/zf, i0=person>.5?.030*m1:0., w=person>.5?.021*m1:.034*m1; vec2 d=rd*px, e=vec2(-d.x,-d.y*.1); float A=0.,B=0.,oA=1.,oB=1.;
        if(person>.5){ oA=fig(v+d*i0,zf)*fig(v+normalize(d/px+vec2(0.,1.2))*px*i0,zf); oB=fig(v+e*i0,zf); }
        for(int i=1;i<=4;i++){ float q=float(i)/4.; A+=1.-fig(v+d*(i0+w*q),zf); B+=1.-fig(v+e*(i0+w*q*.7),zf); } A=A*.25*oA; B=B*.25*oB;
        float lum=dot(c,vec3(.3,.5,.2)), keep=person>.5?smoothstep(.013,.028,lum):1., soft=1.-smoothstep(1.5,6.,coc(zf)*px.y*1920.), room=1.-smoothstep(.25,1.05,lum), g=person>.5?smoothstep(.12,.42,A):A*A, h=person>.5?smoothstep(.2,.5,B):B*B*.8; float k=rimK*keep*soft*mix(.22,1.,room);
        c+=(c*1.25+.055)*rimA*k*g+(c*.55+.030)*rimB*k*h*(1.-g); }
      gl_FragColor=vec4(c,1.); }`, { t: null, tP: mP.texture, tC: mA.texture, dP: mP.depthTexture, dC: mA.depthTexture, tS: s1.texture, rimA: V3(1, 0.8, 0.5), rimB: V3(0.4, 0.55, 1), air: V3(0.8, 0.8, 0.9), inkC: V3(0.016, 0.008, 0.012), rd: new THREE.Vector2(1, 1), rimK: 1, popK: 1, inkK: 1, px1, lineK: 0, lineS: 0, lineP: new THREE.Vector2(0.5, 0.5), lineC: V3(1.2, 1.15, 1), foc: 3, amt: 13, mx: 17 });
  };
  /** people alone, then animals alone: their alpha and depth tell the later passes what is a figure */
  const masks = ({ R, scene, cam, world, layers, animals, f, sunDir }) => {
    const L = world.look, s = { ...st, ...(L.style || {}) }, u = goboU_; masks.s = s; const vis = [], hide = (o) => { if (o.visible) { vis.push(o); o.visible = false; } }, beasts = [...world.root.children.filter((o) => o.userData.critter && o.visible), ...(animals?.groups() || []).filter((g) => g.visible)];
    for (const o of scene.children) if (!o.isLight && o !== world.root && !o.target) { let card = false; for (const l of layers.values()) if (l.m === o) card = true; if (!card) hide(o); } for (const o of world.root.children) if (!o.isLight) hide(o); const bg = scene.background, au = R.shadowMap.autoUpdate; scene.background = null; R.shadowMap.autoUpdate = false; R.setClearColor(0, 0);
    const vol = []; for (const l of layers.values()) if (l.m.visible) { const q = l.m.material.userData.vol; if (q) { vol.push([q, q.vA.value]); q.vA.value = 0; } } masks.beasts = beasts.length > 0; R.setRenderTarget(mP); R.clear(); R.render(scene, cam); for (const [q, a] of vol) q.vA.value = a; const cards = []; for (const l of layers.values()) if (l.m.visible) { cards.push(l.m); l.m.visible = false; } for (const g of beasts) g.visible = true; R.setRenderTarget(mA); R.clear(); if (beasts.length) R.render(scene, cam); for (const g of beasts) g.visible = false;
    // signs and boards with text (userData.keep): sharp, never painted
    const keep = world.root.children.filter((o) => o.userData.keep && vis.includes(o)); masks.keep = keep.length > 0; if (keep.length) { for (const o of keep) o.visible = true; R.setRenderTarget(mK); R.clear(); R.render(scene, cam); for (const o of keep) o.visible = false; } for (const g of beasts) g.visible = true;
    for (const m of cards) m.visible = true; for (const o of vis) o.visible = true; scene.background = bg; R.shadowMap.autoUpdate = au; R.setClearColor(0, 1);
    if (u) { u.camW.value.copy(cam.matrixWorld); const d = s.goboDir || (sunDir.z > -0.2 && sunDir.y > 0.2 ? sunDir.toArray() : [sunDir.x >= 0 ? 0.45 : -0.45, 0.8, 0.35]); u.gd.value.set(...d).normalize(); u.gm.value = GOBO[s.gobo] ?? 1; u.gk.value = u.gm.value ? 0.80 * (s.goboK ?? 1) * Math.max(0, Math.min(1, (L.sun.i - 1.4) / 2.4)) : 0; /* no pattern without sun */ u.gt.value = f; u.gh.value = s.goboHi ?? 1.04; u.gs.value.set(...(s.goboC || (L.night ? [0.66, 0.66, 0.84] : [0.60, 0.59, 0.78]))); } };
  let goboU_ = null;
  const apply = ({ run, pass, U, src, spare, dof, mBlur, look, cam, f }) => { if (!mPaint) make(pass); const s = masks.s, foc = dof.focus.value; let from = src;
    mPaint.uniforms.amt.value = dof.amt.value; mPaint.uniforms.mx.value = dof.mx.value; mPaint.uniforms.k.value = (s.paint ?? 1) * px1; mPaint.uniforms.foc.value = foc; if (s.paint > 0) { mPack.uniforms.t.value = src.texture; mPack.uniforms.keepK.value = masks.keep ? 1 : 0; run(mPack, P); Q ||= rt(1); run(mPaint, Q); from = Q; }
    run(mSoft, s1); for (let i = 0; i < 2; i++) { mBlur.uniforms.t.value = s1.texture; mBlur.uniforms.dir.value.set(1.6 / s1.width, 0); run(mBlur, s2); mBlur.uniforms.t.value = s2.texture; mBlur.uniforms.dir.value.set(0, 1.6 / s1.height); run(mBlur, s1); }
    const u = mStyle.uniforms, d = look.sun.dir, inv = V3(...d).applyMatrix4(new THREE.Matrix4().extractRotation(cam.matrixWorldInverse)), x = Math.abs(inv.x) < 0.25 ? 0.6 * (inv.x < 0 ? -1 : 1) : Math.sign(inv.x), L = (h) => new THREE.Color(h); u.rd.value.set(x, 0.75).normalize(); if (s.rimDir) u.rd.value.set(...s.rimDir).normalize();
    const sc = L(look.sun.col), hc = L(look.hemi[0]), fg = L(look.fog[0]); u.rimA.value.set(...(s.rimC || [sc.r * 1.15, sc.g * 1.05, sc.b * 0.95])); u.rimB.value.set(...(s.rimB || [hc.r * 0.55, hc.g * 0.75, hc.b * 1.15])); u.air.value.set(...(Array.isArray(s.air) ? s.air : [fg.r * 1.05, fg.g * 1.05, fg.b * 1.10])); u.rimK.value = s.rim ?? 1; u.popK.value = s.pop ?? 1; u.inkK.value = masks.beasts ? (s.ink ?? 1) : 0; u.foc.value = foc; u.amt.value = dof.amt.value / px1; u.mx.value = dof.mx.value / px1; u.t.value = from.texture; const x2 = S.fxAt?.(f); u.lineK.value = x2?.lines ?? 0; if (x2) { u.lineS.value = Math.floor(f / 2) % 50; u.lineP.value.set(...(x2.at || [0.5, 0.5])); u.lineC.value.set(...(x2.c || [1.2, 1.15, 1])); } run(mStyle, C); return C; };
  return { goboGLSL, goboU, masks: (o) => { goboU_ = finishU; masks(o); }, apply, bind: (u) => { finishU = u; }, dofK: st.dof ?? 1 };
};
let finishU = null;
