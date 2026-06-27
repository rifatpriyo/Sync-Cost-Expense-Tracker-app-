import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { View } from 'react-native';

import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { AppText } from '@/components/ui/AppText';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { GlowBlob } from '@/components/ui/GlowBlob';
import { PressableScale } from '@/components/ui/PressableScale';
import { useTheme } from '@/theme';

export type WalletCardProps = {
  name: string;
  balance: number;
  currency: string;
  color: string;
  icon?: string;
  active?: boolean;
  width?: number;
  onPress?: () => void;
  onLongPress?: () => void;
};

/** A compact wallet card; dark gradient with the wallet's accent glow. */
export function WalletCard({
  name,
  balance,
  currency,
  color,
  icon,
  active,
  width = 220,
  onPress,
  onLongPress,
}: WalletCardProps) {
  const theme = useTheme();
  return (
    <PressableScale haptic={false} activeScale={0.97} onPress={onPress} onLongPress={onLongPress}>
      <View
        style={[
          { width, borderRadius: theme.radius.xl },
          theme.shadow('md'),
          active && { borderWidth: 2, borderColor: color },
        ]}
      >
        <LinearGradient
          colors={[theme.cardDark.from, theme.cardDark.to]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            borderRadius: theme.radius.xl,
            padding: theme.spacing.lg,
            height: 130,
            justifyContent: 'space-between',
            overflow: 'hidden',
          }}
        >
          <View style={{ position: 'absolute', top: -50, right: -40 }}>
            <GlowBlob size={130} color={color} intensity={0.55} pulse={false} />
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <AppText variant="label" color="#FFFFFF">
              {name}
            </AppText>
            <CategoryIcon name={icon} color={color} size={30} iconSize={16} />
          </View>

          <View>
            <AppText variant="tiny" color="rgba(255,255,255,0.5)">
              Balance
            </AppText>
            <AnimatedNumber
              value={balance}
              currency={currency}
              style={{
                fontFamily: theme.fonts.bold,
                fontSize: 24,
                letterSpacing: -0.5,
                color: '#FFFFFF',
                marginTop: 2,
              }}
            />
          </View>
        </LinearGradient>
      </View>
    </PressableScale>
  );
}
