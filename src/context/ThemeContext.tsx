import React, { createContext, useContext, useMemo, useState } from 'react';
import { ThemeMode } from '../types/game';

export interface ThemeColors {
  background: string;
  surface: string;
  text: string;
  mutedText: string;
  primary: string;
  secondary: string;
  border: string;
  buttonText: string;
  danger: string;
}

const LIGHT_COLORS: ThemeColors = {
  background: '#f5f6f8',
  surface: '#ffffff',
  text: '#1c1e21',
  mutedText: '#555b66',
  primary: '#2e6f40',
  secondary: '#6c757d',
  border: '#d0d5dd',
  buttonText: '#ffffff',
  danger: '#c62828',
};

const DARK_COLORS: ThemeColors = {
  background: '#121518',
  surface: '#1e2328',
  text: '#f1f3f5',
  mutedText: '#a6b0bc',
  primary: '#4caf50',
  secondary: '#495057',
  border: '#343b42',
  buttonText: '#ffffff',
  danger: '#ef5350',
};

interface ThemeContextValue {
  mode: ThemeMode;
  colors: ThemeColors;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>('light');

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      colors: mode === 'dark' ? DARK_COLORS : LIGHT_COLORS,
      toggleTheme: () => setMode((prev) => (prev === 'light' ? 'dark' : 'light')),
    }),
    [mode]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}