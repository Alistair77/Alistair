'use client';
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useProgress } from '@react-three/drei';
import Overlay from '@/components/Overlay';
import PanelOverlay from '@/components/PanelOverlay';
import ProfileCard from '@/components/ProfileCard';
import ElasticSlider from '@/components/ElasticSlider';
import { setMuted as setMusicMuted } from '@/lib/music';
import { setMuted as setSoundMuted } from '@/lib/sounds';
import { navigatePanel } from '@/lib/panelState';

const Scene = dynamic(() => import('@/components/Scene'), { ssr: false });

function AriseLoader() {
  const { active, progress } = useProgress();
  const ready = !active && progress >= 100;
  const [phase, setPhase] = useState<'load' | 'over' | 'gone'>('load');
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    if (!ready) return;
    const t1 = setTimeout(() => setPhase('over'), 40);
    const t2 = setTimeout(() => setPhase('gone'), 2400);
    const t3 = setTimeout(() => setHidden(true), 3300);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [ready]);
  if (hidden) return null;
  return (
    <div className={`arise arise-${phase}`} aria-hidden>
      <div className="arise-smoke" />
      <h2 className="arise-word">ARISE</h2>
      {!ready && <div className="arise-sub">ENTERING THE DUNGEON - {progress.toFixed(0)}%</div>}
    </div>
  );
}

export default function Page() {
  const [freeLook, setFreeLook] = useState(false);
  const [muted, setMutedState] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <>
      <Overlay />
      <div className="volume-slider-box">
        <ElasticSlider
          defaultValue={80}
          startingValue={0}
          maxValue={100}
          isStepped
          stepSize={5}
          leftIcon={<span className="vol-icon" style={{ opacity: 0.6 }}>♪</span>}
          rightIcon={<span className="vol-icon">♫</span>}
        />
        <div
          className={`mute-tag ${muted ? 'off' : ''}`}
          onClick={() => { const m = !muted; setMutedState(m); setMusicMuted(m); setSoundMuted(m); }}
        >{muted ? 'MUTED' : `VOL 80%`}</div>
      </div>
      <PanelOverlay />
      <main className="scroll">
        <section className="hero">
          <div className="sticky-stage">
            <div className="canvas-wrap"><Scene freeLook={freeLook} /></div>
            <div className={`profile-card-stage ${profileOpen ? 'open' : 'collapsed'}`}>
              <button className="profile-mini-card" type="button" onClick={() => setProfileOpen(true)} aria-expanded={profileOpen}>
                <span>Alistair77</span>
                <b>Online</b>
                <i>Summon</i>
              </button>
              <div className="profile-expanded-card">
                <button className="profile-collapse" type="button" onClick={() => setProfileOpen(false)} aria-label="Collapse profile">×</button>
                <ProfileCard
                  name="Alistair Rodrigues"
                  title="Shadow Architect - Rank S"
                  handle="alistair77"
                  status="Online"
                  contactText="Summon"
                  avatarUrl="/avatar.jpg"
                  showUserInfo={true}
                  enableTilt={true}
                  enableMobileTilt={false}
                  onContactClick={() => navigatePanel('contact')}
                  innerGradient="linear-gradient(145deg,#2a1a4e 0%,#1a3a5e 100%)"
                  behindGlowColor="rgba(100, 150, 255, 0.5)"
                  behindGlowSize="40%"
                />
              </div>
            </div>
            <button
              className={`eye-btn ${freeLook ? 'on' : ''}`}
              onClick={() => setFreeLook((v) => !v)}
              title={freeLook ? 'Lock view' : 'Free look'}
            ><span className="eye-shape" aria-hidden="true"><i /></span></button>
          </div>
        </section>
      </main>
      <AriseLoader />
    </>
  );
}
