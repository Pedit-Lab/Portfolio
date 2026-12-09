import { animate } from 'framer-motion';
import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { QuickNavigationContext } from './QuickNavigationContext';

const NAVIGATION_DURATION = 0.58;
const NAVIGATION_EASE = [0.22, 1, 0.36, 1] as const;

export function QuickNavigationProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [overlayRun, setOverlayRun] = useState<{
    id: number;
    direction: 'up' | 'down';
  } | null>(null);
  const animationRef = useRef<ReturnType<typeof animate> | null>(null);
  const pendingTargetRef = useRef<string | null>(null);
  const scheduledTargetRef = useRef<string | null>(null);
  const firstFrameRef = useRef<number | null>(null);
  const secondFrameRef = useRef<number | null>(null);
  const nextOverlayIdRef = useRef(0);
  const removeUserInputListenersRef = useRef<(() => void) | null>(null);

  const cancelScheduledStart = useCallback(() => {
    if (firstFrameRef.current !== null) window.cancelAnimationFrame(firstFrameRef.current);
    if (secondFrameRef.current !== null) window.cancelAnimationFrame(secondFrameRef.current);
    firstFrameRef.current = null;
    secondFrameRef.current = null;
    scheduledTargetRef.current = null;
  }, []);

  const stopAnimation = useCallback(() => {
    animationRef.current?.stop();
    animationRef.current = null;
    removeUserInputListenersRef.current?.();
    removeUserInputListenersRef.current = null;
    setOverlayRun(null);
  }, []);

  const cancelForUserInput = useCallback(() => {
    cancelScheduledStart();
    pendingTargetRef.current = null;
    stopAnimation();
  }, [cancelScheduledStart, stopAnimation]);

  const listenForUserInput = useCallback(() => {
    if (removeUserInputListenersRef.current) return;
    window.addEventListener('wheel', cancelForUserInput, { passive: true });
    window.addEventListener('touchmove', cancelForUserInput, { passive: true });
    removeUserInputListenersRef.current = () => {
      window.removeEventListener('wheel', cancelForUserInput);
      window.removeEventListener('touchmove', cancelForUserInput);
    };
  }, [cancelForUserInput]);

  const startAnimation = useCallback((sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) {
      stopAnimation();
      return;
    }

    const header = document.querySelector<HTMLElement>('.premium-header');
    const fallbackOffset = Number.parseFloat(
      window.getComputedStyle(document.documentElement).getPropertyValue('--section-scroll-offset')
    );
    const getDestination = () => {
      const headerOffset = header
        ? header.getBoundingClientRect().bottom
        : Number.isFinite(fallbackOffset) ? fallbackOffset : 0;
      const targetTop = target.getBoundingClientRect().top + window.scrollY - headerOffset;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      return Math.max(0, Math.min(targetTop, maxScroll));
    };
    const destination = getDestination();
    const start = window.scrollY;
    const distance = destination - start;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      stopAnimation();
      window.scrollTo({ top: destination, left: 0, behavior: 'instant' });
      return;
    }

    if (Math.abs(distance) < 1) {
      stopAnimation();
      return;
    }

    if (Math.abs(distance) > 16) {
      setOverlayRun({
        id: ++nextOverlayIdRef.current,
        direction: distance > 0 ? 'down' : 'up',
      });
    }

    animationRef.current = animate(0, 1, {
      duration: NAVIGATION_DURATION,
      ease: NAVIGATION_EASE,
      onUpdate: progress => {
        window.scrollTo({
          top: start + distance * progress,
          left: 0,
          behavior: 'instant',
        });
      },
      onComplete: () => {
        window.scrollTo({ top: getDestination(), left: 0, behavior: 'instant' });
        animationRef.current = null;
        removeUserInputListenersRef.current?.();
        removeUserInputListenersRef.current = null;
        setOverlayRun(null);
      },
    });
  }, [stopAnimation]);

  const scheduleStart = useCallback((sectionId: string, clearPending: boolean) => {
    cancelScheduledStart();
    scheduledTargetRef.current = sectionId;
    firstFrameRef.current = window.requestAnimationFrame(() => {
      firstFrameRef.current = null;
      secondFrameRef.current = window.requestAnimationFrame(() => {
        secondFrameRef.current = null;
        if (scheduledTargetRef.current !== sectionId) return;

        scheduledTargetRef.current = null;
        if (clearPending && pendingTargetRef.current === sectionId) {
          pendingTargetRef.current = null;
        }
        startAnimation(sectionId);
      });
    });
  }, [cancelScheduledStart, startAnimation]);

  const navigateToSection = useCallback((sectionId: string) => {
    stopAnimation();
    cancelScheduledStart();

    if (location.pathname !== '/') {
      pendingTargetRef.current = sectionId;
      navigate({ pathname: '/', hash: `#${sectionId}` });
      return;
    }

    pendingTargetRef.current = null;
    listenForUserInput();
    window.history.replaceState(
      window.history.state,
      '',
      `${window.location.pathname}${window.location.search}#${sectionId}`
    );
    scheduleStart(sectionId, false);
  }, [cancelScheduledStart, listenForUserInput, location.pathname, navigate, scheduleStart, stopAnimation]);

  const startPendingNavigation = useCallback(() => {
    const sectionId = pendingTargetRef.current;
    if (!sectionId) return false;
    if (scheduledTargetRef.current === sectionId) return true;

    stopAnimation();
    listenForUserInput();
    scheduleStart(sectionId, true);
    return true;
  }, [listenForUserInput, scheduleStart, stopAnimation]);

  const value = useMemo(
    () => ({ navigateToSection, startPendingNavigation, overlayRun }),
    [navigateToSection, startPendingNavigation, overlayRun]
  );

  return (
    <QuickNavigationContext.Provider value={value}>
      {children}
    </QuickNavigationContext.Provider>
  );
}
