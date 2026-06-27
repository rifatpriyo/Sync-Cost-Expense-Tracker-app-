import { router } from 'expo-router';
import { Bell, Receipt } from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';

import { BalanceCard, BudgetSummaryCard, SummaryPair, SwipeableTransactionRow } from '@/components/finance';
import { AppText, Card, EmptyState, PressableScale, Screen } from '@/components/ui';
import { transactionsRepo, type TransactionWithMeta } from '@/db';
import { percentChange, periodRange, previousPeriodRange } from '@/lib/date';
import { useFinanceStore, useSettingsStore } from '@/store';
import { useTheme } from '@/theme';

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 18) return 'Good Afternoon';
  return 'Good Evening';
}

type Summary = { income: number; expense: number; incomePct: number | null; expensePct: number | null };
const ZERO: Summary = { income: 0, expense: 0, incomePct: null, expensePct: null };

export default function HomeScreen() {
  const theme = useTheme();
  const name = useSettingsStore((s) => s.name);
  const currency = useSettingsStore((s) => s.currency);

  const transactions = useFinanceStore((s) => s.transactions);
  const accounts = useFinanceStore((s) => s.accounts);
  const selectedAccountId = useFinanceStore((s) => s.selectedAccountId);
  const refreshAll = useFinanceStore((s) => s.refreshAll);
  const balance = useFinanceStore((s) => s.selectedBalance());

  const [masked, setMasked] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [summary, setSummary] = useState<Summary>(ZERO);

  const accountName =
    selectedAccountId == null
      ? accounts.length > 1
        ? 'All Wallets'
        : accounts[0]?.name ?? 'My Wallet'
      : accounts.find((a) => a.id === selectedAccountId)?.name ?? 'Wallet';

  // Month-to-date income/expense + change vs last month.
  useEffect(() => {
    let alive = true;
    (async () => {
      const acc = selectedAccountId ?? undefined;
      const cur = periodRange('month');
      const prev = previousPeriodRange('month');
      const [now, before] = await Promise.all([
        transactionsRepo.summary(cur.start, cur.end, acc),
        transactionsRepo.summary(prev.start, prev.end, acc),
      ]);
      if (!alive) return;
      setSummary({
        income: now.income,
        expense: now.expense,
        incomePct: percentChange(now.income, before.income),
        expensePct: percentChange(now.expense, before.expense),
      });
    })();
    return () => {
      alive = false;
    };
  }, [transactions, selectedAccountId]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshAll();
    setRefreshing(false);
  }, [refreshAll]);

  const recent = transactions.slice(0, 8);
  const progress =
    summary.income + summary.expense > 0
      ? summary.expense / (summary.income + summary.expense)
      : 0.4;

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: theme.spacing.xl,
          paddingBottom: 140,
        }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.accent.from} />
        }
      >
        {/* Header */}
        <Animated.View
          entering={FadeInDown.springify().damping(18)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: theme.spacing.sm,
            marginBottom: theme.spacing.xl,
          }}
        >
          <View>
            <AppText variant="caption" color="textMuted">
              {greeting()}
            </AppText>
            <AppText variant="h2" style={{ marginTop: 2 }}>
              {name ? name : 'Welcome 👋'}
            </AppText>
          </View>
          <PressableScale
            haptic={false}
            style={{
              width: 46,
              height: 46,
              borderRadius: 23,
              backgroundColor: theme.colors.card,
              alignItems: 'center',
              justifyContent: 'center',
              ...theme.shadow('sm'),
            }}
          >
            <Bell size={20} color={theme.colors.text} />
          </PressableScale>
        </Animated.View>

        {/* Balance card */}
        <Animated.View entering={FadeInDown.delay(80).springify().damping(18)}>
          <BalanceCard
            balance={balance}
            currency={currency}
            accountName={accountName}
            masked={masked}
            onToggleMask={() => setMasked((m) => !m)}
            progress={progress}
          />
        </Animated.View>

        {/* Income / Expense summary */}
        <Animated.View
          entering={FadeInDown.delay(160).springify().damping(18)}
          style={{ marginTop: theme.spacing.lg }}
        >
          <SummaryPair
            income={summary.income}
            expense={summary.expense}
            incomePct={summary.incomePct}
            expensePct={summary.expensePct}
            currency={currency}
          />
        </Animated.View>

        {/* Monthly budget overview (hidden when no budgets set) */}
        <Animated.View
          entering={FadeInDown.delay(200).springify().damping(18)}
          style={{ marginTop: theme.spacing.lg }}
        >
          <BudgetSummaryCard />
        </Animated.View>

        {/* Recent transactions */}
        <Animated.View
          entering={FadeInDown.delay(240).springify().damping(18)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: theme.spacing.xxl,
            marginBottom: theme.spacing.sm,
          }}
        >
          <AppText variant="h3">Transactions</AppText>
          {recent.length > 0 && (
            <PressableScale haptic={false} onPress={() => router.push('/search')}>
              <AppText variant="label" color={theme.accent.from}>
                See all
              </AppText>
            </PressableScale>
          )}
        </Animated.View>

        {recent.length === 0 ? (
          <Animated.View entering={FadeInDown.delay(300)}>
            <Card alt elevation="sm">
              <EmptyState
                icon={Receipt}
                title="No transactions yet"
                message="Tap the + button to add your first income or expense."
              />
            </Card>
          </Animated.View>
        ) : (
          <Card elevation="sm" padding={theme.spacing.md}>
            {recent.map((tx: TransactionWithMeta, i: number) => (
              <Animated.View
                key={tx.id}
                layout={LinearTransition.springify().damping(18)}
                entering={FadeInDown.delay(300 + i * 40).springify().damping(18)}
              >
                {i > 0 && (
                  <View style={{ height: 1, backgroundColor: theme.colors.separator, marginLeft: 58 }} />
                )}
                <SwipeableTransactionRow tx={tx} currency={currency} />
              </Animated.View>
            ))}
          </Card>
        )}
      </ScrollView>
    </Screen>
  );
}
