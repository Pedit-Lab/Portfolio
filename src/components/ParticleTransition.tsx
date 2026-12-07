import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export interface ParticleTransitionHandle {
  triggerTransition: (direction: 'up' | 'down') => void;
}

export const ParticleTransition = forwardRef<ParticleTransitionHandle>((_, ref) => {
  const auraRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<Animation | null>(null);

  useImperativeHandle(ref, () => ({
    triggerTransition(direction) {
      const aura = auraRef.current;
      if (!aura?.animate || document.hidden || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      animationRef.current?.cancel();
      const from = direction === 'down' ? 18 : -18;
      animationRef.current = aura.animate([
        { opacity: 0, transform: `translateY(${from}px)` },
        { opacity: 1, offset: 0.35 },
        { opacity: 0, transform: `translateY(${-from}px)` },
      ], { duration: 480, easing: 'cubic-bezier(.22,1,.36,1)' });
    },
  }), []);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const cancelIfPaused = () => {
      if (motion.matches || document.hidden) animationRef.current?.cancel();
    };
    motion.addEventListener('change', cancelIfPaused);
    document.addEventListener('visibilitychange', cancelIfPaused);
    return () => {
      animationRef.current?.cancel();
      motion.removeEventListener('change', cancelIfPaused);
      document.removeEventListener('visibilitychange', cancelIfPaused);
    };
  }, []);

  return <div ref={auraRef} className="particle-blue-ambient-aura" aria-hidden="true" />;
});

ParticleTransition.displayName = 'ParticleTransition';
