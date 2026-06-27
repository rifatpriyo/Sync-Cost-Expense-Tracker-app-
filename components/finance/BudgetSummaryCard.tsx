import { router } from 'expo-router';
import { ChevronRight, PiggyBank } from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { PressableScale } from '@/components/ui/PressableScale';
import { formatCurrency } from '@/lib/currency';
import { useFinanceStore, useSettingsStore } from '@/store';
import { useTheme } from '@/theme';
import { BudgetBar, budgetStatus } from './BudgetBar';

/** Monthly budget overview shown on Home; hidden when no budgets are set. */
export function BudgetSummaryCard() {
  const theme = useTheme();
  const currency = useSettingsStore((s) => s.currency);
  const budgets = useFinanceStore((s) => s.budgets);

  if (budgets.length === 0) return null;

  const totalBudget = budgets.reduce((s, b) => s + b.amount, 0);
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);
  const ratio = totalBudget > 0 ? totalSpent / totalBudget : 0;
  const { status, color } = budgetStatus(ratio, theme);
  const overCount = budgets.filter((b) => b.spent > b.amount).length;

  return (
    <PressableScale haptic={false} activeScale={0.98} onPress={() => router.push('/budgets')}>
      <Card elevation="sm">
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: theme.spacing.md }}>
          <View
            style={{
              width: 34,
              height: 34,
              borderRadius: 12,
              backgroundColor: color + '22',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <PiggyBank size={18} color={color} strokeWidth={2.2} />
          </View>
          <AppText variant="title" style={{ flex: 1, marginLeft: theme.spacing.md }}>
            Monthly Budget
          </AppText>
          <ChevronRight size={20} color={theme.colors.textMuted} />
        </View>
        <BudgetBar spent={totalSpent} budget={totalBudget} height={8} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: theme.spacing.sm }}>
          <AppText variant="caption" color="textMuted">
            {formatCurrency(totalSpent, currency)} of {formatCurrency(totalBudget, currency)}
          </AppText>
          {status !== 'ok' && (
            <AppText variant="caption" color={color}>
              {overCount > 0 ? `${overCount} over budget` : 'Nearing limit'}
            </AppText>
          )}
        </View>
      </Card>
    </PressableScale>
  );
}
