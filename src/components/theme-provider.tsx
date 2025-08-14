
"use client";

import React, { createContext, useState, useMemo, useEffect, useContext } from 'react';
import { themes, type Theme } from '@/lib/themes';

interface ThemeProviderState {
  theme: string;
  setTheme: (themeName: string) => void;
  currentTheme: Theme | undefined;
}

export const ThemeProviderContext = createContext<ThemeProviderState>({
  theme: 'minimal-nav',
  setTheme: () => null,
  currentTheme: themes.find(t => t.name === 'minimal-nav'),
});

export function ThemeProvider({
  children,
  defaultTheme = 'minimal-nav',
  storageKey = 'vite-ui-theme',
}: {
  children: React.ReactNode;
  defaultTheme?: string;
  storageKey?: string;
}) {
  const [theme, setTheme] = useState<string>(() => {
    if (typeof window === 'undefined') {
      return defaultTheme;
    }
    return localStorage.getItem(storageKey) || defaultTheme;
  });

  const currentTheme = useMemo(() => themes.find(t => t.name === theme), [theme]);

  useEffect(() => {
    const root = window.document.documentElement;

    root.classList.remove(...themes.map(t => t.name));
    
    if (currentTheme) {
      root.classList.add(theme);
      Object.entries(currentTheme.cssVars).forEach(([key, value]) => {
        root.style.setProperty(key, value);
      });
    }

  }, [theme, currentTheme]);

  const value = {
    theme,
    setTheme: (themeName: string) => {
      localStorage.setItem(storageKey, themeName);
      setTheme(themeName);
    },
    currentTheme,
  };

  return (
    <ThemeProviderContext.Provider value={value}>
      {children}
    </ThemeProviderContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext);

  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }

  return context;
};
