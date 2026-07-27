'use client';
import { useEffect, useRef, useState } from 'react';

const ATTRS = [
  ['AI / ML', '92%', 'S'], ['Frontend', '90%', 'A'], ['Backend', '88%', 'A'], ['3D / Motion', '85%', 'A'], ['Mobile', '82%', 'B'],
];
const GATES = [
  { r: 'S', t: 'RAGStar', meta: 'Python · FastAPI · Pinecone · Cohere · Ollama', out: 'Hybrid search RAG — dense + BM25 fused via RRF, Cohere rerank.', href: 'https://github.com/Alistair77/ragstar' },
  { r: 'A', t: 'HawkAI Login', meta: 'React 19 · Three.js · GLSL · Vite', out: '3D security-camera login experience with shader-ribbon effects.', href: 'https://github.com/Alistair77' },
  { r: 'A', t: 'Quantasphere', meta: 'HTML · CSS · JS', out: 'Interactive hero with cursor-driven video scrubbing.', href: 'https://github.com/Alistair77' },
  { r: 'B', t: 'Study Snippets', meta: 'Kotlin · Compose · FastAPI · Supabase', out: 'Full-stack monorepo — Android app + Python backend.', href: 'https://github.com/Alistair77/study_snipp' },
  { r: 'B', t: 'Health Weight', meta: 'Kotlin · Jetpack Compose · Material', out: 'Android health & weight tracking app.', href: 'https://github.com/Alistair77/health-weight-app-compose' },
  { r: 'C', t: 'AAPL Prediction', meta: 'Python · Jupyter · ML', out: 'Apple stock short-horizon prediction models.', href: 'https://github.com/Alistair77/AAPL_stock_prediction-2024' },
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
        <div className="panel blue wide reveal" style={{ width: 'min(1400px, 80vw)' }}>
          <span className="pbar top" /><span className="pbar bot" /><span className="prail l" /><span className="prail r" />
          <div className="pinner">
            <div className="ptitle"><span className="pex">!</span><span className="ptt">Hunter Status</span></div>
            <div className="two">
              <div>
                <p className="pname">ALISTAIR RODRIGUES</p>
                <div className="pcls">Shadow Architect · <span className="rk">Rank S</span></div>
                <p className="ptxt">An AI engineer &amp; interface designer on a single quest — me versus me, leveling up every day. Retrieval systems and on-device intelligence underneath; pixel-precise, motion-driven surfaces on top. Every gate cleared is proof of the climb.</p>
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
      </section>

      {/* SECTION 3 — Dungeon Log */}
      <section id="work" className="page">
        <h2 className="sec-eyebrow">◈ Cleared Gates</h2>
        <div className="gate-grid">
          {GATES.map((g, i) => (
            <div className="panel blue gate reveal" key={g.t} style={{ transitionDelay: `${i * 70}ms` }}>
              <span className="pbar top" /><span className="pbar bot" /><span className="prail l" /><span className="prail r" />
              <div className="pinner">
                <span className="grank">[{g.r}]</span>
                <p className="gtitle">{g.t}</p>
                <div className="gmeta">{g.meta}</div>
                <p className="gout">{g.out}</p>
                <a className="gcta" href={g.href} target="_blank" rel="noreferrer">VIEW RAID ▸</a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 4 — Summon (contact) */}
      <section id="contact" className="page">
        <div className="wormhole" aria-hidden="true">
          <div className="wh-spiral" /><div className="wh-ring r3" /><div className="wh-ring r2" /><div className="wh-ring r1" /><div className="wh-core" />
        </div>
        <div className="panel purple wide reveal" style={{ maxWidth: 560 }}>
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
        <div className="footer-line">THE SYSTEM // ALISTAIR RODRIGUES // RANK S</div>
      </section>

      {sent && <div className="toast" onAnimationEnd={() => setTimeout(() => setSent(false), 1600)}>◈ SUMMON SENT</div>}
    </div>
  );
}
