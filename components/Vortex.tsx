'use client';
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { navigatePanel } from '@/lib/panelState';
import { playPortalOpen } from '@/lib/sounds';

export function VortexPortal({ position = [0, 1.5, 0] as [number, number, number], scale = 2.5 }) {
  const { scene } = useGLTF('/models/energy-vortex.glb', true);
  const group = useRef<THREE.Group>(null!);
  const glowRef = useRef<THREE.Mesh>(null!);
  const time = useRef(0);

  const cloned = useMemo(() => {
    const c = scene.clone(true);
    c.traverse((o: any) => {
      if (o.isMesh) {
        o.material = o.material.clone();
        o.material.transparent = true;
        o.material.opacity = 0.9;
        o.material.emissive = new THREE.Color('#4FC3F7');
        o.material.emissiveIntensity = 0.8;
        o.material.toneMapped = false;
      }
    });
    const box = new THREE.Box3().setFromObject(c);
    const sz = new THREE.Vector3(); box.getSize(sz);
    const max = Math.max(sz.x, sz.y, sz.z) || 1;
    const s = scale / max;
    c.scale.setScalar(s);
    const ctr = new THREE.Vector3(); box.getCenter(ctr);
    c.position.set(-ctr.x * s, -box.min.y * s, -ctr.z * s);
    return c;
  }, [scene, scale]);

  useFrame((st) => {
    const t = st.clock.elapsedTime;
    time.current = t;
    if (group.current) {
      group.current.rotation.y = t * 0.15;
      group.current.position.y = position[1] + Math.sin(t * 1.2) * 0.08;
    }
    if (glowRef.current) {
      const m = glowRef.current.material as THREE.MeshBasicMaterial;
      m.opacity = 0.3 + Math.sin(t * 2.5) * 0.15;
    }
  });

  return (
    <group
      ref={group}
      position={position}
      onClick={(e) => { e.stopPropagation(); playPortalOpen(); navigatePanel('contact'); }}
      onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = 'default'; }}
    >
      <primitive object={cloned} />
      <mesh ref={glowRef} position={[0, -0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.2, 2.4, 48]} />
        <meshBasicMaterial color="#4FC3F7" transparent opacity={0.3} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      <pointLight position={[0, 1.5, 0]} intensity={30} distance={12} decay={2} color="#4FC3F7" />
    </group>
  );
}

export function VortexScene() {
  return (
    <group>
      <ambientLight intensity={0.2} color="#0a1628" />
      <pointLight position={[0, 6, 0]} intensity={20} distance={20} decay={2} color="#4FC3F7" />
      <VortexPortal position={[0, 1.8, 0]} scale={3} />
      <mesh position={[0, -0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 16]} />
        <meshBasicMaterial color="#060b14" />
      </mesh>
    </group>
  );
}
