import { useState, useEffect, useRef, useCallback } from 'react';
import './SplashScreen.css';

export const SplashScreen = ({ onComplete, onPlaying }: { onComplete: () => void; onPlaying: () => void }) => {
  const [isVisible, setIsVisible] = useState(true);
  const [isMobile, setIsMobile] = useState(() => {
    return typeof window !== 'undefined' && window.innerWidth <= 768 && window.innerHeight > window.innerWidth;
  });
  const [mobileVideoFailed, setMobileVideoFailed] = useState(false);
  const completedRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);

  const finishSplash = useCallback(
    (immediate = false) => {
      if (completedRef.current) return;
      completedRef.current = true;
      setIsVisible(false);

      if (immediate) {
        onComplete();
        return;
      }

      exitTimerRef.current = window.setTimeout(() => {
        exitTimerRef.current = null;
        onComplete();
      }, 800);
    },
    [onComplete]
  );

  useEffect(() => {
    const motionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionMedia.matches) {
      finishSplash(true);
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768 && window.innerHeight > window.innerWidth);
    };

    const handleMotionChange = () => {
      if (motionMedia.matches) {
        finishSplash(true);
      }
    };

    window.addEventListener('resize', handleResize);
    motionMedia.addEventListener('change', handleMotionChange);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('resize', handleResize);
      motionMedia.removeEventListener('change', handleMotionChange);
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
    };
  }, [finishSplash]);

  const handleVideoEnd = () => {
    finishSplash(false);
  };

  const isDedicatedMobile = isMobile && !mobileVideoFailed;
  const currentVideoSrc = isDedicatedMobile ? '/Intro-Mobile-opt.mp4' : '/Intro-opt.mp4';
  const currentPosterSrc = isDedicatedMobile
    ? '/visuals/intro-mobile-poster.jpg'
    : '/visuals/intro-poster.jpg';

  const handleVideoError = () => {
    if (isDedicatedMobile) {
      setMobileVideoFailed(true);
    } else {
      handleVideoEnd();
    }
  };

  return (
    <div
      className={isVisible ? 'splash-container' : 'splash-container is-exiting'}
    >
      {/* Ambient background glow */}
      <div className="splash-ambient-aura" />

      {/* Video: Uses optimized mobile video if available, else falls back to desktop */}
      <video
        key={isDedicatedMobile ? 'mobile' : 'desktop'}
        poster={currentPosterSrc}
        autoPlay
        muted
        playsInline
        onEnded={handleVideoEnd}
        preload="auto"
        onPlaying={onPlaying}
        onError={handleVideoError}
        className={isDedicatedMobile ? 'splash-video-mobile-full' : 'splash-video'}
      >
        <source src={currentVideoSrc} type="video/mp4" onError={handleVideoError} />
      </video>

      {/* Feather overlay for landscape video on mobile */}
      {!isDedicatedMobile && <div className="splash-feather-overlay" />}

      {/* Skip intro button */}
      <button
        type="button"
        onClick={handleVideoEnd}
        disabled={!isVisible}
        className="splash-skip-btn"
      >
        Skip intro
      </button>
    </div>
  );
};
