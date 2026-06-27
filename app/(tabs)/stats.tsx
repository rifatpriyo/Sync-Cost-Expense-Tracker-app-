import { TrendingDown } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { CategoryDonut, SpendingChart } from '@/components/charts';
import {
  AnimatedNumber,
  AppText,
  Card,
  CategoryIcon,
  EmptyState,
  Screen,
  SegmentedToggle,
} from '@/components/ui';
import type { CategoryTotal } from '@/db';
import { formatCurrency } from '@/lib/currency';
import { Period } from '@/lib/date';
import {
  fetchCategoryBreakdown,
  fetchSpendingSeries,
  type SeriesPoint,
} from '@/lib/stats';
import { useFinanceStore, useSettingsStore } from '@/store';
import { useTheme } from '@/theme';

const PERIOD_LABEL: Record<Period, string> = {
  week: 'This Week',
  month: 'This Month',
  year: 'This Year',
};

export default function StatsScreen() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const currency = useSettingsStore((s) => s.currency);
  const selectedAccountId = useFinanceStore((s) => s.selectedAccountId);
  const transactions = useFinanceStore((s) => s.transactions);

  const [period, setPeriod] = useState<Period>('month');
  const [points, setPoints] = useState<SeriesPoint[]>([]);
  const [total, setTotal] = useState(0);
  const [slices, setSlices] = useState<CategoryTotal[]>([]);

  useEffect(() => {
    let alive = true;
    (async () => {
      const acc = selectedAccountId ?? undefined;
      const [series, breakdown] = await Promise.all([
        fetchSpendingSeries(period, 'expense', acc),
        fetchCategoryBreakdown(period, 'expense', acc),
      ]);
      if (!alive) return;
      setPoints(series.points);
      setTotal(series.total);
      setSlices(breakdown.slices);
    })();
    return () => {
      alive = false;
    };
  }, [period, selectedAccountId, transactions]);

  // card inner width: page padding (xl*2) + card padding (xl*2)
  const chartWidth = width - theme.spacing.xl * 4;
  const hasData = total > 0;
  const top = slices.slice(0, 5);

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: theme.spacing.xl, paddingBottom: 140 }}
      >
        {/* Header */}
        <Animated.View entering={FadeInDown.springify().damping(18)} style={{ marginTop: theme.spacing.sm }}>
          <AppText variant="h2">Statistics</AppText>
          <AppText variant="caption" color="textMuted" style={{ marginTop: 4 }}>
            {PERIOD_LABEL[period]} · Spending
          </AppText>
          <AnimatedNumber
            value={total}
            currency={currency}
            style={{
              fontFamily: theme.fonts.extrabold,
              fontSize: 38,
              letterSpacing: -1,
              color: theme.colors.text,
              marginTop: 4,
            }}
          />
        </Animated.View>

        {/* Period toggle */}
        <Animated.View entering={FadeInDown.delay(80).springify().damping(18)} style={{ marginTop: theme.spacing.lg }}>
          <SegmentedToggle<Period>
            options={[
              { label: 'Week', value: 'week' },
              { label: 'Month', value: 'month' },
              { label: 'Year', value: 'year' },
            ]}
            value={period}
            onChange={setPeriod}
          />
        </Animated.View>

        {/* Line chart */}
        <Animated.View entering={FadeInDown.delay(160).springify().damping(18)} style={{ marginTop: theme.spacing.lg }}>
          <Card>
            {hasData ? (
              <View style={{ marginLeft: -8 }}>
                <SpendingChart data={points} currency={currency} width={chartWidth} />
              </View>
            ) : (
              <EmptyState
                icon={TrendingDown}
                title="No spending yet"
                message={`Add expenses to see your ${period} trend.`}
                compact
              />
            )}
          </Card>
        </Animated.View>

        {/* Donut + legend */}
        {hasData && (
          <Animated.View entering={FadeInDown.delay(240).springify().damping(18)} style={{ marginTop: theme.spacing.lg }}>
            <Card>
              <AppText variant="h3" style={{ marginBottom: theme.spacing.lg }}>
                By Category
              </AppText>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <CategoryDonut slices={slices} total={total} currency={currency} radius={78} />
                <View style={{ flex: 1, marginLeft: theme.spacing.xl }}>
                  {top.map((s) => {
                    const pct = total > 0 ? (s.total / total) * 100 : 0;
                    return (
                      <View
                        key={s.category_id}
                        style={{ flexDirection: 'row', alignItems: 'center', marginBottom: theme.spacing.md }}
                      >
                        <View
                          style={{
                            width: 10,
                            height: 10,
                            borderRadius: 5,
                            backgroundColor: s.category_color,
                            marginRight: 8,
                          }}
                        />
                        <AppText variant="caption" style={{ flex: 1 }} numberOfLines={1}>
                          {s.category_name}
                        </AppText>
                        <AppText variant="caption" color="textMuted">
                          {pct.toFixed(0)}%
                        </AppText>
                      </View>
                    );
                  })}
                </View>
              </View>
            </Card>
          </Animated.View>
        )}

        {/* Top spending */}
        {hasData && (
          <Animated.View entering={FadeInDown.delay(320).springify().damping(18)} style={{ marginTop: theme.spacing.lg }}>
            <AppText variant="h3" style={{ marginBottom: theme.spacing.sm }}>
              Top Spending
            </AppText>
            <Card padding={theme.spacing.lg}>
              {top.map((s, i) => {
                const pct = total > 0 ? s.total / total : 0;
                return (
                  <View key={s.category_id} style={{ marginTop: i === 0 ? 0 : theme.spacing.lg }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <CategoryIcon name={s.category_icon} color={s.category_color} size={40} />
                      <View style={{ flex: 1, marginLeft: theme.spacing.md }}>
                        <AppText variant="bodyMedium" numberOfLines={1}>
                          {s.category_name}
                        </AppText>
                        <View
                          style={{
                            height: 5,
                            borderRadius: 3,
                            backgroundColor: theme.colors.fill,
                            marginTop: 6,
                            overflow: 'hidden',
                          }}
                        >
                          <View
                            style={{
                              width: `${Math.max(4, pct * 100)}%`,
                              height: '100%',
                              borderRadius: 3,
                              backgroundColor: s.category_color,
                            }}
                          />
                        </View>
                      </View>
                      <AppText variant="title" style={{ marginLeft: theme.spacing.md }}>
                        {formatCurrency(s.total, currency)}
                      </AppText>
                    </View>
                  </View>
                );
              })}
            </Card>
          </Animated.View>
        )}
      </ScrollView>
    </Screen>
  );
}
