'use client';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Preload } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { Suspense, useRef } from 'react';
import * as THREE from 'three';
import { DoubleDungeon } from './DoubleDungeon';

const HOME_TGT = new THREE.Vector3(0, 3.8, -46);
function CameraRig({ freeLook, controls }: { freeLook: boolean; controls: any }) {
  useFrame(() => {
    const c = controls.current;
    if (!c || freeLook) return;
    c.setAzimuthalAngle(THREE.MathUtils.lerp(c.getAzimuthalAngle(), 0, 0.06));
    c.setPolarAngle(THREE.MathUtils.lerp(c.getPolarAngle(), 1.46, 0.06));
    c.target.lerp(HOME_TGT, 0.06);
    c.update();
  });
  return null;
}

export default function Scene({ freeLook = false }: { freeLook?: boolean }) {
  const controls = useRef<any>(null);
  return (
    <Canvas
      dpr={[1, 1.8]}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
      camera={{ position: [0, 3.6, -9], fov: 59, near: 0.1, far: 220 }}
      onCreated={({ gl }) => { gl.localClippingEnabled = true; }}
    >
      <color attach="background" args={['#060b14']} />
      <fogExp2 attach="fog" args={['#0B1626', 0.011]} />

      <ambientLight intensity={0.5} color="#1a2f52" />
      <hemisphereLight args={['#16294a', '#05080f', 0.7]} />
      <directionalLight position={[0, 16, -30]} intensity={0.55} color="#9db8ff" />
      <pointLight position={[0, 11, -52]} intensity={200} distance={54} decay={2} color="#4FA8E8" />
      <pointLight position={[0, 1.6, -26]} intensity={45} distance={26} decay={2} color="#FFB347" />
      <pointLight position={[-15, 6, -40]} intensity={45} distance={28} decay={2} color="#3f8fe0" />
      <pointLight position={[15, 6, -40]} intensity={45} distance={28} decay={2} color="#3f8fe0" />

      <Suspense fallback={null}>
        <DoubleDungeon />
        <Environment preset="night" />
        <Preload all />
      </Suspense>

      <OrbitControls
        ref={controls}
        enableRotate={freeLook} rotateSpeed={0.42} dampingFactor={0.05} target={[0, 3.8, -46]} enablePan={false} enableZoom={false} enableDamping
        minDistance={30} maxDistance={40}
        minAzimuthAngle={-0.36} maxAzimuthAngle={0.36}
        minPolarAngle={0.95} maxPolarAngle={1.46}
      />
      <CameraRig freeLook={freeLook} controls={controls} />

      <EffectComposer>
        <Bloom luminanceThreshold={0.5} intensity={1.0} mipmapBlur />
        <Vignette offset={0.28} darkness={0.72} />
      </EffectComposer>
    </Canvas>
  );
}
