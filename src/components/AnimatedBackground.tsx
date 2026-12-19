import { Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export function AnimatedBackground({ pauseControl = false }: { pauseControl?: boolean }) {
  const backgroundRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const background = backgroundRef.current;
    if (!background || typeof IntersectionObserver === 'undefined') return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;

    const sync = () => {
      background.classList.toggle('is-running', visible && !document.hidden && !motion.matches && !paused);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const handlePageShow = () => {
      const rect = background.getBoundingClientRect();
      visible = rect.bottom > 0 && rect.top < window.innerHeight;
      sync();
    };
    observer.observe(background);
    handlePageShow();
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', sync);
    window.addEventListener('pageshow', handlePageShow);
    window.addEventListener('pedit:scroll-restored', handlePageShow);
    return () => {
      observer.disconnect();
      background.classList.remove('is-running');
      document.removeEventListener('visibilitychange', sync);
      motion.removeEventListener('change', sync);
      window.removeEventListener('pageshow', handlePageShow);
      window.removeEventListener('pedit:scroll-restored', handlePageShow);
    };
  }, [paused]);

  return (
    <>
      <div ref={backgroundRef} className="hero-background animated-background" aria-hidden="true">
        <div className="hero-aurora" />
        <div className="hero-aurora-secondary" />
        <div className="hero-light-sheen" />
      </div>
      {pauseControl && (
        <button
          type="button"
          className="ambient-motion-toggle"
          aria-label={paused ? 'Resume ambient background motion' : 'Pause ambient background motion'}
          aria-pressed={paused}
          onClick={() => setPaused(current => !current)}
        >
          {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
        </button>
      )}
    </>
  );
}
