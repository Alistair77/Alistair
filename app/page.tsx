'use client';
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useProgress } from '@react-three/drei';
import Overlay from '@/components/Overlay';
import Sections from '@/components/Sections';
import { setMuted } from '@/lib/music';

const Scene = dynamic(() => import('@/components/Scene'), { ssr: false });

// Dark "ARISE" screen shown instantly on first paint, held while the GLBs load,
// then lifted the moment the scene is ready so the door intro plays into it.
function AriseLoader() {
  const { active, progress } = useProgress();
  const ready = !active && progress >= 100;
  const [phase, setPhase] = useState<'load' | 'over' | 'gone'>('load');
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    if (!ready) return;
    const t1 = setTimeout(() => setPhase('over'), 40);    // reveal the door scene, keep ARISE animating over the intro
    const t2 = setTimeout(() => setPhase('gone'), 2400);  // fade the wording out as the door begins to open
    const t3 = setTimeout(() => setHidden(true), 3300);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [ready]);
  if (hidden) return null;
  return (
    <div className={`arise arise-${phase}`} aria-hidden>
      <div className="arise-smoke" />
      <h2 className="arise-word">ARISE</h2>
      {!ready && <div className="arise-sub">ENTERING THE DUNGEON · {progress.toFixed(0)}%</div>}
    </div>
  );
}

export default function Page() {
  const [freeLook, setFreeLook] = useState(false);
  const [muted, setMutedState] = useState(false);
  return (
    <>
      <Overlay />
      <button
        className={`mute-btn ${muted ? 'off' : ''}`}
        onClick={() => { const m = !muted; setMutedState(m); setMuted(m); }}
      >{muted ? '♪ MUSIC · MUTED' : '♪ MUSIC · ON'}</button>
      <main className="scroll">
        <section className="hero">
          <div className="sticky-stage">
            <div className="canvas-wrap"><Scene freeLook={freeLook} /></div>
            <div className="bottom-fog" aria-hidden />
            <div className="title-panel in">
              <div className="sysp">
                <div className="sbackdrop" /><div className="scirc l" /><div className="scirc r" />
                <div className="sframe" />
                <div className="sbar t" /><div className="sbar b" />
                <div className="scontent">
                  <div className="ptitle"><span className="pex">!</span><span className="ptt">Status</span></div>
                  <p className="pname">ALISTAIR RODRIGUES</p>
                  <div className="pcls">Class · Shadow Architect · <span className="rk">Rank S</span></div>
                  <p className="ptxt">The Cartenon temple. Click the herald to play music · scroll to awaken.</p>
                </div>
              </div>
            </div>
            <button
              className={`eye-btn ${freeLook ? 'on' : ''}`}
              onClick={() => setFreeLook((v) => !v)}
              title={freeLook ? 'Lock view' : 'Free look'}
            >{freeLook ? '◉' : '⦿'}</button>
            <div className="scroll-cue">▼ SCROLL TO AWAKEN</div>
          </div>
        </section>
        <Sections />
      </main>
      <AriseLoader />
    </>
  );
}
