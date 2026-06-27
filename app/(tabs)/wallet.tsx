import { router } from 'expo-router';
import { Plus, Receipt, Search } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';

import { SwipeableTransactionRow, WalletCard, WalletEditorModal } from '@/components/finance';
import { AppText, Card, EmptyState, Screen } from '@/components/ui';
import type { Account, AccountWithBalance } from '@/db';
import { useFinanceStore, useSettingsStore } from '@/store';
import { useTheme } from '@/theme';

export default function WalletScreen() {
  const theme = useTheme();
  const currency = useSettingsStore((s) => s.currency);
  const accounts = useFinanceStore((s) => s.accounts);
  const totalBalance = useFinanceStore((s) => s.totalBalance);
  const selectedAccountId = useFinanceStore((s) => s.selectedAccountId);
  const selectAccount = useFinanceStore((s) => s.selectAccount);
  const transactions = useFinanceStore((s) => s.transactions);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingWallet, setEditingWallet] = useState<Account | null>(null);

  const openNew = () => {
    setEditingWallet(null);
    setEditorOpen(true);
  };
  const openEditWallet = (w: Account) => {
    setEditingWallet(w);
    setEditorOpen(true);
  };

  const recent = transactions.slice(0, 12);

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 140 }}
      >
        {/* Header */}
        <Animated.View
          entering={FadeInDown.springify().damping(18)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: theme.spacing.xl,
            marginTop: theme.spacing.sm,
            marginBottom: theme.spacing.lg,
          }}
        >
          <AppText variant="h2">Wallets</AppText>
          <Pressable
            onPress={() => router.push('/search')}
            hitSlop={theme.hitSlop}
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
            <Search size={20} color={theme.colors.text} />
          </Pressable>
        </Animated.View>

        {/* Wallet carousel */}
        <Animated.View entering={FadeInDown.delay(80).springify().damping(18)}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: theme.spacing.xl, gap: theme.spacing.md }}
          >
            {/* All wallets */}
            <WalletCard
              name="All Wallets"
              balance={totalBalance}
              currency={currency}
              color={theme.accent.from}
              icon="Wallet"
              active={selectedAccountId == null}
              onPress={() => selectAccount(null)}
            />
            {accounts.map((acc: AccountWithBalance) => (
              <WalletCard
                key={acc.id}
                name={acc.name}
                balance={acc.current}
                currency={currency}
                color={acc.color}
                icon={acc.icon}
                active={selectedAccountId === acc.id}
                onPress={() => selectAccount(acc.id)}
                onLongPress={() => openEditWallet(acc)}
              />
            ))}

            {/* Add tile */}
            <Pressable
              onPress={openNew}
              style={{
                width: 130,
                height: 130,
                borderRadius: theme.radius.xl,
                borderWidth: 2,
                borderColor: theme.colors.border,
                borderStyle: 'dashed',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  backgroundColor: theme.accent.from + '1A',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 6,
                }}
              >
                <Plus size={22} color={theme.accent.from} />
              </View>
              <AppText variant="caption" color="textMuted">
                Add Wallet
              </AppText>
            </Pressable>
          </ScrollView>
        </Animated.View>

        <AppText variant="caption" color="textMuted" center style={{ marginTop: theme.spacing.md }}>
          Tip: long-press a wallet to edit it.
        </AppText>

        {/* Transactions for selection */}
        <View style={{ paddingHorizontal: theme.spacing.xl }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: theme.spacing.xl,
              marginBottom: theme.spacing.sm,
            }}
          >
            <AppText variant="h3">
              {selectedAccountId == null
                ? 'All Transactions'
                : `${accounts.find((a) => a.id === selectedAccountId)?.name ?? ''} Activity`}
            </AppText>
          </View>

          {recent.length === 0 ? (
            <Card alt elevation="sm">
              <EmptyState
                icon={Receipt}
                title="No transactions"
                message="Add one with the + button to see it here."
                compact
              />
            </Card>
          ) : (
            <Card elevation="sm" padding={theme.spacing.md}>
              {recent.map((tx, i) => (
                <Animated.View key={tx.id} layout={LinearTransition.springify().damping(18)}>
                  {i > 0 && (
                    <View style={{ height: 1, backgroundColor: theme.colors.separator, marginLeft: 58 }} />
                  )}
                  <SwipeableTransactionRow tx={tx} currency={currency} showAccount />
                </Animated.View>
              ))}
            </Card>
          )}
        </View>
      </ScrollView>

      <WalletEditorModal
        visible={editorOpen}
        wallet={editingWallet}
        canDelete={accounts.length > 1}
        onClose={() => setEditorOpen(false)}
      />
    </Screen>
  );
}
