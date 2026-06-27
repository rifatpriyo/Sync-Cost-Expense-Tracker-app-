import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';

import { useThemeStore } from '@/store/useThemeStore';
import {
  accent,
  cardDark,
  ColorScheme,
  darkColors,
  lightColors,
  signal,
} from './colors';
import { fonts, hitSlop, makeShadow, motion, radius, spacing, type } from './tokens';

export type Theme = {
  dark: boolean;
  colors: ColorScheme;
  accent: typeof accent;
  signal: typeof signal;
  cardDark: typeof cardDark;
  spacing: typeof spacing;
  radius: typeof radius;
  type: typeof type;
  fonts: typeof fonts;
  motion: typeof motion;
  hitSlop: typeof hitSlop;
  shadow: (level?: 'sm' | 'md' | 'lg' | 'xl') => ReturnType<typeof makeShadow>;
};

const ThemeContext = createContext<Theme | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const mode = useThemeStore((s) => s.mode);
  const systemScheme = useColorScheme();

  const isDark = mode === 'system' ? systemScheme === 'dark' : mode === 'dark';

  const theme = useMemo<Theme>(() => {
    const colors = isDark ? darkColors : lightColors;
    return {
      dark: isDark,
      colors,
      accent,
      signal,
      cardDark,
      spacing,
      radius,
      type,
      fonts,
      motion,
      hitSlop,
      shadow: (level: 'sm' | 'md' | 'lg' | 'xl' = 'md') => makeShadow(colors.shadow, level),
    };
  }, [isDark]);

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
}
