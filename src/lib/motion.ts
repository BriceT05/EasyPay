export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Courbe du design system, pour les animations lancées depuis le code. */
export const easing = (name: 'out' | 'move' | 'sheet') =>
  getComputedStyle(document.documentElement).getPropertyValue(`--ease-${name}`);
