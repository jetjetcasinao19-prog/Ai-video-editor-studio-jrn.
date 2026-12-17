import * as THREE from 'three';
import { INK } from './chars.js';
export { THREE };
export const TAU = Math.PI * 2;
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp = x => Math.min(1, Math.max(0, x));
export const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
export const eo = x => x >= 1 ? 1 : 1 - Math.pow(2, -9 * clamp(x));
let seed = 11; export const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
const ramp = new THREE.DataTexture(new Uint8Array([96, 138, 182, 224, 255]), 5, 1, THREE.RedFormat); ramp.needsUpdate = true;
const mats = new Map();
/** Hand-painted surface detail on every 3D object (Dec 2026 quality pass): world-space paint grain in two sizes, so big
 * walls and floors never read as flat plastic, and grime where a wall meets the ground. Off: toon(c, { grain: false }). */
export const GRAIN = { amount: .14, grime: .16 };
const MASON = { stone: 1, brick: 2, earth: 3, planks: 4 };
function painted(m, mason = 0) {
  m.onBeforeCompile = sh => {
    sh.fragmentShader = `#define MASON ${mason}\n` + sh.fragmentShader;
    sh.uniforms.gAmt = { value: GRAIN.amount }; sh.uniforms.gGrime = { value: GRAIN.grime };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.)).xyz; vWn = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWp; varying vec3 vWn; uniform float gAmt, gGrime;
      float gh(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      float gn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
        return mix(mix(mix(gh(i), gh(i + vec3(1,0,0)), f.x), mix(gh(i + vec3(0,1,0)), gh(i + vec3(1,1,0)), f.x), f.y),
                   mix(mix(gh(i + vec3(0,0,1)), gh(i + vec3(1,0,1)), f.x), mix(gh(i + vec3(0,1,1)), gh(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace('vec4 diffuseColor = vec4( diffuse, opacity );', `vec4 diffuseColor = vec4( diffuse, opacity );
      { float n = gn(vWp * .28) * .55 + gn(vWp * 1.6) * .3 + gn(vWp * 6.) * .15;
        diffuseColor.rgb *= 1. + (n - .5) * gAmt * 2.;
        float wall = 1. - smoothstep(.35, .75, abs(vWn.y));
        diffuseColor.rgb *= 1. - gGrime * wall * (1. - smoothstep(0., 1.4, vWp.y));
        #if MASON > 0
        if (wall > .5) {   // masonry drawn on vertical faces: blocks / bricks / rammed layers / planks, each piece its own shade
          float u = abs(vWn.x) > abs(vWn.z) ? vWp.z : vWp.x;
          #if MASON == 1
            vec2 bs = vec2(1.1, .5);
          #elif MASON == 2
            vec2 bs = vec2(.5, .21);
          #elif MASON == 3
            vec2 bs = vec2(40., .32);
          #else
            vec2 bs = vec2(40., .26);
          #endif
          float row = floor(vWp.y / bs.y); float uu = u / bs.x + row * .5 + (MASON == 3 ? sin(u * .7 + row) * .05 : 0.);
          vec2 cell = vec2(floor(uu), row); vec2 f = vec2(fract(uu), fract(vWp.y / bs.y));
          diffuseColor.rgb *= .9 + gh(vec3(cell, 3.1)) * .2;                                    // each block a little different
          float jy = min(f.y, 1. - f.y) * bs.y, jx = min(f.x, 1. - f.x) * bs.x;
          float mortar = 1. - smoothstep(.012, .03, min(jy, MASON >= 3 ? 9. : jx));
          diffuseColor.rgb *= 1. - mortar * (MASON >= 3 ? .22 : .38);
          diffuseColor.rgb *= 1. + .1 * (1. - smoothstep(.0, .05, (1. - f.y) * bs.y)) * (1. - mortar);   // lit top edge of each block
        }
        #endif
      }`);
  };
  m.customProgramCacheKey = () => 'painted' + mason; return m;
}
export const toon = (color, extra) => {
  if (extra && extra.mason && Object.keys(extra).length === 1) { const k = color + ':' + extra.mason; if (!mats.has(k)) mats.set(k, painted(new THREE.MeshToonMaterial({ color, gradientMap: ramp }), MASON[extra.mason] || 0)); return mats.get(k); }
  if (extra) { const { grain, mason, ...rest } = extra; const m = new THREE.MeshToonMaterial({ color, gradientMap: ramp, ...rest }); return grain === false ? m : painted(m, MASON[mason] || 0); }
  if (!mats.has(color)) mats.set(color, painted(new THREE.MeshToonMaterial({ color, gradientMap: ramp }))); return mats.get(color);
};
export const flat = (color, extra = {}) => new THREE.MeshBasicMaterial({ color, ...extra });
const inkMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
export function ink(m, t = .045) {
  m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, s = b.getSize(V()), c = b.getCenter(V());
  const h = new THREE.Mesh(m.geometry, inkMat);
  h.scale.set((s.x + 2 * t) / (s.x || 1), (s.y + 2 * t) / (s.y || 1), (s.z + 2 * t) / (s.z || 1));
  h.position.set(c.x * (1 - h.scale.x), c.y * (1 - h.scale.y), c.z * (1 - h.scale.z)); m.add(h); return m;
}
export function mesh(parent, geo, color, pos = [0, 0, 0], o = .045, mat) {
  const m = new THREE.Mesh(geo, mat || toon(color)); m.position.set(...pos); m.castShadow = m.receiveShadow = true; parent.add(m);
  if (o) ink(m, o); return m;
}
/** the same box, its sides drawn as masonry: kind = 'stone' | 'brick' | 'earth' | 'planks' */
export const masonBox = (p, w, h, d, color, pos, o, kind = 'stone') => { const m = box(p, w, h, d, color, pos, o); m.material = toon(color, { mason: kind }); return m; };
export const box = (p, w, h, d, color, pos, o) => mesh(p, new THREE.BoxGeometry(w, h, d), color, pos, o);
export const cyl = (p, a, b, h, color, pos, o, n = 16) => mesh(p, new THREE.CylinderGeometry(a, b, h, n), color, pos, o);
export const ball = (p, r, color, pos, o, d = 1) => mesh(p, new THREE.IcosahedronGeometry(r, d), color, pos, o);
export function canvasTex(w, h, paint, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); paint(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
export const speckle = (g, w, h, cols, n, r0, r1) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.beginPath(); g.ellipse(rnd(w), rnd(h), rnd(r0, r1), rnd(r0, r1) * .6, 0, 0, TAU); g.fill(); } };
export function sky(scene, top, horizon, sunDir, sunCol) {
  const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, fog: false, depthWrite: false,
    uniforms: { top: { value: new THREE.Color(top) }, hor: { value: new THREE.Color(horizon) }, sd: { value: sunDir.clone().normalize() }, sc: { value: new THREE.Color(sunCol) } },
    vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 p; uniform vec3 top,hor,sd,sc; void main(){ vec3 n=normalize(p); float h=clamp(n.y*2.4,0.,1.);
      vec3 c=mix(hor,top,pow(h,.7)); float d=max(dot(n,sd),0.); c+=sc*(pow(d,12.)*.28+pow(d,120.)*.4); c=mix(c,sc*1.15,smoothstep(.9986,.999,d));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
  })); scene.add(skyMesh); return skyMesh;
}
export function clouds(scene, n, color, y0, y1) {
  const list = [], geo = new THREE.SphereGeometry(1, 16, 10), mat = new THREE.MeshToonMaterial({ color, gradientMap: ramp, emissive: new THREE.Color(color).multiplyScalar(.55), fog: false });
  for (let i = 0; i < n; i++) {
    const g = new THREE.Group(), a = i / n * TAU + rnd(.4), r = rnd(150, 210);
    for (let j = 0; j < 7; j++) { const s = rnd(5, 10) * (j === 3 ? 1.4 : 1); const m = new THREE.Mesh(geo, mat); m.scale.set(s * 1.5, s * .6, s); m.position.set(j * 7 - 21, s * .25, rnd(-3, 3)); g.add(m); }
    g.position.set(Math.cos(a) * r, rnd(y0, y1), Math.sin(a) * r); g.lookAt(0, g.position.y, 0); g.userData.x = g.position.x; list.push(g); scene.add(g);
  }
  // clouds now drift across the sky the whole film (Dec 2026), slowly orbiting the set, plus the old gentle wobble
  list.forEach(g => { g.userData.a = Math.atan2(g.position.z, g.position.x); g.userData.r = Math.hypot(g.position.x, g.position.z); });
  return t => list.forEach((g, i) => { const a = g.userData.a + t * .0075, r = g.userData.r; g.position.x = Math.cos(a) * r + Math.sin(t * .11 + i) * 5; g.position.z = Math.sin(a) * r; g.lookAt(0, g.position.y, 0); });
}
export function lights(scene, skyC, groundC, sunC, sunI, pos, hemiI = 1.3, area = 14) {
  scene.add(new THREE.HemisphereLight(skyC, groundC, hemiI));
  const s = new THREE.DirectionalLight(sunC, sunI); s.position.set(...pos); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.normalBias = .02;   // round 4: crisper contact shadows
  Object.assign(s.shadow.camera, { left: -area, right: area, top: area, bottom: -area, far: 90 }); s.shadow.bias = -.0015; scene.add(s); return s;
}
/** The material of a 2D character in 3D: lit like the set. lx = where the light comes from across the figure
 * (−1 left … 1 right, set each frame), a soft shadow side, a rim of light on the lit edge, the set's colour tint. */
