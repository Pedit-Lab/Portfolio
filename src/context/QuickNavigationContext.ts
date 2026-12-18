import { createContext } from 'react';

export interface OverlayRun {
  id: number;
  direction: 'up' | 'down';
  durationMs: number;
}

export interface QuickNavigationContextValue {
  navigateToSection: (sectionId: string) => void;
  scrollToSection: (sectionId: string) => void;
  scrollToTop: (showOverlay?: boolean) => void;
  startPendingNavigation: () => boolean;
  overlayRun: OverlayRun | null;
}

export const QuickNavigationContext = createContext<QuickNavigationContextValue | null>(null);
