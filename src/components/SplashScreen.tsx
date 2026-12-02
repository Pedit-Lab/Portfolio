import { useState, useEffect, useRef, useCallback } from 'react';
import { ANIMATION_CONFIG, REDUCED_MOTION_QUERY } from '../config/animation';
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
      }, ANIMATION_CONFIG.splash.exitDelayMs);
    },
    [onComplete]
  );

  useEffect(() => {
    const motionMedia = window.matchMedia(REDUCED_MOTION_QUERY);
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
  const currentVideoSrc = isDedicatedMobile ? '/Intro-Mobile.mp4' : '/Intro.mp4';

  return (
    <div
      className={isVisible ? 'splash-container' : 'splash-container is-exiting'}
      style={{ transitionDuration: ANIMATION_CONFIG.splash.exitDurationSec + 's' }}
    >
      {/* Ambient background glow */}
      <div className="splash-ambient-aura" />

      {/* Video: Uses Intro-Mobile.mp4 if present, else adapts Intro.mp4 */}
      <video
        key={currentVideoSrc}
        src={currentVideoSrc}
        autoPlay
        muted
        playsInline
        onEnded={handleVideoEnd}
        preload="auto"
        onPlaying={onPlaying}
        onError={() => isDedicatedMobile ? setMobileVideoFailed(true) : handleVideoEnd()}
        className={isDedicatedMobile ? 'splash-video-mobile-full' : 'splash-video'}
      />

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
