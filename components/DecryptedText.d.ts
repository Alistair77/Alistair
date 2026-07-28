import { FC, CSSProperties } from 'react';

export interface DecryptedTextProps {
  text?: string;
  speed?: number;
  maxIterations?: number;
  sequential?: boolean;
  revealDirection?: 'start' | 'end' | 'center';
  useOriginalCharsOnly?: boolean;
  characters?: string;
  className?: string;
  parentClassName?: string;
  encryptedClassName?: string;
  animateOn?: 'view' | 'hover' | 'inViewHover' | 'click';
  clickMode?: 'once' | 'toggle';
  style?: CSSProperties;
}

declare const DecryptedText: FC<DecryptedTextProps>;
export default DecryptedText;
