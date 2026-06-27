/**
 * Sync Cost color system.
 *
 * Two surfaces (per the reference design):
 *  - Light: off-white background with white cards (default app surface).
 *  - Dark:  near-black background; also used for the balance card & onboarding.
 *
 * The orange -> red accent gradient is shared across both themes and is the
 * single "brand" highlight (card glow, progress bars, active chart line, etc.).
 */

// Brand accent gradient (orange -> red). Used everywhere a highlight is needed.
export const accent = {
  from: '#FF8A00',
  to: '#FF3D00',
  mid: '#FF5E00',
  // a soft translucent glow used behind the balance card
  glow: 'rgba(255, 80, 0, 0.55)',
} as const;

// Semantic income/expense colors (consistent across themes).
export const signal = {
  income: '#22C58B',
  incomeSoft: 'rgba(34, 197, 139, 0.14)',
  expense: '#FF5247',
  expenseSoft: 'rgba(255, 82, 71, 0.14)',
} as const;

// The dark balance card gradient (near-black).
export const cardDark = {
  from: '#1F1F1F',
  to: '#000000',
} as const;

export type ColorScheme = {
  // surfaces
  background: string;
  card: string;
  cardAlt: string;
  surface: string;
  // text
  text: string;
  textSecondary: string;
  textMuted: string;
  textOnAccent: string;
  textOnDark: string;
  // lines / fills
  border: string;
  separator: string;
  fill: string;
  fillStrong: string;
  // controls
  pillTrack: string;
  pillActive: string;
  pillActiveText: string;
  pillInactiveText: string;
  // misc
  overlay: string;
  shadow: string;
  skeleton: string;
};

export const lightColors: ColorScheme = {
  background: '#F4F4F6',
  card: '#FFFFFF',
  cardAlt: '#FAFAFB',
  surface: '#FFFFFF',

  text: '#15151A',
  textSecondary: '#6E6E76',
  textMuted: '#9A9AA0',
  textOnAccent: '#FFFFFF',
  textOnDark: '#FFFFFF',

  border: '#ECECEF',
  separator: '#F0F0F3',
  fill: '#F1F1F4',
  fillStrong: '#E7E7EC',

  pillTrack: '#EFEFF2',
  pillActive: '#16161A',
  pillActiveText: '#FFFFFF',
  pillInactiveText: '#8A8A90',

  overlay: 'rgba(10, 10, 12, 0.45)',
  shadow: '#1A1A2E',
  skeleton: '#ECECEF',
};

export const darkColors: ColorScheme = {
  background: '#0E0E10',
  card: '#1A1A1D',
  cardAlt: '#202024',
  surface: '#161618',

  text: '#F4F4F6',
  textSecondary: '#B0B0B8',
  textMuted: '#7E7E86',
  textOnAccent: '#FFFFFF',
  textOnDark: '#FFFFFF',

  border: '#27272B',
  separator: '#232327',
  fill: '#202024',
  fillStrong: '#2A2A2F',

  pillTrack: '#202024',
  pillActive: '#FFFFFF',
  pillActiveText: '#0E0E10',
  pillInactiveText: '#8A8A90',

  overlay: 'rgba(0, 0, 0, 0.6)',
  shadow: '#000000',
  skeleton: '#222226',
};
