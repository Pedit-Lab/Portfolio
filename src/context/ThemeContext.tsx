import React, { createContext, useContext, useLayoutEffect, useState } from 'react';
import { getSemanticColorVariables, getThemeColors } from '../config/colors';
import type { ColorScheme, ThemeMode } from '../config/colors';

interface ThemeContextType {
  mode: ThemeMode;
  toggleTheme: () => void;
  colors: ColorScheme;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('pedit_lab_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return 'dark';
  });

  const colors = getThemeColors(mode);

  useLayoutEffect(() => {
    localStorage.setItem('pedit_lab_theme', mode);
    const root = document.documentElement;

    if (mode === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }

    Object.entries(colors).forEach(([key, value]) => {
      const cssVarName = `--color-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
      root.style.setProperty(cssVarName, value);
    });
    Object.entries(getSemanticColorVariables(colors)).forEach(([name, value]) => {
      root.style.setProperty(name, value);
    });
  }, [mode, colors]);

  const toggleTheme = () => {
    setMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <ThemeContext.Provider value={{ mode, toggleTheme, colors }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
