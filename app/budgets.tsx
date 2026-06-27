import { PiggyBank, Wallet2, X } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, TextInput, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { BudgetBar, budgetStatus } from '@/components/finance/BudgetBar';
import {
  AppText,
  Card,
  CategoryIcon,
  EmptyState,
  GradientButton,
  Screen,
  ScreenHeader,
} from '@/components/ui';
import type { Category } from '@/db';
import { formatCurrency, symbolFor } from '@/lib/currency';
import { fetchCategoryBreakdown } from '@/lib/stats';
import { currentMonthKey, formatMonthLabel } from '@/lib/date';
import { useFinanceStore, useSettingsStore } from '@/store';
import { useTheme } from '@/theme';

export default function BudgetsScreen() {
  const theme = useTheme();
  const currency = useSettingsStore((s) => s.currency);
  const categories = useFinanceStore((s) => s.categories);
  const budgets = useFinanceStore((s) => s.budgets);
  const selectedAccountId = useFinanceStore((s) => s.selectedAccountId);
  const setBudget = useFinanceStore((s) => s.setBudget);
  const removeBudget = useFinanceStore((s) => s.removeBudget);

  const [spentMap, setSpentMap] = useState<Record<number, number>>({});
  const [editing, setEditing] = useState<Category | null>(null);
  const [draft, setDraft] = useState('');

  const expenseCategories = useMemo(
    () => categories.filter((c) => c.kind === 'expense'),
    [categories],
  );

  // Month-to-date spend per category.
  useEffect(() => {
    let alive = true;
    (async () => {
      const b = await fetchCategoryBreakdown('month', 'expense', selectedAccountId ?? undefined);
      if (!alive) return;
      const map: Record<number, number> = {};
      for (const s of b.slices) map[s.category_id] = s.total;
      setSpentMap(map);
    })();
    return () => {
      alive = false;
    };
  }, [budgets, selectedAccountId]);

  const budgetMap = useMemo(() => {
    const m: Record<number, { id: number; amount: number }> = {};
    for (const b of budgets) m[b.category_id] = { id: b.id, amount: b.amount };
    return m;
  }, [budgets]);

  const totalBudget = budgets.reduce((s, b) => s + b.amount, 0);
  const totalSpent = budgets.reduce((s, b) => s + (spentMap[b.category_id] ?? 0), 0);

  // sort: budgeted first, then by spend desc
  const sorted = [...expenseCategories].sort((a, b) => {
    const ab = budgetMap[a.id] ? 1 : 0;
    const bb = budgetMap[b.id] ? 1 : 0;
    if (ab !== bb) return bb - ab;
    return (spentMap[b.id] ?? 0) - (spentMap[a.id] ?? 0);
  });

  const openEditor = (cat: Category) => {
    setEditing(cat);
    setDraft(budgetMap[cat.id]?.amount ? String(budgetMap[cat.id].amount) : '');
  };

  const saveEditor = async () => {
    if (!editing) return;
    const amount = parseFloat(draft) || 0;
    if (amount > 0) await setBudget(editing.id, amount);
    else if (budgetMap[editing.id]) await removeBudget(budgetMap[editing.id].id);
    setEditing(null);
  };

  const hasBudgets = budgets.length > 0;

  return (
    <Screen edges={['top']}>
      <ScreenHeader title="Budgets" subtitle={formatMonthLabel(currentMonthKey())} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: theme.spacing.xl, paddingBottom: 60 }}
      >
        {/* Overall summary */}
        {hasBudgets && (
          <Animated.View entering={FadeInDown.springify().damping(18)}>
            <Card>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <View>
                  <AppText variant="caption" color="textMuted">
                    Spent of budget
                  </AppText>
                  <AppText variant="h2" style={{ marginTop: 2 }}>
                    {formatCurrency(totalSpent, currency)}
                  </AppText>
                </View>
                <AppText variant="title" color="textMuted">
                  / {formatCurrency(totalBudget, currency)}
                </AppText>
              </View>
              <BudgetBar spent={totalSpent} budget={totalBudget} height={10} style={{ marginTop: theme.spacing.lg }} />
            </Card>
          </Animated.View>
        )}

        {!hasBudgets && (
          <Animated.View entering={FadeInDown.springify().damping(18)}>
            <Card alt elevation="sm" style={{ marginBottom: theme.spacing.lg }}>
              <EmptyState
                icon={PiggyBank}
                title="Set your first budget"
                message="Tap any category below to set a monthly spending limit and track progress."
                compact
              />
            </Card>
          </Animated.View>
        )}

        <AppText variant="label" color="textMuted" style={{ marginTop: theme.spacing.lg, marginBottom: theme.spacing.sm }}>
          CATEGORIES
        </AppText>

        <Card padding={theme.spacing.lg}>
          {sorted.map((cat, i) => {
            const budget = budgetMap[cat.id]?.amount ?? 0;
            const spent = spentMap[cat.id] ?? 0;
            const ratio = budget > 0 ? spent / budget : 0;
            const { status, color } = budgetStatus(ratio, theme);
            return (
              <Pressable
                key={cat.id}
                onPress={() => openEditor(cat)}
                style={{ marginTop: i === 0 ? 0 : theme.spacing.lg }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <CategoryIcon name={cat.icon} color={cat.color} size={42} />
                  <View style={{ flex: 1, marginLeft: theme.spacing.md }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <AppText variant="bodyMedium">{cat.name}</AppText>
                      <AppText variant="caption" color={budget > 0 ? 'text' : 'textMuted'}>
                        {budget > 0
                          ? `${formatCurrency(spent, currency)} / ${formatCurrency(budget, currency)}`
                          : 'Tap to set'}
                      </AppText>
                    </View>
                    {budget > 0 && (
                      <>
                        <BudgetBar spent={spent} budget={budget} style={{ marginTop: 6 }} />
                        {status !== 'ok' && (
                          <AppText variant="tiny" color={color} style={{ marginTop: 4 }}>
                            {status === 'over'
                              ? `Over budget by ${formatCurrency(spent - budget, currency)}`
                              : `${Math.round(ratio * 100)}% used — nearing limit`}
                          </AppText>
                        )}
                      </>
                    )}
                  </View>
                </View>
              </Pressable>
            );
          })}
        </Card>
      </ScrollView>

      {/* Budget editor modal */}
      <Modal visible={editing != null} transparent animationType="fade" onRequestClose={() => setEditing(null)}>
        <Pressable
          style={{ flex: 1, backgroundColor: theme.colors.overlay, justifyContent: 'flex-end' }}
          onPress={() => setEditing(null)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={{
              backgroundColor: theme.colors.background,
              borderTopLeftRadius: theme.radius.xxl,
              borderTopRightRadius: theme.radius.xxl,
              padding: theme.spacing.xl,
              paddingBottom: theme.spacing.huge,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                {editing && <CategoryIcon name={editing.icon} color={editing.color} size={40} />}
                <AppText variant="h3" style={{ marginLeft: theme.spacing.md }}>
                  {editing?.name}
                </AppText>
              </View>
              <Pressable
                onPress={() => setEditing(null)}
                hitSlop={theme.hitSlop}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: theme.colors.fill,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={18} color={theme.colors.text} />
              </Pressable>
            </View>

            <AppText variant="label" color="textMuted" style={{ marginTop: theme.spacing.xl, marginBottom: theme.spacing.sm }}>
              Monthly limit
            </AppText>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: theme.colors.fill,
                borderRadius: theme.radius.md,
                paddingHorizontal: theme.spacing.lg,
              }}
            >
              <AppText variant="h3" color="textMuted">
                {symbolFor(currency)}
              </AppText>
              <TextInput
                value={draft}
                onChangeText={setDraft}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor={theme.colors.textMuted}
                autoFocus
                style={{
                  flex: 1,
                  paddingVertical: theme.spacing.lg,
                  marginLeft: 6,
                  fontFamily: theme.fonts.bold,
                  fontSize: 24,
                  color: theme.colors.text,
                }}
              />
            </View>

            <View style={{ marginTop: theme.spacing.xl }}>
              <GradientButton
                label={parseFloat(draft) > 0 ? 'Save Budget' : 'Remove Budget'}
                icon={parseFloat(draft) > 0 ? Wallet2 : undefined}
                onPress={saveEditor}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </Screen>
  );
}
