/** Whether the guest has asked for less motion (smooth scrolling and animations turn off). */
export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
