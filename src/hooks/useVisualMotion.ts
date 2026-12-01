import { useEffect } from 'react';
import { ANIMATION_CONFIG, REDUCED_MOTION_QUERY } from '../config/animation';

const ENTRANCE_SELECTORS = [
  '.section-intro>div',
  '.section-intro>.flow-heading',
  '.section-intro>p',
  '.about-copy>div:first-child',
  '.about-copy>.flow-heading',
  '.about-copy>div:nth-of-type(2)>p',
  '.student-support-visual',
  '.student-support-kicker',
  '.student-support-panel>.flow-heading',
  '.student-support-intro',
  '.student-support-grid',
  '.why-slider-column',
  '.why-photo-panel',
  '.faq-intro>.flow-heading',
  '.faq-intro>p',
  '.cta-section .flow-heading',
  '.cta-section .flow-heading~p',
  '.service-card',
  '.concept-project',
  '.metric-value',
  '.faq-list',
  '.contact-grid',
].join(',');

const DELAYED_INTRO_SELECTOR =
  '.section-intro>p, .about-copy>div:nth-of-type(2)>p, .student-support-intro, .faq-intro>p, .cta-section .flow-heading~p';

/** Progressive enhancement: content remains visible without motion support. */
export function useVisualMotion() {
  useEffect(() => {
    const media = window.matchMedia(REDUCED_MOTION_QUERY);
    let observer: IntersectionObserver | undefined;
    let visibilityObserver: IntersectionObserver | undefined;
    const animations = new Set<Animation>();
    const animatedElements = new WeakSet<Element>();

    const syncDocumentVisibility = () => {
      document.documentElement.classList.toggle('page-hidden', document.hidden);
    };

    const reset = () => {
      observer?.disconnect();
      visibilityObserver?.disconnect();
      animations.forEach((animation) => animation.cancel());
      animations.clear();
      document.querySelectorAll<HTMLElement>('main section[id]').forEach((section) => {
        delete section.dataset.inView;
      });
    };

    const start = () => {
      reset();

      // Track section visibility so decorative CSS loops pause when offscreen.
      visibilityObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            (entry.target as HTMLElement).dataset.inView = entry.isIntersecting ? 'true' : 'false';
          });
        },
        { threshold: ANIMATION_CONFIG.observer.visibilityThreshold }
      );
      document.querySelectorAll<HTMLElement>('main section[id]').forEach((section) => {
        visibilityObserver?.observe(section);
      });

      if (media.matches) return;

      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting || animatedElements.has(entry.target)) return;
            animatedElements.add(entry.target);
            observer?.unobserve(entry.target);

            if (entry.target.classList.contains('flow-heading')) {
              entry.target.querySelectorAll<HTMLElement>('.flow-heading-line').forEach((line, index) => {
                const lineAnimation = line.animate(
                  [
                    {
                      opacity: 0,
                      transform: `translateY(${ANIMATION_CONFIG.distance.headingY}px)`,
                      filter: `blur(${ANIMATION_CONFIG.distance.headingBlurPx}px)`,
                    },
                    { opacity: 1, transform: 'translateY(0)', filter: 'blur(0)' },
                  ],
                  {
                    duration: ANIMATION_CONFIG.duration.headingMs,
                    delay: index * ANIMATION_CONFIG.stagger.headingLineMs,
                    easing: ANIMATION_CONFIG.easing.smooth,
                    fill: 'both',
                  }
                );
                animations.add(lineAnimation);
                lineAnimation.onfinish = () => animations.delete(lineAnimation);
              });
              return;
            }

            const animation = entry.target.animate(
              [
                { opacity: 0.2, transform: `translateY(${ANIMATION_CONFIG.distance.entranceY}px)` },
                { opacity: 1, transform: 'translateY(0)' },
              ],
              {
                duration: ANIMATION_CONFIG.duration.entranceMs,
                delay: entry.target.matches(DELAYED_INTRO_SELECTOR)
                  ? ANIMATION_CONFIG.stagger.introParagraphDelayMs
                  : 0,
                easing: ANIMATION_CONFIG.easing.smooth,
                fill: 'both',
              }
            );
            animations.add(animation);
            animation.onfinish = () => animations.delete(animation);
          });
        },
        {
          rootMargin: ANIMATION_CONFIG.observer.motionRootMargin,
          threshold: ANIMATION_CONFIG.observer.motionThreshold,
        }
      );

      document.querySelectorAll(ENTRANCE_SELECTORS).forEach((element) => observer?.observe(element));
    };

    syncDocumentVisibility();
    start();
    document.addEventListener('visibilitychange', syncDocumentVisibility);
    media.addEventListener('change', start);

    return () => {
      reset();
      document.documentElement.classList.remove('page-hidden');
      document.removeEventListener('visibilitychange', syncDocumentVisibility);
      media.removeEventListener('change', start);
    };
  }, []);
}
