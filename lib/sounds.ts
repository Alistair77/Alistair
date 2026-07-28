let ac: AudioContext | null = null;
let masterGain: GainNode | null = null;
let muted = false;

function ctx(): AudioContext {
  if (!ac) {
    ac = new (window.AudioContext || (window as any).webkitAudioContext)();
    masterGain = ac.createGain();
    masterGain.gain.value = muted ? 0 : 0.3;
    masterGain.connect(ac.destination);
  }
  return ac;
}

export function setMuted(m: boolean) {
  muted = m;
  if (masterGain && ac) masterGain.gain.setTargetAtTime(m ? 0 : 0.3, ac.currentTime, 0.1);
}

export function getMuted() { return muted; }

function noiseBuffer(duration: number, sampleRate = 44100) {
  const len = sampleRate * duration;
  const buf = ac!.createBuffer(1, len, sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

export function playClick() {
  const c = ctx();
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(0.018);
  const gain = c.createGain();
  gain.gain.value = 0.16;
  const filter = c.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 1800;
  src.connect(filter).connect(gain).connect(masterGain!);
  src.start();
  src.stop(c.currentTime + 0.02);
}

export function playSwoosh() {
  const c = ctx();
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(0.25);
  const gain = c.createGain();
  gain.gain.setValueAtTime(0, c.currentTime);
  gain.gain.linearRampToValueAtTime(0.12, c.currentTime + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.25);
  const filter = c.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(800, c.currentTime);
  filter.frequency.exponentialRampToValueAtTime(200, c.currentTime + 0.25);
  filter.Q.value = 0.8;
  src.connect(filter).connect(gain).connect(masterGain!);
  src.start();
  src.stop(c.currentTime + 0.3);
}

export function playPortalOpen() {
  const c = ctx();
  const t = c.currentTime;
  [0, 0.08, 0.16].forEach((delay, i) => {
    const src = c.createBufferSource();
    src.buffer = noiseBuffer(0.12);
    const gain = c.createGain();
    gain.gain.setValueAtTime(0, t + delay);
    gain.gain.linearRampToValueAtTime(0.18 - i * 0.04, t + delay + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, t + delay + 0.12);
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3000 - i * 800, t + delay);
    filter.frequency.exponentialRampToValueAtTime(200, t + delay + 0.12);
    src.connect(filter).connect(gain).connect(masterGain!);
    src.start(t + delay);
    src.stop(t + delay + 0.15);
  });
}

export function playGateOpen() {
  const c = ctx();
  const t = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(0.6);
  const gain = c.createGain();
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(0.2, t + 0.15);
  gain.gain.setValueAtTime(0.2, t + 0.4);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(200, t);
  filter.frequency.exponentialRampToValueAtTime(600, t + 0.3);
  filter.frequency.exponentialRampToValueAtTime(100, t + 0.6);
  filter.Q.value = 2;
  src.connect(filter).connect(gain).connect(masterGain!);
  src.start(t);
  src.stop(t + 0.7);
}

export function playStep() {
  const c = ctx();
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(0.04);
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.08, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.04);
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 300;
  src.connect(filter).connect(gain).connect(masterGain!);
  src.start();
  src.stop(c.currentTime + 0.05);
}
