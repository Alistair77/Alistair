export type ChamberKey = 'projects' | 'music' | 'resume' | 'contact';

export interface ChamberMeta {
  key: ChamberKey;
  label: string;
  title: string;
  eyebrow: string;
  subtitle: string;
  angle: number;
  model: string;
  previewScale: number;
  previewRotation: number;
}

export const HOME_CAMERA = {
  position: [0, 3.6, -9] as [number, number, number],
  lookAt: [0, 3.8, -46] as [number, number, number],
};

export const CHAMBER_CENTER = { x: 0, z: -26 };
export const CHAMBER_RADIUS = 22;
export const CHAMBER_PLATFORM_Y = 0.5;

export const CHAMBERS: ChamberMeta[] = [
  {
    key: 'projects',
    label: 'Projects',
    title: 'My Projects',
    eyebrow: 'Selected builds',
    subtitle: 'AI, 3D web, mobile, and product surfaces built as focused systems.',
    angle: 76,
    model: '/models/statue-blue.glb',
    previewScale: 5.6,
    previewRotation: -0.42,
  },
  {
    key: 'music',
    label: 'Journey',
    title: 'Journey & Music',
    eyebrow: 'Personal path',
    subtitle: 'Personal photos, study, atmosphere, and the sound language behind the portfolio.',
    angle: 112,
    model: '/models/winged-armored-knight.glb',
    previewScale: 5.8,
    previewRotation: -0.22,
  },
  {
    key: 'resume',
    label: 'Resume',
    title: 'Resume',
    eyebrow: 'Profile document',
    subtitle: 'Education, strengths, selected work, and direct contact routes in one view.',
    angle: 138,
    model: '/models/statue-angel1.glb',
    previewScale: 5.4,
    previewRotation: 0.38,
  },
  {
    key: 'contact',
    label: 'Contact',
    title: 'Connection',
    eyebrow: 'Open channel',
    subtitle: 'For collaborations, roles, experiments, or a focused technical conversation.',
    angle: 292,
    model: '/models/statue-horn.glb',
    previewScale: 5.5,
    previewRotation: 0.18,
  },
];

export function getChamber(key: ChamberKey): ChamberMeta {
  return CHAMBERS.find((c) => c.key === key) ?? CHAMBERS[0];
}

export function anglePoint(deg: number, radius = CHAMBER_RADIUS) {
  const theta = (deg * Math.PI) / 180;
  return {
    x: Math.sin(theta) * radius,
    z: CHAMBER_CENTER.z + Math.cos(theta) * radius,
    theta,
  };
}

export function getChamberCameraTarget(key: ChamberKey) {
  const chamber = getChamber(key);
  const p = anglePoint(chamber.angle, 1);
  const side = chamber.angle < 180 ? 1 : -1;
  const tangent = { x: Math.cos(p.theta) * side, z: -Math.sin(p.theta) * side };
  const finalRadius = 17.8;
  const lookRadius = 43;
  const viaRadius = 25.4;

  return {
    position: [
      CHAMBER_CENTER.x + p.x * finalRadius,
      CHAMBER_PLATFORM_Y + 3.25,
      CHAMBER_CENTER.z + p.z * finalRadius,
    ] as [number, number, number],
    lookAt: [
      CHAMBER_CENTER.x + p.x * lookRadius,
      CHAMBER_PLATFORM_Y + 4.5,
      CHAMBER_CENTER.z + p.z * lookRadius,
    ] as [number, number, number],
    viaPosition: [
      CHAMBER_CENTER.x + p.x * viaRadius + tangent.x * 2.8,
      CHAMBER_PLATFORM_Y + 4.2,
      CHAMBER_CENTER.z + p.z * viaRadius + tangent.z * 2.8,
    ] as [number, number, number],
    viaLookAt: [
      CHAMBER_CENTER.x + p.x * 31,
      CHAMBER_PLATFORM_Y + 4.8,
      CHAMBER_CENTER.z + p.z * 31,
    ] as [number, number, number],
    duration: 1.05,
  };
}
