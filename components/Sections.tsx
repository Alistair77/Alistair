'use client';
import { useEffect, useRef, useState } from 'react';
import CircularGallery from './CircularGallery';
import Cubes from './Cubes';
import MagicRings from './MagicRings';
import ElectricBorder from './ElectricBorder';
import DecryptedText from './DecryptedText';
import EvilEye from './EvilEye';
import Lightning from './Lightning';
import PixelCard from './PixelCard';
import Lanyard from './Lanyard';
import LogoLoop from './LogoLoop';
import { SiPython, SiFastapi, SiNextdotjs, SiReact, SiTypescript, SiTailwindcss, SiThreedotjs, SiKotlin, SiDjango, SiPostgresql, SiPytorch, SiTensorflow, SiDocker, SiFigma } from 'react-icons/si';

const PERSONAL_PHOTOS = [
  'personal/20240319_123124.jpg', 'personal/20240319_143452.jpg',
  'personal/20240325_000654.jpg', 'personal/20240329_160422(0).jpg',
  'personal/20240408_230245.jpg', 'personal/20240417_150848.jpg',
  'personal/20240424_172305.jpg', 'personal/20240513_201649.jpg',
  'personal/20240613_162058.jpg', 'personal/20240717_122825.jpg',
  'personal/20240725_173112.jpg', 'personal/20241029_142549.jpg',
  'personal/20250323_150013.jpg', 'personal/IMG_20240208_181605_000.webp',
  'personal/IMG_20240310_020333_606.jpg',
];
const GALLERY_ITEMS = PERSONAL_PHOTOS.map((p) => ({
  image: `/${p}`,
  text: p.split('_').slice(0, 2).join(' ').replace(/^\d+/, '').trim() || 'Journey',
}));

const ATTRS = [
  ['AI / ML', '92%', 'S'], ['Frontend', '90%', 'A'], ['Backend', '88%', 'A'], ['3D / Motion', '85%', 'A'], ['Mobile', '82%', 'B'],
];
const GATES = [
  { r: 'S', t: 'RAGStar', meta: 'Python / FastAPI / Pinecone / Cohere / Ollama', out: 'Hybrid search RAG with dense and BM25 fusion via RRF, Cohere rerank.', href: 'https://github.com/Alistair77/ragstar' },
  { r: 'A', t: 'HawkAI Login', meta: 'React 19 / Three.js / GLSL / Vite', out: '3D security-camera login experience with shader-ribbon effects.', href: 'https://github.com/Alistair77' },
  { r: 'A', t: 'Quantasphere', meta: 'HTML / CSS / JS', out: 'Interactive hero with cursor-driven video scrubbing.', href: 'https://github.com/Alistair77' },
  { r: 'B', t: 'Study Snippets', meta: 'Kotlin / Compose / FastAPI / Supabase', out: 'Full-stack monorepo with Android and Python backend work.', href: 'https://github.com/Alistair77/study_snipp' },
  { r: 'B', t: 'Health Weight', meta: 'Kotlin / Jetpack Compose / Material', out: 'Android health and weight tracking app.', href: 'https://github.com/Alistair77/health-weight-app-compose' },
  { r: 'C', t: 'AAPL Prediction', meta: 'Python / Jupyter / ML', out: 'Apple stock short-horizon prediction models.', href: 'https://github.com/Alistair77/AAPL_stock_prediction-2024' },
];

