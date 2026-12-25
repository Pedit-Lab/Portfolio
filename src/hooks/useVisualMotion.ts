import { useEffect } from 'react';

/** Progressive enhancement: content remains visible without motion support. */
export function useVisualMotion() {
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let observer: IntersectionObserver | undefined;
    const animations = new Set<Animation>();

    // Track Home section visibility so CSS ambient loops pause offscreen.
    const observedSections = ['hero', 'about', 'services', 'student-support', 'why-us', 'products', 'impact']
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    const visibilityObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        (entry.target as HTMLElement).dataset.inView = String(entry.isIntersecting);
      });
    }, { threshold: 0.01 });
    observedSections.forEach((section) => visibilityObserver.observe(section));
    const syncTabVisibility = () => document.documentElement.classList.toggle('page-hidden', document.hidden);
    syncTabVisibility();
    document.addEventListener('visibilitychange', syncTabVisibility);
    const reset = () => {
      observer?.disconnect();
      animations.forEach(animation => animation.cancel());
      animations.clear();
    };
    const start = () => {
      reset();
      if (media.matches) return;
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          const animation = entry.target.animate([
            { opacity: 0.2, transform: 'translateY(24px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ], {
            duration: 720,
            delay: entry.target.matches('.section-intro>p') ? 420 : 0,
            easing: 'cubic-bezier(.22,1,.36,1)',
            fill: 'both',
          });
          animations.add(animation);
          animation.onfinish = () => animations.delete(animation);
        });
      }, {
        // Use the middle of the viewport as the activation zone.
        rootMargin: '-12% 0px -35% 0px',
        threshold: 0.08,
      });
      document.querySelectorAll([
        '.section-intro>div',
        '.section-intro>p',
        '.service-card',
        '.concept-project',
        '.advantage-card',
        '.metric-value',
        '.contact-grid',
      ].join(',')).forEach(element => {
        if (element.closest('#services, #why-us, #products, #impact, #faq, #cta, #contact')) return;
        observer?.observe(element);
      });
    };
    const handlePageShow = () => {
      syncTabVisibility();
      observedSections.forEach((section) => {
        const rect = section.getBoundingClientRect();
        section.dataset.inView = String(rect.bottom > 0 && rect.top < window.innerHeight);
      });
      start();
    };

    start();
    media.addEventListener('change', start);
    window.addEventListener('pageshow', handlePageShow);
    window.addEventListener('pedit:scroll-restored', handlePageShow);
    return () => {
      reset();
      media.removeEventListener('change', start);
      window.removeEventListener('pageshow', handlePageShow);
      window.removeEventListener('pedit:scroll-restored', handlePageShow);
      visibilityObserver.disconnect();
      observedSections.forEach((section) => { delete section.dataset.inView; });
      document.removeEventListener('visibilitychange', syncTabVisibility);
      document.documentElement.classList.remove('page-hidden');
    };
  }, []);
}
