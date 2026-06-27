import { LinearGradient } from 'expo-linear-gradient';
import { Eye, EyeOff } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { AppText } from '@/components/ui/AppText';
import { GlowBlob } from '@/components/ui/GlowBlob';
import { useTheme } from '@/theme';

export type BalanceCardProps = {
  balance: number;
  currency: string;
  accountName: string;
  masked: boolean;
  onToggleMask: () => void;
  /** 0-1 spend ratio for the accent progress bar. */
  progress?: number;
  right?: React.ReactNode;
};

/** Mastercard-style dark balance card with orange glow — the app's hero surface. */
export function BalanceCard({
  balance,
  currency,
  accountName,
  masked,
  onToggleMask,
  progress = 0.5,
  right,
}: BalanceCardProps) {
  const theme = useTheme();
  const clamped = Math.max(0, Math.min(1, progress));

  return (
    <View style={[{ borderRadius: theme.radius.xxl }, theme.shadow('xl')]}>
      <LinearGradient
        colors={[theme.cardDark.from, theme.cardDark.to]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          borderRadius: theme.radius.xxl,
          padding: theme.spacing.xl,
          overflow: 'hidden',
          minHeight: 188,
          justifyContent: 'space-between',
        }}
      >
        {/* corner glow */}
        <View style={{ position: 'absolute', top: -70, right: -60 }}>
          <GlowBlob size={200} intensity={0.6} pulse />
        </View>

        {/* top row */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <AppText variant="caption" color="rgba(255,255,255,0.6)">
              Balance
            </AppText>
            <AppText variant="label" color="#FFFFFF" style={{ marginTop: 2 }}>
              {accountName}
            </AppText>
          </View>
          {right}
        </View>

        {/* balance */}
        <Pressable
          onPress={onToggleMask}
          style={{ flexDirection: 'row', alignItems: 'center', marginTop: theme.spacing.sm }}
          hitSlop={theme.hitSlop}
        >
          <AnimatedNumber
            value={balance}
            currency={currency}
            masked={masked}
            style={{
              fontFamily: theme.fonts.extrabold,
              fontSize: 36,
              lineHeight: 42,
              letterSpacing: -1,
              color: '#FFFFFF',
            }}
          />
          <View style={{ marginLeft: 10 }}>
            {masked ? (
              <EyeOff size={18} color="rgba(255,255,255,0.55)" />
            ) : (
              <Eye size={18} color="rgba(255,255,255,0.55)" />
            )}
          </View>
        </Pressable>

        {/* progress bar */}
        <View
          style={{
            height: 6,
            borderRadius: 3,
            backgroundColor: 'rgba(255,255,255,0.12)',
            marginTop: theme.spacing.lg,
            overflow: 'hidden',
          }}
        >
          <LinearGradient
            colors={[theme.accent.from, theme.accent.to]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{ width: `${clamped * 100}%`, height: '100%', borderRadius: 3 }}
          />
        </View>

        {/* bottom row */}
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: theme.spacing.lg,
          }}
        >
          <AppText variant="label" color="rgba(255,255,255,0.7)" style={{ letterSpacing: 2 }}>
            ••••  ••••  402
          </AppText>
          {/* mastercard mark */}
          <View style={{ flexDirection: 'row' }}>
            <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: theme.accent.from }} />
            <View
              style={{
                width: 26,
                height: 26,
                borderRadius: 13,
                backgroundColor: theme.accent.to,
                marginLeft: -12,
                opacity: 0.85,
              }}
            />
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}