export function charMaterial(tex) {
  return new THREE.ShaderMaterial({ transparent: false, side: THREE.DoubleSide,
    uniforms: { map: { value: tex }, lx: { value: .6 }, shade: { value: .42 }, rim: { value: .72 }, bounce: { value: new THREE.Color(0, 0, 0) }, tint: { value: new THREE.Color(1, 1, 1) }, rimC: { value: new THREE.Color(1, .95, .85) }, px: { value: 1 / 768 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D map; uniform float lx, shade, rim, px; uniform vec3 tint, rimC, bounce; varying vec2 vUv;
      void main(){ vec4 c=texture2D(map,vUv); if(c.a<.4) discard;
        float sl=lx<0.?-1.:1.; float side=clamp((vUv.x-.5)*-sl*2.6+.15,0.,1.); float sh=smoothstep(.2,.7,side)*shade*max(.55,min(1.,abs(lx)*1.4));   // always some form shading, even with the light behind the camera
        vec3 col=c.rgb*tint*(1.-sh); col+=c.rgb*bounce*pow(1.-clamp(vUv.y*1.6,0.,1.),2.);   // light bounced up from the floor
        float lum=dot(c.rgb,vec3(.3,.59,.11));
        float an=texture2D(map,vUv+vec2(sl*px*14.,px*8.)).a; col+=rimC*rim*(1.-an)*step(.25,lum)*max(.45,min(1.,abs(lx)*1.6));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }` });
}
/** A flat 2D drawing standing in the 3D world. Anchor = bottom centre (ay = feet row). */
export function sprite(scene, cw, ch, worldH, { ay = ch, pos = [0, 0, 0], face = true, shadow = 0, depthWrite = true, lit = false, castShadow = false } = {}) {
  const c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const W = worldH * cw / ch, geo = new THREE.PlaneGeometry(W, worldH).translate(0, worldH * (ay / ch - .5), 0);
  const m = new THREE.Mesh(geo, lit ? charMaterial(tex) : new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .35, fog: false, side: THREE.DoubleSide, depthWrite }));
  m.position.set(...pos); scene.add(m); m.userData.map = tex;
  if (castShadow) { m.castShadow = true; m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: .5 }); }
  let blob = null;
  if (shadow) { blob = new THREE.Mesh(new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2), flat(0x140b06, { transparent: true, opacity: .32, depthWrite: false })); blob.scale.set(shadow, 1, shadow * .45); scene.add(blob);
    const touch = new THREE.Mesh(new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2), flat(0x0c0604, { transparent: true, opacity: .38, depthWrite: false }));   // dark contact shadow right under the feet
    touch.scale.set(.5, 1, .2); touch.position.y = .005; blob.add(touch); }
  const s = { mesh: m, face, draw(fn) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, cw, ch); g.save(); fn(g); g.restore(); tex.needsUpdate = true; },
    update(camera) { if (s.face) m.rotation.y = Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z); if (blob) { blob.position.set(m.position.x, .02, m.position.z); blob.visible = m.visible; } } };
  return s;
}
/** 3D high-heeled shoe, toe towards +x, sole on y=0, about 2 units long */
export function heelShoe(parent, upper, heelC, { trim = 0xe2b64a, o = .03 } = {}) {
  const g = new THREE.Group(); parent.add(g);
  const s = new THREE.Shape();
  s.moveTo(-.9, .72); s.quadraticCurveTo(-1.05, 1.15, -.72, 1.34); s.quadraticCurveTo(-.45, 1.0, -.08, .92);
  s.lineTo(.02, 1.34); s.quadraticCurveTo(.3, 1.4, .42, 1.12); s.quadraticCurveTo(.6, .55, 1.0, .42); s.quadraticCurveTo(1.34, .34, 1.3, .1);
  s.lineTo(.5, .08); s.quadraticCurveTo(.0, .2, -.25, .55); s.quadraticCurveTo(-.55, .72, -.9, .72);
  const geo = new THREE.ExtrudeGeometry(s, { depth: .5, bevelEnabled: true, bevelThickness: .08, bevelSize: .05, bevelSegments: 2, curveSegments: 14 }); geo.translate(0, 0, -.25);
  mesh(g, geo, upper, [0, 0, 0], o);
  const sole = new THREE.Shape(); sole.moveTo(-.9, .72); sole.quadraticCurveTo(-.55, .72, -.25, .55); sole.quadraticCurveTo(0, .2, .5, .08); sole.lineTo(1.32, .1); sole.lineTo(1.3, 0); sole.lineTo(.46, -.02); sole.quadraticCurveTo(-.08, .12, -.32, .46); sole.quadraticCurveTo(-.6, .62, -.92, .62);
  const sg = new THREE.ExtrudeGeometry(sole, { depth: .56, bevelEnabled: false, curveSegments: 12 }); sg.translate(0, 0, -.28); mesh(g, sg, heelC, [0, 0, 0], o);
  const h = mesh(g, new THREE.CylinderGeometry(.22, .13, .66, 14), heelC, [-.72, .33, 0], o); h.rotation.z = -.06;
  cyl(g, .16, .18, .07, heelC, [-.75, .03, 0], o, 14);
  if (trim) { const b = mesh(g, new THREE.TorusGeometry(.17, .045, 8, 18), trim, [.36, 1.02, .34], .018); b.rotation.x = -.25; }
  return g;
}
