// Start of a new place. Copy to sets/<name>.js, change the build, keep the checklist in guides/scenes.md next to you.
// As it stands it is a clean coloured studio: use it for explainers, giant objects and "inside the idea" shots. opts: { color: 0xe08a4a, floor: 0xe9a05a }
export default {
  look: "room", // light used when the story names none
  stage: [0, 0, 0], // where he stands
  shadow: 6, // half-size of the area that gets sharp sun shadows
  tune: { room: { sun: { dir: [-0.45, 0.75, 0.42], i: 3.0 }, i: 0, hemi: [0xfff4e6, 0xc98a5a, 0.9], envI: 0.55, card: { contact: 0.6 } } }, // changes to a look, only for this set
  build: (T) => {
    const { M, put, bx, paint, tone, opts, TEX, THREE } = T, c = opts.color ?? 0xe08a4a;
    // 1. ground first: T.floor (matt), T.polished (indoor shine) or T.wetGround (rain)
    T.polished(tone(opts.floor ?? c, { roughness: 0.55 }), { w: 30, d: 30, gloss: 0.18, blur: 3.5 });
    // 2. something close behind him, something mid, something far: three layers make depth
    { const pts = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI / 2; pts.push([-3.2 - 1.6 * Math.sin(a), 1.6 - 1.6 * Math.cos(a)]); } pts.unshift([4, 0]); pts.push([-4.8, 9]); const g = new THREE.PlaneGeometry(24, 1, 1, pts.length - 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = pts[pts.length - 1 - Math.floor(i / 2)]; p.setXYZ(i, p.getX(i), q[1] + (q[1] === 0 ? -0.01 : 0), q[0]); } g.computeVertexNormals(); put(g, tone(c, { roughness: 0.95, side: 2 })); }
    // 3. the props the script needs (T.house, T.car, T.table, T.goods, T.sign, T.pot, T.tree ... see guides/scenes.md)
    // 4. something moving: T.motes, T.petals, T.steam, T.rain, T.flags, T.fan, or T.on((f, cam) => { ... })
    T.motes(60, { box: [-2, 2, 0.2, 3, -3, 3], c: [1.4, 1.3, 1.1], size: 0.8 });
    return T.done();
  },
};
