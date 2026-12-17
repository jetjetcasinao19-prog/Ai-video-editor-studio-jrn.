// Things that keep a background alive. Each returns a tick(t, camera) the set calls every frame.
//   smoke(scene, pos)                       chimney / fire smoke
//   birds(scene, { n, center, r, h })       a flock circling, wings flapping
//   walkers(scene, a, b, { n, era, res })   2D extras walking back and forth along a street
//   traffic(scene, a, b, { n, kind })        carriage | car1930 | car1950 | car | bus, both ways along a road
//   rain(scene) · leaves(scene, colors) · mist(scene, { y, color })
//   water(scene, { size, pos, color, reflect })   a lake, river or harbour that reflects the sky and the set
import { THREE, TAU, V, rnd, toon, flat, mesh, box, cyl, ball, sprite } from './lib.js';
import { drawPerson, INK } from './chars.js';
import { Reflector } from 'three/addons/objects/Reflector.js';

export function smoke(scene, pos, { n = 10, color = 0xdcdcdc, rise = 4, size = .6 } = {}) {
  const geo = new THREE.IcosahedronGeometry(1, 1), puffs = [...Array(n)].map((_, i) => { const m = new THREE.Mesh(geo, toon(color, { transparent: true, opacity: .8 })); scene.add(m); return [m, i / n]; });
  return t => puffs.forEach(([m, ph]) => { const k = (t * .35 + ph) % 1; m.position.set(pos[0] + Math.sin(k * 5 + ph * 9) * .4 + k * 1.2, pos[1] + k * rise, pos[2]); m.scale.setScalar(size * (.4 + k * 1.6)); m.material.opacity = .75 * (1 - k); });
}
export function birds(scene, { n = 7, center = [0, 0, -20], r = 12, h = 14 } = {}) {
  const shape = new THREE.Shape(); shape.moveTo(-1, .28); shape.quadraticCurveTo(-.5, .5, 0, .06); shape.quadraticCurveTo(.5, .5, 1, .28); shape.quadraticCurveTo(.45, .24, .1, -.14); shape.lineTo(-.1, -.14); shape.quadraticCurveTo(-.45, .24, -1, .28);
  const geo = new THREE.ShapeGeometry(shape), list = [...Array(n)].map(() => { const g = new THREE.Mesh(geo, flat(0x2a2220, { side: THREE.DoubleSide })); g.scale.setScalar(.5); scene.add(g); return g; });
  return (t, camera) => list.forEach((g, i) => { const b = t * .35 + i * .9; g.position.set(center[0] + Math.cos(b) * (r + i), h + (i % 4) * .9 + Math.sin(b * 3) * .4, center[2] + Math.sin(b) * r * .6); if (camera) g.lookAt(camera.position); g.scale.y = .5 * Math.sin(t * 9 + i * 2); });
}
const ERA_LOOKS = {
  persian: [{ jacket: '#3a5a8a', robe: 120, hat: 'turban', hatColor: '#e8e0c8' }, { jacket: '#6a3a5a', robe: 120, hat: 'turban', hatColor: '#e2b64a' }, { jacket: '#c8a26a', robe: 100, hat: 'turban', hatColor: '#8e2a30' }],   // Persian soldiers
  hoplite: [{ jacket: '#a82a2a', inner: '#c8a26a', robe: 70, hat: 'helmet', belt: '#5a3a22' }, { jacket: '#c8a26a', inner: '#a82a2a', robe: 70, hat: 'helmet', belt: '#3a2a20' }],   // Greek hoplites
  runners: [{ jacket: '#e85a8a', inner: '#e85a8a', leg: '#1d1816' }, { jacket: '#3a8ad8', inner: '#3a8ad8', leg: '#1d1816' }, { jacket: '#f5c400', inner: '#f5c400', leg: '#2a2a2a' }, { jacket: '#4f9a5a', inner: '#4f9a5a', leg: '#1d1816' }],   // marathon runners
  legion: [{ jacket: '#a82a2a', inner: '#c8a26a', robe: 70, hat: 'helmet', belt: '#5a3a22' }, { jacket: '#8e2a30', inner: '#b8b0a0', robe: 70, hat: 'helmet', belt: '#3a2a20' }],   // Roman legionaries
  punic: [{ jacket: '#c8a26a', inner: '#8a6a3a', robe: 80, hat: 'helmet', belt: '#3a2a20' }, { jacket: '#5a6a3a', inner: '#c8a26a', robe: 80, hat: 'cap', hatColor: '#5a3a22' }, { jacket: '#7a4a2a', robe: 80, hair: '#1d1816' }],   // Hannibal's army
  roman: [{ jacket: '#f4f0e6', robe: 170 }, { jacket: '#c2455c', robe: 150, hair: '#2a1c16' }, { jacket: '#e2b64a', robe: 190, dress: true, bob: '#3a2a20' }, { jacket: '#8a5a3a', robe: 120 }, { jacket: '#5a6a8a', robe: 160, hair: '#5a3a22' }],   // tunics and togas
  old: [{ jacket: '#6a4a2a', hat: 'cap', hatColor: '#4a3a2a' }, { jacket: '#2f5d8a', bob: '#5a3a22', dress: true, robe: 170 }, { jacket: '#4f6b3a', hair: '#2a1c16' }, { jacket: '#8a3a2a', bonnet: 1, hat: 'bonnet' }],
  '1600s': [{ jacket: '#1f1c1a', ruff: true, hat: 'dutch' }, { jacket: '#3a2a20', robe: 120, hair: '#5a3a22' }, { jacket: '#4a4458', dress: true, robe: 200, hat: 'bonnet' }, { jacket: '#2a2624', pilgrimCollar: true, hat: 'pilgrim' }],
  '1860s': [{ jacket: '#2a2a3a', hat: 'tophat', mustache: true }, { jacket: '#5a3a5a', dress: true, robe: 200, bob: '#3a2a20' }, { jacket: '#4a3a2a', hat: 'bowler' }, { jacket: '#3a4a3a', hat: 'cap', hatColor: '#3a3a3a' }],
  '1930s': [{ jacket: '#3a3a4a', hat: 'bowler', tie: '#8e2a30' }, { jacket: '#7a4a5a', dress: true, robe: 120, bob: '#2a1a16' }, { jacket: '#5a4a3a', hat: 'cap' }, { jacket: '#2a3a5a', hair: '#2a1c16', tie: '#e2b64a' }],
  modern: [{ jacket: '#3a8ad8', hair: '#2a1c16' }, { jacket: '#e85a6a', bob: '#5a3a22' }, { jacket: '#4a4a4a', hair: '#c9a24a' }, { jacket: '#5aa05a', hat: 'cap', hatColor: '#2a4a8a' }, { jacket: '#2a3a5a', tie: '#c8202c', hair: '#3a2a20' }],
};
export const randomLook = (era = 'modern', i = 0) => { const L = ERA_LOOKS[era] || ERA_LOOKS.modern, skins = [undefined, '#f6dcc4', '#e2b48a', '#b07a50', '#7a5238']; return { leg: INK, shoe: '#2a1d1a', inner: '#e4dad0', ...L[i % L.length], skin: skins[(i * 7) % skins.length] }; };
export function walkers(scene, a, b, { n = 6, era = 'modern', res = .35, h = 2.4, speed = 1.1 } = {}) {
  const A = V(...a), B = V(...b), len = A.distanceTo(B), dir = B.clone().sub(A).normalize();
  const list = [...Array(n)].map((_, i) => { const look = randomLook(era, i), s = sprite(scene, Math.round(768 * res), Math.round(1240 * res), h * 1240 / 1152, { ay: 1180 * res, shadow: .3, lit: true }); return { s, look, ph: i / n, side: (i % 2 ? 1 : -1) * rnd(.4, 1.2), back: i % 2 }; });
  let frame = 0;
  return (t, camera) => { frame++;
    list.forEach((w, i) => { let k = (t * speed / len + w.ph) % 1; if (w.back) k = 1 - k;
      const p = A.clone().lerp(B, k).addScaledVector(new THREE.Vector3(-dir.z, 0, dir.x), w.side); w.s.mesh.position.copy(p);
      if ((frame + i) % 2 === 0) w.s.draw(g => { g.scale(res, res); const toCam = camera ? Math.sign(new THREE.Vector3().subVectors(camera.position, p).cross(dir).y) : 1; if ((w.back ? -1 : 1) * toCam > 0) { g.translate(768, 0); g.scale(-1, 1); } g.translate(0, 70); drawPerson(g, w.look, { t: t + i, walk: 1.6, expr: ['smile', 'deadpan', 'happy', 'think'][i % 4], blink: 0 }); });
      if (camera) w.s.update(camera); });
  };
}
const CAR = { train: { body: 0x2a2a30, len: 9, h: 2.8, wheel: .55, cars: 3 }, plane: { body: 0xe8e8e0, len: 9, h: 1.6, wheel: 0, air: 14 }, ship: { body: 0x5a3a2a, len: 14, h: 3, wheel: 0, sea: true }, carriage: { body: 0x3a2a20, len: 3.2, h: 1.6, wheel: .7, horse: true }, car1930: { body: 0x1d1d22, len: 3.8, h: 1.5, wheel: .4 }, car1950: { body: 0x6ac0c8, len: 4.4, h: 1.3, wheel: .38 }, car: { body: 0xd04040, len: 4.2, h: 1.3, wheel: .36 }, bus: { body: 0xe8b020, len: 8, h: 2.8, wheel: .5 } };
function vehicle(scene, kind, col) {
  const K = CAR[kind], g = new THREE.Group(); scene.add(g);
  if (kind === 'train') { for (let i = 0; i <= K.cars; i++) { const x = -i * (K.len * .62); box(g, K.len * .55, 2.2, 2.4, i ? [0x8e2a30, 0x2f5d8a, 0x3a6a3a][i % 3] : K.body, [x, 1.7, 0], .06); for (let w = 0; w < 3; w++) box(g, .8, .7, .02, 0xffe8a8, [x - 1.6 + w * 1.6, 2.2, 1.21], .02); for (const wx of [-1.6, 1.6]) for (const s of [-1, 1]) { const wh = cyl(g, .5, .5, .2, 0x1d1816, [x + wx, .55, s * 1.1], .03, 14); wh.rotation.x = Math.PI / 2; } }
    cyl(g, .45, .55, 1.2, 0x1d1816, [K.len * .2, 3.4, 0], .04, 12); return { g, wheels: [], K, smoke: true }; }
  if (kind === 'plane') { cyl(g, .7, .5, K.len, col ?? K.body, [0, 0, 0], .06, 16).rotation.z = Math.PI / 2; box(g, 2.4, .14, 11, col ?? K.body, [.4, 0, 0], .05); box(g, 1.2, .1, 3.6, col ?? K.body, [-K.len * .44, .2, 0], .04); box(g, 1.2, 1.6, .12, 0xd0202c, [-K.len * .44, .9, 0], .04); mesh(g, new THREE.ConeGeometry(.7, 1.4, 16).rotateZ(-Math.PI / 2), 0xd0202c, [K.len * .55, 0, 0], .05);
    const prop = box(g, .08, 2.4, .2, 0x2a2a2a, [K.len * .62, 0, 0], .02); return { g, wheels: [prop], K, spin: true }; }
  if (kind === 'ship') { const hull = new THREE.Shape(); hull.moveTo(-7, 3); hull.lineTo(-6, 0); hull.lineTo(6, 0); hull.lineTo(8, 3); hull.closePath(); const geo = new THREE.ExtrudeGeometry(hull, { depth: 3.6, bevelEnabled: false }); geo.translate(0, -1, -1.8); mesh(g, geo, col ?? K.body, [0, 0, 0], .08);
    for (const [x, h] of [[-3, 9], [1, 11], [4.5, 8]]) { cyl(g, .12, .16, h, 0x5a3a22, [x, h / 2 + 1.5, 0], .03, 8); const sail = new THREE.Mesh(new THREE.PlaneGeometry(3.2, h * .55), toon(0xf4ead0, { side: THREE.DoubleSide })); sail.position.set(x, h * .6 + 1.5, 0); sail.rotation.y = Math.PI / 2 - .3; g.add(sail); }
    return { g, wheels: [], K }; }
  box(g, K.len, K.h * .55, 1.7, col ?? K.body, [0, K.wheel + K.h * .28, 0], .05);
  box(g, K.len * (kind === 'bus' ? .98 : .55), K.h * .45, 1.6, col ?? K.body, [kind === 'bus' ? 0 : -K.len * .08, K.wheel + K.h * .78, 0], .05);
  for (const s of [-1, 1]) box(g, K.len * (kind === 'bus' ? .9 : .45), K.h * .3, .02, 0x9ad0e8, [kind === 'bus' ? 0 : -K.len * .08, K.wheel + K.h * .8, s * .81], .02);
  const wheels = []; for (const x of [-K.len * .32, K.len * .32]) for (const s of [-1, 1]) { const w = cyl(g, K.wheel, K.wheel, .2, 0x1d1816, [x, K.wheel, s * .85], .03, 14); w.rotation.x = Math.PI / 2; wheels.push(w);
    cyl(w, K.wheel * .52, K.wheel * .52, .23, 0xc9ccd2, [0, 0, 0], .015, 12); box(w, K.wheel * 1.25, .24, K.wheel * .16, 0x8a8e96, [0, 0, 0], 0); }   // round 2: shiny hubcaps with a spoke, so you see the tires roll
  const lights = [-1, 1].map(s => ball(g, .1, 0xfff0b0, [K.len / 2, K.wheel + K.h * .35, s * .6], 0));
  if (K.horse) { box(g, 1.6, .9, .6, 0x7a4a2a, [K.len / 2 + 1.3, 1.5, 0], .04); box(g, .4, .8, .4, 0x7a4a2a, [K.len / 2 + 2.1, 2.0, 0], .04); for (const x of [.7, 1.9]) for (const s of [-.2, .2]) box(g, .14, 1.1, .14, 0x5a3a22, [K.len / 2 + x, .55, s], .02); }
  return { g, wheels, K };
}
export function traffic(scene, a, b, { n = 4, kind = 'car', lane = 1.6 } = {}) {
  const A = V(...a), B = V(...b), len = A.distanceTo(B), dir = B.clone().sub(A).normalize(), side = new THREE.Vector3(-dir.z, 0, dir.x), cols = [null, 0x2f5d8a, 0xe8e0d0, 0x3a6a3a, 0x8e2a30];
  const list = [...Array(n)].map((_, i) => ({ v: vehicle(scene, kind, i ? cols[i % cols.length] : null), ph: i / n, back: i % 2 }));
  const speed = { train: 9, plane: 14, ship: 2.5 }[kind] || 6;
  return t => list.forEach(({ v, ph, back }) => { let k = (t * speed / len + ph) % 1; if (back) k = 1 - k; v.g.position.copy(A.clone().lerp(B, k)).addScaledVector(side, back ? -lane : lane); if (v.K.air) v.g.position.y += v.K.air; if (v.K.sea) { v.g.position.y += Math.sin(t * 1.2 + ph * 9) * .2; v.g.rotation.x = Math.sin(t + ph) * .03; } if (v.spin) v.wheels[0].rotation.x = t * 40;
    v.g.rotation.y = Math.atan2(-dir.z, dir.x) + (back ? Math.PI : 0); if (!v.spin) v.wheels.forEach(w => w.rotation.y = t * 8); if (v.K.horse) v.g.position.y = Math.abs(Math.sin(t * 7)) * .05; else if (!v.K.air && !v.K.sea && !v.spin && v.wheels.length) { v.g.position.y += Math.abs(Math.sin(t * 6.5 + ph * 11)) * .025; v.g.rotation.z = Math.sin(t * 3.1 + ph * 7) * .012; } });   // round 2: a little suspension bounce
}
export function rain(scene, { n = 1400, area = 30 } = {}) {
  const geo = new THREE.BufferGeometry(), p = new Float32Array(n * 6), base = [...Array(n)].map(() => [rnd(-area, area), rnd(0, 18), rnd(-area, area * .6), rnd(14, 20)]);
  geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); scene.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xb8c8e0, transparent: true, opacity: .55 })));
  const rings = [...Array(60)].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(.05, .09, 16).rotateX(-Math.PI / 2), flat(0xd8e4f0, { transparent: true, opacity: .6, side: THREE.DoubleSide })); m.position.set(rnd(-12, 12), .03, rnd(-12, 8)); m.userData.ph = rnd(); scene.add(m); return m; });
  return t => { base.forEach(([x, y, z, v], i) => { const yy = ((y - t * v) % 18 + 18) % 18; p.set([x + yy * .05, yy, z, x + yy * .05 + .03, yy + .5, z], i * 6); }); geo.attributes.position.needsUpdate = true;
    rings.forEach(r => { const k = (t * 1.8 + r.userData.ph) % 1; r.scale.setScalar(1 + k * 4); r.material.opacity = .6 * (1 - k); }); };
}
export function leaves(scene, { n = 60, colors = [0xd87a2a, 0xc8402a, 0xe8b030], area = 14 } = {}) {
  const geo = new THREE.PlaneGeometry(.18, .12), list = [...Array(n)].map((_, i) => { const m = new THREE.Mesh(geo, toon(colors[i % colors.length], { side: THREE.DoubleSide })); scene.add(m); return [m, rnd(-area, area), rnd(0, 10), rnd(-area, area * .5), rnd(TAU)]; });
  return t => list.forEach(([m, x, y, z, ph]) => { const yy = ((y - t * .9) % 10 + 10) % 10; m.position.set(x + Math.sin(t * 1.3 + ph) * 1.2 + t * .8 % 20, yy, z + Math.cos(t + ph) * .5); m.rotation.set(t * 3 + ph, t * 2 + ph, ph); });
}
export function mist(scene, { y = .6, color = 0xdfe6ee, n = 6, area = 40 } = {}) {
  const tex = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 10, 128, 128, 128); r.addColorStop(0, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return c; })());
  const list = [...Array(n)].map((_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(26, 8), new THREE.MeshBasicMaterial({ map: tex, color, transparent: true, depthWrite: false })); m.position.set(rnd(-area / 2, area / 2), y + rnd(0, 1.5), -rnd(4, area)); scene.add(m); return [m, m.position.x]; });
  // a mist card close to the camera fades away (it would wash out the whole frame); far away it stays as haze
  return (t, camera) => list.forEach(([m, x], i) => { m.position.x = x + Math.sin(t * .1 + i) * 3; if (camera) { m.quaternion.copy(camera.quaternion); const d = camera.position.distanceTo(m.position); m.material.opacity = .85 * Math.min(1, Math.max(0, (d - 6) / 14)); } });
}
export function water(scene, { size = [80, 80], pos = [0, 0, -20], color = 0x2a6a8a, reflect = true } = {}) {
  const geo = new THREE.PlaneGeometry(...size);
  let mirror = null;
  if (reflect) { mirror = new Reflector(geo, { textureWidth: 512, textureHeight: 512, color: 0x8899aa, clipBias: .003 }); mirror.rotation.x = -Math.PI / 2; mirror.position.set(pos[0], pos[1] + .01, pos[2]); scene.add(mirror); }
  // layered cartoon water (Dec 2026): two wave sets that cross, a darker deep tone far away, sparkles that blink on
  // the crests, and a soft white foam line round the edge of the water
  const U = { time: { value: 0 }, col: { value: new THREE.Color(color) }, half: { value: new THREE.Vector2(size[0] / 2, size[1] / 2) }, ctr: { value: new THREE.Vector2(pos[0], pos[2]) } };
  const top = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U,
    vertexShader: 'varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: `uniform float time; uniform vec3 col; uniform vec2 half; uniform vec2 ctr; varying vec3 w;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main(){
      float r=sin(w.x*1.3+time*1.6+sin(w.z*.7+time)*1.5)*sin(w.z*1.7-time*1.2);
      float r2=sin(w.x*.55-w.z*.8+time*.9)*.6+sin(w.z*2.9+w.x*.4-time*2.1)*.4;
      float hi=step(.86,r)+step(.93,r2)*.6;
      vec2 cell=floor(w.xz*1.7); float tw=hash(cell); float spark=step(.985,tw)*step(.6,sin(time*5.+tw*40.))*step(.2,r2);
      vec2 e=half-abs(w.xz-ctr); float edge=min(e.x,e.y); float foam=smoothstep(.9,.0,edge+sin(w.x*3.+time*2.)*.15+sin(w.z*2.7-time*1.7)*.15);
      float far=smoothstep(8.,60.,length(cameraPosition.xz-w.xz));
      vec3 c=mix(col*1.12,col*.72,far)+r2*.04;
      c=mix(c,vec3(.92,.97,1.),clamp(hi*.8+foam*.85,0.,1.)); c=mix(c,vec3(1.),spark);
      float a=${reflect ? '.55' : '.95'}+hi*.3+foam*.35+spark*.4;
      gl_FragColor=vec4(c,min(a,1.));
      #include <colorspace_fragment>
    }` }));
  top.rotation.x = -Math.PI / 2; top.position.set(pos[0], pos[1] + .03, pos[2]); scene.add(top);
  return t => { U.time.value = t; };
}

// a crowd: { center, n, spread: [w, d], era, h, exprs, cheer: [[t0, t1]], look: t => 0..1 (turn towards something), res }
export function crowd(scene, { center = [0, 0, -4], n = 14, spread = [8, 3], era = 'modern', h = 2.3, exprs = ['smile', 'deadpan', 'happy', 'surprised', 'think'], cheer = [], res = .32 } = {}) {
  const list = [...Array(n)].map((_, i) => { const look = { ...randomLook(era, i), face: ['round', 'long', 'wide', 'small'][i % 4], freckles: i % 5 === 2, wrinkles: i % 6 === 4, nose: i % 7 === 3 ? 'big' : null };
    if (i % 5 === 1) look.earrings = ['#f2c230', '#e0e0e8', '#e0304a'][i % 3]; if (era === 'modern' && !look.hat && i % 7 === 2) look.headband = ['#3fb5a5', '#e85a8a', '#f5c400'][i % 3];   // round 2: accessories in the crowd
    const s = sprite(scene, Math.round(768 * res), Math.round(1240 * res), h * (.9 + (i * 37 % 10) / 50) * 1240 / 1152, { ay: 1180 * res, shadow: .3, lit: true });
    s.mesh.position.set(center[0] + (((i * 0.618) % 1) - .5) * spread[0], center[1], center[2] - ((i * 0.37) % 1) * spread[1]); return { s, look, ph: i * .77, flip: i % 3 === 0 }; });
  let frame = 0;
  return (t, camera) => { frame++; const on = cheer.some(([a, b]) => t >= a && t < b);
    list.forEach((p, i) => { if ((frame + i) % 2 === 0) p.s.draw(g => { g.scale(res, res); if (p.flip) { g.translate(768, 0); g.scale(-1, 1); } g.translate(0, 70);
        drawPerson(g, p.look, { t: t + p.ph, expr: on ? (i % 2 ? 'laugh' : 'happy') : exprs[i % exprs.length], arm: on ? 'cheer' : i % 4 === 1 ? 'hips' : i % 6 === 3 ? 'point' : 'hang', blink: ((t + p.ph) % 2.6) < .1 ? 1 : 0,
          sway: Math.sin(t * 1.3 + p.ph) * .5, tilt: Math.sin(t * .9 + p.ph * 2) * .06, lean: Math.sin(t * .7 + p.ph) * 10,   // round 2: the crowd shifts, leans and chats, never frozen
          talk: i % 3 === 0 && Math.sin(t * .8 + p.ph) > .3 ? .5 + .5 * Math.abs(Math.sin(t * 13 + i)) : 0 }); });
      p.s.mesh.position.y = center[1] + (on ? Math.abs(Math.sin(t * 9 + p.ph)) * .18 : 0); if (camera) p.s.update(camera); });
  };
}

// a burst of something at a moment: [when, 'explosion' | 'sparks' | 'smoke' | 'glow' | 'electric' | 'confetti', [x, y, z], size]
export function burst(scene, [t0, kind, pos, size = 1]) {
  const g = new THREE.Group(); g.position.set(...pos); g.visible = false; scene.add(g); const n = { explosion: 26, sparks: 40, smoke: 14, confetti: 60, electric: 6, glow: 1 }[kind] || 20;
  const parts = [...Array(n)].map((_, i) => { const dir = V(rnd(-1, 1), rnd(-.2, 1.2), rnd(-1, 1)).normalize();
    const geo = kind === 'electric' ? new THREE.BoxGeometry(.05, .05, 1.4) : kind === 'confetti' ? new THREE.PlaneGeometry(.12, .07) : new THREE.IcosahedronGeometry(1, 1);
    const col = { explosion: [0xffb030, 0xff6020, 0xffe080][i % 3], sparks: 0xffd860, smoke: 0x9a9a9a, confetti: [0xe85a5a, 0xffd23a, 0x5a9ae8, 0x5ac85a][i % 4], electric: 0xaad8ff, glow: 0xfff0a0 }[kind];
    const m = new THREE.Mesh(geo, kind === 'smoke' || kind === 'explosion' ? toon(col, { transparent: true }) : flat(col, { transparent: true, side: THREE.DoubleSide, blending: kind === 'glow' || kind === 'electric' ? THREE.AdditiveBlending : THREE.NormalBlending })); g.add(m); return [m, dir, rnd(.6, 1.4), rnd(TAU)]; });
  const light = new THREE.PointLight({ explosion: 0xff9a40, sparks: 0xffd060, electric: 0x9ad0ff, glow: 0xfff0a0 }[kind] || 0xffffff, 0, 10 * size, 1.5); g.add(light);
  const life = { explosion: 1.6, sparks: 1.0, smoke: 2.5, confetti: 2.5, electric: .8, glow: 2.0 }[kind] || 1.5;
  return t => { const u = t - t0; g.visible = u >= 0 && u < life; if (!g.visible) return; const k = u / life;
    light.intensity = (kind === 'glow' ? Math.sin(Math.PI * k) * 6 : Math.max(0, 1 - k * 3) * 12) * size;
    parts.forEach(([m, d, sp, ph], i) => {
      if (kind === 'electric') { m.position.set(Math.sin(u * 40 + i) * .4 * size, Math.cos(u * 33 + i * 2) * .4 * size, 0); m.rotation.set(u * 30 + i, u * 21 + ph, 0); m.material.opacity = (u * 20 + i) % 2 < 1 ? 1 : .2; return; }
      if (kind === 'glow') { m.scale.setScalar(size * (1 + Math.sin(u * 8) * .1)); m.material.opacity = .45 * Math.sin(Math.PI * k); return; }
      const dist = (kind === 'smoke' ? 1.2 : kind === 'confetti' ? 2.2 : 3) * size * sp * (1 - Math.pow(1 - Math.min(1, k * 1.6), 2));
      m.position.copy(d).multiplyScalar(dist); if (kind === 'confetti' || kind === 'sparks') m.position.y -= u * u * 2.5;
      const sc = { explosion: .5 + k * 1.2, sparks: .05, smoke: .4 + k * 1.4, confetti: 1 }[kind] * size; m.scale.setScalar(sc); m.rotation.set(u * 6 + ph, u * 4, 0);
      m.material.opacity = 1 - k; if (kind === 'explosion') m.material.color.setHex(k < .25 ? 0xfff0a0 : k < .55 ? 0xff8a30 : 0x5a5a5a); });
  };
}

// fish that swim in loops, bubbles that rise, kelp that sways (for the underwater set)
export function sea(scene, { n = 14, area = 16 } = {}) {
  const fish = [...Array(n)].map((_, i) => { const g = new THREE.Group(), col = [0xf0a020, 0xe85a5a, 0x5ac8e8, 0xf0e040][i % 4]; ball(g, .35, col, [0, 0, 0], .04, 1).scale.set(1.6, 1, .6); const tail = mesh(g, new THREE.ConeGeometry(.3, .5, 4).rotateZ(Math.PI / 2), col, [-.7, 0, 0], .03); scene.add(g); return [g, tail, rnd(TAU), rnd(4, area), rnd(1, 6), rnd(.3, .7)]; });
  const kelp = [...Array(24)].map(() => { const h = rnd(2, 6), m = mesh(scene, new THREE.CylinderGeometry(.06, .14, h, 6, 6), 0x3a8a4a, [rnd(-18, 18), h / 2, -rnd(2, 20)], .03); return [m, rnd(TAU)]; });
  const bub = new THREE.BufferGeometry(), bp = new Float32Array(300 * 3), bb = [...Array(300)].map(() => [rnd(-14, 14), rnd(0, 14), -rnd(0, 16), rnd(.6, 1.4)]); bub.setAttribute('position', new THREE.BufferAttribute(bp, 3)); scene.add(new THREE.Points(bub, new THREE.PointsMaterial({ color: 0xe8f8ff, size: .1, transparent: true, opacity: .8 })));
  return t => { fish.forEach(([g, tail, ph, r, y, sp]) => { const a = t * sp + ph; g.position.set(Math.cos(a) * r, y + Math.sin(t + ph) * .3, Math.sin(a) * r * .5 - 8); g.rotation.y = -a - Math.PI / 2; tail.rotation.y = Math.sin(t * 10 + ph) * .5; });
    kelp.forEach(([m, ph]) => m.rotation.z = Math.sin(t * .8 + ph) * .12); bb.forEach(([x, y, z, v], i) => bp.set([x + Math.sin(t * 2 + i) * .2, (y + t * v) % 14, z], i * 3)); bub.attributes.position.needsUpdate = true; };
}


// ---- viral crew pass (Dec 2026): grass that moves, footstep dust ----
// These use their own random numbers (prng), so adding them never moves the trees, props or dressing that the
// shared rnd() already placed in older stories.
export const prng = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

// tufts(scene, { n, area: [x0, x1, z0, z1], clear: r, color, skip(x, z), flowers })
// thousands of little grass blades on a grass ground, swaying in the wind, with a few wild flowers among them.
// Blades near the middle (where people stand) stay short so feet still read.
export function tufts(scene, { n = 3200, area = [-34, 34, -40, 9], clear = 1.1, color = 0x7cbc55, skip = null, flowers = 260, wind = 1 } = {}) {
  const R = prng(4242), blade = [], col = new THREE.Color(color), U = { time: { value: 0 } };
  for (let b = 0; b < 5; b++) { const a = b / 5 * Math.PI + R() * .4, w = .045, lean = (R() - .5) * .5, cx = Math.cos(a) * w, cz = Math.sin(a) * w;
    blade.push(-cx, 0, -cz, cx, 0, cz, lean * .6, 1, lean * .3); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(blade, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(blade.map((_, i) => i % 3 === 1 ? 1 : 0), 3));
  const mat = new THREE.MeshToonMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  const sway = sh => { sh.uniforms.time = U.time; sh.vertexShader = 'uniform float time;\n' + sh.vertexShader.replace('#include <begin_vertex>',
    `#include <begin_vertex>
     #ifdef USE_INSTANCING
       vec3 ip = instanceMatrix[3].xyz;
       float gust = sin(time * .9 + ip.x * .11 - ip.z * .07) * .5 + .5;
       transformed.x += (sin(time * 2.6 + ip.x * .8 + ip.z * .5) * .18 + gust * .22) * ${wind.toFixed(2)} * position.y;
       transformed.z += cos(time * 2.1 + ip.z * .9) * .08 * ${wind.toFixed(2)} * position.y;
     #endif`); };
  mat.onBeforeCompile = sway;
  const im = new THREE.InstancedMesh(geo, mat, n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  let k = 0;
  for (let i = 0; i < n * 3 && k < n; i++) {
    const x = area[0] + R() * (area[1] - area[0]), z = area[2] + R() * (area[3] - area[2]), d = Math.hypot(x, z), r1 = R(), r2 = R(), r3 = R();
    if (d < clear || (skip && skip(x, z))) continue;
    const hgt = d < 4 ? .1 + r1 * .1 : .18 + r1 * .26;
    q.setFromAxisAngle(up, r2 * TAU); s.set(.8 + r3 * .6, hgt, .8 + r3 * .6); p.set(x, 0, z);
    im.setMatrixAt(k, m4.compose(p, q, s)); im.setColorAt(k, c.copy(col).offsetHSL((r3 - .5) * .04, (r1 - .5) * .12, (r2 - .5) * .12)); k++;
  }
  im.count = k; im.receiveShadow = true; im.frustumCulled = false; scene.add(im);
  let fl = null;
  if (flowers) { const fg = new THREE.IcosahedronGeometry(.055, 0), fm = new THREE.MeshToonMaterial({ color: 0xffffff }); fl = new THREE.InstancedMesh(fg, fm, flowers);
    fm.onBeforeCompile = sh => { sh.uniforms.time = U.time; sh.vertexShader = 'uniform float time;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 ip = instanceMatrix[3].xyz; transformed.x += sin(time * 2.6 + ip.x * .8 + ip.z * .5) * .9 * ${wind.toFixed(2)};
      #endif`); };
    const FC = [0xffffff, 0xffe04a, 0xff8ab0, 0xc8a0ff, 0xfff4d0]; let j = 0;
    for (let i = 0; i < flowers * 4 && j < flowers; i++) { const x = area[0] + R() * (area[1] - area[0]), z = area[2] + R() * (area[3] - area[2]), f = R();
      if (Math.hypot(x, z) < 3 || (skip && skip(x, z))) continue;
      p.set(x, .2 + f * .14, z); s.setScalar(.8 + f * .7); q.identity(); fl.setMatrixAt(j, m4.compose(p, q, s)); fl.setColorAt(j, c.set(FC[j % FC.length])); j++; }
    fl.count = j; fl.frustumCulled = false; scene.add(fl); }
  return t => { U.time.value = t; };
}

// footstep dust: soft puffs that kick up where a walking or running foot lands. Worked out from the time alone
// (no state between frames), because the cloud render splits one film's frames across several machines.
let puffT = null;
const PUFF = () => puffT || (puffT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.55, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })());
export const DUST = { dirt: '#cfa878', sand: '#efd29c', snow: '#ffffff', cobble: '#cfc6b8', stone: '#cfc6b8', asphalt: '#bdb8b2', road: '#cfc6b8', grass: null };
export function footDust(scene, color, n = 6) {
  const list = [...Array(n)].map(() => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF(), color: new THREE.Color(color), transparent: true, depthWrite: false, opacity: 0 })); sp.visible = false; scene.add(sp); return sp; });
  // a: the act at time t, past: (dt) => act at t - dt, h: the person's height
  return (t, a, past, h) => {
    list.forEach(s => s.visible = false); const rate = a.walk || 0; if (rate < .45) return;
    const run = rate > 1.8, life = run ? .55 : .42, ph = a.walkPhase != null ? a.walkPhase * 2 : t * rate * 2, step = 1 / (2 * rate);
    for (let k = 0, used = 0; k < 4 && used < n; k++) {
      const age = (ph - Math.floor(ph) + k) * step; if (age > life) break;
      const b = past(age) || a, f = age / life, side = (Math.floor(ph) - k) % 2 ? 1 : -1;
      for (let j = 0; j < (run ? 2 : 1) && used < n; j++, used++) { const s = list[used], dir = (b.flip ? 1 : -1);
        s.visible = true; s.material.opacity = (run ? .55 : .38) * (1 - f) * Math.min(1, f * 8);
        const sz = h * (run ? .16 : .11) * (.5 + f * 1.3) * (1 + j * .3);
        s.scale.set(sz * 1.6, sz, 1); s.position.set((b.x ?? 0) + side * h * .05 + dir * (f * .25 + j * .12), h * .03 + f * h * .07 + j * .04, (b.z ?? 0) + .06); } }
  };
}

