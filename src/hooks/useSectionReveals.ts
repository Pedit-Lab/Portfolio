import { useEffect } from 'react';

const revealTargets = [
  '#faq .faq-intro > div',
  '#faq .faq-intro > h2',
  '#faq .faq-intro > p',
  '#faq .faq-item',
  '#cta .project-card',
  '#cta .project-content > .project-availability',
  '#cta .project-content > h2',
  '#cta .project-content > p',
  '#contact .section-intro > *',
  '#contact .contact-grid > *',
  '#impact .section-intro > div',
  '#impact .section-intro > h2 .impact-heading-part',
  '#impact .section-intro > p',
  '#impact .impact-card',
  '#student-support .student-support-kicker',
  '#student-support .student-heading-part',
].join(',');

export function useSectionReveals() {
  useEffect(() => {
    const targets = [...document.querySelectorAll<HTMLElement>(revealTargets)];
    if (!targets.length) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const revealed = new Set<HTMLElement>();
    const delays = new Map<HTMLElement, number>();
    const groupIndexes = new Map<Element, number>();
    const tokenSource = document.querySelector<HTMLElement>('.portfolio-main') ?? document.documentElement;
    const motionTokens = window.getComputedStyle(tokenSource);
    const stagger = Number.parseFloat(motionTokens.getPropertyValue('--section-reveal-stagger'));
    const maxDelay = Number.parseFloat(motionTokens.getPropertyValue('--section-reveal-max-delay'));

    targets.forEach(target => {
      const group = target.closest('#faq, #cta, #contact, #impact, #student-support') ?? target;
      const index = groupIndexes.get(group) ?? 0;
      groupIndexes.set(group, index + 1);
      delays.set(target, Math.min(index * stagger, maxDelay));
    });

    const finishReveal = (event: AnimationEvent) => {
      if (event.target === event.currentTarget && event.animationName.startsWith('section-')) {
        (event.currentTarget as HTMLElement).dataset.sectionRevealed = 'complete';
      }
    };
    targets.forEach(target => target.addEventListener('animationend', finishReveal));

    let observer: IntersectionObserver | undefined;
    const observeUnrevealed = () => {
      observer?.disconnect();
      observer = undefined;
      targets.forEach(target => {
        if (motion.matches && target.dataset.sectionRevealed === 'true') {
          target.dataset.sectionRevealed = 'complete';
        }
        if (target.matches('#cta .project-card')) target.dataset.moving = 'false';
      });
      if (motion.matches || typeof IntersectionObserver === 'undefined') return;

      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          const target = entry.target as HTMLElement;
          if (target.matches('#cta .project-card')) {
            target.dataset.moving = String(entry.isIntersecting);
            if (entry.isIntersecting && !target.dataset.entered) {
              target.dataset.entered = 'true';
            }
            return;
          }
          if (!entry.isIntersecting || revealed.has(target)) return;

          target.style.setProperty('--section-reveal-delay', `${delays.get(target) ?? 0}ms`);
          target.dataset.sectionRevealed = 'true';
          revealed.add(target);
          if (!target.matches('#cta .project-card')) observer?.unobserve(target);
        });
      }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });

      targets.forEach(target => {
        if (!revealed.has(target) || target.matches('#cta .project-card')) observer?.observe(target);
      });
    };

    observeUnrevealed();
    motion.addEventListener('change', observeUnrevealed);
    return () => {
      observer?.disconnect();
      motion.removeEventListener('change', observeUnrevealed);
      targets.forEach(target => target.removeEventListener('animationend', finishReveal));
    };
  }, []);
}
