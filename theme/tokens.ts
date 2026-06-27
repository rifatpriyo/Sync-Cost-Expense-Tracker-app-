/**
 * Non-color design tokens: spacing, radii, typography scale, shadows, timings.
 * These are theme-independent (shared between light & dark).
 */
import { Platform, TextStyle, ViewStyle } from 'react-native';

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
} as const;

export const radius = {
  sm: 10,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 28,
  pill: 999,
} as const;

// Inter font family names (registered in theme/fonts via @expo-google-fonts/inter).
export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  extrabold: 'Inter_800ExtraBold',
} as const;

// Typography scale. Each returns a partial TextStyle (color applied by callers).
export const type = {
  display: { fontFamily: fonts.extrabold, fontSize: 40, lineHeight: 46, letterSpacing: -1 },
  h1: { fontFamily: fonts.bold, fontSize: 30, lineHeight: 36, letterSpacing: -0.6 },
  h2: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 30, letterSpacing: -0.4 },
  h3: { fontFamily: fonts.semibold, fontSize: 19, lineHeight: 25, letterSpacing: -0.2 },
  title: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 23 },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 21 },
  bodyMedium: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 21 },
  label: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 16 },
  tiny: { fontFamily: fonts.medium, fontSize: 11, lineHeight: 14 },
} satisfies Record<string, TextStyle>;

// Animation timings / springs (snappy, tactile).
export const motion = {
  fast: 180,
  base: 260,
  slow: 360,
  spring: { damping: 18, stiffness: 220, mass: 0.9 },
  springSoft: { damping: 20, stiffness: 160, mass: 1 },
  springBouncy: { damping: 12, stiffness: 240, mass: 0.8 },
} as const;

/**
 * Soft neumorphic shadow presets. `color` is the theme shadow color.
 * On Android only elevation is honored, so we keep elevation modest.
 */
export const makeShadow = (
  color: string,
  level: 'sm' | 'md' | 'lg' | 'xl' = 'md',
): ViewStyle => {
  const presets = {
    sm: { radius: 8, opacity: 0.06, y: 2, elevation: 2 },
    md: { radius: 18, opacity: 0.08, y: 6, elevation: 5 },
    lg: { radius: 28, opacity: 0.1, y: 12, elevation: 9 },
    xl: { radius: 40, opacity: 0.16, y: 18, elevation: 14 },
  } as const;
  const p = presets[level];
  return {
    shadowColor: color,
    shadowOffset: { width: 0, height: p.y },
    shadowOpacity: Platform.OS === 'ios' ? p.opacity : p.opacity * 1.4,
    shadowRadius: p.radius,
    elevation: p.elevation,
  };
};

export const hitSlop = { top: 10, bottom: 10, left: 10, right: 10 } as const;
