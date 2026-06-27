import { router } from 'expo-router';
import {
  ChevronRight,
  Coins,
  Download,
  FolderTree,
  Check,
  PiggyBank,
  Trash2,
  UserRound,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, TextInput, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AppText, Card, GradientButton, Screen, SegmentedToggle } from '@/components/ui';
import { CURRENCIES, symbolFor } from '@/lib/currency';
import { exportTransactionsCsv } from '@/lib/csv';
import { ThemeMode } from '@/store';
import { useFinanceStore, useSettingsStore } from '@/store';
import { useTheme } from '@/theme';
import { LucideIcon } from 'lucide-react-native';

function SettingRow({
  icon: Icon,
  label,
  value,
  onPress,
  tint,
}: {
  icon: LucideIcon;
  label: string;
  value?: string;
  onPress?: () => void;
  tint?: string;
}) {
  const theme = useTheme();
  const color = tint ?? theme.colors.text;
  return (
    <Pressable onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: theme.spacing.md }}>
      <View
        style={{
          width: 38,
          height: 38,
          borderRadius: 12,
          backgroundColor: (tint ?? theme.accent.from) + '18',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon size={19} color={tint ?? theme.accent.from} strokeWidth={2.2} />
      </View>
      <AppText variant="bodyMedium" color={color} style={{ flex: 1, marginLeft: theme.spacing.md }}>
        {label}
      </AppText>
      {value ? (
        <AppText variant="label" color="textMuted" style={{ marginRight: 4 }}>
          {value}
        </AppText>
      ) : null}
      {onPress && <ChevronRight size={18} color={theme.colors.textMuted} />}
    </Pressable>
  );
}

function Divider() {
  const theme = useTheme();
  return <View style={{ height: 1, backgroundColor: theme.colors.separator, marginLeft: 50 }} />;
}

