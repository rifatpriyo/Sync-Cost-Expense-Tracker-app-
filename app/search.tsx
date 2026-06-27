import { Search as SearchIcon, SearchX } from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, type ListRenderItem, Pressable, ScrollView, TextInput, View } from 'react-native';

import { SwipeableTransactionRow } from '@/components/finance';
import { AppText, Card, EmptyState, Screen, ScreenHeader } from '@/components/ui';
import { transactionsRepo, type TransactionWithMeta, type TxType } from '@/db';
import { Period, periodRange } from '@/lib/date';
import { useFinanceStore, useSettingsStore } from '@/store';
import { useTheme } from '@/theme';

type DatePreset = 'all' | Period;

function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        paddingHorizontal: theme.spacing.lg,
        paddingVertical: theme.spacing.sm,
        borderRadius: theme.radius.pill,
        backgroundColor: active ? theme.colors.pillActive : theme.colors.fill,
      }}
    >
      <AppText variant="label" color={active ? theme.colors.pillActiveText : 'text'}>
        {label}
      </AppText>
    </Pressable>
  );
}

export default function SearchScreen() {
  const theme = useTheme();
  const currency = useSettingsStore((s) => s.currency);
  const categories = useFinanceStore((s) => s.categories);
  const transactions = useFinanceStore((s) => s.transactions);

  const [query, setQuery] = useState('');
  const [type, setType] = useState<TxType | 'all'>('all');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [datePreset, setDatePreset] = useState<DatePreset>('all');
  const [results, setResults] = useState<TransactionWithMeta[]>([]);

  const filteredCats = useMemo(
    () => categories.filter((c) => (type === 'all' ? true : c.kind === type)),
    [categories, type],
  );

  useEffect(() => {
    let alive = true;
    (async () => {
      const range = datePreset === 'all' ? null : periodRange(datePreset);
      const rows = await transactionsRepo.list({
        search: query.trim() || undefined,
        type: type === 'all' ? undefined : type,
        categoryId: categoryId ?? undefined,
        startDate: range?.start,
        endDate: range?.end,
        limit: 300,
      });
      if (alive) setResults(rows);
    })();
    return () => {
      alive = false;
    };
  }, [query, type, categoryId, datePreset, transactions]);

  // Clear category filter if it no longer matches the chosen type.
  useEffect(() => {
    if (categoryId != null && !filteredCats.some((c) => c.id === categoryId)) setCategoryId(null);
  }, [filteredCats, categoryId]);

  // Stable FlatList callbacks (avoid re-creating per render).
  const keyExtractor = useCallback((item: TransactionWithMeta) => String(item.id), []);
  const renderItem = useCallback<ListRenderItem<TransactionWithMeta>>(
    ({ item }) => <SwipeableTransactionRow tx={item} currency={currency} showAccount />,
    [currency],
  );
  const Separator = useCallback(
    () => <View style={{ height: 1, backgroundColor: theme.colors.separator, marginLeft: 58 }} />,
    [theme.colors.separator],
  );

  return (
    <Screen edges={['top']}>
      <ScreenHeader title="Search" subtitle={`${results.length} result${results.length === 1 ? '' : 's'}`} />

      {/* Search box */}
      <View style={{ paddingHorizontal: theme.spacing.xl }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: theme.colors.card,
            borderRadius: theme.radius.md,
            paddingHorizontal: theme.spacing.lg,
            ...theme.shadow('sm'),
          }}
        >
          <SearchIcon size={20} color={theme.colors.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search notes & categories…"
            placeholderTextColor={theme.colors.textMuted}
            autoFocus
            style={{
              flex: 1,
              paddingVertical: theme.spacing.md,
              marginLeft: theme.spacing.sm,
              color: theme.colors.text,
              fontFamily: theme.fonts.regular,
              fontSize: 15,
            }}
          />
        </View>
      </View>

      {/* Type + date filters */}
      <View style={{ flexDirection: 'row', gap: theme.spacing.sm, paddingHorizontal: theme.spacing.xl, marginTop: theme.spacing.md }}>
        {(['all', 'expense', 'income'] as const).map((t) => (
          <Chip key={t} label={t === 'all' ? 'All' : t === 'expense' ? 'Expense' : 'Income'} active={type === t} onPress={() => setType(t)} />
        ))}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0, flexShrink: 0 }}
        contentContainerStyle={{ paddingHorizontal: theme.spacing.xl, gap: theme.spacing.sm, marginTop: theme.spacing.sm, alignItems: 'flex-start' }}
      >
        {([
          ['all', 'Any time'],
          ['week', 'This week'],
          ['month', 'This month'],
          ['year', 'This year'],
        ] as [DatePreset, string][]).map(([v, label]) => (
          <Chip key={v} label={label} active={datePreset === v} onPress={() => setDatePreset(v)} />
        ))}
      </ScrollView>

      {/* Category filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0, flexShrink: 0 }}
        contentContainerStyle={{ paddingHorizontal: theme.spacing.xl, gap: theme.spacing.sm, marginTop: theme.spacing.sm, alignItems: 'flex-start' }}
      >
        <Chip label="All categories" active={categoryId == null} onPress={() => setCategoryId(null)} />
        {filteredCats.map((c) => (
          <Chip key={c.id} label={c.name} active={categoryId === c.id} onPress={() => setCategoryId(c.id)} />
        ))}
      </ScrollView>

      {/* Results — virtualized FlatList (handles up to 300 rows smoothly) */}
      {results.length === 0 ? (
        <View style={{ paddingHorizontal: theme.spacing.xl, paddingTop: theme.spacing.lg }}>
          <Card alt elevation="sm">
            <EmptyState icon={SearchX} title="No matches" message="Try a different search or filter." compact />
          </Card>
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          ItemSeparatorComponent={Separator}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          initialNumToRender={12}
          maxToRenderPerBatch={12}
          windowSize={9}
          removeClippedSubviews
          style={{
            flex: 1,
            marginHorizontal: theme.spacing.xl,
            marginTop: theme.spacing.lg,
            backgroundColor: theme.colors.card,
            borderRadius: theme.radius.xl,
          }}
          contentContainerStyle={{ paddingVertical: theme.spacing.xs, paddingBottom: theme.spacing.xxxl }}
        />
      )}
    </Screen>
  );
}
