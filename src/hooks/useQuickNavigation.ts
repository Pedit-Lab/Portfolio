import { useContext } from 'react';
import { QuickNavigationContext } from '../context/QuickNavigationContext';

export function useQuickNavigation() {
  const context = useContext(QuickNavigationContext);
  if (!context) {
    throw new Error('useQuickNavigation must be used within QuickNavigationProvider');
  }
  return context;
}
