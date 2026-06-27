import React from 'react';
import { View } from 'react-native';
import { PieChart } from 'react-native-gifted-charts';

import { AppText } from '@/components/ui/AppText';
import type { CategoryTotal } from '@/db';
import { formatCompact } from '@/lib/currency';
import { useTheme } from '@/theme';

export type CategoryDonutProps = {
  slices: CategoryTotal[];
  total: number;
  currency: string;
  radius?: number;
};

/** Donut chart of spending-by-category with a total in the center. */
export function CategoryDonut({ slices, total, currency, radius = 90 }: CategoryDonutProps) {
  const theme = useTheme();

  const data = slices.map((s) => ({ value: s.total, color: s.category_color }));

  return (
    <PieChart
      data={data.length ? data : [{ value: 1, color: theme.colors.fillStrong }]}
      donut
      radius={radius}
      innerRadius={radius * 0.64}
      innerCircleColor={theme.colors.card}
      isAnimated
      animationDuration={700}
      centerLabelComponent={() => (
        <View style={{ alignItems: 'center' }}>
          <AppText variant="caption" color="textMuted">
            Total
          </AppText>
          <AppText variant="h3">{formatCompact(total, currency)}</AppText>
        </View>
      )}
    />
  );
}
