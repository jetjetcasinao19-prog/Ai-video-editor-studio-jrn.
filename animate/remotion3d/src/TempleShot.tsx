import React, { useEffect, useMemo, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// Loads a Blender model (origin3d/assets/models/<name>.glb) and holds the render until it is ready.
function useModel(name: string) {
  const [scene, setScene] = useState<THREE.Object3D | null>(null);
  const [handle] = useState(() => delayRender('model ' + name));
  useEffect(() => {
    new GLTFLoader().load(staticFile(`models/${name}.glb`), g => { setScene(g.scene); continueRender(handle); },
      undefined, e => { console.error(e); continueRender(handle); });
  }, [name, handle]);
  return scene;
}

// Toon shading + black ink outline, the same look as the 2.5D engine.
function toonify(root: THREE.Object3D) {
  const ramp = new THREE.DataTexture(new Uint8Array([90, 170, 255]), 3, 1, THREE.RedFormat); ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
  const parts: THREE.Mesh[] = []; root.traverse(o => { if ((o as THREE.Mesh).isMesh) parts.push(o as THREE.Mesh); });
  for (const m of parts) {
    const c = ((m.material as THREE.MeshStandardMaterial).color || new THREE.Color('#ccc')).clone();
    m.material = new THREE.MeshToonMaterial({ color: c, gradientMap: ramp });
    m.castShadow = m.receiveShadow = true;
    const ink = new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial({ color: '#1a1410', side: THREE.BackSide }));
    ink.scale.setScalar(1.03); m.add(ink);
  }
  return root;
}

// Frames any model from its size: a high, wide start that swings round and pushes in to eye level.
const Camera: React.FC<{ size: number; cy: number }> = ({ size, cy }) => {
  const f = useCurrentFrame(); const { durationInFrames } = useVideoConfig(); const cam = useThree(s => s.camera);
  const t = interpolate(f, [0, durationInFrames - 1], [0, 1], { easing: Easing.inOut(Easing.cubic) });
  const a = -0.9 + t * 1.5, r = interpolate(t, [0, 1], [size * 2.6, size * 1.9]), y = interpolate(t, [0, 1], [size * 1.2, Math.max(cy * 1.2, size * .18)]);
  cam.position.set(Math.sin(a) * r, y, Math.cos(a) * r); cam.lookAt(0, cy, 0);
  return null;
};

export const TempleShot: React.FC<{ model: string; title: string; ground?: string; sky?: string }> = ({ model, title, ground = '#d8a860', sky = '#8ec9f0' }) => {
  const { width, height } = useVideoConfig(); const f = useCurrentFrame();
  const src = useModel(model); const obj = useMemo(() => (src ? toonify(src.clone(true)) : null), [src]);
  const fit = useMemo(() => { if (!obj) return { size: 20, cy: 4 }; const b = new THREE.Box3().setFromObject(obj); const v = b.getSize(new THREE.Vector3());
    obj.position.x -= (b.min.x + b.max.x) / 2; obj.position.z -= (b.min.z + b.max.z) / 2; return { size: Math.max(v.x, v.y, v.z), cy: v.y * .45 }; }, [obj]);
  const pop = interpolate(f, [10, 18], [0.6, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2)) });
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${sky}, #f6e3b4)` }}>
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: 40, near: .1, far: 400 }}>
        <Camera size={fit.size} cy={fit.cy} />
        <ambientLight intensity={1.1} />
        <directionalLight position={[12, 20, 8]} intensity={2.2} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[200, 200]} /><meshToonMaterial color={ground} /></mesh>
        {obj && <primitive object={obj} />}
      </ThreeCanvas>
      <AbsoluteFill style={{ justifyContent: 'flex-start', alignItems: 'center', paddingTop: 220 }}>
        <div style={{ transform: `scale(${f < 10 ? 0 : pop})`, fontFamily: 'sans-serif', fontWeight: 900, fontSize: 78, color: '#fff', WebkitTextStroke: '10px #111', paintOrder: 'stroke', textAlign: 'center' }}>{title}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
