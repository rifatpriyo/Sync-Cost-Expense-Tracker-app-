import { LinearGradient } from 'expo-linear-gradient';
import { LucideIcon } from 'lucide-react-native';
import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { PressableScale } from '@/components/ui/PressableScale';
import { useTheme } from '@/theme';

export type GradientButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  icon?: LucideIcon;
  /** Outline (no gradient) style for secondary actions. */
  variant?: 'gradient' | 'outline' | 'danger';
  style?: StyleProp<ViewStyle>;
};

/** Primary call-to-action button with the brand gradient (or outline/danger variants). */
export function GradientButton({
  label,
  onPress,
  disabled,
  icon: Icon,
  variant = 'gradient',
  style,
}: GradientButtonProps) {
  const theme = useTheme();

  const inner = (textColor: string) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
      {Icon ? <Icon size={20} color={textColor} strokeWidth={2.4} /> : null}
      <AppText variant="title" color={textColor}>
        {label}
      </AppText>
    </View>
  );

  if (variant === 'outline') {
    return (
      <PressableScale onPress={onPress} disabled={disabled} activeScale={0.97} haptic={false} style={style}>
        <View
          style={{
            height: 56,
            borderRadius: theme.radius.lg,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1.5,
            borderColor: theme.colors.border,
            backgroundColor: theme.colors.card,
            opacity: disabled ? 0.5 : 1,
          }}
        >
          {inner(theme.colors.text)}
        </View>
      </PressableScale>
    );
  }

  if (variant === 'danger') {
    return (
      <PressableScale onPress={onPress} disabled={disabled} activeScale={0.97} haptic={false} style={style}>
        <View
          style={{
            height: 56,
            borderRadius: theme.radius.lg,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: theme.signal.expense + '18',
            opacity: disabled ? 0.5 : 1,
          }}
        >
          {inner(theme.signal.expense)}
        </View>
      </PressableScale>
    );
  }

  return (
    <PressableScale onPress={onPress} disabled={disabled} activeScale={0.97} haptic={false} style={style}>
      <LinearGradient
        colors={disabled ? [theme.colors.fillStrong, theme.colors.fillStrong] : [theme.accent.from, theme.accent.to]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{
          height: 56,
          borderRadius: theme.radius.lg,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {inner(disabled ? theme.colors.textMuted : '#FFFFFF')}
      </LinearGradient>
    </PressableScale>
  );
}
