import { animate } from 'framer-motion';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { QuickNavigationContext } from './QuickNavigationContext';

const MIN_NAVIGATION_DURATION = 0.9;
const MAX_NAVIGATION_DURATION = 1.65;
const NAVIGATION_EASE = [0.65, 0, 0.35, 1] as const;

export function QuickNavigationProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [overlayRun, setOverlayRun] = useState<{
    id: number;
    direction: 'up' | 'down';
    durationMs: number;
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

  const cancelForScrollKey = useCallback((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target instanceof HTMLElement ? event.target : null;
    if (target && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return;
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) {
      cancelForUserInput();
    }
  }, [cancelForUserInput]);

  const cancelForScrollbarDrag = useCallback((event: PointerEvent) => {
    const root = document.documentElement;
    const verticalScrollbarVisible = window.innerWidth > root.clientWidth;
    const horizontalScrollbarVisible = window.innerHeight > root.clientHeight;
    if (
      (verticalScrollbarVisible && event.clientX >= root.clientWidth)
      || (horizontalScrollbarVisible && event.clientY >= root.clientHeight)
    ) cancelForUserInput();
  }, [cancelForUserInput]);

  const listenForUserInput = useCallback(() => {
    if (removeUserInputListenersRef.current) return;
    window.addEventListener('wheel', cancelForUserInput, { passive: true });
    window.addEventListener('touchmove', cancelForUserInput, { passive: true });
    window.addEventListener('keydown', cancelForScrollKey);
    window.addEventListener('pointerdown', cancelForScrollbarDrag, { passive: true });
    removeUserInputListenersRef.current = () => {
      window.removeEventListener('wheel', cancelForUserInput);
      window.removeEventListener('touchmove', cancelForUserInput);
      window.removeEventListener('keydown', cancelForScrollKey);
      window.removeEventListener('pointerdown', cancelForScrollbarDrag);
    };
  }, [cancelForScrollbarDrag, cancelForScrollKey, cancelForUserInput]);

  const startAnimation = useCallback((sectionId: string | null, showOverlay = true) => {
    const target = sectionId ? document.getElementById(sectionId) : null;
    if (sectionId && !target) {
      stopAnimation();
      return;
    }

    const getDestination = () => {
      if (!target) return 0;

      const header = document.querySelector<HTMLElement>('.premium-header');
      const headerTop = header ? Number.parseFloat(window.getComputedStyle(header).top) : 0;
      const headerOffset = Number.isFinite(headerTop)
        ? Math.ceil(headerTop)
        : header ? header.offsetTop : 0;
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

    const duration = Math.min(
      MAX_NAVIGATION_DURATION,
      MIN_NAVIGATION_DURATION + Math.sqrt(Math.abs(distance)) / 110,
    );

    if (showOverlay && Math.abs(distance) > 16) {
      setOverlayRun({
        id: ++nextOverlayIdRef.current,
        direction: distance > 0 ? 'down' : 'up',
        durationMs: duration * 1000,
      });
    }

    animationRef.current = animate(0, 1, {
      duration,
      ease: NAVIGATION_EASE,
      onUpdate: progress => {
        window.scrollTo({
          top: start + (getDestination() - start) * progress,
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

  const scheduleStart = useCallback((sectionId: string, clearPending: boolean, showOverlay = true) => {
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
        startAnimation(sectionId, showOverlay);
      });
    });
  }, [cancelScheduledStart, startAnimation]);

  const navigateToSection = useCallback((sectionId: string) => {
    stopAnimation();
    cancelScheduledStart();

    if (location.pathname !== '/') {
      pendingTargetRef.current = sectionId;
      navigate({ pathname: '/', search: '', hash: `#${sectionId}` });
      return;
    }

    pendingTargetRef.current = sectionId;
    listenForUserInput();
    const nextHash = `#${sectionId}`;
    if (location.search !== '' || location.hash !== nextHash) {
      navigate({ pathname: '/', search: '', hash: nextHash }, { replace: true });
    }
    scheduleStart(sectionId, true);
  }, [cancelScheduledStart, listenForUserInput, location.hash, location.pathname, location.search, navigate, scheduleStart, stopAnimation]);

  const scrollToSection = useCallback((sectionId: string) => {
    stopAnimation();
    cancelScheduledStart();
    pendingTargetRef.current = null;
    listenForUserInput();
    scheduleStart(sectionId, false, false);
  }, [cancelScheduledStart, listenForUserInput, scheduleStart, stopAnimation]);

  const scrollToTop = useCallback((showOverlay = true) => {
    stopAnimation();
    cancelScheduledStart();
    pendingTargetRef.current = null;
    listenForUserInput();
    startAnimation(null, showOverlay);
  }, [cancelScheduledStart, listenForUserInput, startAnimation, stopAnimation]);

  const startPendingNavigation = useCallback(() => {
    const sectionId = pendingTargetRef.current;
    if (!sectionId) return false;
    if (scheduledTargetRef.current === sectionId) return true;

    stopAnimation();
    listenForUserInput();
    scheduleStart(sectionId, true);
    return true;
  }, [listenForUserInput, scheduleStart, stopAnimation]);

  useEffect(() => {
    window.addEventListener('pedit:scroll-restored', cancelForUserInput);
    return () => window.removeEventListener('pedit:scroll-restored', cancelForUserInput);
  }, [cancelForUserInput]);

  useEffect(() => {
    window.addEventListener('pedit:route-exit', cancelForUserInput);
    return () => window.removeEventListener('pedit:route-exit', cancelForUserInput);
  }, [cancelForUserInput]);

  const value = useMemo(
    () => ({ navigateToSection, scrollToSection, scrollToTop, startPendingNavigation, overlayRun }),
    [navigateToSection, scrollToSection, scrollToTop, startPendingNavigation, overlayRun]
  );

  return (
    <QuickNavigationContext.Provider value={value}>
      {children}
    </QuickNavigationContext.Provider>
  );
}
