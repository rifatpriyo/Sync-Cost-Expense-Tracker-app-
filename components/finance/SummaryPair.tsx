import { ArrowDownLeft, ArrowUpRight } from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { formatCurrency } from '@/lib/currency';
import { useTheme } from '@/theme';

function SummaryCard({
  kind,
  amount,
  pct,
  currency,
}: {
  kind: 'income' | 'expense';
  amount: number;
  pct: number | null;
  currency: string;
}) {
  const theme = useTheme();
  const isIncome = kind === 'income';
  const color = isIncome ? theme.signal.income : theme.signal.expense;
  const Icon = isIncome ? ArrowDownLeft : ArrowUpRight;
  const pctLabel =
    pct == null ? '—' : `${pct >= 0 ? '+' : ''}${pct.toFixed(0)}%`;

  return (
    <Card style={{ flex: 1 }} padding={theme.spacing.lg} elevation="sm">
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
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
          <Icon size={18} color={color} strokeWidth={2.4} />
        </View>
        <View
          style={{
            paddingHorizontal: 8,
            paddingVertical: 3,
            borderRadius: theme.radius.pill,
            backgroundColor: color + '18',
          }}
        >
          <AppText variant="tiny" color={color}>
            {pctLabel}
          </AppText>
        </View>
      </View>
      <AppText variant="caption" color="textMuted" style={{ marginTop: theme.spacing.md }}>
        {isIncome ? 'Income' : 'Expense'}
      </AppText>
      <AppText variant="h3" numberOfLines={1} style={{ marginTop: 2 }}>
        {formatCurrency(amount, currency)}
      </AppText>
    </Card>
  );
}

export function SummaryPair({
  income,
  expense,
  incomePct,
  expensePct,
  currency,
}: {
  income: number;
  expense: number;
  incomePct: number | null;
  expensePct: number | null;
  currency: string;
}) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
      <SummaryCard kind="income" amount={income} pct={incomePct} currency={currency} />
      <SummaryCard kind="expense" amount={expense} pct={expensePct} currency={currency} />
    </View>
  );
}
