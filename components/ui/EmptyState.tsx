import { LucideIcon } from 'lucide-react-native';
import { MotiView } from 'moti';
import React from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useTheme } from '@/theme';

export type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  message?: string;
  children?: React.ReactNode;
  compact?: boolean;
};

/** Friendly empty state with a soft animated icon chip. */
export function EmptyState({ icon: Icon, title, message, children, compact }: EmptyStateProps) {
  const theme = useTheme();
  return (
    <View style={{ alignItems: 'center', paddingVertical: compact ? theme.spacing.xl : theme.spacing.huge }}>
      <MotiView
        from={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', damping: 14 }}
        style={{
          width: 72,
          height: 72,
          borderRadius: 36,
          backgroundColor: theme.accent.from + '14',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: theme.spacing.lg,
        }}
      >
        <Icon size={32} color={theme.accent.from} strokeWidth={2} />
      </MotiView>
      <AppText variant="title" center>
        {title}
      </AppText>
      {message ? (
        <AppText
          variant="caption"
          color="textMuted"
          center
          style={{ marginTop: theme.spacing.xs, maxWidth: 260 }}
        >
          {message}
        </AppText>
      ) : null}
      {children ? <View style={{ marginTop: theme.spacing.lg }}>{children}</View> : null}
    </View>
  );
}
