import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { QuickNavigationProvider } from './context/QuickNavigationProvider';
import { QuickNavigationOverlay } from './components/QuickNavigationOverlay';
import { FloatingControls } from './components/FloatingControls';
import { SplashScreen } from './components/SplashScreen';

const loadPortfolio = () => import('./pages/PortfolioPage');
const PortfolioPage = lazy(loadPortfolio);
const PricingPage = lazy(() => import('./pages/PricingPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

let splashHandledInMemory = false;

function RouteScrollRestoration() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const positions = useRef(new Map<string, number>());
  const entryPaths = useRef(new Map<string, string>());
  const currentKey = useRef(location.key);
  const currentPathname = useRef(location.pathname);
  const hasMounted = useRef(false);
  const clickedPosition = useRef<{ key: string; y: number } | null>(null);
  const clearClickedPositionTimer = useRef<number | null>(null);

  useLayoutEffect(() => {
    const entryPath = `${location.pathname}${location.search}${location.hash}`;
    entryPaths.current.set(location.key, entryPath);
    const positionStorageKey = (key: string) => {
      const entryToken = key === 'default'
        ? `default_${encodeURIComponent(entryPaths.current.get(key) ?? entryPath)}`
        : key;
      return `pedit_scroll_${entryToken}`;
    };
    const readStoredPosition = (key: string): number | undefined => {
      try {
        const stored = window.sessionStorage.getItem(positionStorageKey(key));
        if (stored === null) return undefined;
        const position = Number(stored);
        return Number.isFinite(position) && position >= 0 ? position : undefined;
      } catch {
        return undefined;
      }
    };
    const syncHistoryState = (key: string, scrollY: number, restoredKey?: string) => {
      const currentState = window.history.state;
      if (currentState?.key === key || (!currentState?.key && key === 'default')) {
        window.history.replaceState({
          ...(currentState ?? {}),
          __peditScrollY: scrollY,
          ...(restoredKey ? { __peditScrollRestoredKey: restoredKey } : {}),
        }, '');
      }
    };
    const savePosition = (key: string, scrollY: number) => {
      positions.current.set(key, scrollY);
      try {
        window.sessionStorage.setItem(positionStorageKey(key), String(scrollY));
      } catch {
        // Keep in-memory restoration available when session storage is restricted.
      }
    };

    let restoreObserver: ResizeObserver | null = null;
    let requestedRestoreY: number | null = null;
    const cancelDeferredRestore = () => {
      restoreObserver?.disconnect();
      restoreObserver = null;
      requestedRestoreY = null;
      window.removeEventListener('wheel', cancelDeferredRestore);
      window.removeEventListener('touchstart', cancelDeferredRestore);
      window.removeEventListener('pointerdown', cancelDeferredRestore);
      window.removeEventListener('keydown', cancelDeferredRestore);
    };

    const syncRestoredPosition = (writeHistoryState = true) => {
      cancelDeferredRestore();
      const state = window.history.state;
      const scrollY = positions.current.get(location.key)
        ?? readStoredPosition(location.key)
        ?? ((state?.key === location.key || (!state?.key && location.key === 'default')) && typeof state.__peditScrollY === 'number'
          ? state.__peditScrollY
          : 0);
      window.scrollTo({ top: scrollY, left: 0, behavior: 'instant' });
      if (writeHistoryState) syncHistoryState(location.key, scrollY, location.key);
      const dispatchSync = () => {
        window.dispatchEvent(new Event('pedit:scroll-restored'));
      };
      requestAnimationFrame(dispatchSync);

      if (window.scrollY + 1 >= scrollY) return;
      requestedRestoreY = scrollY;
      restoreObserver = new ResizeObserver(() => {
        if (requestedRestoreY === null) return;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        if (maxScroll + 1 < requestedRestoreY) return;
        const target = requestedRestoreY;
        cancelDeferredRestore();
        window.scrollTo({ top: target, left: 0, behavior: 'instant' });
        requestAnimationFrame(dispatchSync);
      });
      restoreObserver.observe(document.documentElement);
      if (document.body) restoreObserver.observe(document.body);
      window.addEventListener('wheel', cancelDeferredRestore, { passive: true });
      window.addEventListener('touchstart', cancelDeferredRestore, { passive: true });
      window.addEventListener('pointerdown', cancelDeferredRestore, { passive: true });
      window.addEventListener('keydown', cancelDeferredRestore);
    };

    const isInitialMount = !hasMounted.current;
    hasMounted.current = true;

    if (currentKey.current !== location.key) {
      if (navigationType !== 'POP') {
        const previousPosition = clickedPosition.current?.key === currentKey.current
          ? clickedPosition.current.y
          : window.scrollY;
        savePosition(currentKey.current, previousPosition);
      }
      clickedPosition.current = null;
      currentKey.current = location.key;
      if (currentPathname.current !== location.pathname) {
        window.dispatchEvent(new Event('pedit:route-exit'));
      }
      currentPathname.current = location.pathname;
      if (navigationType === 'POP') syncRestoredPosition();
    } else if (isInitialMount && navigationType === 'POP' && isBackForwardNavigation()) {
      syncRestoredPosition();
    }

    const handleScroll = () => {
      const clickPosition = clickedPosition.current;
      if (clickPosition?.key === currentKey.current) {
        savePosition(clickPosition.key, clickPosition.y);
        return;
      }
      savePosition(currentKey.current, window.scrollY);
    };
    const handleClick = () => {
      clickedPosition.current = { key: currentKey.current, y: window.scrollY };
      if (clearClickedPositionTimer.current !== null) {
        window.clearTimeout(clearClickedPositionTimer.current);
      }
      clearClickedPositionTimer.current = window.setTimeout(() => {
        clickedPosition.current = null;
        clearClickedPositionTimer.current = null;
      }, 1500);
    };
    const clearClickedPosition = () => {
      clickedPosition.current = null;
      if (clearClickedPositionTimer.current !== null) {
        window.clearTimeout(clearClickedPositionTimer.current);
        clearClickedPositionTimer.current = null;
      }
    };
    const handlePageHide = () => {
      savePosition(currentKey.current, window.scrollY);
      syncHistoryState(currentKey.current, window.scrollY);
    };
    const handlePageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      syncRestoredPosition(false);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('click', handleClick, true);
    window.addEventListener('wheel', clearClickedPosition, { passive: true });
    window.addEventListener('touchstart', clearClickedPosition, { passive: true });
    window.addEventListener('pointerdown', clearClickedPosition, { passive: true });
    window.addEventListener('keydown', clearClickedPosition);
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('pageshow', handlePageShow);
    return () => {
      cancelDeferredRestore();
      if (clearClickedPositionTimer.current !== null) {
        window.clearTimeout(clearClickedPositionTimer.current);
        clearClickedPositionTimer.current = null;
      }
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('click', handleClick, true);
      window.removeEventListener('wheel', clearClickedPosition);
      window.removeEventListener('touchstart', clearClickedPosition);
      window.removeEventListener('pointerdown', clearClickedPosition);
      window.removeEventListener('keydown', clearClickedPosition);
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, [location.hash, location.key, location.pathname, location.search, navigationType]);

  return null;
}

function isBackForwardNavigation(): boolean {
  if (typeof performance === 'undefined') return false;
  const entry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  return entry?.type === 'back_forward';
}

function markSplashHandled() {
  splashHandledInMemory = true;
}

function isHomeEntryPoint(pathname: string, hash: string): boolean {
  return pathname === '/' && (hash === '' || hash === '#hero');
}

function preparePortfolio() {
  void loadPortfolio().catch(() => {
    // The route loader handles a failed speculative request when the page is opened.
  });
}

export default function App() {
  const location = useLocation();
  const [playedInitialSplash] = useState(() => {
    return isHomeEntryPoint(location.pathname, location.hash)
      && !splashHandledInMemory
      && !isBackForwardNavigation();
  });
  const [showSplash, setShowSplash] = useState(playedInitialSplash);
  const [fastRevealHome, setFastRevealHome] = useState(() => !playedInitialSplash);

  useEffect(() => {
    if (location.pathname !== '/' || isBackForwardNavigation()) {
      markSplashHandled();
    }
  }, [location.pathname]);

  useEffect(() => {
    const handleRouteExit = () => {
      markSplashHandled();
      setFastRevealHome(true);
    };
    const handlePageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      markSplashHandled();
      setShowSplash(false);
      setFastRevealHome(true);
    };
    window.addEventListener('pedit:route-exit', handleRouteExit);
    window.addEventListener('pageshow', handlePageShow);
    return () => {
      window.removeEventListener('pedit:route-exit', handleRouteExit);
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, []);

  return (
    <ThemeProvider>
      <QuickNavigationProvider>
        <RouteScrollRestoration />
        {showSplash && (
          <SplashScreen
            onPlaying={preparePortfolio}
            onComplete={() => {
              markSplashHandled();
              setShowSplash(false);
            }}
          />
        )}

        {/* Portfolio mounts once the intro finishes so the Hero reveal begins cleanly from frame 1 */}
        {!showSplash && (
          <Suspense fallback={null}>
            <div>
              <Routes>
                <Route
                  path="/"
                  element={
                    <PortfolioPage
                      fastReveal={fastRevealHome}
                    />
                  }
                />
                <Route path="/pricing" element={<PricingPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </div>
            <QuickNavigationOverlay />
            <FloatingControls />
          </Suspense>
        )}
      </QuickNavigationProvider>
    </ThemeProvider>
  );
}
