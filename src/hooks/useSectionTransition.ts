import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import type { ParticleTransitionHandle } from '../components/ParticleTransition';

interface UseSectionTransitionOptions {
  particleRef: React.RefObject<ParticleTransitionHandle | null>;
  activeSection: string;
}

const sectionsWithOwnEntrance = new Set(['hero', 'about', 'faq', 'cta', 'contact']);

export function useSectionTransition({ particleRef, activeSection }: UseSectionTransitionOptions) {
  const previousSection = useRef(activeSection);

  // Native scrolling updates the active section. Only explicit navigation clicks animate.
  useEffect(() => {
    previousSection.current = activeSection;
  }, [activeSection]);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let transition: gsap.core.Timeline | undefined;
    let lastTransition = 0;

    const cancelTransition = () => {
      transition?.revert();
      transition = undefined;
    };
    const cancelIfPaused = () => {
      if (motion.matches || document.hidden) cancelTransition();
    };

    const handleNavClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href]');
      if (!link || link.origin !== location.origin || link.pathname !== location.pathname) return;
      const targetId = link.hash.slice(1);
      const fromId = previousSection.current;
      if (!targetId || targetId === fromId) return;

      const sections = [...document.querySelectorAll<HTMLElement>('.portfolio-main > section[id]')];
      const incomingIndex = sections.findIndex(section => section.id === targetId);
      const outgoingIndex = sections.findIndex(section => section.id === fromId);
      if (incomingIndex < 0 || outgoingIndex < 0) return;

      previousSection.current = targetId;
      cancelTransition();
      const now = performance.now();
      if (motion.matches || document.hidden || sectionsWithOwnEntrance.has(targetId) || now - lastTransition < 300) return;

      const incoming = sections[incomingIndex].querySelector(':scope > .container-custom');
      const outgoing = sections[outgoingIndex].querySelector(':scope > .container-custom');
      if (!incoming) return;

      const down = incomingIndex > outgoingIndex;
      lastTransition = now;
      if (window.innerWidth >= 768) particleRef.current?.triggerTransition(down ? 'down' : 'up');

      const timeline = gsap.timeline({
        onComplete: () => {
          if (transition === timeline) cancelTransition();
        },
      });
      transition = timeline;
      timeline.fromTo(incoming, { opacity: 0.9, y: down ? 8 : -8 }, {
        opacity: 1, y: 0, duration: 0.38, ease: 'power2.out',
      }, 0);
      if (outgoing && !sectionsWithOwnEntrance.has(fromId)) {
        timeline.to(outgoing, { opacity: 0.86, duration: 0.14, repeat: 1, yoyo: true }, 0);
      }
    };

    document.addEventListener('click', handleNavClick, { capture: true });
    document.addEventListener('visibilitychange', cancelIfPaused);
    motion.addEventListener('change', cancelIfPaused);
    window.addEventListener('pagehide', cancelTransition);
    window.addEventListener('pageshow', cancelTransition);
    window.addEventListener('pedit:scroll-restored', cancelTransition);
    return () => {
      cancelTransition();
      document.removeEventListener('click', handleNavClick, { capture: true });
      document.removeEventListener('visibilitychange', cancelIfPaused);
      motion.removeEventListener('change', cancelIfPaused);
      window.removeEventListener('pagehide', cancelTransition);
      window.removeEventListener('pageshow', cancelTransition);
      window.removeEventListener('pedit:scroll-restored', cancelTransition);
    };
  }, [particleRef]);
}
