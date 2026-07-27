'use client';
import { useGLTF } from '@react-three/drei';
import { useMemo } from 'react';
import * as THREE from 'three';

type Vec3 = [number, number, number];

/**
 * Loads a GLB and normalizes it: scales so its largest dimension === `size`,
 * centers it on X/Z, and seats its base at y=0. Robust to any source scale.
 */
export function Model({
  url, size = 2, position = [0, 0, 0], rotation = [0, 0, 0],
}: { url: string; size?: number; position?: Vec3; rotation?: Vec3 }) {
  const { scene } = useGLTF(url, true);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const t = useMemo(() => {
    const box = new THREE.Box3().setFromObject(cloned);
    const s = new THREE.Vector3();
    box.getSize(s);
    const maxDim = Math.max(s.x, s.y, s.z) || 1;
    const scale = size / maxDim;
    const c = new THREE.Vector3();
    box.getCenter(c);
    return { scale, px: -c.x * scale, py: -box.min.y * scale, pz: -c.z * scale };
  }, [cloned, size]);

  return (
    <group position={position} rotation={rotation}>
      <primitive object={cloned} scale={t.scale} position={[t.px, t.py, t.pz]} />
    </group>
  );
}
