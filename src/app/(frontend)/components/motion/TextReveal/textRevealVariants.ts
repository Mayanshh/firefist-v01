import type { CSSProperties } from 'react';

export type TextRevealVariant =
  | 'slide-up'
  | 'slide-rotate'
  | 'fade-up'
  | 'blur'
  | 'progressive';

export interface VariantConfig {
  /** Clip each word in its own mask (needed for the "slide" variants). */
  mask: boolean;
  /** Initial inline style, so server-rendered HTML is already hidden (no flash). */
  css: CSSProperties;
  /** GSAP "from" vars. */
  from: gsap.TweenVars;
  /** GSAP "to" vars. */
  to: gsap.TweenVars;
}

export const VARIANTS: Record<TextRevealVariant, VariantConfig> = {
  // Classic masked rise. The signature editorial / Awwwards look.
  'slide-up': {
    mask: true,
    css: { transform: 'translateY(110%)' },
    from: { yPercent: 110 },
    to: { yPercent: 0 },
  },

  // Masked rise with a slight tilt that straightens out.
  'slide-rotate': {
    mask: true,
    css: { transform: 'translateY(110%) rotate(6deg)', transformOrigin: '0% 100%' },
    from: { yPercent: 110, rotate: 6, transformOrigin: '0% 100%' },
    to: { yPercent: 0, rotate: 0 },
  },

  // Soft fade with a small lift. No mask.
  'fade-up': {
    mask: false,
    css: { opacity: 0, transform: 'translateY(40%)' },
    from: { opacity: 0, yPercent: 40 },
    to: { opacity: 1, yPercent: 0 },
  },

  // Fade + blur resolve. Slightly heavier on the GPU, use on short copy.
  blur: {
    mask: false,
    css: { opacity: 0, filter: 'blur(10px)', transform: 'translateY(30%)' },
    from: { opacity: 0, filter: 'blur(10px)', yPercent: 30 },
    to: { opacity: 1, filter: 'blur(0px)', yPercent: 0, clearProps: 'filter' },
  },

  // Words light up one by one from a dim state. Best with mode="scroll".
  progressive: {
    mask: false,
    css: { opacity: 0.15 },
    from: { opacity: 0.15 },
    to: { opacity: 1 },
  },
};
