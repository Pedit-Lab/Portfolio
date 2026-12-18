import { lazy, Suspense, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { QuickNavigationProvider } from './context/QuickNavigationProvider';
import { QuickNavigationOverlay } from './components/QuickNavigationOverlay';
import { FloatingControls } from './components/FloatingControls';
import { SplashScreen } from './components/SplashScreen';

const loadPortfolio = () => import('./pages/PortfolioPage');
const PortfolioPage = lazy(loadPortfolio);
const PricingPage = lazy(() => import('./pages/PricingPage'));

function preparePortfolio() {
  void loadPortfolio().catch(() => {
    // The route loader handles a failed speculative request when the page is opened.
  });
}

export default function App() {
  // Intro video only plays on root home page without hash deep-links
  const [showSplash, setShowSplash] = useState(() => {
    if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return window.location.pathname === '/' && !window.location.hash;
  });

  return (
    <ThemeProvider>
      <QuickNavigationProvider>
        {showSplash && <SplashScreen onPlaying={preparePortfolio} onComplete={() => setShowSplash(false)} />}

        {/* Portfolio mounts once the intro finishes so the Hero reveal begins cleanly from frame 1 */}
        {!showSplash && (
          <Suspense fallback={null}>
            <div>
              <Routes>
                <Route path="/" element={<PortfolioPage />} />
                <Route path="/pricing" element={<PricingPage />} />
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
