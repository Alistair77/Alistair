export interface CameraTarget {
  position: [number, number, number];
  lookAt: [number, number, number];
  viaPosition?: [number, number, number];
  viaLookAt?: [number, number, number];
  duration?: number;
}

export const cameraState = {
  target: null as CameraTarget | null,
  progress: 0,
  animating: false,
  onArrive: null as (() => void) | null,
};

export function flyTo(target: CameraTarget, onArrive?: () => void) {
  cameraState.target = target;
  cameraState.progress = 0;
  cameraState.animating = true;
  cameraState.onArrive = onArrive ?? null;
}
