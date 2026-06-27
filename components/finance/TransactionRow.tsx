import React from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { PressableScale } from '@/components/ui/PressableScale';
import type { TransactionWithMeta } from '@/db';
import { formatCurrency } from '@/lib/currency';
import { formatTxDate } from '@/lib/date';
import { useTheme } from '@/theme';

export type TransactionRowProps = {
  tx: TransactionWithMeta;
  currency: string;
  onPress?: (tx: TransactionWithMeta) => void;
  /** Show the account name beside the date. */
  showAccount?: boolean;
};

/** A single transaction line: category icon, title, date, signed colored amount. */
function TransactionRowBase({ tx, currency, onPress, showAccount }: TransactionRowProps) {
  const theme = useTheme();
  const isIncome = tx.type === 'income';
  const color = isIncome ? theme.signal.income : theme.signal.expense;
  const title = tx.note?.trim() || tx.category_name;
  const subtitle = showAccount
    ? `${formatTxDate(tx.date)} · ${tx.account_name}`
    : formatTxDate(tx.date);

  return (
    <PressableScale
      onPress={() => onPress?.(tx)}
      activeScale={0.98}
      haptic={false}
      disabled={!onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: theme.spacing.sm,
      }}
    >
      <CategoryIcon name={tx.category_icon} color={tx.category_color} size={46} />
      <View style={{ flex: 1, marginLeft: theme.spacing.md }}>
        <AppText variant="bodyMedium" numberOfLines={1}>
          {title}
        </AppText>
        <AppText variant="caption" color="textMuted" style={{ marginTop: 2 }}>
          {subtitle}
        </AppText>
      </View>
      <AppText variant="title" color={color}>
        {isIncome ? '+' : '-'}
        {formatCurrency(tx.amount, currency, { symbol: true })}
      </AppText>
    </PressableScale>
  );
}

/** Memoized so rows don't re-render when sibling rows / parent state change. */
export const TransactionRow = React.memo(TransactionRowBase);
