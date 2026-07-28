'use client';

let audio: HTMLAudioElement | null = null;
let muted = false;
let playing = false;
const VOL = 0.42;

function player(): HTMLAudioElement {
  if (!audio) {
    audio = new Audio('/audio/dark-aria.mp3');
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = muted ? 0 : VOL;
  }
  return audio;
}

export function playMusicTrack(): boolean {
  const a = player();
  a.muted = muted;
  a.volume = muted ? 0 : VOL;
  a.play().catch(() => {});
  playing = true;
  return true;
}

export function pauseMusicTrack(): boolean {
  if (!audio) return false;
  audio.pause();
  playing = false;
  return false;
}

export function toggleMusic(): boolean {
  return playing ? pauseMusicTrack() : playMusicTrack();
}

export function setMuted(m: boolean) {
  muted = m;
  if (!audio) return;
  audio.muted = m;
  audio.volume = m ? 0 : VOL;
}

export function getMuted() { return muted; }
export function isPlaying() { return playing; }
