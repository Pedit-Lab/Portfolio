import type { CSSProperties } from 'react';
import { useQuickNavigation } from '../hooks/useQuickNavigation';

export function QuickNavigationOverlay() {
  const { overlayRun } = useQuickNavigation();
  if (!overlayRun) return null;

  return (
    <div
      key={overlayRun.id}
      className="quick-navigation-overlay"
      aria-hidden="true"
      style={{ '--quick-navigation-duration': `${overlayRun.durationMs}ms` } as CSSProperties}
    >
      <div
        className="quick-navigation-overlay__streaks"
        data-direction={overlayRun.direction}
      />
    </div>
  );
}
