import { FC, ReactNode, CSSProperties } from 'react';

export interface ElectricBorderProps {
  children?: ReactNode;
  color?: string;
  speed?: number;
  chaos?: number;
  borderRadius?: number;
  className?: string;
  style?: CSSProperties;
}

declare const ElectricBorder: FC<ElectricBorderProps>;
export default ElectricBorder;
