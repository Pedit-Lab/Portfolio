import { useEffect } from 'react';

const headingTargets = [
  '#faq .faq-intro',
  '#cta .project-content',
  '#contact .section-intro',
  '#impact .section-intro',
];

export function useSectionHeadingMotion() {
  useEffect(() => {
    const targets = headingTargets
      .map(selector => document.querySelector<HTMLElement>(selector))
      .filter((element): element is HTMLElement => element !== null);
    if (!targets.length) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    const clearOffsets = () => targets.forEach(target => target.style.removeProperty('--section-heading-offset'));
    const updateOffsets = () => {
      frame = 0;
      if (reducedMotion.matches || document.hidden) {
        clearOffsets();
        return;
      }

      const height = window.innerHeight;
      const distance = Math.min(64, Math.max(16, window.innerWidth * 0.04));
      const offsets = targets.map(target => {
        const top = target.getBoundingClientRect().top;
        const start = height * 0.98;
        const end = height * 0.48;
        const progress = Math.max(0, Math.min(1, (start - top) / (start - end)));
        const eased = progress * progress * (3 - 2 * progress);
        return `${(distance * (1 - eased)).toFixed(2)}px`;
      });
      targets.forEach((target, index) => target.style.setProperty('--section-heading-offset', offsets[index]));
    };
    const scheduleUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(updateOffsets);
    };
    const onMotionChange = () => {
      if (reducedMotion.matches && frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
      scheduleUpdate();
    };
    const onVisibilityChange = () => {
      if (document.hidden && frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
      scheduleUpdate();
    };

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    reducedMotion.addEventListener('change', onMotionChange);
    document.addEventListener('visibilitychange', onVisibilityChange);
    scheduleUpdate();

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      reducedMotion.removeEventListener('change', onMotionChange);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (frame) window.cancelAnimationFrame(frame);
      clearOffsets();
    };
  }, []);
}
