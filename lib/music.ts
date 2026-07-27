'use client';
// Original procedural ambient (WebAudio) — organ-like pad + slow breathing. No external/copyrighted audio.
let ac: AudioContext | null = null;
let master: GainNode | null = null;
let playing = false;
let muted = false;
let stops: Array<() => void> = [];
const VOL = 0.16;

function ctx(): AudioContext {
  if (!ac) {
    ac = new (window.AudioContext || (window as any).webkitAudioContext)();
    master = ac.createGain();
    master.gain.value = muted ? 0 : VOL;
    master.connect(ac.destination);
  }
  return ac;
}

function voice(freq: number, type: OscillatorType, gain: number, detune = 0) {
  const c = ctx();
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type; o.frequency.value = freq; o.detune.value = detune;
  g.gain.value = 0.0001;
  g.gain.exponentialRampToValueAtTime(gain, c.currentTime + 1.4);
  o.connect(g).connect(master!);
  o.start();
  return () => { g.gain.setTargetAtTime(0.0001, c.currentTime, 0.5); o.stop(c.currentTime + 1.4); };
}

export function toggleMusic(): boolean {
  const c = ctx();
  if (c.state === 'suspended') c.resume();
  if (playing) { stops.forEach((f) => f()); stops = []; playing = false; return false; }
  // A-minor-ish organ pad
  [110, 164.81, 220, 261.63, 329.63].forEach((f, i) => {
    stops.push(voice(f, 'sine', 0.14 - i * 0.02));
    stops.push(voice(f, 'triangle', 0.045, 5));
  });
  // slow "breathing" LFO on the master gain
  const lfo = c.createOscillator(); const lg = c.createGain();
  lfo.frequency.value = 0.07; lg.gain.value = 0.045;
  lfo.connect(lg); lg.connect(master!.gain); lfo.start();
  stops.push(() => lfo.stop());
  playing = true;
  return true;
}

export function setMuted(m: boolean) {
  muted = m;
  if (master && ac) master.gain.setTargetAtTime(m ? 0 : VOL, ac.currentTime, 0.12);
}
export function getMuted() { return muted; }
export function isPlaying() { return playing; }
