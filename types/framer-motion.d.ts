// Extensão de tipos para Framer Motion compatível com React 19
import * as React from 'react';

declare module 'framer-motion' {
  export const motion: any;
  export const AnimatePresence: any;
  
  export interface MotionProps {
    className?: string;
    onClick?: (event: React.MouseEvent<HTMLElement>) => void;
    type?: string;
    href?: string;
    id?: string;
    role?: string;
    'aria-label'?: string;
    'aria-labelledby'?: string;
    'aria-expanded'?: boolean;
    style?: React.CSSProperties;
    disabled?: boolean;
    children?: React.ReactNode;
  }
}

