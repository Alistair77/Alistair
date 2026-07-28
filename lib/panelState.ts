import { flyTo } from './cameraState';
import { HOME_CAMERA, type ChamberKey, getChamberCameraTarget } from './chambers';
import { pauseMusicTrack, playMusicTrack } from './music';

export type PanelType = ChamberKey | null;

export const panelState = {
  active: null as PanelType,
  data: null as any,
  history: [] as PanelType[],
  travelling: false,
};

const listeners = new Set<() => void>();
let navigationToken = 0;
let fallbackTimer: number | null = null;

function clearFallback() {
  if (fallbackTimer) window.clearTimeout(fallbackTimer);
  fallbackTimer = null;
}

export function openPanel(type: PanelType, data?: any) {
  clearFallback();
  if (panelState.active) panelState.history.push(panelState.active);
  panelState.active = type;
  panelState.data = data ?? null;
  panelState.travelling = false;
  listeners.forEach((fn) => fn());
}

export function closePanel() {
  navigationToken++;
  clearFallback();
  panelState.active = null;
  panelState.data = null;
  panelState.history = [];
  panelState.travelling = false;
  pauseMusicTrack();
  listeners.forEach((fn) => fn());
  flyTo({ ...HOME_CAMERA, duration: 1.05 });
}

export function navigatePanel(type: ChamberKey, data?: any) {
  navigationToken++;
  clearFallback();
  const target = getChamberCameraTarget(type);
  panelState.active = type;
  panelState.data = data ?? null;
  panelState.history = [];
  panelState.travelling = false;
  if (type === 'music') playMusicTrack();
  else pauseMusicTrack();
  listeners.forEach((fn) => fn());
  flyTo(target);
}

export function goBackPanel() {
  const prev = panelState.history.pop();
  panelState.active = prev ?? null;
  panelState.data = null;
  listeners.forEach((fn) => fn());
}

export function subscribePanel(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

export const LIGHT_MODE = { dark: true };
export function toggleLight() {
  LIGHT_MODE.dark = !LIGHT_MODE.dark;
  listeners.forEach((fn) => fn());
}
