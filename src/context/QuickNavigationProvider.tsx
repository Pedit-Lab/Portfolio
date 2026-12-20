import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { QuickNavigationContext } from './QuickNavigationContext';

const MIN_NAVIGATION_DURATION_MS = 850;
const MAX_NAVIGATION_DURATION_MS = 1500;
const easeInOutQuart = (t: number) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2);

export function QuickNavigationProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [overlayRun, setOverlayRun] = useState<{
    id: number;
    direction: 'up' | 'down';
    durationMs: number;
  } | null>(null);
  const animationCancelRef = useRef<(() => void) | null>(null);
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
    animationCancelRef.current?.();
    animationCancelRef.current = null;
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

  const cancelForScrollbarDrag = useCallback(() => {
    cancelForUserInput();
  }, [cancelForUserInput]);

  const listenForUserInput = useCallback(() => {
    if (removeUserInputListenersRef.current) return;
    window.addEventListener('wheel', cancelForUserInput, { passive: true });
    window.addEventListener('touchstart', cancelForUserInput, { passive: true });
    window.addEventListener('touchmove', cancelForUserInput, { passive: true });
    window.addEventListener('keydown', cancelForScrollKey);
    window.addEventListener('pointerdown', cancelForScrollbarDrag, { passive: true });
    removeUserInputListenersRef.current = () => {
      window.removeEventListener('wheel', cancelForUserInput);
      window.removeEventListener('touchstart', cancelForUserInput);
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

    const computeDestination = () => {
      if (!target) return 0;

      const header = document.querySelector<HTMLElement>('.premium-header');
      if (window.innerWidth <= 767) {
        if (sectionId === 'hero') return 0;
        const cssOffset = Number.parseFloat(
          window.getComputedStyle(document.documentElement).getPropertyValue('--section-scroll-offset')
        );
        const mobileOffset = header
          ? Math.ceil(header.getBoundingClientRect().bottom)
          : (Number.isFinite(cssOffset) && cssOffset > 0 ? Math.ceil(cssOffset) : 74);
        const targetTop = target.getBoundingClientRect().top + window.scrollY - mobileOffset;
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        return Math.max(0, Math.min(targetTop, maxScroll));
      }

      const headerTop = header ? Number.parseFloat(window.getComputedStyle(header).top) : 0;
      const headerOffset = Number.isFinite(headerTop)
        ? Math.ceil(headerTop)
        : header ? header.offsetTop : 0;
      const targetTop = target.getBoundingClientRect().top + window.scrollY - headerOffset;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      return Math.max(0, Math.min(targetTop, maxScroll));
    };
    const destination = computeDestination();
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

    const durationMs = Math.min(
      MAX_NAVIGATION_DURATION_MS,
      Math.max(MIN_NAVIGATION_DURATION_MS, Math.round(Math.abs(distance) * 0.15 + 750)),
    );

    if (showOverlay && Math.abs(distance) > 16) {
      setOverlayRun({
        id: ++nextOverlayIdRef.current,
        direction: distance > 0 ? 'down' : 'up',
        durationMs,
      });
    }

    const rootStyle = document.documentElement.style;
    const prevScrollBehavior = rootStyle.scrollBehavior;
    rootStyle.scrollBehavior = 'auto';

    let cancelled = false;
    let rafId = 0;
    const startTime = performance.now();

    const cancel = () => {
      if (cancelled) return;
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      rootStyle.scrollBehavior = prevScrollBehavior;
    };
    animationCancelRef.current = cancel;

    const step = (now: number) => {
      if (cancelled) return;
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = easeInOutQuart(progress);
      window.scrollTo(0, start + distance * eased);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        window.scrollTo(0, destination);
        rootStyle.scrollBehavior = prevScrollBehavior;
        animationCancelRef.current = null;
        removeUserInputListenersRef.current?.();
        removeUserInputListenersRef.current = null;
        setOverlayRun(null);
      }
    };
    rafId = window.requestAnimationFrame(step);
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

    pendingTargetRef.current = null;
    listenForUserInput();
    const nextHash = `#${sectionId}`;
    if (location.search !== '' || location.hash !== nextHash) {
      navigate(
        { pathname: '/', search: '', hash: nextHash },
        { replace: true, state: { __peditNavHandled: nextHash } },
      );
    }
    scheduleStart(sectionId, false);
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