export default function ProfileScreen() {
  const theme = useTheme();
  const name = useSettingsStore((s) => s.name);
  const currency = useSettingsStore((s) => s.currency);
  const themeMode = useSettingsStore((s) => s.theme);
  const setName = useSettingsStore((s) => s.setName);
  const setCurrency = useSettingsStore((s) => s.setCurrency);
  const setTheme = useSettingsStore((s) => s.setTheme);
  const resetAllData = useSettingsStore((s) => s.resetAllData);
  const txCount = useFinanceStore((s) => s.transactions.length);

  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [nameOpen, setNameOpen] = useState(false);
  const [draftName, setDraftName] = useState(name);
  const [exporting, setExporting] = useState(false);

  const onExport = async () => {
    try {
      setExporting(true);
      await exportTransactionsCsv(currency);
    } catch (e) {
      Alert.alert('Export failed', 'Could not export transactions. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const onReset = () => {
    Alert.alert('Reset all data', 'This deletes all wallets, transactions and budgets, restoring defaults. Your name, currency and theme are kept. This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: async () => {
          await resetAllData();
          Alert.alert('Done', 'Your data has been reset.');
        },
      },
    ]);
  };

  const currencyName = CURRENCIES.find((c) => c.code === currency)?.name ?? currency;

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: theme.spacing.xl, paddingBottom: 140 }}>
        <Animated.View entering={FadeInDown.springify().damping(18)} style={{ marginTop: theme.spacing.sm }}>
          <AppText variant="h2">Profile</AppText>
        </Animated.View>

        {/* Identity card */}
        <Animated.View entering={FadeInDown.delay(60).springify().damping(18)} style={{ marginTop: theme.spacing.lg }}>
          <Card style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View
              style={{
                width: 60,
                height: 60,
                borderRadius: 30,
                backgroundColor: theme.accent.from + '22',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AppText variant="h2" color={theme.accent.from}>
                {name ? name.trim()[0].toUpperCase() : '🙂'}
              </AppText>
            </View>
            <View style={{ flex: 1, marginLeft: theme.spacing.lg }}>
              <AppText variant="h3">{name || 'Set your name'}</AppText>
              <AppText variant="caption" color="textMuted" style={{ marginTop: 2 }}>
                {currencyName} · {symbolFor(currency)}
              </AppText>
            </View>
            <Pressable
              onPress={() => {
                setDraftName(name);
                setNameOpen(true);
              }}
              style={{
                paddingHorizontal: theme.spacing.lg,
                paddingVertical: theme.spacing.sm,
                borderRadius: theme.radius.pill,
                backgroundColor: theme.colors.fill,
              }}
            >
              <AppText variant="label">Edit</AppText>
            </Pressable>
          </Card>
        </Animated.View>

        {/* Appearance */}
        <Animated.View entering={FadeInDown.delay(120).springify().damping(18)} style={{ marginTop: theme.spacing.xl }}>
          <AppText variant="label" color="textMuted" style={{ marginBottom: theme.spacing.sm }}>
            APPEARANCE
          </AppText>
          <Card>
            <AppText variant="bodyMedium" style={{ marginBottom: theme.spacing.md }}>
              Theme
            </AppText>
            <SegmentedToggle<ThemeMode>
              options={[
                { label: 'Light', value: 'light' },
                { label: 'Dark', value: 'dark' },
                { label: 'System', value: 'system' },
              ]}
              value={themeMode}
              onChange={setTheme}
            />
          </Card>
        </Animated.View>

        {/* Preferences */}
        <Animated.View entering={FadeInDown.delay(180).springify().damping(18)} style={{ marginTop: theme.spacing.xl }}>
          <AppText variant="label" color="textMuted" style={{ marginBottom: theme.spacing.sm }}>
            PREFERENCES
          </AppText>
          <Card padding={theme.spacing.lg}>
            <SettingRow icon={Coins} label="Currency" value={`${symbolFor(currency)} ${currency}`} onPress={() => setCurrencyOpen(true)} />
            <Divider />
            <SettingRow icon={FolderTree} label="Categories" onPress={() => router.push('/categories')} />
            <Divider />
            <SettingRow icon={PiggyBank} label="Budgets" onPress={() => router.push('/budgets')} />
          </Card>
        </Animated.View>

        {/* Data */}
        <Animated.View entering={FadeInDown.delay(240).springify().damping(18)} style={{ marginTop: theme.spacing.xl }}>
          <AppText variant="label" color="textMuted" style={{ marginBottom: theme.spacing.sm }}>
            DATA
          </AppText>
          <Card padding={theme.spacing.lg}>
            <SettingRow icon={Download} label={exporting ? 'Exporting…' : 'Export to CSV'} value={`${txCount} tx`} onPress={exporting ? undefined : onExport} />
            <Divider />
            <SettingRow icon={Trash2} label="Reset all data" tint={theme.signal.expense} onPress={onReset} />
          </Card>
        </Animated.View>

        <AppText variant="caption" color="textMuted" center style={{ marginTop: theme.spacing.xxl }}>
          Sync Cost · v1.0.0
        </AppText>
        <AppText variant="tiny" color="textMuted" center style={{ marginTop: 2 }}>
          Offline-first · Your data stays on your device
        </AppText>
      </ScrollView>

      {/* Currency picker */}
      <Modal visible={currencyOpen} transparent animationType="slide" onRequestClose={() => setCurrencyOpen(false)}>
        <Pressable style={{ flex: 1, backgroundColor: theme.colors.overlay, justifyContent: 'flex-end' }} onPress={() => setCurrencyOpen(false)}>
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={{
              backgroundColor: theme.colors.background,
              borderTopLeftRadius: theme.radius.xxl,
              borderTopRightRadius: theme.radius.xxl,
              paddingTop: theme.spacing.xl,
              paddingBottom: theme.spacing.huge,
              maxHeight: '70%',
            }}
          >
            <AppText variant="h3" style={{ paddingHorizontal: theme.spacing.xl, marginBottom: theme.spacing.md }}>
              Currency
            </AppText>
            <ScrollView contentContainerStyle={{ paddingHorizontal: theme.spacing.xl }}>
              {CURRENCIES.map((c) => {
                const active = c.code === currency;
                return (
                  <Pressable
                    key={c.code}
                    onPress={async () => {
                      await setCurrency(c.code);
                      setCurrencyOpen(false);
                    }}
                    style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: theme.spacing.md }}
                  >
                    <View
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 20,
                        backgroundColor: theme.colors.fill,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <AppText variant="title">{c.symbol}</AppText>
                    </View>
                    <View style={{ flex: 1, marginLeft: theme.spacing.md }}>
                      <AppText variant="bodyMedium">{c.code}</AppText>
                      <AppText variant="caption" color="textMuted">
                        {c.name}
                      </AppText>
                    </View>
                    {active && <Check size={20} color={theme.accent.from} strokeWidth={2.6} />}
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Name editor */}
      <Modal visible={nameOpen} transparent animationType="fade" onRequestClose={() => setNameOpen(false)}>
        <Pressable style={{ flex: 1, backgroundColor: theme.colors.overlay, justifyContent: 'center', padding: theme.spacing.xl }} onPress={() => setNameOpen(false)}>
          <Pressable onPress={(e) => e.stopPropagation()}>
            <Card>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: theme.spacing.lg }}>
                <UserRound size={20} color={theme.accent.from} />
                <AppText variant="h3" style={{ marginLeft: theme.spacing.sm }}>
                  Your name
                </AppText>
              </View>
              <TextInput
                value={draftName}
                onChangeText={setDraftName}
                placeholder="Enter your name"
                placeholderTextColor={theme.colors.textMuted}
                autoFocus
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
              <View style={{ marginTop: theme.spacing.lg }}>
                <GradientButton
                  label="Save"
                  onPress={async () => {
                    await setName(draftName.trim());
                    setNameOpen(false);
                  }}
                />
              </View>
            </Card>
          </Pressable>
        </Pressable>
      </Modal>
    </Screen>
  );
}
