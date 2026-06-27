import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useTheme } from '@/theme';

export type ScreenHeaderProps = {
  title: string;
  subtitle?: string;
  /** Show the back chevron. Default true. */
  back?: boolean;
  onBack?: () => void;
  right?: React.ReactNode;
};

/** Title bar for pushed screens: round back button, title (+subtitle), optional right slot. */
export function ScreenHeader({ title, subtitle, back = true, onBack, right }: ScreenHeaderProps) {
  const theme = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: theme.spacing.xl,
        paddingTop: theme.spacing.sm,
        paddingBottom: theme.spacing.md,
      }}
    >
      {back && (
        <Pressable
          onPress={() => (onBack ? onBack() : router.back())}
          hitSlop={theme.hitSlop}
          style={{
            width: 42,
            height: 42,
            borderRadius: 21,
            backgroundColor: theme.colors.card,
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: theme.spacing.md,
            ...theme.shadow('sm'),
          }}
        >
          <ChevronLeft size={22} color={theme.colors.text} />
        </Pressable>
      )}
      <View style={{ flex: 1 }}>
        <AppText variant="h3">{title}</AppText>
        {subtitle ? (
          <AppText variant="caption" color="textMuted" style={{ marginTop: 1 }}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right}
    </View>
  );
}
