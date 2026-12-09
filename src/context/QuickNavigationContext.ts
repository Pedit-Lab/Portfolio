import { createContext } from 'react';

export interface OverlayRun {
  id: number;
  direction: 'up' | 'down';
}

export interface QuickNavigationContextValue {
  navigateToSection: (sectionId: string) => void;
  startPendingNavigation: () => boolean;
  overlayRun: OverlayRun | null;
}

export const QuickNavigationContext = createContext<QuickNavigationContextValue | null>(null);
