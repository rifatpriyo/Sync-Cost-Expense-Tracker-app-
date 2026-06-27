import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetFooter,
  type BottomSheetFooterProps,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { CalendarDays, Trash2, X } from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AmountKeypad } from '@/components/finance/AmountKeypad';
import { AppText } from '@/components/ui/AppText';
import { Calendar } from '@/components/ui/Calendar';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { GradientButton } from '@/components/ui/GradientButton';
import { SegmentedToggle } from '@/components/ui/SegmentedToggle';
import { transactionsRepo, type Account, type Category, type TxType } from '@/db';
import { symbolFor } from '@/lib/currency';
import { dayjs, formatLongDate, today } from '@/lib/date';
import { useFinanceStore, useSettingsStore, useUIStore } from '@/store';
import { useTheme } from '@/theme';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <View style={{ marginTop: theme.spacing.xl }}>
      <AppText variant="label" color="textMuted" style={{ marginBottom: theme.spacing.sm }}>
        {title}
      </AppText>
      {children}
    </View>
  );
}

/**
 * Global add/edit transaction bottom sheet. Driven by useUIStore so the FAB can
 * coordinate its open/close rotation. Handles create, edit, and delete.
 */
export function AddTransactionSheet() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const sheetRef = useRef<BottomSheet>(null);
  // Measured height of the pinned footer (keypad + buttons) so scroll content can clear it.
  const [footerHeight, setFooterHeight] = useState(360);

  const { sheetOpen, sheetMode, editingId, closeSheet } = useUIStore();
  const currency = useSettingsStore((s) => s.currency);
  const categories = useFinanceStore((s) => s.categories);
  const accounts = useFinanceStore((s) => s.accounts);
  const addTransaction = useFinanceStore((s) => s.addTransaction);
  const updateTransaction = useFinanceStore((s) => s.updateTransaction);
  const deleteTransaction = useFinanceStore((s) => s.deleteTransaction);

  const [type, setType] = useState<TxType>('expense');
  const [amount, setAmount] = useState('0');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [accountId, setAccountId] = useState<number | null>(null);
  const [date, setDate] = useState(today());
  const [note, setNote] = useState('');
  const [showCalendar, setShowCalendar] = useState(false);

  const filteredCategories = useMemo(
    () => categories.filter((c) => c.kind === type),
    [categories, type],
  );

  // Reset / prefill whenever the sheet opens. The sheet is only mounted while
  // `sheetOpen` is true (see early return below), so it never overlays content when closed.
  useEffect(() => {
    if (!sheetOpen) return;
    (async () => {
      if (sheetMode === 'edit' && editingId != null) {
        const tx = await transactionsRepo.get(editingId);
        if (tx) {
          setType(tx.type);
          setAmount(String(tx.amount));
          setCategoryId(tx.category_id);
          setAccountId(tx.account_id);
          setDate(tx.date);
          setNote(tx.note ?? '');
        }
      } else {
        setType('expense');
        setAmount('0');
        setCategoryId(null);
        setAccountId(accounts[0]?.id ?? null);
        setDate(today());
        setNote('');
      }
      setShowCalendar(false);
    })();
  }, [sheetOpen, sheetMode, editingId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep a valid category selected for the chosen type.
  useEffect(() => {
    if (categoryId != null && filteredCategories.some((c) => c.id === categoryId)) return;
    setCategoryId(filteredCategories[0]?.id ?? null);
  }, [type, filteredCategories]); // eslint-disable-line react-hooks/exhaustive-deps

  // Close deterministically via the store: sheetOpen=false unmounts the sheet.
  // (Relying on the imperative close()->onClose chain is unreliable here because the
  // sheet uses a fixed index={0}, which re-asserts open on the re-renders triggered by
  // the DB write — leaving the FAB stuck as ×.)
  const handleClose = useCallback(() => {
    closeSheet();
  }, [closeSheet]);

  const numericAmount = parseFloat(amount) || 0;
  const canSave = numericAmount > 0 && categoryId != null && accountId != null;

  const onSave = () => {
    if (!canSave || categoryId == null || accountId == null) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const payload = {
      account_id: accountId,
      category_id: categoryId,
      amount: numericAmount,
      type,
      note: note.trim() || null,
      date,
    };
    const isEdit = sheetMode === 'edit' && editingId != null;
    // Close immediately for a snappy feel; the DB write + store refresh runs after.
    handleClose();
    if (isEdit) void updateTransaction(editingId!, payload);
    else void addTransaction(payload);
  };

  const onDelete = () => {
    if (editingId == null) return;
    Alert.alert('Delete transaction', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
          const id = editingId;
          handleClose();
          void deleteTransaction(id);
        },
      },
    ]);
  };

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={0.5}
        pressBehavior="close"
      >
        <BlurView intensity={18} tint={theme.dark ? 'dark' : 'light'} style={{ flex: 1 }} />
      </BottomSheetBackdrop>
    ),
    [theme.dark],
  );

  // Pinned footer: the keypad + actions live here so they're ALWAYS visible and never
  // scroll. Safe-area bottom inset keeps the last row above the system nav bar.
  const renderFooter = useCallback(
    (props: BottomSheetFooterProps) => (
      <BottomSheetFooter {...props}>
        <View
          onLayout={(e) => setFooterHeight(e.nativeEvent.layout.height)}
          style={{
            backgroundColor: theme.colors.background,
            paddingHorizontal: theme.spacing.xl,
            paddingTop: theme.spacing.sm,
            paddingBottom: Math.max(insets.bottom, theme.spacing.lg),
            borderTopWidth: StyleSheet.hairlineWidth,
            borderTopColor: theme.colors.separator,
          }}
        >
          <AmountKeypad value={amount} onChange={setAmount} />
          <View style={{ marginTop: theme.spacing.sm, gap: theme.spacing.sm }}>
            <GradientButton
              label={sheetMode === 'edit' ? 'Save Changes' : 'Add Transaction'}
              onPress={onSave}
              disabled={!canSave}
            />
            {sheetMode === 'edit' && (
              <GradientButton label="Delete" variant="danger" icon={Trash2} onPress={onDelete} />
            )}
          </View>
        </View>
      </BottomSheetFooter>
    ),
    [amount, canSave, sheetMode, insets.bottom, theme, onSave, onDelete],
  );

  const amountColor = type === 'income' ? theme.signal.income : theme.signal.expense;

  // Only mount the sheet while open — when closed it's not in the tree at all,
  // so it can never sit over (and swallow touches on) the active screen.
  if (!sheetOpen) return null;

  return (
    <BottomSheet
      ref={sheetRef}
      index={0}
      snapPoints={['94%']}
      enableDynamicSizing={false}
      enablePanDownToClose
      backdropComponent={renderBackdrop}
      footerComponent={renderFooter}
      onClose={closeSheet}
      handleIndicatorStyle={{ backgroundColor: theme.colors.fillStrong, width: 44 }}
      backgroundStyle={{ backgroundColor: theme.colors.background, borderRadius: theme.radius.xxl }}
    >
      <BottomSheetScrollView
        contentContainerStyle={{
          paddingHorizontal: theme.spacing.xl,
          // Clear the pinned footer so the note/date aren't hidden behind it.
          paddingBottom: footerHeight + theme.spacing.lg,
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <AppText variant="h3">{sheetMode === 'edit' ? 'Edit Transaction' : 'Add Transaction'}</AppText>
          <Pressable
            onPress={handleClose}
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

        {/* Type toggle */}
        <View style={{ marginTop: theme.spacing.lg }}>
          <SegmentedToggle<TxType>
            options={[
              { label: 'Expense', value: 'expense' },
              { label: 'Income', value: 'income' },
            ]}
            value={type}
            onChange={setType}
          />
        </View>

        {/* Amount display — single crisp line, tabular digits, no negative spacing/ghosting.
            The ৳ symbol may be absent from Inter, so it gets its own Text (system fallback)
            on the same baseline as the digits. */}
        <View style={{ alignItems: 'center', marginTop: theme.spacing.xl }}>
          <AppText variant="caption" color="textMuted">
            Amount
          </AppText>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 6 }}>
            <AppText
              style={{
                fontSize: 24,
                lineHeight: 30,
                color: amountColor,
                includeFontPadding: false,
                marginRight: 4,
              }}
            >
              {symbolFor(currency)}
            </AppText>
            <AppText
              style={{
                fontFamily: theme.fonts.extrabold,
                fontSize: 46,
                // Must match the larger fontSize — AppText's default body lineHeight (21)
                // would otherwise crush/clip the big glyphs into garbled shapes.
                lineHeight: 54,
                color: amountColor,
                fontVariant: ['tabular-nums'],
                includeFontPadding: false,
              }}
            >
              {amount}
            </AppText>
          </View>
        </View>

        {/* Categories */}
        <Section title="Category">
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {filteredCategories.map((cat: Category) => {
              const active = cat.id === categoryId;
              return (
                <Pressable
                  key={cat.id}
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    setCategoryId(cat.id);
                  }}
                  style={{ alignItems: 'center', marginRight: theme.spacing.lg, width: 64 }}
                >
                  <View
                    style={{
                      borderRadius: 18,
                      borderWidth: 2,
                      borderColor: active ? cat.color : 'transparent',
                      padding: 2,
                    }}
                  >
                    <CategoryIcon name={cat.icon} color={cat.color} size={50} />
                  </View>
                  <AppText
                    variant="tiny"
                    color={active ? 'text' : 'textMuted'}
                    numberOfLines={1}
                    center
                    style={{ marginTop: 4, width: 60 }}
                  >
                    {cat.name}
                  </AppText>
                </Pressable>
              );
            })}
          </ScrollView>
        </Section>

        {/* Accounts */}
        <Section title="Wallet">
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {accounts.map((acc: Account) => {
              const active = acc.id === accountId;
              return (
                <Pressable
                  key={acc.id}
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    setAccountId(acc.id);
                  }}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingHorizontal: theme.spacing.lg,
                    paddingVertical: theme.spacing.md,
                    borderRadius: theme.radius.pill,
                    marginRight: theme.spacing.sm,
                    backgroundColor: active ? theme.colors.pillActive : theme.colors.fill,
                  }}
                >
                  <CategoryIcon name={acc.icon} color={active ? '#FFFFFF' : theme.colors.text} size={22} iconSize={14} />
                  <AppText
                    variant="label"
                    color={active ? theme.colors.pillActiveText : 'text'}
                    style={{ marginLeft: 6 }}
                  >
                    {acc.name}
                  </AppText>
                </Pressable>
              );
            })}
          </ScrollView>
        </Section>

        {/* Date */}
        <Section title="Date">
          <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
            {(['Today', 'Yesterday'] as const).map((label) => {
              const value = label === 'Today' ? today() : dayjs().subtract(1, 'day').format('YYYY-MM-DD');
              const active = date === value && !showCalendar;
              return (
                <Pressable
                  key={label}
                  onPress={() => {
                    setDate(value);
                    setShowCalendar(false);
                  }}
                  style={{
                    paddingHorizontal: theme.spacing.lg,
                    paddingVertical: theme.spacing.md,
                    borderRadius: theme.radius.pill,
                    backgroundColor: active ? theme.colors.pillActive : theme.colors.fill,
                  }}
                >
                  <AppText variant="label" color={active ? theme.colors.pillActiveText : 'text'}>
                    {label}
                  </AppText>
                </Pressable>
              );
            })}
            <Pressable
              onPress={() => setShowCalendar((s) => !s)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: theme.spacing.lg,
                paddingVertical: theme.spacing.md,
                borderRadius: theme.radius.pill,
                backgroundColor: showCalendar ? theme.colors.pillActive : theme.colors.fill,
              }}
            >
              <CalendarDays size={16} color={showCalendar ? theme.colors.pillActiveText : theme.colors.text} />
              <AppText
                variant="label"
                color={showCalendar ? theme.colors.pillActiveText : 'text'}
                style={{ marginLeft: 6 }}
              >
                {formatLongDate(date)}
              </AppText>
            </Pressable>
          </View>
          {showCalendar && (
            <View style={{ marginTop: theme.spacing.lg }}>
              <Calendar value={date} onChange={(d) => setDate(d)} />
            </View>
          )}
        </Section>

        {/* Note */}
        <Section title="Note (optional)">
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Add a note…"
            placeholderTextColor={theme.colors.textMuted}
            style={{
              backgroundColor: theme.colors.fill,
              borderRadius: theme.radius.md,
              paddingHorizontal: theme.spacing.lg,
              paddingVertical: theme.spacing.md,
              color: theme.colors.text,
              fontFamily: theme.fonts.regular,
              fontSize: 15,
            }}
          />
        </Section>
        {/* Keypad + actions are rendered in the pinned footer (always visible). */}
      </BottomSheetScrollView>
    </BottomSheet>
  );
}
