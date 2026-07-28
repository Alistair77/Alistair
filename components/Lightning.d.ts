import { FC } from 'react';

export interface LightningProps {
  hue?: number;
  xOffset?: number;
  speed?: number;
  intensity?: number;
  size?: number;
}

declare const Lightning: FC<LightningProps>;
export default Lightning;
