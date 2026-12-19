import { useEffect } from 'react';

const revealTargets = [
  '#faq .faq-item',
  '#cta .project-card',
  '#contact .contact-grid > *',
  '#impact .impact-card',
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
    const headings = [...document.querySelectorAll<HTMLElement>('.portfolio-main .section-title')];
    let disposed = false;
    let fitFrame = 0;

    const fitHeadings = () => {
      if (disposed) return;
      headings.forEach(heading => {
        const previousSize = heading.style.getPropertyValue('--section-heading-fit-size');
        if (window.innerWidth <= 600) {
          if (previousSize) heading.style.removeProperty('--section-heading-fit-size');
          return;
        }
        heading.style.removeProperty('--section-heading-fit-size');
        const style = window.getComputedStyle(heading);
        const baseSize = Number.parseFloat(style.fontSize);
        const parent = heading.parentElement;
        if (!parent) return;
        const parentStyle = window.getComputedStyle(parent);
        const availableWidth = parent.clientWidth
          - Number.parseFloat(parentStyle.paddingLeft)
          - Number.parseFloat(parentStyle.paddingRight);
        if (!baseSize || !availableWidth) return;

        const parts = [...heading.children] as HTMLElement[];
        const partWidths = parts.map(part => part.getBoundingClientRect().width);
        const naturalWidth = style.flexDirection === 'column'
          ? Math.max(...partWidths)
          : partWidths.reduce((width, partWidth) => width + partWidth, 0)
            + Number.parseFloat(style.columnGap) * Math.max(parts.length - 1, 0);
        if (naturalWidth > availableWidth) {
          const fittedSize = baseSize * Math.max(0, availableWidth - 8) / naturalWidth;
          const nextSize = `${fittedSize}px`;
          if (previousSize !== nextSize) heading.style.setProperty('--section-heading-fit-size', nextSize);
          else if (previousSize) heading.style.setProperty('--section-heading-fit-size', previousSize);
        }
      });
    };
    const scheduleHeadingFit = () => {
      if (disposed) return;
      if (fitFrame) window.cancelAnimationFrame(fitFrame);
      fitFrame = window.requestAnimationFrame(() => {
        fitFrame = 0;
        fitHeadings();
      });
    };

    fitHeadings();
    const headingResizeObserver = new ResizeObserver(fitHeadings);
    headings.forEach(heading => {
      if (heading.parentElement) headingResizeObserver.observe(heading.parentElement);
    });
    window.addEventListener('resize', scheduleHeadingFit);
    document.fonts.ready.then(scheduleHeadingFit);

    targets.forEach(target => {
      const group = target.closest('#about, #services, #why-us, #products, #student-support, #faq, #cta, #contact, #impact') ?? target;
      const index = groupIndexes.get(group) ?? 0;
      groupIndexes.set(group, index + 1);
      delays.set(target, Math.min(index * stagger, maxDelay));
    });

    const finishReveal = (event: AnimationEvent) => {
      if (event.target === event.currentTarget && event.animationName.startsWith('section-')) {
        const el = event.currentTarget as HTMLElement;
        el.dataset.sectionRevealed = 'complete';
        const timer = fallbackTimers.get(el);
        if (timer !== undefined) {
          window.clearTimeout(timer);
          fallbackTimers.delete(el);
        }
      }
    };
    const fallbackTimers = new Map<HTMLElement, number>();
    targets.forEach(target => target.addEventListener('animationend', finishReveal));

    const triggerReveal = (target: HTMLElement, immediate = false) => {
      if (target.matches('#cta .project-card')) {
        target.dataset.moving = 'true';
        if (!target.dataset.entered) {
          target.dataset.entered = 'true';
        }
        return;
      }
      if (revealed.has(target)) return;
      revealed.add(target);
      observer?.unobserve(target);
      if (immediate || motion.matches) {
        target.dataset.sectionRevealed = 'complete';
        return;
      }
      const delay = delays.get(target) ?? 0;
      target.style.setProperty('--section-reveal-delay', `${delay}ms`);
      target.dataset.sectionRevealed = 'true';
      const fallbackId = window.setTimeout(() => {
        fallbackTimers.delete(target);
        if (!disposed && target.dataset.sectionRevealed === 'true') {
          target.dataset.sectionRevealed = 'complete';
        }
      }, delay + 1100);
      fallbackTimers.set(target, fallbackId);
    };

    const syncVisibleTargets = (immediate = false) => {
      if (disposed) return;
      const vh = window.innerHeight || document.documentElement.clientHeight;
      targets.forEach(target => {
        const rect = target.getBoundingClientRect();
        if (target.matches('#cta .project-card')) {
          const isVis = rect.bottom > 0 && rect.top < vh;
          target.dataset.moving = String(isVis);
          if (isVis && !target.dataset.entered) target.dataset.entered = 'true';
          return;
        }
        if (rect.bottom <= 0) {
          // Already scrolled above the viewport: complete immediately.
          triggerReveal(target, true);
        } else if (rect.top < vh) {
          triggerReveal(target, immediate);
        }
      });
    };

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
      if (motion.matches || typeof IntersectionObserver === 'undefined') {
        targets.forEach(target => triggerReveal(target, true));
        return;
      }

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
          triggerReveal(target, false);
        });
      }, { rootMargin: '0px', threshold: 0.01 });

      targets.forEach(target => {
        if (!revealed.has(target) || target.matches('#cta .project-card')) observer?.observe(target);
      });
      syncVisibleTargets();
    };

    const handlePageShow = () => {
      scheduleHeadingFit();
      // Complete any in-flight reveals that may have been interrupted before BFCache freeze.
      targets.forEach(target => {
        if (target.dataset.sectionRevealed === 'true') {
          target.dataset.sectionRevealed = 'complete';
        }
      });
      observeUnrevealed();
    };
    const handleScrollRestored = () => {
      targets.forEach(target => {
        if (target.dataset.sectionRevealed === 'true') {
          target.dataset.sectionRevealed = 'complete';
        }
      });
      syncVisibleTargets(true);
    };

    observeUnrevealed();
    motion.addEventListener('change', observeUnrevealed);
    window.addEventListener('pageshow', handlePageShow);
    window.addEventListener('pedit:scroll-restored', handleScrollRestored);
    return () => {
      disposed = true;
      observer?.disconnect();
      headingResizeObserver.disconnect();
      window.removeEventListener('resize', scheduleHeadingFit);
      window.removeEventListener('pageshow', handlePageShow);
      window.removeEventListener('pedit:scroll-restored', handleScrollRestored);
      if (fitFrame) window.cancelAnimationFrame(fitFrame);
      fallbackTimers.forEach(id => window.clearTimeout(id));
      fallbackTimers.clear();
      motion.removeEventListener('change', observeUnrevealed);
      targets.forEach(target => target.removeEventListener('animationend', finishReveal));
    };
  }, []);
}
