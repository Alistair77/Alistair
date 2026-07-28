'use client';
import React, { Suspense, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { CHAMBERS, type ChamberKey, getChamber } from '@/lib/chambers';
import { panelState, subscribePanel, closePanel, navigatePanel } from '@/lib/panelState';
import { CURATED_PROJECTS } from '@/lib/github';

const Lightning = dynamic(() => import('./Lightning'), { ssr: false });
const MagicRings = dynamic(() => import('./MagicRings'), { ssr: false });
const SideRays = dynamic(() => import('./SideRays'), { ssr: false });
const LightPillar = dynamic(() => import('./LightPillar'), { ssr: false });
const TiltedCard = dynamic(() => import('./TiltedCard'), { ssr: false });
const Lanyard = dynamic(() => import('./Lanyard'), { ssr: false });

const CORE_NAV: ChamberKey[] = ['projects', 'music', 'resume', 'contact'];

const PROFILE_STATS = [
  ['Focus', 'AI interfaces'],
  ['Degree', 'MSc Advanced CS'],
  ['Stack', 'Next.js, Three.js, Python'],
];

const JOURNEY_ITEMS = [
  ['Personal Journey', 'Study, travel, practice, and the story behind the work.'],
  ['Music', 'Ambient systems, procedural pads, and the sound language of the temple.'],
  ['Component Shelf', 'CircularGallery, Lightning, DecryptedText, and MagicRings fit naturally here.'],
];

const PROJECT_IMAGES = ['/screenshots/hero.png', '/screenshots/profile.png', '/avatar.jpg'];

function ChamberSoulFlame({ center = [0, 1.7, 0.4] as [number, number, number] }) {
  const PER = 60;
  const TOP = 1.4;
  const geo = React.useRef<THREE.BufferGeometry>(null!);
  const cores = React.useRef<THREE.Group>(null!);
  const wind = React.useRef(0);
  const { positions, colors, speed, drift } = React.useMemo(() => {
    const positions = new Float32Array(PER * 3);
    const colors = new Float32Array(PER * 3);
    const speed = new Float32Array(PER);
    const drift = new Float32Array(PER);
    for (let i = 0; i < PER; i++) {
      const r = Math.random() * 0.12;
      const a = Math.random() * Math.PI * 2;
      positions[i * 3] = center[0] + Math.cos(a) * r;
      positions[i * 3 + 1] = center[1] + Math.random() * TOP;
      positions[i * 3 + 2] = center[2] + Math.sin(a) * r;
      colors[i * 3] = 1;
      colors[i * 3 + 1] = 1;
      colors[i * 3 + 2] = 1;
      speed[i] = 0.6 + Math.random() * 0.8;
      drift[i] = (Math.random() - 0.5) * 0.3;
    }
    return { positions, colors, speed, drift };
  }, [center]);

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.05);
    const t = state.clock.elapsedTime;
    wind.current += (state.pointer.x - wind.current) * 0.06;
    const lean = wind.current * 2.8;
    const pos = geo.current.attributes.position.array as Float32Array;
    const col = geo.current.attributes.color.array as Float32Array;
    for (let i = 0; i < PER; i++) {
      let y = pos[i * 3 + 1] + speed[i] * d;
      let h = y - center[1];
      if (h > TOP) {
        const r = Math.random() * 0.12;
        const a = Math.random() * Math.PI * 2;
        pos[i * 3] = center[0] + Math.cos(a) * r;
        pos[i * 3 + 2] = center[2] + Math.sin(a) * r;
        y = center[1];
        h = 0;
      } else {
        const k = h / TOP;
        pos[i * 3] += ((center[0] + lean * k * 0.5) - pos[i * 3]) * 0.04 + Math.sin(t * 4 + i) * drift[i] * d * (1 - k);
        pos[i * 3 + 2] += (center[2] - pos[i * 3 + 2]) * 0.025;
      }
      pos[i * 3 + 1] = y;
      const k = Math.min(h / TOP, 1);
      if (k < 0.45) {
        const u = k / 0.45;
        col[i * 3] = 1 - 0.75 * u;
        col[i * 3 + 1] = 1 - 0.15 * u;
        col[i * 3 + 2] = 1;
      } else {
        const u = (k - 0.45) / 0.55;
        col[i * 3] = 0.25 - 0.15 * u;
        col[i * 3 + 1] = 0.85 - 0.55 * u;
        col[i * 3 + 2] = 1 - 0.15 * u;
      }
    }
    geo.current.attributes.position.needsUpdate = true;
    geo.current.attributes.color.needsUpdate = true;
    cores.current.children.forEach((m, i) => {
      m.scale.setScalar(0.92 + Math.sin(t * 8 + i) * 0.08 + Math.sin(t * 15 + i * 2) * 0.04);
      m.position.x = center[0] + wind.current * 0.4;
    });
  });

  return (
    <group>
      <points>
        <bufferGeometry ref={geo}>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.14} sizeAttenuation vertexColors transparent opacity={0.9} depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
      <group ref={cores}>
        <group position={[center[0], center[1] + 0.24, center[2]]}>
          <mesh><sphereGeometry args={[0.18, 16, 16]} /><meshBasicMaterial color="#dff6ff" toneMapped={false} transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
          <mesh><sphereGeometry args={[0.45, 16, 16]} /><meshBasicMaterial color="#4FC3F7" toneMapped={false} transparent opacity={0.2} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
        </group>
      </group>
    </group>
  );
}

