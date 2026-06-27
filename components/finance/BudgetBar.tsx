import React from 'react';
import { View, ViewStyle } from 'react-native';

import { useTheme } from '@/theme';

/** Returns a status + bar color for a spent/budget ratio. */
export function budgetStatus(ratio: number, theme: ReturnType<typeof useTheme>) {
  if (ratio >= 1) return { status: 'over' as const, color: theme.signal.expense };
  if (ratio >= 0.8) return { status: 'near' as const, color: '#F5A623' };
  return { status: 'ok' as const, color: theme.accent.from };
}

export type BudgetBarProps = {
  spent: number;
  budget: number;
  /** Override the fill color (otherwise derived from status). */
  color?: string;
  height?: number;
  style?: ViewStyle;
};

/** Thin progress bar that turns amber near budget and red when over. */
export function BudgetBar({ spent, budget, color, height = 6, style }: BudgetBarProps) {
  const theme = useTheme();
  const ratio = budget > 0 ? spent / budget : 0;
  const { color: statusColor } = budgetStatus(ratio, theme);
  const fill = color ?? statusColor;
  return (
    <View
      style={[
        {
          height,
          borderRadius: height / 2,
          backgroundColor: theme.colors.fill,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      <View
        style={{
          width: `${Math.min(100, Math.max(2, ratio * 100))}%`,
          height: '100%',
          borderRadius: height / 2,
          backgroundColor: fill,
        }}
      />
    </View>
  );
}
