import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import type { ParticleTransitionHandle } from '../components/ParticleTransition';
import { ANIMATION_CONFIG, prefersReducedMotion } from '../config/animation';

interface UseSectionTransitionOptions {
  particleRef: React.RefObject<ParticleTransitionHandle | null>;
  activeSection: string;
  onSectionChange?: (sectionId: string) => void;
}

/**
 * Coordinates 3D particle dissolve transitions between existing sections.
 * Automatically identifies all sections under <main> dynamically.
 */
export function useSectionTransition({
  particleRef,
  activeSection,
}: UseSectionTransitionOptions) {
  const previousSectionRef = useRef<string>(activeSection);
  const lastTransitionTimeRef = useRef<number>(0);
  const currentTimelineRef = useRef<gsap.core.Timeline | null>(null);

  const getOrderedSections = (): HTMLElement[] => {
    return Array.from(document.querySelectorAll<HTMLElement>('main section[id]'));
  };

  // Scrolling only keeps the current section reference in sync. The cinematic
  // transition is intentionally reserved for explicit navigation-link clicks.
  useEffect(() => {
    previousSectionRef.current = activeSection;
  }, [activeSection]);

  // Intercept navigation link clicks across the page for immediate transition sync
  useEffect(() => {
    const executeTransition = (fromId: string, toId: string) => {
      if (!fromId || !toId || fromId === toId) return;

      if (prefersReducedMotion()) {
        previousSectionRef.current = toId;
        return;
      }

      const sections = getOrderedSections();
      const fromIndex = sections.findIndex((s) => s.id === fromId);
      const toIndex = sections.findIndex((s) => s.id === toId);

      if (fromIndex === -1 || toIndex === -1) {
        previousSectionRef.current = toId;
        return;
      }

      // Keep the Home section free of the transition when returning to it. Leaving
      // Home is allowed so the incoming About section still gets its reveal.
      if (toId === 'hero') {
        previousSectionRef.current = toId;
        return;
      }

      const now = Date.now();
      // Cooldown prevents overlapping glitching during rapid clicks
      if (now - lastTransitionTimeRef.current < ANIMATION_CONFIG.transition.cooldownMs) {
        previousSectionRef.current = toId;
        return;
      }

      const direction: 'up' | 'down' = toIndex > fromIndex ? 'down' : 'up';
      const outgoingEl = sections[fromIndex];
      const incomingEl = sections[toIndex];

      lastTransitionTimeRef.current = now;

      // The full-screen particle wave is a desktop effect. Keep mobile section
      // changes lightweight while retaining the content reveal transition.
      if (window.innerWidth >= ANIMATION_CONFIG.transition.desktopMinWidth) {
        particleRef.current?.triggerTransition(direction);
      }

      // Cancel any previous GSAP timeline cleanly and reset props
      if (currentTimelineRef.current) {
        currentTimelineRef.current.kill();
        gsap.set(sections, { clearProps: 'opacity,filter,transform' });
      }

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set([outgoingEl, incomingEl], { clearProps: 'opacity,filter,transform' });
          currentTimelineRef.current = null;
        },
      });

      currentTimelineRef.current = tl;

      if (outgoingEl.id !== 'hero') {
        tl.to(outgoingEl, {
          opacity: 0.35,
          filter: 'blur(5px) brightness(1.28) drop-shadow(0 0 35px rgba(0, 180, 255, 0.7))',
          scale: direction === 'down' ? 0.98 : 1.02,
          duration: ANIMATION_CONFIG.duration.sectionOutSec,
          ease: ANIMATION_CONFIG.easing.gsapInOut,
        }).to(outgoingEl, {
          opacity: 1,
          filter: 'blur(0px) brightness(1) drop-shadow(0 0 0px rgba(0, 0, 0, 0))',
          scale: 1,
          duration: ANIMATION_CONFIG.duration.sectionRestoreSec,
          clearProps: 'opacity,filter,transform',
        });
      }

      tl.fromTo(
        incomingEl,
        {
          opacity: 0.38,
          filter: 'blur(6px) brightness(1.22) drop-shadow(0 0 40px rgba(0, 220, 255, 0.75))',
          scale: direction === 'down' ? 1.02 : 0.98,
        },
        {
          opacity: 1,
          filter: 'blur(0px) brightness(1) drop-shadow(0 0 0px rgba(0, 0, 0, 0))',
          scale: 1,
          duration: ANIMATION_CONFIG.duration.sectionInSec,
          ease: ANIMATION_CONFIG.easing.gsapOut,
          clearProps: 'opacity,filter,transform',
        },
        outgoingEl.id !== 'hero' ? ANIMATION_CONFIG.transition.sectionOverlapOffset : 0
      );

      previousSectionRef.current = toId;
    };

    const handleNavClick = (event: MouseEvent) => {
      const target = (event.target as HTMLElement).closest('a');
      if (!target) return;

      const href = target.getAttribute('href');
      if (!href) return;

      const match = href.match(/#([a-zA-Z0-9_-]+)$/);
      if (!match) return;

      const targetId = match[1];
      const targetSection = document.getElementById(targetId);
      if (targetSection && targetSection.tagName.toLowerCase() === 'section') {
        if (targetId !== previousSectionRef.current) {
          executeTransition(previousSectionRef.current, targetId);
        }
      }
    };

    document.addEventListener('click', handleNavClick, { capture: true });
    return () => {
      document.removeEventListener('click', handleNavClick, { capture: true });
      if (currentTimelineRef.current) {
        currentTimelineRef.current.kill();
        currentTimelineRef.current = null;
      }
      const sections = getOrderedSections();
      if (sections.length > 0) {
        gsap.set(sections, { clearProps: 'opacity,filter,transform' });
      }
    };
  }, [particleRef]);
}