function TorchModel({ side }: { side: -1 | 1 }) {
  const { scene } = useGLTF('/models/chamber-torch.glb', true);
  const flame = useGLTF('/models/flame.glb', true);
  const group = React.useRef<THREE.Group>(null);
  const model = React.useMemo(() => {
    const cloned = scene.clone(true);
    const box = new THREE.Box3().setFromObject(cloned);
    const size = new THREE.Vector3();
    box.getSize(size);
    const scale = 8.2 / (Math.max(size.x, size.y, size.z) || 1);
    const center = new THREE.Vector3();
    box.getCenter(center);
    cloned.scale.setScalar(scale);
    cloned.position.set(-center.x * scale, -box.min.y * scale - 6.8, -center.z * scale);
    cloned.traverse((obj: any) => {
      if (obj.isMesh && obj.material) {
        obj.material = obj.material.clone();
        obj.material.color = new THREE.Color('#1b2530');
        obj.material.emissive = new THREE.Color('#12638f');
        obj.material.emissiveIntensity = 0.08;
      }
    });
    return cloned;
  }, [scene]);
  const flameModel = React.useMemo(() => {
    const cloned = flame.scene.clone(true);
    const box = new THREE.Box3().setFromObject(cloned);
    const size = new THREE.Vector3();
    box.getSize(size);
    const scale = 1.2 / (Math.max(size.x, size.y, size.z) || 1);
    const center = new THREE.Vector3();
    box.getCenter(center);
    cloned.scale.setScalar(scale);
    cloned.position.set(-center.x * scale, 1.7 - box.min.y * scale, -center.z * scale);
    cloned.traverse((obj: any) => {
      if (obj.isMesh) {
        obj.material = new THREE.MeshStandardMaterial({
          color: '#1b6dff',
          emissive: '#4fb8ff',
          emissiveIntensity: 2.8,
          transparent: true,
          opacity: 0.9,
          toneMapped: false,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
      }
    });
    return cloned;
  }, [flame.scene]);

  useFrame((state) => {
    if (!group.current) return;
    group.current.rotation.y = side * 0.18 + Math.sin(state.clock.elapsedTime * 0.7) * 0.025;
  });

  return (
    <group ref={group} position={[side * 0.9, -0.85, 0]} rotation={[0, side * -0.18, 0]}>
      <primitive object={model} />
      <primitive object={flameModel} />
      <ChamberSoulFlame />
      <pointLight position={[0, 1.7, 0.35]} intensity={22} distance={5} decay={2} color="#38c6ff" />
    </group>
  );
}

function ChamberTorches({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <div className="chamber-torch-layer" aria-hidden="true">
      <div className="torch-canvas left">
        <Canvas dpr={[1, 1.3]} camera={{ position: [0, 1.25, 7], fov: 28 }} gl={{ alpha: true, antialias: true }} onCreated={({ gl }) => { gl.localClippingEnabled = true; }}>
          <ambientLight intensity={0.55} color="#9dcfff" />
          <Suspense fallback={null}><TorchModel side={-1} /><Environment preset="night" /></Suspense>
        </Canvas>
      </div>
      <div className="torch-canvas right">
        <Canvas dpr={[1, 1.3]} camera={{ position: [0, 1.25, 7], fov: 28 }} gl={{ alpha: true, antialias: true }} onCreated={({ gl }) => { gl.localClippingEnabled = true; }}>
          <ambientLight intensity={0.55} color="#9dcfff" />
          <Suspense fallback={null}><TorchModel side={1} /><Environment preset="night" /></Suspense>
        </Canvas>
      </div>
    </div>
  );
}

function PreviewModel({ active }: { active: ChamberKey }) {
  const chamber = getChamber(active);
  const { scene } = useGLTF(chamber.model, true);
  const group = React.useRef<THREE.Group>(null);
  const model = React.useMemo(() => {
    const cloned = scene.clone(true);
    const box = new THREE.Box3().setFromObject(cloned);
    const size = new THREE.Vector3();
    box.getSize(size);
    const scale = chamber.previewScale / (Math.max(size.x, size.y, size.z) || 1);
    const center = new THREE.Vector3();
    box.getCenter(center);
    cloned.scale.setScalar(scale);
    cloned.position.set(-center.x * scale, -box.min.y * scale - 3.8, -center.z * scale);
    cloned.traverse((obj: any) => {
      if (!obj.isMesh || !obj.material) return;
      obj.material = obj.material.clone();
      obj.material.emissive = new THREE.Color('#1b84c7');
      obj.material.emissiveIntensity = 0.1;
      obj.material.roughness = Math.max(obj.material.roughness ?? 0.7, 0.72);
    });
    return cloned;
  }, [scene, chamber.previewScale]);

  useFrame((state) => {
    if (!group.current) return;
    group.current.rotation.y = chamber.previewRotation + Math.sin(state.clock.elapsedTime * 0.45) * 0.08;
    group.current.position.y = Math.sin(state.clock.elapsedTime * 0.7) * 0.045;
  });

  return (
    <group ref={group}>
      <primitive object={model} />
      <pointLight position={[0, 2.8, 1.9]} intensity={18} distance={8} decay={2} color="#38c6ff" />
    </group>
  );
}

function ChamberModelPreview({ active, visible }: { active: ChamberKey; visible: boolean }) {
  if (!visible) return null;
  return (
    <div className="chamber-model-preview" aria-hidden="true">
      <Canvas dpr={[1, 1.25]} camera={{ position: [0, 1.6, 8.35], fov: 38 }} gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}>
        <ambientLight intensity={0.62} color="#9dcfff" />
        <directionalLight position={[3, 6, 4]} intensity={1.7} color="#d6ecff" />
        <directionalLight position={[-5, 3, -1]} intensity={1.1} color="#2e91ff" />
        <Suspense fallback={null}>
          <PreviewModel active={active} />
          <Environment preset="night" />
        </Suspense>
      </Canvas>
    </div>
  );
}

function ChamberEffectLayer({ active, visible }: { active: ChamberKey; visible: boolean }) {
  if (!visible) return null;
  return (
    <div className={`chamber-effect-layer chamber-effect-${active}`} aria-hidden="true">
      {active === 'projects' && (
        <SideRays
          speed={2.1}
          rayColor1="#EAB308"
          rayColor2="#96c8ff"
          intensity={1.35}
          spread={1.75}
          origin="top-right"
          tilt={-6}
          saturation={1.18}
          blend={0.78}
          falloff={1.75}
          opacity={0.5}
        />
      )}
      {active === 'music' && (
        <LightPillar
          topColor="#38C6FF"
          bottomColor="#A24CFF"
          intensity={0.68}
          rotationSpeed={0.22}
          glowAmount={0.004}
          pillarWidth={2.4}
          pillarHeight={0.36}
          noiseIntensity={0.24}
          pillarRotation={8}
          quality="medium"
          mixBlendMode="screen"
        />
      )}
      {active === 'resume' && (
        <Lightning hue={212} xOffset={0.18} speed={0.42} intensity={0.42} size={1.25} />
      )}
      {active === 'contact' && (
        <MagicRings
          color="#38C6FF"
          colorTwo="#A24CFF"
          ringCount={6}
          speed={0.5}
          attenuation={8}
          lineThickness={1.45}
          baseRadius={0.22}
          radiusStep={0.12}
          scaleRate={0.06}
          opacity={0.42}
          blur={0.2}
          noiseAmount={0.035}
          rotation={34}
          ringGap={1.7}
          fadeIn={1}
          fadeOut={0.9}
          followMouse={false}
          parallax={0.04}
        />
      )}
    </div>
  );
}

function ChamberHeader({ active }: { active: ChamberKey }) {
  const chamber = getChamber(active);
  return (
    <div className="chamber-heading">
      <div className="chamber-mark"><b>{chamber.eyebrow}</b></div>
      <h1>{chamber.title}</h1>
      <p>{chamber.subtitle}</p>
    </div>
  );
}

function ProjectChamber() {
  return (
    <div className="chamber-projects">
      {CURATED_PROJECTS.slice(0, 3).map((project, index) => (
        <a className="chamber-card project-card" href={project.html_url} target="_blank" rel="noreferrer" key={project.name} style={{ '--i': index } as React.CSSProperties}>
          <div className="project-visual">
            <TiltedCard
              imageSrc={PROJECT_IMAGES[index] ?? PROJECT_IMAGES[0]}
              altText={`${project.name} preview`}
              captionText={project.name}
              containerHeight="138px"
              containerWidth="100%"
              imageHeight="138px"
              imageWidth="100%"
              rotateAmplitude={8}
              scaleOnHover={1.05}
              showTooltip={false}
              displayOverlayContent
              overlayContent={<span>{project.rank}</span>}
            />
          </div>
          <h2>{project.name}</h2>
          <p>{project.description}</p>
          <div className="project-tags">
            {project.topics.slice(0, 3).map((topic) => <span key={topic}>{topic}</span>)}
          </div>
          <b>View project</b>
        </a>
      ))}
    </div>
  );
}

function JourneyChamber() {
  return (
    <div className="chamber-list compact">
      {JOURNEY_ITEMS.map(([title, body], index) => (
        <div className="chamber-card list-card" key={title} style={{ '--i': index } as React.CSSProperties}>
          <span>{title}</span>
          <p>{body}</p>
        </div>
      ))}
    </div>
  );
}

function ResumeChamber() {
  return (
    <div className="resume-grid">
      <div className="chamber-card resume-primary" style={{ '--i': 0 } as React.CSSProperties}>
        <span className="card-kicker">Candidate profile</span>
        <h2>Alistair Rodrigues</h2>
        <p>AI engineer and interface designer focused on retrieval systems, 3D web experiences, and product-quality frontend work.</p>
        <div className="resume-actions">
          <a href="mailto:alistairar7@gmail.com">Email</a>
          <a href="https://linkedin.com/in/alistair77" target="_blank" rel="noreferrer">LinkedIn</a>
        </div>
      </div>
      <div className="resume-stack">
        {PROFILE_STATS.map(([label, value], index) => (
          <div className="chamber-card stat-card" key={label} style={{ '--i': index + 1 } as React.CSSProperties}>
            <span>{label}</span>
            <b>{value}</b>
          </div>
        ))}
      </div>
    </div>
  );
}

function ContactChamber() {
  const [copied, setCopied] = useState(false);
  const copyEmail = () => {
    navigator.clipboard.writeText('alistairar7@gmail.com');
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };
  return (
    <div className="contact-chamber-layout">
      <div className="contact-lanyard" style={{ '--i': 0 } as React.CSSProperties}>
        <Lanyard
          position={[0, 0, 24]}
          gravity={[0, -34, 0]}
          fov={18}
          frontImage="/lanyard/alistair-id.svg"
          backImage="/lanyard/alistair-id-back.svg"
          imageFit="cover"
          lanyardWidth={0.82}
        />
        <div className="hunter-id-card" aria-hidden="true">
          <span className="hunter-pin" />
          <div className="hunter-avatar">AR</div>
          <b>Alistair Rodrigues</b>
          <small>Rank S - Online</small>
          <p>alistairar7@gmail.com</p>
          <p>GitHub: Alistair77</p>
          <p>LinkedIn: alistair77</p>
        </div>
      </div>
      <div className="contact-grid">
        <button className="chamber-card contact-card" onClick={copyEmail} style={{ '--i': 1 } as React.CSSProperties}>
          <span>Email</span>
          <b>{copied ? 'Copied' : 'alistairar7@gmail.com'}</b>
        </button>
        <a className="chamber-card contact-card" href="https://github.com/Alistair77" target="_blank" rel="noreferrer" style={{ '--i': 2 } as React.CSSProperties}>
          <span>GitHub</span>
          <b>Alistair77</b>
        </a>
        <a className="chamber-card contact-card" href="https://linkedin.com/in/alistair77" target="_blank" rel="noreferrer" style={{ '--i': 3 } as React.CSSProperties}>
          <span>LinkedIn</span>
          <b>alistair77</b>
        </a>
      </div>
    </div>
  );
}

function ChamberBody({ active }: { active: ChamberKey }) {
  if (active === 'projects') return <ProjectChamber />;
  if (active === 'music') return <JourneyChamber />;
  if (active === 'resume') return <ResumeChamber />;
  return <ContactChamber />;
}

export default function PanelOverlay() {
  const [active, setActive] = useState(panelState.active);
  const [travelling, setTravelling] = useState(panelState.travelling);

  useEffect(() => subscribePanel(() => {
    setActive(panelState.active);
    setTravelling(panelState.travelling);
  }), []);

  const visible = Boolean(active);
  const current = (active ?? 'projects') as ChamberKey;

  return (
    <div className={`chamber-overlay ${visible ? 'open' : ''} ${travelling ? 'travelling' : ''}`} aria-hidden={!visible}>
      <div className="chamber-vignette" />
      <ChamberEffectLayer active={current} visible={visible} />
      <ChamberModelPreview active={current} visible={visible} />
      <ChamberTorches visible={visible} />
      <div className="chamber-pillar left" aria-hidden="true"><span /></div>
      <div className="chamber-pillar right" aria-hidden="true"><span /></div>
      <div className="chamber-topbar">
        <button className="hub-back" onClick={closePanel} type="button">
          <span aria-hidden="true">&#8592;</span>
          <b>Back to hub</b>
        </button>
        <nav className="chamber-nav" aria-label="Temple sections">
          {CORE_NAV.map((key) => (
            <button
              key={key}
              className={current === key ? 'active' : ''}
              onClick={() => current !== key && navigatePanel(key)}
              type="button"
            >
              {getChamber(key).label}
            </button>
          ))}
        </nav>
      </div>
      <section className="chamber-stage" key={current}>
        <ChamberHeader active={current} />
        <ChamberBody active={current} />
      </section>
    </div>
  );
}

useGLTF.preload('/models/chamber-torch.glb', true);
useGLTF.preload('/models/flame.glb', true);
useGLTF.preload('/models/statue-blue.glb', true);
useGLTF.preload('/models/statue-angel1.glb', true);
useGLTF.preload('/models/statue-horn.glb', true);