export default function Sections() {
  const root = useRef<HTMLDivElement>(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('in')), { threshold: 0.2 });
    root.current?.querySelectorAll('.reveal').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div ref={root}>
      {/* SECTION 2 — Hunter Profile */}
      <section id="profile" className="page">
        <PixelCard variant="blue" className="pixel-card--wrap" noFocus>
        <div className="panel blue wide reveal" style={{ width: 'min(1400px, 80vw)' }}>
          <span className="pbar top" /><span className="pbar bot" /><span className="prail l" /><span className="prail r" />
          <div className="pinner">
            <div className="ptitle"><span className="pex">!</span><span className="ptt">Hunter Status</span></div>
            <div className="two">
              <div>
                <p className="pname">ALISTAIR RODRIGUES</p>
                <div className="pcls">Shadow Architect - <span className="rk">Rank S</span></div>
                <p className="ptxt">An AI engineer and interface designer on a single quest: me versus me, leveling up every day. Retrieval systems and on-device intelligence underneath; pixel-precise, motion-driven surfaces on top. Every gate cleared is proof of the climb.</p>
              </div>
              <div>
                {ATTRS.map(([l, w, r]) => (
                  <div className="attr" key={l as string} style={{ ['--w' as any]: w }}>
                    <span className="lbl">{l}</span>
                    <span className="track"><i className="fill" /></span>
                    <span className="rk">{r}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        </PixelCard>
      </section>

      {/* SECTION 3 — Tech Arsenal */}
      <section id="arsenal" className="page" style={{ minHeight: 0, padding: '40px 0' }}>
        <h2 className="sec-eyebrow"><DecryptedText text="◈ Tech Arsenal" animateOn="view" revealDirection="center" speed={30} maxIterations={8} sequential /></h2>
        <div className="arsenal-track">
          <LogoLoop
            logos={[
              { node: <SiPython color="#3776AB" />, title: "Python", href: "https://python.org" },
              { node: <SiFastapi color="#009688" />, title: "FastAPI", href: "https://fastapi.tiangolo.com" },
              { node: <SiNextdotjs color="#ffffff" />, title: "Next.js", href: "https://nextjs.org" },
              { node: <SiReact color="#61DAFB" />, title: "React", href: "https://react.dev" },
              { node: <SiTypescript color="#3178C6" />, title: "TypeScript", href: "https://typescriptlang.org" },
              { node: <SiTailwindcss color="#06B6D4" />, title: "Tailwind CSS", href: "https://tailwindcss.com" },
              { node: <SiThreedotjs color="#ffffff" />, title: "Three.js", href: "https://threejs.org" },
              { node: <SiKotlin color="#7F52FF" />, title: "Kotlin", href: "https://kotlinlang.org" },
              { node: <SiDjango color="#092E20" />, title: "Django", href: "https://djangoproject.com" },
              { node: <SiPostgresql color="#4169E1" />, title: "PostgreSQL", href: "https://postgresql.org" },
              { node: <SiPytorch color="#EE4C2C" />, title: "PyTorch", href: "https://pytorch.org" },
              { node: <SiTensorflow color="#FF6F00" />, title: "TensorFlow", href: "https://tensorflow.org" },
              { node: <SiDocker color="#2496ED" />, title: "Docker", href: "https://docker.com" },
              { node: <SiFigma color="#F24E1E" />, title: "Figma", href: "https://figma.com" },
            ]}
            speed={90}
            direction="left"
            logoHeight={40}
            gap={56}
            fadeOut
            fadeOutColor="#080c18"
            scaleOnHover
            hoverSpeed={20}
            ariaLabel="Technology arsenal"
          />
        </div>
      </section>

      {/* SECTION 4 — Dungeon Log */}
      <section id="work" className="page">
        <h2 className="sec-eyebrow"><DecryptedText text="◈ Cleared Gates" animateOn="view" revealDirection="center" speed={30} maxIterations={8} sequential /></h2>
        <div className="gate-watcher"><EvilEye eyeColor="#38C6FF" intensity={1.2} pupilSize={0.5} irisWidth={0.3} glowIntensity={0.5} scale={0.6} noiseScale={0.8} pupilFollow={0.8} flameSpeed={0.8} backgroundColor="#080c18" /></div>
        <div className="gate-grid">
          {GATES.map((g, i) => (
            <div className="panel blue gate reveal" key={g.t} style={{ transitionDelay: `${i * 70}ms` }}>
              <span className="pbar top" /><span className="pbar bot" /><span className="prail l" /><span className="prail r" />
              <div className="pinner">
                <span className="grank">[{g.r}]</span>
                <p className="gtitle">{g.t}</p>
                <div className="gmeta">{g.meta}</div>
                <p className="gout">{g.out}</p>
                <a className="gcta" href={g.href} target="_blank" rel="noreferrer"><DecryptedText text="VIEW RAID ▸" animateOn="hover" speed={40} maxIterations={6} sequential revealDirection="start" /></a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 4 — Dimensional Rift (interactive cubes) */}
      <section id="rift" className="page" style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
        <h2 className="sec-eyebrow"><DecryptedText text="◈ Dimensional Rift" animateOn="view" revealDirection="center" speed={30} maxIterations={8} sequential /></h2>
        <div className="rift-container reveal" style={{ width: 'min(500px, 80vw)', height: 'min(500px, 80vw)' }}>
          <Cubes
            gridSize={6}
            maxAngle={40}
            radius={3}
            borderStyle="1px solid rgba(56,198,255,0.25)"
            faceColor="#080c18"
            shadow="0 0 8px rgba(56,198,255,0.08)"
            autoAnimate={true}
            rippleOnClick={true}
            rippleColor="#38C6FF"
            rippleSpeed={2.5}
            duration={{ enter: 0.4, leave: 0.8 }}
          />
        </div>
        <p className="ptxt" style={{ textAlign: 'center', maxWidth: 420, color: '#6f8fce', fontSize: 12, letterSpacing: '0.12em' }}>
          <DecryptedText text="MANA SIGNATURE DETECTED - AWAITING HUNTER INPUT" animateOn="view" revealDirection="start" speed={20} maxIterations={6} sequential />
        </p>
      </section>

      {/* SECTION 5 — Personal Journey */}
      <section id="journey" className="page" style={{ minHeight: '70vh', paddingBottom: 40 }}>
        <h2 className="sec-eyebrow"><DecryptedText text="◈ Personal Journey" animateOn="view" revealDirection="center" speed={30} maxIterations={8} sequential /></h2>
        <div className="journey-bg"><Lightning hue={210} xOffset={0} speed={0.6} intensity={0.4} size={1.2} /></div>
        <div className="journey-gallery reveal" style={{ width: '100%', maxWidth: 1200, height: 520, margin: '0 auto' }}>
          <CircularGallery
            items={GALLERY_ITEMS}
            bend={2}
            textColor="#b8d4ff"
            borderRadius={0.06}
            scrollSpeed={1.5}
            scrollEase={0.04}
          />
        </div>
      </section>

      {/* SECTION 5 — Summon (contact) */}
      <section id="contact" className="page">
        <div className="wormhole" aria-hidden="true">
          <div className="wh-spiral" /><div className="wh-ring r3" /><div className="wh-ring r2" /><div className="wh-ring r1" /><div className="wh-core" />
        </div>
        <div className="magic-rings-bg" aria-hidden="true">
          <MagicRings
            color="#7c3aed"
            colorTwo="#38C6FF"
            ringCount={5}
            speed={0.6}
            attenuation={8}
            lineThickness={1.5}
            baseRadius={0.2}
            radiusStep={0.15}
            scaleRate={0.05}
            opacity={0.35}
            noiseAmount={0.05}
            rotation={45}
            ringGap={1.8}
            fadeIn={1.2}
            fadeOut={1.0}
            followMouse={true}
            mouseInfluence={0.1}
          />
        </div>
        <div className="contact-flex">
        <ElectricBorder color="#7c3aed" speed={1.2} chaos={0.08} borderRadius={12} style={{ maxWidth: 580, width: '100%' }}>
        <div className="panel purple wide reveal" style={{ maxWidth: '100%' }}>
          <span className="pbar top" /><span className="pbar bot" /><span className="prail l" /><span className="prail r" />
          <div className="pinner">
            <div className="ptitle"><span className="pex">!</span><span className="ptt">Issue a Summon</span></div>
            <p className="ptxt" style={{ marginBottom: 14 }}>Ready to raise something together.</p>
            <div className="field"><label>Name</label><input type="text" placeholder="Your name" /></div>
            <div className="field"><label>Channel</label><input type="email" placeholder="you@example.com" /></div>
            <div className="field"><label>Message</label><textarea rows={4} placeholder="What shall we build?" /></div>
            <button className="send" onClick={() => setSent(true)}>▶ SEND SUMMON</button>
            <div className="links">
              <a href="mailto:alistairar7@gmail.com">email</a>
              <a href="https://github.com/Alistair77" target="_blank" rel="noreferrer">GitHub</a>
              <a href="https://linkedin.com/in/alistair77" target="_blank" rel="noreferrer">LinkedIn</a>
            </div>
          </div>
        </div>
        </ElectricBorder>
        <div className="lanyard-side">
          <Lanyard position={[0, 0, 24]} gravity={[0, -40, 0]} fov={18} lanyardWidth={0.8} />
        </div>
        </div>
        <div className="footer-line">THE SYSTEM // ALISTAIR RODRIGUES // RANK S</div>
      </section>

      {sent && <div className="toast" onAnimationEnd={() => setTimeout(() => setSent(false), 1600)}>◈ SUMMON SENT</div>}
    </div>
  );
}
