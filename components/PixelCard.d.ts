import { FC, ReactNode, CSSProperties } from 'react';

export interface PixelCardProps {
  variant?: 'default' | 'blue' | 'yellow' | 'pink';
  gap?: number;
  speed?: number;
  colors?: string;
  noFocus?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

declare const PixelCard: FC<PixelCardProps>;
export default PixelCard;
