import * as Haptics from 'expo-haptics';
import { Check, Trash2, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, TextInput, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { GradientButton } from '@/components/ui/GradientButton';
import type { Account } from '@/db';
import { symbolFor } from '@/lib/currency';
import { SWATCHES, WALLET_ICONS } from '@/lib/palette';
import { useFinanceStore, useSettingsStore } from '@/store';
import { useTheme } from '@/theme';

const TYPES = ['cash', 'bank', 'card', 'savings'] as const;

export function WalletEditorModal({
  visible,
  wallet,
  canDelete,
  onClose,
}: {
  visible: boolean;
  wallet: Account | null;
  canDelete: boolean;
  onClose: () => void;
}) {
  const theme = useTheme();
  const currency = useSettingsStore((s) => s.currency);
  const addAccount = useFinanceStore((s) => s.addAccount);
  const updateAccount = useFinanceStore((s) => s.updateAccount);
  const deleteAccount = useFinanceStore((s) => s.deleteAccount);

  const [name, setName] = useState('');
  const [type, setType] = useState<string>('cash');
  const [color, setColor] = useState(SWATCHES[0]);
  const [icon, setIcon] = useState('Wallet');
  const [balance, setBalance] = useState('');

  useEffect(() => {
    if (!visible) return;
    if (wallet) {
      setName(wallet.name);
      setType(wallet.type);
      setColor(wallet.color);
      setIcon(wallet.icon);
      setBalance(wallet.balance ? String(wallet.balance) : '');
    } else {
      setName('');
      setType('cash');
      setColor(SWATCHES[0]);
      setIcon('Wallet');
      setBalance('');
    }
  }, [visible, wallet]);

  const onSave = async () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const payload = { name: trimmed, type, color, icon, balance: parseFloat(balance) || 0 };
    if (wallet) await updateAccount(wallet.id, payload);
    else await addAccount(payload);
    onClose();
  };

  const onDelete = () => {
    if (!wallet) return;
    Alert.alert('Delete wallet', 'All its transactions will be removed. This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteAccount(wallet.id);
          onClose();
        },
      },
    ]);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: theme.colors.overlay, justifyContent: 'flex-end' }} onPress={onClose}>
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={{
            backgroundColor: theme.colors.background,
            borderTopLeftRadius: theme.radius.xxl,
            borderTopRightRadius: theme.radius.xxl,
            paddingTop: theme.spacing.xl,
            paddingBottom: theme.spacing.huge,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: theme.spacing.xl }}>
            <AppText variant="h3">{wallet ? 'Edit Wallet' : 'New Wallet'}</AppText>
            <Pressable
              onPress={onClose}
              hitSlop={theme.hitSlop}
              style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: theme.colors.fill, alignItems: 'center', justifyContent: 'center' }}
            >
              <X size={18} color={theme.colors.text} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: theme.spacing.xl, paddingTop: theme.spacing.lg }}
          >
            {/* Name */}
            <AppText variant="label" color="textMuted" style={{ marginBottom: theme.spacing.sm }}>
              Name
            </AppText>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Cash, bKash, Bank"
              placeholderTextColor={theme.colors.textMuted}
              style={{
                backgroundColor: theme.colors.fill,
                borderRadius: theme.radius.md,
                paddingHorizontal: theme.spacing.lg,
                paddingVertical: theme.spacing.md,
                color: theme.colors.text,
                fontFamily: theme.fonts.medium,
                fontSize: 16,
              }}
            />

            {/* Type */}
            <AppText variant="label" color="textMuted" style={{ marginTop: theme.spacing.xl, marginBottom: theme.spacing.sm }}>
              Type
            </AppText>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
              {TYPES.map((t) => {
                const active = t === type;
                return (
                  <Pressable
                    key={t}
                    onPress={() => setType(t)}
                    style={{
                      paddingHorizontal: theme.spacing.lg,
                      paddingVertical: theme.spacing.md,
                      borderRadius: theme.radius.pill,
                      backgroundColor: active ? theme.colors.pillActive : theme.colors.fill,
                    }}
                  >
                    <AppText variant="label" color={active ? theme.colors.pillActiveText : 'text'} style={{ textTransform: 'capitalize' }}>
                      {t}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>

            {/* Color */}
            <AppText variant="label" color="textMuted" style={{ marginTop: theme.spacing.xl, marginBottom: theme.spacing.sm }}>
              Color
            </AppText>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.md }}>
              {SWATCHES.map((c) => (
                <Pressable
                  key={c}
                  onPress={() => setColor(c)}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    backgroundColor: c,
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderWidth: color === c ? 3 : 0,
                    borderColor: theme.colors.background,
                  }}
                >
                  {color === c && <Check size={16} color="#FFFFFF" strokeWidth={3} />}
                </Pressable>
              ))}
            </View>

            {/* Icon */}
            <AppText variant="label" color="textMuted" style={{ marginTop: theme.spacing.xl, marginBottom: theme.spacing.sm }}>
              Icon
            </AppText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {WALLET_ICONS.map((ic) => (
                <Pressable
                  key={ic}
                  onPress={() => setIcon(ic)}
                  style={{
                    marginRight: theme.spacing.md,
                    borderRadius: 16,
                    borderWidth: 2,
                    borderColor: icon === ic ? color : 'transparent',
                    padding: 2,
                  }}
                >
                  <CategoryIcon name={ic} color={color} size={44} />
                </Pressable>
              ))}
            </ScrollView>

            {/* Opening balance */}
            <AppText variant="label" color="textMuted" style={{ marginTop: theme.spacing.xl, marginBottom: theme.spacing.sm }}>
              Opening balance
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
              <AppText variant="title" color="textMuted">
                {symbolFor(currency)}
              </AppText>
              <TextInput
                value={balance}
                onChangeText={setBalance}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor={theme.colors.textMuted}
                style={{
                  flex: 1,
                  paddingVertical: theme.spacing.md,
                  marginLeft: 6,
                  fontFamily: theme.fonts.semibold,
                  fontSize: 18,
                  color: theme.colors.text,
                }}
              />
            </View>

            <View style={{ marginTop: theme.spacing.xxl, gap: theme.spacing.md }}>
              <GradientButton label={wallet ? 'Save Wallet' : 'Add Wallet'} onPress={onSave} disabled={!name.trim()} />
              {wallet && canDelete && (
                <GradientButton label="Delete Wallet" variant="danger" icon={Trash2} onPress={onDelete} />
              )}
            </View>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
