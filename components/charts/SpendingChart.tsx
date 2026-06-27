import React, { useMemo } from 'react';
import { View } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';

import { AppText } from '@/components/ui/AppText';
import type { SeriesPoint } from '@/lib/stats';
import { formatCompact, formatCurrency } from '@/lib/currency';
import { useTheme } from '@/theme';

export type SpendingChartProps = {
  data: SeriesPoint[];
  currency: string;
  width: number;
  height?: number;
};

/**
 * Smooth bezier spending line with an animated area gradient and a draggable
 * pointer + value tooltip. Draws in on mount / data change.
 */
export function SpendingChart({ data, currency, width, height = 190 }: SpendingChartProps) {
  const theme = useTheme();

  // Memoize derived chart inputs so unrelated re-renders don't rebuild the dataset.
  const { chartData, maxValue, spacing } = useMemo(() => {
    const cd = data.map((p) => ({ value: p.value, label: p.label, labelFull: p.labelFull }));
    const mv = Math.max(10, ...data.map((p) => p.value));
    const count = Math.max(1, data.length);
    return { chartData: cd, maxValue: mv, spacing: (width - 16) / count };
  }, [data, width]);

  return (
    <LineChart
      data={chartData}
      width={width}
      height={height}
      // curve + area
      curved
      areaChart
      thickness={3}
      color={theme.accent.from}
      startFillColor={theme.accent.from}
      endFillColor={theme.accent.to}
      startOpacity={0.28}
      endOpacity={0.02}
      // axes / grid (minimal, neumorphic)
      hideRules
      hideYAxisText
      yAxisThickness={0}
      xAxisThickness={0}
      hideDataPoints
      xAxisLabelTextStyle={{ color: theme.colors.textMuted, fontSize: 10, fontFamily: theme.fonts.medium }}
      spacing={spacing}
      initialSpacing={spacing * 0.6}
      endSpacing={spacing * 0.4}
      maxValue={maxValue * 1.2}
      adjustToWidth
      // draw-in animation
      isAnimated
      animateOnDataChange
      animationDuration={900}
      onDataChangeAnimationDuration={600}
      // interactive draggable pointer + tooltip
      pointerConfig={{
        pointerStripHeight: height,
        pointerStripColor: theme.colors.fillStrong,
        pointerStripWidth: 2,
        pointerColor: theme.accent.to,
        radius: 6,
        pointerLabelWidth: 110,
        pointerLabelHeight: 56,
        activatePointersOnLongPress: false,
        autoAdjustPointerLabelPosition: true,
        pointerLabelComponent: (items: any[]) => {
          const item = items?.[0];
          if (!item) return null;
          return (
            <View
              style={{
                backgroundColor: theme.dark ? '#000' : '#16161A',
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 12,
                alignItems: 'center',
              }}
            >
              <AppText variant="tiny" color="rgba(255,255,255,0.6)">
                {item.labelFull ?? item.label}
              </AppText>
              <AppText variant="label" color="#FFFFFF" style={{ marginTop: 2 }}>
                {formatCurrency(item.value, currency)}
              </AppText>
            </View>
          );
        },
      }}
      // light y reference at top-left handled by parent; show compact max
      yAxisLabelWidth={0}
      noOfSections={3}
      formatYLabel={(l: string) => formatCompact(Number(l), currency)}
    />
  );
}
