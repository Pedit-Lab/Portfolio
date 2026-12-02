/**
 * Shared animation tokens and timing constants for PEDIT Lab.
 * Single source of truth for WAAPI scroll entrances, GSAP section transitions,
 * particle dissolve timing, and IntersectionObserver thresholds.
 */
export const ANIMATION_CONFIG = {
  easing: {
    smooth: 'cubic-bezier(0.22, 1, 0.36, 1)',
    gsapOut: 'power2.out',
    gsapInOut: 'power2.inOut',
  },
  duration: {
    entranceMs: 720,
    headingMs: 900,
    counterMs: 950,
    sectionOutSec: 0.45,
    sectionRestoreSec: 0.35,
    sectionInSec: 0.6,
    particleMs: 1150,
    floatingMs: 240,
  },
  stagger: {
    headingLineMs: 230,
    introParagraphDelayMs: 420,
  },
  distance: {
    entranceY: 24,
    headingY: 42,
    headingBlurPx: 7,
    floatingY: 8,
  },
  observer: {
    motionRootMargin: '-8% 0px -18% 0px',
    motionThreshold: 0.06,
    visibilityThreshold: 0.01,
  },
  transition: {
    cooldownMs: 450,
    desktopMinWidth: 768,
    sectionOverlapOffset: '-=0.4',
  },
  splash: {
    exitDurationSec: 0.8,
    exitDelayMs: 800,
  },
  hero: {
    titleInitialDelaySec: 3,
    titleMessageStepSec: 7,
    titleLineStaggerSec: 0.42,
    orbitStepSec: 3,
  },
} as const;

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

