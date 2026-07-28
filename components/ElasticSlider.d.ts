import { FC, ReactNode } from 'react';

export interface ElasticSliderProps {
  defaultValue?: number;
  startingValue?: number;
  maxValue?: number;
  className?: string;
  isStepped?: boolean;
  stepSize?: number;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

declare const ElasticSlider: FC<ElasticSliderProps>;
export default ElasticSlider;
