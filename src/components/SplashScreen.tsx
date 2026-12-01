import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ANIMATION_CONFIG, REDUCED_MOTION_QUERY } from '../config/animation';
import './SplashScreen.css';

export const SplashScreen = ({ onComplete }: { onComplete: () => void }) => {
  const [isVisible, setIsVisible] = useState(true);
  const [isMobile, setIsMobile] = useState(() => {
    return typeof window !== 'undefined' && window.innerWidth <= 768 && window.innerHeight > window.innerWidth;
  });
  const [hasMobileVideo, setHasMobileVideo] = useState(false);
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

    // Auto-detect if a dedicated 9:16 vertical video exists at public/Intro-Mobile.mp4
    fetch('/Intro-Mobile.mp4', { method: 'HEAD' })
      .then((res) => {
        if (res.ok) setHasMobileVideo(true);
      })
      .catch(() => {
        // Fallback to standard video
      });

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

  const isDedicatedMobile = isMobile && hasMobileVideo;
  const currentVideoSrc = isDedicatedMobile ? '/Intro-Mobile.mp4' : '/Intro.mp4';

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: ANIMATION_CONFIG.splash.exitDurationSec, ease: 'easeInOut' }}
          className="splash-container"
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
            onError={handleVideoEnd}
            className={isDedicatedMobile ? 'splash-video-mobile-full' : 'splash-video'}
          />

          {/* Feather overlay for landscape video on mobile */}
          {!isDedicatedMobile && <div className="splash-feather-overlay" />}

          {/* Skip intro button */}
          <button
            type="button"
            onClick={handleVideoEnd}
            className="splash-skip-btn"
          >
            Skip intro
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
