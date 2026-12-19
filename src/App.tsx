import { lazy, Suspense, useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { QuickNavigationProvider } from './context/QuickNavigationProvider';
import { QuickNavigationOverlay } from './components/QuickNavigationOverlay';
import { FloatingControls } from './components/FloatingControls';
import { SplashScreen } from './components/SplashScreen';

const loadPortfolio = () => import('./pages/PortfolioPage');
const PortfolioPage = lazy(loadPortfolio);
const PricingPage = lazy(() => import('./pages/PricingPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

const SPLASH_SESSION_KEY = 'pedit_intro_shown';
let splashHandledInMemory = false;

function isBackForwardNavigation(): boolean {
  if (typeof performance === 'undefined') return false;
  const entry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  return entry?.type === 'back_forward';
}

function wasSplashShownInSession(): boolean {
  if (splashHandledInMemory) return true;
  try {
    return typeof sessionStorage !== 'undefined' && sessionStorage.getItem(SPLASH_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function markSplashHandled() {
  splashHandledInMemory = true;
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
    }
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

function preparePortfolio() {
  void loadPortfolio().catch(() => {
    // The route loader handles a failed speculative request when the page is opened.
  });
}

export default function App() {
  // Intro video only plays on a genuine first visit to root home without hash deep-links
  const [playedInitialSplash] = useState(() => {
    if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (isBackForwardNavigation() || wasSplashShownInSession()) return false;
    return window.location.pathname === '/' && !window.location.hash;
  });
  const [showSplash, setShowSplash] = useState(playedInitialSplash);
  const [fastRevealHome, setFastRevealHome] = useState(() => !playedInitialSplash);

  useEffect(() => {
    if (playedInitialSplash) {
      markSplashHandled();
    }
  }, [playedInitialSplash]);

  return (
    <ThemeProvider>
      <QuickNavigationProvider>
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
                      onFirstRevealDone={() => setFastRevealHome(true)}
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
