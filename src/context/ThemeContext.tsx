/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';

export type Theme = 'light' | 'dark';
export type AccentColor = 'royal-indigo' | 'emerald-oasis' | 'cyber-rose' | 'desert-sunset';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  accent: AccentColor;
  setAccent: (accent: AccentColor) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('wander-theme');
    return (saved as Theme) || 'light';
  });

  const [accent, setAccentState] = useState<AccentColor>(() => {
    const saved = localStorage.getItem('wander-accent');
    return (saved as AccentColor) || 'royal-indigo';
  });

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      localStorage.setItem('wander-theme', next);
      return next;
    });
  };

  const setAccent = (color: AccentColor) => {
    setAccentState(color);
    localStorage.setItem('wander-accent', color);
  };

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    const root = window.document.documentElement;
    const palettes: Record<AccentColor, Record<string, string>> = {
      'royal-indigo': {
        '--primary-50': '#f5f3ff',
        '--primary-100': '#ede9fe',
        '--primary-200': '#ddd6fe',
        '--primary-500': '#6366f1',
        '--primary-600': '#4f46e5',
        '--primary-700': '#4338ca',
      },
      'emerald-oasis': {
        '--primary-50': '#f0fdf4',
        '--primary-100': '#dcfce7',
        '--primary-200': '#bbf7d0',
        '--primary-500': '#10b981',
        '--primary-600': '#059669',
        '--primary-700': '#047857',
      },
      'cyber-rose': {
        '--primary-50': '#fff1f2',
        '--primary-100': '#ffe4e6',
        '--primary-200': '#fecdd3',
        '--primary-500': '#f43f5e',
        '--primary-600': '#e11d48',
        '--primary-700': '#be123c',
      },
      'desert-sunset': {
        '--primary-50': '#fffbeb',
        '--primary-100': '#fef3c7',
        '--primary-200': '#fde68a',
        '--primary-500': '#f59e0b',
        '--primary-600': '#d97706',
        '--primary-700': '#b45309',
      }
    };

    const activeVals = palettes[accent] || palettes['royal-indigo'];
    Object.entries(activeVals).forEach(([variable, value]) => {
      root.style.setProperty(variable, value as string);
    });
  }, [accent]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, accent, setAccent }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