// butterflies (round 2): a few bright flappers that drift over living grass on a sunny day ({ n, area: [x0, x1, z0, z1] })
export function butterflies(scene, { n = 9, area = [-12, 12, -16, 4] } = {}) {
  const R = prng(9191), cols = [0xf5c400, 0xe85a8a, 0x3fb5a5, 0xf08a2a, 0xffffff], wing = new THREE.ShapeGeometry(new THREE.Shape([V(0, 0, 0), V(.16, .1, 0), V(.2, -.04, 0), V(.06, -.12, 0)].map(v => new THREE.Vector2(v.x, v.y))));
  const list = [...Array(n)].map((_, i) => { const g = new THREE.Group(), mat = toon(cols[i % cols.length], { side: THREE.DoubleSide }), w = [-1, 1].map(s => { const m = new THREE.Mesh(wing, mat); m.scale.x = s; g.add(m); return m; });
    scene.add(g); return { g, w, cx: area[0] + R() * (area[1] - area[0]), cz: area[2] + R() * (area[3] - area[2]), ph: R() * TAU, sp: .5 + R() * .5 }; });
  return t => list.forEach(b => { const u = t * b.sp + b.ph; b.g.position.set(b.cx + Math.sin(u * .7) * 2.2, .7 + Math.sin(u * 1.3) * .35 + .4 * Math.sin(u * .4), b.cz + Math.cos(u * .55) * 1.6);
    b.g.rotation.y = -u * .7 + Math.PI / 2; const f = Math.sin(t * 22 + b.ph) * .9; b.w[0].rotation.y = f; b.w[1].rotation.y = -f; });
}
