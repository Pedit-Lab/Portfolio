import { useCallback, useEffect, useRef, useState } from 'react';
import { useScroll, useSpring, useTransform } from 'framer-motion';

export function useSectionHeaderParallax() {
  const targetRef = useRef<HTMLElement | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches
  );
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ['start end', 'end start'],
  });
  const headingTarget = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    prefersReducedMotion ? [0, 0, 0] : isMobile ? [-14, 0, 14] : [-36, 0, 36]
  );
  const descriptionTarget = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    prefersReducedMotion ? [0, 0, 0] : isMobile ? [10, 0, -10] : [24, 0, -24]
  );
  const headingSpring = useSpring(headingTarget, { stiffness: 110, damping: 26, mass: 0.35 });
  const descriptionSpring = useSpring(descriptionTarget, { stiffness: 110, damping: 26, mass: 0.35 });
  const headingX = useTransform(headingSpring, value => prefersReducedMotion ? 0 : value);
  const descriptionX = useTransform(descriptionSpring, value => prefersReducedMotion ? 0 : value);
  const ref = useCallback((element: HTMLElement | null) => {
    targetRef.current = element;
  }, []);

  useEffect(() => {
    const mobileQuery = window.matchMedia('(max-width: 767px)');
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreferences = () => {
      setIsMobile(mobileQuery.matches);
      setPrefersReducedMotion(reducedMotionQuery.matches);
    };
    updatePreferences();
    mobileQuery.addEventListener('change', updatePreferences);
    reducedMotionQuery.addEventListener('change', updatePreferences);
    return () => {
      mobileQuery.removeEventListener('change', updatePreferences);
      reducedMotionQuery.removeEventListener('change', updatePreferences);
    };
  }, []);

  return { ref, headingX, descriptionX };
}
