'use client';
import React, { useRef, useMemo, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { Model } from './Model';
import { introState } from '@/lib/intro';
import { navigatePanel, toggleLight, LIGHT_MODE } from '@/lib/panelState';
import { playClick, playSwoosh, playGateOpen } from '@/lib/sounds';
import { toggleMusic, isPlaying } from '@/lib/music';
import { CHAMBERS, type ChamberKey } from '@/lib/chambers';

const Stone = (p: any) => <meshStandardMaterial color="#26323f" roughness={0.92} metalness={0.05} {...p} />;

const THRONE_H = 9.5 * 1.2 * 1.15 * 0.93 * 1.2; // +20% all
const CHAR = (frac: number) => 9.5 * frac * 1.2 * 1.2;
const HEAD_Y = 9.8;    // king head height (tune)
const HEAD_Z = -45.4;  // king head depth  (tune)
const TABLET: [number, number, number] = [-0.35, 0.52, 1.15]; // tablet offset on the Architect
const rand = (i: number, amp: number) => (((Math.sin(i * 127.1) * 43758.5) % 1) + 1) % 1 * amp;

const CENTER = new THREE.Vector3(0, 0, -26); // circular arena centre
const yawToC = (x: number, z: number) => Math.atan2(CENTER.x - x, CENTER.z - z);
// The architect anchors the resume side. The mage mirrors it as a left-side hero statue.
const PLACE: { m: string; x: number; y: number; z: number; size: number; faceCam?: boolean; chamber?: ChamberKey; lazy?: boolean }[] = [
  { m: 'fantasy-armored-mage', x: -10.5, y: 0, z: -38, size: CHAR(0.55), faceCam: true, lazy: true },
  { m: 'statue-angel1', x: 10.5, y: 0, z: -38, size: CHAR(0.55), faceCam: true, chamber: 'resume' },
];
// Statues between each pair of visible colonnade pillars
const PILLAR_GAPS: { m: string; x: number; z: number; size: number; chamber?: ChamberKey; labelOverride?: string; musicToggle?: boolean }[] = (() => {
  const R = 22, CZ = -26;
  const leftDeg = [54, 72, 90, 108, 126, 144];
  const rightDeg = [216, 234, 252, 270, 288, 306];
  const leftModels = ['statue-stone', 'statue-blue', 'winged-armored-knight', 'statue-horn', 'statue-angel2'] as const;
  const leftChambers: (ChamberKey | undefined)[] = [undefined, 'projects', 'music', 'contact', undefined];
  const leftLabels: (string | undefined)[] = [undefined, undefined, undefined, undefined, 'Music'];
  const leftMusic: boolean[] = [false, false, false, false, true];
  const rightModels = ['winged-armored-knight', 'statue-blue', 'statue-angel2', 'statue-stone', 'statue-blue'] as const;
  const rightChambers: (ChamberKey | undefined)[] = ['music', 'projects', undefined, undefined, 'projects'];
  const rightLabels: (string | undefined)[] = [undefined, undefined, undefined, undefined, undefined];
  const rightMusic: boolean[] = [false, false, false, false, false];
  const out: { m: string; x: number; z: number; size: number; chamber?: ChamberKey; labelOverride?: string; musicToggle?: boolean }[] = [];
  for (let i = 1; i < leftDeg.length - 1; i++) {
    const mid = (leftDeg[i] + leftDeg[i + 1]) / 2;
    const th = (mid * Math.PI) / 180;
    out.push({ m: leftModels[i], x: Math.sin(th) * R, z: CZ + Math.cos(th) * R, size: CHAR(0.42), chamber: leftChambers[i], labelOverride: leftLabels[i], musicToggle: leftMusic[i] });
  }
  for (let i = 0; i < rightDeg.length - 2; i++) {
    const mid = (rightDeg[i] + rightDeg[i + 1]) / 2;
    const th = (mid * Math.PI) / 180;
    out.push({ m: rightModels[i], x: Math.sin(th) * R, z: CZ + Math.cos(th) * R, size: CHAR(0.42), chamber: rightChambers[i], labelOverride: rightLabels[i], musicToggle: rightMusic[i] });
  }
  return out;
})();

const RING_R = 22;                      // same radius as the pillars
const PLAT_Y = 0.5;                     // raised platform height
const PILLARS: [number, number][] = (() => {
  const CZ = -26, R = 22, NP = 20; const out: [number, number][] = [];
  for (let i = 0; i < NP; i++) { const th = (i / NP) * Math.PI * 2, deg = (th * 180) / Math.PI; if (deg < 44 || deg > 316 || (deg > 150 && deg < 210)) continue; out.push([Math.sin(th) * R, CZ + Math.cos(th) * R]); }
  out.push([-10.5, -49], [10.5, -49]); return out;
})();

class EB extends React.Component<{ fallback: React.ReactNode; children: React.ReactNode }, { err: boolean }> {
  state = { err: false };
  static getDerivedStateFromError() { return { err: true }; }
  render() { return this.state.err ? this.props.fallback : this.props.children; }
}
function SafeModel(p: { url: string; size: number; position: [number, number, number]; rotation?: [number, number, number] }) {
  return (
    <EB fallback={<mesh position={p.position}><boxGeometry args={[1.6, 3.2, 1.6]} /><meshBasicMaterial color="#ff00ff" /></mesh>}>
      <React.Suspense fallback={null}>
        <Model {...p} />
      </React.Suspense>
    </EB>
  );
}

function LazySafeModel(p: { url: string; size: number; position: [number, number, number]; rotation?: [number, number, number] }) {
  return (
    <React.Suspense fallback={null}>
      <SafeModel {...p} />
    </React.Suspense>
  );
}

function SoulFlames({ centers }: { centers: [number, number, number][] }) {
  const PER = 120, TOP = 2.8;
  const N = centers.length * PER;
  const geo = useRef<THREE.BufferGeometry>(null!);
  const cores = useRef<THREE.Group>(null!);
  const wind = useRef(0);
  const { positions, colors, speed, drift } = useMemo(() => {
    const positions = new Float32Array(N * 3), colors = new Float32Array(N * 3), speed = new Float32Array(N), drift = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const c = centers[Math.floor(i / PER)], r = Math.random() * 0.3, a = Math.random() * Math.PI * 2;
      positions[i * 3] = c[0] + Math.cos(a) * r; positions[i * 3 + 1] = c[1] + Math.random() * TOP; positions[i * 3 + 2] = c[2] + Math.sin(a) * r;
      colors[i * 3] = 1; colors[i * 3 + 1] = 1; colors[i * 3 + 2] = 1;
      speed[i] = 1 + Math.random() * 1.3; drift[i] = (Math.random() - 0.5) * 0.6;
    }
    return { positions, colors, speed, drift };
  }, [centers]);
  useFrame((state, dt) => {
    const d = Math.min(dt, 0.05), t = state.clock.elapsedTime;
    wind.current += (state.pointer.x - wind.current) * 0.06;
    const lean = wind.current * 2.8;
    const pos = geo.current.attributes.position.array as Float32Array;
    const col = geo.current.attributes.color.array as Float32Array;
    for (let i = 0; i < N; i++) {
      const c = centers[Math.floor(i / PER)];
      let y = pos[i * 3 + 1] + speed[i] * d * 1.2, h = y - c[1];
      if (h > TOP) { const r = Math.random() * 0.26, a = Math.random() * Math.PI * 2; pos[i * 3] = c[0] + Math.cos(a) * r; pos[i * 3 + 2] = c[2] + Math.sin(a) * r; y = c[1]; h = 0; }
      else { const k = h / TOP; pos[i * 3] += ((c[0] + lean * k) - pos[i * 3]) * 0.045 + Math.sin(t * 3 + i) * drift[i] * d * (1 - k); pos[i * 3 + 2] += (c[2] - pos[i * 3 + 2]) * 0.03; }
      pos[i * 3 + 1] = y;
      const k = Math.min(h / TOP, 1);
      if (k < 0.45) { const u = k / 0.45; col[i * 3] = 1 - 0.75 * u; col[i * 3 + 1] = 1 - 0.15 * u; col[i * 3 + 2] = 1; }
      else { const u = (k - 0.45) / 0.55; col[i * 3] = 0.25 - 0.15 * u; col[i * 3 + 1] = 0.85 - 0.55 * u; col[i * 3 + 2] = 1 - 0.15 * u; }
    }
    geo.current.attributes.position.needsUpdate = true; geo.current.attributes.color.needsUpdate = true;
    cores.current.children.forEach((m, i) => { m.scale.setScalar(0.85 + Math.sin(t * 8 + i) * 0.13 + Math.sin(t * 15 + i * 2) * 0.06); m.position.x = centers[i][0] + wind.current * 0.9; });
  });
  return (
    <group>
      <points>
        <bufferGeometry ref={geo}>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.26} sizeAttenuation vertexColors transparent opacity={0.92} depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
      <group ref={cores}>
        {centers.map((c, i) => (
          <group key={i} position={[c[0], c[1] + 0.35, c[2]]}>
            <mesh><sphereGeometry args={[0.32, 16, 16]} /><meshBasicMaterial color="#dff6ff" toneMapped={false} transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
            <mesh><sphereGeometry args={[0.85, 16, 16]} /><meshBasicMaterial color="#4FC3F7" toneMapped={false} transparent opacity={0.22} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

function Backdrop() {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { c: { value: new THREE.Color('#2E6BD6') } },
    vertexShader: `varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader: `varying vec2 v; uniform vec3 c; void main(){ float d=distance(v, vec2(0.5,0.62)); float a=smoothstep(0.55,0.0,d); gl_FragColor=vec4(c, a*0.8);}`,
  }), []);
  return <mesh position={[0, 15, -57.6]} material={mat}><planeGeometry args={[56, 40]} /></mesh>;
}

function GreekFacade() {
  const cols = 8, span = 36, COLH = 17, eY = 20.2;
  const ped = useMemo(() => {
    const s = new THREE.Shape(); s.moveTo(-22, 0); s.lineTo(22, 0); s.lineTo(0, 6.5); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 2.6, bevelEnabled: false }); g.center(); return g;
  }, []);
  return (
    <group position={[0, 0, -55]}>
      {[0, 1, 2].map((s) => <mesh key={s} position={[0, 0.28 + s * 0.4, 1 - s * 0.5]}><boxGeometry args={[44 - s * 1.6, 0.4, 3 - s * 0.9]} /><Stone color="#2A3340" /></mesh>)}
      {Array.from({ length: cols }).map((_, i) => {
        const x = -span / 2 + i * (span / (cols - 1));
        return (
          <group key={i} position={[x, 0, 0]}>
            <mesh position={[0, 1.6, 0]}><cylinderGeometry args={[1.0, 1.15, 1.0, 24]} /><Stone color="#2b3441" /></mesh>
            <mesh position={[0, COLH / 2 + 1.9, 0]}><cylinderGeometry args={[0.78, 0.95, COLH, 28]} /><Stone color="#2A3340" /></mesh>
            {Array.from({ length: 6 }).map((_, f) => { const fa = -0.65 + f * 0.26; return <mesh key={f} position={[Math.sin(fa) * 0.84, COLH / 2 + 1.9, Math.cos(fa) * 0.84]}><boxGeometry args={[0.08, COLH - 0.8, 0.08]} /><meshStandardMaterial color="#1f2833" roughness={0.95} /></mesh>; })}
            <mesh position={[0, COLH + 2.4, 0]}><boxGeometry args={[2.2, 0.7, 2.2]} /><Stone color="#2b3441" /></mesh>
            <mesh position={[-0.8, COLH + 2.2, 1.0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.3, 0.1, 8, 16]} /><Stone color="#333f4e" /></mesh>
            <mesh position={[0.8, COLH + 2.2, 1.0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.3, 0.1, 8, 16]} /><Stone color="#333f4e" /></mesh>
            <mesh position={[0.5, COLH * 0.55, 0.82]} rotation={[0, 0, 0.5]}><boxGeometry args={[0.06, 3.6, 0.06]} /><meshStandardMaterial color="#141b24" roughness={1} /></mesh>
          </group>
        );
      })}
      <mesh position={[0, eY, 0]}><boxGeometry args={[44, 1.4, 2.6]} /><Stone color="#2c3644" /></mesh>
      {Array.from({ length: 21 }).map((_, i) => <mesh key={i} position={[-20 + i * 2, eY + 1.4, 1.2]}><boxGeometry args={[0.6, 1.2, 0.45]} /><Stone color="#26313e" /></mesh>)}
      {Array.from({ length: 44 }).map((_, i) => <mesh key={i} position={[-21.5 + i, eY + 0.9, 1.25]}><boxGeometry args={[0.35, 0.35, 0.4]} /><Stone color="#333f4e" /></mesh>)}
      <mesh position={[0, eY + 2.3, 0]}><boxGeometry args={[45, 0.8, 3.1]} /><Stone color="#2c3644" /></mesh>
      <mesh geometry={ped} position={[0, eY + 3.4, 0]}><Stone color="#2A3340" /></mesh>
      {[[-13, 8, 1.1, 0.35], [9, 11, 0.8, -0.3], [-4, 14, 1.0, 0.2], [15, 7, 0.9, 0.5], [2, 6, 0.7, -0.4]].map((c, i) => (
        <mesh key={i} position={[c[0], c[1], 0.55]} rotation={[0, 0, c[3]]}><boxGeometry args={[0.08, c[2] * 4, 0.08]} /><meshStandardMaterial color="#141b24" roughness={1} /></mesh>
      ))}
      <mesh position={[-4.8, 11, 0.4]} rotation={[0, 0, 0.5]}><boxGeometry args={[0.8, 15, 0.8]} /><Stone color="#313d4c" /></mesh>
      <mesh position={[4.8, 11, 0.4]} rotation={[0, 0, -0.5]}><boxGeometry args={[0.8, 15, 0.8]} /><Stone color="#313d4c" /></mesh>
      <Backdrop />
    </group>
  );
}

function Floor() {
  const tex = useMemo(() => {
    const S = 1024;
    const cv = document.createElement('canvas'); cv.width = cv.height = S;
    const g = cv.getContext('2d')!;
    g.fillStyle = '#0c141f'; g.fillRect(0, 0, S, S);
    const cx = S / 2, cy = S / 2;
    g.lineCap = 'round'; g.lineJoin = 'round';
    const branch = (x: number, y: number, ang: number, len: number, w: number) => {
      if (len < 14 || w < 0.6) return;
      const steps = 5 + Math.floor(Math.random() * 4);
      g.beginPath(); g.moveTo(x, y);
      let px = x, py = y, pa = ang;
      for (let i = 0; i < steps; i++) { pa += (Math.random() - 0.5) * 1.0; const seg = len / steps; px += Math.cos(pa) * seg; py += Math.sin(pa) * seg; g.lineTo(px, py); }
      g.strokeStyle = 'rgba(120,210,255,0.95)'; g.lineWidth = w; g.shadowColor = '#4fc3f7'; g.shadowBlur = 12; g.stroke();
      if (Math.random() < 0.7) branch(px, py, pa + 0.75, len * 0.6, w * 0.78);
      if (Math.random() < 0.55) branch(px, py, pa - 0.75, len * 0.6, w * 0.78);
    };
    const N = 44;
    for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2 + Math.random() * 0.1; branch(cx, cy, a, S * 0.46, 4.5); }
    g.shadowBlur = 16;
    [0.2, 0.33, 0.47].forEach((r) => { g.beginPath(); g.arc(cx, cy, S * r, 0, Math.PI * 2); g.strokeStyle = 'rgba(140,216,255,0.9)'; g.lineWidth = 3.5; g.stroke(); });
    const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; t.needsUpdate = true; return t;
  }, []);
  // floor seal: opacity AND emissive BOTH driven to 0 during the intro. Bloom reads the emissive
  // buffer (not alpha), so opacity alone leaves a glow haze bleeding at the bottom of frame.
  const crackle = useRef<THREE.MeshStandardMaterial>(null!);
  let lastDark = LIGHT_MODE.dark;
  useFrame(() => {
    const m = crackle.current; if (!m) return;
    const r = introState.reveal;
    const lit = LIGHT_MODE.dark;
    if (lit !== lastDark) { lastDark = lit; m.needsUpdate = true; }
    m.emissiveIntensity = (lit ? 1.4 : 0.2) * r;
    m.opacity = (lit ? 1 : 0.3) * r;
  });
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -30]} receiveShadow>
        <planeGeometry args={[40, 66]} /><meshStandardMaterial color="#222c38" roughness={0.78} metalness={0.14} envMapIntensity={0.6} />
      </mesh>
      <gridHelper args={[66, 54, '#1b2735', '#1b2735']} position={[0, 0.008, -30]} />
      {/* Cartenon crackle floor (static) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -26]}>
        <circleGeometry args={[15, 96]} />
        <meshStandardMaterial ref={crackle} map={tex} emissiveMap={tex} emissive="#9bdcff" emissiveIntensity={1.4} roughness={0.7} toneMapped={false} transparent />
      </mesh>
      {/* copper seal + engraving (glow kept) — click to toggle lighting */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -26]}
        onClick={(e) => { e.stopPropagation(); toggleLight(); playClick(); }}
        onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'default'; }}>
        <circleGeometry args={[1.9, 64]} />
        <meshStandardMaterial color="#B87333" metalness={0.7} roughness={0.35} emissive="#FFB347" emissiveIntensity={0.8} toneMapped={false} />
      </mesh>
      {[0.62, 1.12, 1.62].map((r, i) => (
        <mesh key={'sr' + i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.034, -26]}><ringGeometry args={[r - 0.035, r + 0.035, 72]} /><meshBasicMaterial color="#4a2b0c" toneMapped={false} /></mesh>
      ))}
      {Array.from({ length: 12 }).map((_, i) => { const a = (i / 12) * Math.PI * 2; return <mesh key={'ss' + i} position={[Math.sin(a) * 1.0, 0.035, -26 + Math.cos(a) * 1.0]} rotation={[-Math.PI / 2, 0, -a]}><planeGeometry args={[0.05, 1.75]} /><meshBasicMaterial color="#4a2b0c" toneMapped={false} /></mesh>; })}
      <group position={[0, 0, -26]}>
        <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[1.15, 1.4, 0.7, 48]} /><Stone color="#232d3a" /></mesh>
        <mesh position={[0, 0.9, 0]}><cylinderGeometry args={[0.95, 1.15, 0.5, 48]} /><Stone color="#28323f" /></mesh>
        <mesh position={[0, 1.2, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.8, 48]} /><meshStandardMaterial color="#2a3a52" emissive="#4FA8E8" emissiveIntensity={0.85} toneMapped={false} /></mesh>
      </group>
    </group>
  );
}

// ---- Phase 1: fluted Doric column (shared geometry) ----
const COL_H = 15, COL_RB = 0.95, FLUTES = 20, FLUTE_D = 0.06;
const SHAFT_GEO = (() => {
  const shape = new THREE.Shape(); const S = 220;
  for (let i = 0; i <= S; i++) {
    const a = (i / S) * Math.PI * 2;
    const r = 1 - FLUTE_D * 0.5 * (1 - Math.cos(FLUTES * a)); // 20 concave flutes, sharp arrises at r=1
    const x = Math.cos(a) * r, yy = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, yy); else shape.lineTo(x, yy);
  }
  const g = new THREE.ExtrudeGeometry(shape, { depth: COL_H, bevelEnabled: false, steps: 28 });
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const f = pos.getZ(i) / COL_H; // 0 base .. 1 top
    const ent = (1 - 0.18 * f) + 0.02 * Math.sin(Math.PI * Math.min(f / 0.66, 1)); // taper + slight entasis bulge
    pos.setX(i, pos.getX(i) * COL_RB * ent); pos.setY(i, pos.getY(i) * COL_RB * ent);
  }
  g.computeVertexNormals(); return g;
})();
const ECHINUS_GEO = new THREE.LatheGeometry(
  [new THREE.Vector2(0.78, 0), new THREE.Vector2(0.9, 0.12), new THREE.Vector2(1.03, 0.3), new THREE.Vector2(1.13, 0.52), new THREE.Vector2(1.17, 0.64)], 40);

function GreekCol({ x, z, y = 0 }: { x: number; z: number; y?: number; broken?: boolean }) {
  const capY = 0.8 + COL_H;
  return (
    <group position={[x, y, z]}>
      {/* base: plinth + torus roll */}
      <mesh position={[0, 0.25, 0]}><boxGeometry args={[2.4, 0.5, 2.4]} /><Stone color="#2b3441" /></mesh>
      <mesh position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.98, 0.16, 12, 32]} /><Stone color="#2A3340" /></mesh>
      {/* fluted shaft */}
      <mesh geometry={SHAFT_GEO} position={[0, 0.8, 0]} rotation={[-Math.PI / 2, 0, 0]}><meshStandardMaterial color="#2e3a48" roughness={0.62} metalness={0} /></mesh>
      {/* capital stack: necking -> annulet rings -> echinus -> abacus -> cap slab */}
      <mesh position={[0, capY + 0.1, 0]}><cylinderGeometry args={[0.78, 0.78, 0.2, 32]} /><Stone color="#2e3a48" /></mesh>
      {[0, 1, 2].map((r) => <mesh key={r} position={[0, capY + 0.3 + r * 0.11, 0]}><cylinderGeometry args={[0.82 + r * 0.02, 0.82 + r * 0.02, 0.08, 32]} /><Stone color="#33404f" /></mesh>)}
      <mesh geometry={ECHINUS_GEO} position={[0, capY + 0.58, 0]}><meshStandardMaterial color="#33404f" roughness={0.6} /></mesh>
      <mesh position={[0, capY + 1.3, 0]}><boxGeometry args={[2.5, 0.32, 2.5]} /><Stone color="#2b3441" /></mesh>
      <mesh position={[0, capY + 1.62, 0]}><boxGeometry args={[2.2, 0.28, 2.2]} /><Stone color="#33404f" /></mesh>
    </group>
  );
}

function Room() {
  const CZ = -26, wallR = 25, pillarR = 22, NP = 20;
  const platform = useMemo(() => {
    const sh = new THREE.Shape(); sh.absarc(0, 0, wallR, 0, Math.PI * 2, false);
    const hole = new THREE.Path(); hole.absarc(0, 0, 18.5, 0, Math.PI * 2, true);
    sh.holes.push(hole);
    return new THREE.ExtrudeGeometry(sh, { depth: PLAT_Y, bevelEnabled: false });
  }, []);
  return (
    <group>
      {/* circular outer wall */}
      <mesh position={[0, 8, CZ]}><cylinderGeometry args={[wallR, wallR, 16, 80, 1, true]} /><meshStandardMaterial color="#202c38" roughness={0.93} metalness={0.05} side={THREE.BackSide} /></mesh>
      <mesh position={[0, 0.8, CZ]}><cylinderGeometry args={[wallR, wallR, 1.6, 80, 1, true]} /><meshStandardMaterial color="#2c3947" roughness={0.9} side={THREE.BackSide} /></mesh>
      <mesh position={[0, 13.6, CZ]}><cylinderGeometry args={[wallR, wallR, 1.2, 80, 1, true]} /><meshStandardMaterial color="#2c3947" roughness={0.9} side={THREE.BackSide} /></mesh>
      {/* continuous raised platform ring around the whole arena */}
      <mesh geometry={platform} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, CZ]} receiveShadow>
        <meshStandardMaterial color="#2c3846" roughness={0.88} metalness={0.08} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, PLAT_Y + 0.01, CZ]}><ringGeometry args={[18.5, 19.3, 110]} /><meshStandardMaterial color="#38495c" roughness={0.8} /></mesh>
      {/* ring of Greek pillars — front entrance + throne recess left open */}
      {Array.from({ length: NP }).map((_, i) => {
        const th = (i / NP) * Math.PI * 2, deg = (th * 180) / Math.PI;
        if (deg < 44 || deg > 316 || (deg > 150 && deg < 210)) return null;
        return <GreekCol key={i} x={Math.sin(th) * pillarR} y={PLAT_Y} z={CZ + Math.cos(th) * pillarR} broken={i === 4} />;
      })}
      <Arches />
      {/* tall gate framing the throne (widened so it never covers the king) */}
      <GreekCol x={-10.5} z={-49} />
      <GreekCol x={10.5} z={-49} />
      <mesh position={[0, 17.3, -49]}><boxGeometry args={[25, 1.6, 2.6]} /><Stone color="#2c3644" /></mesh>
      {/* rubble */}
      {[[-15, -14, 0.6], [17, -22, 0.8], [-9, -9, 0.45], [13, -35, 0.7], [-17, -33, 0.5]].map((r, i) => (
        <mesh key={'rb' + i} position={[r[0], r[2] / 2, r[1]]} rotation={[0.2, i * 1.3, 0.3]}><boxGeometry args={[r[2] * 2, r[2], r[2] * 1.4]} /><Stone color="#242f3c" /></mesh>
      ))}
      {/* dais */}
      <group position={[0, 0, -47]}>
        {[0, 1, 2].map((s) => <mesh key={s} position={[0, 0.2 + s * 0.4, s * 0.8]}><boxGeometry args={[16 - s * 1.6, 0.4, 11 - s * 1.2]} /><Stone color="#2a3644" /></mesh>)}
      </group>
    </group>
  );
}

function Flame({ scene, pos, seed, scale = 1, litRef, fadeRef }: { scene: THREE.Object3D; pos: [number, number, number]; seed: number; scale?: number; litRef?: any; fadeRef?: any }) {
  const ref = useRef<THREE.Group>(null!);
  const mats = useRef<THREE.MeshStandardMaterial[]>([]);
  const obj = useMemo(() => {
    const c = scene.clone(true); mats.current = [];
    c.traverse((o: any) => {
      if (o.isMesh) { const m = new THREE.MeshStandardMaterial({ color: '#1b6dff', emissive: '#4fb8ff', emissiveIntensity: 3, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending }); o.material = m; mats.current.push(m); }
    });
    const box = new THREE.Box3().setFromObject(c); const sz = new THREE.Vector3(); box.getSize(sz);
    const sc = 1.9 * scale / (Math.max(sz.x, sz.y, sz.z) || 1); c.scale.setScalar(sc);
    const ctr = new THREE.Vector3(); box.getCenter(ctr); c.position.set(-ctr.x * sc, -box.min.y * sc, -ctr.z * sc);
    return c;
  }, [scene, scale]);
  useFrame((st) => {
    const t = st.clock.elapsedTime + seed * 1.7;
    const f = 1 + Math.sin(t * 11) * 0.14 + Math.sin(t * 23) * 0.07 + Math.sin(t * 41) * 0.03;
    const lit = litRef ? litRef.current : 1;                       // slow light-up (0→1)
    const vis = lit * (1 - (fadeRef ? fadeRef.current : 0));       // fade out with the intro
    const gf = 0.35 + 0.65 * lit;                                  // grows as it kindles
    const g = ref.current;
    if (g) {
      g.scale.set((1 + (f - 1) * 0.35) * gf, f * gf, (1 + (f - 1) * 0.35) * gf);
      g.rotation.z = Math.sin(t * 3.1) * 0.07;
      g.position.x = pos[0] + Math.sin(t * 4.3) * 0.05;
    }
    const ei = (2.6 + Math.sin(t * 13) * 0.9 + Math.sin(t * 27) * 0.4) * vis;
    for (let i = 0; i < mats.current.length; i++) { mats.current[i].emissiveIntensity = ei; mats.current[i].opacity = 0.9 * vis; }
  });
  return (
    <group ref={ref} position={pos}>
      <primitive object={obj} />
    </group>
  );
}

function Flames() {
  const { scene } = useGLTF('/models/flame.glb', true);
  const [lit, setLit] = useState(0);
  const startT = useRef(0);
  useFrame((st) => {
    if (introState.reveal < 0.99) return;                 // wait until the intro finishes / hero is revealed
    if (!startT.current) startT.current = st.clock.elapsedTime;
    const n = Math.min(PILLARS.length, Math.floor((st.clock.elapsedTime - startT.current) / 0.7) + 1);
    if (n !== lit) setLit(n);
  });
  return <>{PILLARS.map(([x, z], i) => {
    if (i >= lit) return null;
    const dx = -x, dz = -26 - z, d = Math.hypot(dx, dz) || 1, off = 1.4;
    const nearChair = z <= -48;                            // the two tall throne-gate pillars flanking the chair
    return <Flame key={i} scene={scene} pos={[x + (dx / d) * off, 9, z + (dz / d) * off]} seed={i} scale={nearChair ? 1.15 : 1.1} />;
  })}</>;
}

function CenterPattern() {
  const { scene } = useGLTF('/models/floor.glb', true);
  const obj = useMemo(() => {
    const c = scene.clone(true);
    c.traverse((o: any) => { if (o.isMesh) o.material = new THREE.MeshStandardMaterial({ color: '#8a5a2b', metalness: 0.6, roughness: 0.4, emissive: '#FFB347', emissiveIntensity: 0.7, toneMapped: false }); });
    const box = new THREE.Box3().setFromObject(c); const sz = new THREE.Vector3(); box.getSize(sz);
    const sc = 4.6 / (Math.max(sz.x, sz.z) || 1); c.scale.setScalar(sc);
    const ctr = new THREE.Vector3(); box.getCenter(ctr); c.position.set(-ctr.x * sc, -box.min.y * sc + 0.04, -ctr.z * sc);
    return c;
  }, [scene]);
  return <group position={[0, 0, -26]}><primitive object={obj} /></group>;
}

function Arches() {
  const CZ = -26, R = 22, NP = 20;
  const keep = (d: number) => d >= 44 && d <= 316 && !(d > 150 && d < 210);
  const mids: number[] = [];
  for (let i = 0; i < NP; i++) { const a = (i / NP) * 360, b = ((i + 1) / NP) * 360; if (keep(a) && keep(b)) mids.push((a + b) / 2); }
  const Rr = R * Math.sin(Math.PI / NP);
  const rm = R * Math.cos(Math.PI / NP);
  return (
    <>
      {mids.map((deg, i) => {
        const th = (deg * Math.PI) / 180;
        return (
          <mesh key={i} position={[Math.sin(th) * rm, PLAT_Y + 16, CZ + Math.cos(th) * rm]} rotation={[0, th, 0]}>
            <torusGeometry args={[Rr, 0.42, 8, 20, Math.PI]} />
            <meshStandardMaterial color="#2b3644" roughness={0.9} metalness={0.05} />
          </mesh>
        );
      })}
    </>
  );
}

const DBASE_Y = -1, DOOR_Z = -22, DOOR_H = 17, DOOR_BASE_Y = -3.5; // door sits lower/taller to fill the bottom of the frame; knights keep DBASE_Y so their legs stay visible
// eyelid panels: near the camera, over-sized, drawn on top (depthTest off) so they cover the whole frame
function DoorLeaf({ scene, side, openRef, fadeRef }: { scene: THREE.Object3D; side: number; openRef: any; fadeRef: any }) {
  const pivot = useRef<THREE.Group>(null!);
  const b = useMemo(() => {
    const c = scene.clone(true);
    const bb = new THREE.Box3().setFromObject(c); const sz = new THREE.Vector3(); bb.getSize(sz);
    const s = DOOR_H / (sz.y || 1); c.scale.setScalar(s);
    const bb2 = new THREE.Box3().setFromObject(c); const ct = new THREE.Vector3(); bb2.getCenter(ct);
    c.position.set(-ct.x, -bb2.min.y, -ct.z);
    const W = sz.x * s;
    const plane = new THREE.Plane(new THREE.Vector3(side, 0, 0), W / 2);
    const mats: any[] = [];
    c.traverse((o: any) => { if (o.isMesh) { o.material = o.material.clone(); o.material.clippingPlanes = [plane]; o.material.side = THREE.DoubleSide; o.material.transparent = true; mats.push(o.material); } });
    return { obj: c, W, plane, mats };
  }, [scene, side]);
  useFrame(() => {
    if (!pivot.current) return;
    pivot.current.rotation.y = -side * openRef.current * 1.9;
    pivot.current.updateWorldMatrix(true, false);
    b.plane.set(new THREE.Vector3(side, 0, 0), b.W / 2).applyMatrix4(pivot.current.matrixWorld);
    const op = 1 - fadeRef.current;
    for (const m of b.mats) m.opacity = op;
  });
  return (
    <group ref={pivot} position={[side * b.W / 2, DOOR_BASE_Y, DOOR_Z]}>
      <group position={[-side * b.W / 2, 0, 0]}><primitive object={b.obj} /></group>
    </group>
  );
}
function makeRadialShadow() {
  const S = 128, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const g = cv.getContext('2d')!;
  const grd = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  grd.addColorStop(0, 'rgba(0,0,0,0.85)'); grd.addColorStop(0.55, 'rgba(0,0,0,0.35)'); grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd; g.fillRect(0, 0, S, S);
  return new THREE.CanvasTexture(cv);
}
function IntroKnight({ url, x, fadeRef }: { url: string; x: number; fadeRef: any }) {
  const { scene } = useGLTF(url, true);
  const b = useMemo(() => {
    const c = scene.clone(true);
    const bb = new THREE.Box3().setFromObject(c); const sz = new THREE.Vector3(); bb.getSize(sz);
    const s = 6.5 / (sz.y || 1); c.scale.setScalar(s);
    const bb2 = new THREE.Box3().setFromObject(c); const ct = new THREE.Vector3(); bb2.getCenter(ct);
    c.position.set(-ct.x, -bb2.min.y, -ct.z);
    const mats: any[] = [];
    c.traverse((o: any) => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; mats.push(o.material); } });
    return { obj: c, mats };
  }, [scene]);
  const shadowTex = useMemo(() => makeRadialShadow(), []);
  useFrame(() => { const op = 1 - fadeRef.current; for (const m of b.mats) m.opacity = op; });
  return (
    <group position={[x, DBASE_Y, DOOR_Z + 0.8]}>
      <primitive object={b.obj} />
      {/* contact shadow so the knight reads as grounded, not floating in the void */}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.6, 4.6]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} opacity={0.75} toneMapped={false} />
      </mesh>
    </group>
  );
}
function Smoke() {
  const tex = useMemo(() => {
    const S = 128, cv = document.createElement('canvas'); cv.width = cv.height = S;
    const g = cv.getContext('2d')!;
    const grd = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    grd.addColorStop(0, 'rgba(255,255,255,0.9)'); grd.addColorStop(0.5, 'rgba(255,255,255,0.35)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd; g.fillRect(0, 0, S, S);
    return new THREE.CanvasTexture(cv);
  }, []);
  // two layers: a dark near-roll that hides the lit foreground floor at the bottom of frame,
  // and a lighter blue-grey mist deeper in that actually reads as smoke.
  const puffs = useMemo(() => Array.from({ length: 32 }).map((_, i) => {
    const rr = (n: number) => (((Math.sin(i * 12.9 + n * 78.2) * 43758.5) % 1) + 1) % 1;
    return {
      x: -22 + (i % 16) * 3.0 + (rr(1) - 0.5) * 3,
      y: 0.05 + rr(2) * 1.1,                          // hugs the ground so it never veils the standing soldiers
      z: -13 - rr(3) * 9,                             // -13..-22 : blankets the whole visible foreground floor
      s: 9 + rr(4) * 6,
      ph: rr(5) * 6.28,
      sp: 0.16 + rr(6) * 0.3,
      col: '#2b3a52',
      base: 0.32,
    };
  }), []);
  const refs = useRef<THREE.Mesh[]>([]);
  useFrame((st) => {
    const t = st.clock.elapsedTime;
    const veil = 0.55 + 0.2 * (1 - introState.reveal); // light drifting mist only — never a cover, so the floor + soldiers' legs stay visible
    for (let i = 0; i < refs.current.length; i++) {
      const m = refs.current[i]; const p = puffs[i]; if (!m) continue;
      m.position.x = p.x + Math.sin(t * p.sp + p.ph) * 1.2;
      m.position.y = p.y + Math.cos(t * p.sp * 0.7 + p.ph) * 0.25;
      (m.material as any).opacity = p.base * (0.6 + 0.3 * Math.sin(t * 0.6 + p.ph)) * veil;
    }
  });
  return (
    <group>
      {puffs.map((p, i) => (
        <mesh key={i} ref={(el) => { if (el) refs.current[i] = el as THREE.Mesh; }} position={[p.x, p.y, p.z]}>
          <planeGeometry args={[p.s, p.s]} />
          <meshBasicMaterial map={tex} transparent depthWrite={false} color={p.col} opacity={p.base} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}
function DoorIntro() {
  const door = useGLTF('/models/gothic-door.glb', true);
  const flame = useGLTF('/models/flame.glb', true);
  const openRef = useRef(0), fadeRef = useRef(0), start = useRef(0);
  const backdropRef = useRef(1);                 // dark stage behind the door
  const rLit = useRef(0), lLit = useRef(0);       // slow flame light-up (right, then left)
  const backdrop = useRef<THREE.Mesh>(null!);
  const [done, setDone] = useState(false);
  useFrame((st) => {
    if (!start.current) start.current = st.clock.elapsedTime;
    const t = st.clock.elapsedTime - start.current;
    const cl = (x: number) => Math.min(Math.max(x, 0), 1);
    rLit.current = cl((t - 0.7) / 0.55);
    lLit.current = cl((t - 1.15) / 0.55);
    openRef.current = cl((t - 2.2) / 2.15);
    fadeRef.current = cl((t - 4.35) / 0.95);
    backdropRef.current = 1 - cl((t - 4.05) / 1.15);
    introState.reveal = cl((t - 4.14) / 1.15);
    if (backdrop.current) (backdrop.current.material as any).opacity = backdropRef.current;
    if (t > 5.55 && !done) { introState.reveal = 1; setDone(true); }
  });
  if (done) return null;
  return (
    <group>
      {/* dark stage behind the door */}
      <mesh ref={backdrop} position={[0, 6, DOOR_Z - 0.6]}><planeGeometry args={[60, 40]} /><meshBasicMaterial color="#04060c" transparent opacity={1} toneMapped={false} /></mesh>
      <pointLight position={[0, 6, DOOR_Z + 5]} intensity={40} distance={22} decay={2} color="#7f9bff" />
      {/* front fill on each soldier so their full bodies + legs read against the dark floor */}
      <pointLight position={[-5, 2.2, DOOR_Z + 4]} intensity={26} distance={12} decay={2} color="#cfe0ff" />
      <pointLight position={[5, 2.2, DOOR_Z + 4]} intensity={26} distance={12} decay={2} color="#cfe0ff" />
      <DoorLeaf scene={door.scene} side={-1} openRef={openRef} fadeRef={fadeRef} />
      <DoorLeaf scene={door.scene} side={1} openRef={openRef} fadeRef={fadeRef} />
      <IntroKnight url="/models/knight.glb" x={-5} fadeRef={fadeRef} />
      <IntroKnight url="/models/knight2.glb" x={5} fadeRef={fadeRef} />
      {/* two flames flanking the soldiers — same model, 40% larger, kindled right then left */}
      <Flame scene={flame.scene} pos={[9.5, 2.4, DOOR_Z + 1.5]} seed={7} scale={1.4} litRef={rLit} fadeRef={fadeRef} />
      <Flame scene={flame.scene} pos={[-9.5, 2.4, DOOR_Z + 1.5]} seed={3} scale={1.4} litRef={lLit} fadeRef={fadeRef} />
    </group>
  );
}

useGLTF.preload('/models/gothic-door.glb', true);
useGLTF.preload('/models/knight2.glb', true);

function HologramText() {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 320;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.shadowColor = '#4FC3F7';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowBlur = 24;
    ctx.fillStyle = 'rgba(159, 228, 255, 0.85)';
    ctx.font = '400 42px "Chakra Petch", sans-serif';
    ctx.letterSpacing = '6px';
    ctx.fillText('PLACE YOUR HAND', c.width / 2, 100);
    ctx.shadowBlur = 16;
    ctx.fillStyle = 'rgba(79, 195, 247, 0.7)';
    ctx.font = '300 34px "Chakra Petch", sans-serif';
    ctx.fillText('FOR WHAT YOU SEEK', c.width / 2, 200);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true; return tex;
  }, []);
  const ref = useRef<THREE.Sprite>(null!);
  useFrame((state) => {
    if (!ref.current) return;
    const on = introState.reveal;
    ref.current.material.opacity = on * (0.6 + 0.25 * Math.sin(state.clock.elapsedTime * 1.2));
    ref.current.position.y = -0.3 + Math.sin(state.clock.elapsedTime * 0.7) * 0.06;
  });
  return (
    <sprite ref={ref} position={[0, -0.2, 0]} scale={[5.8, 1.8, 1]}>
      <spriteMaterial map={tex} transparent depthTest={false} opacity={0} blending={THREE.AdditiveBlending} toneMapped={false} />
    </sprite>
  );
}

// holographic light projected up from the central object — appears once the hero is revealed
function Hologram() {
  const rings = useRef<THREE.Group>(null!);
  const beam = useRef<THREE.Mesh>(null!);
  const grp = useRef<THREE.Group>(null!);
  useFrame((st) => {
    const t = st.clock.elapsedTime;
    const on = introState.reveal;
    if (grp.current) grp.current.visible = on > 0.05;
    if (rings.current) rings.current.rotation.y = t * 0.5;
    if (beam.current) (beam.current.material as any).opacity = (0.1 + 0.05 * Math.sin(t * 2.5)) * on;
  });
  return (
    <group ref={grp} position={[0, 1.4, -26]}>
      <mesh ref={beam} position={[0, 0.4, 0]}>
        <cylinderGeometry args={[1.15, 0.7, 0.7, 40, 1, true]} />
        <meshBasicMaterial color="#4FC3F7" transparent opacity={0.12} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      <group ref={rings}>
        {[0.12, 0.28, 0.44, 0.6].map((y, i) => (
          <mesh key={i} position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.55 + i * 0.16, 0.66 + i * 0.16, 48]} />
            <meshBasicMaterial color="#9fe4ff" transparent opacity={0.4 - i * 0.07} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>
      <HologramText />
      <pointLight position={[0, 0.5, 0]} intensity={5} distance={9} decay={2} color="#4FC3F7" />
    </group>
  );
}

export function DoubleDungeon() {
  return (
    <group>
      <Floor />
      <Room />
      <EB fallback={null}><Flames /></EB>
      <EB fallback={null}><DoorIntro /></EB>
      {/* persistent ground mist across the front of the arena (stays after the intro) */}
      <EB fallback={null}><Smoke /></EB>
      {/* holographic projection from the central object */}
      <EB fallback={null}><Hologram /></EB>
      <group onClick={(e) => { e.stopPropagation(); playGateOpen(); navigatePanel('resume'); }}
        onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'default'; }}>
        <SafeModel url="/models/throne.glb" size={THRONE_H} position={[0, 1.2, -47]} rotation={[0, 0, 0]} />
      </group>
      {/* two knights flanking the chair — left = GitHub, right = LinkedIn */}
      <group onClick={(e) => { e.stopPropagation(); playClick(); window.open('https://github.com/Alistair77', '_blank'); }}
        onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'default'; }}>
        <SafeModel url="/models/knight.glb" size={CHAR(0.5)} position={[-9, 0, -44]} rotation={[0, 0.12, 0]} />
        <SocialLabel label="GitHub" mark="GH" position={[-9, 7.1, -44]} />
      </group>
      <group onClick={(e) => { e.stopPropagation(); playClick(); window.open('https://linkedin.com/in/alistair77', '_blank'); }}
        onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'default'; }}>
        <SafeModel url="/models/knight2.glb" size={CHAR(0.5)} position={[9, 0, -44]} rotation={[0, -0.12, 0]} />
        <SocialLabel label="LinkedIn" mark="in" position={[9, 7.1, -44]} />
      </group>
      {/* king — glowing eyes with light within the head */}
      <mesh position={[-0.3, HEAD_Y, HEAD_Z]}><sphereGeometry args={[0.1, 12, 12]} /><meshBasicMaterial color="#cff4ff" toneMapped={false} /></mesh>
      <mesh position={[0.3, HEAD_Y, HEAD_Z]}><sphereGeometry args={[0.1, 12, 12]} /><meshBasicMaterial color="#cff4ff" toneMapped={false} /></mesh>
      <pointLight position={[0, HEAD_Y + 0.1, HEAD_Z - 0.15]} intensity={9} distance={5.5} decay={2} color="#8fd8ff" />
      <pointLight position={[0, HEAD_Y + 0.2, HEAD_Z + 0.5]} intensity={4} distance={4} decay={2} color="#8fd8ff" />
      {PLACE.map(({ m, x, z, size, faceCam, chamber, lazy }, i) => {
        const model = <SafeModel url={`/models/${m}.glb`} size={size} position={[x, 0.45, z]} rotation={[0, faceCam ? rand(i, 0.1) - 0.05 : yawToC(x, z), 0]} />;
        return (
        <group key={m} onClick={(e) => { if (!chamber) return; e.stopPropagation(); playSwoosh(); navigatePanel(chamber); }}
          onPointerOver={(e) => { if (!chamber) return; e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => { if (chamber) document.body.style.cursor = 'default'; }}>
          <mesh position={[x, 0.22, z]}><cylinderGeometry args={[1.9, 2.1, 0.45, 24]} /><meshStandardMaterial color="#2a3644" roughness={0.9} /></mesh>
          {lazy ? <LazySafeModel url={`/models/${m}.glb`} size={size} position={[x, 0.45, z]} rotation={[0, faceCam ? rand(i, 0.1) - 0.05 : yawToC(x, z), 0]} /> : model}
          <pointLight position={[x, 0.45 + size * 0.75, z + 1.2]} intensity={7} distance={10} decay={2} color="#8ad4ff" />
          <pointLight position={[x + TABLET[0], 0.45 + size * TABLET[1], z + TABLET[2]]} intensity={5} distance={3.2} decay={2} color="#9ff0ff" />
          {chamber && <StatueLabel label={CHAMBERS.find((c) => c.key === chamber)?.label ?? 'Resume'} position={[x, 0.45 + size * 1.6, z]} />}
        </group>
        );
      })}
      {PILLAR_GAPS.map(({ m, x, z, size, chamber, labelOverride, musicToggle }, i) => (
        <group key={`gap-${i}`}
          onClick={(e) => {
            if (musicToggle) { e.stopPropagation(); toggleMusic(); playClick(); return; }
            if (!chamber) return; e.stopPropagation(); playSwoosh(); navigatePanel(chamber);
          }}
          onPointerOver={(e) => { if (!chamber && !musicToggle) return; e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => { if (chamber || musicToggle) document.body.style.cursor = 'default'; }}>
          <mesh position={[x, PLAT_Y, z]}><cylinderGeometry args={[1.55, 1.72, 0.36, 24]} /><meshStandardMaterial color="#26323f" roughness={0.94} /></mesh>
          <SafeModel url={`/models/${m}.glb`} size={size} position={[x, PLAT_Y + 0.12, z]} rotation={[0, yawToC(x, z), 0]} />
          <pointLight position={[x, PLAT_Y + 4.2, z + 1.1]} intensity={4.8} distance={8} decay={2} color="#73caff" />
          {(chamber || musicToggle) && <StatueLabel label={labelOverride ?? (chamber ? CHAMBERS.find((c) => c.key === chamber)?.label ?? '' : 'Music')} position={[x, PLAT_Y + size * 1.4, z]} />}
        </group>
      ))}

    </group>
  );
}

function createLabelTexture(label: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 384; c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, c.width, c.height);
  const grd = ctx.createLinearGradient(0, 0, c.width, 0);
  grd.addColorStop(0, 'rgba(4,10,18,0)');
  grd.addColorStop(0.16, 'rgba(4,10,18,0.82)');
  grd.addColorStop(0.84, 'rgba(4,10,18,0.82)');
  grd.addColorStop(1, 'rgba(4,10,18,0)');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 26, c.width, 76);
  ctx.strokeStyle = 'rgba(138,212,255,0.62)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 30); ctx.lineTo(c.width - 64, 30);
  ctx.moveTo(64, 98); ctx.lineTo(c.width - 64, 98);
  ctx.stroke();
  ctx.fillStyle = '#bceeff';
  ctx.font = '600 34px "Chakra Petch", sans-serif';
  ctx.letterSpacing = '4px';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = '#38c6ff';
  ctx.shadowBlur = 14;
  ctx.fillText(label.toUpperCase(), c.width / 2, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function StatueLabel({ label, position }: { label: string; position: [number, number, number] }) {
  const tex = useMemo(() => createLabelTexture(label), [label]);
  const ref = useRef<THREE.Sprite>(null!);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.position.y = position[1] + Math.sin(t * 1.4) * 0.12;
    ref.current.material.opacity = 0.82 + Math.sin(t * 2.2) * 0.12;
  });
  return (
    <sprite ref={ref} position={position} scale={[4.2, 1.4, 1]}>
      <spriteMaterial map={tex} transparent depthTest={false} opacity={0.9} />
    </sprite>
  );
}

function createSocialTexture(label: string, mark: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 384; c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.fillStyle = 'rgba(4,10,18,0.82)';
  roundRect(ctx, 36, 24, 312, 80, 40);
  ctx.fill();
  ctx.strokeStyle = 'rgba(138,212,255,0.78)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(96, 64, 26, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(56,198,255,0.16)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(138,212,255,0.75)';
  ctx.stroke();
  ctx.fillStyle = '#e8fbff';
  ctx.font = '700 22px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = '#38c6ff';
  ctx.shadowBlur = 12;
  ctx.fillText(mark, 96, 64);
  ctx.shadowBlur = 10;
  ctx.font = '600 28px "Chakra Petch", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label.toUpperCase(), 138, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function SocialLabel({ label, mark, position }: { label: string; mark: string; position: [number, number, number] }) {
  const tex = useMemo(() => createSocialTexture(label, mark), [label, mark]);
  const ref = useRef<THREE.Sprite>(null!);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.position.y = position[1] + Math.sin(t * 1.2) * 0.09;
    ref.current.material.opacity = 0.84 + Math.sin(t * 2.1) * 0.1;
  });
  return (
    <sprite ref={ref} position={position} scale={[3.25, 1.08, 1]}>
      <spriteMaterial map={tex} transparent depthTest={false} opacity={0.92} />
    </sprite>
  );
}

['knight', 'knight2', 'throne', 'statue-blue', 'statue-horn', 'statue-angel1', 'statue-angel2', 'statue-stone'].forEach((n) => useGLTF.preload(`/models/${n}.glb`, true));
useGLTF.preload('/models/flame.glb', true);
