'use client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { Suspense, useRef } from 'react';
import * as THREE from 'three';
import { DoubleDungeon } from './DoubleDungeon';
import { cameraState } from '@/lib/cameraState';
import { HOME_CAMERA } from '@/lib/chambers';

const HOME_TGT = new THREE.Vector3(...HOME_CAMERA.lookAt);
const HOME_POS = new THREE.Vector3(...HOME_CAMERA.position);

function CameraRig({ freeLook, controls }: { freeLook: boolean; controls: any }) {
  const { camera } = useThree();
  const fromPos = useRef(new THREE.Vector3());
  const fromTgt = useRef(new THREE.Vector3());
  const viaPos = useRef(new THREE.Vector3());
  const viaTgt = useRef(new THREE.Vector3());
  const toPos = useRef(new THREE.Vector3());
  const toTgt = useRef(new THREE.Vector3());
  const flightStarted = useRef(false);

  useFrame((_, dt) => {
    const c = controls.current;
    if (!c) return;

    if (cameraState.animating && cameraState.target) {
      if (!flightStarted.current) {
        fromPos.current.copy(camera.position);
        fromTgt.current.copy(c.target);
        toPos.current.set(...cameraState.target.position);
        toTgt.current.set(...cameraState.target.lookAt);
        const midPos = fromPos.current.clone().lerp(toPos.current, 0.55);
        const midTgt = fromTgt.current.clone().lerp(toTgt.current, 0.55);
        viaPos.current.copy(cameraState.target.viaPosition ? new THREE.Vector3(...cameraState.target.viaPosition) : midPos.setY(midPos.y + 1.2));
        viaTgt.current.copy(cameraState.target.viaLookAt ? new THREE.Vector3(...cameraState.target.viaLookAt) : midTgt);
        flightStarted.current = true;
      }
      cameraState.progress += Math.min(dt, 0.033) / (cameraState.target.duration ?? 1.55);
      const t = smootherStep(Math.min(cameraState.progress, 1));
      quadratic(camera.position, fromPos.current, viaPos.current, toPos.current, t);
      quadratic(c.target, fromTgt.current, viaTgt.current, toTgt.current, t);
      c.update();
      if (cameraState.progress >= 1) {
        cameraState.animating = false;
        flightStarted.current = false;
        const cb = cameraState.onArrive;
        cameraState.onArrive = null;
        cb?.();
      }
      return;
    }

    flightStarted.current = false;
    if (!c || freeLook) return;
    c.setAzimuthalAngle(THREE.MathUtils.lerp(c.getAzimuthalAngle(), 0, 0.06));
    c.setPolarAngle(THREE.MathUtils.lerp(c.getPolarAngle(), 1.46, 0.06));
    c.target.lerp(HOME_TGT, 0.06);
    c.update();
  });
  return null;
}

function smootherStep(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function quadratic(out: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, t: number) {
  const inv = 1 - t;
  out.set(
    inv * inv * a.x + 2 * inv * t * b.x + t * t * c.x,
    inv * inv * a.y + 2 * inv * t * b.y + t * t * c.y,
    inv * inv * a.z + 2 * inv * t * b.z + t * t * c.z,
  );
}

export default function Scene({ freeLook = false }: { freeLook?: boolean }) {
  const controls = useRef<any>(null);
  return (
    <Canvas
      dpr={[1, 1.35]}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, powerPreference: 'high-performance' }}
      camera={{ position: [0, 3.6, -9], fov: 59, near: 0.1, far: 220 }}
      onCreated={({ gl }) => { gl.localClippingEnabled = true; }}
    >
      <color attach="background" args={['#060b14']} />
      <fogExp2 attach="fog" args={['#0B1626', 0.0075]} />

      <ambientLight intensity={0.72} color="#24436f" />
      <hemisphereLight args={['#223f72', '#05080f', 0.86]} />
      <directionalLight position={[0, 16, -30]} intensity={0.78} color="#b6c9ff" />
      <pointLight position={[0, 11, -52]} intensity={200} distance={54} decay={2} color="#4FA8E8" />
      <pointLight position={[0, 1.6, -26]} intensity={45} distance={26} decay={2} color="#FFB347" />
      <pointLight position={[-15, 6, -40]} intensity={45} distance={28} decay={2} color="#3f8fe0" />
      <pointLight position={[15, 6, -40]} intensity={45} distance={28} decay={2} color="#3f8fe0" />

      <Suspense fallback={null}>
        <DoubleDungeon />
        <Environment preset="night" />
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
