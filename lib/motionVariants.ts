"use client";

/**
 * Variantes de animação suaves e premium para scroll reveal
 * Respeita prefers-reduced-motion automaticamente através de props condicionais
 */

// Easing premium: cubic-bezier(0.25, 0.1, 0.25, 1)
export const PREMIUM_EASING = [0.25, 0.1, 0.25, 1] as const;

/**
 * Gera props de animação para blocos principais
 */
export function getMainBlockAnimation(reducedMotion: boolean = false) {
  if (reducedMotion) {
    return {
      initial: { opacity: 0 },
      whileInView: { opacity: 1 },
      transition: { duration: 0.01 },
      viewport: { once: true, amount: 0.1 },
      style: {} as React.CSSProperties,
    };
  }

  return {
    initial: { opacity: 0, y: 40 },
    whileInView: { opacity: 1, y: 0 },
    transition: { 
      duration: 0.8, 
      ease: PREMIUM_EASING,
    },
    viewport: { once: true, amount: 0.2 },
    style: { willChange: 'transform, opacity' } as React.CSSProperties,
  };
}

/**
 * Gera props de animação para blocos principais com fade lateral alternado
 */
export function getMainBlockAnimationWithX(reducedMotion: boolean = false, xOffset: number = 30) {
  if (reducedMotion) {
    return {
      initial: { opacity: 0 },
      whileInView: { opacity: 1 },
      transition: { duration: 0.01 },
      viewport: { once: true, amount: 0.1 },
      style: {} as React.CSSProperties,
    };
  }

  return {
    initial: { opacity: 0, y: 40, x: xOffset },
    whileInView: { opacity: 1, y: 0, x: 0 },
    transition: { 
      duration: 0.8, 
      ease: PREMIUM_EASING,
    },
    viewport: { once: true, amount: 0.2 },
    style: { willChange: 'transform, opacity' } as React.CSSProperties,
  };
}

/**
 * Gera props de animação para cards e elementos menores
 */
export function getCardAnimation(reducedMotion: boolean = false, delay: number = 0) {
  if (reducedMotion) {
    return {
      initial: { opacity: 0 },
      whileInView: { opacity: 1 },
      transition: { duration: 0.01, delay },
      viewport: { once: true, amount: 0.1 },
      style: {} as React.CSSProperties,
    };
  }

  return {
    initial: { opacity: 0, scale: 0.98 },
    whileInView: { opacity: 1, scale: 1 },
    transition: { 
      delay, 
      duration: 0.6, 
      ease: PREMIUM_EASING,
    },
    viewport: { once: true, amount: 0.2 },
    style: { willChange: 'transform, opacity' } as React.CSSProperties,
  };
}

/**
 * Gera props de animação para títulos de seção
 */
export function getTitleAnimation(reducedMotion: boolean = false) {
  if (reducedMotion) {
    return {
      initial: { opacity: 0 },
      whileInView: { opacity: 1 },
      transition: { duration: 0.01 },
      viewport: { once: true, amount: 0.1 },
      style: {} as React.CSSProperties,
    };
  }

  return {
    initial: { opacity: 0, y: 40 },
    whileInView: { opacity: 1, y: 0 },
    transition: { 
      duration: 0.8, 
      ease: PREMIUM_EASING,
      delay: 0.1,
    },
    viewport: { once: true, amount: 0.2 },
    style: { willChange: 'transform, opacity' } as React.CSSProperties,
  };
}

